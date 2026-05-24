# Story 4.3: View Conversations Inbox & Thread History

Status: review

## Story

As a signed-in Slimmer,
I want to see my conversations and each thread's history,
so that I can keep up with my private support exchanges.

## Acceptance Criteria

1. `/conversations` lists my conversations (mailbox).
2. `/conversations/[id]` (for a conversation I participate in) shows its full message history; I can reply.
3. A conversation I do not participate in is denied.

## Tasks / Subtasks

- [x] **Task 1 — read queries (AC: 1, 2, 3)**
  - [x] `lib/conversationQueries.ts`: `getSlimmerIdForUser`, `getConversationsForSlimmer` (latest-first), `getConversationThread` (null if viewer not a participant).
- [x] **Task 2 — pages + view (AC: 1, 2, 3)**
  - [x] `app/(authed)/conversations/page.tsx` (inbox) and `[id]/page.tsx` (thread; `notFound()` for non-participants).
  - [x] `components/ConversationView.tsx` (client): messages (sender pseudonym+emoji, mine styled), reply via `sendMessage`, 10s `router.refresh` polling.
- [x] **Task 3 — Verify** — `pnpm test` 60 passed, `pnpm build`/`pnpm lint` green. Runtime (signed in as mara): inbox shows only her partner; own thread → 200; non-participant thread → 404.

## Dev Notes

- Both pages are under the `(authed)` guard. Participant scoping is enforced in `getConversationThread` (returns null → `notFound()`), not just the UI. [Source: architecture.md#Authorization model (owner-scoped); prd.md#FR-14]
- Messages render sender pseudonym+emoji only (join selects public fields). No realtime; light polling refreshes the thread. [Source: architecture.md#API & Communication Patterns]
- Reply reuses `sendMessage` from Story 4.2 with the other participant's id.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 4.3]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Participant scoping is enforced in `getConversationThread` (returns null → `notFound()`), not just hidden in the UI — runtime-verified with a non-participant 404.
- Messages render sender pseudonym+emoji via a join (public fields only). Reply reuses `sendMessage` (Story 4.2).
- Light 10s polling stands in for realtime, per the architecture's "no websockets at this scale" decision.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/conversationQueries.ts`, `src/components/ConversationView.tsx`, `src/app/(authed)/conversations/page.tsx`, `src/app/(authed)/conversations/[id]/page.tsx`

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 4.3 created and implementation started. |
