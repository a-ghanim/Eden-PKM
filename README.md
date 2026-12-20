# Orchard

A reader and second brain: save what you read, read it clean, keep highlights, listen, and ask Claude about it.

Live at https://orchard.abdou-ghanim.workers.dev

<!-- ![Orchard screenshot](screenshot.png) -->

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, D3.js
- **Backend:** Express 5 inside a Cloudflare Durable Object (Workers runtime, `nodejs_compat`)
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

One Worker serves both halves: the built reader from `dist/public`, and `/api` from the Durable
Object. It runs on the Workers free plan.

```bash
npx wrangler secret put SESSION_SECRET      # once; `openssl rand -hex 32`
npx wrangler secret put ANTHROPIC_API_KEY   # once, for the AI features
npm run deploy
```

## Environment Variables

| Variable | Description |
|---|---|
| `SESSION_SECRET` | Signs session cookies (generate with `openssl rand -hex 32`) |
| `ANTHROPIC_API_KEY` | Anthropic API key for the AI features |

Locally they live in `.dev.vars`; in production they are Worker secrets.

## Project Structure

```
├── client/              # React frontend (built to dist/public)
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
