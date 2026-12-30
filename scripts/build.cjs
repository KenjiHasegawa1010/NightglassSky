const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const data = JSON.parse(read('data/atlas.json'));
const template = read('src/template.html');
const replacements = {
  '/*__I18N__*/': read('src/i18n.js'),
  '/*__ATLAS_DATA__*/': 'const ATLAS_DATA = ' + JSON.stringify(data).replace(/</g, '\\u003c') + ';',
  '/*__APP__*/': ['src/app.js', 'src/ground.js', 'src/sphere.js'].map(read).join('\n')
};
let html = template;
for (const [marker, content] of Object.entries(replacements)) {
  if (html.split(marker).length !== 2) throw Error('Expected one marker: ' + marker);
  html = html.replace(marker, () => content);
}
fs.writeFileSync(path.join(root, 'index.html'), html, 'utf8');
console.log('Built index.html');
