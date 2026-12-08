# Demo 2: Token sync + change classifier

Figma variables -> DTCG diff -> `claude -p` classifies each change and writes the release notes -> tokens written back -> Style Dictionary build -> PR.

The sync is a script. The model only answers what a script can't settle: is a removed + added pair a rename, is the change breaking, what semver does it carry.

## Run it

```bash
pnpm install                                    # from talks/acme-talk (run everything below from there)
pnpm sync:replay -- --figma fixtures/export-after.json   # cached model output, no API calls
pnpm sync -- --figma fixtures/export-after.json          # live claude -p run (claude CLI must be logged in)
pnpm sync                                       # reads figma/export.json (a fresh export from Figma)
```

Outputs land in `out/` (gitignored): `diff.json`, `classification.json`, `CHANGELOG.md`. Only the model's answer is cached (`cache/classification.json`). The diff and changelog are rebuilt from it on every run, so they aren't committed.

| Flag | Effect |
|---|---|
| `--figma <file>` | Figma export to sync from. Default `figma/export.json`. Relative paths try the current directory, then this folder |
| `--replay` | Use `cache/classification.json` instead of calling the model. Fails if the diff changed (`--force` overrides) |
| `--save-cache` | Save this run's classification to `cache/classification.json` |
| `--no-apply` | Stop after writing `out/`. Repo untouched |
| `--no-build` | Skip the Style Dictionary build |
| `--init` | Reset `sync-state.json` (the last-synced baseline) to the repo as it is now |

`pnpm pr -- --dry-run` previews the base, branch, title and PR body. Without `--dry-run` it creates a timestamped `token-sync/...` branch, stages only the files the sync wrote (`out/touched.json`), pushes, and runs `gh pr create` against the branch you ran the sync on (`--base <branch>` to override). That branch must already be on `origin`.

## The demo (about 5 min)

1. In the Figma file, rename `color.danger` to `color.feedback.error`, change `space.3` from 12 to 14, add `color.feedback.info` (`figma/demo-changes.js` does all three through the Figma MCP).
2. Run the `sync-figma-tokens` skill (`.agents/skills/sync-figma-tokens/SKILL.md`) to export the variables to `figma/export.json` via Figma MCP and run the sync (instead of running `figma/export-snippet.js` and `pnpm sync` manually).
3. Show the classification, then the changelog (and optionally confirm the PR preview).
4. Reset: run the `reset-demo-2` skill (`.agents/skills/reset-demo-2/SKILL.md`) to reset Figma and the local repo in parallel (or run `figma/reset-changes.js` in Figma and `pnpm sync:reset` from `talks/acme-talk`).

Starting state must stay as committed: `color.danger`, `space.3` = 12, no `color.feedback.info`.

## How it works

| Step | File | Model? |
|---|---|---|
| Normalize the Figma export to DTCG-shaped tokens | `lib/tokens.mjs` | no |
| Three-way diff (last sync, code, Figma), rename candidates, usage counts | `lib/diff.mjs` | no |
| Classify changes, write changelog and migration notes | `lib/classify.mjs`, `.claude/skills/classify-token-diff/SKILL.md` | yes |
| Write tokens, propagate confirmed renames, bump version, update `CHANGELOG.md` | `lib/apply.mjs` | no |
| Build | `pnpm --filter @acme/ds tokens` | no |

- **Figma owns** `color.*`, `space.*` and `radius.*` (primitive and semantic tiers). Fonts and the component tier stay in code. Any other Figma variable is ignored, and the run says how many.
- **Drift:** a token that changed in code but not in Figma since the last sync is reported in `diff.json` and never overwritten.
- **Renames:** references are only rewritten for renames the classifier confirmed. A rename it doesn't confirm lands as remove + add, and the build fails on the dangling references. That is intended.
- **Any failure rolls back.** If applying throws, an old name survives a confirmed rename (checked in docs, CSS and TypeScript, which Style Dictionary can't see), or the Style Dictionary build fails (for example after an unconfirmed rename), tokens, references, version and changelog are restored and `sync-state.json` is not written.
- **Model run:** `claude -p` has a 180 s timeout (`TOKEN_SYNC_TIMEOUT_MS`). A missing CLI, a timeout or an error response stops with a message pointing at `--replay`.
- **Replay cache:** keyed on the token changes only, so editing docs that mention a token doesn't invalidate it.
- **Input checks:** a malformed export or an unknown flag stops with a plain message listing what is wrong.
- **Versioning:** pre-1.0, `major` bumps the minor version and everything else bumps the patch.
- **Figma access:** the Variables REST API is Enterprise-only, so on Pro the export goes through the Figma MCP (`figma/export-snippet.js`). The export has the same shape either way.

Figma file: `Acme DS Tokens` (key `SIZQY463PNr7mGRL59zsS6`).
Plan: `docs/build-plan.md#demo-2-token-sync--change-classifier`
