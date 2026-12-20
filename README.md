# Orchard

A reader and second brain: save what you read, read it clean, keep highlights, listen, and ask Claude about it.

Live at https://orchard-reader.pages.dev

<!-- ![Orchard screenshot](screenshot.png) -->

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, D3.js
- **Hosting:** the reader on Cloudflare Pages; the API is Express 5 inside a Cloudflare Durable Object (Workers runtime, `nodejs_compat`)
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
git clone https://github.com/a-ghanim/Eden-PKM.git
cd Eden-PKM
npm install
cp .dev.vars.example .dev.vars   # then fill in SESSION_SECRET (and ANTHROPIC_API_KEY)
npm run dev
```

`npm run dev` runs the API under `wrangler dev` on port 8797, with a local SQLite database in
`.wrangler/`, and the reader under Vite on port 5000, which forwards `/api` to the API. Open
[http://localhost:5000](http://localhost:5000), create an account, and start saving.

After a change to `shared/models/`, write the migration with `npm run db:generate`. It runs by
itself the next time the Durable Object starts.

## Deploying

Two parts, both on the Workers free plan, the same way 1-Lab runs:

- **`orchard-reader`**, a Pages project (`pages/`): the built reader from `dist/public`. Its one
  function forwards `/api/*` to the API through a service binding.
- **`orchard-api`**, a Worker (`wrangler.jsonc`): rate limits each visitor, then hands the request
  to the Durable Object, which runs Express next to its SQLite. It has no public address of its own.

Claude is reached through Workload Identity Federation, so no API key is stored anywhere. The
`CLAUDE` binding in `wrangler.jsonc` swaps the Worker's own short-lived Cloudflare token for an
Anthropic one on each call, and `server/ai.ts` hands it to the SDK. On the Anthropic side
(Console, Keys, Workload identity) three things trust it:

- the issuer `cloudflare`: `https://oidc.cloudflare.com/accounts/<account id>/federated`, keys by OIDC discovery;
- the rule `orchard-api`: subject exactly `worker:<orchard-api's Worker ID>`, condition
  `claims.execution == "deployed"`, the Default workspace, scope `workspace:inference` only;
- the service account `orchard-api`, which the rule signs in as.

`wrangler deploy` prints the issuer and subject the rule must match. Previews and `wrangler dev`
can't use the binding (their tokens carry another subject, and there is no local signer), so
local development reads `ANTHROPIC_API_KEY` from `.dev.vars` instead.

```bash
openssl rand -hex 32 | npx wrangler secret put SESSION_SECRET   # once
npm run deploy                                                  # API, then the reader
```

## Environment Variables

| Variable | Description |
|---|---|
| `SESSION_SECRET` | Signs session cookies (generate with `openssl rand -hex 32`) |
| `ANTHROPIC_API_KEY` | Local development only: the WIF binding has no local signer |

Locally they live in `.dev.vars`. In production `SESSION_SECRET` is a Worker secret and Claude uses the binding.

## Project Structure

```
├── client/              # React frontend (built to dist/public)
├── pages/               # The Pages project: forwards /api to orchard-api
├── server/
│   ├── worker.ts        # Worker entry: rate limit, then the Durable Object
│   ├── app.ts           # The Express app
│   ├── routes.ts, ask.ts
│   ├── db.ts            # Drizzle on the Durable Object's SQLite
│   ├── limits.ts        # Per-user and site-wide limits
│   └── auth/            # passport-local, sessions in SQLite
├── shared/              # Shared types and Drizzle models
├── drizzle/             # SQLite migrations
└── wrangler.jsonc
```

## License

MIT
