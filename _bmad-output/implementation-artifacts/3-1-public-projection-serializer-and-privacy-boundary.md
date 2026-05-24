# Story 3.1: Public-Projection Serializer & Privacy Boundary

Status: review

## Story

As the builder,
I want a single function that is the only path from a private row to a public consumer,
so that the anonymity guarantee is structural, not convention-dependent.

## Acceptance Criteria

1. `lib/publicProjection.ts` `toPublicSlimmer()` outputs only `name`, `avatar`, `last_weigh_in_at`, `excess`, `new`, `lost` (snake_case).
2. It never includes email, user id, target weight, or any absolute/raw weight.
3. `lib/publicProjection.test.ts` fails if any private field appears in the projection.
4. It is the only module that serializes a Slimmer/weigh-in to a non-owner.

## Tasks / Subtasks

- [x] **Task 1 — projection (AC: 1, 2, 4)**
  - [x] `lib/publicProjection.ts`: `PublicSlimmer` type + `toPublicSlimmer(input)` pure mapping (explicit field copy, no spread).
- [x] **Task 2 — leak test (AC: 3)**
  - [x] `lib/publicProjection.test.ts`: asserts exact 6-key set; a deliberately leaky input (email/userId/targetWeight/value) yields none of those in the output.
- [x] **Task 3 — Verify** — `pnpm test` 49 passed, `pnpm build`/`pnpm lint` green.

## Dev Notes

- The projection maps `pseudonym→name`, `emoji→avatar`, plus `last_weigh_in_at`, relative `excess` (integer gap to target, negative = below), `new`, `lost` — matching the verified live JSON shape. [Source: addendum.md#/slimmers directory public JSON fields]
- Pure function; callers (directory + profile routes, Epic 3) compute `lastWeighInAt`/`excess` from weigh-ins via `lib/trend.ts` then call this. NEVER return raw Drizzle rows to non-owners. [Source: architecture.md#Enforcement Guidelines; #Privacy/anonymity data model]
- Explicit field copy (not object spread) so adding private columns later can't accidentally leak.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 3.1]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Explicit field copy (no spread) means future private columns on `slimmers` cannot leak through this function.
- Output fields are snake_case (`last_weigh_in_at`, `excess`, `new`, `lost`) for parity with the original public API.
- Directory (3.2) and profile (3.3) routes will compute `lastWeighInAt`/`excess` via `lib/trend.ts`, then serialize ONLY through this function.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/publicProjection.ts`, `src/lib/publicProjection.test.ts`

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 3.1 created and implementation started. |
