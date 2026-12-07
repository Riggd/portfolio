---
name: sync-figma-tokens
description: Export design tokens from Figma via MCP, run the Demo 2 sync and classifier pipeline, preview the changes, and open a PR for review. Use after editing variables in Figma.
---

# Sync Figma tokens to PR

Orchestrate the Demo 2 token sync end-to-end from `talks/acme-talk`. Keep `scripts/sync.mjs` and `scripts/open-pr.mjs` as the execution engine—do not hand-edit token files, references, or `CHANGELOG.md`.

## 1. Export variables from Figma

1. Read `demos/2-token-sync/figma/export-snippet.js`.
2. Execute it against the **Acme DS Tokens** file (`fileKey`: `SIZQY463PNr7mGRL59zsS6`) via the official Figma MCP:
   - Call `use_figma` with `fileKey: "SIZQY463PNr7mGRL59zsS6"` and the snippet code.
   - If `use_figma` is not available, stop and ask the user to connect/enable the official Figma MCP rather than using another Figma MCP.
3. Check the returned JSON:
   - Confirm `variables` is non-empty and `fileName` is `"Acme DS Tokens"`.
   - Surface any `warnings` (e.g., multi-mode collection or external alias) to the user.
4. Write the returned JSON to `demos/2-token-sync/figma/export.json`.

## 2. Run the sync pipeline

1. Tell the user the token classifier is analyzing the diff (typically 15–60 seconds).
2. Run `pnpm sync` *(only use `pnpm sync:replay` if the user explicitly asks for an offline/cached replay)*.
3. Handle outcomes:
   - **No-op (`"Figma and code are in sync. Nothing to do."`):** Stop cleanly and tell the user no PR is needed.
   - **Pre-flight or rollback error:** Do **not** proceed to PR. Read `demos/2-token-sync/out/diff.json` (if present) and explain the cause—for example, dirty sync-target files or an unconfirmed `rename` breaking Style Dictionary.

## 3. Preview and confirm before opening PR

Always pause and show the user a concise summary before pushing or creating a PR:

1. **Diff & ignored variables:** `+added`, `-removed`, `~changed`, `drift` count (warn if `drift > 0` that code-only changes were preserved), and any ignored non-owned variables.
2. **Classification (`demos/2-token-sync/out/classification.json`):** List each change (`change_type`, tokens, `is_breaking`, `semver`, `rationale`) and the overall version bump.
3. **Changelog (`demos/2-token-sync/out/CHANGELOG.md`):** Show the generated release notes.
4. **PR dry run:** Run `pnpm --filter demo-2-token-sync run pr -- --dry-run` and show the target base branch, head branch, title, and staged files.
5. Ask: **"Open this PR?"** Wait for explicit confirmation before proceeding.

## 4. Open the PR

1. Run `pnpm --filter demo-2-token-sync run pr` *(pass `-- --base <branch>` only if overriding the default base branch)*.
2. `open-pr.mjs` checks `gh` auth and the remote base, creates `token-sync/v<version>-<stamp>`, commits only `out/touched.json`, pushes, opens the PR, and switches back to the original branch.
3. Share the PR URL.
