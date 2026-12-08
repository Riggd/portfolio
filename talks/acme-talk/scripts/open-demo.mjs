#!/usr/bin/env node
/**
 * Open all files associated with Demo 1, 2, or 3 inside Orca.
 *
 * Usage:
 *   pnpm demo 1                 # Open Demo 1 files in Orca
 *   pnpm demo 2                 # Open Demo 2 files in Orca
 *   pnpm demo 3                 # Open Demo 3 files in Orca
 *   pnpm demo all               # Open files for all demos
 *   pnpm demo --list            # Show which files belong to each demo
 *   pnpm demo 1 --dry-run       # Preview orca commands without opening
 *   pnpm demo 1 --no-browser    # Skip opening HTML reports in Orca browser tabs
 *
 * Also accepts "demo 1", "demo1", or multiple numbers (e.g. "1 3").
 */

import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const TALK_ROOT = resolve(__dirname, "..");

/**
 * Each entry:
 *   - path: path relative to talks/acme-talk
 *   - kind: "file" (orca file open) | "browser" (orca tab create --url file://...)
 *   - fallback?: optional fallback relative path if primary doesn't exist yet
 *   - optional?: if true, skip with a note when missing (e.g. generated during live run)
 *   - note: short description shown in --list and output
 */
const DEMOS = {
  "1": {
    title: "Demo 1: Readiness audit (ODSB)",
    items: [
      { path: "packages/acme/AGENTS.md", kind: "file", note: "Agent instructions (after state)" },
      { path: "packages/acme/llms.txt", kind: "file", note: "LLM index (after state)" },
      { path: "packages/acme/CHANGELOG.md", kind: "file", note: "Changelog with Card deprecation" },
      { path: "packages/acme/.claude/skills/acme/SKILL.md", kind: "file", note: "Acme DS usage skill" },
      { path: "demos/1-readiness/systems.config.json", kind: "file", note: "ODSB before/after system config" },
      {
        path: "demos/1-readiness/cache/runs/20261118-062703-context-compare/report.html",
        kind: "browser",
        note: "ODSB context-compare run report",
      },
    ],
  },
  "2": {
    title: "Demo 2: Token sync + change classifier",
    items: [
      { path: ".agents/skills/sync-figma-tokens/SKILL.md", kind: "file", note: "Stage skill: export + sync" },
      {
        path: "demos/2-token-sync/.claude/skills/classify-token-diff/SKILL.md",
        kind: "file",
        note: "Classifier skill used by claude -p",
      },
      { path: "packages/acme/tokens/semantic.json", kind: "file", note: "Semantic tokens (starting state)" },
      { path: "demos/2-token-sync/lib/diff.mjs", kind: "file", note: "Deterministic 3-way diff" },
      { path: "demos/2-token-sync/lib/classify.mjs", kind: "file", note: "Claude Code classifier wrapper" },
      {
        path: "demos/2-token-sync/out/classification.json",
        fallback: "demos/2-token-sync/cache/classification.json",
        kind: "file",
        note: "Classifier output (live out/ or cached)",
      },
      {
        path: "demos/2-token-sync/out/CHANGELOG.md",
        kind: "file",
        optional: true,
        note: "Generated release notes (created during sync)",
      },
    ],
  },
  "3": {
    title: "Demo 3: Adherence bench",
    items: [
      { path: "packages/acme/acme.rules.json", kind: "file", note: "Single source of truth for 7 categories" },
      { path: "demos/3-adherence/lib/lint.mjs", kind: "file", note: "ESLint deterministic checker" },
      { path: "demos/3-adherence/lib/claude.mjs", kind: "file", note: "Claude Sonnet judge" },
      { path: "demos/3-adherence/lib/gemini.mjs", kind: "file", note: "Gemini Decision 1 checker" },
      { path: "demos/3-adherence/corpus/ERRORS.md", kind: "file", note: "Seeded corpus spec" },
      { path: "demos/3-adherence/corpus/answers.json", kind: "file", note: "Ground-truth answer key" },
      {
        path: "demos/3-adherence/cache/scoreboard.html",
        kind: "browser",
        note: "Adherence bench scoreboard",
      },
    ],
  },
};

function printUsage() {
  console.log(`Usage: pnpm demo <1|2|3|all> [options]

Examples:
  pnpm demo 1               Open Demo 1 files in Orca
  pnpm demo 2               Open Demo 2 files in Orca
  pnpm demo 3               Open Demo 3 files in Orca
  pnpm demo 1 3             Open Demo 1 and Demo 3 files
  pnpm demo all             Open files for all three demos
  pnpm demo --list          List files for every demo
  pnpm demo 2 --dry-run     Preview commands without opening

Options:
  -l, --list                Show files configured for each demo
  --dry-run                 Print orca commands instead of executing them
  --no-browser              Skip opening HTML reports as Orca browser tabs
  -h, --help                Show this help message`);
}

function resolveItemPath(item) {
  const primary = resolve(TALK_ROOT, item.path);
  if (existsSync(primary)) {
    return { absPath: primary, relPath: item.path, usedFallback: false };
  }
  if (item.fallback) {
    const fb = resolve(TALK_ROOT, item.fallback);
    if (existsSync(fb)) {
      return { absPath: fb, relPath: item.fallback, usedFallback: true };
    }
  }
  return null;
}

function listDemos(selected) {
  const keys = selected.length > 0 ? selected : Object.keys(DEMOS);
  for (const key of keys) {
    const demo = DEMOS[key];
    console.log(`\n${demo.title}`);
    for (const item of demo.items) {
      const resolved = resolveItemPath(item);
      const tag = item.kind === "browser" ? "[browser]" : "[editor] ";
      const status = resolved
        ? resolved.usedFallback
          ? ` (using ${resolved.relPath})`
          : ""
        : item.optional
          ? " (not generated yet)"
          : " (MISSING)";
      console.log(`  ${tag} ${item.path}${status} — ${item.note}`);
    }
  }
  console.log("");
}

function runOrca(args, dryRun) {
  if (dryRun) {
    console.log(`  $ orca ${args.map((a) => (a.includes(" ") ? JSON.stringify(a) : a)).join(" ")}`);
    return;
  }
  execFileSync("orca", args, { stdio: "inherit" });
}

function parseArgs(argv) {
  const flags = { list: false, dryRun: false, noBrowser: false, help: false };
  const selected = [];

  for (const raw of argv) {
    const arg = raw.trim().toLowerCase();
    if (arg === "--") continue;
    if (arg === "-h" || arg === "--help") {
      flags.help = true;
    } else if (arg === "-l" || arg === "--list") {
      flags.list = true;
    } else if (arg === "--dry-run") {
      flags.dryRun = true;
    } else if (arg === "--no-browser") {
      flags.noBrowser = true;
    } else if (arg === "demo") {
      // Allow "pnpm demo demo 1" or "./scripts/open-demo.mjs demo 1"
      continue;
    } else if (arg === "all") {
      for (const k of Object.keys(DEMOS)) {
        if (!selected.includes(k)) selected.push(k);
      }
    } else {
      const match = arg.match(/^(?:demo[-_\s]?)?([123])$/);
      if (match) {
        if (!selected.includes(match[1])) selected.push(match[1]);
      } else {
        console.error(`Unknown argument: ${raw}\n`);
        printUsage();
        process.exit(1);
      }
    }
  }

  return { flags, selected };
}

function main() {
  const { flags, selected } = parseArgs(process.argv.slice(2));

  if (flags.help) {
    printUsage();
    return;
  }

  if (flags.list) {
    listDemos(selected);
    return;
  }

  if (selected.length === 0) {
    printUsage();
    process.exit(1);
  }

  let focused = false;
  let openedCount = 0;

  for (const key of selected) {
    const demo = DEMOS[key];
    console.log(`\nOpening ${demo.title}...`);

    for (const item of demo.items) {
      if (item.kind === "browser" && flags.noBrowser) {
        console.log(`  skip [browser] ${item.path} (--no-browser)`);
        continue;
      }

      const resolved = resolveItemPath(item);
      if (!resolved) {
        if (item.optional) {
          console.log(`  skip ${item.path} (not generated yet)`);
        } else {
          console.warn(`  WARN missing: ${item.path}`);
        }
        continue;
      }

      if (item.kind === "browser") {
        const url = pathToFileURL(resolved.absPath).href;
        console.log(`  open [browser] ${resolved.relPath}`);
        runOrca(["tab", "create", "--url", url], flags.dryRun);
      } else {
        const args = ["file", "open", resolved.absPath];
        if (!focused) {
          args.push("--focus");
          focused = true;
        }
        console.log(`  open [editor]  ${resolved.relPath}`);
        runOrca(args, flags.dryRun);
      }
      openedCount++;
    }
  }

  console.log(`\nDone (${openedCount} item${openedCount === 1 ? "" : "s"}${flags.dryRun ? " previewed" : " opened in Orca"}).`);
}

main();
