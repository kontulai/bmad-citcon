# Story 4.1: Comment on an Activity

Status: review

## Story

As a signed-in Slimmer,
I want to comment on a Slimmer's activity,
so that I can encourage them.

## Acceptance Criteria

1. A signed-in Slimmer submitting a comment via `postComment` creates a `comments` row; the comment appears under the activity showing the author's pseudonym + avatar.
2. An unauthenticated attempt to comment is rejected.
3. A Slimmer may comment on their own activity.

## Tasks / Subtasks

- [x] **Task 1 — schema + validation (AC: 1)**
  - [x] `comments` table (`id`, `activity_id` FK, `slimmer_id` author FK, `body`, `created_at`); `pnpm db:push` applied.
  - [x] `lib/validation/comment.ts` (`body` trimmed 1–500) + 3 tests.
- [x] **Task 2 — action (AC: 1, 2, 3)**
  - [x] `actions/comments.ts#postComment(activityId, body)` — auth-required; resolves author slimmer; self-comment allowed; revalidates the profile.
- [x] **Task 3 — feed + form (AC: 1, 2)**
  - [x] `getActivityFeed` returns each activity's comments via a join exposing only author pseudonym+emoji.
  - [x] `components/CommentForm.tsx` (client); `ActivityFeed` renders comments + form when `canComment`.
  - [x] Profile page passes `canComment = session !== null`.
- [x] **Task 4 — Verify** — `pnpm test` 56 passed, `pnpm build`/`pnpm lint` green. Runtime: comment renders ("🐻 KindBear You got this!"); form hidden when logged out.

## Dev Notes

- Comments show author pseudonym + emoji only (public fields, explicitly selected — never raw rows). [Source: architecture.md#Enforcement Guidelines; prd.md#FR-13]
- Auth required (`requireSession`); self-comment allowed (PRD assumption confirmed). [Source: prd.md#FR-13]
- Profile is a public page; it checks the session server-side only to decide whether to show the form.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 4.1]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Comment author is serialized as pseudonym+emoji via an explicit join selection (no raw rows / no projection bypass).
- The profile stays a public page; it checks the session only to toggle the comment form. The action independently enforces auth.
- `getActivityFeed` now returns comments per activity (newest activities first, comments oldest-first within).

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/validation/comment.ts`, `src/lib/validation/comment.test.ts`, `src/actions/comments.ts`, `src/components/CommentForm.tsx`
**Modified:** `src/db/schema.ts` (`comments`), `src/lib/directoryQueries.ts` (comments in feed), `src/components/ActivityFeed.tsx` (comments + form), `src/app/(public)/slimmers/[id]/page.tsx` (canComment)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Code review fix: comment form now gated on the viewer having a profile (`!!viewerSlimmer`), not just a session — avoids showing a box that always errors server-side. |
| 2026-05-23 | Story 4.1 created and implementation started. |
