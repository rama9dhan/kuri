// Login pakai kode: POST {action:'request', email} kirim kode 6 digit ke email; POST {action:'verify', email, code} → token.
// GET → status server (dipakai app buat milih mode live / demo).
import { ready, hasDB, env, redis, readBody, send, fail, normEmail, validEmail, hash, otp, getMember, setJSON, newToken, pub, ip, limit, APP_NAME } from './_lib.mjs';

async function mail(to, code) {
  const key = env('RESEND_API_KEY'), from = env('MAIL_FROM');
  if (!key || !from) return false;
  const name = APP_NAME();
  const html = `<div style="font-family:system-ui,sans-serif;max-width:420px;margin:auto;padding:24px;border:3px solid #111;border-radius:16px">
    <h2 style="margin:0 0 8px">Kode masuk ${name}</h2><p style="color:#555;margin:0 0 18px">Masukkan kode ini di app. Berlaku 10 menit.</p>
    <div style="font:900 34px/1 monospace;letter-spacing:10px;padding:16px;background:#f1f1ee;border-radius:12px;text-align:center">${code}</div>
    <p style="color:#888;font-size:13px;margin:18px 0 0">Kalau kamu nggak minta kode ini, abaikan aja email ini.</p></div>`;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: `${code} — kode masuk ${name}`, html, text: `Kode masuk ${name}: ${code}\nBerlaku 10 menit.` }) });
  if (!r.ok) { console.error('resend', r.status, await r.text().catch(() => '')); throw Object.assign(new Error('mail'), { code: 'mail_failed' }); }
  return true;
}

export default async function handler(req, res) {
  if (req.method === 'GET') return send(res, 200, { ready: ready(), db: hasDB(), mail: !!(env('RESEND_API_KEY') && env('MAIL_FROM')), blob: !!env('BLOB_READ_WRITE_TOKEN'), name: APP_NAME() });
  if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
  if (!ready()) return fail(res, 503, 'not_ready', 'Server belum disetel (Redis / AUTH_SECRET).');
  const b = await readBody(req), email = normEmail(b.email);
  if (!validEmail(email)) return fail(res, 400, 'bad_email');
  try {
    if (b.action === 'request') {
      if (!(await limit('rl:ip:' + ip(req), 20, 3600))) return fail(res, 429, 'wait', 'Kebanyakan permintaan dari jaringan ini. Coba lagi nanti.');
      let m = await getMember(email);
      if (!m && env('OPEN_SIGNUP') === '1') { m = { email, name: '', role: 'member', joined: Date.now() }; await setJSON('m:' + email, m); await redis('SADD', 'members', email); }
      if (!m) return fail(res, 403, 'not_member');
      const okWait = await redis('SET', 'otpwait:' + email, '1', 'NX', 'EX', 45);
      if (okWait !== 'OK') return fail(res, 429, 'wait');
      const code = otp();
      await redis('SET', 'otp:' + email, hash(code), 'EX', 600);
      await redis('DEL', 'otptry:' + email);
      const sent = await mail(email, code);
      if (!sent) {
        if (env('DEV_SHOW_CODE') === '1') return send(res, 200, { ok: true, devCode: code });
        await redis('DEL', 'otpwait:' + email);
        return fail(res, 503, 'no_mail');
      }
      return send(res, 200, { ok: true });
    }
    if (b.action === 'verify') {
      const code = String(b.code || '').replace(/\D/g, '');
      const want = await redis('GET', 'otp:' + email);
      if (!want) return fail(res, 400, 'expired');
      if (!(await limit('otptry:' + email, 5, 600))) { await redis('DEL', 'otp:' + email); return fail(res, 429, 'too_many'); }
      if (hash(code) !== want) return fail(res, 400, 'bad_code');
      await redis('DEL', 'otp:' + email, 'otptry:' + email);
      const m = await getMember(email);
      if (!m) return fail(res, 403, 'not_member');
      m.last = Date.now(); await setJSON('m:' + email, m);
      return send(res, 200, { token: newToken(email), user: pub(m) });
    }
    return fail(res, 400, 'bad_action');
  } catch (e) { console.error(e); return fail(res, e.code === 'mail_failed' ? 502 : 500, e.code || 'server_error'); }
}
