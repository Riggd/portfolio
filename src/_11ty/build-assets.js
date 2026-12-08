import { execFileSync } from 'node:child_process';
import esbuild from 'esbuild';
import fs from "fs";
import path from "path";
import * as sass from "sass";

const ensureAcmeTokens = () => {
    const distDir = path.resolve('talks/acme-talk/packages/acme/dist');
    const tokensCss = path.join(distDir, 'tokens.css');
    const tokensTs = path.join(distDir, 'tokens.ts');
    if (fs.existsSync(tokensCss) && fs.existsSync(tokensTs)) {
        return;
    }
    const buildTokensScript = path.resolve('talks/acme-talk/packages/acme/scripts/build-tokens.mjs');
    execFileSync(process.execPath, [buildTokensScript], { stdio: 'inherit' });
};

export const buildDemo3Previews = async () => {
    ensureAcmeTokens();
    const isProd = process.env.ELEVENTY_RUN_MODE !== 'serve';
    await esbuild.build({
        entryPoints: ['src/_11ty/demo3-previews-entry.tsx'],
        bundle: true,
        format: 'esm',
        jsx: 'automatic',
        outfile: 'public/talks/acme-talk/demo-3/previews.js',
        sourcemap: true,
        minify: isProd,
        alias: {
            '@acme/ds': path.resolve('talks/acme-talk/packages/acme/src/index.ts'),
        },
        nodePaths: [
            path.resolve('node_modules'),
            path.resolve('talks/acme-talk/packages/acme/node_modules'),
            path.resolve('talks/acme-talk/demos/3-adherence/node_modules'),
            path.resolve('talks/acme-talk/node_modules'),
        ],
        loader: {
            '.css': 'text',
        },
        define: {
            'process.env.NODE_ENV': JSON.stringify(isProd ? 'production' : 'development'),
        },
    });
};

export const buildJs = async () => {
    await esbuild.build({
        entryPoints: ['src/assets/js/index.js'],
        bundle: true,
        outfile: 'public/assets/js/bundle.js',
        sourcemap: true, // Optional: for easier debugging
        minify: process.env.ELEVENTY_RUN_MODE === 'build', // Minify only in production
    });
    await buildDemo3Previews();
};

export const compileSass = () => {
    // Ensure the output directory exists
    if (!fs.existsSync("public/assets/css")) {
        fs.mkdirSync("public/assets/css", { recursive: true });
    }

    try {
        let result = sass.compile("src/assets/css/style.scss", {
            style: "compressed",
            loadPaths: ["src/assets/css/"]
        });
        fs.writeFileSync("public/assets/css/style.css", result.css);
    } catch (err) {
        console.error("Sass compilation error:", err);
    }
};
