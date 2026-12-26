import { DurableObject } from "cloudflare:workers";
import { handleAsNodeRequest } from "cloudflare:node";
import { createServer } from "node:http";
import type { Express } from "express";
import { addressKey } from "./address";
import { createApp } from "./app";
import { openDatabase } from "./db";
import { useClaudeBinding } from "./ai";
import { deleteOldUsage } from "./limits";
import { deleteOrphanedAnswers } from "./storage";
import { deleteOldGuests } from "./demo";
import { deleteExpiredSessions } from "./auth/sessionStore";

// The runtime can drop an idle object and build a new one in the same process. The port
// belongs to the process, so it is bound once here and each new object swaps in its app.
const PORT = 8080;
let app: Express;
createServer((req, res) => app(req, res)).listen(PORT);

const DAY = 24 * 60 * 60 * 1000;

interface Env {
  SERVER: DurableObjectNamespace<Server>;
  FLOOD: RateLimit;
  /** Claude through Workload Identity Federation (cloudflare.config.ts). */
  CLAUDE?: { fetch(input: string | URL | Request, init?: RequestInit): Promise<Response> };
  /** Local development only (.dev.vars). Production stores no key. */
  ANTHROPIC_API_KEY?: string;
}

/**
 * The whole backend: Orchard's Express app next to its own SQLite database. One instance
 * serves everyone, so its limits and sessions are counted in one place.
 */
export class Server extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Under `cf dev` the binding exists but every call throws ("needs to be run remotely"),
    // so a key in .dev.vars wins there. Deployed, there is no key and Claude goes through WIF.
    useClaudeBinding(env.ANTHROPIC_API_KEY ? undefined : env.CLAUDE);
    ctx.blockConcurrencyWhile(async () => {
      await openDatabase(ctx.storage);
      app = await createApp();
      if ((await ctx.storage.getAlarm()) === null) await ctx.storage.setAlarm(Date.now() + DAY);
    });
  }

  fetch(request: Request) {
    return handleAsNodeRequest(PORT, request);
  }

  async alarm() {
    deleteOldUsage();
    deleteOldGuests();
    deleteOrphanedAnswers();
    deleteExpiredSessions();
    await this.ctx.storage.setAlarm(Date.now() + DAY);
  }
}

export default {
  async fetch(request: Request, env: Env) {
    const visitor = addressKey(request.headers.get("cf-connecting-ip") ?? "local");
    const { success } = await env.FLOOD.limit({ key: visitor });
    if (!success) {
      return Response.json(
        { message: "Too many requests. Wait a minute and try again." },
        { status: 429, headers: { "Retry-After": "60" } },
      );
    }
    return env.SERVER.get(env.SERVER.idFromName("main")).fetch(request);
  },
};
