// Lab AI: tiga rak buat praktik.
//   Prompt   → resep prompt siap salin, per jalur skill (koleksi "prompts")
//   AI Tools → direktori tools AI yang dipakai komunitas, dengan harga & tips (koleksi "aitools")
//   File     → template, starter kit, aset, script yang bisa diunduh (koleksi "assets")
import { esc, page, ico, draw } from '../core.js';
import { loggedIn } from './api.js';
import { trText } from '../i18n.js';
import { TRACKS, TOOL_CATS, FILE_CATS, track } from './config.js';
import { C, bookCover, refresh, needLogin, linkify, ago, demoBadge, copy, media, trackTag } from './store.js';

let seg = 'prompts', tr = 'all', cat = 'Semua', q = '';
const SEGS = [['prompts', 'Prompt'], ['aitools', 'AI Tools'], ['assets', 'File']];
const list = () => C()[seg] || [];
const hay = (x) => `${x.title} ${x.desc || ''} ${x.text || ''} ${x.tool || ''} ${x.cat || ''} ${track(x.track)?.name || ''}`.toLowerCase();
const match = (x, ql) => (tr === 'all' || x.track === tr) && (cat === 'Semua' || x.cat === cat) && (!ql || hay(x).includes(ql));
const toolIco = (t, cls = '') => `<span class="tl-ic${cls}" style="--cc:${esc(t.color || '#a8d8ff')}" data-notr>${esc((t.title || '?').slice(0, 1))}</span>`;
export const findTool = (name) => (C().aitools || []).find((t) => name && t.title.toLowerCase() === String(name).toLowerCase());

function items(ql) {
  const xs = list().filter((x) => match(x, ql));
  if (!xs.length) return '<div class="empty" style="grid-column:1/-1"><b>Belum ada isinya</b><span>Coba filter lain, atau usulin di chat.</span></div>';
  if (seg === 'prompts') return xs.map((p) => `<a class="card prow" href="#/lab/${esc(p.id)}"><span class="pr-top">${trackTag(p.track)}${p.tool ? `<span class="tag" data-notr>${esc(p.tool)}</span>` : ''}</span><b data-notr>${esc(p.title)}</b><span class="pr-txt clamp2" data-notr>${loggedIn() || p.free ? esc(p.text || '') : trText('Masuk buat lihat isi prompt')}</span></a>`).join('');
  if (seg === 'aitools') return xs.map((t) => `<a class="mrow toolrow" href="#/lab/${esc(t.id)}">${toolIco(t)}<span class="grow"><b data-notr>${esc(t.title)}</b><span class="sub clamp2" style="display:block" data-notr>${esc(t.desc || '')}</span></span><span class="tag">${esc(t.price || '')}</span></a>`).join('');
  return xs.map((a) => `<a class="book" href="#/lab/${esc(a.id)}">${bookCover({ ...a, author: [a.cat, a.ver].filter(Boolean).join(' · ') })}<b class="clamp2" data-notr>${esc(a.title)}</b><span class="sub">${esc(a.cat || '')}${a.track ? ' · ' + esc(track(a.track)?.name || '') : ''}</span></a>`).join('');
}
const wrapCls = () => (seg === 'assets' ? 'bgrid' : seg === 'aitools' ? 'menu' : 'pgrid');

const listView = {
  render() {
    const ql = q.trim().toLowerCase(), cats = seg === 'aitools' ? TOOL_CATS : seg === 'assets' ? FILE_CATS : null;
    return page({
      crumb: ['Lab AI'], title: ['Lab AI.', 'Prompt, tools, file.'], color: 'green',
      body: `${demoBadge()}<div class="seg2 seg3" role="tablist">${SEGS.map(([k, n]) => `<button class="${seg === k ? 'on' : ''}" data-act="seg" data-v="${k}"><span>${n}</span> <small>${(C()[k] || []).length}</small></button>`).join('')}</div>
        <input type="search" class="srch-in" data-in="q" placeholder="${seg === 'prompts' ? 'Cari prompt…' : seg === 'aitools' ? 'Cari tool AI…' : 'Cari file…'}" value="${esc(q)}" aria-label="Cari">
        ${seg !== 'aitools' ? `<div class="chips filt">${[['all', 'Semua jalur'], ...TRACKS.map((t) => [t.id, t.name])].map(([k, n]) => `<button class="chip ${k === tr ? 'on' : ''}" data-act="tr" data-v="${k}">${esc(n)}</button>`).join('')}</div>` : ''}
        ${cats ? `<div class="chips filt">${['Semua', ...cats].map((c) => `<button class="chip ${c === cat ? 'on' : ''}" data-act="cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
        ${seg === 'prompts' ? '<div class="sub lab-hint">Salin, ganti bagian [dalam kurung], tempel ke tool-nya. Punya prompt jago? Share di Karya.</div>' : ''}
        <div class="${wrapCls()}" id="labgrid">${items(ql)}</div>`,
    });
  },
  mount() { refresh(); },
  input: { q(el) { q = el.value; const g = document.getElementById('labgrid'); if (g) g.innerHTML = items(q.trim().toLowerCase()); } },
  on: {
    seg(el) { seg = el.dataset.v; cat = 'Semua'; draw(); },
    tr(el) { tr = el.dataset.v; draw(); },
    cat(el) { cat = el.dataset.v; draw(); },
  },
};

function outPreview(url) {
  const m = media(url || ''); if (!m) return '';
  if (m.kind === 'frame') return `<div class="player"><iframe src="${esc(m.src)}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  if (m.kind === 'video') return `<div class="player"><video src="${esc(m.src)}" controls playsinline preload="metadata"></video></div>`;
  if (/\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i.test(url)) return `<img class="out-img" src="${esc(url)}" alt="" loading="lazy">`;
  return `<a class="card linkc" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ico('ext', 20, 2.2)}<span class="grow"><b>Lihat contoh hasil</b><span class="sub" data-notr>${esc(url.replace(/^https?:\/\//, '').slice(0, 60))}</span></span><span class="chev">›</span></a>`;
}

const detailView = {
  render({ id }) {
    const all = { prompts: C().prompts, aitools: C().aitools, assets: C().assets };
    const kind = Object.keys(all).find((k) => (all[k] || []).some((x) => x.id === id)), a = kind && all[kind].find((x) => x.id === id);
    const back = '#/lab';
    if (!a) return page({ crumb: [['Lab AI', back], '…'], back, title: null, body: '<div class="empty"><b>Nggak ketemu</b><span>Mungkin udah dihapus admin.</span></div>' });
    const open = loggedIn() || a.free;
    if (kind === 'prompts') {
      const t = findTool(a.tool);
      return page({
        crumb: [['Lab AI', back], a.title], back, title: null,
        body: `<div class="lab-h">${trackTag(a.track)}${a.tool ? ` <span class="tag" data-notr>${esc(a.tool)}</span>` : ''}<h1 class="ch-t" data-notr>${esc(a.title)}</h1>${a.desc ? `<div class="sub" data-notr>${linkify(a.desc)}</div>` : ''}</div>
          ${open ? `<div class="card ptext" data-notr>${esc(a.text || '')}</div>
            <div class="btns pdf-act"><sakuga-button data-act="cp">${ico('copy', 14, 2.4)} Salin prompt</sakuga-button>${t?.url ? `<a class="btn sm" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">${ico('ext', 14, 2.4)} Buka <span data-notr>${esc(t.title)}</span></a>` : ''}</div>
            ${a.tips ? `<div class="lbl sec">Tips</div><div class="card les-body" data-notr>${linkify(a.tips)}</div>` : ''}
            ${a.out ? `<div class="lbl sec">Contoh hasil</div>${outPreview(a.out)}` : ''}`
            : `<div class="card lockc"><div class="ch-in"><span class="lr-ic big">${ico('lock', 22, 2.4)}</span><div class="sub" style="margin-top:8px">Isi prompt ini khusus anggota.</div><sakuga-button data-act="login" style="margin-top:14px">Masuk buat lihat</sakuga-button></div></div>`}`,
      });
    }
    if (kind === 'aitools') {
      const ps = (C().prompts || []).filter((p) => p.tool && p.tool.toLowerCase() === a.title.toLowerCase());
      return page({
        crumb: [['Lab AI', back], a.title], back, title: null,
        body: `<div class="bhero">${toolIco(a, ' big')}<div><span class="tag">${esc(a.cat || 'Tool')}</span>${a.price ? ` <span class="tag">${esc(a.price)}</span>` : ''}
            <h1 class="ch-t" data-notr>${esc(a.title)}</h1>
            <div class="btns bh-act">${a.url ? `<a class="btn" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${ico('ext', 14, 2.4)} Buka situs</a>` : ''}</div></div></div>
          ${a.desc ? `<div class="card les-body" data-notr>${linkify(a.desc)}</div>` : ''}
          ${a.tips ? `<div class="lbl sec">Tips dari komunitas</div><div class="card les-body" data-notr>${linkify(a.tips)}</div>` : ''}
          ${ps.length ? `<div class="lbl sec">Prompt buat tool ini</div><div class="pgrid">${ps.map((p) => `<a class="card prow" href="#/lab/${esc(p.id)}"><span class="pr-top">${trackTag(p.track)}</span><b data-notr>${esc(p.title)}</b></a>`).join('')}</div>` : ''}`,
      });
    }
    return page({
      crumb: [['Lab AI', back], a.title], back, title: null,
      body: `<div class="bhero">${bookCover({ ...a, author: a.cat || '' })}<div>
          <span class="tag">${esc(a.cat || 'File')}</span>${a.track ? ' ' + trackTag(a.track) : ''}${a.ver ? ` <span class="tag" data-notr>${esc(a.ver)}</span>` : ''}
          <h1 class="ch-t" data-notr>${esc(a.title)}</h1><div class="sub">${a.at ? trText('Ditambah') + ' ' + ago(a.at) : ''}</div>
          <div class="btns bh-act">${open ? (a.url ? `<a class="btn" href="${esc(a.url)}" target="_blank" rel="noopener" download>${ico('download', 14, 2.4)} Unduh</a>` : '<span class="sub"><b class="warn">Belum ada file.</b> Admin belum mengunggah.</span>') : '<sakuga-button data-act="login">Masuk buat unduh</sakuga-button>'}</div></div></div>
        ${a.desc ? `<div class="card les-body" data-notr>${linkify(a.desc)}</div>` : ''}
        ${open && a.how ? `<div class="lbl sec">Cara pakai</div><div class="card les-body" data-notr>${linkify(a.how)}</div>` : ''}
        ${open && a.url ? `<div class="btns pdf-act"><button class="btn sm" data-act="copyl" data-u="${esc(a.url)}">${ico('copy', 14, 2.4)} Salin link</button></div>` : ''}`,
    });
  },
  mount() { refresh(); },
  on: {
    login() { needLogin('Isi ini buat anggota.'); },
    copyl(el) { copy(el.dataset.u); },
    cp(el, e, { id }) { const p = (C().prompts || []).find((x) => x.id === id); if (p) { copy(p.text || ''); window.KuraFX?.stamp?.('Copy!'); } },
  },
};

export function openLab(s, t = 'all') { seg = s; tr = t; cat = 'Semua'; q = ''; }
export default {
  id: 'lab', name: 'Lab AI', href: '/lab',
  routes: { '/lab': listView, '/lab/:id': detailView },
};
