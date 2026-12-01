// Chat komunitas: beberapa channel, pesan dicek tiap beberapa detik. Plus daftar anggota.
import { esc, page, ico, draw, go, toast, openSheet, closeSheet } from '../core.js';
import { localize } from '../i18n.js';
import { api, loggedIn, me, isAdmin, isStaff, errText, MODE } from './api.js';
import { C, avHead, linkify, ago, refresh, needLogin, L, copy, demoBadge, locale } from './store.js';
import { save } from '../core.js';

const cache = new Map(); // ch -> messages[]
const chans = () => C().channels || [];
const lockedPage = (crumb) => page({ crumb, title: ['Chat', 'Ngobrol bareng.'], color: 'teal',
  body: `<div class="empty"><b>${ico('lock', 18, 2.4)} Khusus anggota</b><span>Masuk pakai email yang terdaftar buat ikut ngobrol di komunitas.</span></div><sakuga-button style="margin-top:14px" data-act="login">Masuk</sakuga-button>` });

const listView = {
  render() {
    if (!loggedIn()) return lockedPage(['Chat']);
    return page({
      crumb: ['Chat'], title: ['Chat', 'Ngobrol bareng.'], color: 'teal',
      body: `${demoBadge()}<div class="menu">${chans().map((c) => { const last = (cache.get(c.id) || []).slice(-1)[0]; const unread = last && last.at > (L().seen[c.id] || 0) && last.email !== me()?.email; return `<a class="mrow chrow" href="#/chat/${esc(c.id)}"><span class="hash">#</span><span class="grow"><b data-notr>${esc(c.name)}</b>${c.locked ? ` <span class="tag">${ico('lock', 10, 2.6)} admin</span>` : ''}<span class="sub clamp1" data-notr>${last ? `${esc(last.name)}: ${esc(last.text)}` : esc(c.desc || '')}</span></span>${unread ? '<i class="dot" aria-label="Pesan baru"></i>' : '<span class="chev">›</span>'}</a>`; }).join('') || '<div class="mrow muted">Belum ada channel</div>'}</div>
        <div class="menu" style="margin-top:12px"><a class="mrow" href="#/chat/anggota"><span class="ico-l">${ico('users', 18)}</span><span class="grow">Anggota komunitas</span><span class="chev">›</span></a></div>`,
    });
  },
  mount() {
    if (!loggedIn()) return;
    refresh();
    // Ambil pesan terakhir tiap channel buat pratinjau (sekali per buka halaman).
    Promise.all(chans().map((c) => api.chat(c.id, 0).then((r) => cache.set(c.id, r.messages || [])).catch(() => {}))).then(() => { if (location.hash === '#/chat') draw(); });
  },
  on: { login() { needLogin(); } },
};

/* ---------- satu channel ---------- */
let poll = null, curCh = null, sending = false;
const msgHTML = (list) => {
  const u = me(); let out = '', prev = null, prevDay = '';
  for (const m of list) {
    const day = new Date(m.at).toDateString();
    if (day !== prevDay) { out += `<div class="mday"><span>${esc(new Date(m.at).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }))}</span></div>`; prevDay = day; prev = null; }
    const mine = u && m.email === u.email, cont = prev && prev.email === m.email && m.at - prev.at < 5 * 6e4;
    const img = (m.text.match(/https?:\/\/\S+\.(?:png|jpe?g|gif|webp)(?:\?\S*)?/i) || [])[0];
    out += `<div class="msg${mine ? ' me' : ''}${cont ? ' cont' : ''}" data-mid="${esc(m.id)}">${!mine ? `<span class="m-av">${cont ? '' : avHead(m.av, 34, m.name)}</span>` : ''}<div class="m-b">${!cont && !mine ? `<span class="m-n" data-notr>${esc(m.name)}${m.role === 'admin' ? ' <i class="role">admin</i>' : m.role === 'mentor' ? ' <i class="role">mentor</i>' : ''}</span>` : ''}<button class="m-t" data-act="msg" data-id="${esc(m.id)}" data-notr>${linkify(m.text)}${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ''}<time>${esc(new Date(m.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }))}</time></button></div></div>`;
    prev = m;
  }
  return out || '<div class="empty" style="margin-top:20px"><b>Masih sepi</b><span>Jadi yang pertama ngobrol di sini.</span></div>';
};
function nearBottom() { return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 160; }
function toBottom(smooth) { window.scrollTo({ top: document.documentElement.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }
function paint(ch, stick) {
  const box = document.getElementById('msgs'); if (!box || curCh !== ch) return;
  const list = cache.get(ch) || [];
  box.replaceChildren(localize(msgHTML(list)));
  if (list.length) { L().seen[ch] = list[list.length - 1].at; save(); }
  if (stick) toBottom(false);
}
async function pull(ch, first = false) {
  const list = cache.get(ch) || [], after = first ? 0 : list.length ? list[list.length - 1].at : 0;
  try {
    const r = await api.chat(ch, after), got = r.messages || [];
    if (first) { cache.set(ch, got); paint(ch, true); return; }
    const ids = new Set(list.map((m) => m.id)), fresh = got.filter((m) => !ids.has(m.id));
    if (fresh.length) { const stick = nearBottom(); cache.set(ch, [...list, ...fresh].slice(-300)); paint(ch, stick); }
  } catch (e) { if (first) { const box = document.getElementById('msgs'); if (box) box.innerHTML = `<div class="empty"><b>Gagal muat pesan</b><span>${esc(errText(e))}</span></div>`; } }
}
async function send() {
  const ta = document.getElementById('cin'), ch = curCh; if (!ta || sending) return;
  const text = ta.value.trim(); if (!text) return;
  sending = true; ta.value = ''; grow(ta);
  const u = me(), tmp = { id: 'tmp' + Date.now(), email: u.email, name: u.name, av: u.av, text, at: Date.now(), role: u.role };
  cache.set(ch, [...(cache.get(ch) || []), tmp]); paint(ch, true);
  try {
    const r = await api.send(ch, text);
    cache.set(ch, (cache.get(ch) || []).map((m) => (m.id === tmp.id ? r.message : m))); paint(ch, false);
    window.KuraFX?.play?.('pon');
  } catch (e) {
    cache.set(ch, (cache.get(ch) || []).filter((m) => m.id !== tmp.id)); paint(ch, false);
    ta.value = text; toast(errText(e));
  } finally { sending = false; ta.focus(); }
}
function grow(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; }
const chanView = {
  render({ ch }) {
    const c = chans().find((x) => x.id === ch);
    if (!loggedIn()) return lockedPage([['Chat', '#/chat'], '#' + ch]);
    if (!c) return page({ crumb: [['Chat', '#/chat'], '…'], back: '#/chat', title: null, body: '<div class="empty"><b>Channel nggak ada</b><span>Mungkin udah dihapus admin.</span></div>' });
    const canPost = !c.locked || isStaff();
    return page({
      crumb: [['Chat', '#/chat'], '#' + c.name], back: '#/chat', title: null,
      body: `<div class="chat-h"><b data-notr># ${esc(c.name)}</b><span class="sub" data-notr>${esc(c.desc || '')}</span></div>
        <div class="msgs" id="msgs">${cache.has(ch) ? msgHTML(cache.get(ch)) : '<div class="sub center" style="padding:30px 0">Memuat pesan…</div>'}</div>
        ${canPost ? `<div class="composer card"><textarea id="cin" rows="1" maxlength="2000" placeholder="Tulis pesan ke #${esc(c.name)}" aria-label="Pesan" enterkeyhint="send"></textarea><button class="send" id="csend" data-act="send" aria-label="Kirim">${ico('send', 20, 2.4)}</button></div>`
        : '<div class="composer ro">Cuma admin & mentor yang bisa nulis di sini.</div>'}`,
    });
  },
  mount(root, { ch }) {
    if (!loggedIn()) return;
    curCh = ch; clearInterval(poll);
    setTimeout(() => toBottom(false), 0);
    pull(ch, !cache.has(ch));
    poll = setInterval(() => { if (!document.hidden) pull(ch); }, MODE === 'live' ? 4000 : 6000);
    const ta = root.querySelector('#cin');
    if (ta) {
      const touch = matchMedia('(pointer: coarse)').matches;
      ta.addEventListener('input', () => grow(ta));
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && (!touch || e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } });
    }
  },
  unmount() { clearInterval(poll); poll = null; curCh = null; },
  on: {
    login() { needLogin(); },
    send() { send(); },
    msg(el, e, { ch }) {
      if (e.target.closest('a')) return;
      const m = (cache.get(ch) || []).find((x) => x.id === el.dataset.id); if (!m) return;
      const mine = m.email === me()?.email;
      openSheet({
        title: 'Pesan', noSave: true,
        render: () => `<div class="card les-body" style="margin-bottom:12px" data-notr>${linkify(m.text)}</div>
          <div class="menu"><button class="mrow" data-act="cp"><span class="ico-l">${ico('copy', 18)}</span><span class="grow">Salin teks</span></button>
          ${mine || isAdmin() ? `<button class="mrow danger-row" data-act="unsend"><span class="ico-l">${ico('trash', 18)}</span><span class="grow">Hapus pesan</span></button>` : ''}</div>`,
        on: {
          cp() { copy(m.text); closeSheet(true); },
          async unsend() {
            closeSheet(true);
            try { await api.unsend(ch, m.id); cache.set(ch, (cache.get(ch) || []).filter((x) => x.id !== m.id)); paint(ch, false); toast('Pesan dihapus'); } catch (er) { toast(errText(er)); }
          },
        },
      });
    },
  },
};

/* ---------- anggota ---------- */
let members = null;
const memberView = {
  render() {
    if (!loggedIn()) return lockedPage([['Chat', '#/chat'], 'Anggota']);
    const list = members || [];
    const role = (r) => (r === 'admin' ? '<span class="tag">admin</span>' : r === 'mentor' ? '<span class="tag">mentor</span>' : '');
    return page({
      crumb: [['Chat', '#/chat'], 'Anggota'], back: '#/chat', title: ['Anggota', `${list.filter((m) => !m.pending).length || ''} orang kreatif.`.trim()], color: 'teal',
      body: `${members ? `<div class="mgrid">${list.filter((m) => !m.pending).map((m) => `<div class="card mcard">${avHead(m.av, 56, m.name)}<b data-notr>${esc(m.name || '—')}</b>${role(m.role)}</div>`).join('')}</div>` : '<div class="sub center" style="padding:30px 0">Memuat…</div>'}
        ${isAdmin() ? '<div class="center" style="margin-top:16px"><a class="link" href="#/admin/anggota">Kelola anggota ›</a></div>' : ''}`,
    });
  },
  mount() { if (!loggedIn()) return; api.members().then((r) => { members = r.members || []; if (location.hash === '#/chat/anggota') draw(); }).catch((e) => toast(errText(e))); },
  on: { login() { needLogin(); } },
};

export default {
  id: 'chat', name: 'Chat', href: '/chat',
  routes: { '/chat': listView, '/chat/anggota': memberView, '/chat/:ch': chanView },
};
