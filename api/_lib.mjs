// Kuri server: helper bersama. File diawali "_" bukan endpoint.
// Penyimpanan: Upstash Redis lewat REST (env dari Vercel Marketplace: KV_REST_API_URL + KV_REST_API_TOKEN,
// atau UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN). Nggak butuh paket tambahan.
import { createHmac, createHash, timingSafeEqual, randomInt } from 'node:crypto';

export const env = (k, d = '') => process.env[k] || d;
const RURL = () => env('KV_REST_API_URL') || env('UPSTASH_REDIS_REST_URL');
const RTOK = () => env('KV_REST_API_TOKEN') || env('UPSTASH_REDIS_REST_TOKEN');
export const hasDB = () => !!(RURL() && RTOK());
export const secret = () => env('AUTH_SECRET');
export const ready = () => hasDB() && secret().length >= 16;
export const APP_NAME = () => env('APP_NAME', 'Kuri');

// Bisa diganti di tes (globalThis.__redis) supaya logika bisa dicek tanpa server Redis.
export async function redis(...cmd) {
  if (globalThis.__redis) return globalThis.__redis(cmd);
  const r = await fetch(RURL(), { method: 'POST', headers: { authorization: `Bearer ${RTOK()}`, 'content-type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error('redis: ' + j.error);
  return j.result;
}
export const getJSON = async (k, d = null) => { const v = await redis('GET', k); if (v == null) return d; try { return JSON.parse(v); } catch { return d; } };
export const setJSON = (k, v) => redis('SET', k, JSON.stringify(v));

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = ''; for await (const c of req) raw += c;
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}
export const send = (res, code, obj) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(obj)); };
export const fail = (res, code, error, message) => send(res, code, { error, message });
export const query = (req) => new URL(req.url, 'http://x').searchParams;
export const ip = (req) => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();

export const normEmail = (e) => String(e || '').trim().toLowerCase();
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 160;
export const admins = () => env('ADMIN_EMAILS').split(/[\s,]+/).map(normEmail).filter(Boolean);
export const hash = (s) => createHash('sha256').update(s + '|' + secret()).digest('hex');
export const otp = () => String(randomInt(0, 1e6)).padStart(6, '0');

/* ---------- token sesi (HMAC, berlaku 60 hari) ---------- */
const b64 = (s) => Buffer.from(s).toString('base64url');
export function sign(p) { const body = b64(JSON.stringify(p)); return body + '.' + createHmac('sha256', secret()).update(body).digest('base64url'); }
export function verifyToken(t) {
  const [body, sig] = String(t || '').split('.'); if (!body || !sig) return null;
  const want = createHmac('sha256', secret()).update(body).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(want);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try { const p = JSON.parse(Buffer.from(body, 'base64url').toString()); return p.exp > Date.now() ? p : null; } catch { return null; }
}
export const newToken = (email) => sign({ e: email, iat: Date.now(), exp: Date.now() + 60 * 864e5 });

/* ---------- anggota ---------- */
// m:<email> = { email, name, role, av, joined, last }   members = set email yang boleh masuk
export async function getMember(email) {
  const m = await getJSON('m:' + email);
  if (m) return m;
  if (admins().includes(email)) { const a = { email, name: '', role: 'admin', joined: Date.now() }; await setJSON('m:' + email, a); await redis('SADD', 'members', email); return a; }
  return null;
}
export const pub = (m) => ({ email: m.email, name: m.name || '', role: m.role || 'member', av: m.av || null });
// User dari header Authorization. Akses langsung hilang kalau admin mencabut anggota.
export async function auth(req) {
  const t = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const p = verifyToken(t); if (!p) return null;
  const m = await getMember(p.e); if (!m) return null;
  if (admins().includes(m.email)) m.role = 'admin';
  if (p.iat < (m.revokedAt || 0)) return null;
  return m;
}
export const isStaff = (m) => m && ['admin', 'mentor'].includes(m.role);

/* ---------- konten ---------- */
export const DEFAULT_CONTENT = () => ({ v: 1, courses: [], books: [], assets: [], prompts: [], aitools: [], challenges: [], anns: [], events: [],
  channels: [{ id: 'umum', name: 'umum', desc: 'Ngobrol bebas & kenalan' }, { id: 'tanya', name: 'tanya-jawab', desc: 'Mentok? Tanya di sini' }, { id: 'proyek', name: 'proyek', desc: 'Share WIP & minta feedback' }, { id: 'info', name: 'info', desc: 'Pengumuman dari admin', locked: true }] });
const COLS = ['courses', 'books', 'anns', 'events', 'channels', 'assets', 'prompts', 'aitools', 'challenges'];
export function editContent(c, { op, col, item, id, ids }) {
  if (!COLS.includes(col)) throw Object.assign(new Error('bad_col'), { code: 'bad_col' });
  const list = (c[col] ||= []);
  if (op === 'upsert') {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw Object.assign(new Error('bad_item'), { code: 'bad_item' });
    item = JSON.parse(JSON.stringify(item)); delete item.__arm;
    item.id = String(item.id || col[0] + '-' + Math.random().toString(36).slice(2, 10)).slice(0, 40);
    const i = list.findIndex((x) => x.id === item.id);
    if (i >= 0) list[i] = { ...list[i], ...item, updated: Date.now() }; else list.unshift({ at: Date.now(), ...item });
  } else if (op === 'delete') c[col] = list.filter((x) => x.id !== id);
  else if (op === 'reorder' && Array.isArray(ids)) c[col] = ids.map((k) => list.find((x) => x.id === k)).filter(Boolean).concat(list.filter((x) => !ids.includes(x.id)));
  else throw Object.assign(new Error('bad_op'), { code: 'bad_op' });
  c.v = (c.v || 0) + 1;
  return c;
}
// Tamu cuma lihat katalog: link video/PDF & isi pelajaran dihapus, kecuali yang ditandai gratis.
export function forGuest(c) {
  const x = JSON.parse(JSON.stringify(c));
  x.courses = (x.courses || []).filter((k) => k.published !== false).map((k) => ({ ...k, modules: (k.modules || []).map((m) => ({ ...m, lessons: (m.lessons || []).map((l) => (l.free ? l : { id: l.id, title: l.title, type: l.type, dur: l.dur })) })) }));
  x.books = (x.books || []).map((b) => (b.free ? b : { ...b, url: undefined }));
  x.assets = (x.assets || []).map((b) => (b.free ? b : { ...b, url: undefined }));
  x.assets = x.assets.map((b) => (b.free ? b : { ...b, how: undefined }));
  x.prompts = (x.prompts || []).map((p) => (p.free ? p : { ...p, text: undefined, tips: undefined }));
  x.events = (x.events || []).map((e) => ({ ...e, link: undefined }));
  return x;
}
export const forMember = (c) => ({ ...c, courses: (c.courses || []).filter((k) => k.published !== false) });

export async function limit(key, max, sec) {
  const n = await redis('INCR', key);
  if (n === 1) await redis('EXPIRE', key, sec);
  return n <= max;
}
