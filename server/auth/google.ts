import { createHash, randomBytes } from "crypto";
import type { Express, Request, Response } from "express";
import type { User } from "@shared/models/auth";
import { clientIp, take } from "../limits";
import { authStorage } from "./storage";
import { welcome } from "./welcome";

/**
 * "Continue with Google": OpenID Connect's code flow with PKCE. It is off until GOOGLE_CLIENT_ID and
 * GOOGLE_CLIENT_SECRET are set (`cf workers secrets update`); the sign-in page asks /api/auth/methods and shows the
 * button only when it is on. Google sends people back to <site>/api/auth/google/callback.
 */
const AUTHORIZE = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN = "https://oauth2.googleapis.com/token";
const ISSUERS = ["https://accounts.google.com", "accounts.google.com"];
const TRIP_MS = 10 * 60 * 1000;

declare module "express-session" {
  interface SessionData {
    google?: { state: string; nonce: string; verifier: string; at: number };
  }
}

/** Whether "Continue with Google" is set up. */
export const isOn = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

let checked: Promise<boolean> | null = null;
/**
 * Whether Google takes our secret, asked once with a code that can't be real: 401 means the secret is wrong, anything
 * else is only about the code. The button stays hidden while it is wrong. A new secret restarts the Worker, which asks again.
 */
function accepted(): Promise<boolean> {
  checked ??= fetch(TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: "check",
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: "https://orchard-reader.pages.dev/api/auth/google/callback",
      grant_type: "authorization_code",
    }).toString(),
    signal: AbortSignal.timeout(5_000),
  }).then(
    (answer) => {
      if (answer.status === 401) console.error("Google refuses GOOGLE_CLIENT_SECRET, so its button is hidden");
      return answer.status !== 401;
    },
    () => {
      checked = null;
      return true;
    },
  );
  return checked;
}

const secret = () => randomBytes(32).toString("base64url");

/** The address Google returns to. Google itself refuses any address the client was not registered with. */
function callbackUrl(req: Request): string {
  const host = req.get("host") ?? "";
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(host);
  return `${local ? "http" : "https"}://${host}/api/auth/google/callback`;
}

interface Claims {
  iss?: string;
  aud?: string;
  exp?: number;
  nonce?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean;
  given_name?: string;
  family_name?: string;
}

/** Trades the code for who the person is. The token comes straight from Google over TLS, so its claims are checked, not its signature. */
async function whoIs(code: string, verifier: string, nonce: string, redirectUri: string): Promise<Claims & { sub: string; email: string }> {
  const answer = await fetch(TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }).toString(),
    signal: AbortSignal.timeout(10_000),
  });
  if (!answer.ok) throw new Error(`Google's token endpoint answered ${answer.status}`);
  const { id_token } = (await answer.json()) as { id_token?: string };
  const claims = JSON.parse(Buffer.from((id_token ?? "").split(".")[1] ?? "", "base64url").toString("utf8")) as Claims;
  if (!ISSUERS.includes(claims.iss ?? "")) throw new Error("Wrong issuer");
  if (claims.aud !== process.env.GOOGLE_CLIENT_ID) throw new Error("Wrong audience");
  if (!claims.exp || claims.exp * 1000 < Date.now()) throw new Error("Expired token");
  if (claims.nonce !== nonce) throw new Error("Wrong nonce");
  if (!claims.sub || !claims.email || claims.email_verified !== true) throw new Error("No verified email");
  return claims as Claims & { sub: string; email: string };
}

export function registerGoogleRoutes(app: Express): void {
  const back = (res: Response, problem: "google" | "email_taken" | "limit") => res.redirect(`/sign-in?problem=${problem}`);

  app.get("/api/auth/methods", async (_req, res) => {
    res.json({ google: isOn() && (await accepted()) });
  });

  app.get("/api/auth/google", (req, res, next) => {
    if (!isOn()) return back(res, "google");
    const trip = { state: secret(), nonce: secret(), verifier: secret(), at: Date.now() };
    req.session.google = trip;
    req.session.save((err) => {
      if (err) return next(err);
      const query = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        redirect_uri: callbackUrl(req),
        response_type: "code",
        scope: "openid email profile",
        state: trip.state,
        nonce: trip.nonce,
        code_challenge: createHash("sha256").update(trip.verifier).digest("base64url"),
        code_challenge_method: "S256",
        prompt: "select_account",
      });
      res.redirect(`${AUTHORIZE}?${query}`);
    });
  });

  app.get("/api/auth/google/callback", async (req, res, next) => {
    const trip = req.session.google;
    delete req.session.google;
    const { code, state, error } = req.query;
    // They pressed Cancel at Google.
    if (error === "access_denied") return res.redirect("/sign-in");
    if (!isOn() || !trip || typeof code !== "string" || state !== trip.state || Date.now() - trip.at > TRIP_MS) return back(res, "google");
    try {
      const who = await whoIs(code, trip.verifier, trip.nonce, callbackUrl(req));
      let user: User | undefined = await authStorage.getUserByGoogleId(who.sub);
      if (!user) {
        // Orchard never checked that a password account's email belongs to whoever typed it, so Google may not open one.
        if (await authStorage.isEmailTaken(who.email)) return back(res, "email_taken");
        if (!take("register", clientIp(req))) return back(res, "limit");
        const profile = { googleId: who.sub, email: who.email.toLowerCase(), firstName: who.given_name, lastName: who.family_name };
        if (req.user?.guest) user = await authStorage.adoptGuest(req.user.id, profile);
        else {
          user = await authStorage.createGoogleUser(profile);
          welcome(user.id);
        }
      }
      req.login(user, (err) => (err ? next(err) : res.redirect("/")));
    } catch (problem) {
      console.error("Google sign-in failed:", problem instanceof Error ? problem.message : problem);
      back(res, "google");
    }
  });
}
