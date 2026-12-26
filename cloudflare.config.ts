import { bindings, defineConfig, exports } from "cf/config";

/**
 * All of Orchard is one Worker: the built reader as static assets, and the API (server/worker.ts), which hands each
 * request to one Durable Object running the Express app next to its own SQLite.
 */
export default defineConfig({
  accountId: "4dc5a165a1b4a545c3c4dc78b682adbb",
  worker: ({ mode }) => ({
    name: "orchard-api",
    entrypoint: "server/worker.ts",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    // Reachable only through the Pages project that holds the public address (pages/).
    workersDev: false,
    previewUrls: false,
    observability: { enabled: true },
    assets: { notFoundHandling: "single-page-application", runWorkerFirst: ["/api/*"] },
    exports: { Server: exports.durableObject({ storage: "sqlite" }) },
    env: {
      SERVER: bindings.durableObject({ worker: "orchard-api", exportName: "Server" }),
      // Requests per visitor per minute, before anything reaches the app.
      FLOOD: bindings.rateLimit({ namespace: "1201", simple: { limit: 300, period: 60 } }),
      // Claude through Workload Identity Federation: no API key is stored anywhere. Anthropic's rule trusts only this
      // Worker's deployed versions (subject worker:<id>, execution "deployed") and gives them inference in the Default
      // workspace, as the orchard-api service account. Local dev has no such token: ANTHROPIC_API_KEY in .dev.vars.
      CLAUDE: bindings.federatedCredential({
        provider: "anthropic",
        organizationId: "21767fbb-43eb-4c03-be7c-3792512aa9a8",
        federationRuleId: "fdrl_01DQPVaXFLs9ywGnpsYuRDy8",
        serviceAccountId: "svac_01BwapHB4e1yYEDeqMakpYVr",
        workspaceId: "wrkspc_01BnqhW7iW97tjebha6NkWeM",
      }),
      SESSION_SECRET: bindings.secret(),
      // "Continue with Google" shows itself only while Google accepts these.
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      // Declared for `cf dev` alone, which hands the Worker only what is declared here. Deployed, there is no key.
      ...(mode === "development" && { ANTHROPIC_API_KEY: bindings.secret() }),
    },
  }),
});
