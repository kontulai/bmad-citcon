# Trend Tracker Demo (app)

> **⚠️ This is a conference experiment, not a real product.** It was built solely to evaluate
> the [BMAD](https://github.com/bmad-code-org/BMAD-METHOD) AI agent framework during the
> [CITCON](https://citconf.com/) conference. It is an unofficial, non-commercial
> reimplementation. **All credit for the original concept and design goes to the original
> [Slimming with Strangers](https://www.slimmingwithstrangers.com) by Diamond Sky Software** —
> this project is not affiliated with or endorsed by them. See the [root README](../README.md)
> for the full story.

A [Next.js](https://nextjs.org) app: an anonymity-first social weight tracker with a
Hacker's-Diet-style EWMA trend line.

## Getting started

```bash
# 1. Configure environment
cp .env.example .env.local
# then set AUTH_SECRET to a fresh 32-byte hex value, e.g.:
#   openssl rand -hex 32

# 2. Install dependencies
pnpm install

# 3. (Optional) seed demo data
node scripts/seed-demo.mjs

# 4. Run the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Never commit `.env.local` or `data/*.db`** — both are git-ignored. `AUTH_SECRET` is a
> secret; generate a unique one and rotate it if it is ever exposed.

## Tech

- Next.js (App Router) + TypeScript
- Drizzle ORM over SQLite (`data/app.db`)
- better-auth for authentication
- Vitest for tests (`pnpm test`)
