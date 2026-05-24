# Story 5.1: Converse with Dr Cynthia (Scripted Coach)

Status: review

## Story

As a signed-in Slimmer,
I want to hold a scripted conversation with Dr Cynthia,
so that I get gentle, supportive guidance.

## Acceptance Criteria

1. Opening `/dr-cynthia` starts the dialogue: Dr Cynthia prompts "What would you like to talk about?" and offers available topics from `content/drCynthia/` data.
2. Choosing a topic then a response option advances through pre-authored nodes.
3. No external LLM call is made; no free-text generation is required.
4. Content can start minimal and grow.

## Tasks / Subtasks

- [x] **Task 1 — dialogue data (AC: 1, 2, 3, 4)**
  - [x] `content/drCynthia/dialogue.ts`: 11-node graph (topics: bad day / plateau / motivation / check-in, looping + ending), `ROOT_NODE_ID`, avatar.
  - [x] `content/drCynthia/dialogue.test.ts`: root exists; no dangling `next` links; node id == key.
- [x] **Task 2 — UI (AC: 1, 2, 3)**
  - [x] `components/DrCynthiaDialogue.tsx` (client): transcript + option buttons, advance by node lookup only, "Start over" at branch ends.
  - [x] `app/(authed)/dr-cynthia/page.tsx` ("Doctor Cynthia's Office").
- [x] **Task 3 — Verify** — `pnpm test` 63 passed, `pnpm build`/`pnpm lint` green. Runtime: signed in → 200 + opening prompt; signed out → 307 to /login.

## Dev Notes

- Dialogue authored as static data (topics → nodes → options); advanced purely by selecting offered options. No generative AI. [Source: prd.md#FR-15; architecture.md#Dr Cynthia (Scripted Coach)]
- Judgment-free, encouraging tone (product aesthetic). [Source: prd.md#Platform & Aesthetic]
- Under the `(authed)` guard.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 5.1]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Dialogue is pure static data; advancing is just a node lookup — no network, no LLM. Integrity test guards against dangling links so content can grow safely.
- Tone is judgment-free/encouraging (e.g., "one day up is just noise… the blue trend line is the truth"), matching the product aesthetic and even nudging toward the community/comments feature.

### File List

**New (relative to `slimming-with-strangers/`):** `src/content/drCynthia/dialogue.ts`, `src/content/drCynthia/dialogue.test.ts`, `src/components/DrCynthiaDialogue.tsx`, `src/app/(authed)/dr-cynthia/page.tsx`

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 5.1 created and implementation started. |
