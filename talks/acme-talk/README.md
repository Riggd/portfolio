# acme-talk

A mock design system (**Acme DS**) and three demos for a 30-minute talk on where AI fits in the design system lifecycle (Dec 8, 2026).

1. **Readiness audit:** how well agents already use the system ([open-design-system-bench](https://github.com/christophhdesign/open-design-system-bench))
2. **Token sync:** a scripted sync, with Claude Code classifying changes and writing the changelog
3. **Adherence bench:** linter vs. Claude Sonnet judge vs. Gemini Decision 1, scored against seeded errors

Start with `CLAUDE.md`, then `docs/kickoff-prompt.md`.

## What's here

| Path | Contents |
|------|----------|
| `CLAUDE.md` | Project context, locked decisions, conventions |
| `docs/build-plan.md` | Full build plan |
| `docs/talk-outline.md` | Talk run-of-show |
| `docs/kickoff-prompt.md` | First prompt for Claude Code (the day-1 spike) |
| `packages/acme/tokens/` | DTCG tokens in three tiers: primitive, semantic, component |
| `packages/acme/acme.rules.json` | Usage rules + the 7 error categories |
| `packages/acme-docs/` | Acme DS docs site (`@acme/docs`): foundations, components, rules, changelog. Built copy served by the portfolio at `/talks/acme-talk/playground/` |
| `demos/3-adherence/corpus/ERRORS.md` | Spec for the seeded corpus and the answer key |
| `docs/talk-track.md` | Talk track |
| `demos/1-readiness/` | Demo 1: ODSB audit of Acme before/after agent context (built) |
| `demos/2-token-sync/` | Demo 2: Figma token sync + change classifier (built; fixtures, cached run, `figma/` snippets) |
| `demos/3-adherence/` | Demo 3: adherence bench (built; 30-file seeded corpus, linter, Sonnet judge, Decision 1 script, cached runs, scoreboard) |
| `patches/` | Patch applied to `open-design-system-bench` via pnpm |

## Setup

Requires Node >= 20 and pnpm 10.

```bash
pnpm install
cp .env.example .env   # Demo 3 only: GEMINI_API_KEY, GEMINI_DECISION_MODEL
```

The Sonnet judge in Demo 3 runs through `claude -p`, so the `claude` CLI must be logged in. No key needed.

## Scripts

Run from this directory.

| Command | What it does |
|---------|--------------|
| `pnpm tokens` | Build Acme tokens with Style Dictionary |
| `pnpm readiness` | Build tokens, extract, audit before and after |
| `pnpm readiness:before` | Audit the before state only |
| `pnpm readiness:after` | Audit the after state only |
| `pnpm sync` | Demo 2: sync tokens from `demos/2-token-sync/figma/export.json` (live `claude -p`). Pass `-- --figma <file>` for another export |
| `pnpm sync:replay` | Demo 2: same, with the cached classification (no model call) |
| `pnpm sync:init` | Demo 2: reset `sync-state.json` to the repo as it is now |
| `pnpm --filter demo-2-token-sync run pr` | Demo 2: open a PR from the last sync (`-- --dry-run` to preview) |
| `pnpm bench` | Demo 3: linter + Sonnet judge (3 runs) + Decision 1 (2 runs), writes `demos/3-adherence/cache/results.json` and `scoreboard.html` |
| `pnpm bench:replay` | Demo 3 from the cache (no model calls) |

Cached Demo 1 results: `demos/1-readiness/cache/` (before 47.9, after 71.9, after + run 82.8).

## Acme DS package

`packages/acme` (`@acme/ds`) is a React 18 component library (Button, Alert, Input, Surface, Card (deprecated), Chip, Badge, Stack) with DTCG tokens. From that directory: `pnpm dev` (playground), `pnpm build`, `pnpm typecheck`. Agent context files: `AGENTS.md`, `llms.txt`, `CHANGELOG.md`, `.claude/skills/acme`.

## Docs site

`packages/acme-docs` (`@acme/docs`) is the Acme DS documentation site (Vite + React, hash routing, static build). It renders tokens, rules and the changelog straight from `packages/acme`, and component pages from `src/component-docs/`. It is a separate package so Demo 1 audits of `packages/acme` are unaffected.

```bash
pnpm --filter @acme/docs dev     # local dev server
pnpm --filter @acme/docs build   # typecheck + build to packages/acme-docs/dist
```

The portfolio serves a committed copy of `dist/` from `src/talks/acme-talk/playground/` (repo root); rebuild and copy it after changes.
