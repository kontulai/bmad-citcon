# Story 2.1: Log a Daily Weigh-In via Keypad

Status: review

## Story

As a Slimmer,
I want to enter today's weight on a keypad and submit it,
so that I keep a daily record without friction.

## Acceptance Criteria

1. Entering a weight on the keypad and submitting creates a `weigh_ins` row (slimmer_id, day `YYYY-MM-DD`, value) via the validated `logWeighIn` Server Action and the view revalidates.
2. If I already weighed in today, the UI shows "you already entered your weight today but you can change it if you like" and submitting updates that day's value (no second row).
3. At most one weigh-in per Slimmer per calendar day; raw values are stored server-side, readable only by the owner.

## Tasks / Subtasks

- [x] **Task 1 — schema + validation + date util (AC: 1, 3)**
  - [x] Added `weigh_ins` table (`id`, `slimmer_id` FK, `day`, `value`, `created_at`, unique index `(slimmer_id, day)`); `pnpm db:push` applied.
  - [x] `lib/validation/weighIn.ts` (positive, ≤ 1000) + 3 tests; `lib/date.ts#todayUtcISO()` + 2 tests.
- [x] **Task 2 — Server Action (AC: 1, 2, 3)**
  - [x] `actions/weighIn.ts#logWeighIn` — auth-required; resolves slimmer; upserts today's row; clears `is_new` on first weigh-in.
- [x] **Task 3 — Keypad + home (AC: 1, 2)**
  - [x] `components/WeighInKeypad.tsx` (client): 0–9/decimal/backspace keypad, shows the "change it if you like" copy when today's exists, submit → `logWeighIn` → `router.refresh()`.
  - [x] Rewrote `app/(authed)/home/page.tsx`: loads slimmer + today's value (or prompts to finish onboarding if no profile).
- [x] **Task 4 — Verify (AC: all)**
  - [x] `pnpm test` 23 passed, `pnpm build`/`pnpm lint` green. DB check: duplicate same-day → `SQLITE_CONSTRAINT_UNIQUE`; update path keeps one row (value updated).

## Dev Notes

- `day` is a calendar `YYYY-MM-DD` (UTC) string; uniqueness `(slimmer_id, day)` enforces one-per-day. [Source: architecture.md#Format Patterns; prd.md#FR-5]
- Raw `value` stays server-side; only the owner reads it. Trend/excess (Story 2.2+) derive from these server-side; the public projection never exposes raw values. [Source: architecture.md#Privacy/anonymity data model]
- No past-day backfill (out of scope). Same-day edit only. [Source: prd.md#FR-5]
- Reuses `requireSession()`, `(authed)` guard, `ActionResult`.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.1]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Upsert (update-if-exists else insert) + unique `(slimmer_id, day)` index together guarantee one weigh-in per day; same-day edits update in place.
- `lib/date.ts#todayUtcISO()` is the single day-key source (UTC `YYYY-MM-DD`), reused by the trend/chart work in Epic 2.
- Raw `value` never leaves the server unprojected; the home page reads the owner's own value only.
- First weigh-in clears `slimmers.is_new` (feeds the directory's "new" flag later).

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/date.ts`, `src/lib/date.test.ts`, `src/lib/validation/weighIn.ts`, `src/lib/validation/weighIn.test.ts`, `src/actions/weighIn.ts`, `src/components/WeighInKeypad.tsx`
**Modified:** `src/db/schema.ts` (`weigh_ins` table + unique index), `src/app/(authed)/home/page.tsx` (keypad + data load)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 2.1 created and implementation started. |
