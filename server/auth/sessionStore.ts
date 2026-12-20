import session from "express-session";
import { eq, lt } from "drizzle-orm";
import { sessions } from "@shared/schema";
import { db } from "../db";

/** Keeps express-session's sessions in the app's own database. */
export class DatabaseSessionStore extends session.Store {
  constructor(private ttl: number) {
    super();
  }

  get(sid: string, done: (err: unknown, session?: session.SessionData | null) => void) {
    try {
      const row = db.select().from(sessions).where(eq(sessions.sid, sid)).get();
      done(null, row && row.expire.getTime() > Date.now() ? (row.sess as unknown as session.SessionData) : null);
    } catch (error) {
      done(error);
    }
  }

  set(sid: string, sess: session.SessionData, done?: (err?: unknown) => void) {
    try {
      const expire = new Date(Date.now() + this.ttl);
      const value = sess as unknown as Record<string, unknown>;
      db.insert(sessions)
        .values({ sid, sess: value, expire })
        .onConflictDoUpdate({ target: sessions.sid, set: { sess: value, expire } })
        .run();
      done?.();
    } catch (error) {
      done?.(error);
    }
  }

  destroy(sid: string, done?: (err?: unknown) => void) {
    try {
      db.delete(sessions).where(eq(sessions.sid, sid)).run();
      done?.();
    } catch (error) {
      done?.(error);
    }
  }
}

/** Expired sessions are never read again; the daily alarm clears them. */
export function deleteExpiredSessions() {
  db.delete(sessions).where(lt(sessions.expire, new Date())).run();
}
