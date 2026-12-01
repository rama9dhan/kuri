#!/usr/bin/env node
// Kuri ← Kura sync.
// Semua tampilan dasar (tema, skin Sakuga/Aura, komponen, avatar, font, router) diambil dari Kura apa adanya.
// Kalau Kura update: ekstrak zip Kura baru ke sebuah folder, lalu jalankan
//   node tools/sync-kura.mjs /path/ke/folder-kura
// Script ini menyalin file bersama, lalu menempel patch kecil ke core.js supaya merek, tab, dan kunci
// penyimpanan ikut Kuri. File khusus Kuri (js/lms/*, js/app.js, js/search.js, lms.css, api/*) nggak disentuh.
import { cpSync, existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.argv[2];
if (!SRC || !existsSync(join(SRC, 'js/core.js'))) { console.error('Pakai: node tools/sync-kura.mjs <folder-kura-yang-sudah-diekstrak>'); process.exit(1); }

// File Kura yang dipakai Kuri persis sama (nggak diubah). core.js dan i18n.js ditambal terpisah di bawah.
const SHARED = [
  'styles.css', 'fonts', 'js/vendor',
  'js/sakuga-kit.js', 'js/sakuga-extra.js', 'js/aura-comp.js',
  'js/design.js', 'js/design',
];
for (const p of SHARED) {
  const from = join(SRC, p), to = join(ROOT, p);
  if (!existsSync(from)) { console.warn('  ! nggak ada di Kura:', p); continue; }
  if (existsSync(to)) rmSync(to, { recursive: true, force: true });
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to, { recursive: true });
  console.log('  ✓', p);
}

// core.js: disalin lalu ditambal. Tiap patch harus kena tepat sekali; kalau Kura ganti struktur, script berhenti dan kasih tahu.
let core = readFileSync(join(SRC, 'js/core.js'), 'utf8');
const kuraVersion = (core.match(/export const VERSION = '([^']+)'/) || [])[1] || '?';
const PATCHES = [
  ['import config', /(import \{[^}]*\} from '\.\/i18n\.js';\n)/, `$1import { APP } from './lms/config.js'; // KURI PATCH\n`],
  ['storage key', /const KEY = 'kura\.v1';/, `const KEY = APP.storeKey; // KURI PATCH`],
  ['crumb brand', /\['KURA', \.\.\.crumb\]/, `[APP.crumb, ...crumb]`],
  ['default tabs', /export function defaultTabs\(\) \{\n/, `export function defaultTabs() {\n  if (APP.tabs) return APP.tabs(); // KURI PATCH\n`],
  ['skip kura migrations (open)', /(  if \(!state\.settings\.migrated \|\| typeof state\.settings\.migrated !== 'object'\) state\.settings\.migrated = \{\};\n)/, `$1  if (!APP.skipMigrations) { // KURI PATCH: migrasi tab Kura nggak berlaku di sini\n`],
  ['skip kura migrations (close)', /(\n  for \(const \[id, fn\] of Object\.entries\(defaultsFns\)\) \{)/, `\n  } // KURI PATCH$1`],
  ['tab cap (bar)', /nav\.innerHTML = tabs\(\)\.filter\(tabVisible\)\.slice\(0, 6\)/, `nav.innerHTML = tabs().filter(tabVisible).slice(0, APP.maxTabs || 6) /* KURI PATCH */`],
  ['tab cap (swipe)', /const vis = tabs\(\)\.filter\(tabVisible\)\.slice\(0, 6\);/, `const vis = tabs().filter(tabVisible).slice(0, APP.maxTabs || 6); // KURI PATCH`],
  ['default settings', /(const baseDefaults = \(\) => \(\{ v: 1, settings: \{[^\n]*?)( \} \}\);)/, `$1, ...(APP.settings || {})$2`],
];
for (const [name, re, rep] of PATCHES) {
  const hits = core.match(new RegExp(re.source, 'g'));
  if (!hits || hits.length !== 1) { console.error(`  ✗ patch "${name}" gagal (ketemu ${hits ? hits.length : 0}x). Struktur core.js Kura berubah, cek manual.`); process.exit(2); }
  core = core.replace(re, rep);
}
// Nama app di petunjuk install ("Instal Kura" → "Instal Kuri"), cuma di blok INSTALL_ID/INSTALL_EN.
{
  const a = core.indexOf('const INSTALL_ID'), b = core.indexOf('export const installSteps');
  if (a > 0 && b > a) {
    const blk = core.slice(a, b).replace(/(['"])((?:(?!\1)[^\n\\])*?)\bKura\b((?:(?!\1)[^\n\\])*?)\1/g, (m, q, x, y) => `${q}${x}${q} + APP.name + ${q}${y}${q}`);
    core = core.slice(0, a) + blk + core.slice(b);
  }
}
writeFileSync(join(ROOT, 'js/core.js'), core);

// i18n.js: disalin lalu disambung ke kamus Kuri (js/lms/i18n-lms.js), jadi teks Kuri ikut ganti bahasa otomatis.
{
  let i18n = readFileSync(join(SRC, 'js/i18n.js'), 'utf8');
  const I18N_PATCHES = [
    ['i18n pairs', /const PAIRS = `/, "import { LMS_PAIRS, LMS_TO_EN, LMS_TO_ID } from './lms/i18n-lms.js'; // KURI PATCH\nconst PAIRS = LMS_PAIRS + `"],
    ['i18n to-en', /const TO_EN = \[\n/, 'const TO_EN = [\n  ...LMS_TO_EN, // KURI PATCH\n'],
    ['i18n to-id', /const TO_ID = \[\n/, 'const TO_ID = [\n  ...LMS_TO_ID, // KURI PATCH\n'],
  ];
  for (const [name, re, rep] of I18N_PATCHES) {
    const hits = i18n.match(new RegExp(re.source, 'g'));
    if (!hits || hits.length !== 1) { console.error(`  ✗ patch "${name}" gagal (ketemu ${hits ? hits.length : 0}x). Struktur i18n.js Kura berubah, cek manual.`); process.exit(2); }
    i18n = i18n.replace(re, rep);
  }
  writeFileSync(join(ROOT, 'js/i18n.js'), i18n);
  console.log(`  ✓ js/i18n.js (Kura + ${I18N_PATCHES.length} patch Kuri)`);
}
writeFileSync(join(ROOT, 'js/lms/kura-base.js'), `// Dibuat otomatis oleh tools/sync-kura.mjs. Versi Kura yang jadi dasar tampilan Kuri.\nexport const KURA_BASE = '${kuraVersion}';\n`);
console.log(`  ✓ js/core.js (Kura ${kuraVersion} + ${PATCHES.length} patch Kuri)`);
console.log('\nSelesai. Naikkan APP.version di js/lms/config.js dan CACHE di sw.js, lalu deploy.');
