# Story 3.4: Activity Feed with Generated Activities

Status: review

## Story

As a viewer,
I want to see a Slimmer's activity timeline on their profile,
so that I can follow and respond to their progress events.

## Acceptance Criteria

1. A defined activity-generation rule creates an `activities` row when a qualifying event occurs.
2. A Slimmer's profile renders an `ActivityFeed` of events using pseudonym + avatar, with no absolute weights.
3. The activity-generation trigger set is documented before implementation.

## Activity-generation rule (RESOLVES the architecture gap)

Three once-per-slimmer event types (deduped):
- **`joined`** — created when a Slimmer first sets their pseudonym/avatar (`createProfile`).
- **`first_weigh_in`** — created on the Slimmer's first ever weigh-in.
- **`reached_target`** — created the first time the EWMA trend is at/under the target weight (only if a target is set).

All render as qualitative messages — no weight numbers ever appear.

## Tasks / Subtasks

- [x] **Task 1 — schema + rule (AC: 1, 3)**
  - [x] `activities` table (`id`, `slimmer_id` FK, `type` enum, `created_at`); `pnpm db:push` applied.
  - [x] `lib/activity.ts`: `ActivityType`, `ACTIVITY_MESSAGES`, `activityMessage()` + 2 tests (incl. a no-weight-in-copy assertion).
- [x] **Task 2 — generation hooks (AC: 1)**
  - [x] `createProfile` records `joined` (now uses `.returning()` for the new id).
  - [x] `logWeighIn` records `first_weigh_in` and `reached_target` (trend ≤ target) via `recordActivityOnce` dedupe.
- [x] **Task 3 — feed (AC: 2)**
  - [x] `directoryQueries.ts#getActivityFeed(id)` (newest first); `components/ActivityFeed.tsx`; rendered on the profile page.
- [x] **Task 4 — Verify (AC: all)**
  - [x] `pnpm test` 53 passed, `pnpm build`/`pnpm lint` green. Runtime: profile shows "Joined…" + "Logged their first weigh-in"; no weight numbers in the page output.

## Dev Notes

- Activities are qualitative only (messages from `lib/activity.ts`), never absolute weights — preserves the privacy rule on a public surface. [Source: prd.md#FR-12; architecture.md#Gap Analysis (activity generation rule)]
- Dedupe via an existence check per `(slimmer_id, type)` so once-only events fire once.
- Trend check reuses `lib/trend.ts`.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.4]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Activity-generation rule resolved & documented above: `joined` / `first_weigh_in` / `reached_target`, all once-per-slimmer (deduped).
- Activities store only a `type` enum — messages live in `lib/activity.ts`, so weight numbers can never reach this public surface.
- `createProfile` switched to `.insert(...).returning()` to get the new slimmer id for the `joined` activity.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/activity.ts`, `src/lib/activity.test.ts`, `src/components/ActivityFeed.tsx`
**Modified:** `src/db/schema.ts` (`activities`), `src/actions/profile.ts` (joined), `src/actions/weighIn.ts` (first_weigh_in/reached_target + `recordActivityOnce`), `src/lib/directoryQueries.ts` (`getActivityFeed`), `src/app/(public)/slimmers/[id]/page.tsx` (feed)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 3.4 created and implementation started. |
