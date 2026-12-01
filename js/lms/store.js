// Data LMS di perangkat: salinan konten terakhir (biar kebuka offline), progres belajar, catatan, simpanan.
import { S, save, draw, esc, ico, toast } from '../core.js';
import { buildGrid, toSVGHead, toSVGSized } from '../design/character.js';
import { getLang, trText } from '../i18n.js';
import { api, MODE, loggedIn, me, patchMe, session, viewAs } from './api.js';
import { track } from './config.js';

export const lmsDefaults = () => ({ cache: null, progress: {}, last: null, notes: {}, saved: [], seen: {}, cacheAt: 0 });
export const L = () => S().lms;
const EMPTY = () => ({ courses: [], books: [], assets: [], prompts: [], aitools: [], challenges: [], anns: [], events: [], channels: [] });
export const C = () => ({ ...EMPTY(), ...(L().cache || {}) });

let loading = null;
export function refresh(force = false) {
  if (loading) return loading;
  if (!force && L().cache && Date.now() - L().cacheAt < 60e3) return Promise.resolve(L().cache);
  loading = api.content().then((c) => {
    const changed = JSON.stringify(c) !== JSON.stringify(L().cache);
    L().cache = c; L().cacheAt = Date.now(); save();
    if (changed) draw();
    return c;
  }).catch((e) => { console.warn('content', e); return L().cache; }).finally(() => { loading = null; });
  return loading;
}

/* ---------- kelas & progres ---------- */
export const courses = () => C().courses.filter((c) => c.published !== false || me()?.role === 'admin');
export const courseById = (id) => C().courses.find((c) => c.id === id);
export const lessonsOf = (c) => (c?.modules || []).flatMap((m) => (m.lessons || []).map((l) => ({ ...l, mod: m.title })));
export const findLesson = (c, lid) => lessonsOf(c).find((l) => l.id === lid);
export const isDone = (lid) => (L().progress[lid] || 0) > 0;
export function pct(c) { const ls = lessonsOf(c); if (!ls.length) return 0; return Math.round((ls.filter((l) => isDone(l.id)).length / ls.length) * 100); }
export const canOpen = (l) => loggedIn() || !!l?.free;
let pushT = null, pushQ = {};
export function setDone(lid, on) {
  // Selesai = waktu (positif). Batal = waktu negatif, biar perangkat lain tahu mana yang lebih baru.
  L().progress[lid] = on ? Date.now() : -Date.now();
  save();
  if (loggedIn()) { clearTimeout(pushT); pushQ[lid] = L().progress[lid]; pushT = setTimeout(() => { const q = pushQ; pushQ = {}; api.updateMe({ progress: q }).catch(() => {}); }, 600); }
}
export function nextLesson(c) { const ls = lessonsOf(c); return ls.find((l) => !isDone(l.id)) || ls[0]; }
export function resume() {
  const lst = L().last; if (!lst) return null;
  const c = courseById(lst.c); const l = c && findLesson(c, lst.l); if (!l) return null;
  return { c, l };
}

/* ---------- akun ---------- */
export async function pullMe() {
  if (!loggedIn()) return;
  try {
    const r = await api.me();
    patchMe(r.user);
    // Gabung progres dari server (perangkat lain) dengan yang di sini.
    const p = L().progress; let ch = false;
    for (const [k, v] of Object.entries(r.progress || {})) if (Math.abs(+v || 0) > Math.abs(p[k] || 0)) { p[k] = +v; ch = true; }
    // Avatar dari server dipakai kalau di perangkat ini belum ada.
    if (r.user?.av && !(S().design?.list || []).length) adoptAvatar(r.user.av);
    if (ch) save();
    draw();
  } catch (e) { console.warn('me', e); }
}
// Avatar = karakter pixel dari Kura (tab Design). Yang dipilih jadi maskot = foto profil di chat & daftar anggota.
export function adoptAvatar(o) {
  const d = (S().design ||= { list: [] }); d.list = d.list || [];
  const c = { id: Math.random().toString(36).slice(2, 10), name: 'Avatar', o };
  d.list.unshift(c); S().settings.mascot = c.id; save();
}
export const myAvatar = () => { const id = S().settings.mascot; return (S().design?.list || []).find((c) => c.id === id)?.o || null; };
let lastAv = null;
export function syncAvatar() {
  if (!loggedIn()) return;
  const o = myAvatar(), j = JSON.stringify(o || null), srv = JSON.stringify(me()?.av || null);
  if (j === srv || j === lastAv) return;
  lastAv = j; patchMe({ av: o });
  api.updateMe({ av: o }).catch(() => { lastAv = null; });
}

/* ---------- tampilan kecil ---------- */
export function avHead(o, size = 36, name = '') {
  if (!o) { const ini = (name || '?').trim().slice(0, 1).toUpperCase() || '?'; return `<span class="avh ini" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.44)}px" aria-hidden="true">${esc(ini)}</span>`; }
  try { return `<span class="avh" style="width:${size}px;height:${size}px" aria-hidden="true">${toSVGHead(buildGrid(o), size)}</span>`; } catch { return `<span class="avh ini" style="width:${size}px;height:${size}px">?</span>`; }
}
export function avFull(o, h = 120) { try { return toSVGSized(buildGrid(o), h); } catch { return ''; } }
export const LEVELS = ['Pemula', 'Menengah', 'Lanjut'];
export function cover(c, size = 'md') {
  if (c.cover) return `<span class="cover ${size}" style="--cc:${esc(c.color || '#b8b3ff')}"><img src="${esc(c.cover)}" alt="" loading="lazy"></span>`;
  return `<span class="cover ${size}" style="--cc:${esc(c.color || '#b8b3ff')}" aria-hidden="true"><b data-notr>${esc(c.glyph || (c.title || '?').slice(0, 1))}</b></span>`;
}
export function bookCover(b) {
  if (b.cover) return `<span class="bcov img" style="--cc:${esc(b.color || '#ffd0a6')}"><img src="${esc(b.cover)}" alt="" loading="lazy"></span>`;
  return `<span class="bcov" style="--cc:${esc(b.color || '#ffd0a6')}" aria-hidden="true"><i></i><b data-notr>${esc(b.title)}</b><small data-notr>${esc(b.author || '')}</small></span>`;
}
export const pbar = (p) => `<span class="pbar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></span>`;
export const TYPE = { video: ['play', 'Video'], pdf: ['doc', 'PDF'], text: ['text', 'Bacaan'], link: ['link', 'Link'] };
export const typeIco = (t, n = 16) => ico((TYPE[t] || TYPE.text)[0], n, 2.2);
export const lockIco = (n = 14) => ico('lock', n, 2.4);
const LOC = () => (getLang() === 'en' ? 'en-US' : 'id-ID');
export function ago(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return trText('baru aja'); if (s < 3600) return trText(Math.floor(s / 60) + ' mnt lalu'); if (s < 86400) return trText(Math.floor(s / 3600) + ' jam lalu');
  if (s < 7 * 86400) return trText(Math.floor(s / 86400) + ' hari lalu');
  return new Date(ts).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' });
}
export const when = (ts) => new Date(ts).toLocaleString(LOC(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const locale = LOC;
export function linkify(t) {
  return esc(t).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\n/g, '<br>');
}
// Link video/PDF → cara nampilinnya
export function media(url = '') {
  let m;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/))) return { kind: 'frame', src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1&modestbranding=1` };
  if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { kind: 'frame', src: `https://player.vimeo.com/video/${m[1]}` };
  if ((m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/))) return { kind: 'frame', src: `https://drive.google.com/file/d/${m[1]}/preview` };
  if ((m = url.match(/loom\.com\/share\/(\w+)/))) return { kind: 'frame', src: `https://www.loom.com/embed/${m[1]}` };
  if (/\.pdf(\?|#|$)/i.test(url)) return { kind: 'pdf', src: url };
  if (/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(url) || /blob\.vercel-storage\.com/.test(url)) return { kind: 'video', src: url };
  return url ? { kind: 'link', src: url } : null;
}
const VIEW_NAME = { mentor: 'Mentor', member: 'Anggota', guest: 'Tamu' };
export const demoBadge = () => (viewAs() ? `<div class="banner view"><b>${trText('Preview sebagai')} ${trText(VIEW_NAME[viewAs()])}.</b> Cuma tampilan di perangkat ini. <a href="#/profil">Balik ke Admin</a></div>` : '')
  + (MODE === 'demo' ? `<div class="banner demo"><b>Mode demo.</b> Server belum dipasang, jadi semua isi cuma contoh dan disimpan di perangkat ini. Kode masuk muncul langsung di layar.</div>` : '');
export { session };
export function needLogin(why) { import('./gate.js').then((g) => g.openLogin(why)); }
export function copy(t) { navigator.clipboard?.writeText(t).then(() => toast('Tersalin ✓'), () => {}); }

/* ---------- jalur skill & tantangan ---------- */
export function trackTag(id) { const t = track(id); return t ? `<span class="tag trk" style="--tc:${esc(t.color)}">${esc(t.name)}</span>` : ''; }
export const activeChallenges = () => (C().challenges || []).filter((c) => !c.due || c.due > Date.now() - 864e5).sort((a, b) => (a.due || 9e15) - (b.due || 9e15));
export function dueText(ts) {
  if (!ts) return trText('Tanpa batas waktu');
  const d = Math.ceil((ts - Date.now()) / 864e5);
  if (d < 0) return trText('Udah ditutup');
  if (d === 0) return trText('Ditutup hari ini');
  return trText(d + ' hari lagi');
}
