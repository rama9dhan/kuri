// Karya: showcase hasil belajar anggota (video, app, website, game buatan AI) + Tantangan dari admin.
// Data karya lewat api/karya.mjs (bukan bagian konten admin), jadi anggota bisa kirim sendiri.
import { esc, page, ico, draw, go, toast } from '../core.js';
import { trText } from '../i18n.js';
import { TRACKS, track } from './config.js';
import { api, loggedIn, isAdmin, errText, MODE } from './api.js';
import { C, refresh, needLogin, linkify, ago, demoBadge, copy, media, avHead, trackTag, activeChallenges, dueText } from './store.js';
import { formSheet } from './admin.js';

let K = null, ME = '', loadingK = null, filt = 'new', chF = '';
export function loadKarya(force = false) {
  if (loadingK) return loadingK;
  if (K && !force) return Promise.resolve(K);
  loadingK = api.karya().then((r) => { K = r.items || []; ME = r.me || ''; draw(); return K; })
    .catch((e) => { console.warn('karya', e); K = K || []; return K; }).finally(() => { loadingK = null; });
  return loadingK;
}
export const karyaList = () => K || [];
const isImg = (u) => /\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i.test(u || '') || /blob\.vercel-storage\.com\/.+\.(png|jpe?g|webp|gif)/i.test(u || '');
function kCover(k, size = 'wide') {
  const t = track(k.track);
  if (k.img) return `<span class="cover ${size}" style="--cc:${esc(t?.color || '#b8b3ff')}"><img src="${esc(k.img)}" alt="" loading="lazy"></span>`;
  return `<span class="cover ${size}" style="--cc:${esc(t?.color || '#b8b3ff')}" aria-hidden="true"><b data-notr>${esc(t?.glyph || (k.title || '?').slice(0, 1))}</b></span>`;
}
const card = (k) => `<a class="card kcard" href="#/karya/${esc(k.id)}">${kCover(k)}${k.pick ? `<span class="kpick">${ico('star', 12, 2.6)} Pilihan</span>` : ''}<b class="clamp2" data-notr>${esc(k.title)}</b>
  <span class="kby">${avHead(k.av, 22, k.name)}<span class="grow clamp1" data-notr>${esc(k.name || '')}</span><span class="klike${(k.likes || []).includes(ME) ? ' on' : ''}">${ico('heart', 13, 2.4)} ${k.likeN || 0}</span></span></a>`;

function chCard(c, full = false) {
  const n = karyaList().filter((k) => k.ch === c.id).length;
  return `<div class="card chal">${full ? '' : '<span class="lbl">Tantangan</span>'}<span class="pr-top">${trackTag(c.track)}<span class="tag">${esc(dueText(c.due))}</span></span>
    <b class="chal-t" data-notr>${esc(c.title)}</b>${c.brief ? `<div class="sub${full ? '' : ' clamp2'}" data-notr>${linkify(c.brief)}</div>` : ''}
    ${c.prize && full ? `<div class="sub">${ico('star', 12, 2.4)} <span data-notr>${esc(c.prize)}</span></div>` : ''}
    <div class="btns chal-act"><sakuga-button data-act="submit" data-ch="${esc(c.id)}">Kirim karya</sakuga-button><button class="btn sm" data-act="chf" data-ch="${esc(c.id)}">${n} karya masuk</button></div></div>`;
}

export function openSubmit(ch = '') {
  if (!loggedIn()) { needLogin('Masuk dulu buat kirim karya.'); return; }
  const chs = activeChallenges();
  formSheet({
    title: 'Kirim karya',
    fields: [
      { k: 'title', label: 'Judul karya', req: true, max: 80 },
      { k: 'track', label: 'Jalur', type: 'select', opts: TRACKS.map((t) => [t.id, t.name]) },
      { k: 'url', label: 'Link karya (YouTube, TikTok, Drive, website, itch.io…)', type: 'url' },
      { k: 'img', label: 'Gambar sampul / screenshot', type: 'url', upload: 'image/*' },
      { k: 'tool', label: 'Pakai tool apa aja? (mis. Claude, Kling, Suno)', max: 80 },
      { k: 'desc', label: 'Cerita singkat prosesnya', type: 'textarea', rows: 4 },
      { k: 'prompt', label: 'Prompt yang dipakai (opsional, biar yang lain bisa belajar)', type: 'textarea', rows: 4 },
      ...(chs.length ? [{ k: 'ch', label: 'Ikut tantangan', type: 'select', opts: [['', 'Nggak ikut'], ...chs.map((c) => [c.id, c.title, 1])] }] : []),
    ],
    value: { track: chs.find((c) => c.id === ch)?.track || 'video', ch },
    onSave: async (v) => {
      if (!v.url && !v.img) { toast('Tempel link karya atau gambar dulu'); return false; }
      try { const r = await api.postKarya(v); K = [r.item, ...(K || [])]; toast('Karya terkirim ✓'); window.KuraFX?.stamp?.('Keren!'); setTimeout(() => go('/karya/' + r.item.id), 50); return true; }
      catch (e) { toast(errText(e)); return false; }
    },
  });
}

const listView = {
  render() {
    const chs = activeChallenges();
    let ks = karyaList();
    if (chF) ks = ks.filter((k) => k.ch === chF);
    else if (filt === 'pick') ks = ks.filter((k) => k.pick);
    else if (filt === 'top') ks = [...ks].sort((a, b) => (b.likeN || 0) - (a.likeN || 0));
    else if (filt === 'mine') ks = ks.filter((k) => k.by === ME);
    else if (filt !== 'new') ks = ks.filter((k) => k.track === filt);
    const ch = chF && (C().challenges || []).find((c) => c.id === chF);
    const opts = [['new', 'Terbaru'], ['top', 'Paling disukai'], ['pick', '★ Pilihan'], ...(loggedIn() ? [['mine', 'Punyaku']] : []), ...TRACKS.map((t) => [t.id, t.name])];
    return page({
      crumb: ['Karya'], title: ['Karya.', 'Hasil belajar komunitas.'], color: 'pink',
      body: `${demoBadge()}
        ${ch ? `<div class="banner view"><b>Karya tantangan:</b> <span data-notr>${esc(ch.title)}</span> <button class="link" style="padding:0 0 0 4px;font-size:13px" data-act="chx">Lihat semua</button></div>` : chs.slice(0, 1).map((c) => chCard(c)).join('')}
        <sakuga-button data-act="submit" style="margin:4px 0 14px">+ Kirim karya kamu</sakuga-button>
        ${ch ? '' : `<div class="chips filt">${opts.map(([k, n]) => `<button class="chip ${k === filt ? 'on' : ''}" data-act="f" data-v="${k}">${esc(n)}</button>`).join('')}</div>`}
        ${K == null ? '<div class="sub center" style="padding:24px">Memuat…</div>' : `<div class="kgrid">${ks.map(card).join('') || '<div class="empty" style="grid-column:1/-1"><b>Belum ada karya di sini</b><span>Jadi yang pertama kirim!</span></div>'}</div>`}`,
    });
  },
  mount() { refresh(); loadKarya(true); },
  on: {
    f(el) { filt = el.dataset.v; draw(); },
    chf(el) { chF = el.dataset.ch; draw(); },
    chx() { chF = ''; draw(); },
    submit(el) { openSubmit(el.dataset.ch || ''); },
  },
};

function preview(k) {
  if (k.url) {
    const m = media(k.url);
    if (m?.kind === 'frame') return `<div class="player"><iframe src="${esc(m.src)}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
    if (m?.kind === 'video') return `<div class="player"><video src="${esc(m.src)}" controls playsinline preload="metadata"></video></div>`;
    if (isImg(k.url)) return `<img class="out-img" src="${esc(k.url)}" alt="">`;
  }
  return k.img ? `<img class="out-img" src="${esc(k.img)}" alt="">` : kCover(k, 'hero');
}
let dropArm = false;
const detailView = {
  render({ kid }) {
    const k = karyaList().find((x) => x.id === kid);
    if (!k) return page({ crumb: [['Karya', '#/karya'], '…'], back: '#/karya', title: null, body: K == null ? '<div class="sub center" style="padding:24px">Memuat…</div>' : '<div class="empty"><b>Karyanya nggak ketemu</b><span>Mungkin udah dihapus.</span></div>' });
    const liked = (k.likes || []).includes(ME), mine = k.by === ME, ch = k.ch && (C().challenges || []).find((c) => c.id === k.ch);
    const m = k.url && media(k.url), embeds = m && (m.kind === 'frame' || m.kind === 'video');
    return page({
      crumb: [['Karya', '#/karya'], k.title], back: '#/karya', title: null,
      body: `${preview(k)}
        <div class="lab-h">${trackTag(k.track)}${k.pick ? ` <span class="tag">${ico('star', 11, 2.6)} Pilihan</span>` : ''}${ch ? ` <span class="tag" data-notr>${esc(ch.title)}</span>` : ''}<h1 class="ch-t" data-notr>${esc(k.title)}</h1>
          <span class="kby big">${avHead(k.av, 30, k.name)}<span class="grow"><b data-notr>${esc(k.name || '')}</b><span class="sub" style="display:block">${ago(k.at)}</span></span></span></div>
        <div class="btns kact"><sakuga-button data-act="like" ${liked ? '' : 'variant="secondary"'}>${ico('heart', 14, 2.4)} ${liked ? 'Disukai' : 'Suka'} · ${k.likeN || 0}</sakuga-button>${k.url && !embeds ? `<a class="btn" href="${esc(k.url)}" target="_blank" rel="noopener noreferrer">${ico('ext', 14, 2.4)} Buka karya</a>` : k.url ? `<button class="btn" data-act="copyl" data-u="${esc(k.url)}">${ico('copy', 14, 2.4)} Salin link</button>` : ''}</div>
        ${k.tool ? `<div class="lbl sec">Tools</div><div class="chips">${k.tool.split(/\s*[,+&]\s*/).filter(Boolean).map((t) => `<span class="chip static" data-notr>${esc(t)}</span>`).join('')}</div>` : ''}
        ${k.desc ? `<div class="lbl sec">Proses</div><div class="card les-body" data-notr>${linkify(k.desc)}</div>` : ''}
        ${k.prompt ? `<div class="lbl sec row"><span>Prompt</span><button class="link sm" data-act="cpp">Salin</button></div><div class="card ptext" data-notr>${esc(k.prompt)}</div>` : ''}
        <div class="sub" style="margin:14px 4px 0">Kasih feedback di <a href="#/chat/proyek">#proyek</a> biar makin jago bareng.</div>
        ${isAdmin() ? `<sakuga-button variant="secondary" style="margin-top:18px" data-act="pick">${k.pick ? 'Lepas dari Pilihan' : '★ Jadikan Pilihan'}</sakuga-button>` : ''}
        ${mine || isAdmin() ? `<sakuga-button class="danger" variant="secondary" style="margin-top:10px" data-act="drop">${dropArm ? 'Tap lagi buat hapus' : 'Hapus karya'}</sakuga-button>` : ''}`,
    });
  },
  mount() { refresh(); if (K == null) loadKarya(); },
  unmount() { dropArm = false; },
  on: {
    async like(el, e, { kid }) {
      if (!loggedIn()) { needLogin('Masuk dulu buat kasih suka.'); return; }
      const k = karyaList().find((x) => x.id === kid); if (!k) return;
      const on = !(k.likes || []).includes(ME);
      k.likes = (k.likes || []).filter((x) => x !== ME); if (on) k.likes.push(ME); k.likeN = k.likes.length; draw();
      if (on) window.KuraFX?.stamp?.('♥');
      try { const r = await api.likeKarya(kid, on); Object.assign(k, r.item); draw(); } catch (er) { toast(errText(er)); loadKarya(true); }
    },
    async pick(el, e, { kid }) { const k = karyaList().find((x) => x.id === kid); try { const r = await api.pickKarya(kid, !k.pick); Object.assign(k, r.item); toast(k.pick ? 'Masuk Pilihan ★' : 'Dilepas'); draw(); } catch (er) { toast(errText(er)); } },
    async drop(el, e, { kid }) {
      if (!dropArm) { dropArm = true; draw(); setTimeout(() => { dropArm = false; }, 3000); return; }
      dropArm = false;
      try { await api.dropKarya(kid); K = karyaList().filter((x) => x.id !== kid); toast('Karya dihapus'); go('/karya'); } catch (er) { toast(errText(er)); }
    },
    copyl(el) { copy(el.dataset.u); },
    cpp(el, e, { kid }) { const k = karyaList().find((x) => x.id === kid); if (k) copy(k.prompt); },
  },
};
export default {
  id: 'karya', name: 'Karya', href: '/karya',
  routes: { '/karya': listView, '/karya/:kid': detailView },
};
