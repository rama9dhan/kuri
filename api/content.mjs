// Konten (kelas, pustaka, pengumuman, jadwal, channel): GET semua sekaligus; POST khusus admin buat ubah.
import { ready, auth, readBody, send, fail, getJSON, setJSON, DEFAULT_CONTENT, editContent, forGuest, forMember } from './_lib.mjs';
export default async function handler(req, res) {
  if (!ready()) return fail(res, 503, 'not_ready');
  const m = await auth(req);
  const c = (await getJSON('content')) || DEFAULT_CONTENT();
  if (req.method === 'GET') return send(res, 200, !m ? forGuest(c) : m.role === 'admin' ? c : forMember(c));
  if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
  if (!m) return fail(res, 401, 'unauthorized');
  if (m.role !== 'admin') return fail(res, 403, 'forbidden');
  const b = await readBody(req);
  try { const next = editContent(c, b); if (JSON.stringify(next).length > 900000) return fail(res, 413, 'too_big', 'Konten kebanyakan. Pindahin teks panjang ke PDF.'); await setJSON('content', next); return send(res, 200, next); }
  catch (e) { return fail(res, 400, e.code || 'bad_request', e.message); }
}
