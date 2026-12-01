// Profil (akun, avatar, progres) + Pengaturan tampilan. Bagian tema disalin dari Settings Kura (hubs.js)
// supaya pilihan skin, warna, gaya komponen, dan avatar sama persis dengan Kura.
import { S, save, draw, esc, page, ico, toast, go, skTabs, applyTheme, isDark, SKINS, skin, updateFab, updateTabs, openSheet, closeSheet, defaultTabs,
  isStandalone, canInstall, promptInstall, installSteps, platform, VERSION as KURA_VERSION } from '../core.js';
import { t as tr } from '../i18n.js';
import { randomOpts } from '../design/character.js';
import { APP } from './config.js';
import { KURA_BASE } from './kura-base.js';
import { api, loggedIn, me, isAdmin, isRealAdmin, viewAs, setViewAs, patchMe, errText, MODE } from './api.js';
import { courses, pct, avFull, myAvatar, syncAvatar, needLogin, L, lessonsOf, cover, pbar } from './store.js';
import { logout } from './gate.js';

let guestAv = null;
const profileView = {
  render() {
    const u = me(), av = myAvatar() || (guestAv ||= randomOpts());
    const cs = courses().filter((c) => pct(c) > 0);
    const done = Object.values(L().progress).filter((v) => v > 0).length;
    const role = u?.role === 'admin' ? 'Admin' : u?.role === 'mentor' ? 'Mentor' : 'Anggota';
    return page({
      crumb: ['Profil'], title: null,
      body: `<div class="card phero"><a class="ph-av" href="#/design" aria-label="Ubah avatar">${avFull(av, 128)}<span class="ph-ed">${ico('pencil', 14, 2.4)}</span></a>
          <div class="ph-in">${u ? `<h1 class="ch-t" data-notr>${esc(u.name || S().settings.name || 'Tanpa nama')}</h1><div class="sub" data-notr>${esc(u.email)}</div><span class="tag">${role}</span>${MODE === 'demo' ? ' <span class="tag">demo</span>' : ''}`
            : `<h1 class="ch-t">Tamu</h1><div class="sub">Belum masuk. Masuk pakai email buat akses penuh.</div>`}</div></div>
        ${u ? `<div class="stats3"><div class="card"><b>${done}</b><span>pelajaran selesai</span></div><div class="card"><b>${cs.length}</b><span>kelas diikuti</span></div><div class="card"><b>${L().saved.length}</b><span>buku disimpan</span></div></div>` : '<sakuga-button data-act="login" style="margin:14px 0 4px">Masuk pakai email</sakuga-button>'}
        ${cs.length ? `<div class="lbl sec">Kelas kamu</div><div class="stack tight">${cs.map((c) => `<a class="card lcard sm" href="#/kelas/${esc(c.id)}">${cover(c, 'sm')}<span class="grow"><b data-notr>${esc(c.title)}</b><span class="sub">${pct(c)}% · ${lessonsOf(c).length} pelajaran</span>${pbar(pct(c))}</span></a>`).join('')}</div>` : ''}
        <div class="lbl sec">Akun</div>
        <div class="menu">
          <a class="mrow" href="#/design"><span class="ico-l">${ico('user', 18)}</span><span class="grow">Ubah avatar<span class="sub" style="display:block">Karakter pixel ini muncul di chat & daftar anggota</span></span><span class="chev">›</span></a>
          ${u ? `<button class="mrow" data-act="rename"><span class="ico-l">${ico('pencil', 18)}</span><span class="grow">Ubah nama</span><span class="chev">›</span></button>` : ''}
          <a class="mrow" href="#/settings"><span class="ico-l">${ico('gear', 18)}</span><span class="grow">Tampilan & tema<span class="sub" style="display:block">Gelap/terang, skin, warna, bahasa</span></span><span class="chev">›</span></a>
          ${isAdmin() ? `<a class="mrow" href="#/admin"><span class="ico-l">${ico('shield', 18)}</span><span class="grow">Panel admin<span class="sub" style="display:block">Anggota, kelas, pustaka, Lab AI, tantangan</span></span><span class="chev">›</span></a>` : ''}
          ${u ? `<button class="mrow danger-row" data-act="logout"><span class="ico-l">${ico('logout', 18)}</span><span class="grow">${outArmed ? 'Tap lagi buat keluar' : 'Keluar'}</span></button>` : ''}
        </div>
        ${isRealAdmin() ? devCard() : ''}
        <div class="pwr">${esc(APP.name)} v${esc(APP.version)}</div>`,
    });
  },
  mount() { syncAvatar(); },
  on: {
    login() { needLogin(); },
    rename() { renameSheet(); },
    view(el) { const v = el.dataset.v; setViewAs(v === 'admin' ? '' : v); toast(v === 'admin' ? 'Balik ke Admin' : 'Preview aktif ✓'); draw(); },
    logout() {
      if (!outArmed) { outArmed = true; draw(); setTimeout(() => { outArmed = false; if (location.hash === '#/profil') draw(); }, 3000); return; }
      outArmed = false; logout();
    },
  },
};
let outArmed = false;
// Khusus developer/admin: lihat app dari sudut pandang peran lain. Cuma ngubah tampilan, server tetap pakai peran asli.
function devCard() {
  const cur = viewAs() || 'admin';
  return `<div class="lbl sec">Mode developer</div><div class="card"><div class="sub" style="margin-bottom:10px">Lihat app seperti yang dilihat peran lain. Cuma ngubah tampilan di perangkat ini.</div>
    <div class="chips">${[['admin', 'Admin'], ['mentor', 'Mentor'], ['member', 'Anggota'], ['guest', 'Tamu']].map(([k, n]) => `<button class="chip ${cur === k ? 'on' : ''}" data-act="view" data-v="${k}">${n}</button>`).join('')}</div></div>`;
}
function renameSheet() {
  const v = { n: me()?.name || S().settings.name || '' };
  openSheet({
    title: 'Ubah nama', focus: 'input', noSave: true,
    render: () => `<label class="field"><span class="lbl">Nama panggilan</span><input type="text" data-in="n" maxlength="32" value="${esc(v.n)}" autocomplete="nickname"></label><sakuga-button style="margin-top:14px" data-act="ok">Simpan</sakuga-button>`,
    input: { n(el) { v.n = el.value; } },
    on: {
      async ok() {
        const n = v.n.trim(); if (n.length < 2) { toast('Nama minimal 2 huruf'); return; }
        try { const r = await api.updateMe({ name: n }); patchMe(r.user || { name: n }); S().settings.name = n; save(); closeSheet(); toast('Nama disimpan ✓'); } catch (e) { toast(errText(e)); }
      },
    },
  });
}

/* ---------- Pengaturan tampilan (mirror Settings Kura) ---------- */
const hq = (t) => `<button class="hq" type="button" data-act="hq" aria-label="Info">?</button><span class="hqt" hidden>${esc(tr(t))}</span>`;
const SKC_KEYS = [['main', 'Garis & glow'], ['fill', 'Aksen tombol'], ['soft', 'Bayangan'], ['bg', 'Latar'], ['card', 'Kartu'], ['ink', 'Teks kartu']];
const LINE_SKINS = ['candy', 'neon', 'terminal', 'vapor', 'chalk', 'aura'];
const AURA_EL = [['Arcane', '#7c3aed', '#a78bfa'], ['Thunder', '#06b6d4', '#facc15'], ['Solar', '#dc2626', '#fb923c']];
const SKC_SW = ['#f94144', '#f3722c', '#f9c74f', '#90be6d', '#43aa8b', '#4cc9f0', '#4361ee', '#8f8df7', '#b5179e', '#ff6fb5', '#111114', '#ffffff'];
function skinColorUI(th) {
  const sk = th.skin || 'sakuga', o = (th.sc || {})[sk] || {}, root = getComputedStyle(document.documentElement);
  const cur = (k) => o[k] || ({ main: root.getPropertyValue('--pp-line'), soft: root.getPropertyValue('--skp-soft'), fill: root.getPropertyValue('--skp-fill'), bg: root.getPropertyValue('--bg'), card: root.getPropertyValue('--pp-card'), ink: root.getPropertyValue('--skp-ink') }[k] || '#888888').trim();
  const hex = (x) => (/^#[0-9a-f]{6}$/i.test(x) ? x : '#888888');
  return `<div class="lbl" style="margin:16px 0 8px">${tr('Warna tema ini')}</div>
    ${sk === 'aura' ? `<div class="skc-el">${AURA_EL.map(([n, f, s]) => `<button data-act="skel" data-f="${f}" data-s="${s}" style="--a:${f};--b:${s}"><i></i>${n}</button>`).join('')}</div>` : ''}
    <div class="skc-sw">${SKC_SW.map((c) => `<button style="background:${c}" data-act="skcp" data-v="${c}" aria-label="${c}"></button>`).join('')}</div>
    ${SKC_KEYS.map(([k, n]) => `<div class="colorrow"><span>${tr(n)}</span><input type="color" data-in="skc" data-ch="skc" data-k="${k}" value="${hex(cur(k))}">${o[k] ? `<button class="mini" data-act="skcx" data-k="${k}" type="button">${tr('Reset')}</button>` : ''}</div>`).join('')}
    ${Object.keys(o).length ? `<button class="skc-reset" style="margin:10px 0 0" data-act="skreset" type="button">${tr('Balikin warna tema')}</button>` : ''}`;
}
const openSecs = new Set(['Tema']);
document.addEventListener('toggle', (e) => { const d = e.target; if (d?.classList?.contains('sec-d')) { if (d.open) openSecs.add(d.dataset.sec); else openSecs.delete(d.dataset.sec); } }, true);
document.addEventListener('click', (e) => {
  const sum = e.target.closest?.('.sec-d > summary'); if (!sum) return;
  const d = sum.parentElement, body = d.querySelector('.sec-b'); if (!body || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault(); if (d._anim) return;
  const ease = 'cubic-bezier(.32, .72, 0, 1)';
  if (!d.open) { d.open = true; const h = body.scrollHeight; d._anim = body.animate([{ height: '0px', opacity: 0, paddingBottom: '0px' }, { height: h + 'px', opacity: 1, paddingBottom: '14px' }], { duration: 380, easing: ease }); d._anim.onfinish = () => { d._anim = null; }; }
  else { const h = body.scrollHeight; d._anim = body.animate([{ height: h + 'px', opacity: 1, paddingBottom: '14px' }, { height: '0px', opacity: 0, paddingBottom: '0px' }], { duration: 300, easing: ease }); d._anim.onfinish = () => { d.open = false; d._anim = null; }; }
}, true);
function foldSections(html) {
  const parts = html.split('<div class="lbl sec">');
  return parts[0] + parts.slice(1).map((chunk, i) => {
    const end = chunk.indexOf('</div>'), label = chunk.slice(0, end), rest = chunk.slice(end + 6);
    const key = label.replace(/<[^>]*>/g, '').replace(/[^\p{L}]+/gu, '').slice(0, 24) || String(i);
    return `<details class="sec-d" data-sec="${key}"${openSecs.has(key) ? ' open' : ''}><summary><span>${label}</span>${ico('down', 16, 2.6)}</summary><div class="sec-b">${rest}</div></details>`;
  }).join('');
}
export const settingsView = {
  render() {
    const s = S().settings, th = s.theme;
    return foldSections(page({
      crumb: [tr('Settings')], back: '#/__back', title: ['Tampilan', 'sesuai selera.'], color: 'ink',
      body: `<div class="lbl sec">${tr('Bahasa')}${hq('Ganti bahasa menu dan tombol. Isi kelas dan chat nggak ikut diterjemahin.')}</div>
        <div class="card">${skTabs(tr('Bahasa'), '__lang', 'v', [['id', 'Indonesia'], ['en', 'English']], s.lang || 'id')}</div>

        <div class="lbl sec">Tema</div>
        <div class="card">${skTabs(tr('Tampilan'), 'mode', 'k', [['light', tr('Terang')], ['dark', tr('Gelap')], ['auto', tr('Otomatis')]], th.mode)}<div class="sub" style="margin:12px 0 10px">Bentuk kotak, pola latar, dan efek tap/ketik ikut tema.</div>
          <div class="skins">${SKINS.map(([k, n]) => `<button class="${skin() === k ? 'on' : ''}" data-act="skin" data-k="${k}"><i></i><span data-notr>${n}</span></button>`).join('')}</div>${skinColorUI(th)}
          <div class="lbl" style="margin:18px 0 8px">${tr('Gaya komponen')}</div>
          ${skTabs(tr('Gaya komponen'), 'comp', 'k', [['sakuga', 'Sakuga'], ['aura', 'Aura Clash'], ['calm', tr('Kalem')]], s.comp || 'sakuga')}
          <div class="sub" style="margin-top:8px">${tr({ sakuga: 'Tombol, switch, centang, dan tab pakai efek gambar tangan Sakuga.', aura: 'Tiap komponen punya efek Aura Clash sendiri: tombol impact, switch flash-step, centang perisai pecah, tab tebasan energi, ketik percikan.', calm: 'Tanpa efek. Cuma gerak halus seperlunya.' }[s.comp || 'sakuga'])}</div></div>

        <div class="lbl sec">Avatar</div>
        <div class="card"><div class="sub" style="margin-bottom:10px">Avatar kamu melayang di pojok layar. Tap buat cari kelas, buku, atau anggota. Geser buat mindahin.</div>
          ${skTabs(tr('Tampilan avatar'), 'avView', 'k', [['full', tr('Full badan')], ['head', tr('Kepala aja')]], s.avatarView === 'head' ? 'head' : 'full')}
          <a class="btn sm" style="margin-top:12px;display:inline-block" href="#/design">Ubah avatar ›</a></div>

        <div class="lbl sec">Lainnya</div>
        <div class="menu"><div class="mrow" data-act="sound" style="cursor:pointer"><span class="grow">Suara<span class="sub" style="display:block">Bunyi pendek tiap tap dan efek</span></span><sakuga-toggle label="Suara" ${s.sound !== false ? 'checked' : ''}></sakuga-toggle></div></div>

        <div class="lbl sec">Install</div>
        <div class="card">${isStandalone() ? `<div class="sub" style="color:var(--ink)">${esc(APP.name)} udah terpasang di Home Screen ✓</div>` : `${canInstall() ? `<sakuga-button data-act="doInstall" style="margin-bottom:12px">Install ${esc(APP.name)}</sakuga-button>` : ''}<div class="inst">${Object.entries(installSteps()).map(([k, [n, t]]) => `<div class="inst-row${k === platform() ? ' me' : ''}" data-notr><b>${n}</b><span>${t}</span></div>`).join('')}</div>`}</div>

        <div class="lbl sec">Reset</div>
        <sakuga-button variant="secondary" data-act="resetLook">Reset tampilan ke default</sakuga-button>
        <div class="sub" style="margin:6px 4px 0">Tema, warna, dan tab balik ke awal. Progres belajar nggak dihapus.</div>`,
    })) + `<div class="pwr">${esc(APP.name)} v${esc(APP.version)} · Kura ${esc(KURA_BASE || KURA_VERSION)}<br><span>Dibuat oleh</span> <a href="https://www.linkedin.com/in/rama9dhan" target="_blank" rel="noopener noreferrer">Rama Dhan</a></div>`;
  },
  input: { skc(el) { const th = S().settings.theme, sk = th.skin || 'sakuga'; th.sc = th.sc || {}; (th.sc[sk] = th.sc[sk] || {})[el.dataset.k] = el.value; save(); applyTheme(); } },
  change: { skc() { draw(); } },
  on: {
    mode(el) { S().settings.theme.mode = el.dataset.k; save(); applyTheme(); draw(); },
    avView(el) { S().settings.avatarView = el.dataset.k; save(); updateFab(); draw(); },
    comp(el) { S().settings.comp = el.dataset.k; save(); window.KuraComp?.(); draw(); },
    skin(el) { S().settings.theme.skin = el.dataset.k; save(); applyTheme(); draw(); },
    hq(el) { const t = el.nextElementSibling; if (t) t.hidden = !t.hidden; },
    skcp(el) { const th = S().settings.theme, sk = th.skin || 'sakuga'; th.sc = th.sc || {}; const o = (th.sc[sk] = th.sc[sk] || {}); o.fill = el.dataset.v; if (LINE_SKINS.includes(sk)) o.main = el.dataset.v; save(); applyTheme(); draw(); },
    skel(el) { const th = S().settings.theme, sk = th.skin || 'sakuga'; th.sc = th.sc || {}; const o = (th.sc[sk] = th.sc[sk] || {}); o.fill = el.dataset.f; o.soft = el.dataset.s; S().settings.auraEl = el.textContent.trim().toLowerCase(); if (isDark()) o.main = el.dataset.s; save(); applyTheme(); draw(); },
    skcx(el) { const th = S().settings.theme, sk = th.skin || 'sakuga'; if (th.sc?.[sk]) delete th.sc[sk][el.dataset.k]; save(); applyTheme(); draw(); },
    skreset() { const th = S().settings.theme; if (th.sc) delete th.sc[th.skin || 'sakuga']; save(); applyTheme(); draw(); },
    sound() { const st = S().settings; st.sound = st.sound === false; save(); draw(); if (st.sound) window.KuraFX?.play('pon'); },
    async doInstall() { await promptInstall(); draw(); },
    resetLook() {
      const st = S().settings, keep = st.theme.mode;
      st.theme = { mode: keep, preset: 'kura', shadow: 'lavender', custom: {}, skin: 'sakuga', sc: {} };
      st.tabs = defaultTabs(); st.names = {}; st.titles = {}; st.sound = true; st.editMode = false; delete st.fab;
      save(); applyTheme(); updateTabs(); updateFab(); draw(); toast('Tampilan balik ke default ✓');
    },
  },
};

export default {
  id: 'profil', name: 'Profil', href: '/profil',
  routes: { '/profil': profileView },
};
