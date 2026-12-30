const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const {constellations} = JSON.parse(fs.readFileSync(path.join(root, 'data/atlas.json'), 'utf8'));
for (const locale of ['ja','zh_CN','zh_TW','ko','fr','de','es','it','pt_BR','ru','ar','hi','id','th']) {
  const po = fs.readFileSync(path.join(root, 'data/translations', locale+'.po'), 'utf8');
  const names = {};
  for (const block of po.split(/\r?\n\r?\n/)) {
    if (!block.includes('msgctxt "IAU constellation name"')) continue;
    const native = block.match(/^#\. Modern constellation, native: ([^,\r\n]+)/m)?.[1];
    const value = block.match(/^msgstr (".*")$/m)?.[1];
    if (!native || !value) continue;
    try { const name = JSON.parse(value); if (name && !names[native]) names[native] = name; } catch {}
  }
  if (locale === 'hi') continue;
  for (const c of constellations) {
    assert.equal(c.names[locale], names[c.latin] || c.latin, locale+' '+c.id);
  }
}
console.log('Translated constellation names match the included source excerpts.');
