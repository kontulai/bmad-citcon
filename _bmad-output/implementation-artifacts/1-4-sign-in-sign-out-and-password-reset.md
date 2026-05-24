# Story 1.4: Sign In, Sign Out & Password Reset

Status: review

## Story

As a returning Slimmer,
I want to sign in, sign out, and reset a forgotten password,
so that I can securely access my account.

## Acceptance Criteria

1. Valid credentials create a session and admit me to `(authed)` routes; sign-out ends the session and authed routes are no longer accessible.
2. Requesting a reset by email delivers a reset link (dev/console mailer) that lets me set a new password.
3. Any authed-only route/action without a valid session redirects to `/login` (or 401 for actions).

## Tasks / Subtasks

- [x] **Task 1 — Auth guard (AC: 1, 3)**
  - [x] `app/(authed)/layout.tsx`: server `requireSession()` → `redirect("/login")` when absent; renders a sign-out control. (`/home` is now a dynamic route as a result.)
  - [x] `components/SignOutButton.tsx` (client) → `authClient.signOut` → `/login`.
- [x] **Task 2 — Sign in (AC: 1)**
  - [x] `lib/validation/auth.ts`: added `loginSchema`, `resetRequestSchema`, `resetConfirmSchema` (+ tests).
  - [x] `app/(public)/login/page.tsx` → `authClient.signIn.email`, with links to register / reset.
- [x] **Task 3 — Password reset (AC: 2)**
  - [x] `lib/auth.ts`: added `emailAndPassword.sendResetPassword` (dev/console mailer logging the URL).
  - [x] `app/(public)/reset-password/page.tsx` (request) → `authClient.requestPasswordReset({ email, redirectTo: "/reset-password/confirm" })` (method renamed from `forgetPassword` in Better Auth 1.6).
  - [x] `app/(public)/reset-password/confirm/page.tsx` reads `token` (in a `Suspense` boundary) → `authClient.resetPassword`.
- [x] **Task 4 — Verify (AC: 1, 2, 3)**
  - [x] 6 new schema tests — `pnpm test` 14 passed. `pnpm build`/`pnpm lint` green. Runtime: `/home` no-session → 307 `/login`; sign-in → 200 + cookie; `/home` with cookie → 200; reset request → 200 with the link logged to console.

## Dev Notes

- `requireSession()` already exists (Story 1.3). The guard centralizes protection for every `(authed)` route. [Source: architecture.md#Auth flow; #Structure Patterns route groups]
- Production email transport is deferred; a console mailer is sufficient for the local build. [Source: architecture.md#Gap Analysis — password-reset email transport]
- Sign-in/out/reset are Better Auth client calls; no custom endpoints. [Source: architecture.md#API & Communication Patterns]

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.4]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- The `(authed)/layout.tsx` server guard is the single protection point for all authenticated routes; later authed pages (settings, conversations, dr-cynthia) inherit it for free.
- Better Auth 1.6 client method is `requestPasswordReset` (not `forgetPassword`); server option remains `emailAndPassword.sendResetPassword`.
- Reset link format: `/api/auth/reset-password/<token>?callbackURL=/reset-password/confirm` → redirects the user to the confirm page with `?token=` for `resetPassword`.
- `useSearchParams` on the confirm page is wrapped in `Suspense` to satisfy Next 16 prerender rules.

### File List

**New (relative to `slimming-with-strangers/`):** `src/components/SignOutButton.tsx`, `src/app/(authed)/layout.tsx`, `src/app/(public)/login/page.tsx`, `src/app/(public)/reset-password/page.tsx`, `src/app/(public)/reset-password/confirm/page.tsx`
**Modified:** `src/lib/auth.ts` (`sendResetPassword`), `src/lib/validation/auth.ts` (+ login/reset schemas), `src/lib/validation/auth.test.ts`

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 1.4 created and implementation started. |
