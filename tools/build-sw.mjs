#!/usr/bin/env node
// Nulis ulang daftar file yang di-cache service worker (sw.js) dari isi folder, plus versi dari js/lms/config.js.
// Jalankan tiap rilis: node tools/build-sw.mjs
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = ['index.html', 'styles.css', 'lms.css', 'manifest.webmanifest', ...walk(join(ROOT, 'js')), ...walk(join(ROOT, 'fonts')), ...walk(join(ROOT, 'icons'))]
  .map((p) => (p.startsWith('/') ? relative(ROOT, p) : p)).filter((p) => !/LICENSE|SOURCE\.md|\.map$/.test(p));
const ver = (readFileSync(join(ROOT, 'js/lms/config.js'), 'utf8').match(/version: '([^']+)'/) || [])[1] || '0';
const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8')
  .replace(/const CACHE = '[^']*';/, `const CACHE = 'kuri-${ver}';`)
  .replace(/const ASSETS = \[[\s\S]*?\];/, `const ASSETS = ['./',\n  ${files.map((f) => `'./${f}'`).join(', ')}];`);
writeFileSync(join(ROOT, 'sw.js'), sw);
console.log(`sw.js: kuri-${ver}, ${files.length} file`);
