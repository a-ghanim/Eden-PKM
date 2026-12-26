import type { Request } from "express";
import { and, count, eq, gt, inArray, lt } from "drizzle-orm";
import { usageEvents, users } from "@shared/schema";
import { addressKey } from "./address";
import { db } from "./db";

/**
 * Limits for a public server. Counts live in the Durable Object's SQLite, so they hold across
 * restarts. Every Claude call spends from two budgets: the reader's own, and one daily cap for
 * the whole site, so strangers can't run up the bill. Each check and its count run in one
 * synchronous step, so concurrent requests can't both slip under a limit.
 */
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export type AiKind = "ask" | "chat" | "analyze" | "connect" | "assist" | "plain" | "recap";
type Kind = AiKind | "feedback" | "register" | "login_fail" | "guest" | "guest_ai" | "picture" | "guest_picture" | "save" | "guest_save";

const LIMITS: Record<Kind, { max: number; windowMs: number }> = {
  ask: { max: 30, windowMs: HOUR },
  chat: { max: 30, windowMs: HOUR },
  // One each per saved piece: its summary and tags, then its connections.
  analyze: { max: 60, windowMs: DAY },
  connect: { max: 60, windowMs: DAY },
  // One per article opened (all its assists in one call), then one per paragraph put in plain words, one per recap.
  assist: { max: 40, windowMs: DAY },
  plain: { max: 60, windowMs: HOUR },
  recap: { max: 30, windowMs: DAY },
  // A reader saying a gloss or note is wrong, or that they know a word. No Claude call, so no site cap.
  feedback: { max: 200, windowMs: HOUR },
  // Per IP address.
  register: { max: 5, windowMs: HOUR },
  // Demos opened. A whole campus can share one address, so this is loose.
  guest: { max: 100, windowMs: HOUR },
  // Claude calls all demo visitors share in a day, so opening another demo never opens another budget.
  guest_ai: { max: 60, windowMs: DAY },
  // Pictures kept in a day: each reader's own, and all demo visitors' together.
  picture: { max: 100, windowMs: DAY },
  guest_picture: { max: 200, windowMs: DAY },
  // Everything kept in a day, links, files and pictures: each reader's own, and all demo visitors' together.
  // A bookmarks file is up to 100 links, so a reader can bring in three of those a day.
  save: { max: 300, windowMs: DAY },
  guest_save: { max: 300, windowMs: DAY },
  login_fail: { max: 10, windowMs: 15 * MINUTE },
};

const AI_KINDS: AiKind[] = ["ask", "chat", "analyze", "connect", "assist", "plain", "recap"];
/** Claude calls the whole site may make in a day. Kept low until there are readers to need more: raise it with them. */
const AI_DAILY_CAP = 150;

/** The visitor's address, as limits count it. Cloudflare sets cf-connecting-ip at its edge, over anything the client sent. */
export function clientIp(req: Request): string {
  const cf = req.headers["cf-connecting-ip"];
  return addressKey((typeof cf === "string" && cf) || req.ip || "unknown");
}

function used(kind: Kind, subject: string): number {
  const { windowMs } = LIMITS[kind];
  const row = db
    .select({ n: count() })
    .from(usageEvents)
    .where(and(eq(usageEvents.kind, kind), eq(usageEvents.subject, subject), gt(usageEvents.at, Date.now() - windowMs)))
    .get();
  return row?.n ?? 0;
}

function record(kind: Kind, subject: string) {
  db.insert(usageEvents).values({ kind, subject, at: Date.now() }).run();
}

/** Count one action if the subject is under its limit. False means it is over. */
export function take(kind: Kind, subject: string): boolean {
  if (used(kind, subject) >= LIMITS[kind].max) return false;
  record(kind, subject);
  return true;
}

/** Whether the subject is already at its limit, without counting anything. */
export function atLimit(kind: Kind, subject: string): boolean {
  return used(kind, subject) >= LIMITS[kind].max;
}

export function isGuest(userId: string): boolean {
  return db.select({ guest: users.guest }).from(users).where(eq(users.id, userId)).get()?.guest ?? false;
}

/** Count one Claude call for this reader, if both their budget and the site's daily cap allow it. */
export function spendAi(kind: AiKind, userId: string): boolean {
  try {
    const site = db
      .select({ n: count() })
      .from(usageEvents)
      .where(and(inArray(usageEvents.kind, AI_KINDS), gt(usageEvents.at, Date.now() - DAY)))
      .get();
    if ((site?.n ?? 0) >= AI_DAILY_CAP) return false;
    const guest = isGuest(userId);
    if (guest && atLimit("guest_ai", "all")) return false;
    if (!take(kind, userId)) return false;
    if (guest) record("guest_ai", "all");
    return true;
  } catch (error) {
    // No count, no call: a broken limit must not turn into an open one.
    console.error("Usage limit check failed:", error);
    return false;
  }
}

/** Count one thing kept, if the reader is under the day's limit. Demo visitors share one. False means it is over. */
export function spendSave(userId: string): boolean {
  try {
    return isGuest(userId) ? take("guest_save", "all") : take("save", userId);
  } catch (error) {
    // As with Claude, a broken limit must not turn into an open one. But the reader has not saved enough: say what is true.
    console.error("Save limit check failed:", error);
    throw new Error("Orchard couldn’t save that. Try again in a minute.");
  }
}

/** Old counts are never read again; the daily alarm clears them. */
export function deleteOldUsage() {
  db.delete(usageEvents).where(lt(usageEvents.at, Date.now() - 2 * DAY)).run();
}
