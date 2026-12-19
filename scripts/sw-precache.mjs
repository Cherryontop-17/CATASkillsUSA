// After `expo export`, writes the list of built JS bundles and a build version into dist/sw.js,
// so the installed web app can open every screen offline.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = 'dist/_expo/static/js/web';
const files = readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => `/_expo/static/js/web/${f}`);
const version = createHash('sha1').update(files.join('|')).digest('hex').slice(0, 10);

const path = 'dist/sw.js';
const sw = readFileSync(path, 'utf8');
const out = sw.replace("const VERSION = 'dev';", `const VERSION = '${version}';`).replace('const PRECACHE = [];', `const PRECACHE = ${JSON.stringify(files)};`);
if (out === sw) throw new Error('sw-precache: placeholders not found in dist/sw.js');
writeFileSync(path, out);
console.log(`sw-precache: ${files.length} bundles, version ${version}`);
