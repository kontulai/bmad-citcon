---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-bmad-citcon-2026-05-23/prd.md
  - _bmad-output/planning-artifacts/architecture.md
  - _bmad-output/planning-artifacts/briefs/brief-bmad-citcon-2026-05-23/brief.md
  - _bmad-output/planning-artifacts/briefs/brief-bmad-citcon-2026-05-23/addendum.md
---

# Slimming with Strangers (clone) - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Slimming with Strangers (clone), decomposing the requirements from the PRD and Architecture into implementable stories. No UX Design document exists yet (authenticated screen layouts are deferred per PRD §10 Q4); UX detail is captured inline in acceptance criteria where the PRD/architecture pin it.

## Requirements Inventory

### Functional Requirements

FR-1: A visitor can register an anonymous account with email, password (min length enforced), and explicit terms acceptance. Email is stored privately and never appears on any public surface. (Email verification not required at signup.)
FR-2: A Slimmer sets a unique Pseudonym (letters and numbers only) and selects a single emoji Avatar. Pseudonym rejects non-alphanumeric characters and values already in use; public surfaces display only Pseudonym + Avatar.
FR-3: A Slimmer can sign in, sign out, and reset a forgotten password by email. Valid credentials create a session; sign-out ends it; reset is initiated by email and lets the Slimmer set a new password.
FR-4: A Slimmer can set or change an optional Target Weight in settings. Target Weight drives Excess (FR-9) and gold chart coloring (FR-8); a Slimmer with no Target Weight still gets a Trend Line but no Excess. (Weight unit is per-Slimmer, default kg.)
FR-5: A Slimmer can log today's Weigh-In via a keypad. At most one Weigh-In per Slimmer per calendar day; same-day editable ("you already entered your weight today but you can change it if you like"); a submitted Weigh-In immediately updates the Trend Line and Daily Deficit/Excess. (No past-day backfill.)
FR-6: The system computes and displays a smoothed EWMA Trend Line (Hacker's Diet moving average, α=0.1, seeded with the first weigh-in) that smooths daily noise rather than connecting raw points.
FR-7: A viewer can switch the chart between all time, last year, and three months; all three ranges re-scale the same underlying data.
FR-8: Each Weigh-In point is colored by its relation to trend and target — below trend = green, above trend = red, at/under Target Weight = gold. The latest point is visually emphasized (glow/animation).
FR-9: The system shows the Slimmer's Daily Deficit/Excess and (when a Target Weight is set) their Excess. Excess is signed (negative = below target) and shown as a relative number, never an absolute public weight.
FR-10: Anyone, logged in or not, can browse the public Directory (`/slimmers`), ordered by most recent Weigh-In. Each entry exposes only: Pseudonym (`name`), Avatar (`avatar`), last weigh-in time (`last_weigh_in_at`), relative Excess (`excess`), and `new`/`lost` flags — no email, no real name, no absolute weight, no photo.
FR-11: Anyone can open a Slimmer's public profile to see their Trend Chart (FR-6–9) and Activity feed (FR-12) using public fields only.
FR-12: A viewer can see a Slimmer's Activity timeline on their profile. Activities surface progress events (e.g., Weigh-In milestones) without exposing absolute weights publicly.
FR-13: A signed-in Slimmer can add a Comment to a Slimmer's Activity. Commenting requires authentication; the Comment shows the author's Pseudonym + Avatar. (Self-commenting allowed.)
FR-14: A signed-in Slimmer can start or continue a private 1:1 Conversation with another Slimmer. A Conversation is private to its two participants; a Slimmer can view a list of their Conversations and each message history; messages display author Pseudonym + Avatar only.
FR-15: A signed-in Slimmer can open Dr Cynthia and hold a scripted conversation. Dr Cynthia prompts "What would you like to talk about?" and offers available topics; the Slimmer advances by choosing from offered response options. Responses are pre-authored; no external LLM call is made.

### NonFunctional Requirements

NFR-1 (Privacy/anonymity — load-bearing, PRD §8): Public surfaces (Directory, profiles, Comments, Conversations, charts) expose only Pseudonym + Avatar, relative Excess, and trend shape. Never public: real name, email, absolute weight at any point, photos, or any cross-reference to a real identity. Applies to the unauthenticated directory/API too. Raw Weigh-In values are private to the owning Slimmer.
NFR-2 (Low-data chart state): The chart must render gracefully with very few Weigh-Ins; below a minimum it shows "We'll show your progress here after a few more weigh-ins."
NFR-3 (Platform): Responsive web app, PWA-installable (web app manifest + service worker + apple-touch-icon). No native apps.
NFR-4 (Authorization): Public read for Directory/profiles/charts; authenticated write for Weigh-Ins, Comments, Messages, profile/target edits; owner-scoped raw Weigh-In reads; Conversations readable only by their two participants.
NFR-5 (Free): No payments, subscriptions, or ads.
NFR-6 (Tone): Judgment-free, low-shame, gently encouraging copy; setbacks reframed as noise. No mechanics that shame, rank, or pressure (no streaks/leaderboards/public absolute weights).

### Additional Requirements

(From Architecture — technical requirements that shape stories)

- **Starter / project init (first story):** Scaffold with `create-next-app@latest` (Next.js 16.x: TypeScript, Tailwind, ESLint, App Router, Turbopack, `@/*` alias), then layer Drizzle ORM + `better-sqlite3`, Better Auth, Zod, and Vitest. Env vars `AUTH_SECRET`, `DATABASE_PATH` in `.env.local` (+ `.env.example`).
- **Privacy data model (load-bearing):** Schema structurally separates private (`users`, `weigh_ins`, `target_weight`) from public projection. `lib/publicProjection.ts` (`toPublicSlimmer()`) is the ONLY path that serializes a Slimmer/Weigh-In to a non-owner. A `publicProjection.test.ts` asserts no private fields leak.
- **Trend engine:** `lib/trend.ts` is the single source of truth for EWMA trend + Daily Deficit/Excess (α=0.1, seeded with first weigh-in; ~7700 kcal/kg for the daily figure). Mandatory `lib/trend.test.ts` pins the math. Runs server-side only; feeds both the SVG renderer and the directory's relative-excess.
- **Server-rendered SVG chart:** Route Handler `GET /api/slimmers/[id]/chart.svg?range=all|year|3m` via `lib/chartSvg.ts`; clients never receive raw weight arrays of others.
- **Public read API:** Route Handlers `GET /api/slimmers` and `GET /api/slimmers/[id]` returning public-projection JSON with snake_case fields (`name`, `avatar`, `last_weigh_in_at`, `excess`, `new`, `lost`).
- **Authed mutations via Server Actions:** `logWeighIn`, profile/target, `postComment`, `sendMessage`; discriminated result `{ ok: true; data } | { ok: false; error }`; `revalidatePath`/`revalidateTag` after mutations.
- **Validation:** Every Server Action and Route-Handler input validated with a shared Zod schema from `lib/validation/` before touching the DB.
- **Auth flow:** Better Auth email/password + DB sessions + password reset; `requireSession()` server util gates authed-only actions/handlers. Password-reset email transport may be a dev/console mailer for the local build.
- **Route-group authorization:** `(public)` and `(authed)` route groups physically enforce the auth boundary.
- **No realtime:** Comments/messages fetched on load (optional light polling for a conversation view).
- **PWA:** `public/manifest.webmanifest`, `public/sw.js`, `public/icons/`.
- **Activity generation rule (gap to resolve during story creation):** Define which events create an `activity` (e.g., weigh-in milestones, new-member, target reached).

### UX Design Requirements

N/A — no UX Design document exists. Authenticated screen layouts (keypad, feed, messaging, settings) are deferred to a later UX phase per PRD §10 Q4. Where the PRD/architecture pin specific interaction copy or states (e.g., the same-day weigh-in message, the low-data empty state, keypad entry, color coding), those are captured directly in the relevant story acceptance criteria.

### FR Coverage Map

FR-1: Epic 1 — Register an anonymous account (email/password/terms)
FR-2: Epic 1 — Unique pseudonym + emoji avatar
FR-3: Epic 1 — Sign in/out + password reset
FR-4: Epic 1 — Optional target weight
FR-5: Epic 2 — Daily weigh-in via keypad (one/day, same-day editable)
FR-6: Epic 2 — EWMA trend line (α=0.1)
FR-7: Epic 2 — Selectable chart ranges (all/year/3mo)
FR-8: Epic 2 — Color-coded data points
FR-9: Epic 2 — Daily deficit/excess readout
FR-10: Epic 3 — Public directory ordered by recency
FR-11: Epic 3 — Public profile + chart
FR-12: Epic 3 — Activity feed (view)
FR-13: Epic 4 — Comment on an activity
FR-14: Epic 4 — Private 1:1 conversations
FR-15: Epic 5 — Dr Cynthia scripted coach

## Epic List

### Epic 1: Anonymous Identity & Onboarding
A visitor can create an anonymous account, claim a unique pseudonym + emoji identity, sign in/out, reset their password, and set an optional target weight — with email/password kept structurally private. Folds in the technical foundation: project scaffold (`create-next-app` + Drizzle/SQLite + Better Auth + Zod + Vitest), `db/schema.ts` with the private/public field separation, `lib/auth.ts` + `requireSession()`, the `(public)`/`(authed)` route groups, and the validation baseline.
**FRs covered:** FR-1, FR-2, FR-3, FR-4
**NFRs addressed:** NFR-4 (authz boundary), NFR-1 (private/public schema separation)

### Epic 2: Daily Weigh-In & the Trend Chart
A Slimmer logs today's weight on a keypad (at most one per day, same-day editable) and sees the truthful EWMA trend line with color-coded points, selectable time ranges, and a daily deficit/excess readout. Builds the single-source-of-truth trend engine `lib/trend.ts` (+ mandatory unit test pinning α=0.1), `lib/chartSvg.ts`, the server-rendered `chart.svg` route, and the `logWeighIn` Server Action.
**FRs covered:** FR-5, FR-6, FR-7, FR-8, FR-9
**NFRs addressed:** NFR-2 (low-data chart empty state)

### Epic 3: Public Directory & Profiles
Anyone — logged in or not — can browse the directory ordered by most recent weigh-in and open a Slimmer's public profile to see their trend chart and activity feed, exposing only non-identifying fields. Builds `lib/publicProjection.ts` + its leak-assertion test (the load-bearing anonymity boundary becomes structurally enforced here), the public `api/slimmers` route handlers (snake_case JSON), and resolves the activity-generation rule.
**FRs covered:** FR-10, FR-11, FR-12
**NFRs addressed:** NFR-1 (load-bearing privacy/anonymity guarantee)

### Epic 4: Community Interaction
A signed-in Slimmer can leave encouraging comments on a Slimmer's activity and start/continue private 1:1 conversations for closer support. Comments and messages display author pseudonym + emoji only; conversations are scoped to their two participants.
**FRs covered:** FR-13, FR-14
**NFRs addressed:** NFR-4 (authenticated write, conversation participant scoping)

### Epic 5: Dr Cynthia & PWA Installability
A signed-in Slimmer can hold a scripted, branching conversation with Dr Cynthia (pre-authored topics/nodes/options, no generative AI), and the app is installable as a PWA.
**FRs covered:** FR-15
**NFRs addressed:** NFR-3 (PWA-installable: manifest, service worker, icons)

**Dependencies:** Epics 1 → 2 → 3 are sequential (the public projection's relative-excess depends on the trend engine; public surfaces depend on the projection). Epics 4 and 5 depend on Epics 1–3 but are independent of each other.

## Epic 1: Anonymous Identity & Onboarding

A visitor can create an anonymous account, claim a unique pseudonym + emoji identity, sign in/out, reset their password, and set an optional target weight — with email/password kept structurally private. This epic also lays the technical foundation every later epic builds on.

### Story 1.1: Project Scaffold & Tooling Foundation

As the builder,
I want the project scaffolded with the agreed stack and conventions,
So that every later story has a consistent, working foundation.

**Acceptance Criteria:**

**Given** an empty repository
**When** I scaffold the project
**Then** `create-next-app@latest` is initialized with TypeScript, Tailwind, ESLint, App Router, Turbopack, and the `@/*` alias
**And** Drizzle ORM + `better-sqlite3`, Better Auth, Zod, and Vitest are installed and configured (`drizzle.config.ts`, `vitest.config.ts`)
**And** the `src/app/(public)` and `src/app/(authed)` route groups plus `db/`, `lib/`, `actions/`, `components/`, `content/`, `types/` directories exist per the architecture file tree
**And** `.env.local` and `.env.example` define `AUTH_SECRET` and `DATABASE_PATH`, with `data/app.db` gitignored
**And** `pnpm dev`, `pnpm test`, and `drizzle-kit push` each run without error.

### Story 1.2: Register an Anonymous Account

As a visitor,
I want to register with email, password, and terms acceptance,
So that I have a private account.

**Acceptance Criteria:**

**Given** the register page
**When** I submit a valid email, a password meeting the enforced minimum length, and accept terms
**Then** a `users` row is created with a hashed password and my email stored privately, and a session is created
**And** I am directed to choose my pseudonym and avatar (Story 1.3)
**Given** invalid input (terms not accepted, password too short, malformed or already-registered email)
**When** I submit
**Then** a Zod-validated, friendly error is shown and no user row is created
**And** my email never appears on any public surface or API response.

### Story 1.3: Claim a Unique Pseudonym & Emoji Avatar

As a newly registered visitor,
I want to choose a unique pseudonym and one emoji avatar,
So that I have an anonymous public identity.

**Acceptance Criteria:**

**Given** I have registered and have no profile yet
**When** I submit a pseudonym containing only letters and numbers and exactly one emoji avatar
**Then** a `slimmers` row linked to my user is created and I am presented publicly as e.g. "🦊 QuietFox"
**And** I am prompted to log my first weigh-in
**Given** a pseudonym containing non-alphanumeric characters, or one already in use by another Slimmer, or an avatar that is not exactly one emoji
**When** I submit
**Then** I am prompted to choose another and nothing is saved
**And** public surfaces display only pseudonym + avatar (never email or user id).

### Story 1.4: Sign In, Sign Out & Password Reset

As a returning Slimmer,
I want to sign in, sign out, and reset a forgotten password,
So that I can securely access my account.

**Acceptance Criteria:**

**Given** valid credentials
**When** I sign in
**Then** a session is created and `requireSession()` admits me to `(authed)` routes
**When** I sign out
**Then** the session ends and authed routes are no longer accessible
**Given** I have forgotten my password
**When** I request a reset by email
**Then** a reset link is delivered via the dev/console mailer and lets me set a new password
**And** any authed-only route or Server Action without a valid session redirects to login or returns 401.

### Story 1.5: Set an Optional Target Weight & Unit

As a Slimmer,
I want to set an optional target weight and my preferred unit,
So that my chart can later show excess and gold coloring.

**Acceptance Criteria:**

**Given** the settings page
**When** I set or change a target weight and unit (default kg)
**Then** `target_weight` (private) and the unit persist on my profile via a validated Server Action
**Given** I have no target weight set
**When** my chart renders later
**Then** I still get a trend line and excess is simply not shown
**And** my target weight and raw values are never exposed on any public surface — only relative excess is, once introduced in Epic 3.

## Epic 2: Daily Weigh-In & the Trend Chart

A Slimmer logs today's weight on a keypad (at most one per day, same-day editable) and sees the truthful EWMA trend line with color-coded points, selectable time ranges, and a daily deficit/excess readout.

### Story 2.1: Log a Daily Weigh-In via Keypad

As a Slimmer,
I want to enter today's weight on a keypad and submit it,
So that I keep a daily record without friction.

**Acceptance Criteria:**

**Given** I am on my home screen and have not weighed in today
**When** I enter a weight on the keypad and submit
**Then** a `weigh_ins` row (slimmer_id, date `YYYY-MM-DD`, raw value) is created via the validated `logWeighIn` Server Action and the view revalidates
**Given** I have already weighed in today
**When** I view the keypad
**Then** I see "you already entered your weight today but you can change it if you like" and submitting updates that day's value rather than creating a second row
**And** at most one weigh-in exists per Slimmer per calendar day
**And** raw weight values are stored server-side and readable only by the owning Slimmer.

### Story 2.2: EWMA Trend Engine

As the builder,
I want a single, unit-tested trend engine,
So that every chart and excess figure derives from one deterministic source of truth.

**Acceptance Criteria:**

**Given** a chronological series of a Slimmer's weigh-ins
**When** `lib/trend.ts` computes the trend
**Then** it applies the Hacker's Diet EWMA `trend_t = trend_{t-1} + 0.1 × (weight_t − trend_{t-1})` with α=0.1, seeded with the first weigh-in
**And** the function is pure, deterministic, and runs server-side only
**Given** `lib/trend.test.ts`
**When** `pnpm test` runs
**Then** the EWMA math is pinned by passing unit tests (this test is mandatory)
**And** no other module recomputes trend inline.

### Story 2.3: Render the Trend Chart as Server-Side SVG with Color-Coded Points

As a Slimmer,
I want my progress rendered as a smoothed trend line with color-coded points,
So that a single up-day reads as noise, not failure.

**Acceptance Criteria:**

**Given** a Slimmer with weigh-ins
**When** `GET /api/slimmers/[id]/chart.svg` is requested
**Then** `lib/chartSvg.ts` renders the EWMA trend line (from `lib/trend.ts`) plus each weigh-in point, and `TrendChart` embeds it
**And** points are colored green (below trend), red (above trend), gold (at/under target weight), with the latest point visually emphasized
**Given** a Slimmer with fewer than the minimum number of weigh-ins
**When** the chart renders
**Then** it shows "We'll show your progress here after a few more weigh-ins."
**And** the response contains no raw weight values of the Slimmer (offsets/shape only).

### Story 2.4: Selectable Chart Time Ranges

As a viewer,
I want to switch the chart between all time, last year, and three months,
So that I can see progress at different scales.

**Acceptance Criteria:**

**Given** a rendered trend chart
**When** I select a range via `ChartRangeToggle`
**Then** the chart re-requests `chart.svg?range=all|year|3m` and re-scales the same underlying data
**And** all three ranges are available and produce a correctly scaled chart from one data set.

### Story 2.5: Daily Deficit/Excess Readout

As a Slimmer,
I want to see my daily deficit/excess and (when I have a target) my excess,
So that I get a low-shame read on whether my real trend is moving.

**Acceptance Criteria:**

**Given** my trend has been computed
**When** I view my home screen
**Then** the daily deficit/excess is shown, derived from the trend slope (expressible as ~7700 kcal/kg)
**Given** I have set a target weight
**When** the readout renders
**Then** my Excess is shown as a signed relative number (negative = below target), never an absolute weight
**Given** I have no target weight
**When** the readout renders
**Then** Excess is omitted while the daily deficit/excess still shows.

## Epic 3: Public Directory & Profiles

Anyone — logged in or not — can browse the directory ordered by most recent weigh-in and open a Slimmer's public profile to see their trend chart and activity feed, exposing only non-identifying fields. The load-bearing anonymity guarantee becomes structurally enforced here.

### Story 3.1: Public-Projection Serializer & Privacy Boundary

As the builder,
I want a single function that is the only path from a private row to a public consumer,
So that the anonymity guarantee is structural, not convention-dependent.

**Acceptance Criteria:**

**Given** a Slimmer row and their computed trend/excess
**When** `lib/publicProjection.ts` `toPublicSlimmer()` serializes it
**Then** the output contains only `name` (pseudonym), `avatar`, `last_weigh_in_at`, `excess` (relative, from `lib/trend.ts`), `new`, and `lost` — snake_case field names
**And** it never includes email, user id, target weight, or any absolute/raw weight
**Given** `lib/publicProjection.test.ts`
**When** `pnpm test` runs
**Then** a leak-assertion test fails if any private field is present in the projection
**And** it is the only module that serializes a Slimmer/weigh-in to a non-owner.

### Story 3.2: Browse the Public Directory

As anyone (logged in or not),
I want to browse the directory of Slimmers ordered by recency,
So that I can discover strangers to encourage.

**Acceptance Criteria:**

**Given** I am unauthenticated
**When** I visit `/slimmers` or `GET /api/slimmers`
**Then** I receive a list of Slimmers ordered by most recent weigh-in, each rendered via `toPublicSlimmer()` as a `SlimmerCard` / JSON entry
**And** each entry exposes only `name`, `avatar`, `last_weigh_in_at`, `excess`, `new`, `lost`
**And** no email, real name, absolute weight, or photo appears anywhere in the response.

### Story 3.3: View a Slimmer's Public Profile & Chart

As anyone,
I want to open a Slimmer's profile and see their trend chart,
So that I can view a stranger's progress without seeing identifying data.

**Acceptance Criteria:**

**Given** I open `/slimmers/[id]` or `GET /api/slimmers/[id]`
**When** the page/handler responds
**Then** I see the public projection plus the embedded `chart.svg` (Epic 2), using public fields only
**Given** the id does not match a Slimmer
**When** I request it
**Then** the handler returns 404
**And** no private fields or raw weights are exposed.

### Story 3.4: Activity Feed with Generated Activities

As a viewer,
I want to see a Slimmer's activity timeline on their profile,
So that I can follow and respond to their progress events.

**Acceptance Criteria:**

**Given** the defined activity-generation rule (e.g., weigh-in milestone, new-member, target reached)
**When** a qualifying event occurs
**Then** an `activities` row is created referencing the Slimmer
**Given** I view a Slimmer's profile
**When** the `ActivityFeed` renders
**Then** activities surface as progress events using pseudonym + avatar, with no absolute weights exposed
**And** the activity-generation trigger set is documented in the story before implementation.

## Epic 4: Community Interaction

A signed-in Slimmer can leave encouraging comments on activities and hold private 1:1 conversations for closer support.

### Story 4.1: Comment on an Activity

As a signed-in Slimmer,
I want to comment on a Slimmer's activity,
So that I can encourage them.

**Acceptance Criteria:**

**Given** I am signed in and viewing an activity
**When** I submit a comment via the validated `postComment` Server Action
**Then** a `comments` row is created and the comment appears under the activity showing my pseudonym + avatar
**Given** I am not signed in
**When** I attempt to comment
**Then** the action is rejected (401 / redirect to login)
**And** a Slimmer may comment on their own activity.

### Story 4.2: Start a Private Conversation

As a signed-in Slimmer,
I want to start a private 1:1 conversation with another Slimmer,
So that I can offer closer support privately.

**Acceptance Criteria:**

**Given** I am signed in and viewing another Slimmer
**When** I start a conversation and send a message via `sendMessage`
**Then** a `conversations` row (two participants) and a `messages` row are created
**And** the conversation is private to its two participants only
**And** messages display author pseudonym + avatar only.

### Story 4.3: View Conversations Inbox & Thread History

As a signed-in Slimmer,
I want to see my conversations and each thread's history,
So that I can keep up with my private support exchanges.

**Acceptance Criteria:**

**Given** I am signed in
**When** I open `/conversations`
**Then** I see a list of my conversations (mailbox metaphor)
**When** I open `/conversations/[id]` for a conversation I participate in
**Then** I see its full message history via `ConversationView` (fetched on load, optional light polling)
**Given** a conversation I do not participate in
**When** I attempt to open it
**Then** access is denied.

## Epic 5: Dr Cynthia & PWA Installability

A signed-in Slimmer can hold a scripted, branching conversation with Dr Cynthia, and the app is installable as a PWA.

### Story 5.1: Converse with Dr Cynthia (Scripted Coach)

As a signed-in Slimmer,
I want to hold a scripted conversation with Dr Cynthia,
So that I get gentle, supportive guidance.

**Acceptance Criteria:**

**Given** I am signed in and open `/dr-cynthia`
**When** the dialogue starts
**Then** Dr Cynthia prompts "What would you like to talk about?" and offers a set of available topics loaded from `content/drCynthia/` data
**When** I choose a topic and then a response option
**Then** the conversation advances through pre-authored nodes via `DrCynthiaDialogue`
**And** no external LLM call is made and no free-text generation is required
**And** the content set may start minimal and grow.

### Story 5.2: PWA Installability

As a Slimmer,
I want to install the app to my device,
So that it behaves like a home-screen app.

**Acceptance Criteria:**

**Given** the app is served
**When** I load it in a supporting browser
**Then** `public/manifest.webmanifest`, a registered `public/sw.js` service worker, and `public/icons/` (incl. apple-touch-icon) make it installable
**And** the installed app launches to the appropriate start route
**And** no native app build is required (responsive web / PWA only).
