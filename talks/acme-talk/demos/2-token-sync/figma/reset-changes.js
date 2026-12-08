// Puts the Acme DS Tokens file back to its starting state after a demo run.
const vars = await figma.variables.getLocalVariablesAsync();
const byName = Object.fromEntries(vars.map((v) => [v.name, v]));
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const prim = cols.find((c) => c.name === 'Primitive');
for (const k of ['fg', 'bg', 'border']) {
  const v = byName[`color/feedback/error/${k}`];
  if (v) v.name = `color/danger/${k}`;
  const info = byName[`color/feedback/info/${k}`];
  if (info) info.remove();
}
byName['space/3'].setValueForMode(prim.modes[0].modeId, 12);

// Restore canvas documentation frame ("Token documentation · Semantic colors")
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

  const infoSection = semDoc.children.find((n) => n.name === 'Info');
  if (infoSection) infoSection.remove();

  const errorSection = semDoc.children.find((n) => n.name === 'Error');
  if (errorSection) {
    errorSection.name = 'Danger';
    for (const t of findText(errorSection, () => true)) {
      if (t.characters === 'Error') {
        t.name = 'Danger';
        t.characters = 'Danger';
      } else if (t.characters.includes('error feedback')) {
        t.characters = 'Foreground, background and border aliases for danger messaging. Distinct from destructive action roles.';
      } else if (t.characters.startsWith('color/feedback/error/')) {
        const next = t.characters.replace('color/feedback/error/', 'color/danger/');
        t.name = `Token name · ${next}`;
        t.characters = next;
      }
    }
    const renameNodes = (n) => {
      if (n.name.includes('color/feedback/error/')) n.name = n.name.replace('color/feedback/error/', 'color/danger/');
      if ('children' in n) n.children.forEach(renameNodes);
    };
    renameNodes(errorSection);
  }

  for (const t of findText(semDoc, (n) => n.characters === '02 / 39 TOKENS')) {
    t.name = '02 / 36 TOKENS';
    t.characters = '02 / 36 TOKENS';
  }
}

return 'ok';
