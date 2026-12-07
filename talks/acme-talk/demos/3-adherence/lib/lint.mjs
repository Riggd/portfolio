// Checker 1: deterministic linter. ESLint with a local plugin whose rules are generated from acme.rules.json.
// Static analysis only: it sees syntax, not meaning.
import { Linter } from 'eslint';
import tsParser from '@typescript-eslint/parser';
import { rules as acmeRules, CATEGORY_IDS } from './common.mjs';

const ruleCategory = (id) => acmeRules.tokens.rules.find((r) => r.id === id)?.category;
const CAT = {
  'no-raw-color': ruleCategory('token-no-raw-color'),
  'spacing-scale': ruleCategory('token-spacing-scale'),
  'text-secondary-surface': ruleCategory('token-text-secondary-surface'),
  'no-deprecated': 'deprecated-component',
};
for (const [r, c] of Object.entries(CAT)) if (!CATEGORY_IDS.includes(c)) throw new Error(`lint rule ${r}: unknown category ${c}`);

const SCALE = new Set(acmeRules.tokens.spacingScale.map((v) => parseFloat(v)));
const DEPRECATED = new Map(acmeRules.deprecated.map((d) => [d.name, d.replacement]));
const NAMED_COLORS = new Set(['black', 'white', 'red', 'green', 'blue', 'gray', 'grey', 'orange', 'yellow', 'purple', 'pink', 'royalblue', 'navy', 'teal', 'tomato', 'crimson', 'silver']);
const COLOR_PROPS = /^(color|background|backgroundColor|borderColor|border(Top|Right|Bottom|Left)?Color|outlineColor|fill|stroke|--.*)$/;
const SPACING_PROPS = /^(padding|margin)(Top|Right|Bottom|Left|Block|Inline|BlockStart|BlockEnd|InlineStart|InlineEnd)?$|^(gap|rowGap|columnGap|inset)$/;
const RAW_COLOR = /#[0-9a-fA-F]{3,8}\b|\b(rgb|rgba|hsl|hsla)\(/;

const keyName = (p) => (p.key.type === 'Identifier' ? p.key.name : p.key.type === 'Literal' ? String(p.key.value) : null);
const stringOf = (n) =>
  n.type === 'Literal' && typeof n.value === 'string' ? n.value : n.type === 'TemplateLiteral' ? n.quasis.map((q) => q.value.cooked).join(' ') : null;

const plugin = {
  rules: {
    'no-raw-color': {
      meta: { type: 'problem', schema: [] },
      create(ctx) {
        const check = (node, text) => {
          if (RAW_COLOR.test(text)) ctx.report({ node, message: `Raw color value "${text.trim().slice(0, 60)}". Use a color token.` });
        };
        return {
          Literal(node) {
            if (typeof node.value === 'string' && node.parent.type !== 'ImportDeclaration') check(node, node.value);
          },
          TemplateElement(node) {
            check(node, node.value.cooked ?? '');
          },
          Property(node) {
            const k = keyName(node);
            const v = node.value.type === 'Literal' && typeof node.value.value === 'string' ? node.value.value.trim().toLowerCase() : null;
            if (k && v && COLOR_PROPS.test(k) && NAMED_COLORS.has(v)) ctx.report({ node: node.value, message: `Named color "${v}". Use a color token.` });
          },
        };
      },
    },
    'spacing-scale': {
      meta: { type: 'problem', schema: [] },
      create(ctx) {
        return {
          Property(node) {
            const k = keyName(node);
            if (!k || !SPACING_PROPS.test(k)) return;
            const v = node.value;
            const bad = [];
            if (v.type === 'Literal' && typeof v.value === 'number') {
              if (!SCALE.has(Math.abs(v.value))) bad.push(`${v.value}`);
            } else {
              const s = stringOf(v);
              if (s == null) return;
              for (const m of s.replace(/var\([^)]*\)/g, ' ').matchAll(/(-?\d*\.?\d+)(px|rem|em)?/g)) {
                const n = parseFloat(m[1]);
                const unit = m[2] ?? (n === 0 ? '' : 'px');
                if (n === 0) continue;
                if (unit !== 'px' || !SCALE.has(Math.abs(n))) bad.push(m[0]);
              }
            }
            if (bad.length) ctx.report({ node: v, message: `${k}: ${bad.join(', ')} is off the spacing scale. Use space.* tokens.` });
          },
        };
      },
    },
    'no-deprecated': {
      meta: { type: 'problem', schema: [] },
      create(ctx) {
        return {
          ImportSpecifier(node) {
            if (node.parent.source.value !== '@acme/ds') return;
            const name = node.imported.name ?? node.imported.value;
            if (DEPRECATED.has(name)) ctx.report({ node, message: `${name} is deprecated. Use ${DEPRECATED.get(name)}.` });
          },
        };
      },
    },
    'text-secondary-surface': {
      meta: { type: 'problem', schema: [] },
      create(ctx) {
        // Only sees JSX nested inside the same <Surface tone="tinted|subtle"> element in the same file.
        const toneOf = (el) => {
          const a = el.openingElement.attributes.find((x) => x.type === 'JSXAttribute' && x.name.name === 'tone');
          return a?.value?.type === 'Literal' ? a.value.value : null;
        };
        const stack = [];
        return {
          JSXElement(node) {
            const n = node.openingElement.name;
            if (n.type === 'JSXIdentifier' && n.name === 'Surface' && ['tinted', 'subtle'].includes(toneOf(node))) stack.push(node);
          },
          'JSXElement:exit'(node) {
            if (stack.at(-1) === node) stack.pop();
          },
          Literal(node) {
            if (stack.length && typeof node.value === 'string' && node.value.includes('--color-text-secondary'))
              ctx.report({ node, message: 'color.text.secondary inside a tinted or subtle Surface. Use color.text.primary.' });
          },
        };
      },
    },
  },
};

const config = [
  {
    files: ['**/*.tsx'],
    languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { acme: plugin },
    rules: Object.fromEntries(Object.keys(plugin.rules).map((r) => [`acme/${r}`, 'error'])),
  },
];

export const LINT_RULES = Object.entries(CAT).map(([rule, category]) => ({ rule: `acme/${rule}`, category }));

export function lintFile(file, source) {
  const linter = new Linter({ configType: 'flat' });
  const t0 = performance.now();
  const msgs = linter.verify(source, config, { filename: file });
  const duration_ms = performance.now() - t0;
  const fatal = msgs.filter((m) => m.fatal);
  if (fatal.length) throw new Error(`${file}: parse error: ${fatal[0].message}`);
  return {
    violations: msgs.map((m) => ({ category: CAT[m.ruleId.replace('acme/', '')], rule: m.ruleId, line: m.line, explanation: m.message })),
    meta: { duration_ms: Math.round(duration_ms * 100) / 100, cost_usd: 0 },
  };
}
