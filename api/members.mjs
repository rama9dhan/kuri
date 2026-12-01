// Anggota: GET daftar (email cuma kelihatan admin). Admin: POST {emails[], role} tambah, PATCH {email, role}, DELETE ?email=.
import { ready, auth, readBody, send, fail, query, redis, getJSON, setJSON, normEmail, validEmail, admins } from './_lib.mjs';
const ROLES = ['member', 'mentor', 'admin'];
export default async function handler(req, res) {
  if (!ready()) return fail(res, 503, 'not_ready');
  const m = await auth(req); if (!m) return fail(res, 401, 'unauthorized');
  const admin = m.role === 'admin';
  if (req.method === 'GET') {
    const emails = [...new Set([...((await redis('SMEMBERS', 'members')) || []), ...admins()])].slice(0, 2000);
    const vals = emails.length ? await redis('MGET', ...emails.map((e) => 'm:' + e)) : [];
    const list = vals.map((v, i) => { try { return v ? JSON.parse(v) : { email: emails[i], name: '', role: admins().includes(emails[i]) ? 'admin' : 'member' }; } catch { return null; } }).filter(Boolean)
      .map((x) => ({ email: admin ? x.email : undefined, id: admin ? x.email : undefined, name: x.name || '', role: admins().includes(x.email) ? 'admin' : x.role || 'member', av: x.av || null, joined: x.joined, last: admin ? x.last : undefined, pending: !x.name }))
      .sort((a, b) => (a.pending - b.pending) || a.name.localeCompare(b.name));
    return send(res, 200, { members: list });
  }
  if (!admin) return fail(res, 403, 'forbidden');
  const b = req.method === 'DELETE' ? {} : await readBody(req);
  if (req.method === 'POST') {
    const role = ROLES.includes(b.role) ? b.role : 'member'; let added = 0;
    for (const raw of (b.emails || []).slice(0, 500)) {
      const e = normEmail(raw); if (!validEmail(e)) continue;
      const cur = await getJSON('m:' + e);
      if (cur) { if (cur.role !== role) { cur.role = role; await setJSON('m:' + e, cur); } }
      else { await setJSON('m:' + e, { email: e, name: '', role, joined: Date.now() }); added++; }
      await redis('SADD', 'members', e);
    }
    return send(res, 200, { added });
  }
  if (req.method === 'PATCH') {
    const e = normEmail(b.email), cur = await getJSON('m:' + e);
    if (!cur || !ROLES.includes(b.role)) return fail(res, 400, 'bad_request');
    cur.role = b.role; await setJSON('m:' + e, cur); return send(res, 200, { ok: true });
  }
  if (req.method === 'DELETE') {
    const e = normEmail(query(req).get('email'));
    if (e === m.email) return fail(res, 400, 'self', 'Nggak bisa hapus akun sendiri');
    if (admins().includes(e)) return fail(res, 400, 'env_admin', 'Admin dari ADMIN_EMAILS dihapus lewat env Vercel.');
    await redis('DEL', 'm:' + e, 'p:' + e); await redis('SREM', 'members', e);
    return send(res, 200, { ok: true });
  }
  return fail(res, 405, 'method_not_allowed');
}
