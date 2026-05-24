# Story 3.3: View a Slimmer's Public Profile & Chart

Status: review

## Story

As anyone,
I want to open a Slimmer's profile and see their trend chart,
so that I can view a stranger's progress without seeing identifying data.

## Acceptance Criteria

1. `/slimmers/[id]` and `GET /api/slimmers/[id]` return the public projection plus the embedded `chart.svg`, public fields only.
2. An unknown id returns 404 (route) / not-found (page).
3. No private fields or raw weights are exposed.

## Tasks / Subtasks

- [x] **Task 1 — single-slimmer query (AC: 1, 3)**
  - [x] `lib/directoryQueries.ts#getPublicSlimmer(id)` → `DirectoryEntry | null` (same projection path).
- [x] **Task 2 — route + page (AC: 1, 2)**
  - [x] `app/api/slimmers/[id]/route.ts` (GET JSON, 404 if missing).
  - [x] `app/(public)/slimmers/[id]/page.tsx` — emoji + pseudonym, excess label, `ChartRangeToggle`; `notFound()` if missing.
- [x] **Task 3 — Verify** — `pnpm test` 51 passed, `pnpm build`/`pnpm lint` green. Runtime: API valid → 200 public shape (`excess: 4`), API bad → 404; page valid → 200, page bad → 404.

## Dev Notes

- Reuses `getPublicDirectory`'s building blocks; profile serializes via `toPublicSlimmer` too. Chart is the existing public `chart.svg` route (Epic 2). [Source: architecture.md#Requirements → Structure Mapping]
- Public group, no auth. Activity feed is added to this page in Story 3.4. [Source: prd.md#FR-11]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.3]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Profile reuses the same projection + the public `chart.svg` route; profile chart has the range toggle too.
- Activity feed slot is marked in the page for Story 3.4.

### File List

**New (relative to `slimming-with-strangers/`):** `src/app/api/slimmers/[id]/route.ts`, `src/app/(public)/slimmers/[id]/page.tsx`
**Modified:** `src/lib/directoryQueries.ts` (`getPublicSlimmer`)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 3.3 created and implementation started. |
