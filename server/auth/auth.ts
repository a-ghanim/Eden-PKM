import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import { authStorage, comparePasswords } from "./storage";
import type { User } from "@shared/models/auth";
import { atLimit, clientIp, take } from "../limits";
import { DatabaseSessionStore } from "./sessionStore";
import { isOn, registerGoogleRoutes } from "./google";
import { welcome } from "./welcome";
import { addDemo, deleteGuest } from "../demo";

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      firstName: string | null;
      lastName: string | null;
      profileImageUrl: string | null;
      apiToken: string | null;
      guest: boolean;
    }
  }
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);

  const sessionTtl = 7 * 24 * 60 * 60 * 1000;

  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      store: new DatabaseSessionStore(sessionTtl),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        // Secure whenever the request came in over HTTPS (trust proxy reads x-forwarded-proto).
        secure: "auto",
        maxAge: sessionTtl,
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await authStorage.getUserByEmail(email);
          if (!user || !(await comparePasswords(password, user.password))) {
            return done(null, false, { message: `That email and password don’t match.${isOn() ? " If you joined with Google, continue with Google." : ""}` });
          }
          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await authStorage.getUser(id);
      if (!user) return done(null, undefined);
      // The password hash stays in the database: req.user is what /api/auth/user sends back.
      const { password: _, ...safeUser } = user;
      done(null, safeUser);
    } catch (err) {
      done(err);
    }
  });

  // Register
  app.post("/api/register", async (req, res, next) => {
    try {
      const { email, password, firstName, lastName } = req.body;
      if (typeof email !== "string" || !email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }
      if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message: "Use at least 8 characters for the password" });
      }
      if (!take("register", clientIp(req))) {
        return res.status(429).json({ message: "Too many new accounts from here. Try again in an hour." });
      }

      if (await authStorage.isEmailTaken(email)) {
        return res.status(400).json({ message: "That email already has an account. Sign in instead." });
      }

      const user = req.user?.guest
        ? await authStorage.adoptGuest(req.user.id, { email, password, firstName, lastName })
        : await authStorage.createUser({ email, password, firstName, lastName });
      if (!req.user?.guest) welcome(user.id);
      req.login(user, (err) => {
        if (err) return next(err);
        const { password: _, ...safeUser } = user;
        return res.status(201).json(safeUser);
      });
    } catch (error) {
      next(error);
    }
  });

  // Login
  app.post("/api/login", (req, res, next) => {
    const ip = clientIp(req);
    if (atLimit("login_fail", ip)) {
      return res.status(429).json({ message: "Too many tries. Wait 15 minutes, then sign in again." });
    }
    passport.authenticate("local", (err: Error | null, user: User | false, info: { message: string }) => {
      if (err) return next(err);
      if (!user) {
        take("login_fail", ip);
        return res.status(401).json({ message: info?.message || "Login failed" });
      }
      req.login(user, (err) => {
        if (err) return next(err);
        const { password: _, ...safeUser } = user;
        return res.json(safeUser);
      });
    })(req, res, next);
  });

  registerGoogleRoutes(app);

  // The open demo: a library of its own for whoever asks, no account needed.
  app.post("/api/demo", async (req, res, next) => {
    try {
      if (req.user) return res.json(req.user);
      if (!take("guest", clientIp(req))) {
        return res.status(429).json({ message: "Too many demos opened from here. Try again in an hour." });
      }
      const user = await authStorage.createGuest();
      addDemo(user.id);
      req.login(user, (err) => {
        if (err) return next(err);
        const { password: _, ...safeUser } = user;
        return res.status(201).json(safeUser);
      });
    } catch (error) {
      next(error);
    }
  });

  // Logout
  app.post("/api/logout", (req, res) => {
    if (req.user?.guest) deleteGuest(req.user.id);
    req.logout(() => {
      res.json({ message: "Logged out" });
    });
  });

  // Get current user
  app.get("/api/auth/user", (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    return res.json(req.user);
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};
