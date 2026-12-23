# Orchard

A reader and second brain: save what you read, read it clean, keep highlights, listen, and ask Claude about it.

Live at https://orchard-reader.pages.dev

<!-- ![Orchard screenshot](screenshot.png) -->

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, D3.js
- **Hosting:** one Cloudflare Worker, deployed with `cf`; the API is Express 5 inside a Cloudflare Durable Object (Workers runtime, `nodejs_compat`)
- **Database:** the Durable Object's own SQLite, through Drizzle ORM
- **AI:** Anthropic Claude API (summaries, tagging, connections, chat, Ask)
- **Auth:** Passport.js with local strategy (email/password)

## Features

- **One-click capture** — save any URL with automatic content extraction
- **AI analysis** — auto-generated summaries, smart tags, and concept extraction
- **Knowledge connections** — AI discovers relationships between saved items
- **Semantic search** — find content by meaning, not just keywords
- **Interactive knowledge graph** — visualize how your ideas connect (D3.js)
- **Batch import** — import multiple URLs or browser bookmark files at once
- **File upload** — ingest PDFs, HTML, Markdown, and text files
- **AI chat** — ask questions about your saved knowledge base
- **Bookmarklet** — save pages from any browser with one click
- **Dark/light theme** — full theme support

## Getting Started

### Prerequisites

- Node.js 22+
- An [Anthropic API key](https://platform.claude.com/) for the AI features (everything else works without one)

### Setup

```bash
git clone https://github.com/a-ghanim/orchard.git
cd orchard
npm install
cp .dev.vars.example .dev.vars   # then fill in SESSION_SECRET (and ANTHROPIC_API_KEY)
npm run dev
```

`npm run dev` (`cf dev`) runs the reader and the API together on the Workers runtime, with a local
SQLite database in `.cloudflare/`. Open [http://localhost:5000](http://localhost:5000), create an
account, and start saving.

After a change to `shared/models/`, write the migration with `npm run db:generate`. It runs by
itself the next time the Durable Object starts.

## Deploying

```bash
npm run deploy   # cf deploy
```

One Worker, `orchard-api` (`cloudflare.config.ts`), on the Workers free plan: it serves the built
reader as static assets, and for `/api/*` it rate limits each visitor and hands the request to the
Durable Object, which runs Express next to its SQLite.

### The public address

`orchard-reader.pages.dev` belongs to a Pages project that only forwards to the Worker
(`pages/_worker.js`, through the service binding `API`). It doesn't change when Orchard does. To put
it up again:

```bash
cf pages deployments create orchard-reader --branch main --manifest '{}' --worker-js pages/_worker.js
```

### Claude

Claude is reached through Workload Identity Federation, so no API key is stored anywhere. The
`CLAUDE` binding in `cloudflare.config.ts` swaps the Worker's own short-lived Cloudflare token for an
Anthropic one on each call, and `server/ai.ts` hands it to the SDK. On the Anthropic side
(Console, Keys, Workload identity) three things trust it:

- the issuer `cloudflare`: `https://oidc.cloudflare.com/accounts/<account id>/federated`, keys by OIDC discovery;
- the rule `orchard-api`: subject exactly `worker:<orchard-api's Worker ID>`, condition
  `claims.execution == "deployed"`, the Default workspace, scope `workspace:inference` only;
- the service account `orchard-api`, which the rule signs in as.

`cf deploy` prints the issuer and subject the rule must match. Previews and `cf dev`
can't use the binding (their tokens carry another subject, and there is no local signer), so
local development reads `ANTHROPIC_API_KEY` from `.dev.vars` instead.

### Secrets

`cf workers secrets update <NAME> --worker orchard-api` asks for the value and hides it as you type.

## Environment Variables

| Variable | Description |
|---|---|
| `SESSION_SECRET` | Signs session cookies (generate with `openssl rand -hex 32`) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | "Continue with Google"; it stays hidden without them |
| `ANTHROPIC_API_KEY` | Local development only: the WIF binding has no local signer |

Locally they live in `.dev.vars`. In production the first three are Worker secrets and Claude uses the binding.

## Project Structure

```
├── client/              # React frontend
├── pages/               # The public address: forwards to orchard-api
├── server/
│   ├── worker.ts        # Worker entry: rate limit, then the Durable Object
│   ├── app.ts           # The Express app
│   ├── routes.ts, ask.ts
│   ├── db.ts            # Drizzle on the Durable Object's SQLite
│   ├── limits.ts        # Per-user and site-wide limits
│   └── auth/            # passport-local, sessions in SQLite
├── shared/              # Shared types and Drizzle models
├── drizzle/             # SQLite migrations
└── cloudflare.config.ts
```

## License

MIT
