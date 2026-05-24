---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-bmad-citcon-2026-05-23/prd.md
  - _bmad-output/planning-artifacts/briefs/brief-bmad-citcon-2026-05-23/brief.md
  - _bmad-output/planning-artifacts/briefs/brief-bmad-citcon-2026-05-23/addendum.md
workflowType: 'architecture'
project_name: 'bmad-citcon'
user_name: 'Ilmari'
date: '2026-05-23'
lastStep: 8
status: 'complete'
completedAt: '2026-05-23'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
15 FRs across 7 features. Architecturally they cluster into:
- **Identity & access** (FR-1–4): anonymous accounts, pseudonym+emoji, sessions, password reset, optional target weight. Email/password private; pseudonym+emoji are the only public identity.
- **Weight data & trend** (FR-5–9): one weigh-in per day (same-day editable), EWMA-smoothed trend line, selectable ranges (all/year/3mo), color-coded points, daily deficit/excess + relative excess. The signature feature.
- **Public surfaces** (FR-10–12): unauthenticated directory ordered by recency and profile/chart views, exposing non-identifying fields only.
- **Community** (FR-13–14): authed comments on activities; private 1:1 conversations.
- **Scripted coaching** (FR-15): branching, pre-authored dialogue (no generative AI).

**Non-Functional Requirements:**
- **Privacy/anonymity (load-bearing, §8):** structural separation of private data (email, raw weights) from the public projection (pseudonym, emoji, trend shape, relative excess). No real name, email, absolute weight, or photo ever on a public surface — including the unauthenticated directory/API.
- Chart must render gracefully with very few weigh-ins (empty/low-data state).
- Responsive web, PWA-installable. Free; no payments.
- Authorization model: public read for directory/profiles; authenticated write for weigh-ins, comments, messages.

**Scale & Complexity:**
Hobby/personal testing build. Modest data volume, single-region, no multi-tenancy, no regulatory regime, no real-time collaboration.
- Primary domain: full-stack web (PWA)
- Complexity level: low–medium
- Estimated architectural components: ~6 (web client, API/app server, auth, datastore, trend-computation module, Dr Cynthia content/dialogue module)

### Technical Constraints & Dependencies

- **Reference parity (not binding):** original is React SPA + Rails, server-rendered SVG charts, Devise-style session auth. The clone may adopt or diverge from this stack (open decision).
- **EWMA formula** parked from the PRD for confirmation here (Hacker's Diet, α≈0.1 — verify exact constant/method before implementing FR-6).
- No external paid services required; emoji avatars only (no image storage/CDN needed).

### Cross-Cutting Concerns Identified

- **Anonymity/privacy boundary** — the public projection must be derived such that private fields are never serializable to public consumers; affects data model, API serialization, and authorization on every endpoint.
- **Authentication & session management** — spans all authed write paths.
- **Authorization** — public-read vs authenticated-write, plus 1:1 conversation participant scoping.
- **Trend computation** — deterministic EWMA shared by chart rendering and the directory's relative-excess field; server vs client placement TBD.
- **Dr Cynthia content model** — branching dialogue authored as data, not code.

## Starter Template Evaluation

### Primary Technology Domain
Full-stack web application (Next.js, App Router, TypeScript), PWA-installable. Single codebase for UI + API routes, SQLite datastore. Personal/testing scale.

### Starter Options Considered
- **`create-next-app` (official)** — *Selected.* Minimal, official, always current; in 2026 its defaults (TS, Tailwind, ESLint, App Router, Turbopack) already match what we want, with no opinionated extras to strip out.
- **T3 Stack (`create-t3-app`)** — Next.js + tRPC + Prisma + NextAuth + Tailwind. Great stack, but bundles NextAuth (weaker fit for our credentials model) and Prisma (we prefer Drizzle for SQLite), so we'd fight defaults.
- **next-forge / SaaS starters** — Production SaaS kits (billing, multi-tenancy, teams). Overkill and contrary to the "no payments / single pool" scope.

### Selected Starter: `create-next-app@latest` (Next.js 16.x) + layered foundation
**Rationale:** Official, current, and its 2026 defaults are exactly our baseline. We then layer the data + auth choices the app actually needs (Drizzle/SQLite, Better Auth) rather than inheriting a heavier starter's opinions. This keeps the foundation lean and faithful to a personal test build.

**Initialization Command:**
```bash
# Scaffolds TypeScript, Tailwind, ESLint, App Router, Turbopack, @/* alias
pnpm create next-app@latest slimming-with-strangers

# Data layer — Drizzle ORM + SQLite
pnpm add drizzle-orm better-sqlite3
pnpm add -D drizzle-kit @types/better-sqlite3

# Auth — Better Auth (email/password + DB sessions, Drizzle adapter)
pnpm add better-auth
```

**Architectural Decisions Provided by Starter / Foundation:**

- **Language & Runtime:** TypeScript end-to-end; Node runtime; React 19 (App Router, Server Components/Functions).
- **Styling Solution:** Tailwind CSS (starter default).
- **Build Tooling:** Turbopack dev/build, ESLint configured, `@/*` import alias.
- **Data Layer:** Drizzle ORM over SQLite (`better-sqlite3`); schema-as-TypeScript; `drizzle-kit push` for dev iteration, `drizzle-kit migrate` for reproducible migrations. Easy later swap to Postgres if the project outgrows SQLite.
- **Auth:** Better Auth — email/password, sessions, password reset; Drizzle/SQLite adapter. Aligns with the anonymity model (email private; pseudonym+emoji public).
- **Code Organization:** Next.js App Router conventions (`app/` routes, Server Components by default, route handlers for API, `@/*` alias). Server-side data access keeps raw weights off the client except for the owner.
- **Development Experience:** Turbopack hot reload, TypeScript checking, `AGENTS.md` present to guide AI implementation.

**Versions verified (May 2026):** Next.js 16.2.6; Drizzle ORM is the de-facto Next.js default ORM with SQLite support; Lucia deprecated (Mar 2025) → Better Auth selected for credentials/email-password auth.

**Note:** Project initialization using these commands should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Privacy/anonymity data model (public projection vs private store)
- EWMA trend computation (formula + server-side placement)
- Chart rendering approach
- API design pattern

**Important Decisions (Shape Architecture):**
- Input validation strategy
- Dr Cynthia content model
- Comment/message retrieval (realtime vs fetch)

**Deferred Decisions (Post-MVP):**
- Production hosting / Postgres migration (SQLite + local dev for the test build; documented swap path)
- Rate limiting, analytics, email-deliverability hardening

### Data Architecture

**Datastore:** SQLite via `better-sqlite3`, accessed through Drizzle ORM (schema-as-TypeScript). `drizzle-kit push` in dev, `drizzle-kit migrate` for reproducible migrations. Single-file DB; documented path to swap the Drizzle driver to Postgres later with no query rewrites.

**Privacy/anonymity data model (load-bearing):** The schema structurally separates *private* from *public* data, and a dedicated server-side **public projection** is the ONLY shape ever serialized to non-owners.
- `user` (private): id, email, hashed password, weight unit (default kg), created_at. Never serialized publicly.
- `slimmer` / profile: id, user_id, pseudonym (unique, alphanumeric), emoji avatar, optional target_weight (private), new/lost flags. Public fields: pseudonym, emoji only.
- `weigh_in` (private, owner-only): id, slimmer_id, date, raw weight value. **Raw values never leave the server except to the owning user.**
- `activity`, `comment`, `conversation`, `message`: reference slimmers; rendered with pseudonym+emoji only.
- **Public projection** (for `/slimmers` directory + profiles): pseudonym, emoji, last_weigh_in_at, signed **relative excess** (gap to target, never absolute weight), new/lost flags, and a chart rendered as offsets — no absolute weights.

**Validation:** Zod schemas validate all inputs (registration, weigh-in, comment, message, target) at the server boundary; types shared with the client.

### Authentication & Security

**Auth:** Better Auth — email/password + server sessions, password reset by email, Drizzle/SQLite adapter. Email is private; pseudonym+emoji are the public identity.

**Authorization model:**
- **Public read (no auth):** directory (`/slimmers`), public profiles + rendered charts — public projection only.
- **Authenticated write:** weigh-ins, comments, messages, profile/target edits.
- **Owner-scoped:** raw weigh-in values readable only by their owner; conversations readable only by their two participants.
- Enforcement lives in the server data-access layer so no route can accidentally over-serialize.

### API & Communication Patterns

- **Authed mutations → Next.js Server Actions** (weigh-in, comment, message, target, profile). Co-located, type-safe, no hand-written endpoints.
- **Public read API → Route Handlers** returning JSON (e.g., `GET /api/slimmers`), mirroring the original's public `/slimmers.json`. Confirms the "viewable without login" PRD decision.
- **Trend chart → Route Handler returning SVG** (e.g., `GET /api/slimmers/:id/chart.svg?range=all|year|3m`), parity with the original's server-rendered `weights.svg`. Keeps raw data + EWMA math on the server.
- **Error handling:** consistent typed results from Server Actions; Route Handlers return standard HTTP status codes (401 for authed-only writes, 404 for missing slimmer).
- **No realtime:** comments/messages fetched on load (optional light polling for a conversation view). Sufficient at personal scale; avoids websocket infrastructure.

### Trend Computation (the signature)

- **Formula:** EWMA, Hacker's Diet — `trend_t = trend_{t-1} + 0.1 × (weight_t − trend_{t-1})`, α = 0.1, seeded with the first weigh-in. Pure, deterministic TypeScript module (`lib/trend.ts`), unit-tested.
- **Daily Deficit/Excess:** derived from the trend slope (weight change per day); expressible as a daily caloric figure (~7700 kcal/kg).
- **Point coloring:** green = below trend, red = above trend, gold = at/under target; latest point emphasized.
- **Placement:** runs server-side only; feeds both the SVG renderer and the directory's relative-excess field. Clients never receive raw weights of other users.

### Frontend Architecture

- **Next.js App Router**, React Server Components by default; Client Components only for interactive bits (weigh-in keypad, range toggle, comment/message forms, Dr Cynthia dialogue).
- **State:** server state via RSC + Server Actions; minimal client state (no global store needed at this scale).
- **Styling:** Tailwind CSS. **PWA:** web app manifest + a service worker for installability (PWA-installable per PRD).

### Dr Cynthia (Scripted Coach)

- Dialogue authored as **static data** (TypeScript/JSON): topics → nodes → response options, no generative AI. Served via a Route Handler / loaded as data; advanced by selecting offered options. Content can start minimal and grow (per PRD `[NOTE FOR PM]`).

### Infrastructure & Deployment

- **Local-first** for the test build: SQLite file, `pnpm dev` (Turbopack). Single environment, env vars for auth secret + DB path.
- **Documented future path:** swap Drizzle driver to Postgres + deploy to Railway/Fly/Render if it outgrows local. Not built now.

### Decision Impact Analysis

**Implementation Sequence:**
1. Project init (`create-next-app` + Drizzle + Better Auth) — first story.
2. Schema + public-projection data-access layer (privacy boundary).
3. Auth + onboarding (pseudonym/emoji).
4. Weigh-in + `lib/trend.ts` (EWMA) + unit tests.
5. SVG chart renderer.
6. Public directory + profile (Route Handler JSON + chart SVG).
7. Activity feed + comments.
8. Conversations.
9. Dr Cynthia dialogue.
10. PWA manifest/service worker.

**Cross-Component Dependencies:**
- The public-projection layer underpins the directory, profiles, comments, and messaging — build it before any public surface.
- `lib/trend.ts` feeds both the SVG renderer and the directory's relative-excess; build before charts and directory.
- Server-rendered SVG makes the "no raw weights to clients" rule structural, simplifying every downstream public surface.

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined
**Critical Conflict Points Identified:** ~8 areas where agents could diverge — DB naming, public-API field casing, code/file naming, project structure, Server Action result shape, error handling, the privacy projection, and date handling. The privacy projection is the highest-stakes pattern.

### Naming Patterns

**Database (Drizzle/SQLite):**
- Tables: `snake_case`, plural — `users`, `slimmers`, `weigh_ins`, `activities`, `comments`, `conversations`, `messages`.
- Columns: `snake_case` — `created_at`, `target_weight`. Foreign keys: `<entity>_id` (`slimmer_id`).
- Schema lives in `db/schema.ts`; one Drizzle table object per entity, camelCase TS binding mapping to snake_case column.

**API:**
- Public Route Handlers under `app/api/...`; resource paths plural — `/api/slimmers`, `/api/slimmers/[id]`, `/api/slimmers/[id]/chart.svg`.
- Route params: Next bracket form `[id]`; query params `snake_case` (`?range=3m`).
- **Public JSON uses `snake_case` field names** (parity with the original: `last_weigh_in_at`, `excess`, `new`, `lost`). Internal TypeScript stays `camelCase`; the public projection maps between them.

**Code:**
- Components: `PascalCase` files — `WeighInKeypad.tsx`, `SlimmerCard.tsx`.
- Non-component modules: `camelCase` files — `lib/trend.ts`, `lib/publicProjection.ts`.
- Functions/vars: `camelCase`; types/interfaces: `PascalCase`; Server Actions: verb-first — `logWeighIn`, `postComment`, `sendMessage`.

### Structure Patterns
- **Feature-first under `app/`** (route groups for `(public)` and `(authed)`); shared primitives in `components/ui/`.
- `lib/` for pure logic (`trend.ts`, validation schemas, `publicProjection.ts`); `db/` for schema + client + migrations; `actions/` (or co-located `actions.ts`) for Server Actions; `content/drCynthia/` for dialogue data.
- **Tests co-located** as `*.test.ts(x)` using Vitest; `lib/trend.test.ts` is mandatory.
- Env vars in `.env.local`; documented in `.env.example`.

### Format Patterns
- **Server Actions return a discriminated result:** `{ ok: true; data: T } | { ok: false; error: string }`. No throwing across the action boundary for expected failures.
- **Route Handlers** return JSON directly with proper HTTP status (`200`, `401` authed-only, `404` missing). Public reads need no auth.
- Dates: ISO-8601 UTC strings in APIs (`created_at`); a Weigh-In's day is a calendar `YYYY-MM-DD`.
- JSON: real booleans; `null` for absent (not empty string). Internal camelCase; public-API snake_case (above).

### Communication & State Patterns
- Server state via RSC + Server Actions; revalidate with `revalidatePath`/`revalidateTag` after mutations. No global client store.
- Client interactivity uses `useActionState` + `useFormStatus` for pending/error UI.
- Mutations flow exclusively through Server Actions; reads through RSC or public Route Handlers.

### Process Patterns
- **Validation:** every Server Action and Route-Handler input validated with a Zod schema from `lib/validation/` before touching the DB.
- **Error handling:** user-facing messages are friendly and generic; **errors never include private data** (email, raw weights). Server logs detail; client sees the safe `error` string.
- **Loading:** RSC streaming + `Suspense`/`loading.tsx` for routes; per-form pending state for actions.
- **Auth flow:** Better Auth session checked in a server util (`requireSession()`); authed-only Server Actions/handlers call it first.

### Enforcement Guidelines
**All AI Agents MUST:**
- Serialize any Slimmer/Weigh-In to a non-owner **only** via `lib/publicProjection.ts` — never return raw Drizzle rows of `weigh_ins` or `users` to clients/other users.
- Compute trend/excess **only** through `lib/trend.ts` (single source of truth; unit-tested).
- Validate all external input with a shared Zod schema before persistence.
- Keep raw weight values server-side except for the owning user.

**Enforcement:** a `publicProjection` unit test asserts no private fields leak; `lib/trend.test.ts` pins the EWMA math; TypeScript types make the public DTO the only public-facing shape.

### Pattern Examples
**Good:** `const dto = toPublicSlimmer(row); return Response.json(dto)` → returns `{ name, avatar, last_weigh_in_at, excess, new, lost }` only.
**Anti-pattern:** `return Response.json(slimmerRow)` (leaks `user_id`, joins, or raw weights); recomputing EWMA inline in a component; returning absolute weights to the directory.

## Project Structure & Boundaries

### Complete Project Directory Structure
```
slimming-with-strangers/
├── README.md
├── package.json
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs              # Tailwind
├── drizzle.config.ts               # drizzle-kit config (SQLite)
├── vitest.config.ts
├── AGENTS.md                       # from create-next-app; AI implementation guidance
├── .env.local                      # AUTH_SECRET, DATABASE_PATH (gitignored)
├── .env.example
├── .gitignore
├── data/
│   └── app.db                      # SQLite file (gitignored)
├── public/
│   ├── manifest.webmanifest        # PWA (FR: PWA-installable)
│   ├── sw.js                       # service worker
│   └── icons/                      # apple-touch-icon etc.
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── globals.css
    │   ├── (public)/               # unauthenticated surfaces
    │   │   ├── page.tsx            # landing
    │   │   ├── slimmers/
    │   │   │   ├── page.tsx        # FR-10 Directory (public)
    │   │   │   └── [id]/
    │   │   │       └── page.tsx    # FR-11/12 public profile + chart + activity
    │   │   ├── login/page.tsx      # FR-3
    │   │   ├── register/page.tsx   # FR-1/2 (pseudonym + emoji)
    │   │   └── reset-password/page.tsx  # FR-3
    │   ├── (authed)/
    │   │   ├── home/page.tsx       # FR-5 weigh-in + own trend chart (FR-6–9)
    │   │   ├── settings/page.tsx   # FR-4 target weight, unit
    │   │   ├── conversations/
    │   │   │   ├── page.tsx        # FR-14 inbox
    │   │   │   └── [id]/page.tsx   # FR-14 thread
    │   │   └── dr-cynthia/page.tsx # FR-15
    │   └── api/
    │       ├── auth/[...all]/route.ts        # Better Auth handler
    │       ├── slimmers/route.ts             # GET public directory JSON (FR-10)
    │       └── slimmers/[id]/
    │           ├── route.ts                  # GET public profile JSON (FR-11)
    │           └── chart.svg/route.ts        # GET server-rendered SVG (FR-6–9)
    ├── actions/                    # Server Actions (authed mutations)
    │   ├── weighIn.ts              # FR-5
    │   ├── profile.ts             # FR-2/4
    │   ├── comments.ts            # FR-13
    │   └── messages.ts            # FR-14
    ├── components/
    │   ├── ui/                     # primitives (button, input, keypad)
    │   ├── WeighInKeypad.tsx       # FR-5 (client)
    │   ├── TrendChart.tsx          # embeds the SVG (FR-6–9)
    │   ├── ChartRangeToggle.tsx    # FR-7 (client)
    │   ├── SlimmerCard.tsx         # FR-10
    │   ├── ActivityFeed.tsx        # FR-12
    │   ├── CommentForm.tsx         # FR-13 (client)
    │   ├── ConversationView.tsx    # FR-14 (client)
    │   └── DrCynthiaDialogue.tsx   # FR-15 (client)
    ├── lib/
    │   ├── trend.ts                # EWMA engine (single source of truth)
    │   ├── trend.test.ts           # pins α=0.1 math
    │   ├── chartSvg.ts             # SVG renderer from trend output
    │   ├── publicProjection.ts     # toPublicSlimmer() — the privacy boundary
    │   ├── publicProjection.test.ts# asserts no private fields leak
    │   ├── auth.ts                 # Better Auth config + requireSession()
    │   └── validation/             # Zod schemas (register, weighIn, comment, message, target)
    ├── db/
    │   ├── index.ts                # Drizzle client (better-sqlite3)
    │   ├── schema.ts               # all tables
    │   └── migrations/             # drizzle-kit output
    ├── content/
    │   └── drCynthia/              # scripted dialogue data (topics/nodes/options)
    └── types/                      # shared TS types / DTOs
```

### Architectural Boundaries

**API Boundaries:**
- Public read API (no auth): `GET /api/slimmers`, `GET /api/slimmers/[id]`, `GET /api/slimmers/[id]/chart.svg` — return public projection / SVG only.
- Auth API: `POST /api/auth/[...all]` (Better Auth).
- Authed mutations: Server Actions in `src/actions/*` (no public REST surface for writes).

**Component Boundaries:**
- Server Components fetch + render by default; Client Components (`WeighInKeypad`, `ChartRangeToggle`, forms, `ConversationView`, `DrCynthiaDialogue`) handle interactivity and call Server Actions.
- `TrendChart` renders an `<img>`/inline SVG sourced from the chart route — clients never receive raw weight arrays of others.

**Data Boundaries:**
- All DB access through `src/db` + typed query helpers; the only path from a private row to a non-owner is `lib/publicProjection.ts`.
- `lib/trend.ts` is the sole producer of trend/excess values, consumed by `chartSvg.ts` and the directory projection.

### Requirements → Structure Mapping
- **Accounts/Onboarding (FR-1–4):** `app/(public)/register|login|reset-password`, `app/(authed)/settings`, `actions/profile.ts`, `lib/auth.ts`.
- **Weigh-In (FR-5):** `app/(authed)/home`, `WeighInKeypad`, `actions/weighIn.ts`.
- **Trend Chart (FR-6–9):** `lib/trend.ts`, `lib/chartSvg.ts`, `api/slimmers/[id]/chart.svg`, `TrendChart`, `ChartRangeToggle`.
- **Directory (FR-10–11):** `app/(public)/slimmers`, `api/slimmers/*`, `SlimmerCard`, `publicProjection.ts`.
- **Activity + Comments (FR-12–13):** `ActivityFeed`, `CommentForm`, `actions/comments.ts`.
- **Messaging (FR-14):** `app/(authed)/conversations`, `ConversationView`, `actions/messages.ts`.
- **Dr Cynthia (FR-15):** `app/(authed)/dr-cynthia`, `DrCynthiaDialogue`, `content/drCynthia/`.

**Cross-cutting:** auth/session (`lib/auth.ts`, route groups), privacy projection (`lib/publicProjection.ts`), validation (`lib/validation/`).

### Integration Points
- **Internal:** RSC → query helpers → Drizzle; Client → Server Action → query helpers → `revalidatePath`. Charts: page → `chart.svg` route → `chartSvg(trend(weighIns))`.
- **External:** none required (no third-party APIs, no payments, emoji-only avatars).
- **Data flow:** weigh-in (client keypad → `logWeighIn` action → validate → persist → revalidate) → trend recomputed server-side → SVG + relative excess exposed via public projection.

### Development Workflow
- **Dev:** `pnpm dev` (Turbopack); `drizzle-kit push` to sync schema; `pnpm test` (Vitest).
- **Build:** `pnpm build` (Next/Turbopack); `drizzle-kit migrate` for reproducible DB.
- **Deploy:** local-first for the test build; documented Postgres + Railway/Fly path later.

## Architecture Validation Results

### Coherence Validation ✅
**Decision Compatibility:** All choices are mutually compatible — Next.js 16 (App Router/RSC) + TypeScript + Tailwind + Drizzle/`better-sqlite3` + Better Auth + Zod + Vitest is a coherent, current 2026 stack. Server Actions (writes) + Route Handlers (public reads) + server-rendered SVG (charts) are all native Next.js mechanisms with no conflicts.
**Pattern Consistency:** Naming (snake_case DB, snake_case public JSON for parity, camelCase TS, PascalCase components) is consistent and unambiguous. The discriminated Server Action result + Route Handler status-code conventions are uniform.
**Structure Alignment:** Route groups `(public)`/`(authed)` physically enforce the authorization boundary; `lib/publicProjection.ts` and `lib/trend.ts` are single sources of truth wired into every consumer.

### Requirements Coverage Validation ✅
**Functional Requirements Coverage (15/15):**
- FR-1–4 (accounts/onboarding) → `(public)/register|login|reset-password`, `(authed)/settings`, `lib/auth.ts`, `actions/profile.ts` ✅
- FR-5 (weigh-in) → `(authed)/home`, `WeighInKeypad`, `actions/weighIn.ts` ✅
- FR-6–9 (EWMA trend, ranges, coloring, deficit/excess) → `lib/trend.ts`, `lib/chartSvg.ts`, `chart.svg` route, `ChartRangeToggle` ✅
- FR-10–11 (public directory + profile) → `(public)/slimmers`, `api/slimmers/*`, `publicProjection.ts` ✅
- FR-12–13 (activity + comments) → `ActivityFeed`, `CommentForm`, `actions/comments.ts` ✅
- FR-14 (messaging) → `(authed)/conversations`, `actions/messages.ts` ✅
- FR-15 (Dr Cynthia) → `(authed)/dr-cynthia`, `content/drCynthia/` ✅

**Non-Functional Requirements Coverage:**
- Privacy/anonymity (§8, load-bearing) → structural: route groups, `publicProjection.ts` as the sole private→public path, server-only raw weights, server-rendered SVG, plus a leak-assertion unit test ✅
- Public-read / authed-write authorization → route groups + `requireSession()` ✅
- PWA-installable → `manifest.webmanifest` + `sw.js` + icons ✅
- Low-data chart state → handled in `chartSvg.ts` (renders the "few more weigh-ins" empty state) ✅
- Free / no payments / no native / no real-AI → respected (no such modules exist) ✅

### Implementation Readiness Validation ✅
**Decision Completeness:** Critical decisions documented with verified versions (Next.js 16.2.6; Drizzle; Better Auth) and the EWMA formula pinned (α=0.1).
**Structure Completeness:** Concrete file tree with FR mapping; boundaries and integration points specified.
**Pattern Completeness:** Naming, structure, format, communication, and process patterns each defined with examples and enforcement.

### Gap Analysis Results
**Critical Gaps:** None — nothing blocks implementation.
**Important Gaps (resolve during story creation):**
- **Activity generation rule** — what events create an `activity` (e.g., weigh-in milestones, new-member, target reached). Define the trigger set when writing FR-12 stories.
- **Password-reset email transport** — Better Auth needs an email sender; for the local test build, a dev/console mailer is sufficient (production transport deferred).
**Nice-to-Have Gaps:** Rate limiting, analytics, abuse prevention — explicitly deferred (personal/test scale).

### Validation Issues Addressed
The privacy boundary (highest-stakes) was made structural rather than convention-dependent (route groups + single projection function + leak test). Chart-privacy fork resolved in favor of server-rendered SVG. EWMA formula confirmed via source, closing the PRD's parked question.

### Architecture Completeness Checklist
**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed (right-sized for hobby scale)

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment
**Overall Status:** READY FOR IMPLEMENTATION
**Confidence Level:** High
**Key Strengths:** Structural privacy guarantee; single-source-of-truth trend engine; faithful parity (public JSON shape, server-rendered SVG); lean, current, low-friction stack for a personal build.
**Areas for Future Enhancement:** Activity-trigger rules, production email transport, Postgres migration + hosting, rate limiting — all non-blocking.

### Implementation Handoff
**AI Agent Guidelines:**
- Follow architectural decisions exactly; route all private→public serialization through `lib/publicProjection.ts` and all trend math through `lib/trend.ts`.
- Use implementation patterns consistently; respect route-group authorization boundaries.
- Refer to this document for all architectural questions.

**First Implementation Priority:**
```bash
pnpm create next-app@latest slimming-with-strangers
pnpm add drizzle-orm better-sqlite3 better-auth zod
pnpm add -D drizzle-kit @types/better-sqlite3 vitest
```
