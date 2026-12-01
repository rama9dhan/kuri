// Kelas: daftar kelas → isi kelas (modul & pelajaran) → pemutar pelajaran (video / PDF / bacaan / link).
import { S, save, esc, page, ico, draw, go, toast, skTabs } from '../core.js';
import { loggedIn, MODE } from './api.js';
import { TRACKS, track } from './config.js';
import { trackTag } from './store.js';
import { courses, courseById, lessonsOf, findLesson, isDone, setDone, pct, canOpen, nextLesson, cover, pbar, typeIco, lockIco, TYPE, LEVELS, linkify, media, refresh, needLogin, L, demoBadge } from './store.js';

let level = 'Semua', trk = 'all';
export function setTrack(t) { trk = t || 'all'; level = 'Semua'; }
const listView = {
  render() {
    const all = courses(), inTrack = all.filter((c) => trk === 'all' || c.track === trk), cs = inTrack.filter((c) => level === 'Semua' || c.level === level);
    const lv = ['Semua', ...LEVELS.filter((l) => inTrack.some((c) => c.level === l))];
    const tks = [['all', 'Semua jalur'], ...TRACKS.filter((t) => all.some((c) => c.track === t.id)).map((t) => [t.id, t.name])];
    const t = track(trk);
    return page({
      crumb: ['Kelas'], title: ['Kelas', 'Belajar pelan-pelan.'], color: 'purple',
      body: `${demoBadge()}${tks.length > 2 ? `<div class="chips filt">${tks.map(([k, n]) => `<button class="chip ${k === trk ? 'on' : ''}" data-act="tk" data-v="${esc(k)}">${esc(n)}</button>`).join('')}</div>` : ''}
        ${lv.length > 2 ? `<div class="chips filt">${lv.map((l) => `<button class="chip ${l === level ? 'on' : ''}" data-act="lv" data-v="${esc(l)}">${esc(l)}</button>`).join('')}</div>` : ''}
        ${t ? `<div class="card trk-h" style="--tc:${esc(t.color)}"><span class="trk-g" data-notr>${esc(t.glyph)}</span><span class="grow"><b>${esc(t.name)}</b><span class="sub" style="display:block">${esc(t.desc)}</span></span></div>` : ''}
        <div class="stack">${cs.map((c) => { const ls = lessonsOf(c), p = pct(c); return `<a class="card lcard" href="#/kelas/${esc(c.id)}">${cover(c, 'md')}<span class="grow"><span class="lc-top">${trackTag(c.track)}<span class="tag">${esc(c.level || 'Kelas')}</span>${c.published === false ? '<span class="tag draft">Draf</span>' : ''}</span><b data-notr>${esc(c.title)}</b><span class="sub clamp2" data-notr>${esc(c.desc || '')}</span><span class="sub lc-meta">${ls.length} pelajaran${loggedIn() ? ` · ${p}% selesai` : ls.some((l) => l.free) ? ' · ada preview gratis' : ''}</span>${loggedIn() ? pbar(p) : ''}</span></a>`; }).join('') || '<div class="empty"><b>Belum ada kelas di sini</b><span>Admin lagi nyiapin. Coba jalur atau level lain.</span></div>'}</div>`,
    });
  },
  mount() { refresh(); },
  on: { lv(el) { level = el.dataset.v; draw(); }, tk(el) { trk = el.dataset.v; level = 'Semua'; draw(); } },
};

const courseView = {
  render({ cid }) {
    const c = courseById(cid);
    if (!c) return page({ crumb: [['Kelas', '#/kelas'], '…'], back: '#/kelas', title: ['', ''], body: '<div class="empty"><b>Kelasnya nggak ketemu</b><span>Mungkin udah dihapus admin.</span></div>' });
    const ls = lessonsOf(c), p = pct(c), nx = nextLesson(c);
    return page({
      crumb: [['Kelas', '#/kelas'], c.title], back: '#/kelas', title: null,
      body: `<div class="card chero">${cover(c, 'hero')}<div class="ch-in"><span class="lc-top">${trackTag(c.track)}<span class="tag">${esc(c.level || 'Kelas')}</span><span class="tag">${ls.length} pelajaran</span></span><h1 class="ch-t" data-notr>${esc(c.title)}</h1><div class="sub" data-notr>${linkify(c.desc || '')}</div>
          ${loggedIn() ? `<div class="ch-p"><span>${p}% selesai</span>${pbar(p)}</div>` : ''}
          ${nx ? `<sakuga-button data-act="start" style="margin-top:14px">${p > 0 && p < 100 ? 'Lanjut: ' : p === 100 ? 'Ulang dari awal' : 'Mulai kelas'}${p > 0 && p < 100 ? `<span data-notr>${esc(nx.title)}</span>` : ''}</sakuga-button>` : ''}
          ${!loggedIn() ? '<div class="sub" style="margin-top:10px">Pelajaran bertanda <b>Gratis</b> bisa ditonton tanpa masuk.</div>' : ''}</div></div>
        ${(c.modules || []).map((m, mi) => `<div class="lbl sec">Modul ${mi + 1} · <span data-notr>${esc(m.title)}</span></div><div class="menu">${(m.lessons || []).map((l) => lessonRow(c, l)).join('') || '<div class="mrow muted">Belum ada pelajaran</div>'}</div>`).join('')}`,
    });
  },
  mount() { refresh(); },
  on: {
    start(el, e, { cid }) { const c = courseById(cid), nx = nextLesson(c); if (nx) go(`/kelas/${cid}/${nx.id}`); },
    locked() { needLogin('Pelajaran ini buat anggota.'); },
  },
};
function lessonRow(c, l, cur = '') {
  const open = canOpen(l), done = isDone(l.id);
  const lead = done ? `<span class="lr-ic done">${ico('check', 15, 3)}</span>` : `<span class="lr-ic">${open ? typeIco(l.type, 15) : lockIco(14)}</span>`;
  const inner = `${lead}<span class="grow"><span class="lr-t" data-notr>${esc(l.title)}</span><span class="sub"><span>${esc((TYPE[l.type] || TYPE.text)[1])}</span>${l.dur ? ' · <span data-notr>' + esc(l.dur) + '</span>' : ''}${l.free && !loggedIn() ? ' · <b class="free">Gratis</b>' : ''}</span></span>${l.id === cur ? '<span class="st">Diputar</span>' : '<span class="chev">›</span>'}`;
  return open ? `<a class="mrow lrow${l.id === cur ? ' cur' : ''}${done ? ' is-done' : ''}" data-lid="${esc(l.id)}" href="#/kelas/${esc(c.id)}/${esc(l.id)}">${inner}</a>` : `<button class="mrow lrow locked" data-act="locked">${inner}</button>`;
}

function player(l) {
  const m = media(l.url || '');
  if (l.type === 'text' || !m) return '';
  if (m.kind === 'frame') return `<div class="player"><iframe src="${esc(m.src)}" title="${esc(l.title)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  if (m.kind === 'video') return `<div class="player"><video id="vid" src="${esc(m.src)}" controls playsinline preload="metadata"${l.poster ? ` poster="${esc(l.poster)}"` : ''}></video></div>`;
  if (m.kind === 'pdf') return `<div class="pdfv"><iframe src="${esc(m.src)}#view=FitH" title="${esc(l.title)}" loading="lazy"></iframe></div><div class="btns pdf-act"><a class="btn sm" href="${esc(m.src)}" target="_blank" rel="noopener">${ico('ext', 14, 2.4)} Buka layar penuh</a><a class="btn sm" href="${esc(m.src)}" download>${ico('download', 14, 2.4)} Unduh</a></div>`;
  return `<a class="card linkc" href="${esc(m.src)}" target="_blank" rel="noopener noreferrer">${ico('ext', 20, 2.2)}<span class="grow"><b>Buka materi</b><span class="sub" data-notr>${esc(m.src.replace(/^https?:\/\//, '').slice(0, 60))}</span></span><span class="chev">›</span></a>`;
}
const lessonView = {
  render({ cid, lid }) {
    const c = courseById(cid), l = c && findLesson(c, lid);
    if (!l) return page({ crumb: [['Kelas', '#/kelas'], '…'], back: '#/kelas/' + cid, title: null, body: '<div class="empty"><b>Pelajarannya nggak ketemu</b><span>Mungkin udah dipindah.</span></div>' });
    const ls = lessonsOf(c), i = ls.findIndex((x) => x.id === lid), prev = ls[i - 1], next = ls[i + 1];
    if (!canOpen(l)) return page({ crumb: [['Kelas', '#/kelas'], [c.title, '#/kelas/' + cid]], back: '#/kelas/' + cid, title: null,
      body: `<div class="card lockc">${cover(c, 'hero')}<div class="ch-in"><span class="lr-ic big">${lockIco(22)}</span><h1 class="ch-t" data-notr>${esc(l.title)}</h1><div class="sub">Pelajaran ini khusus anggota. Masuk pakai email yang kamu daftarkan buat lanjut nonton.</div><sakuga-button data-act="login" style="margin-top:14px">Masuk buat nonton</sakuga-button></div></div>` });
    if (L().last?.l !== lid || L().last?.c !== cid) { L().last = { c: cid, l: lid, at: Date.now() }; save(); }
    const done = isDone(lid), note = L().notes[lid] || '';
    return page({
      crumb: [['Kelas', '#/kelas'], [c.title, '#/kelas/' + cid]], back: '#/kelas/' + cid, title: null,
      body: `${player(l)}
        <div class="les-h"><span class="sub">${esc(l.mod || '')} · ${i + 1}/${ls.length}</span><h1 class="ch-t" data-notr>${esc(l.title)}</h1></div>
        ${l.body ? `<div class="card les-body" data-notr>${linkify(l.body)}</div>` : ''}
        <button class="card donebtn${done ? ' on' : ''}" id="donebtn" data-act="done" aria-pressed="${done}"><span class="lr-ic${done ? ' done' : ''}">${ico('check', 16, 3)}</span><span class="grow"><b>${done ? 'Udah selesai' : 'Tandai selesai'}</b><span class="sub">${done ? 'Tap buat batalin' : 'Progres kelas ikut naik'}</span></span></button>
        <div class="btns navl">${prev ? `<a class="btn sm" href="#/kelas/${esc(cid)}/${esc(prev.id)}">‹ Sebelumnya</a>` : '<span></span>'}${next ? `<a class="btn sm nx" href="#/kelas/${esc(cid)}/${esc(next.id)}">Berikutnya ›</a>` : `<a class="btn sm nx" href="#/kelas/${esc(cid)}">Selesai kelas ✓</a>`}</div>
        <div class="lbl sec">Catatan pribadi</div>
        <textarea class="les-note" data-in="note" rows="4" placeholder="Tulis catatan buat diri sendiri (cuma kesimpen di perangkat ini)">${esc(note)}</textarea>
        <div class="lbl sec">Isi kelas · ${pct(c)}%</div>
        <div class="menu" id="lesslist">${ls.map((x) => lessonRow(c, x, lid)).join('')}</div>`,
    });
  },
  mount(root, { lid }) {
    const v = root.querySelector('#vid'); if (!v) return;
    const pos = (S().lms.pos ||= {});
    v.addEventListener('loadedmetadata', () => { const t = pos[lid]; if (t && t < v.duration - 5) v.currentTime = t; }, { once: true });
    let last = 0;
    v.addEventListener('timeupdate', () => { if (Date.now() - last > 4000) { last = Date.now(); pos[lid] = Math.floor(v.currentTime); save(); } });
    v.addEventListener('ended', () => { pos[lid] = 0; save(); if (!isDone(lid)) { markDone(lid, true); toast('Pelajaran selesai ✓'); } });
  },
  unmount() { const v = document.getElementById('vid'); if (v) try { v.pause(); } catch {} },
  input: { note(el, e, { lid }) { const n = L().notes; if (el.value.trim()) n[lid] = el.value; else delete n[lid]; save(); } },
  on: {
    done(el, e, { lid }) { markDone(lid, !isDone(lid)); if (isDone(lid)) window.KuraFX?.stamp?.('Selesai'); },
    locked() { needLogin('Pelajaran ini buat anggota.'); },
    login() { needLogin(); },
  },
};
// Ganti status tanpa gambar ulang halaman, biar video yang lagi diputar nggak ke-reset.
function markDone(lid, on) {
  setDone(lid, on);
  const b = document.getElementById('donebtn');
  if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('.lr-ic').classList.toggle('done', on); b.querySelector('b').textContent = on ? 'Udah selesai' : 'Tandai selesai'; b.querySelector('.sub').textContent = on ? 'Tap buat batalin' : 'Progres kelas ikut naik'; }
  const row = document.querySelector(`#lesslist [data-lid="${CSS.escape(lid)}"]`); if (row) row.classList.toggle('is-done', on);
}

export default {
  id: 'kelas', name: 'Kelas', href: '/kelas',
  routes: { '/kelas': listView, '/kelas/:cid': courseView, '/kelas/:cid/:lid': lessonView },
};
