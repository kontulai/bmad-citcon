# Story 1.5: Set an Optional Target Weight & Unit

Status: review

## Story

As a Slimmer,
I want to set an optional target weight and my preferred unit,
so that my chart can later show excess and gold coloring.

## Acceptance Criteria

1. On settings, setting/changing a target weight and unit (default kg) persists `target_weight` (private) and unit on my profile via a validated Server Action.
2. With no target weight set, the chart still renders a trend line and excess is simply not shown (verified later in Epic 2; here: target is nullable and persists as null).
3. Target weight is never exposed on a public surface (only relative excess is, from Epic 3).

## Tasks / Subtasks

- [x] **Task 1 — schema + validation (AC: 1, 2)**
  - [x] Added `target_weight` (real, nullable) and `unit` (`kg`/`lb`, default `kg`) to `slimmers`; `pnpm db:push` applied.
  - [x] `lib/validation/profile.ts`: added `targetSchema` (positive-or-null target, unit enum) + 4 tests.
- [x] **Task 2 — Server Action + settings page (AC: 1)**
  - [x] `actions/profile.ts#updateTargetWeight` — auth-required, validated, updates the caller's slimmer row; revalidates `/settings` + `/home`.
  - [x] `app/(authed)/settings/page.tsx` (server loads current values) + co-located `SettingsForm.tsx` (target + unit, save/cleared states).
- [x] **Task 3 — Verify (AC: 1, 2, 3)**
  - [x] `pnpm test` 18 passed, `pnpm build` (route `/settings`), `pnpm lint` green. DB round-trip: set → `72.5/lb`; clear → `null` persists.

## Dev Notes

- `target_weight` is private (drives excess + gold coloring later); only the owner sees it. Public projection (Epic 3) exposes relative excess only. [Source: architecture.md#Privacy/anonymity data model; prd.md#FR-4]
- Default unit kg (per-Slimmer). [Source: prd.md#FR-4 assumption]
- Reuses `requireSession()` + the `(authed)` guard from Story 1.4 and the `ActionResult` shape. [Source: epics.md#Story 1.5]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.5]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- `target_weight` nullable + `unit` default `kg`; both private. The trend/chart in Epic 2 reads these for excess + gold coloring; the public projection in Epic 3 exposes only relative excess.
- Empty input → `null` (no goal), exercised in the DB round-trip.
- Settings page reuses the `(authed)` guard; loads current values server-side and hands them to the client form.

### File List

**New (relative to `slimming-with-strangers/`):** `src/app/(authed)/settings/page.tsx`, `src/app/(authed)/settings/SettingsForm.tsx`
**Modified:** `src/db/schema.ts` (`target_weight`, `unit`), `src/lib/validation/profile.ts` (+ `targetSchema`), `src/lib/validation/profile.test.ts`, `src/actions/profile.ts` (`updateTargetWeight`)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 1.5 created and implementation started. |
