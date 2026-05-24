# Trend Tracker Demo

> ## ⚠️ What this is — please read first
>
> **This repository exists for one purpose only: to test and evaluate the
> [BMAD](https://github.com/bmad-code-org/BMAD-METHOD) AI agent framework during the
> [CITCON](https://citconf.com/) conference.** It is a throwaway learning exercise — not a
> product, not a service, and not something intended for real-world use.
>
> The app is an **unofficial, non-commercial reimplementation** built to study how far an
> agentic workflow could get at reproducing the mechanics of an existing product.
>
> **All credit for the original product, its concept, design, copy, and the "Dr Cynthia"
> coaching character goes to the original [Slimming with Strangers](https://www.slimmingwithstrangers.com)
> by Diamond Sky Software.** This project is **not affiliated with, endorsed by, or connected to**
> them in any way. No code, assets, or databases were copied from the original; this is an
> independent reimplementation written from observed behaviour.
>
> If you are the original author and would like this repository changed or taken down,
> please open an issue.

## Why this repo exists

The whole point was the **process, not the product**: exercising the BMAD method end to end
(product brief → PRD → architecture → epics & stories → implementation → retrospective) with
AI agents, and seeing what artifacts and working software fell out. Those artifacts live in
[`_bmad-output/`](./_bmad-output/), and the BMAD skills used are under [`.claude/`](./.claude/).

The original "Slimming with Strangers" was chosen purely as a familiar, well-scoped target to
reimplement. The choice is incidental — any small app would have served the same purpose.

## What's here

| Path | Contents |
|------|----------|
| [`trend-tracker-demo/`](./trend-tracker-demo/) | The reimplemented Next.js app (the build output of the BMAD run) |
| [`_bmad-output/`](./_bmad-output/) | BMAD planning & implementation artifacts (briefs, PRD, architecture, epics, stories, retro) |
| [`_bmad/`](./_bmad/) | The installed BMAD framework configuration |
| [`.claude/`](./.claude/) | Claude Code skills used to drive the BMAD workflow |

## Running the app

See [`trend-tracker-demo/README.md`](./trend-tracker-demo/README.md). In short: copy
`.env.example` to `.env.local`, set a fresh `AUTH_SECRET`, install deps, and run the dev server.

---

*Built as a conference experiment. Treat it as such.*
