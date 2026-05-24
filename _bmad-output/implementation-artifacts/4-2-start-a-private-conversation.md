# Story 4.2: Start a Private Conversation

Status: review

## Story

As a signed-in Slimmer,
I want to start a private 1:1 conversation with another Slimmer,
so that I can offer closer support privately.

## Acceptance Criteria

1. Starting a conversation and sending a message via `sendMessage` creates a `conversations` row (two participants) and a `messages` row.
2. The conversation is private to its two participants only.
3. Messages display author pseudonym + avatar only.

## Tasks / Subtasks

- [x] **Task 1 — schema + helpers (AC: 1, 2)**
  - [x] `conversations` (+ unique pair index) and `messages` tables; `pnpm db:push` applied.
  - [x] `lib/conversation.ts#orderPair` + test; `lib/validation/message.ts` (1–2000) + test.
- [x] **Task 2 — action (AC: 1, 2, 3)**
  - [x] `actions/messages.ts#sendMessage` — auth-required; resolves author; find-or-create normalized conversation; inserts message; returns `{ conversationId }`; rejects self-message + unknown recipient.
- [x] **Task 3 — start entry point (AC: 1)**
  - [x] `components/StartConversation.tsx` (client) on the profile, shown only when signed in and not your own profile → `sendMessage` → navigate to `/conversations/[id]`.
- [x] **Task 4 — Verify** — `pnpm test` 60 passed, `pnpm build`/`pnpm lint` green. DB check: both directions resolve to one conversation, 2 messages, duplicate pair → `SQLITE_CONSTRAINT_UNIQUE`.

## Dev Notes

- Conversation participants normalized via `orderPair` + a unique index so A↔B and B↔A map to one row. [Source: architecture.md#Data Architecture]
- Participant scoping enforced in queries (Story 4.3 reads). Messages render sender pseudonym+emoji only. [Source: prd.md#FR-14; architecture.md#Authorization model (owner-scoped)]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 4.2]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- `orderPair` + the unique `(participant_a_id, participant_b_id)` index make conversations directionless and deduped.
- `sendMessage` rejects self-messaging and unknown recipients; profile only shows the entry point to a signed-in viewer who isn't the profile owner.
- Thread/inbox views (read side + participant scoping) are Story 4.3.

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/conversation.ts`, `src/lib/conversation.test.ts`, `src/lib/validation/message.ts`, `src/lib/validation/message.test.ts`, `src/actions/messages.ts`, `src/components/StartConversation.tsx`
**Modified:** `src/db/schema.ts` (`conversations`, `messages`), `src/app/(public)/slimmers/[id]/page.tsx` (start entry point + viewer check)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Code review fix: `sendMessage` find-or-create now wraps the insert in try/catch + re-select, so a concurrent first-contact race returns a friendly result instead of throwing the unique-index error. |
| 2026-05-23 | Story 4.2 created and implementation started. |
