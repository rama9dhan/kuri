// Karya (showcase): hasil belajar anggota. Semua orang (termasuk tamu) bisa lihat, anggota bisa kirim.
// GET → { items, me }   POST { title, url, img?, track?, tool?, desc?, prompt?, ch? }   PATCH { id, like?: bool, pick?: bool (admin) }   DELETE ?id=
// Disimpan di satu key Redis "karya" (maks 400 karya terbaru). Email nggak pernah dikirim ke browser; pemilik dikenali lewat hash.
import { ready, auth, readBody, send, fail, query, getJSON, setJSON, limit, hash } from './_lib.mjs';
const KEEP = 400;
const uidOf = (email) => hash('karya:' + email).slice(0, 12);
const s = (v, n) => String(v ?? '').trim().slice(0, n);
const okUrl = (u) => !u || /^https?:\/\/\S+$/i.test(u);
const view = (k) => { const { likes = [], ...rest } = k; return { ...rest, likeN: likes.length, likes }; };

export default async function handler(req, res) {
  if (!ready()) return fail(res, 503, 'not_ready');
  const m = await auth(req), me = m ? uidOf(m.email) : '';
  const list = (await getJSON('karya')) || [];
  if (req.method === 'GET') return send(res, 200, { items: list.map(view), me });
  if (!m) return fail(res, 401, 'unauthorized');
  const b = req.method === 'DELETE' ? {} : await readBody(req);

  if (req.method === 'POST') {
    const item = { title: s(b.title, 80), url: s(b.url, 500), img: s(b.img, 500), track: s(b.track, 20), tool: s(b.tool, 80), desc: s(b.desc, 2000), prompt: s(b.prompt, 3000), ch: s(b.ch, 40) };
    if (item.title.length < 2) return fail(res, 400, 'bad_title', 'Judulnya diisi dulu');
    if (!item.url && !item.img) return fail(res, 400, 'bad_url', 'Tempel link karya atau gambar dulu');
    if (!okUrl(item.url) || !okUrl(item.img)) return fail(res, 400, 'bad_url', 'Link harus diawali https://');
    if (!(await limit('rl:karya:' + m.email, 6, 3600))) return fail(res, 429, 'slow', 'Kebanyakan kirim. Coba lagi sejam lagi.');
    const k = { id: 'k-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...item, by: me, name: m.name || m.email.split('@')[0], av: m.av || null, role: m.role, at: Date.now(), likes: [] };
    list.unshift(k); await setJSON('karya', list.slice(0, KEEP));
    return send(res, 200, { item: view(k) });
  }
  if (req.method === 'PATCH') {
    const k = list.find((x) => x.id === b.id); if (!k) return fail(res, 404, 'not_found', 'Karyanya nggak ada');
    if (typeof b.like === 'boolean') { k.likes = (k.likes || []).filter((x) => x !== me); if (b.like) k.likes.push(me); }
    if (typeof b.pick === 'boolean') { if (m.role !== 'admin') return fail(res, 403, 'forbidden'); k.pick = b.pick; }
    await setJSON('karya', list);
    return send(res, 200, { item: view(k) });
  }
  if (req.method === 'DELETE') {
    const id = query(req).get('id'), k = list.find((x) => x.id === id);
    if (!k) return send(res, 200, { ok: true });
    if (k.by !== me && m.role !== 'admin') return fail(res, 403, 'forbidden');
    await setJSON('karya', list.filter((x) => x.id !== id));
    return send(res, 200, { ok: true });
  }
  return fail(res, 405, 'method_not_allowed');
}
