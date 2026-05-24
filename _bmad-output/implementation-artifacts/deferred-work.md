# Deferred Work

## Deferred from: code review (2026-05-23)

- **No rate limiting on comments/messages** — A signed-in Slimmer can post unlimited comments/messages with no throttling (`actions/comments.ts`, `actions/messages.ts`). Deferred: the architecture explicitly defers rate limiting / abuse prevention as out of scope for the personal/test build (architecture.md → Gap Analysis, "Nice-to-Have Gaps"). Revisit if the build is ever exposed publicly.
