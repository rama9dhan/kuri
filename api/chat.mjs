// Chat: GET ?ch=&after= (pesan setelah waktu itu), POST {ch, text}, DELETE ?ch=&id= (punya sendiri / admin).
import { ready, auth, readBody, send, fail, query, redis, getJSON, DEFAULT_CONTENT, limit, isStaff } from './_lib.mjs';
const KEEP = 500;
export default async function handler(req, res) {
  if (!ready()) return fail(res, 503, 'not_ready');
  const m = await auth(req); if (!m) return fail(res, 401, 'unauthorized');
  const chans = ((await getJSON('content')) || DEFAULT_CONTENT()).channels || [];
  if (req.method === 'GET') {
    const q = query(req), ch = q.get('ch'), after = +q.get('after') || 0;
    if (!chans.some((c) => c.id === ch)) return fail(res, 404, 'bad_channel');
    const raw = (await redis('LRANGE', 'chat:' + ch, -150, -1)) || [];
    const msgs = raw.map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter((x) => x && x.at > after);
    return send(res, 200, { messages: msgs });
  }
  if (req.method === 'POST') {
    const b = await readBody(req), c = chans.find((x) => x.id === b.ch);
    if (!c) return fail(res, 404, 'bad_channel', 'Channel nggak ada');
    if (c.locked && !isStaff(m)) return fail(res, 403, 'forbidden', 'Channel ini cuma buat pengumuman admin.');
    const text = String(b.text || '').trim().slice(0, 2000); if (!text) return fail(res, 400, 'empty', 'Pesannya kosong');
    if (!(await limit('rl:chat:' + m.email, 12, 60))) return fail(res, 429, 'slow', 'Pelan-pelan dulu, kebanyakan pesan.');
    const msg = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), email: m.email, name: m.name || m.email.split('@')[0], av: m.av || null, role: m.role, text, at: Date.now() };
    await redis('RPUSH', 'chat:' + c.id, JSON.stringify(msg)); await redis('LTRIM', 'chat:' + c.id, -KEEP, -1);
    return send(res, 200, { message: msg });
  }
  if (req.method === 'DELETE') {
    const q = query(req), ch = q.get('ch'), id = q.get('id');
    const raw = (await redis('LRANGE', 'chat:' + ch, 0, -1)) || [];
    const s = raw.find((x) => { try { return JSON.parse(x).id === id; } catch { return false; } });
    if (!s) return send(res, 200, { ok: true });
    if (JSON.parse(s).email !== m.email && m.role !== 'admin') return fail(res, 403, 'forbidden');
    await redis('LREM', 'chat:' + ch, 1, s);
    return send(res, 200, { ok: true });
  }
  return fail(res, 405, 'method_not_allowed');
}
