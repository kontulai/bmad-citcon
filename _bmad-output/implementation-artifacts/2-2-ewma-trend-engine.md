# Story 2.2: EWMA Trend Engine

Status: review

## Story

As the builder,
I want a single, unit-tested trend engine,
so that every chart and excess figure derives from one deterministic source of truth.

## Acceptance Criteria

1. `lib/trend.ts` applies the Hacker's Diet EWMA `trend_t = trend_{t-1} + 0.1·(weight_t − trend_{t-1})`, α=0.1, seeded with the first weigh-in; pure, deterministic, server-side.
2. `lib/trend.test.ts` pins the EWMA math with passing unit tests (mandatory).
3. Daily deficit/excess derives from the trend slope (~7700 kcal/kg); excess-vs-target is signed (negative = below target).

## Tasks / Subtasks

- [x] **Task 1 — engine (AC: 1, 3)**
  - [x] `lib/date.ts#daysBetween()` (+ test).
  - [x] `lib/trend.ts`: `computeTrend()`, `dailyDeficit()`, `excessVsTarget()`, exported `EWMA_ALPHA`/`KCAL_PER_KG`.
- [x] **Task 2 — mandatory tests (AC: 2)**
  - [x] `lib/trend.test.ts`: seed, the pinned 3-point sequence `[80, 80.2, 79.98]`, unsorted-input sort, deficit (kg/day + kcal), excess (target + null).
- [x] **Task 3 — Verify** — `pnpm test` 32 passed, `pnpm build`/`pnpm lint` green.

## Dev Notes

- α=0.1 confirmed from the architecture (Hacker's Diet). Engine is consumed by the SVG renderer (2.3) and the directory's relative excess (Epic 3) — never recompute inline elsewhere. [Source: architecture.md#Trend Computation; #Enforcement Guidelines]
- Operates on one value per day (guaranteed by Story 2.1's unique index). Input sorted by `day` defensively.
- Pure module, no DB import — fully unit-testable. [Source: architecture.md#Structure Patterns]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.2]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Pure module, no DB import — fully unit-testable; `computeTrend` defensively sorts by `day`.
- `dailyDeficit` divides the trend delta by `daysBetween` so gaps in weigh-ins don't overstate the slope.
- This is the only place EWMA/excess is computed; 2.3 (chart) and Epic 3 (directory excess) import it.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/trend.ts`, `src/lib/trend.test.ts`
**Modified:** `src/lib/date.ts` (`daysBetween`), `src/lib/date.test.ts`

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 2.2 created and implementation started. |
