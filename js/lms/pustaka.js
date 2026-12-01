// Bacaan & Tontonan: PDF/buku (bacaan) dan video lepas di luar kelas (tontonan). Bisa dicari, difilter, disimpan.
import { save, esc, page, ico, draw } from '../core.js';
import { loggedIn } from './api.js';
import { KINDS } from './config.js';
import { C, bookCover, media, refresh, needLogin, L, linkify, ago, demoBadge } from './store.js';

let cat = 'Semua', q = '', kind = 'all';
const books = () => C().books || [];
const kindOf = (b) => b.kind || 'baca';
const SAVED = '★ Disimpan';
const hits = (b, ql) => (kind === 'all' || kindOf(b) === kind) && (cat === 'Semua' || b.cat === cat || (cat === SAVED && L().saved.includes(b.id))) && (!ql || `${b.title} ${b.author} ${b.desc} ${b.cat}`.toLowerCase().includes(ql));
const listView = {
  render() {
    const all = books().filter((b) => kind === 'all' || kindOf(b) === kind), cats = ['Semua', ...new Set(all.map((b) => b.cat).filter(Boolean))];
    if (L().saved.length) cats.push(SAVED);
    if (!cats.includes(cat)) cat = 'Semua';
    const bs = books().filter((b) => hits(b, q.trim().toLowerCase()));
    return page({
      crumb: ['Bacaan & Tontonan'], title: ['Bacaan &', 'Tontonan.'], color: 'orange',
      body: `${demoBadge()}<input type="search" class="srch-in" data-in="q" placeholder="Cari judul, penulis, topik…" value="${esc(q)}" aria-label="Cari">
        <div class="chips filt">${[['all', 'Semua'], ...KINDS].map(([k, n]) => `<button class="chip ${k === kind ? 'on' : ''}" data-act="kind" data-v="${k}">${n}</button>`).join('')}</div>
        ${cats.length > 2 ? `<div class="chips filt">${cats.map((c) => `<button class="chip ${c === cat ? 'on' : ''}" data-act="cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
        <div class="bgrid" id="bgrid">${grid(bs)}</div>`,
    });
  },
  mount() { refresh(); },
  input: { q(el) { q = el.value; const g = document.getElementById('bgrid'); if (g) g.innerHTML = grid(books().filter((b) => hits(b, q.trim().toLowerCase()))); } },
  on: { cat(el) { cat = el.dataset.v; draw(); }, kind(el) { kind = el.dataset.v; cat = 'Semua'; draw(); } },
};
function grid(bs) {
  return bs.map((b) => `<a class="book" href="#/pustaka/${esc(b.id)}">${bookCover(b)}${kindOf(b) === 'tonton' ? `<span class="kbadge">${ico('play', 12, 2.6)}</span>` : ''}<b class="clamp2" data-notr>${esc(b.title)}</b><span class="sub">${esc(b.cat || '')}${L().saved.includes(b.id) ? ' · ★' : ''}</span></a>`).join('') || '<div class="empty" style="grid-column:1/-1"><b>Nggak ketemu</b><span>Coba kata lain atau kategori lain.</span></div>';
}

let reading = false;
function player(m, b) {
  if (m.kind === 'video') return `<div class="player"><video src="${esc(m.src)}" controls playsinline preload="metadata"></video></div>`;
  if (m.kind === 'frame') return `<div class="player"><iframe src="${esc(m.src)}" title="${esc(b.title)}" allow="fullscreen; picture-in-picture; autoplay" allowfullscreen loading="lazy"></iframe></div>`;
  return '';
}
const bookView = {
  render({ bid }) {
    const b = books().find((x) => x.id === bid);
    if (!b) return page({ crumb: [['Bacaan & Tontonan', '#/pustaka'], '…'], back: '#/pustaka', title: null, body: '<div class="empty"><b>Isinya nggak ketemu</b><span>Mungkin udah dihapus admin.</span></div>' });
    const saved = L().saved.includes(b.id), m = b.url ? media(b.url) : null, open = loggedIn() || b.free, watch = kindOf(b) === 'tonton';
    return page({
      crumb: [['Bacaan & Tontonan', '#/pustaka'], b.title], back: '#/pustaka', title: null,
      body: `<div class="bhero">${bookCover(b)}<div><span class="tag">${esc(b.cat || (watch ? 'Tontonan' : 'Bacaan'))}</span><h1 class="ch-t" data-notr>${esc(b.title)}</h1><div class="sub" data-notr>${esc(b.author || '')}${b.at ? ' · ' + ago(b.at) : ''}</div>
          <div class="btns bh-act">${open ? (m && !watch ? `<sakuga-button data-act="read">${reading ? 'Tutup' : 'Baca'}</sakuga-button>` : '') : `<sakuga-button data-act="login">${watch ? 'Masuk buat nonton' : 'Masuk buat baca'}</sakuga-button>`}<sakuga-button variant="secondary" data-act="save">${saved ? '★ Disimpan' : '☆ Simpan'}</sakuga-button></div></div></div>
        ${b.desc ? `<div class="card les-body" data-notr>${linkify(b.desc)}</div>` : ''}
        ${open && m && watch ? player(m, b) : ''}
        ${open && m && !watch && reading ? (m.kind === 'pdf' || m.kind === 'frame' ? `<div class="pdfv tall"><iframe src="${esc(m.src)}${m.kind === 'pdf' ? '#view=FitH' : ''}" title="${esc(b.title)}"></iframe></div>` : '') : ''}
        ${open && b.url ? `<div class="btns pdf-act"><a class="btn sm" href="${esc(b.url)}" target="_blank" rel="noopener">${ico('ext', 14, 2.4)} Buka di tab baru</a><a class="btn sm" href="${esc(b.url)}" download>${ico('download', 14, 2.4)} Unduh</a></div>${watch ? '' : '<div class="sub" style="margin:8px 4px 0">Di iPhone, kalau PDF cuma kebaca halaman pertama, tap "Buka di tab baru".</div>'}` : ''}`,
    });
  },
  mount() { refresh(); },
  unmount() { reading = false; },
  on: {
    read() { reading = !reading; draw(); if (reading) setTimeout(() => document.querySelector('.pdfv')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); },
    save(el, e, { bid }) { const s = L().saved, i = s.indexOf(bid); if (i >= 0) s.splice(i, 1); else s.push(bid); save(); draw(); },
    login() { needLogin('Isi ini buat anggota.'); },
  },
};

export default {
  id: 'pustaka', name: 'Bacaan & Tontonan', href: '/pustaka',
  routes: { '/pustaka': listView, '/pustaka/:bid': bookView },
};
