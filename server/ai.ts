import Anthropic, { CredentialsError } from "@anthropic-ai/sdk";

/** The model every AI step in Orchard uses. */
export const MODEL = "claude-opus-5-5";

/**
 * The refusal fallback: when Claude declines a request, the API runs it again on the model it
 * recommends, inside the same call.
 */
export const FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"] as Anthropic.Beta.AnthropicBeta[],
  fallbacks: "default" as const,
};

let client: Anthropic | null = null;

/** What a Cloudflare federated credential binding offers: fetch, signed in as this Worker. */
type ClaudeBinding = { fetch(input: string | URL | Request, init?: RequestInit): Promise<Response> };
let binding: ClaudeBinding | undefined;

/**
 * On Cloudflare, Claude is reached through Workload Identity Federation: the Worker's CLAUDE
 * binding swaps its own short-lived identity token for an Anthropic one on every call, so no
 * API key is stored anywhere. Set once, when the Durable Object starts.
 */
export function useClaudeBinding(next: ClaudeBinding | undefined) {
  binding = next;
  client = null;
}

/**
 * Built on first use. With the binding, the SDK's placeholder key is stripped and replaced by
 * the binding. Without it (local development with a key in .dev.vars: the binding has no local
 * signer), the SDK finds a credential itself, starting with ANTHROPIC_API_KEY. With none, the
 * first request throws and each AI step falls back.
 */
export function ai(): Anthropic {
  if (!client) {
    const viaBinding = binding;
    client = viaBinding
      ? new Anthropic({ apiKey: "binding", fetch: (url, init) => viaBinding.fetch(url, init) })
      : new Anthropic();
  }
  return client;
}

/** The answer's text, or "" when Claude declined. Thinking blocks come first, so never read content[0]. */
export function textOf(message: Anthropic.Beta.BetaMessage): string {
  if (message.stop_reason === "refusal") return "";
  return message.content
    .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");
}

/**
 * One line for each attempt at a call, with what it is billed by, so cost can be read from the logs. Never any text
 * or anybody's name. When a refusal is run again on another model, the API's top counts are only the second one's,
 * so each attempt has its own line. Input read from or written to the cache is counted apart from `input`.
 */
export function logUsage({ model, usage }: Pick<Anthropic.Beta.BetaMessage, "model" | "usage">, partial = false): void {
  if (!usage) return;
  for (const spent of usage.iterations?.length ? usage.iterations : [{ ...usage, model }]) {
    console.log(
      `[AI] usage model=${("model" in spent && spent.model) || model} input=${spent.input_tokens} output=${spent.output_tokens}` +
        ` cache_write=${spent.cache_creation_input_tokens ?? 0} cache_read=${spent.cache_read_input_tokens ?? 0}${partial ? " partial" : ""}`,
    );
  }
}

/** A streamed answer read whole, and its usage logged. One that was stopped or broke off is logged as far as it got. */
export async function finalOf<T>(stream: { finalMessage(): Promise<T>; currentMessage: Anthropic.Beta.BetaMessage | undefined }): Promise<T> {
  try {
    const final = await stream.finalMessage();
    logUsage(final as Anthropic.Beta.BetaMessage);
    return final;
  } catch (error) {
    if (stream.currentMessage) logUsage(stream.currentMessage, true);
    throw error;
  }
}

let status: { connected: boolean; at: number } | null = null;

/** Whether Claude answers here. Checked with a free call, kept 10 minutes when yes and 30 seconds when no. */
export async function aiConnected(): Promise<boolean> {
  const now = Date.now();
  if (status && now - status.at < (status.connected ? 10 * 60_000 : 30_000)) return status.connected;
  try {
    await ai().models.retrieve(MODEL);
    status = { connected: true, at: now };
  } catch (error) {
    status = { connected: false, at: now };
    if (!(error instanceof CredentialsError)) {
      console.error("[AI] Claude isn't reachable:", error instanceof Error ? error.message : error);
    }
  }
  return status.connected;
}

/** A credential that stopped working (signed out, key revoked) marks Claude as not connected until the next check. */
export function markDisconnected(): void {
  status = { connected: false, at: Date.now() };
}
