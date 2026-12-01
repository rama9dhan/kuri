// Layar pembuka + jendela "Masuk ke Kelas": email → kode 6 digit yang dikirim otomatis → masuk.
import { S, save, go, esc, ico, toast, draw, updateTabs, updateFab } from '../core.js';
import { localize } from '../i18n.js';
import { randomOpts } from '../design/character.js';
import { APP } from './config.js';
import { api, MODE, setSession, errText, loggedIn, me, detect, patchMe } from './api.js';
import { adoptAvatar, myAvatar, syncAvatar, pullMe, refresh, avFull, demoBadge } from './store.js';

const enter = () => { S().settings.onboarded = true; save(); try { navigator.storage?.persist?.(); } catch {} };
let heroAv = null;

export const welcomeView = {
  render() {
    heroAv = heroAv || myAvatar() || randomOpts();
    const feats = [['play', 'Kelas per jalur', 'Video & animasi, aplikasi, website, game, semua pakai AI.'], ['spark', 'Lab AI', 'Resep prompt siap salin, direktori tools, template.'], ['star', 'Karya & tantangan', 'Pamerin hasil, ikut tantangan, dapet feedback.'], ['chat', 'Chat komunitas', 'Tanya kalau mentok, belajar bareng.']];
    return `<div class="welcome lms-welcome">
      <button class="wl-av" data-act="reroll" aria-label="Ganti avatar contoh">${avFull(heroAv, 132)}</button>
      <div class="wordmark" data-notr>${esc(APP.name.toUpperCase())}</div>
      <p class="center" style="font-size:17px;font-weight:650;margin:6px 0 2px">${esc(APP.tagline[0])}</p>
      <p class="center c-blue" style="font-size:17px;font-weight:650;margin:0 0 22px">${esc(APP.tagline[1])}</p>
      <div class="card wl-feats">${feats.map(([i, t, d]) => `<div class="brow"><i class="bic">${ico(i, 17, 2.2)}</i><span><b>${t}</b><br><span class="sub">${d}</span></span></div>`).join('')}</div>
      <sakuga-button style="margin-top:16px" data-act="login">Masuk pakai email</sakuga-button>
      <div class="center" style="margin-top:6px"><button class="link" data-act="guest">Lihat-lihat dulu</button></div>
      ${demoBadge()}</div>`;
  },
  mount() { detect().then((m) => { if (m === 'demo' && !document.querySelector('.lms-welcome .demo')) draw(); }); },
  on: {
    login() { openLogin(); },
    guest() { enter(); go('/today'); window.dispatchEvent(new HashChangeEvent('hashchange')); },
    reroll() { heroAv = randomOpts(); draw(); },
  },
};

/* ---------- jendela masuk ---------- */
let st = null;
export function openLogin(reason = '', after = null) {
  if (loggedIn()) { after?.(); return; }
  st = { step: 'email', email: st?.email || '', code: '', err: '', busy: false, devCode: '', wait: 0, reason, after, name: '' };
  let el = document.getElementById('login');
  if (!el) {
    el = document.createElement('div'); el.id = 'login'; document.body.appendChild(el);
    el.addEventListener('click', onClick); el.addEventListener('keydown', onKey); el.addEventListener('input', onInput);
  }
  el.className = 'lgn-back in'; drawLogin(true);
  detect().then(() => drawLogin());
}
export function closeLogin() {
  const el = document.getElementById('login'); if (!el) return;
  clearInterval(st?.timer); el.classList.remove('in'); el.classList.add('out');
  setTimeout(() => { if (el.classList.contains('out')) { el.innerHTML = ''; el.className = ''; } }, 260);
}
function drawLogin(focus = false) {
  const el = document.getElementById('login'); if (!el || !st) return;
  const s = st, x = ico('x', 22, 2.4);
  let body = '';
  if (s.step === 'email') body = `
    <h2 id="lgnT">Masuk ke Kelas</h2>
    <p class="lgn-sub">${s.reason ? esc(s.reason) + ' ' : ''}Pakai email yang kamu daftarkan ke Tim <span data-notr>${esc(APP.community)}</span>.</p>
    <label class="lbl lgn-l" for="lgnE">Email</label>
    <input id="lgnE" class="lgn-in" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="nama@email.com" value="${esc(s.email)}" data-l="email">
    <sakuga-button class="lgn-go" data-l="send">${s.busy ? 'Mengirim…' : 'Kirim Kode'}</sakuga-button>`;
  else if (s.step === 'code') body = `
    <h2 id="lgnT">Cek email kamu</h2>
    <p class="lgn-sub">Kode 6 digit udah dikirim ke <b data-notr>${esc(s.email)}</b>. Berlaku 10 menit.</p>
    ${s.devCode ? `<div class="lgn-dev">Mode demo · kodenya <b data-notr>${esc(s.devCode)}</b> <button class="link" data-l="fill">Isi otomatis</button></div>` : ''}
    <label class="lbl lgn-l" for="lgnC">Kode</label>
    <input id="lgnC" class="lgn-in lgn-code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" placeholder="••••••" value="${esc(s.code)}" data-l="code">
    <sakuga-button class="lgn-go" data-l="verify">${s.busy ? 'Ngecek…' : 'Masuk'}</sakuga-button>
    <div class="lgn-row"><button class="link" data-l="back">Ganti email</button><button class="link" data-l="send" ${s.wait > 0 ? 'disabled' : ''}>${s.wait > 0 ? `Kirim ulang (${s.wait})` : 'Kirim ulang kode'}</button></div>`;
  else if (s.step === 'name') body = `
    <h2 id="lgnT">Kenalan dulu</h2>
    <p class="lgn-sub">Nama ini yang muncul di chat dan daftar anggota.</p>
    <label class="lbl lgn-l" for="lgnN">Nama panggilan</label>
    <input id="lgnN" class="lgn-in" type="text" autocomplete="nickname" maxlength="32" placeholder="Nama kamu" value="${esc(s.name)}" data-l="name">
    <sakuga-button class="lgn-go" data-l="saveName">${s.busy ? 'Menyimpan…' : 'Lanjut'}</sakuga-button>`;
  el.replaceChildren(localize(`<div class="lgn card" role="dialog" aria-modal="true" aria-labelledby="lgnT">
    ${s.step !== 'name' ? `<button class="lgn-x" data-l="close" aria-label="Tutup">${x}</button>` : ''}
    ${body}
    ${s.err ? `<div class="lgn-err" role="alert">${esc(s.err)}${s.errCode === 'not_member' && APP.contact ? ` <a href="${esc(APP.contact)}" target="_blank" rel="noopener">Hubungi admin</a>` : ''}</div>` : ''}
    ${MODE === 'demo' && s.step === 'email' ? '<div class="lgn-note">Mode demo: email apa aja bisa, kodenya muncul di layar.</div>' : ''}
  </div>`));
  if (focus || s.focus) { s.focus = false; setTimeout(() => el.querySelector('input')?.focus(), focus ? 280 : 30); }
}
function onInput(e) {
  const k = e.target.dataset.l; if (!k || !st) return;
  if (k === 'code') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); st.code = e.target.value; if (st.code.length === 6 && !st.busy) verify(); }
  else st[k] = e.target.value;
}
function onKey(e) {
  if (e.key === 'Escape' && st?.step !== 'name') { closeLogin(); return; }
  if (e.key !== 'Enter' || !st) return;
  e.preventDefault();
  ({ email: send, code: verify, name: saveName })[st.step]?.();
}
function onClick(e) {
  if (e.target.id === 'login' && st?.step !== 'name') { closeLogin(); return; }
  const b = e.target.closest('[data-l]'); if (!b || b.tagName === 'INPUT') return;
  const k = b.dataset.l;
  if (k === 'close') closeLogin();
  else if (k === 'send') send();
  else if (k === 'verify') verify();
  else if (k === 'saveName') saveName();
  else if (k === 'back') { st.step = 'email'; st.err = ''; st.code = ''; st.focus = true; drawLogin(); }
  else if (k === 'fill') { st.code = st.devCode; drawLogin(); verify(); }
}
async function send() {
  const s = st; if (s.busy || s.wait > 0) return;
  const email = s.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { s.err = 'Format email belum valid.'; s.errCode = 'bad_email'; drawLogin(); window.KuraFX?.shake?.(); return; }
  s.busy = true; s.err = ''; drawLogin();
  try {
    await detect();
    const r = await api.requestCode(email);
    s.email = email; s.step = 'code'; s.code = ''; s.devCode = r.devCode || ''; s.focus = true;
    s.wait = 45; clearInterval(s.timer); s.timer = setInterval(() => { s.wait--; if (s.wait <= 0) clearInterval(s.timer); if (st === s && s.step === 'code') { const b = document.querySelector('#login [data-l=send]'); if (b) { b.disabled = s.wait > 0; b.textContent = s.wait > 0 ? `Kirim ulang (${s.wait})` : 'Kirim ulang kode'; } } }, 1000);
  } catch (e) { s.err = errText(e); s.errCode = e.code; window.KuraFX?.shake?.(); }
  s.busy = false; if (st === s) drawLogin();
}
async function verify() {
  const s = st; if (s.busy) return;
  if (!/^\d{6}$/.test(s.code)) { s.err = 'Kodenya 6 angka.'; drawLogin(); return; }
  s.busy = true; s.err = ''; drawLogin();
  try {
    const r = await api.verifyCode(s.email, s.code);
    setSession({ token: r.token, user: r.user, at: Date.now() });
    if (r.user?.av && !myAvatar()) adoptAvatar(r.user.av);
    if (!myAvatar()) adoptAvatar(randomOpts());
    if (r.user?.name) S().settings.name = r.user.name;
    enter();
    s.busy = false;
    if (!r.user?.name) { s.step = 'name'; s.name = S().settings.name || ''; s.focus = true; drawLogin(); return; }
    done();
  } catch (e) { s.busy = false; s.err = errText(e); s.errCode = e.code; s.code = ''; drawLogin(); window.KuraFX?.shake?.(); setTimeout(() => document.getElementById('lgnC')?.focus(), 40); }
}
async function saveName() {
  const s = st, n = s.name.trim().slice(0, 32); if (s.busy) return;
  if (n.length < 2) { s.err = 'Nama minimal 2 huruf.'; drawLogin(); return; }
  s.busy = true; drawLogin();
  try { const r = await api.updateMe({ name: n }); patchMe(r.user || { name: n }); S().settings.name = n; save(); done(); }
  catch (e) { s.busy = false; s.err = errText(e); drawLogin(); }
}
function done() {
  const after = st?.after; closeLogin();
  syncAvatar(); pullMe(); refresh(true);
  toast(`Halo, ${me()?.name || S().settings.name || ''}! ✓`.replace(', !', '!'));
  updateTabs(); updateFab();
  if (/^#\/welcome/.test(location.hash) || !location.hash) { go('/today'); window.dispatchEvent(new HashChangeEvent('hashchange')); }
  else draw();
  after?.();
}

export function logout() {
  setSession(null);
  const l = S().lms; l.progress = {}; l.notes = {}; l.last = null; l.saved = []; l.seen = {};
  save(); toast('Udah keluar'); go('/today'); draw(true);
}
window.addEventListener('lms-logout', () => { toast('Sesi habis. Masuk lagi ya'); draw(); openLogin(); });
