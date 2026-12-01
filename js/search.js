// Tanya Avatar (tap avatar melayang): cari kelas, pelajaran, buku, pengumuman, channel, dan pintasan.
// Nama file sama dengan Kura (core.js memanggil ./search.js waktu avatar di-tap).
import { esc, openSheet, redrawSheet, closeSheet, go, ico, S, save, applyTheme, isDark, draw } from './core.js';
import { localize } from './i18n.js';
import { C, courses, lessonsOf, cover, bookCover, typeIco, resume, pct } from './lms/store.js';
import { loggedIn, isAdmin } from './lms/api.js';
import { karyaList } from './lms/karya.js';
import { track } from './lms/config.js';

let q = '';
function results() {
  const s = q.trim().toLowerCase(), out = [];
  const hit = (...xs) => xs.join(' ').toLowerCase().includes(s);
  if (!s) {
    const r = resume();
    if (r) out.push({ g: 'Lanjutkan', h: `#/kelas/${r.c.id}/${r.l.id}`, ic: cover(r.c, 'xs'), t: r.l.title, d: `${r.c.title} · ${pct(r.c)}%` });
    out.push(
      { g: 'Pintasan', h: '#/kelas', ic: ico('play', 18), t: 'Semua kelas' },
      { g: 'Pintasan', h: '#/pustaka', ic: ico('book', 18), t: 'Pustaka' },
      { g: 'Pintasan', h: '#/lab', ic: ico('spark', 18), t: 'Lab AI' },
      { g: 'Pintasan', h: '#/karya', ic: ico('star', 18), t: 'Karya komunitas' },
      { g: 'Pintasan', h: '#/chat', ic: ico('chat', 18), t: 'Chat komunitas' },
      { g: 'Pintasan', act: 'mode', ic: ico(isDark() ? 'sun' : 'moon', 18), t: isDark() ? 'Mode terang' : 'Mode gelap' },
      { g: 'Pintasan', h: '#/design', ic: ico('user', 18), t: 'Ubah avatar' },
    );
    if (isAdmin()) out.push({ g: 'Pintasan', h: '#/admin', ic: ico('shield', 18), t: 'Panel admin' });
    return out;
  }
  for (const c of courses()) {
    if (hit(c.title, c.desc, c.level, track(c.track)?.name || '')) out.push({ g: 'Kelas', h: `#/kelas/${c.id}`, ic: cover(c, 'xs'), t: c.title, d: `${c.level || ''} · ${lessonsOf(c).length} pelajaran` });
    for (const l of lessonsOf(c)) if (hit(l.title, l.body)) out.push({ g: 'Pelajaran', h: `#/kelas/${c.id}/${l.id}`, ic: `<span class="lr-ic">${typeIco(l.type, 15)}</span>`, t: l.title, d: c.title });
  }
  for (const b of C().books || []) if (hit(b.title, b.author, b.cat, b.desc)) out.push({ g: b.kind === 'tonton' ? 'Tontonan' : 'Bacaan', h: `#/pustaka/${b.id}`, ic: `<span class="mini-b">${bookCover(b)}</span>`, t: b.title, d: b.author || b.cat || '' });
  for (const p of C().prompts || []) if (hit(p.title, p.desc, p.tool, p.text || '', track(p.track)?.name || '')) out.push({ g: 'Prompt', h: `#/lab/${p.id}`, ic: ico('spark', 18), t: p.title, d: [track(p.track)?.name, p.tool].filter(Boolean).join(' · ') });
  for (const a of C().aitools || []) if (hit(a.title, a.desc, a.cat)) out.push({ g: 'AI Tools', h: `#/lab/${a.id}`, ic: ico('tools', 18), t: a.title, d: [a.cat, a.price].filter(Boolean).join(' · ') });
  for (const a of C().assets || []) if (hit(a.title, a.desc, a.cat)) out.push({ g: 'File', h: `#/lab/${a.id}`, ic: ico('box', 18), t: a.title, d: a.cat || '' });
  for (const k of karyaList()) if (hit(k.title, k.desc, k.tool, k.name)) out.push({ g: 'Karya', h: `#/karya/${k.id}`, ic: ico('star', 18), t: k.title, d: k.name || '' });
  for (const a of C().anns || []) if (hit(a.title, a.body)) out.push({ g: 'Pengumuman', h: '#/today', ic: ico('bell', 18), t: a.title, d: (a.body || '').slice(0, 60) });
  if (loggedIn()) for (const ch of C().channels || []) if (hit(ch.name, ch.desc)) out.push({ g: 'Chat', h: `#/chat/${ch.id}`, ic: '<span class="hash">#</span>', t: ch.name, d: ch.desc || '' });
  return out.slice(0, 40);
}
function listHTML() {
  const r = results(); let g = '';
  if (!r.length) return '<div class="empty" style="box-shadow:none"><b>Nggak ketemu</b><span>Coba kata lain, misalnya "video" atau "website".</span></div>';
  return r.map((x) => { const head = x.g !== g ? `<div class="lbl" style="margin:12px 2px 6px">${esc(x.g)}</div>` : ''; g = x.g;
    const inner = `<span class="sr-ic">${x.ic}</span><span class="grow"><b data-notr>${esc(x.t)}</b>${x.d ? `<span class="sub clamp1" style="display:block" data-notr>${esc(x.d)}</span>` : ''}</span><span class="chev">›</span>`;
    return head + (x.h ? `<a class="mrow srow2" href="${esc(x.h)}" data-act="go">${inner}</a>` : `<button class="mrow srow2" data-act="${x.act}">${inner}</button>`); }).join('');
}
export function openSearch() {
  q = '';
  openSheet({
    title: 'Cari', noSave: true, focus: 'input[data-in=q]',
    render: () => `<input type="search" class="srch-in" data-in="q" placeholder="Cari kelas, prompt, tools, karya…" value="${esc(q)}" autocomplete="off" enterkeyhint="search"><div class="menu sr-list" id="srlist">${listHTML()}</div>`,
    input: { q(el) { q = el.value; const box = document.getElementById('srlist'); if (box) box.replaceChildren(localize(listHTML())); } },
    on: {
      go() { setTimeout(() => closeSheet(true), 0); },
      mode() { S().settings.theme.mode = isDark() ? 'light' : 'dark'; save(); applyTheme(); closeSheet(); },
    },
  });
}
export function search() { return results(); }
