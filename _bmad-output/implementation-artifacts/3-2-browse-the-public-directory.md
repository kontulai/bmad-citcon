# Story 3.2: Browse the Public Directory

Status: review

## Story

As anyone (logged in or not),
I want to browse the directory of Slimmers ordered by recency,
so that I can discover strangers to encourage.

## Acceptance Criteria

1. Visiting `/slimmers` or `GET /api/slimmers` (unauthenticated) returns Slimmers ordered by most recent weigh-in, each via `toPublicSlimmer()`.
2. Each entry exposes only `name`, `avatar`, `last_weigh_in_at`, `excess`, `new`, `lost`.
3. No email, real name, absolute weight, or photo appears in the response.

## Tasks / Subtasks

- [x] **Task 1 — data-access layer (AC: 1, 2, 3)**
  - [x] `lib/directory.ts`: pure `buildPublicSlimmer(row, weighIns)` (lastWeighInAt + rounded excess via `lib/trend.ts`, serialized via `toPublicSlimmer`) + 2 tests. `lib/directoryQueries.ts`: `getPublicDirectory()` (DB queries, ordered by recency) — split out so the pure builder stays DB-free.
- [x] **Task 2 — public surfaces (AC: 1)**
  - [x] `app/api/slimmers/route.ts` (GET JSON), `app/(public)/slimmers/page.tsx`, `components/SlimmerCard.tsx`.
- [x] **Task 3 — Verify (AC: all)**
  - [x] `pnpm test` 51 passed, `pnpm build`/`pnpm lint` green. Runtime: unauthenticated `GET /api/slimmers` → 200, ordered by recency (NewBear before OldFox), only public fields, no email/user_id/target_weight/raw value.
  - Also added the `@` alias to `vitest.config.ts`.

## Dev Notes

- All serialization through `toPublicSlimmer` (Story 3.1) — never raw rows. `excess` rounded to an integer (negative = below target). `last_weigh_in_at` = latest weigh-in day. [Source: addendum.md#/slimmers directory; architecture.md#Enforcement Guidelines]
- Directory is in the `(public)` group — no auth guard. Ordering by recency, nulls (no weigh-ins) last. [Source: prd.md#FR-10]
- N+1 queries acceptable at hobby scale (~50 members). [Source: architecture.md#Scale & Complexity]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.2]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Pure builder (`directory.ts`) is DB-free + unit-tested; the DB query lives in `directoryQueries.ts`. This keeps tests off the real SQLite file and avoided a Vitest alias/DB-at-import failure (also fixed by adding the `@` alias to the Vitest config).
- Directory entries include the public surrogate `id` (same id used in the chart URL) for linking to profiles — not personally identifying.
- Privacy confirmed by inspecting the live JSON: only the 6 public fields (+ id) appear.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/directory.ts`, `src/lib/directory.test.ts`, `src/lib/directoryQueries.ts`, `src/app/api/slimmers/route.ts`, `src/app/(public)/slimmers/page.tsx`, `src/components/SlimmerCard.tsx`
**Modified:** `vitest.config.ts` (`@` alias)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Code review fix: directory sort now has a stable secondary tiebreak (by name) so equal-recency rows don't reshuffle between requests. |
| 2026-05-23 | Story 3.2 created and implementation started. |
