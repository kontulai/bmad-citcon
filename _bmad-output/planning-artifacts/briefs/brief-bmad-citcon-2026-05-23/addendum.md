# Addendum — Slimming with Strangers clone

Technical detail captured during discovery for downstream consumption (PRD, architecture). Sourced from the live site, its unauthenticated JSON API, and its decompiled JS bundle on 2026-05-23. Confidence is high for code/API-derived facts, lower for inferences.

## Original tech stack (observed)
- React single-page app (~2.2 MB bundle) on a Rails backend.
- Rails/Devise-style session auth.
- Server-rendered SVG charts.
- Old Universal Analytics property (UA-369528-5) — long-running indie side project.
- Operator named "Diamond Sky Software" (privacy policy); contact info@slimmingwithstrangers.com. Web-only; PWA-installable. ~50 members on the public roster (hobby scale).

## API route map (from JS bundle — the app's full surface)
```
/register
/sign_in
/sign_out
/password(s)
/slimmers
/slimmers/:id
/slimmers/current
/slimmers/:id/weights
/slimmers/:id/activities
/slimmers/:id/activities/:id/comments
/conversations
/conversations/:id
/conversations/:id/history
/home
```

## `/slimmers` directory — public JSON fields (verified live)
Each roster entry exposes: `name` (pseudonym), `avatar` (single emoji), `last_weigh_in_at` (timestamp, nullable), `excess` (integer gap to goal; negative = below target), `lost` (bool), `new` (bool), `chart_url`, and a `charts` array with three time ranges: **all time / last year / three months**. Ordered by weigh-in recency. NOT ranked — no points/rank field. No absolute weight, photos, or real names exposed.

## Trend chart details (Hacker's Diet / EWMA)
- Implements John Walker's *The Hacker's Diet* EWMA "moving average" methodology. Confirm exact smoothing constant from the source before building.
- In-app copy: "the blue trend line on your progress chart smooths out the ups and downs"; a "Daily Deficit (or Excess)" readout.
- SVG endpoint pattern: `/slimmers/:id/weights.svg?period=...`
- Point coloring: **green = below trend (losing), red = above trend (gained), gold = at/under target**; latest point glows/animates.
- Empty state: "We'll show your progress here after a few more weigh-ins."
- References: [The Hacker's Diet (Wikipedia)](https://en.wikipedia.org/wiki/The_Hacker%27s_Diet)

## Weigh-in mechanics
- Keypad entry: "Enter your weight using the keypad above."
- One per day, same-day editable: "You already entered your weight today but you can change it if you like."
- Endpoint: `/slimmers/:id/weights.json` (auth-gated).

## Activity feed & messaging
- Per-slimmer activity feed (`/slimmers/:id/activities.json`) with comments ("Add a comment…").
- Private messaging via `/conversations` (+ `/history`); mailbox metaphor in UI strings. Content auth-gated, not observed live.

## "Dr Cynthia" coaching NPC
- Character "Doctor Cynthia's Office" (avatar 👩🏽‍⚕️), also listed as a slimmer "Dr Cynthia".
- Scripted/branching dialogue, NOT generative AI: "What would you like to talk about?" → `available_topics` → "Choose a response from the options below." Built on the `/conversations` system. Pre-authored exchanges.

## Auth / onboarding
- Email + password registration, T&C acceptance required, password reset by email.
- Avatar selection ("Choose your Avatar"); username validation "Letters and numbers only"; minimum password length.

## Confirmed absences (do NOT build for parity)
- No group/team/cohort/match route or UI anywhere — single open pool.
- No payments/subscription/Stripe/PayPal/checkout code — free product.
- No challenges, streaks, leaderboards, competitions, prizes, badge-award system (a `milestone`/`name_badge` token exists in code but no award feature observed).
- No progress photos (emoji avatars only).
- No food/exercise logging UI (height/food/exercise mentioned only in privacy policy as possible profile fields — unverified).
- No native mobile app (the lone "react-native" string is an axios environment check).

## Unverifiable (no external data exists)
- Authenticated screen layouts, live feed/message content, real usage/retention, business model, founder/origin story. No app-store, Product Hunt, Reddit, or press footprint — searches collide with the unrelated "Slimming World" brand.
