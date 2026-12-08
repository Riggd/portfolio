# Talk track

What to say and do on stage, demo by demo. Timings follow `talk-outline.md` (30 min).
Use only measured numbers. Placeholders in `[brackets]` get filled from `demos/*/cache/` before rehearsal.

---

## Demo 1: Where you are (ODSB readiness audit)

**Slot:** 6:00–12:00 (6 min) · **Run from:** cache (replay), live only if time allows

**Point to land:** Before you add AI to your design system, measure how well agents already use it.

### 1. Set up (0:45)

> "Before we automate anything, we need a baseline. Agents are already using our design system. They read our code and our docs, and they guess the rest. So the first question is how well they're doing today."
>
> "I'm using an open-source tool called **open-design-system-bench**—ODSB for short. It's a benchmark harness built specifically to test how well coding agents can discover and use a design system. It works in two modes: a fast **static audit** of what an agent can read on disk—your components, tokens, docs, and agent files—and a **behavioral benchmark** that gives real coding agents realistic UI tasks and grades the code they write."
>
> "Its best uses are **establishing an AI-readiness baseline**, **comparing before-and-after changes** (like adding an `AGENTS.md`, `llms.txt`, or a skill) without guessing whether they actually helped, and **pinpointing whether a failure is a docs gap or a missing component**."

**On screen:** Acme playground, with all eight components.

### 2. Before audit (1:30)

**Run:**

```bash
pnpm readiness:before
```

> "This is Acme as most teams ship it: typed components, tokens, a little documentation, and nothing written for agents."
>
> "The score is **47.9, Invested tier**."

Walk through four lines only:


| Check              | Score | Say                                                                                                   |
| ------------------ | ----- | ----------------------------------------------------------------------------------------------------- |
| Catalog quality    | 90    | "The components themselves are fine. Typed props go a long way."                                      |
| Enablement surface | 20    | "Nothing tells an agent how to use the system: no AGENTS.md, no skill, no llms.txt."                  |
| Docs greppability  | 0     | "There are no docs an agent can search. Everything it knows, it has to guess from the code."          |
| Deprecation        | 20    | "Card is marked deprecated in the code, but there's no changelog, so an agent has no migration path." |


> "Notice what's good and what's missing. The code is readable. What's missing is the context: the why, the when, and the don't."

### 3. Add agent context, re-audit (1:30)

**Show:** the four files in `packages/acme/`: `AGENTS.md`, `llms.txt`, `CHANGELOG.md`, `.claude/skills/acme/SKILL.md`. Nothing else differs between before and after. Don't edit files on stage.

> "Now we add what a new teammate would get on day one: an AGENTS.md, a skill with our usage rules, and a changelog. We don't change a single component."

**Run:** `pnpm readiness:after`

> "Same components. The score goes from **47.9 to 71.9**. Enablement goes from 20 to 70, docs from 0 to 100, deprecation from 20 to 60."
>
> "That crosses into AI-native, but only just. What's left isn't documentation: there's no MCP server, the token files aren't in a format tools can detect, and the prop names differ from what models expect. Those are real engineering work, and now we know where to spend it."

### 4. The run report (2:00)

**Show:** `demos/1-readiness/cache/runs/20261118-062703-context-compare/report.html`

> "The audit only checks what's on disk. This next part checks behavior. ODSB gave an agent a real task: 'users can delete their account; add a step so they don't do it by accident.' The task never names a component; the agent has to choose."
>
> "Here's the same task at three context levels."


|                  | No context | AGENTS.md | Skill |
| ---------------- | ----------: | ---------: | -----: |
| Overall          | 83.8       | 84.0      | 84.0  |
| Token discipline | 60         | 100       | 100   |
| Judgment         | 66         | 46.75     | 46.75 |
| Time             | 49 s       | 20 s      | 21 s  |
| Cost             | $0.21      | $0.06     | $0.08 |


> "The total barely moves, but look underneath. With no context, the agent hardcoded widths and borders. With context, every value is a token, and it finished twice as fast at a third of the cost."
>
> "But judgment went *down*. Acme has no Dialog component, and our AGENTS.md says to use Acme components before building custom UI. So the guided agent built an inline confirmation instead of a modal. That's not a docs problem: it's a missing component. The benchmark just told us what to build next."

**Then:** re-run the audit with the run attached.

```bash
pnpm --filter demo-1-readiness run odsb audit --system acme --config systems.config.json --run cache/runs/20261118-062703-context-compare
```

> "With behavior included, Acme scores **82.8: AI-native**. Docs got us over the line; real agent runs show where we actually stand."

### 5. Takeaway (0:30)

> "For PMs: treat this score like test coverage. Record a baseline, track it every quarter, and never ship AI features on top of a system you haven't measured."
>
> "That measures the agents. In the last demo we'll measure the graders."

### Backup

- If anything fails: play the recording in `demos/1-readiness/cache/`.
- If running long: skip step 4 and say "the run report is in the repo."

---

## Demo 2: Token sync + change classifier

**Slot:** 12:00–17:00 (5 min) · **Run from:** live via `sync-figma-tokens` skill, or `pnpm sync:replay` from cache

**Point to land:** Keep the sync deterministic in a script; use AI only at the judgment calls a script can't settle (rename vs. delete+add, breaking change, semver, and release notes).

### 1. Make the Figma changes (1:00)

**In Figma (`Acme DS Tokens`):**

- Rename `color.danger` → `color.feedback.error`
- Change `space.3` from `12` → `14`
- Add `color.feedback.info`
- *(Or run `demos/2-token-sync/figma/demo-changes.js` via Figma MCP / `agy`, which updates both the variables and the canvas documentation.)*

> "A designer makes three routine token changes in Figma: a rename, a spacing tweak, and a new semantic color."

### 2. Export and sync with the skill (2:00)

**Run:** Invoke the `sync-figma-tokens` skill (`.agents/skills/sync-figma-tokens/SKILL.md`) instead of running `figma/export-snippet.js` and `pnpm sync` manually.

> "Rather than running the export script by hand, we use our `sync-figma-tokens` skill. It pulls the variables from Figma via MCP into `figma/export.json`, runs the deterministic diff, and hands only the ambiguous questions to Claude Code (`claude -p` with the `classify-token-diff` skill)."

*(Offline fallback: `pnpm sync:replay -- --figma fixtures/export-after.json`.)*

### 3. Show the classification and changelog (1:30)

**Show:** the `sync-figma-tokens` skill's preview summary — `demos/2-token-sync/out/classification.json` and `demos/2-token-sync/out/CHANGELOG.md` (plus the `pr -- --dry-run` output).

> "The script already computed the diff. The model settles whether `color.danger` → `color.feedback.error` is a rename or a remove-plus-add, flags breaking changes and semver, and writes the changelog and migration notes."

### 4. Takeaway (0:30)

> "For PMs: this saves release-management time, not design time."

### Backup / Reset

- If live Figma or `claude -p` fails: run `pnpm sync:replay -- --figma fixtures/export-after.json` (or play the recording).
- Reset after demo: invoke the `reset-demo-2` skill (`.agents/skills/reset-demo-2/SKILL.md`) to reset Figma (`demos/2-token-sync/figma/reset-changes.js` via `use_figma`) and the local repo (`pnpm sync:reset`) in parallel.

---

## Demo 3: Adherence bench (finale)

**Slot:** 17:00–25:00 (8 min) · **Run from:** `pnpm bench:replay` (cache) + `demos/3-adherence/cache/scoreboard.html`

**Point to land:** A linter catches syntax errors; only models catch misuse of meaning. And a decision model matches an LLM judge's accuracy at a fraction of the latency and cost—with calibrated confidence scores you can route on.

### 1. Set up the benchmark (1:30)

**Show:** `packages/acme/acme.rules.json` and `demos/3-adherence/corpus/ERRORS.md` (or open everything with `pnpm demo 3`).

> "Demo 1 measured the agents. Now we measure the graders."
>
> "How do you actually know if AI-generated UI follows your design system? We took 30 realistic React screens written against Acme DS. Twenty of them have **one seeded error** across seven categories—from hardcoded hex values and off-scale spacing all the way to semantic token misuse, wrong button variants, and wrong components. The other ten are clean, so we can catch false positives."
>
> "Every checker—the linter, the LLM judge, and the decision model—is built from the exact same single source of truth: `acme.rules.json`."

### 2. Run the replay & open the scoreboard (1:00)

**Run:**

```bash
pnpm bench:replay
```

**Show:** `demos/3-adherence/cache/scoreboard.html`

> "We ran all three checkers over the same 30 files: an ESLint linter, Claude Sonnet as an LLM judge across 3 runs, and Gemini Decision 1—a dedicated decision model—across 2 runs."

### 3. Walk the scoreboard: syntax vs. meaning (2:30)


| Checker                 | Syntax categories     | Semantic categories | Overall recall | Subtle recall | False positives | p50 / file | Cost / run |
| ----------------------- | --------------------- | ------------------- | --------------: | -------------: | ---------------: | ----------: | ----------: |
| **ESLint linter**       | 100% *(50% contrast)* | 0%                  | 50%            | 42%           | 0%              | 2.4 ms     | $0         |
| **Claude Sonnet judge** | 100%                  | 89%                 | 95%            | 92%           | 0%              | 1.7 s      | $0.15      |
| **Gemini Decision 1**   | 100%                  | 89%                 | 95%            | 92%           | 0%              | 255 ms     | \~$0.005\* |


*\*Estimated from 47,748 measured input tokens/run at published paid-tier rates (0 output tokens); cost is not directly returned by the preview API.*

> "Start with the linter. On syntax—hardcoded colors, off-scale spacing, deprecated `Card` imports—it's **100%**, zero false positives, 2.4 milliseconds, and free. Never replace that with AI."
>
> "Now look at the bottom half of the table: semantic misuse, wrong variant, wrong component. The linter scores **zero**. An AST can't tell that using `variant="primary"` on 'Remove member' inside a confirm dialog is wrong, or that a `Badge` shouldn't be used for removable filter chips."
>
> "Both Claude Sonnet and Gemini Decision 1 jump to **95% overall recall** and **92% on the subtle cases**, with **zero false positives** on the 10 clean files. Both missed only one subtle semantic-misuse file (`08-draft-editor.tsx`)."

### 4. Decision model vs. LLM judge (2:00)

**Show:** the latency, cost, and confidence calibration section in `demos/3-adherence/cache/scoreboard.html` (and optionally `demos/3-adherence/lib/gemini.mjs`).

> "So if Sonnet and Gemini Decision 1 get the exact same 95% recall, why care about a decision model?"
>
> "Two reasons. First, **speed and economics**: Decision 1 runs in **255 milliseconds** per file versus **1.7 seconds** for Sonnet—about **6.6× faster**—and outputs typed yes/no verdicts instead of generating prose."
>
> "Second, **calibrated confidence**. Look at the accuracy buckets on Decision 1:"


| Confidence bucket | Accuracy | Sample size |
| ----------------- | --------: | -----------: |
| `0.8–0.9`         | 100%     | 104 / 104   |
| `0.9–1.0`         | 98.5%    | 256 / 260   |
| `0.7–0.8`         | 93.3%    | 28 / 30     |
| `0.6–0.7`         | 80.0%    | 16 / 20     |
| `0.5–0.6`         | 33.3%    | 2 / 6       |


> "When Decision 1 is 80%+ confident, it's **99–100% accurate**. When confidence drops to 0.5–0.6, accuracy drops to **33%**. That gives you a real threshold: auto-pass or auto-block high-confidence calls, and route only the low-confidence edge cases to a human reviewer."

### 5. Takeaway (1:00)

> "Layer your governance the same way we split the lifecycle:"
>
> 1. **Linters** for free, instant syntax enforcement.
> 2. **Decision models** for fast, calibrated semantic gating.
> 3. **Humans** on the low-confidence calls.
>
> "And pin your model versions—thresholds drift silently when the model behind an alias changes."

### Backup

- If live `pnpm bench` isn't needed or API is slow: `pnpm bench:replay` scores straight from `demos/3-adherence/cache/` with zero network calls.
- If running short on time: skip opening `lib/gemini.mjs` and spend all of step 4 on the scoreboard's latency + confidence calibration chart.