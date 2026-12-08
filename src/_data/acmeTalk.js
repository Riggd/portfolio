import fs from "fs";
import path from "path";

const root = path.join(process.cwd(), "talks/acme-talk/demos");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

export default function () {
    const before = read("1-readiness/cache/audit-before.json").systems["acme-before"].score;
    const after = read("1-readiness/cache/audit-after.json").systems["acme"].score;
    const checks = after.surface.checks.map((c) => ({
        title: c.title,
        before: before.surface.checks.find((b) => b.id === c.id)?.score,
        after: c.score,
    }));
    const liveSyncPath = path.join(root, "2-token-sync/out/classification.json");
    const hasLiveSync = fs.existsSync(liveSyncPath);
    const isServe = process.env.ELEVENTY_RUN_MODE === "serve";

    let sync;
    if (hasLiveSync || !isServe) {
        const syncData = hasLiveSync
            ? JSON.parse(fs.readFileSync(liveSyncPath, "utf8"))
            : read("2-token-sync/cache/classification.json");
        const { classification, meta = {} } = syncData;
        sync = {
            ...classification,
            source: hasLiveSync ? "live" : "cached",
            meta: {
                model: meta.model ?? "sonnet",
                duration_s: typeof meta.duration_ms === "number" ? (meta.duration_ms / 1000).toFixed(1) : null,
                cost_usd: typeof meta.cost_usd === "number" ? meta.cost_usd.toFixed(3) : null,
            },
        };
    } else {
        sync = {
            source: "empty",
            changes: [],
            overall_semver: null,
            changelog_md: "",
            migration_notes_md: "",
            meta: {},
        };
    }

    const adherenceRaw = read("3-adherence/cache/results.json");
    const fmtPct = (stat) => {
        if (!stat || typeof stat.mean !== "number") return { value: "—", sub: null };
        const p = (v) => `${Math.round(v * 100)}%`;
        return {
            value: p(stat.mean),
            sub: stat.n > 1 && p(stat.min) !== p(stat.max) ? `${p(stat.min)}–${p(stat.max)}` : null,
        };
    };
    const fmtLatency = (stat) => {
        if (!stat || typeof stat.mean !== "number") return { value: "—", sub: null };
        const f = (ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms.toFixed(1)}ms`);
        return {
            value: f(stat.mean),
            sub: stat.n > 1 && f(stat.min) !== f(stat.max) ? `${f(stat.min)}–${f(stat.max)}` : null,
        };
    };
    const fmtCost = (stat) => {
        if (!stat || typeof stat.mean !== "number") return { value: "—", sub: null };
        if (stat.mean === 0) return { value: "$0", sub: null };
        const f = (c) => `$${c.toFixed(3)}`;
        return {
            value: f(stat.mean),
            sub: stat.n > 1 && f(stat.min) !== f(stat.max) ? `${f(stat.min)}–${f(stat.max)}` : null,
        };
    };

    const gemRuns = adherenceRaw.checkers?.gemini?.runs || [];
    const gemTokensList = gemRuns.map((r) => r.input_tokens_total).filter((x) => typeof x === "number");
    const gemMeanTokens = gemTokensList.length
        ? Math.round(gemTokensList.reduce((a, b) => a + b, 0) / gemTokensList.length)
        : null;
    const gemEstCost = gemMeanTokens != null ? (gemMeanTokens / 1_000_000) * 0.1 : null;

    const checkerOrder = ["lint", "sonnet", "gemini"];
    const checkerShortLabels = { lint: "Linter", sonnet: "Sonnet", gemini: "Decision 1" };
    const checkers = checkerOrder
        .filter((key) => adherenceRaw.checkers?.[key])
        .map((key) => {
            const c = adherenceRaw.checkers[key];
            const runs = Array.isArray(c.runs) ? c.runs : [];
            const r = c.recall || {};
            const costCell =
                r.cost_usd_total != null
                    ? fmtCost(r.cost_usd_total)
                    : key === "gemini" && gemEstCost != null
                      ? { value: `~$${gemEstCost.toFixed(3)}*`, sub: null }
                      : { value: "—", sub: null };
            return {
                key,
                label: c.label,
                shortLabel: checkerShortLabels[key] ?? c.label,
                model: c.model ?? null,
                runsCount: runs.length,
                hasRuns: runs.length > 0,
                overall: fmtPct(r.overall),
                overallNum: r.overall?.mean ?? null,
                subtle: fmtPct(r.subtle),
                obvious: fmtPct(r.obvious),
                falsePositiveRate: fmtPct(r.false_positive_rate),
                latencyP50: fmtLatency(r.latency_ms_p50),
                costTotal: costCell,
                quiz: fmtPct(c.quiz),
            };
        });

    const firstWithRuns = checkerOrder
        .map((key) => adherenceRaw.checkers?.[key])
        .find((c) => Array.isArray(c?.runs) && c.runs.length > 0);

    const categories = (adherenceRaw.categories || []).map((cat) => {
        const seeded = firstWithRuns?.runs?.[0]?.byCategory?.[cat]?.seeded ?? null;
        const lintMean = adherenceRaw.checkers?.lint?.recall?.byCategory?.[cat]?.recall?.mean ?? null;
        const cells = checkers.map((ch) => {
            const stat = adherenceRaw.checkers[ch.key]?.recall?.byCategory?.[cat]?.recall ?? null;
            const mean = stat?.mean ?? null;
            const formatted = fmtPct(stat);
            return {
                key: ch.key,
                label: ch.label,
                value: formatted.value,
                sub: formatted.sub,
                up: ch.key !== "lint" && mean !== null && lintMean !== null && mean > lintMean,
            };
        });
        return {
            id: cat,
            seeded,
            cells,
        };
    });

    const answersRaw = read("3-adherence/corpus/answers.json");
    const readOpt = (p) => {
        const full = path.join(root, p);
        return fs.existsSync(full) ? JSON.parse(fs.readFileSync(full, "utf8")) : null;
    };
    const caughtBy = (checkerKey, cat, file) => {
        const run = adherenceRaw.checkers?.[checkerKey]?.runs?.[0];
        if (!run) return null;
        const missed = run.byCategory?.[cat]?.missed || [];
        return !missed.includes(file);
    };

    const fileNotes = {
        "08-draft-editor.tsx":
            'The only seeded file out of 20 missed by both Sonnet and Decision 1 (giving both 95% recall). Because "Saved as draft" reads like a save confirmation, both models treated var(--color-feedback-success-fg) as appropriate rather than a neutral draft state. Decision 1 scored p(violation) = 4% — the 96% on its badge is its confidence in "no violation", not violation probability.',
    };

    const erroredFiles = (answersRaw.files || [])
        .filter((f) => f.seeded)
        .map((f) => {
            const srcPath = path.join(root, "3-adherence/corpus/files", f.file);
            const rawSource = fs.readFileSync(srcPath, "utf8").replace(/\n$/, "");
            const lines = rawSource.split("\n").map((text, idx) => ({
                num: idx + 1,
                text,
                isError: idx + 1 === f.line,
            }));
            const keyJson = f.file.replace(/\.tsx$/, ".json");
            const sonnetFile = readOpt(`3-adherence/cache/sonnet/run-1/files/${keyJson}`);
            const sonnetMatch = sonnetFile?.violations?.find((v) => v.category === f.category);
            const geminiFile = readOpt(`3-adherence/cache/gemini/run-1/files/${keyJson}`);
            const gemAns = geminiFile?.raw?.answers?.[f.category];
            const gemProb = typeof gemAns?.noul === "number" ? Math.round(gemAns.noul * 100) : null;
            const gemConf = typeof gemAns?.confidence === "number" ? Math.round(gemAns.confidence * 100) : null;

            return {
                file: f.file,
                category: f.category,
                line: f.line,
                subtle: Boolean(f.subtle),
                description: f.description,
                fix: f.fix,
                note: fileNotes[f.file] ?? null,
                lintCaught: caughtBy("lint", f.category, f.file),
                sonnetCaught: caughtBy("sonnet", f.category, f.file),
                sonnetExplanation: sonnetMatch?.explanation ?? null,
                geminiCaught: caughtBy("gemini", f.category, f.file),
                geminiProb: gemProb,
                geminiConf: gemConf,
                lines,
            };
        });

    const seededCount = adherenceRaw.corpus.seeded;
    const cleanCount = adherenceRaw.corpus.files - seededCount;
    const subtleCount = erroredFiles.filter((f) => f.subtle).length;
    const obviousCount = seededCount - subtleCount;
    const quizCount = readOpt("3-adherence/corpus/comprehension.json")?.questions?.length ?? 20;

    const adherence = {
        corpus: {
            files: adherenceRaw.corpus.files,
            seeded: seededCount,
            clean: cleanCount,
            categoriesCount: (adherenceRaw.categories || []).length,
        },
        checkers,
        categories,
        erroredFiles,
        metrics: [
            {
                label: "Overall recall",
                definition: `Percentage of all ${seededCount} seeded violations caught in the matching category (mean across runs, with min–max range when runs vary).`,
                values: checkers.map((c) => ({ key: c.key, label: c.label, ...c.overall })),
            },
            {
                label: "Subtle recall",
                definition: `Percentage of the ${subtleCount} subtle seeded violations caught — semantic, contextual, or cross-component issues that require understanding design guidance.`,
                values: checkers.map((c) => ({ key: c.key, label: c.label, ...c.subtle })),
            },
            {
                label: "Obvious recall",
                definition: `Percentage of the ${obviousCount} obvious seeded violations caught — direct, surface-level breaches like hardcoded colors, off-scale spacing, or deprecated imports.`,
                values: checkers.map((c) => ({ key: c.key, label: c.label, ...c.obvious })),
            },
            {
                label: "False-positive rate",
                definition: `Percentage of the ${cleanCount} clean (violation-free) files mistakenly flagged with at least one violation. Lower is better.`,
                values: checkers.map((c) => ({ key: c.key, label: c.label, ...c.falsePositiveRate })),
            },
            {
                label: "Latency (p50)",
                definition: "Median (50th-percentile) wall-clock time taken to evaluate a single file.",
                values: checkers.map((c) => ({ key: c.key, label: c.label, ...c.latencyP50 })),
            },
            {
                label: "Total cost",
                definition: `Total API spend for one complete ${adherenceRaw.corpus.files}-file run, summed across all files (estimated from input tokens where not directly reported).`,
                values: checkers.map((c) => ({ key: c.key, label: c.label, ...c.costTotal })),
            },
            {
                label: "Comprehension quiz",
                definition: `Accuracy on a ${quizCount}-question multiple-choice quiz testing understanding of Acme DS principles, tokens, and component usage rules.`,
                values: checkers.map((c) => ({ key: c.key, label: c.label, ...c.quiz })),
            },
        ],
        costFootnote:
            gemMeanTokens != null
                ? `* Estimated from ${gemMeanTokens.toLocaleString()} measured input tokens/run × $0.10/1M published paid-tier rate (0 output tokens; free tier is $0).`
                : null,
        summary: {
            lint: checkers.find((c) => c.key === "lint")?.overall?.value ?? "—",
            sonnet: checkers.find((c) => c.key === "sonnet")?.overall?.value ?? "—",
            gemini: checkers.find((c) => c.key === "gemini")?.overall?.value ?? "—",
        },
    };

    return {
        readiness: {
            before: before.composite,
            after: after.composite,
            tier: after.tier,
            checks,
        },
        sync,
        adherence,
    };
}
