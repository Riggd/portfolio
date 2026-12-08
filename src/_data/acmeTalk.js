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

    return {
        readiness: {
            before: before.composite,
            after: after.composite,
            tier: after.tier,
            checks,
        },
        sync,
    };
}
