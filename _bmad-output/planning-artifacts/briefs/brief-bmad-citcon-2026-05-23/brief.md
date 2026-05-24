---
title: "Product Brief: Slimming with Strangers (clone)"
status: ready
created: 2026-05-23
updated: 2026-05-23
---

# Product Brief: Slimming with Strangers (clone)

> **Purpose & stakes:** A personal, for-testing build — a faithful clone of [slimmingwithstrangers.com](https://www.slimmingwithstrangers.com) to learn from and experiment against. Not a commercial launch. This brief is right-sized accordingly: it captures *what to build*, not a go-to-market case.

## Executive Summary

**Slimming with Strangers** is an anonymity-first social weight tracker. Its entire premise lives in one line from the original site: *"Because no one wants their friends to know their weight."* You log your weight publicly — but to a pool of **strangers**, under a pseudonym and an emoji avatar, never to friends or family. You get the accountability and encouragement of a community without the social cost of exposing your real identity and your real number.

The second pillar is the **Hacker's Diet trend line**: an EWMA-smoothed progress chart that reframes daily weight fluctuation as noise and surfaces the real underlying trend, plus a "daily deficit/excess" readout. It is an engineer's, judgment-free view of weight change — the technical signature that distinguishes this from mainstream diet apps.

This project recreates that product at **true feature parity** for personal testing: anonymous accounts with emoji avatars, daily weight logging, the faithful EWMA trend chart, a public `/slimmers` directory, a per-member activity feed with comments, private messaging, and a scripted coaching character ("Dr Cynthia"). It deliberately does **not** add features the original lacks (notably group matching).

## The Problem

People losing weight benefit enormously from accountability and encouragement — but their most natural support network (friends and family) is exactly who they *least* want knowing their weight. Public fitness apps tie progress to real identities; private trackers give you the data but none of the social motivation. And most apps fixate on the day-to-day number, which is mostly water and noise — so a normal "up" day reads as failure and saps motivation.

The result: people either track in lonely silence and lose motivation, or they avoid sharing entirely. The pain is real and recurring (weight loss is a long, lapse-prone journey), and the cost of the status quo is dropped goals and abandoned apps.

## The Solution

A web app that decouples accountability from identity:

- **Anonymous-by-design profiles.** Sign up with email/password, then present to the community as a pseudonym + a single emoji. No real names, no photos, no absolute weight shown publicly.
- **Frictionless daily weigh-in.** A keypad entry, one weigh-in per day (editable the same day).
- **The trend that tells the truth.** An EWMA-smoothed trend line with color-coded points (below-trend = good, above-trend = not, gold = at target) and a daily deficit/excess number — so a noisy day reads as noise, not failure.
- **A community of strangers.** A public `/slimmers` directory, a per-member activity feed where strangers leave encouraging comments, and private messaging for closer support.
- **A coach in your corner.** "Dr Cynthia," a scripted, branching-dialogue coaching character that offers guidance and motivation without live staff.

## What Makes This Different

The original's unfair advantage is the *combination* of two simple ideas executed cleanly: **anonymity removes the social barrier to sharing**, and the **Hacker's Diet trend line removes the emotional volatility of the daily number.** Neither is novel alone; together they create a judgment-free, low-shame accountability loop that mainstream apps (tied to identity, fixated on the daily figure) don't offer.

For *this* build specifically, there is no competitive moat to claim — it is a clone for learning. The honest "differentiator" is fidelity: getting the trend-line math and the anonymity model right.

## Who This Serves

- **Primary user — the self-conscious tracker.** Someone motivated to lose weight, who wants community accountability but is unwilling to expose their identity or weight to people they know. Success for them = weighing in consistently, watching the trend line move down, and feeling encouraged rather than judged.
- **For this project specifically — the builder (Ilmari).** The immediate "user" is the developer testing and learning from a faithful reimplementation. Success = a working clone that reproduces the core mechanics.

## Success Criteria

Because this is a test build, success is functional fidelity, not market metrics:

- A user can register anonymously, pick a pseudonym + emoji, and log in.
- A user can log a daily weight and see it rendered on a **faithful EWMA trend chart** with correct color-coding and a daily deficit/excess readout against a target.
- The public `/slimmers` directory lists members by recency (pseudonym, emoji, last weigh-in, excess) — and exposes no private/identifying data.
- Members can comment on each other's activity and exchange private messages.
- "Dr Cynthia" delivers a scripted coaching conversation.
- No identifying data (real name, photo, absolute public weight) leaks through the public surface — the anonymity guarantee holds.

## Scope

**In (true parity):**
- Email/password auth, password reset, pseudonym + emoji avatar selection
- Daily weight logging (keypad, one/day, same-day editable), target weight
- EWMA trend-line chart (smoothing, color-coded points, multiple time ranges, daily deficit/excess)
- Public `/slimmers` directory (recency-ordered, non-identifying fields only)
- Per-member activity feed with comments
- Private messaging / conversations
- "Dr Cynthia" scripted coaching character
- Responsive web app (PWA-installable)

**Out (explicitly):**
- ❌ **Group matching / assigned small groups** — does not exist in the original; one open public pool only
- ❌ Leaderboards, competitions, streaks, badges, prizes
- ❌ Progress photos, food logging, exercise logging
- ❌ Payments / subscriptions (the product is free)
- ❌ Native mobile apps (web/PWA only)
- ❌ Real AI coaching (Dr Cynthia is scripted, not generative)

## Open Questions / Unknowns

- The **authenticated UI** (weigh-in keypad, live feed, messaging, settings screens) was behind login during research and described from code, not observed — exact layouts will need design decisions during build.
- The precise **EWMA parameters / Hacker's Diet formula** to match should be confirmed from John Walker's *The Hacker's Diet* source before implementing the chart.
- Whether height/food/exercise are real inputs or just dormant profile fields is unverified — treated as out of scope unless found otherwise.

## Vision

For a personal/testing project, the "vision" is modest and honest: a clean, faithful reimplementation that serves as a sandbox — to understand the anonymity-first social model and the EWMA trend-line mechanic, and a base to experiment on (e.g., later trying the group-matching idea the name implies but the original never built).
