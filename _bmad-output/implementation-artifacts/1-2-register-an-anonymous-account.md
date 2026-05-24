# Story 1.2: Register an Anonymous Account

Status: review

## Story

As a visitor,
I want to register with email, password, and terms acceptance,
so that I have a private account.

## Acceptance Criteria

1. Submitting a valid email, a password meeting the enforced minimum length (8), and accepting terms creates an account (Better Auth `user` + `account` rows) with a hashed password and a session, then directs to choose a pseudonym/avatar (Story 1.3).
2. Invalid input — terms not accepted, password too short, malformed email, or an already-registered email — yields a Zod/Better-Auth validated friendly error and creates no user.
3. Email is stored privately; it never appears on any public surface or public API response.

## Tasks / Subtasks

- [x] **Task 1 — Better Auth server + DB schema (AC: 1, 3)**
  - [x] Added `lib/auth.ts` (Better Auth, Drizzle/SQLite adapter with explicit schema map, `emailAndPassword` `minPasswordLength: 8`, secret from `AUTH_SECRET`).
  - [x] Authored the Better Auth Drizzle tables in `db/schema.ts` (`user`, `session`, `account`, `verification`); `drizzle-kit push` applied them.
  - [x] Added route handler `app/api/auth/[...all]/route.ts` (`toNextJsHandler`) and client `lib/authClient.ts`.
- [x] **Task 2 — Registration form + validation (AC: 1, 2)**
  - [x] Added `lib/validation/auth.ts` Zod schema (`z.email`, password ≥ 8, `terms === true`).
  - [x] Added `app/(public)/register/page.tsx` client form: validates with Zod, calls `authClient.signUp.email`, shows friendly errors, routes to `/home` on success (TODO marks the Story 1.3 onboarding handoff).
- [x] **Task 3 — Verify (AC: 1, 2, 3)**
  - [x] Unit tests for the Zod schema (valid + 3 invalid cases) — `pnpm test` 5 passed.
  - [x] `pnpm build` (TS clean, routes incl. `/register`, `/api/auth/[...all]`) and `pnpm lint` green. Runtime: valid signup → 200 + `user`/`account` rows; short password → 400 `PASSWORD_TOO_SHORT`.

## Dev Notes

- Better Auth manages `user/session/account/verification`. These are library-owned tables; the architecture's plural-snake_case convention applies to **app** tables (`slimmers`, `weigh_ins`…). Better Auth's default singular names are kept to avoid fighting the adapter — documented variance. [Source: architecture.md#Authentication & Security; #Naming Patterns]
- Email lives only on the Better-Auth `user` table (private). The public identity (`slimmers`, Story 1.3) holds pseudonym+emoji only; nothing joins email into a public projection. [Source: prd.md#FR-1; architecture.md#Privacy/anonymity data model]
- `minPasswordLength: 8` enforces FR-1's "min length". Terms acceptance is validated client+server via Zod (Better Auth has no native terms field). [Source: prd.md#FR-1]
- `AUTH_SECRET` already in `.env.local` (Story 1.1).

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.2]
- [Source: _bmad-output/planning-artifacts/architecture.md#Authentication & Security]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

- Better Auth warned "Base URL could not be determined" during static build → set `BETTER_AUTH_URL=http://localhost:3000` in `.env.local`/`.env.example`.

### Completion Notes List

- Auth tables authored by hand (CLI loader doesn't resolve the `@/` alias reliably); default Better Auth names kept (`user`/`session`/`account`/`verification`).
- Runtime verified end-to-end: `POST /api/auth/sign-up/email` valid → 200 + session token, 1 `user` + 1 `account` row; short password → 400 `PASSWORD_TOO_SHORT`. Zod tests cover email/terms/length.
- Email is private (auth `user` table only); no public surface joins it. Public identity (pseudonym+emoji) comes in Story 1.3.
- Post-signup currently routes to `/home`; Story 1.3 will insert the pseudonym/avatar onboarding step (TODO marked in `register/page.tsx`).

### File List

**New (relative to `slimming-with-strangers/`):** `src/lib/auth.ts`, `src/lib/authClient.ts`, `src/lib/validation/auth.ts`, `src/lib/validation/auth.test.ts`, `src/app/api/auth/[...all]/route.ts`, `src/app/(public)/register/page.tsx`
**Modified:** `src/db/schema.ts` (auth tables), `.env.local` + `.env.example` (`BETTER_AUTH_URL`)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Code review fix: terms acceptance now enforced **server-side** — registration goes through `actions/auth.ts#registerAccount` (validates `registerSchema` incl. terms) + Better Auth `nextCookies` plugin, instead of the client-only `authClient.signUp.email`. |
| 2026-05-23 | Story 1.2 created and implementation started. |
