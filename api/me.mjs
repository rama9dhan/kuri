// Profil sendiri: GET → { user, progress }. PUT { name?, av?, progress? } (progres digabung, yang lebih baru menang).
import { ready, auth, readBody, send, fail, getJSON, setJSON, pub } from './_lib.mjs';
export default async function handler(req, res) {
  if (!ready()) return fail(res, 503, 'not_ready');
  const m = await auth(req); if (!m) return fail(res, 401, 'unauthorized');
  if (req.method === 'GET') return send(res, 200, { user: pub(m), progress: await getJSON('p:' + m.email, {}) });
  if (req.method !== 'PUT') return fail(res, 405, 'method_not_allowed');
  const b = await readBody(req);
  if (b.name != null) { const n = String(b.name).trim().slice(0, 32); if (n.length < 2) return fail(res, 400, 'bad_name', 'Nama minimal 2 huruf'); m.name = n; }
  if (b.av !== undefined) { const s = JSON.stringify(b.av || null); if (s.length > 4000) return fail(res, 400, 'bad_avatar'); m.av = b.av || null; }
  const { role, ...keep } = m; // peran nggak disimpan dari sini (admin dari env tetap admin)
  await setJSON('m:' + m.email, { ...keep, role: (await getJSON('m:' + m.email))?.role || role });
  if (b.progress && typeof b.progress === 'object') {
    const p = await getJSON('p:' + m.email, {});
    for (const [k, v] of Object.entries(b.progress).slice(0, 200)) { const n = +v || 0; if (k.length <= 40 && Math.abs(n) > Math.abs(p[k] || 0)) p[k] = n; }
    await setJSON('p:' + m.email, p);
  }
  return send(res, 200, { user: pub(m) });
}
