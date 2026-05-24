# Story 5.2: PWA Installability

Status: review

## Story

As a Slimmer,
I want to install the app to my device,
so that it behaves like a home-screen app.

## Acceptance Criteria

1. `public/manifest.webmanifest`, a registered `public/sw.js` service worker, and `public/icons/` (incl. apple-touch-icon) make the app installable.
2. The installed app launches to the appropriate start route.
3. No native app build is required (responsive web / PWA only).

## Tasks / Subtasks

- [x] **Task 1 — assets (AC: 1)**
  - [x] Generated `public/icons/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (sharp, resolved via its pnpm store path).
  - [x] `public/manifest.webmanifest` (name, start_url `/`, standalone, theme #2563eb, icons incl. maskable).
  - [x] `public/sw.js` (install/activate + network-first fetch passthrough).
- [x] **Task 2 — wiring (AC: 1, 2)**
  - [x] `components/ServiceWorkerRegister.tsx` (client) registers `/sw.js`.
  - [x] Root `layout.tsx`: real title/description, `metadata.manifest`, `appleWebApp`, icons; `viewport.themeColor`; renders the registrar.
- [x] **Task 3 — Verify** — `pnpm test` 63 passed, `pnpm build`/`pnpm lint` green. Runtime: `/manifest.webmanifest` 200, `/sw.js` 200, `/icons/icon-512.png` 200, manifest + theme-color in HTML.

## Dev Notes

- PWA-installable per the platform requirement; no native apps. Icons generated with the already-installed `sharp`. [Source: prd.md#Platform & Aesthetic; architecture.md#Frontend Architecture (PWA)]
- `start_url: "/"` (public landing). Theme color matches the blue trend line (#2563eb).
- Next 16: `themeColor` belongs in `export const viewport`, `manifest` in `export const metadata`.

### References
- [Source: _bmad-output/planning-artifacts/epics.md#Story 5.2]

## Dev Agent Record

### Agent Model Used

claude-opus-4-7 (Claude Code, BMad dev-story workflow)

### Debug Log References

### Completion Notes List

- Icons generated with sharp (already installed for Next image optimization); resolved by its `.pnpm` store path since it isn't a direct dependency.
- `sw.js` uses a network-first passthrough with offline cache fallback — no aggressive caching, since the app is server-rendered and data should stay fresh.
- `themeColor` placed in `export const viewport` (Next 16 requirement); manifest + appleWebApp in `metadata`.

### File List

**New (relative to `slimming-with-strangers/`):** `public/manifest.webmanifest`, `public/sw.js`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`, `src/components/ServiceWorkerRegister.tsx`
**Modified:** `src/app/layout.tsx` (metadata, viewport, registrar)

## Change Log

| Date | Change |
|------|--------|
| 2026-05-23 | Story 5.2 created and implementation started. |
