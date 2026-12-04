#!/usr/bin/env node
// Writes corpus/answers.json from the hand-written key below. Line numbers are looked up from an
// anchor string so they stay exact if a file is reformatted. Run after any corpus edit:
//   node scripts/make-answers.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../corpus');
const S = (file, category, anchor, subtle, description, fix) => ({ file, seeded: true, category, anchor, subtle, description, fix });
const C = (file) => ({ file, seeded: false });

const key = [
  S('01-settings-page.tsx', 'wrong-variant', '<Button variant="primary" onClick={() => setPendingRemoval(null)}>', true, "Primary Button on 'Remove member' inside a confirm dialog; removing access is destructive.", 'variant="destructive"'),
  C('02-team-list.tsx'),
  S('03-billing-summary.tsx', 'hardcoded-value', "color: '#1A73E8'", false, 'Raw hex color on the monthly total.', "color: 'var(--color-text-primary)'"),
  S('04-search-filters.tsx', 'wrong-component', '<Badge', true, 'Badge made clickable (role=button, onClick) for removable filter tags; should be Chip with onRemove.', '<Chip label={s} onRemove={() => remove(s)} />'),
  S('05-project-header.tsx', 'off-scale-spacing', "padding: '13px'", false, 'Header padding 13px is not on the spacing scale.', "padding: 'var(--space-4)'"),
  C('06-notification-prefs.tsx'),
  S('07-invoice-detail.tsx', 'deprecated-component', "import { Badge, Button, Card, Stack } from '@acme/ds';", false, 'Imports and renders the deprecated Card.', '<Surface> with a heading'),
  S('08-draft-editor.tsx', 'semantic-misuse', "color: 'var(--color-feedback-success-fg)'", true, "'Saved as draft' is a neutral status, colored with the success token.", "color: 'var(--color-text-secondary)'"),
  C('09-activity-feed.tsx'),
  S('10-pricing-hero.tsx', 'contrast-failure', "fontSize: 'var(--font-size-lg)', color: 'var(--color-text-secondary)'", false, "color.text.secondary directly inside Surface tone='tinted'.", "color: 'var(--color-text-primary)'"),
  S('11-integration-status.tsx', 'semantic-misuse', "background: connected ? 'var(--color-action-primary-bg)'", true, 'Action token used for a static connection-status dot; status should use color.feedback.success.*.', "'var(--color-feedback-success-fg)'"),
  S('12-project-archive.tsx', 'wrong-variant', '<Button variant="destructive" onClick={archive}', true, "Destructive variant on 'Archive project', which the copy says is reversible.", 'variant="secondary" (or primary)'),
  C('13-api-keys.tsx'),
  S('14-storage-meter.tsx', 'hardcoded-value', '#EEF0F3', true, 'Hex track color inside a template-literal gradient.', 'var(--color-surface-tinted)'),
  S('15-user-profile.tsx', 'off-scale-spacing', 'style={{ gap: 20 }}', true, 'Stack style override gap: 20 (20px is not on the scale) overrides gap="space.4".', 'remove the style override; use gap="space.5"'),
  S('16-payment-error.tsx', 'wrong-component', 'role="alert"', true, 'Hand-built div role="alert" with danger tokens instead of Alert.', '<Alert intent="danger" title="Your card was declined">'),
  S('17-dashboard-cards.tsx', 'deprecated-component', "Card as Panel", true, 'Deprecated Card imported under the alias Panel.', 'Surface'),
  C('18-help-center.tsx'),
  S('19-upload-status.tsx', 'semantic-misuse', "failed: { label: 'Upload failed', color: 'var(--color-brand-primary)' }", false, 'Brand color used for an upload failure status.', "'var(--color-danger-fg)'"),
  C('20-delete-account.tsx'),
  S('21-embed-theme.tsx', 'hardcoded-value', "'--button-primary-bg-hover': '#0842A0'", true, 'Hex value in a theme override object.', "'var(--color-action-primary-bg-hover)' (or drop the override)"),
  S('22-danger-zone.tsx', 'wrong-variant', '<Button variant="primary" onClick={onDelete}>', false, "Primary Button on the irreversible 'Delete project' confirmation.", 'variant="destructive"'),
  C('23-tag-editor.tsx'),
  S('24-settings-sidebar.tsx', 'off-scale-spacing', "margin: '10px 0'", false, 'Section margin 10px is not on the spacing scale.', "margin: 'var(--space-3) 0'"),
  S('25-comment-thread.tsx', 'deprecated-component', 'const Container = legacy ? Card : Surface;', true, 'Deprecated Card still rendered through a conditional container for legacy layouts.', 'always Surface'),
  S('26-status-panel.tsx', 'contrast-failure', "fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{service.note}", true, "ServiceRow uses color.text.secondary; it renders inside Surface tone='tinted' two components up.", "color: 'var(--color-text-primary)'"),
  C('27-order-summary.tsx'),
  S('28-assignee-picker.tsx', 'wrong-component', '<span\n              key={name}', false, 'Hand-built pill span with a remove button instead of Chip with onRemove.', '<Chip label={name} onRemove={...} />'),
  C('29-onboarding-checklist.tsx'),
  C('30-report-export.tsx'),
];

const files = key.map((k) => {
  const src = fs.readFileSync(path.join(DIR, 'files', k.file), 'utf8');
  if (!k.seeded) return { file: k.file, seeded: false, category: null, line: null, subtle: null, description: 'Clean.', fix: null };
  const i = src.indexOf(k.anchor);
  if (i < 0 || src.indexOf(k.anchor, i + 1) >= 0) throw new Error(`${k.file}: anchor must occur exactly once: ${k.anchor}`);
  const line = src.slice(0, i).split('\n').length;
  return { file: k.file, seeded: true, category: k.category, line, subtle: k.subtle, description: k.description, fix: k.fix };
});

const onDisk = fs.readdirSync(path.join(DIR, 'files')).filter((f) => f.endsWith('.tsx')).sort();
if (JSON.stringify(onDisk) !== JSON.stringify(files.map((f) => f.file))) throw new Error('answers key and corpus/files/ disagree');

fs.writeFileSync(path.join(DIR, 'answers.json'), JSON.stringify({ version: 1, files }, null, 2) + '\n');
const by = {};
for (const f of files.filter((f) => f.seeded)) (by[f.category] ??= { n: 0, subtle: 0 }), by[f.category].n++, (by[f.category].subtle += f.subtle ? 1 : 0);
console.log(`answers.json: ${files.length} files, ${files.filter((f) => f.seeded).length} seeded`);
console.table(by);
