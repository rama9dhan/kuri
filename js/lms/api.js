// Penghubung ke server (Vercel Functions). Kalau server belum dipasang (atau lagi dibuka lokal),
// app otomatis jalan di MODE DEMO: semua data disimpan di perangkat ini dan kode masuk ditampilkan di layar.
import { APP } from './config.js';
import { demoContent, demoChat, demoKarya, DEMO_PEOPLE } from './demo.js';
import { randomOpts } from '../design/character.js';

const SK = APP.storeKey + '.session', DK = APP.storeKey + '.demo';
export let MODE = 'unknown'; // 'live' | 'demo'
export let INFO = {};

/* ---------- sesi login (token disimpan terpisah dari data app, jadi nggak ikut ke backup) ---------- */
export const session = () => { try { return JSON.parse(localStorage.getItem(SK)) || null; } catch { return null; } };
export function setSession(s) { try { s ? localStorage.setItem(SK, JSON.stringify(s)) : localStorage.removeItem(SK); } catch {} }
// "Lihat sebagai": khusus admin, cuma ngubah tampilan di perangkat ini (buat ngecek UI anggota/tamu). Server tetap pakai peran asli.
const VK = APP.storeKey + '.viewas';
export const realUser = () => session()?.user || null;
export const isRealAdmin = () => realUser()?.role === 'admin';
export const viewAs = () => { if (!isRealAdmin()) return ''; try { const v = localStorage.getItem(VK) || ''; return ['mentor', 'member', 'guest'].includes(v) ? v : ''; } catch { return ''; } };
export function setViewAs(v) { try { v ? localStorage.setItem(VK, v) : localStorage.removeItem(VK); } catch {} }
export const loggedIn = () => !!session()?.token && viewAs() !== 'guest';
export const me = () => { const u = realUser(), v = viewAs(); if (!u || v === 'guest') return v === 'guest' ? null : u; return v ? { ...u, role: v } : u; };
export const isAdmin = () => ['admin'].includes(me()?.role);
export const isStaff = () => ['admin', 'mentor'].includes(me()?.role);
export function patchMe(p) { const s = session(); if (!s) return; s.user = { ...s.user, ...p }; setSession(s); }

export async function detect() {
  if (MODE !== 'unknown') return MODE;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
    const r = await fetch('/api/auth', { cache: 'no-store', signal: ctl.signal }); clearTimeout(t);
    const j = await r.json();
    INFO = j || {}; MODE = j && j.ready ? 'live' : 'demo';
  } catch { MODE = 'demo'; }
  return MODE;
}

class ApiError extends Error { constructor(code, msg, status) { super(msg || code); this.code = code; this.status = status; } }
export const MSG = {
  not_member: 'Email ini belum terdaftar di komunitas. Hubungi admin buat didaftarkan.',
  bad_email: 'Format email belum valid.',
  wait: 'Tunggu sebentar sebelum minta kode lagi.',
  bad_code: 'Kodenya salah. Cek lagi email kamu.',
  expired: 'Kodenya udah kedaluwarsa. Minta kode baru ya.',
  too_many: 'Kebanyakan percobaan. Minta kode baru.',
  mail_failed: 'Email gagal dikirim. Coba lagi sebentar lagi.',
  no_mail: 'Server belum disetel buat kirim email (RESEND_API_KEY).',
  unauthorized: 'Sesi kamu habis. Masuk lagi ya.',
  forbidden: 'Cuma admin yang bisa melakukan ini.',
  offline: 'Nggak ada koneksi. Coba lagi nanti.',
};
export const errText = (e) => MSG[e?.code] || e?.message || 'Ada yang salah. Coba lagi.';

async function live(method, path, body) {
  const s = session(), headers = { 'content-type': 'application/json' };
  if (s?.token) headers.authorization = 'Bearer ' + s.token;
  let r;
  try { r = await fetch('/api/' + path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' }); }
  catch { throw new ApiError('offline'); }
  let j = {}; try { j = await r.json(); } catch {}
  if (r.status === 401 && s?.token && !path.startsWith('auth')) { setSession(null); window.dispatchEvent(new CustomEvent('lms-logout')); }
  if (!r.ok) throw new ApiError(j.error || 'http_' + r.status, j.message, r.status);
  return j;
}

/* ---------- server tiruan untuk mode demo ---------- */
function dget() {
  let d = null; try { d = JSON.parse(localStorage.getItem(DK)); } catch {}
  if (!d || !d.content) {
    d = { content: demoContent(), chat: demoChat(), members: {}, otp: {}, progress: {}, karya: demoKarya() };
    for (const p of DEMO_PEOPLE) d.members[p.email] = { ...p, av: randomOpts(), joined: Date.now() - 30 * 864e5 };
    for (const msgs of Object.values(d.chat)) for (const m of msgs) m.av = d.members[m.email]?.av || null;
    for (const k of d.karya) k.av = d.members[k.email]?.av || null;
  }
  return d;
}
const dput = (d) => { try { localStorage.setItem(DK, JSON.stringify(d)); } catch {} };
const did = () => Math.random().toString(36).slice(2, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function demo(method, path, body) {
  await sleep(180);
  const d = dget(), u = me(), [base, qs] = path.split('?'), q = new URLSearchParams(qs || '');
  const need = () => { if (!u) throw new ApiError('unauthorized'); };
  const admin = () => { need(); if (u.role !== 'admin') throw new ApiError('forbidden'); };
  try {
    if (base === 'auth' && body?.action === 'request') {
      const e = String(body.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) throw new ApiError('bad_email');
      const code = String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
      d.otp[e] = { code, exp: Date.now() + 6e5 };
      return { ok: true, devCode: code };
    }
    if (base === 'auth' && body?.action === 'verify') {
      const e = String(body.email || '').trim().toLowerCase(), o = d.otp[e];
      if (!o) throw new ApiError('expired');
      if (o.code !== String(body.code || '').trim()) throw new ApiError('bad_code');
      delete d.otp[e];
      // Di demo, siapa pun yang masuk jadi admin biar bisa nyobain panel admin.
      const m = d.members[e] || (d.members[e] = { email: e, name: '', role: 'admin', joined: Date.now() });
      return { token: 'demo.' + did(), user: { email: m.email, name: m.name, role: m.role, av: m.av || null } };
    }
    if (base === 'content' && method === 'GET') return d.content;
    if (base === 'content' && method === 'POST') { admin(); return editContent(d.content, body); }
    if (base === 'me' && method === 'GET') { need(); const m = d.members[u.email] || u; return { user: { email: m.email, name: m.name, role: m.role, av: m.av || null }, progress: d.progress[u.email] || {} }; }
    if (base === 'me' && method === 'PUT') {
      need(); const m = d.members[u.email] || (d.members[u.email] = { email: u.email, role: u.role, joined: Date.now() });
      if (body.name != null) m.name = String(body.name).slice(0, 32);
      if (body.av !== undefined) m.av = body.av;
      if (body.progress) d.progress[u.email] = { ...(d.progress[u.email] || {}), ...body.progress };
      return { user: { email: m.email, name: m.name, role: m.role, av: m.av || null } };
    }
    if (base === 'chat' && method === 'GET') {
      need(); const ch = q.get('ch'), after = +q.get('after') || 0;
      return { messages: (d.chat[ch] || []).filter((m) => m.at > after).slice(-150) };
    }
    if (base === 'chat' && method === 'POST') {
      need(); const c = d.content.channels.find((x) => x.id === body.ch); if (!c) throw new ApiError('bad_channel', 'Channel nggak ada');
      if (c.locked && !['admin', 'mentor'].includes(u.role)) throw new ApiError('forbidden', 'Channel ini cuma buat pengumuman admin.');
      const text = String(body.text || '').trim().slice(0, 2000); if (!text) throw new ApiError('empty', 'Pesannya kosong');
      const m0 = d.members[u.email] || u;
      const msg = { id: did(), email: u.email, name: m0.name || u.email.split('@')[0], av: m0.av || null, role: m0.role, text, at: Date.now() };
      (d.chat[body.ch] ||= []).push(msg); d.chat[body.ch] = d.chat[body.ch].slice(-500);
      return { message: msg };
    }
    if (base === 'chat' && method === 'DELETE') {
      need(); const ch = q.get('ch'), id = q.get('id'), list = d.chat[ch] || [], m = list.find((x) => x.id === id);
      if (!m) return { ok: true };
      if (m.email !== u.email && u.role !== 'admin') throw new ApiError('forbidden');
      d.chat[ch] = list.filter((x) => x.id !== id); return { ok: true };
    }
    if (base === 'karya') {
      const kid = (e) => 'u:' + e, mine = u ? kid(u.email) : '';
      const view = (k) => { const { email, likes = [], ...r } = k; return { ...r, by: kid(email), likeN: likes.length, likes }; };
      if (method === 'GET') return { items: (d.karya || []).map(view), me: mine };
      need(); d.karya ||= [];
      if (method === 'POST') {
        const t = (v, n) => String(v ?? '').trim().slice(0, n), m0 = d.members[u.email] || u;
        const k = { id: 'k-' + did(), title: t(body.title, 80), url: t(body.url, 500), img: t(body.img, 500), track: t(body.track, 20), tool: t(body.tool, 80), desc: t(body.desc, 2000), prompt: t(body.prompt, 3000), ch: t(body.ch, 40), email: u.email, name: m0.name || u.email.split('@')[0], av: m0.av || null, role: m0.role, at: Date.now(), likes: [] };
        if (k.title.length < 2) throw new ApiError('bad_title', 'Judulnya diisi dulu');
        if (!k.url && !k.img) throw new ApiError('bad_url', 'Tempel link karya atau gambar dulu');
        d.karya.unshift(k); return { item: view(k) };
      }
      if (method === 'PATCH') {
        const k = d.karya.find((x) => x.id === body.id); if (!k) throw new ApiError('not_found', 'Karyanya nggak ada');
        if (typeof body.like === 'boolean') { k.likes = (k.likes || []).filter((x) => x !== mine); if (body.like) k.likes.push(mine); }
        if (typeof body.pick === 'boolean') { if (u.role !== 'admin') throw new ApiError('forbidden'); k.pick = body.pick; }
        return { item: view(k) };
      }
      if (method === 'DELETE') {
        const k = d.karya.find((x) => x.id === q.get('id')); if (!k) return { ok: true };
        if (k.email !== u.email && u.role !== 'admin') throw new ApiError('forbidden');
        d.karya = d.karya.filter((x) => x !== k); return { ok: true };
      }
    }
    if (base === 'members' && method === 'GET') {
      need(); const list = Object.values(d.members).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      return { members: list.map((m) => ({ email: u.role === 'admin' ? m.email : undefined, id: m.email, name: m.name || '', role: m.role, av: m.av || null, joined: m.joined, pending: !m.name })) };
    }
    if (base === 'members' && method === 'POST') {
      admin(); let n = 0;
      for (const raw of body.emails || []) { const e = String(raw).trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) continue; if (!d.members[e]) { d.members[e] = { email: e, name: '', role: body.role || 'member', joined: Date.now() }; n++; } else if (body.role) d.members[e].role = body.role; }
      return { added: n };
    }
    if (base === 'members' && method === 'DELETE') { admin(); delete d.members[q.get('email')]; return { ok: true }; }
    if (base === 'members' && method === 'PATCH') { admin(); const m = d.members[body.email]; if (m) m.role = body.role; return { ok: true }; }
    throw new ApiError('not_found', 'Fitur ini belum ada di mode demo');
  } finally { dput(d); }
}

// Dipakai bareng server asli (api/content.mjs) dan mode demo: tambah/ubah/hapus/urutkan isi.
export function editContent(c, { op, col, item, id, ids }) {
  const COLS = ['courses', 'books', 'anns', 'events', 'channels', 'assets', 'prompts', 'aitools', 'challenges'];
  if (!COLS.includes(col)) throw new ApiError('bad_col', 'Jenis konten nggak dikenal');
  const list = (c[col] ||= []);
  if (op === 'upsert') {
    if (!item || typeof item !== 'object') throw new ApiError('bad_item');
    item.id = item.id || col.slice(0, 1) + '-' + did();
    const i = list.findIndex((x) => x.id === item.id);
    if (i >= 0) list[i] = { ...list[i], ...item, updated: Date.now() }; else list.unshift({ at: Date.now(), ...item });
  } else if (op === 'delete') c[col] = list.filter((x) => x.id !== id);
  else if (op === 'reorder' && Array.isArray(ids)) c[col] = ids.map((k) => list.find((x) => x.id === k)).filter(Boolean).concat(list.filter((x) => !ids.includes(x.id)));
  c.v = (c.v || 0) + 1;
  return c;
}

export const call = (method, path, body) => (MODE === 'live' ? live(method, path, body) : demo(method, path, body));
export const api = {
  requestCode: (email) => call('POST', 'auth', { action: 'request', email }),
  verifyCode: (email, code) => call('POST', 'auth', { action: 'verify', email, code }),
  content: () => call('GET', 'content'),
  edit: (body) => call('POST', 'content', body),
  me: () => call('GET', 'me'),
  updateMe: (p) => call('PUT', 'me', p),
  chat: (ch, after = 0) => call('GET', `chat?ch=${encodeURIComponent(ch)}&after=${after}`),
  send: (ch, text) => call('POST', 'chat', { ch, text }),
  unsend: (ch, id) => call('DELETE', `chat?ch=${encodeURIComponent(ch)}&id=${encodeURIComponent(id)}`),
  members: () => call('GET', 'members'),
  addMembers: (emails, role) => call('POST', 'members', { emails, role }),
  removeMember: (email) => call('DELETE', `members?email=${encodeURIComponent(email)}`),
  setRole: (email, role) => call('PATCH', 'members', { email, role }),
  karya: () => call('GET', 'karya'),
  postKarya: (item) => call('POST', 'karya', item),
  likeKarya: (id, like) => call('PATCH', 'karya', { id, like }),
  pickKarya: (id, pick) => call('PATCH', 'karya', { id, pick }),
  dropKarya: (id) => call('DELETE', `karya?id=${encodeURIComponent(id)}`),
};

// Upload file (video/PDF/gambar) langsung dari browser ke Vercel Blob. Cuma admin, cuma mode live.
export async function uploadFile(file, onProgress) {
  if (MODE !== 'live') throw new ApiError('demo_upload', 'Upload file butuh server (mode live). Di demo, tempel link aja.');
  if (!session()?.token) throw new ApiError('unauthorized');
  const { upload } = await import('https://esm.sh/@vercel/blob@2/client');
  const safe = file.name.replace(/[^\w.\-]+/g, '-').slice(-80);
  const r = await upload(`kuri/${Date.now()}-${safe}`, file, { access: 'public', handleUploadUrl: '/api/upload', clientPayload: session()?.token || '', contentType: file.type || undefined, multipart: file.size > 50e6, onUploadProgress: (p) => onProgress?.(p.percentage) });
  return r.url;
}
