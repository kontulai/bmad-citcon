# Story 1.3: Claim a Unique Pseudonym & Emoji Avatar

Status: review

## Story

As a newly registered visitor,
I want to choose a unique pseudonym and one emoji avatar,
so that I have an anonymous public identity.

## Acceptance Criteria

1. After registering, submitting a pseudonym (letters and numbers only) and exactly one emoji creates a `slimmers` row linked to my user; I'm presented as e.g. "🦊 QuietFox" and routed onward.
2. A non-alphanumeric pseudonym, one already in use, or an avatar that isn't exactly one emoji is rejected with a friendly message and nothing is saved.
3. Public surfaces display only pseudonym + avatar (never email or user id).

## Tasks / Subtasks

- [x] **Task 1 — slimmers table + shared result type (AC: 1, 3)**
  - [x] Added `slimmers` table to `db/schema.ts` (`id` uuid, `user_id` FK unique, `pseudonym` unique, `emoji`, `is_new`, `is_lost`, `created_at`); `pnpm db:push` applied.
  - [x] Added `src/types/action.ts` — `ActionResult<T>` discriminated result.
- [x] **Task 2 — validation + Server Action (AC: 1, 2)**
  - [x] `lib/validation/profile.ts`: pseudonym `^[A-Za-z0-9]+$` (1–30); emoji via `Intl.Segmenter` grapheme count === 1 + `\p{Extended_Pictographic}`.
  - [x] `lib/auth.ts#requireSession()` (Better Auth `getSession` with request `headers()`).
  - [x] `actions/profile.ts#createProfile` — auth-required; rejects existing profile + taken pseudonym (app check + DB unique guard); discriminated result.
- [x] **Task 3 — onboarding page + wiring (AC: 1)**
  - [x] `app/(public)/register/identity/page.tsx` client form (with live preview) → `createProfile` → `/home`.
  - [x] `register/page.tsx` now routes post-signup to `/register/identity`.
- [x] **Task 4 — Verify (AC: 1, 2, 3)**
  - [x] 4 `profileSchema` tests — `pnpm test` 9 passed. `pnpm build` (route `/register/identity`) + `pnpm lint` green. DB check: insert OK, duplicate pseudonym → `SQLITE_CONSTRAINT_UNIQUE`.

## Dev Notes

- `slimmers` holds only the public identity (pseudonym, emoji) + flags; `target_weight`/`unit` are added in Story 1.5. One profile per user (`user_id` unique). [Source: architecture.md#Privacy/anonymity data model]
- Single-emoji check: `Intl.Segmenter` grapheme count === 1 plus `/\p{Extended_Pictographic}/u`. [Source: prd.md#FR-2]
- Reuse `requireSession()` for all later authed actions (Story 1.4 adds the route-group guard). [Source: architecture.md#Auth flow]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.3]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- `slimmers` is the public-identity table (pseudonym + emoji + flags only); `target_weight`/`unit` deferred to Story 1.5, weigh-in linkage to Story 2.1.
- Uniqueness enforced twice: app-level pre-check (friendly message) + DB unique constraints on `user_id` and `pseudonym` (race-safe via try/catch).
- `requireSession()` added here and reused by all later authed actions; the `(authed)` route-group redirect guard lands in Story 1.4.
- Established the `ActionResult<T>` shape for every future Server Action.

### File List

**New (relative to `slimming-with-strangers/`):** `src/types/action.ts`, `src/lib/validation/profile.ts`, `src/lib/validation/profile.test.ts`, `src/actions/profile.ts`, `src/app/(public)/register/identity/page.tsx`
**Modified:** `src/db/schema.ts` (slimmers table), `src/lib/auth.ts` (`requireSession()`), `src/app/(public)/register/page.tsx` (route to identity step)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 1.3 created and implementation started. |
