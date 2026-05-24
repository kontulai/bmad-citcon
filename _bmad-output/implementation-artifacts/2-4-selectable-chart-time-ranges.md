# Story 2.4: Selectable Chart Time Ranges

Status: review

## Story

As a viewer,
I want to switch the chart between all time, last year, and three months,
so that I can see progress at different scales.

## Acceptance Criteria

1. Selecting a range re-requests `chart.svg?range=all|year|3m` and re-scales the same underlying data.
2. All three ranges are available and produce a correctly scaled chart from one data set.

## Tasks / Subtasks

- [x] **Task 1 — range cutoff util (AC: 2)**
  - [x] `lib/date.ts#rangeCutoffISO(range, today)` (+ 3 tests): `all`→null, `year`→−1y, `3m`→−90d.
- [x] **Task 2 — route filtering (AC: 1, 2)**
  - [x] `chart.svg` route reads + validates `?range`, filters weigh-ins to the window before rendering.
- [x] **Task 3 — toggle UI (AC: 1)**
  - [x] `components/ChartRangeToggle.tsx` (client) renders `TrendChart` + range buttons (aria-pressed); used on `(authed)/home`.
- [x] **Task 4 — Verify** — `pnpm test` 41 passed, `pnpm build`/`pnpm lint` green. Runtime: all→7, year→6, 3m→5 circles (correctly filtered), each HTTP 200.

## Dev Notes

- Same underlying weigh-ins; only the rendered window changes (re-scaled by `renderChartSvg`'s min/max). [Source: prd.md#FR-7]
- `3m` ≈ 90 days; `year` ≈ 365 days; `all` = no cutoff. ISO `day` strings compare lexicographically. [Source: architecture.md#Format Patterns]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.4]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Same dataset; the route filters by `day >= cutoff` (ISO strings compare lexicographically) and `renderChartSvg` re-scales to the window's min/max.
- Invalid `range` values fall back to `all`.

### File List

**New (relative to `slimming-with-strangers/`):** `src/components/ChartRangeToggle.tsx`
**Modified:** `src/lib/date.ts` (`rangeCutoffISO` + `ChartRange`), `src/lib/date.test.ts`, `src/app/api/slimmers/[id]/chart.svg/route.ts` (range filter), `src/app/(authed)/home/page.tsx` (toggle)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Code review fix: `rangeCutoffISO` now subtracts whole days (year ≈ 365d) instead of `setUTCFullYear(-1)`, avoiding a Feb-29 off-by-one. |
| 2026-05-23 | Story 2.4 created and implementation started. |
