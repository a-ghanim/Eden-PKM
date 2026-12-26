import type { Express, NextFunction, Request, Response } from "express";
import multer from "multer";
import pLimit from "p-limit";
import { updateSavedItemSchema, chatRequestSchema, toSummary, type SavedItem } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { FALLBACK, MODEL, ai, logUsage, textOf } from "./ai";
import { registerAskRoutes } from "./ask";
import { registerAssistRoutes } from "./assist";
import { setupAuth, isAuthenticated, authStorage } from "./auth";
import { extractContentFromFile, type ExtractedFile } from "./files";
import { isGuest, spendAi } from "./limits";
import { getPicture, pictureType } from "./pictures";
import { BlockedUrlError } from "./safeFetch";
import { Enough, connect, saveLink, savePicture, saveText } from "./save";
import { storage } from "./storage";

const FILE_BYTES = 10 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: FILE_BYTES },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "text/html",
      "text/plain",
      "text/markdown",
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/gif",
      "image/webp",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(html|htm|txt|md|pdf|doc|docx|png|jpe?g|gif|webp)$/i)) {
      cb(null, true);
    } else {
      cb(new Error("Orchard takes pictures, PDF, HTML, Markdown and plain text."));
    }
  },
});

/** What the reader can do about a day's limit, if anything. */
const actionFor = (error: unknown) => (error instanceof Enough ? error.action : undefined);

/** Whether the reader has stopped listening: they pressed Stop, or the connection went. What isn't begun is left unsaved. */
function leftEarly(res: Response): () => boolean {
  let left = false;
  res.once("close", () => (left = !res.writableFinished));
  return () => left || res.destroyed;
}

/** Opens an event stream on the response; the function sends one event. */
function openStream(res: Response): (event: object) => void {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  return (event) => void res.write(`data: ${JSON.stringify(event)}\n\n`);
}

/**
 * Uploads are held in memory, and the app has 128 MB for everybody. So the whole upload is capped, not only each
 * file, and only a few are read at once. A demo visitor gets less.
 */
const UPLOAD_BYTES = 20 * 1024 * 1024;
const GUEST_UPLOAD_BYTES = 8 * 1024 * 1024;
const UPLOADS_AT_ONCE = 3;
let uploading = 0;

/** Refuses an upload without keeping any of it. It answers as the stream does, so the window shows the reason. */
function roomForUpload(req: any, res: Response, next: NextFunction) {
  const refuse = (message: string) => {
    // What was sent is let through and dropped: answering while it still arrives breaks the connection instead.
    req.resume();
    req.once("end", () => {
      const send = openStream(res);
      send({ type: "error", message });
      // Nothing of it is on its way, which is what the window needs to hear.
      send({ type: "complete" });
      res.end();
    });
  };
  const guest = isGuest(req.user!.id);
  const most = guest ? GUEST_UPLOAD_BYTES : UPLOAD_BYTES;
  // A demo visitor's whole upload is smaller than one file may be, so only a reader needs to hear both.
  const each = guest ? "" : `, ${FILE_BYTES / 1024 / 1024} MB a file`;
  // No length means the size can't be known before reading, which is the thing to avoid.
  const length = Number(req.headers["content-length"] ?? NaN);
  if (!(length <= most)) return refuse(`That’s too big to save. Orchard takes up to ${most / 1024 / 1024} MB at a time${each}. Try fewer or smaller files.`);
  if (uploading >= UPLOADS_AT_ONCE) return refuse("Orchard is busy with other uploads. Try again in a minute.");
  uploading++;
  res.once("close", () => uploading--);
  next();
}

const readFiles = upload.array("files", 10);

/** Reads the upload into memory. A file over the limit is answered in the stream, under its name, and nothing is kept. */
function readUpload(req: any, res: Response, next: NextFunction) {
  readFiles(req, res, (error: unknown) => {
    if (!(error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE")) return next(error);
    // The error carries the name of the file that was too big; a later file may already have been begun.
    const name = Buffer.from((error as { filename?: string }).filename ?? "", "latin1").toString("utf8");
    const send = openStream(res);
    send({ type: "error", url: name, message: `This file is too big, so no files were saved. Orchard takes up to ${FILE_BYTES / 1024 / 1024} MB a file.` });
    send({ type: "complete" });
    res.end();
  });
}

/** A day's limit is said once for a whole upload or batch. What was refused stays in the reader's window. */
function limitsSaidOnce(send: (event: object) => void) {
  const said = new Set<string>();
  let full = false;
  return {
    /** Nothing more can be kept today, so the rest need not be tried. */
    get full() {
      return full;
    },
    /** True when the error was a day's limit, now said. */
    refused(error: unknown): boolean {
      if (!(error instanceof Enough)) return false;
      if (error.all) full = true;
      if (!said.has(error.message)) send({ type: "error", message: error.message, action: error.action, limit: error.all ? "all" : "some" });
      said.add(error.message);
      return true;
    },
  };
}

async function chatWithAI(userId: string, message: string, items: { id: string; title: string; summary: string; tags: string[]; concepts: string[]; url: string }[]): Promise<{ response: string } | { notice: string }> {
  if (!spendAi("chat", userId)) {
    return { notice: "That’s all the questions for now. Try again later." };
  }
  try {
    const itemContext = items.slice(0, 20).map((item) => 
      `- "${item.title}" (${item.tags.join(", ")}): ${item.summary}`
    ).join("\n");

    const aiMessage = await ai().beta.messages.create({
      model: MODEL,
      max_tokens: 4096,
      output_config: { effort: "low" },
      ...FALLBACK,
      messages: [
        {
          role: "user",
          content: `You answer questions in Orchard, a read-later app, about what its reader has saved.

The reader has saved these:
${itemContext || "Nothing yet."}

The reader asks: ${message}

Answer in a few plain sentences, without Markdown. Name a save by its title.`,
        },
      ],
    });

    logUsage(aiMessage);
    const response = textOf(aiMessage);
    return response ? { response } : { notice: "Claude had no answer to that. Try asking it another way." };
  } catch (error) {
    console.error("Chat failed:", error);
    return { notice: "Claude can’t be reached right now. Try again in a moment." };
  }
}

export async function registerRoutes(app: Express): Promise<void> {
  await setupAuth(app);
  registerAskRoutes(app);
  registerAssistRoutes(app);

  app.get("/api/auth/token", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      const token = await authStorage.getOrCreateApiToken(userId);
      res.json({ token });
    } catch (error) {
      res.status(500).json({ error: "Failed to get API token" });
    }
  });

  app.get("/api/items", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      const items = await storage.getItemsByUser(userId);
      // The list carries no article text; `/api/items/:id` has it.
      res.json(items.map(toSummary));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch items" });
    }
  });

  // Everything, text included: the export in Settings. Before `/api/items/:id` so "export" is not read as an id.
  app.get("/api/items/export", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      res.json(await storage.getItemsByUser(userId));
    } catch (error) {
      res.status(500).json({ error: "Failed to export items" });
    }
  });

  app.get("/api/items/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      const id = req.params.id as string;
      const item = await storage.getItem(id, userId);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch item" });
    }
  });

  app.get("/api/bookmarklet/save", async (req: Request, res: Response) => {
    const url = req.query.url as string;
    const title = req.query.title as string;
    const callback = req.query.callback as string;
    const token = req.query.token as string;

    if (callback) {
      const safeCallbackRegex = /^[_$a-zA-Z][_$0-9a-zA-Z]*$/;
      if (!safeCallbackRegex.test(callback)) {
        res.status(400).send("Invalid callback parameter");
        return;
      }

      res.setHeader("Content-Type", "application/javascript");

      if (!token) {
        res.send(`${callback}(${JSON.stringify({ success: false, error: "This button has stopped working. Add it again from Orchard." })})`);
        return;
      }

      const user = await authStorage.getUserByApiToken(token);
      if (!user) {
        res.send(`${callback}(${JSON.stringify({ success: false, error: "This button has stopped working. Add it again from Orchard." })})`);
        return;
      }

      const userId = user.id;
      
      if (!url || !url.startsWith("http")) {
        res.send(`${callback}(${JSON.stringify({ success: false, error: "This page can’t be saved." })})`);
        return;
      }

      try {
        const newItem = await saveLink(userId, url, title);
        connect(userId, newItem).catch(() => {});

        res.send(`${callback}(${JSON.stringify({ 
          success: true, 
          item: { id: newItem.id, title: newItem.title, summary: newItem.summary }
        })})`);
      } catch (error) {
        res.send(`${callback}(${JSON.stringify({ 
          success: false, 
          error: error instanceof Error ? error.message : "Failed to save",
          action: actionFor(error),
        })})`);
      }
      return;
    }

    res.redirect(`/?saved=${encodeURIComponent(url || "")}`);
  });

  app.post("/api/items/capture", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      res.status(201).json(await connect(userId, await saveLink(userId, req.body?.url)));
    } catch (error) {
      if (error instanceof BlockedUrlError) return res.status(400).json({ error: error.message });
      console.error("Capture error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "Failed to capture URL", action: actionFor(error) });
    }
  });

  app.patch("/api/items/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      const id = req.params.id as string;
      const parseResult = updateSavedItemSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: fromZodError(parseResult.error).message });
      }

      const updated = await storage.updateItem(id, userId, parseResult.data);
      if (!updated) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(toSummary(updated));
    } catch (error) {
      res.status(500).json({ error: "Failed to update item" });
    }
  });

  app.delete("/api/items", isAuthenticated, async (req: any, res: Response) => {
    try {
      await storage.deleteAllItems(req.user!.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete items" });
    }
  });

  app.delete("/api/items/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      const id = req.params.id as string;
      const deleted = await storage.deleteItem(id, userId);
      if (!deleted) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete item" });
    }
  });

  app.get("/api/search", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user!.id;
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "Search query is required" });
      }
      const results = await storage.searchItems(userId, query);
      res.json(results.map(toSummary));
    } catch (error) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  app.post("/api/chat", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const parseResult = chatRequestSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: fromZodError(parseResult.error).message });
      }

      const { message, items } = parseResult.data;
      const userId = (req as any).user.id as string;
      res.json(await chatWithAI(userId, message, items || []));
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Chat failed" });
    }
  });

  app.post("/api/items/batch/stream", isAuthenticated, async (req: any, res: Response) => {
    const userId = req.user!.id;
    const send = openStream(res);
    const asked: unknown = req.body?.urls;
    const urls = (Array.isArray(asked) ? asked : []).filter((u): u is string => typeof u === "string").map((u) => u.trim()).filter(Boolean).slice(0, 50);
    if (urls.length === 0) {
      send({ type: "error", message: "Paste at least one link." });
      return res.end();
    }
    const progress = { success: 0, failed: 0, total: urls.length };
    send({ type: "start", total: urls.length });
    const limits = limitsSaidOnce(send);
    const gone = leftEarly(res);
    const limit = pLimit(3);
    await Promise.all(
      urls.map((url, index) =>
        limit(async () => {
          if (limits.full || gone()) return;
          try {
            const item = await saveLink(userId, url);
            progress.success++;
            send({ type: "item", index, item, progress });
            // Saved is saved, whether or not anything goes with it.
            const connected = await connect(userId, item).catch(() => item);
            if (connected.connections.length) send({ type: "connections", itemId: item.id, connections: connected.connections, item: connected });
          } catch (error) {
            if (limits.refused(error)) return;
            progress.failed++;
            send({ type: "error", index, url, message: error instanceof Error ? error.message : "Failed", refused: error instanceof BlockedUrlError, progress });
          }
        }),
      ),
    );
    send({ type: "complete", ...progress });
    res.end();
  });

  app.post("/api/items/upload/stream", isAuthenticated, roomForUpload, readUpload, async (req: any, res: Response) => {
    const userId = req.user!.id;
    const send = openStream(res);
    const files = (req.files ?? []) as Express.Multer.File[];
    // One count for everything that was chosen; a bookmarks file counts as its links.
    const progress = { success: 0, failed: 0, total: files.length };
    send({ type: "start", total: progress.total });

    // `from` says which upload it was, or which link of a bookmarks file.
    const limits = limitsSaidOnce(send);
    const gone = leftEarly(res);
    const attempt = async (from: { file: number; url: string } | { url: string }, save: () => Promise<SavedItem>) => {
      if (limits.full || gone()) return;
      try {
        const item = await save();
        progress.success++;
        send({ type: "item", ...from, item, progress });
        await connect(userId, item).catch(() => item);
      } catch (error) {
        if (limits.refused(error)) return;
        console.error(`Could not save ${from.url}:`, error);
        progress.failed++;
        send({ type: "error", ...from, message: error instanceof Error ? error.message : "Orchard couldn’t read this file.", refused: error instanceof BlockedUrlError, progress });
      }
    };

    for (const [index, file] of Array.from(files.entries())) {
      const name = Buffer.from(file.originalname, "latin1").toString("utf8");
      if (pictureType(file.buffer)) {
        await attempt({ file: index, url: name }, () => savePicture(userId, file.buffer, name));
        continue;
      }
      let read: ExtractedFile | null = null;
      let problem: unknown;
      try {
        read = await extractContentFromFile(file.buffer, name, file.mimetype);
      } catch (error) {
        problem = error;
      }
      if (!read?.bookmarks?.length) {
        await attempt({ file: index, url: name }, async () => {
          if (!read) throw problem;
          if (read.bookmarks) throw new Error("There are no links in this bookmarks file.");
          return saveText(userId, name, read);
        });
        continue;
      }
      const all = Array.from(new Map(read.bookmarks.map((link) => [link.url, link])).values());
      const links = all.slice(0, 100);
      // Every link in it, also the ones past the limit, so the window can keep what isn't saved.
      send({ type: "links", file: index, urls: all.map((link) => link.url) });
      progress.total += links.length - 1;
      send({ type: "start", total: progress.total });
      const limit = pLimit(3);
      await Promise.all(links.map((link) => limit(() => attempt({ url: link.url }, () => saveLink(userId, link.url, link.title)))));
    }
    send({ type: "complete", ...progress });
    res.end();
  });

  // A saved picture, for its owner only.
  app.get("/api/pictures/:id", isAuthenticated, (req: any, res: Response) => {
    const picture = getPicture(req.params.id, req.user!.id);
    if (!picture) return res.status(404).json({ error: "Picture not found" });
    res.setHeader("Content-Type", picture.type);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
    res.setHeader("Cache-Control", "private, max-age=31536000, immutable");
    res.end(picture.bytes);
  });
}
