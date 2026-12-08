# Where AI Fits in the Design System Lifecycle

**Takeaway one-pager · Dec 8, 2026**

> **Core thesis:** Generation is cheap. Judging whether output actually follows your design system is the hard part. Use **scripts** for deterministic work, **LLMs and agents** for generation, and **decision models** for bounded judgment calls.

---

## The Mental Model: Split the Work Three Ways

Your design system has a new user: **coding agents**. They ship faster than a junior designer and read your docs worse. Across the design system lifecycle (**Define → Build → Distribute → Adopt → Govern**), don't throw an LLM at every step—match the tool to the type of work:

| Type of work | Best tool | Examples |
|---|---|---|
| **Deterministic** | Scripts & linters | Token builds, diffs, hardcoded hex checks, deprecated imports |
| **Generative** | LLMs & agents | Scaffolding UI, drafting changelogs, writing migration guides |
| **Judgment** | Decision models | Semantic misuse, wrong variant/component, rename vs. delete+add |

**Rule of thumb:** *Deterministic where you can, AI at the judgment points, and a human on low-confidence calls.*

---

## The Three Phases We Applied AI

### 1. Measure Readiness *(Adopt)*
**Principle:** Before you add AI to your design system, measure how well agents already use it.

- **About ODSB:** [`open-design-system-bench`](https://github.com/christophhdesign/open-design-system-bench) (ODSB) is an open-source benchmark harness that tests how well coding agents discover and use a design system—combining a fast **static audit** of files on disk with **behavioral runs** that grade real agent-written UI. Best used to baseline AI readiness, validate before/after context changes, and separate docs gaps from missing components.
- **What we did:** Audited our mock system (**Acme DS**) with ODSB, then added agent-facing context (`AGENTS.md`, `llms.txt`, `CHANGELOG.md`, and a usage skill) without changing a single component.
- **What we measured:**
  - Static readiness jumped from **47.9 (Invested)** to **71.9 (AI-native)**—and **82.8** with behavioral runs included.
  - On a real coding task, token discipline went from **60% → 100%**, runtime dropped **49 s → 20 s**, and cost fell **$0.21 → $0.06**.
  - Behavioral testing also revealed a *missing component* (`Dialog`) rather than a docs gap.
- **PM takeaway:** Treat AI readiness like test coverage—record a baseline and track it quarterly.

### 2. Automate Release Judgment *(Build → Distribute)*
**Principle:** Keep the pipeline deterministic; put AI only at the ambiguous judgment points a script can't settle.

- **What we did:** Exported Figma variable changes via MCP, normalized them to DTCG, and computed the diff with a deterministic script. Handed *only* the diff to an agent (`claude -p` with a token-classification skill) to decide whether a change was a rename vs. delete+add, flag breaking changes, pick the semver bump, and draft the changelog and migration notes.
- **Why it works:** Style Dictionary and Git handle the repeatable mechanics; AI handles the messy human-language interpretation and release communication.
- **PM takeaway:** This saves **release-management time**, not design time.

### 3. Verify Adherence at Scale *(Govern)*
**Principle:** Rules catch syntax; only models catch misuse of meaning.

- **What we did:** Evaluated 30 screens (20 with one seeded error across 7 categories, 10 clean) using three checkers built from the same single source of truth (`acme.rules.json`):

| Checker | Syntax recall | Semantic recall | Overall recall | False positives | p50 latency / file | Cost / run |
|---|---:|---:|---:|---:|---:|---:|
| **ESLint linter** *(deterministic)* | 100% | 0% | 50% | 0% | 2.4 ms | $0 |
| **Claude Sonnet judge** *(LLM agent)* | 100% | 89% | 95% | 0% | 1.7 s | $0.15 |
| **Gemini Decision 1** *(decision model)* | 100% | 89% | 95% | 0% | 255 ms | ~$0.005* |

*\*Estimated from 47,748 measured input tokens/run at published paid-tier rates (0 output tokens).*

- **Why decision models matter here:** Same **95% recall** (and **92%** on subtle cases) as an LLM judge, at **~6.7× lower latency** and a fraction of the cost—plus **calibrated confidence scores**. Answers with **0.8–1.0 confidence** were **99–100% accurate**, while **0.5–0.6** dropped to **33%**, giving you a clean threshold for routing edge cases to a human reviewer.
- **Takeaway:** Layer your checks—linters for free syntax enforcement, decision models for fast semantic gating, and humans for low-confidence calls.

---

## What to Try Monday

1. **Baseline your system:** Run an AI-readiness audit and record where you stand today.
2. **List your closed-set rules:** Every yes/no or bounded design-system rule ("Is this variant right for a destructive action?") is a candidate automated check.
3. **Seed 20 known errors:** Build a tiny ground-truth test set for your own system and measure what your current tooling actually catches.
4. **Pin your model versions:** Evaluation thresholds drift silently when the model behind an alias changes.
