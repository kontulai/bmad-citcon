# Story 2.5: Daily Deficit/Excess Readout

Status: review

## Story

As a Slimmer,
I want to see my daily deficit/excess and (when I have a target) my excess,
so that I get a low-shame read on whether my real trend is moving.

## Acceptance Criteria

1. The daily deficit/excess shows on home, derived from the trend slope (~7700 kcal/kg).
2. With a target weight set, Excess shows as a signed relative number (negative = below target), never an absolute weight.
3. With no target weight, Excess is omitted while the daily deficit/excess still shows.

## Tasks / Subtasks

- [x] **Task 1 — format helpers (AC: 1, 2, 3)**
  - [x] `lib/readout.ts`: `formatDailyDeficit` (deficit/excess in kcal, "keep logging" when null), `formatExcess` (signed relative, null when no target) + 6 tests.
- [x] **Task 2 — component + wiring (AC: 1, 2, 3)**
  - [x] `components/TrendReadout.tsx` (presentational; omits excess line when null).
  - [x] `(authed)/home`: loads all weigh-ins + target, computes `computeTrend`/`dailyDeficit`/`excessVsTarget`, renders the readout (today's value now sourced from the same rows).
- [x] **Task 3 — Verify** — `pnpm test` 47 passed, `pnpm build`/`pnpm lint` green.

## Dev Notes

- Reuses `dailyDeficit` + `excessVsTarget` from `lib/trend.ts` (no new math). [Source: architecture.md#Trend Computation]
- Excess is relative + signed, never an absolute weight (also the public rule for Epic 3). With no target, omit excess but still show the daily figure. [Source: prd.md#FR-9; #FR-4]
- Fewer than 2 weigh-ins → friendly "keep logging" copy (low-shame tone). [Source: prd.md#Platform & Aesthetic]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.5]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Pure format helpers are unit-tested; the component + page are thin wiring over `lib/trend.ts`.
- Excess is always relative + signed (never an absolute weight) — same rule the public projection enforces in Epic 3.
- Home now loads all weigh-ins once and derives today's value, the chart, and the readout from that single query.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/readout.ts`, `src/lib/readout.test.ts`, `src/components/TrendReadout.tsx`
**Modified:** `src/app/(authed)/home/page.tsx` (compute + render readout; load all weigh-ins)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 2.5 created and implementation started. |
