import Anthropic, {
  APIUserAbortError,
  AuthenticationError,
  CredentialsError,
  OverloadedError,
  PermissionDeniedError,
  RateLimitError,
} from "@anthropic-ai/sdk";
import type { Express, Response } from "express";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import type { SavedItem } from "@shared/schema";
import { FALLBACK, MODEL, ai, aiConnected, markDisconnected } from "./ai";
import { isAuthenticated } from "./auth";
import { blocksToText } from "./extract";
import { storage } from "./storage";

/** One question to Ask, with the earlier turns of the same visit so a follow-up can say "that". */
const askRequestSchema = z.object({
  question: z.string().trim().min(1).max(1000),
  passage: z.string().trim().max(4000).optional(),
  history: z
    .array(
      z.object({
        question: z.string().trim().min(1).max(1000),
        passage: z.string().trim().max(4000).optional(),
        answer: z.string().min(1).max(12000),
      }),
    )
    .max(6)
    .optional(),
});

type AskTurn = { question: string; passage?: string };

/** What a line of the answer stream carries. */
type AskEvent =
  | { t: string }
  | { done: true; cut?: boolean }
  | { error: "refused" | "busy" | "no_ai" | "failed" };

/** Past this, an article is sent up to here, and Claude is told the rest is missing. */
const MAX_ARTICLE_CHARS = 400_000;
const ASKS_PER_HOUR = 30;

const SYSTEM = `You are the reading companion in Orchard, a reading app. The reader has an article open and asks you about it, sometimes about one passage they selected.

- Ground every answer in the article. When you go beyond it, for background, a definition, or context the article assumes, say so plainly.
- If the article doesn't say, say that first, then add what you know if it helps.
- Quote the article's own words only when they settle the point.
- When the reader asks where else something comes up, use the list of their other saves you're given, and name the saves by title.
- Answer in the language of the question. A question in Arabic gets an answer in Modern Standard Arabic.
- Keep it short: a few sentences, or a short list when the question asks for several things. Plain text only, without headings, bold or tables.
- The other saves are a selection, not the whole library: don't claim something appears nowhere else in it.
- Use curly quotation marks (“ ”); in Arabic, use « ».
- Don't restate the question, and don't close by offering more help.`;

const recentAsks = new Map<string, number[]>();

/** A simple per-reader limit, so a public server can't be drained by one account. */
function overLimit(userId: string): boolean {
  const hourAgo = Date.now() - 60 * 60_000;
  const times = (recentAsks.get(userId) ?? []).filter((t) => t > hourAgo);
  if (times.length >= ASKS_PER_HOUR) {
    recentAsks.set(userId, times);
    return true;
  }
  times.push(Date.now());
  recentAsks.set(userId, times);
  return false;
}

function articleText(item: SavedItem): { text: string; cut: boolean } {
  const full = item.blocks?.length ? blocksToText(item.blocks) : item.content;
  if (full.length <= MAX_ARTICLE_CHARS) return { text: full, cut: false };
  return { text: full.slice(0, MAX_ARTICLE_CHARS), cut: true };
}

/** The article, identical for every question about it, so the API can cache it. */
function articleBlock(item: SavedItem): Anthropic.Beta.BetaTextBlockParam {
  const { text, cut } = articleText(item);
  const head = [
    `Title: ${item.title}`,
    item.byline ? `By: ${item.byline}` : "",
    `Source: ${item.siteName || item.domain}`,
    item.url.startsWith("http") ? `Link: ${item.url}` : "",
  ].filter(Boolean);
  return {
    type: "text",
    text: `<article>\n${head.join("\n")}\n\n${text}${cut ? "\n\n[The article continues; only its first part is included here.]" : ""}\n</article>`,
    cache_control: { type: "ephemeral" },
  };
}

function turnText(turn: AskTurn): string {
  return turn.passage
    ? `About this passage:\n<passage>\n${turn.passage}\n</passage>\n\n${turn.question}`
    : turn.question;
}

/** What changes between questions (kept passages, the other saves) goes in the last turn, after the cached article. */
function contextText(item: SavedItem, others: SavedItem[]): string {
  const parts: string[] = [];
  const kept = item.highlights.slice(0, 50);
  if (kept.length > 0) {
    const lines = kept.map((h) => `- "${h.text}"${h.note ? ` (their note: ${h.note})` : ""}`);
    parts.push(`<kept_passages>\nPassages the reader kept from this article:\n${lines.join("\n")}\n</kept_passages>`);
  }
  if (others.length > 0) {
    const lines = others.map((o) => {
      const tags = o.tags.slice(0, 4).join(", ");
      const summary = o.summary ? `: ${o.summary.slice(0, 240)}` : "";
      return `- "${o.title}" (${o.siteName || o.domain}${tags ? `; ${tags}` : ""})${summary}`;
    });
    parts.push(`<other_saves>\nA selection of the reader's other saves:\n${lines.join("\n")}\n</other_saves>`);
  }
  return parts.join("\n\n");
}

function buildMessages(
  item: SavedItem,
  others: SavedItem[],
  history: (AskTurn & { answer: string })[],
  turn: AskTurn,
): Anthropic.Beta.BetaMessageParam[] {
  const messages: Anthropic.Beta.BetaMessageParam[] = [];
  const article = articleBlock(item);
  const turns = [...history, { ...turn, answer: "" }];
  turns.forEach((t, i) => {
    const isFirst = i === 0;
    const isLast = i === turns.length - 1;
    const content: Anthropic.Beta.BetaTextBlockParam[] = [];
    if (isFirst) content.push(article);
    if (isLast) {
      const context = contextText(item, others);
      if (context) content.push({ type: "text", text: context });
    }
    content.push({ type: "text", text: turnText(t) });
    messages.push({ role: "user", content });
    if (!isLast) messages.push({ role: "assistant", content: t.answer });
  });
  return messages;
}

function errorEvent(error: unknown): AskEvent | null {
  if (error instanceof APIUserAbortError) return null;
  if (error instanceof CredentialsError || error instanceof AuthenticationError || error instanceof PermissionDeniedError) {
    markDisconnected();
    return { error: "no_ai" };
  }
  if (error instanceof RateLimitError || error instanceof OverloadedError) return { error: "busy" };
  return { error: "failed" };
}

export function registerAskRoutes(app: Express): void {
  app.get("/api/ai/status", isAuthenticated, async (_req, res: Response) => {
    res.json({ connected: await aiConnected() });
  });

  app.post("/api/items/:id/ask", isAuthenticated, async (req: any, res: Response) => {
    const parsed = askRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: fromZodError(parsed.error).message });
    }
    const userId: string = req.user!.id;
    const item = await storage.getItem(req.params.id, userId);
    if (!item) return res.status(404).json({ error: "Item not found" });
    if (!(await aiConnected())) return res.status(503).json({ error: "no_ai" });
    if (overLimit(userId)) return res.status(429).json({ error: "limit" });

    const { question, passage, history = [] } = parsed.data;
    // The saves sharing the most tags with this one first, then the newest.
    const mine = new Set(item.tags);
    const shared = (o: SavedItem) => o.tags.filter((t) => mine.has(t)).length;
    const others = (await storage.getItemsByUser(userId))
      .filter((o) => o.id !== item.id)
      .sort((a, b) => shared(b) - shared(a) || b.savedAt - a.savedAt)
      .slice(0, 40);

    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();
    const send = (event: AskEvent) => {
      if (!res.writableEnded && !res.destroyed) res.write(JSON.stringify(event) + "\n");
    };
    // The reader may have left while the item and their saves were loading.
    if (req.socket.destroyed) return res.end();

    const stream = ai().beta.messages.stream({
      model: MODEL,
      max_tokens: 8192,
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: buildMessages(item, others, history, { question, passage }),
      ...FALLBACK,
    });
    // The reader left the page: stop paying for an answer nobody reads. Closing the panel doesn't end it.
    res.on("close", () => {
      if (!res.writableFinished) stream.abort();
    });
    stream.on("text", (delta) => send({ t: delta }));

    try {
      const final = await stream.finalMessage();
      if (final.stop_reason === "refusal") send({ error: "refused" });
      else send(final.stop_reason === "max_tokens" ? { done: true, cut: true } : { done: true });
    } catch (error) {
      const event = errorEvent(error);
      if (event) {
        if (!(error instanceof CredentialsError)) console.error("[Ask] failed:", error instanceof Error ? error.message : error);
        send(event);
      }
    }
    res.end();
  });
}
