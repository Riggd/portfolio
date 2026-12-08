---
name: reset-demo-2
description: Reset Demo 2 (Acme DS Tokens in Figma and the local repo) back to its starting state in parallel. Use after running Demo 2.
---

# Reset Demo 2

Reset both the **Acme DS Tokens** Figma file and the local `talks/acme-talk` repo back to the Demo 2 starting state (`color.danger`, `space.3 = 12`, no `color.feedback.info`).

Run these two tasks **in parallel** (they have no dependency on each other):

1. **Reset Figma:**
   - Read `demos/2-token-sync/figma/reset-changes.js`.
   - Call `use_figma` with `fileKey: "SIZQY463PNr7mGRL59zsS6"` and the snippet code.
   - Confirm it returns `"ok"`.

2. **Reset local repo:**
   - From `talks/acme-talk`, run:
     ```bash
     pnpm sync:reset
     ```
   - *(If `pnpm` is blocked by a version check, run `git checkout -- packages demos/2-token-sync/sync-state.json && rm -f demos/2-token-sync/figma/export.json && node demos/2-token-sync/scripts/sync.mjs --init` directly.)*
   - Confirm `sync-state.json` is re-initialized and `packages/` has no leftover sync edits.
