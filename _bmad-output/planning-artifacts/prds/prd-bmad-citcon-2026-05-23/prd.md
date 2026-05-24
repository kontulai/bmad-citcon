---
title: "PRD: Slimming with Strangers (clone)"
status: final
created: 2026-05-23
updated: 2026-05-23
---

# PRD: Slimming with Strangers (clone)
*Working title — confirm.*

## 0. Document Purpose

This PRD specifies a faithful, true-parity clone of [slimmingwithstrangers.com](https://www.slimmingwithstrangers.com) as a personal/testing build for Ilmari — not a commercial launch. It is for the builder and any downstream BMad workflows (UX, architecture, epics). It builds on the product brief and technical addendum at `planning-artifacts/briefs/brief-bmad-citcon-2026-05-23/` and does not duplicate them — the addendum holds observed API shapes, the EWMA mechanics, and the confirmed do-not-build list. Structure: Glossary-anchored vocabulary, features grouped with globally numbered FRs nested, inferences tagged inline as `[ASSUMPTION]` and indexed in §9. Implementation/tech choices are deferred to the architecture phase.

## 1. Vision

Slimming with Strangers is an **anonymity-first social weight tracker**. Its premise: *"Because no one wants their friends to know their weight."* You log your weight publicly — but to a pool of **strangers**, under a pseudonym and a single emoji avatar, never to people who know you. You get a community's accountability and encouragement without the social cost of exposing your identity or your real number.

The second pillar is the **Hacker's Diet trend line**: an EWMA-smoothed chart that treats daily weight fluctuation as noise and surfaces the real underlying trend, plus a *daily deficit/excess* readout. A normal "up" day reads as noise, not failure — a judgment-free, low-shame view of progress.

This build reproduces that product faithfully for learning and experimentation: anonymous accounts, daily weigh-ins, the trend chart, a public member directory, a per-member activity feed with comments, private messaging, and a scripted coaching character ("Dr Cynthia"). It deliberately omits everything the original lacks — most notably group matching.

## 2. Target User

### 2.1 Primary Persona
**The self-conscious tracker.** Motivated to lose weight and knows accountability helps, but unwilling to expose their identity or weight to friends and family. Comfortable on the web, wants a low-friction daily ritual and gentle encouragement rather than judgment or competition.

**For this project specifically:** the real user is **Ilmari, the builder** — exercising and learning from a faithful reimplementation. Functional fidelity is the measure of success.

### 2.2 Jobs To Be Done
- *Functional:* log my weight quickly each day and see whether my real trend is going down.
- *Emotional:* track honestly without shame when the number jumps; feel encouraged to keep going.
- *Social:* get and give support among people who don't know who I am.
- *Builder's JTBD:* recreate the anonymity model and EWMA trend mechanic to understand how they work.

### 2.3 Non-Users (v1)
- People who want a competition/leaderboard or coach-led program (this is judgment-free and non-competitive by design).
- People wanting food/calorie or exercise logging (out of scope — see §5).

### 2.4 Key User Journeys

- **UJ-1. Mara joins without anyone knowing it's her.**
  - **Persona + context:** Mara wants accountability but is mortified at the thought of friends seeing her weight.
  - **Entry state:** unauthenticated, lands on the public directory, curious.
  - **Path:** taps Register → enters email + password, accepts terms → picks a pseudonym ("Letters and numbers only") and an emoji avatar → optionally sets a target weight.
  - **Climax:** she's in, presented as e.g. "🦊 QuietFox" — no real name anywhere.
  - **Resolution:** prompted to log her first weigh-in.
  - **Edge case:** chosen pseudonym already taken → prompted to pick another.

- **UJ-2. Mara weighs in and the trend tells the truth.**
  - **Entry state:** authenticated, on her home/progress screen.
  - **Path:** taps her weight into a keypad → submits → point lands on her trend chart.
  - **Climax:** even though today is up half a kilo, the **blue trend line** still slopes down and the point shows the right color; her *daily deficit/excess* reads as expected.
  - **Resolution:** sees "you already entered your weight today but you can change it if you like."
  - **Edge case:** fewer than N weigh-ins → chart shows "We'll show your progress here after a few more weigh-ins."

- **UJ-3. Mara cheers on a stranger.**
  - **Entry state:** authenticated, browsing the public **directory** ordered by recency.
  - **Path:** opens a slimmer's profile → sees their trend chart and activity → leaves an encouraging **comment**.
  - **Climax:** her comment appears under their activity; she's participated without revealing who she is.
  - **Resolution:** returns to the directory, may open a **conversation** for closer support.

- **UJ-4. Mara talks to Dr Cynthia.**
  - **Entry state:** authenticated, opens "Doctor Cynthia's Office."
  - **Path:** Dr Cynthia asks "What would you like to talk about?" → Mara picks from `available_topics` → chooses a response from the offered options.
  - **Climax:** receives scripted, supportive guidance.
  - **Resolution:** ends the conversation, returns to home.

## 3. Glossary

- **Slimmer** — a registered member, presented publicly only by Pseudonym + Avatar. The system's central user entity.
- **Pseudonym** — a Slimmer's chosen display name (letters and numbers only); the only name shown anywhere public. Unique across Slimmers.
- **Avatar** — a single emoji chosen by the Slimmer; their only visual identity.
- **Weigh-In** — one weight entry for a calendar day. At most one per Slimmer per day; editable the same day.
- **Target Weight** — a Slimmer's optional goal weight, used to compute Excess and chart coloring.
- **Trend Line** — the EWMA-smoothed line over a Slimmer's Weigh-Ins (the Hacker's Diet moving average).
- **Daily Deficit/Excess** — the readout of how the latest Weigh-In compares to the Trend Line / target.
- **Excess** — the signed gap between a Slimmer's current trend and their Target Weight (negative = below target). Shown publicly as a relative number, never an absolute weight.
- **Directory** — the public roster of Slimmers (route `/slimmers`), ordered by most recent Weigh-In.
- **Activity** — an event on a Slimmer's timeline (e.g., a Weigh-In milestone) that others can comment on.
- **Comment** — an encouraging message left by one Slimmer on another Slimmer's Activity.
- **Conversation** — a private 1:1 message thread between two Slimmers.
- **Dr Cynthia** — a non-player coaching character delivering scripted, branching dialogue (not generative AI).

## 4. Features

### 4.1 Anonymous Accounts & Onboarding
**Description:** A Slimmer registers with email + password, accepts terms, and chooses a Pseudonym and Avatar; email and password are private, the Pseudonym + Avatar are their entire public identity. Realizes UJ-1. The anonymity guarantee (§8) is established here: nothing identifying is ever attached to the public profile.

#### FR-1: Register an anonymous account
A visitor can create an account with email, password, and terms acceptance. Realizes UJ-1.
**Consequences (testable):**
- Registration requires email, password (min length enforced), and explicit terms acceptance.
- Email is stored privately and never appears on any public surface.
- `[ASSUMPTION: email verification is not required to start using the app — matches the original's apparent low-friction flow.]`

#### FR-2: Choose a unique Pseudonym and Avatar
A Slimmer sets a Pseudonym (letters and numbers only) and selects a single emoji Avatar.
**Consequences (testable):**
- Pseudonym rejects characters other than letters and numbers, and rejects a value already in use by another Slimmer.
- Avatar is exactly one emoji.
- Public surfaces display only Pseudonym + Avatar.

#### FR-3: Authenticate (sign in / out, password reset)
A Slimmer can sign in, sign out, and reset a forgotten password by email.
**Consequences (testable):**
- Valid credentials create a session; sign-out ends it.
- Password reset is initiated by email and lets the Slimmer set a new password.

#### FR-4: Set an optional Target Weight
A Slimmer can set or change a Target Weight in their settings.
**Consequences (testable):**
- Target Weight drives Excess (FR-9) and gold chart coloring (FR-8).
- A Slimmer with no Target Weight still gets a Trend Line; Excess is simply not shown.
- `[ASSUMPTION: weight unit (kg vs lb) is a per-Slimmer setting; default to kg — confirm.]`

### 4.2 Daily Weigh-In
**Description:** The core daily ritual: tap a weight into a keypad, one Weigh-In per day, editable the same day. Realizes UJ-2.

#### FR-5: Log a daily Weigh-In via keypad
A Slimmer can enter today's weight on a keypad and submit it.
**Consequences (testable):**
- At most one Weigh-In exists per Slimmer per calendar day.
- After today's entry, the UI shows "you already entered your weight today but you can change it if you like" and allows editing that day's value.
- A submitted Weigh-In immediately updates the Slimmer's Trend Line and Daily Deficit/Excess.
**Out of Scope:** editing or back-filling Weigh-Ins for past days. `[ASSUMPTION: original allows same-day edits only; confirm whether past-day backfill exists.]`

### 4.3 Progress Trend Chart *(the signature feature)*
**Description:** Each Slimmer has an EWMA-smoothed Trend Line over their Weigh-Ins, rendered with color-coded points and selectable time ranges, plus a Daily Deficit/Excess readout. This is the technical signature of the product and must be faithful. Realizes UJ-2.

#### FR-6: Render the EWMA Trend Line
The system computes and displays a smoothed Trend Line (Hacker's Diet moving average) over a Slimmer's Weigh-Ins.
**Consequences (testable):**
- The Trend Line smooths daily noise rather than connecting raw points.
- `[ASSUMPTION: EWMA smoothing follows the Hacker's Diet — trend += 0.1 × (today − trend), i.e. α=0.1. Exact constant to be confirmed from the source in the architecture phase.]`

#### FR-7: Selectable chart time ranges
A viewer can switch the chart between **all time**, **last year**, and **three months**.
**Consequences (testable):**
- All three ranges are available and re-scale the same underlying data.

#### FR-8: Color-coded data points
Each Weigh-In point is colored by its relation to trend and target.
**Consequences (testable):**
- Below trend → green; above trend → red; at/under Target Weight → gold.
- The latest point is visually emphasized (glow/animation). `[ASSUMPTION: emphasis is cosmetic; exact treatment is a UX decision.]`

#### FR-9: Daily Deficit/Excess readout
The system shows the Slimmer's Daily Deficit/Excess and (when a Target Weight is set) their Excess.
**Consequences (testable):**
- Excess is signed (negative = below target) and shown as a relative number, never an absolute public weight.

**Feature-specific NFRs:** the chart must render with very few Weigh-Ins; below a minimum it shows "We'll show your progress here after a few more weigh-ins."

### 4.4 Public Slimmers Directory
**Description:** A publicly viewable roster of Slimmers at `/slimmers`, ordered by most recent Weigh-In, exposing only non-identifying fields. Viewable without an account (parity with the original's unauthenticated API). Realizes UJ-3.

#### FR-10: Browse the public Directory
Anyone, logged in or not, can view the Directory.
**Consequences (testable):**
- The Directory is reachable without authentication.
- Entries are ordered by most recent Weigh-In.
- Each entry exposes only: Pseudonym, Avatar, last weigh-in time, Excess (relative), and new/lost flags — no email, no real name, no absolute weight, no photo.
- `[ASSUMPTION: directory paginates or lazy-loads for large rosters; exact mechanism is a UX/architecture decision.]`

#### FR-11: View a Slimmer's public profile and chart
Anyone can open a Slimmer's profile to see their Trend Chart and Activity.
**Consequences (testable):**
- Profile shows the Trend Chart (FR-6–FR-9) and the Slimmer's Activity feed (FR-12) using public fields only.

### 4.5 Activity Feed & Comments
**Description:** Each Slimmer has an Activity timeline; other Slimmers leave encouraging Comments. This is the primary community interaction. Realizes UJ-3.

#### FR-12: View a Slimmer's Activity feed
A viewer can see a Slimmer's Activity timeline on their profile.
**Consequences (testable):**
- Activities surface progress events (e.g., Weigh-In milestones) without exposing absolute weights publicly.

#### FR-13: Comment on an Activity
A signed-in Slimmer can add a Comment to another Slimmer's Activity.
**Consequences (testable):**
- Commenting requires authentication; the Comment shows the author's Pseudonym + Avatar.
- `[ASSUMPTION: a Slimmer may comment on their own activity; confirm.]`

### 4.6 Private Messaging
**Description:** Slimmers can hold private 1:1 Conversations for closer support (mailbox metaphor). Full requirement for true parity. Realizes UJ-3.

#### FR-14: Start and hold a private Conversation
A signed-in Slimmer can start or continue a 1:1 Conversation with another Slimmer.
**Consequences (testable):**
- A Conversation is private to its two participants.
- A Slimmer can view a list of their Conversations and the message history of each.
- Messages display author Pseudonym + Avatar only.

### 4.7 Dr Cynthia (Scripted Coach)
**Description:** A non-player coaching character offering scripted, branching dialogue from a menu of topics — not generative AI. Realizes UJ-4.

#### FR-15: Converse with Dr Cynthia
A signed-in Slimmer can open Dr Cynthia and hold a scripted conversation.
**Consequences (testable):**
- Dr Cynthia prompts "What would you like to talk about?" and offers a set of available topics.
- The Slimmer advances by choosing from offered response options (no free-text generation required).
- Responses are pre-authored; no external LLM call is made.

## 5. Non-Goals (Explicit)

- **No group matching / assigned groups / cohorts.** The original is a single open pool; we do not build matching. (Most likely future experiment — see brief Vision.)
- **No leaderboards, competitions, streaks, badges, or prizes.** The product is non-competitive and judgment-free by design.
- **No food, calorie, or exercise logging.** Weight only.
- **No progress photos.** Emoji avatars are the only imagery.
- **No payments, subscriptions, or ads.** The product is free.
- **No native mobile apps.** Responsive web / PWA only.
- **No real (generative) AI coaching.** Dr Cynthia is scripted.

## 6. MVP Scope

### 6.1 In Scope
Anonymous accounts + onboarding (FR-1–FR-4), daily Weigh-In (FR-5), EWMA Trend Chart (FR-6–FR-9), public Directory + profiles (FR-10–FR-11), Activity feed + Comments (FR-12–FR-13), private Conversations (FR-14), Dr Cynthia (FR-15). Responsive web, PWA-installable.

### 6.2 Out of Scope for MVP
- Everything in §5 Non-Goals.
- Email verification, if FR-1's assumption holds (deferred — revisit if abuse is a concern).
- Backfilling past-day Weigh-Ins (deferred).
- `[NOTE FOR PM]` Dr Cynthia's actual scripted content library: the *mechanism* (FR-15) is in scope, but authoring the full topic/response tree is a content task that can start minimal and grow.

## 7. Success Metrics

This is a hobby/testing build, so success is **functional fidelity**, not market metrics:

**Primary**
- **SM-1**: I can register anonymously, log daily Weigh-Ins, and see a faithful EWMA Trend Chart with correct coloring and Daily Deficit/Excess. Validates FR-1–FR-9.
- **SM-2**: The public Directory and profiles are viewable without login and expose zero identifying data. Validates FR-10–FR-12 and §8.

**Secondary**
- **SM-3**: Comments, Conversations, and a Dr Cynthia conversation all work end-to-end. Validates FR-13–FR-15.

**Counter-metrics (do not optimize)**
- **SM-C1**: Do **not** add engagement mechanics that pressure users (streaks, public absolute weights, rankings) to boost usage — they violate the judgment-free, anonymous design. Counterbalances SM-1/SM-3.

## 8. Privacy & Anonymity Guardrails *(load-bearing)*

The anonymity guarantee is the product's core invariant, not a feature:
- Public surfaces (Directory, profiles, Comments, Conversations, charts) expose **only** Pseudonym + Avatar, relative Excess, and trend *shape*.
- **Never public:** real name, email, absolute weight at any point in time, photos, or any cross-reference to a real identity.
- Email is collected for auth/reset only and is private.
- `[ASSUMPTION: a Slimmer's raw Weigh-In values are private to them; only the trend shape and relative Excess are public. Confirm against the original.]`

## 9. Platform & Aesthetic

- **Platform:** responsive web app, PWA-installable (apple-touch-icon / web manifest). No native apps.
- **Tone:** judgment-free, low-shame, gently encouraging. Copy reframes setbacks as noise (e.g., the trend-line framing, the "change it if you like" weigh-in message). Anti-reference: anything that shames, ranks, or pressures.

## 10. Open Questions

1. Exact EWMA smoothing constant and trend formula from *The Hacker's Diet* (to confirm in architecture before building FR-6).
2. Weight units — kg/lb toggle, default, and storage unit (FR-4).
3. Are a Slimmer's raw Weigh-In values ever exposed to other Slimmers, or strictly private (§A)?
4. Authenticated screen layouts (keypad, feed, messaging, settings) — never observed live; UX phase to design.
5. Directory pagination/scaling behavior at larger member counts (FR-10).
6. Does the original allow self-comments or past-day Weigh-In backfill?

## 11. Assumptions Index

- §4.1 FR-1 — email verification not required at signup.
- §4.1 FR-4 — weight unit is per-Slimmer, default kg.
- §4.2 FR-5 — only same-day Weigh-In edits; no past-day backfill.
- §4.3 FR-6 — EWMA α=0.1 per Hacker's Diet (confirm exact constant).
- §4.3 FR-8 — latest-point emphasis is cosmetic, exact treatment a UX call.
- §4.4 FR-10 — Directory paginates/lazy-loads for large rosters.
- §4.5 FR-13 — self-commenting allowed (confirm).
- §8 — raw Weigh-In values are private; only trend shape + relative Excess are public.
