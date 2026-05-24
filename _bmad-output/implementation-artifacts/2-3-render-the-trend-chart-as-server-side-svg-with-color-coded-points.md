# Story 2.3: Render the Trend Chart as Server-Side SVG with Color-Coded Points

Status: review

## Story

As a Slimmer,
I want my progress rendered as a smoothed trend line with color-coded points,
so that a single up-day reads as noise, not failure.

## Acceptance Criteria

1. `GET /api/slimmers/[id]/chart.svg` renders the EWMA trend line (from `lib/trend.ts`) plus each weigh-in point; `TrendChart` embeds it.
2. Points are colored green (below trend), red (above trend), gold (at/under target); the latest point is visually emphasized.
3. With fewer than the minimum weigh-ins, it shows "We'll show your progress here after a few more weigh-ins."
4. The response contains no absolute weight values (offsets/shape only); 404 for an unknown slimmer.

## Tasks / Subtasks

- [x] **Task 1 — renderer (AC: 1, 2, 3, 4)**
  - [x] `lib/chartSvg.ts`: `pointColor()` + `renderChartSvg(weighIns, { target })` — blue trend polyline, gold/green/red points, latest glow+radius, empty state; no `<text>` weight labels.
  - [x] `lib/chartSvg.test.ts`: color priority, empty state, circle count (3 + latest glow).
- [x] **Task 2 — route + component (AC: 1, 4)**
  - [x] `app/api/slimmers/[id]/chart.svg/route.ts`: loads slimmer + weigh-ins server-side, renders SVG (`image/svg+xml`); 404 if missing.
  - [x] `components/TrendChart.tsx` embeds the route via `<img>` (optional `range` param for 2.4).
- [x] **Task 3 — wire into home + verify (AC: all)**
  - [x] `TrendChart` rendered on `(authed)/home`.
  - [x] `pnpm test` 38 passed, `pnpm build`/`pnpm lint` green. Runtime: 5-point chart → SVG with path + colored circles + latest glow; unknown id → 404.

## Dev Notes

- Renderer is pure and consumes `computeTrend` — no inline EWMA. Coloring priority: gold (≤ target) → green (< trend) → red (> trend). Trend line is blue (parity with "blue trend line"). [Source: architecture.md#Trend Computation; prd.md#FR-8]
- SVG encodes shape via scaled coordinates with NO absolute weight labels — keeps raw values server-side (privacy). [Source: architecture.md#Privacy/anonymity data model; #API & Communication Patterns]
- Time ranges (all/year/3m) are Story 2.4; this story renders all-time.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 2.3]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- SVG renders shape only (scaled coordinates, no axis/weight labels) → raw values stay server-side.
- Coloring confirmed at runtime: green below trend, red above, latest point glow; gold path covered by unit test (target set).
- `<img>`-based embed (eslint-disabled `no-img-element`) since the source is a dynamic SVG endpoint. Range param plumbed for Story 2.4.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/chartSvg.ts`, `src/lib/chartSvg.test.ts`, `src/app/api/slimmers/[id]/chart.svg/route.ts`, `src/components/TrendChart.tsx`
**Modified:** `src/app/(authed)/home/page.tsx` (renders `TrendChart`)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 2.3 created and implementation started. |
