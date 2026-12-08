// The three on-stage edits, applied in the Acme DS Tokens file through use_figma.
// Idempotent: safe to run twice. Mirrors scripts/make-fixtures.mjs.
const vars = await figma.variables.getLocalVariablesAsync();
const byName = Object.fromEntries(vars.map((v) => [v.name, v]));
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const sem = cols.find((c) => c.name === 'Semantic');
const modeId = sem.modes[0].modeId;

// 1. Rename color.danger -> color.feedback.error
for (const k of ['fg', 'bg', 'border']) {
  const v = byName[`color/danger/${k}`];
  if (v) v.name = `color/feedback/error/${k}`;
}
// 2. space.3: 12 -> 14
const s3 = byName['space/3'];
const prim = cols.find((c) => c.name === 'Primitive');
s3.setValueForMode(prim.modes[0].modeId, 14);
// 3. Add color.feedback.info (fg/bg/border -> blue 700/50/500)
for (const [k, alias] of [['fg', 'color/blue/700'], ['bg', 'color/blue/50'], ['border', 'color/blue/500']]) {
  const name = `color/feedback/info/${k}`;
  if (byName[name]) continue;
  const v = figma.variables.createVariable(name, sem, 'COLOR');
  v.setValueForMode(modeId, { type: 'VARIABLE_ALIAS', id: byName[alias].id });
  v.scopes = ['ALL_FILLS', 'STROKE_COLOR'];
  v.setVariableCodeSyntax('WEB', `var(--${name.replace(/\//g, '-')})`);
}

// 4. Update canvas documentation frame ("Token documentation · Semantic colors")
const semDoc = figma.currentPage.children.find((n) => n.name === 'Token documentation · Semantic colors');
if (semDoc) {
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Medium' });

  const findText = (root, predicate) => {
    const out = [];
    const walk = (n) => {
      if (n.type === 'TEXT' && predicate(n)) out.push(n);
      if ('children' in n) n.children.forEach(walk);
    };
    walk(root);
    return out;
  };

  // Update total token count badge
  for (const t of findText(semDoc, (n) => n.characters === '02 / 36 TOKENS')) {
    t.name = '02 / 39 TOKENS';
    t.characters = '02 / 39 TOKENS';
  }

  // Rename Danger section -> Error
  const dangerSection = semDoc.children.find((n) => n.name === 'Danger');
  if (dangerSection) {
    dangerSection.name = 'Error';
    for (const t of findText(dangerSection, () => true)) {
      if (t.characters === 'Danger') {
        t.name = 'Error';
        t.characters = 'Error';
      } else if (t.characters.includes('danger messaging')) {
        t.characters = 'Foreground, background and border roles for error feedback.';
      } else if (t.characters.startsWith('color/danger/')) {
        const next = t.characters.replace('color/danger/', 'color/feedback/error/');
        t.name = `Token name · ${next}`;
        t.characters = next;
      }
    }
    const renameNodes = (n) => {
      if (n.name.includes('color/danger/')) n.name = n.name.replace('color/danger/', 'color/feedback/error/');
      if ('children' in n) n.children.forEach(renameNodes);
    };
    renameNodes(dangerSection);
  }

  // Add Info section if not already present
  if (!semDoc.children.find((n) => n.name === 'Info')) {
    const template = semDoc.children.find((n) => n.name === 'Warning') || semDoc.children.find((n) => n.name === 'Error');
    if (template) {
      const infoSection = template.clone();
      const idx = semDoc.children.indexOf(template);
      semDoc.insertChild(idx + 1, infoSection);
      infoSection.name = 'Info';

      const allVars = Object.fromEntries((await figma.variables.getLocalVariablesAsync()).map((v) => [v.name, v]));
      const keys = [
        ['fg', 'color/blue/700'],
        ['bg', 'color/blue/50'],
        ['border', 'color/blue/500'],
      ];

      for (const t of findText(infoSection, () => true)) {
        if (t.characters === 'Warning' || t.characters === 'Error') {
          t.name = 'Info';
          t.characters = 'Info';
        } else if (t.characters.includes('warning feedback') || t.characters.includes('error feedback')) {
          t.characters = 'Foreground, background and border roles for info feedback.';
        }
      }

      const rows = [];
      const collectRows = (n) => {
        if (n.type === 'FRAME' && /^color\/feedback\/(warning|error)\/(fg|bg|border)$/.test(n.name)) rows.push(n);
        else if ('children' in n) n.children.forEach(collectRows);
      };
      collectRows(infoSection);

      rows.forEach((row, i) => {
        const [k, alias] = keys[i] || [];
        if (!k) return;
        const tokenName = `color/feedback/info/${k}`;
        row.name = tokenName;
        for (const child of row.children) {
          if (child.type === 'TEXT' && child.name.startsWith('Token name')) {
            child.name = `Token name · ${tokenName}`;
            child.characters = tokenName;
          } else if (child.type === 'TEXT' && child.characters.startsWith('→ ')) {
            child.name = `→ ${alias}`;
            child.characters = `→ ${alias}`;
          } else if (child.type === 'RECTANGLE') {
            child.name = `Live color · ${tokenName}`;
            const targetVar = allVars[tokenName];
            if (targetVar && Array.isArray(child.fills) && child.fills.length > 0) {
              child.fills = [figma.variables.setBoundVariableForPaint(child.fills[0], 'color', targetVar)];
            }
          }
        }
      });
    }
  }
}

return 'ok';
