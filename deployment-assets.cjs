const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/\b(?:src|href)="([^"#]+\.(?:css|js))(?:\?[^\"]*)?"/g)]
  .map(m => m[1])
  .filter(p => !/^https?:\/\//i.test(p) && !p.startsWith('data:'));
assert(refs.length > 0, 'No local CSS/JS references found');
for (const ref of refs) {
  assert(fs.existsSync(path.join(root, ref)), `Missing local asset: ${ref}`);
}
assert(!/\b(?:src="js\/|href="css\/)/.test(html), 'index.html still points to nested CSS/JS folders');
const moduleKeys = [...html.matchAll(/data-local-module="([^"]+)"/g)].map(m => m[1]);
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'export-sources.js'), 'utf8'), context);
for (const key of moduleKeys) {
  assert(Object.prototype.hasOwnProperty.call(context.window.__inlineModuleSources, key), `Missing export source: ${key}`);
}
const helper = fs.readFileSync(path.join(root, 'export-helper.js'), 'utf8');
assert(helper.includes("el.src='export-sources.js'"), 'Export helper does not use root-level export-sources.js');
console.log(`PASS ${refs.length} local CSS/JS paths resolve from repository root`);
console.log(`PASS ${moduleKeys.length} embedded export-module keys remain available`);
console.log('PASS export helper points to root-level export-sources.js');
