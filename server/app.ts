import express, { type NextFunction, type Request, type Response } from "express";
import { registerRoutes } from "./routes";

/** Orchard's whole API as one Express app; server/worker.ts serves it from a Durable Object. */
export async function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
      if (req.path.startsWith("/api")) {
        // Method, path, status and time only: a response body is never copied into the log.
        console.log(`${req.method} ${req.path} ${res.statusCode} in ${Date.now() - start}ms`);
      }
    });
    next();
  });

  await registerRoutes(app);

  app.use("/api", (_req, res) => {
    res.status(404).json({ message: "Not found" });
  });

  app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    console.error("Internal Server Error:", err);
    if (res.headersSent) return next(err);
    const status = err.status || err.statusCode || 500;
    res.status(status).json({ message: status >= 500 ? "Internal Server Error" : err.message || "Error" });
  });

  return app;
}
