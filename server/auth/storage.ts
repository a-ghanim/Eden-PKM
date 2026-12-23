import { users, type User, type InsertUser } from "@shared/models/auth";
import { db } from "../db";
import { and, eq, sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const buf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return buf.toString("hex") === hashed;
}

export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(data: { email: string; password: string; firstName?: string; lastName?: string }): Promise<User>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  isEmailTaken(email: string): Promise<boolean>;
  createGoogleUser(data: { googleId: string; email: string; firstName?: string; lastName?: string }): Promise<User>;
  createGuest(): Promise<User>;
  adoptGuest(id: string, data: { email: string; password?: string; googleId?: string; firstName?: string; lastName?: string }): Promise<User>;
  getUserByApiToken(token: string): Promise<User | undefined>;
  getOrCreateApiToken(userId: string): Promise<string>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.id, id)).get();
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    // Older accounts keep the email as it was typed, so capitals only matter when two accounts differ by them.
    return (
      db.select().from(users).where(eq(users.email, email)).get() ??
      db.select().from(users).where(sql`lower(${users.email}) = ${email.toLowerCase()}`).get()
    );
  }

  async createUser(data: { email: string; password: string; firstName?: string; lastName?: string }): Promise<User> {
    const hashedPassword = await hashPassword(data.password);
    return db
      .insert(users)
      .values({
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
      })
      .returning()
      .get();
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.googleId, googleId)).get();
  }

  /** Whatever the capitals: older accounts keep the email as it was typed. */
  async isEmailTaken(email: string): Promise<boolean> {
    return Boolean(db.select({ id: users.id }).from(users).where(sql`lower(${users.email}) = ${email.toLowerCase()}`).get());
  }

  async createGoogleUser(data: { googleId: string; email: string; firstName?: string; lastName?: string }): Promise<User> {
    // Nobody knows this password, so the account opens only through Google.
    const password = await hashPassword(randomBytes(32).toString("hex"));
    return db.insert(users).values({ ...data, password }).returning().get();
  }

  /** A visitor to the open demo. The password is no hash of anything, so nobody can sign in to it. */
  async createGuest(): Promise<User> {
    return db.insert(users).values({ email: `${randomUUID()}@demo.invalid`, password: "none.none", guest: true }).returning().get();
  }

  /** The visitor makes an account: the same library, now theirs to keep. */
  async adoptGuest(id: string, data: { email: string; password?: string; googleId?: string; firstName?: string; lastName?: string }): Promise<User> {
    const password = await hashPassword(data.password ?? randomBytes(32).toString("hex"));
    const user = db
      .update(users)
      .set({ ...data, password, guest: false })
      .where(and(eq(users.id, id), eq(users.guest, true)))
      .returning()
      .get();
    if (!user) throw new Error("No such guest");
    return user;
  }

  async getUserByApiToken(token: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.apiToken, token)).get();
  }

  async getOrCreateApiToken(userId: string): Promise<string> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }
    if (user.apiToken) {
      return user.apiToken;
    }
    const newToken = `eden_${randomUUID().replace(/-/g, "")}`;
    db.update(users).set({ apiToken: newToken }).where(eq(users.id, userId)).run();
    return newToken;
  }
}

export const authStorage = new AuthStorage();
