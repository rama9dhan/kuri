import './sakuga-kit.js';
import './sakuga-extra.js';
import './aura-comp.js';
// KURI — app komunitas belajar bikin video, aplikasi, website, game pakai AI, dibangun di atas tampilan Kura (core.js, tema Sakuga, avatar pixel).
// Modul baru: bikin file di js/lms/ yang export { id, name, href, routes, defaults? }, lalu daftarkan di MODULES.
import { registry, registerDefaults, route, load, save, start, setTipProvider, S, UI_ICONS, TAB_ICONS, draw, updateFab } from './core.js';
import { APP } from './lms/config.js';
import design from './design.js';
import kelas from './lms/kelas.js';
import pustaka from './lms/pustaka.js';
import lab from './lms/lab.js';
import karya from './lms/karya.js';
import chat from './lms/chat.js';
import profil, { settingsView } from './lms/profil.js';
import admin from './lms/admin.js';
import { homeView, tips } from './lms/home.js';
import { welcomeView } from './lms/gate.js';
import { lmsDefaults, refresh, pullMe } from './lms/store.js';
import { detect, loggedIn } from './lms/api.js';

// Ikon tambahan (garis 24px, gaya sama dengan ikon Kura).
Object.assign(UI_ICONS, {
  play: '<path d="M7 4.5v15l12.5-7.5z"/>',
  book: '<path d="M4 4.5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 4.5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  chat: '<path d="M4 5.5h16v10H10l-4.5 4v-4H4z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>',
  box: '<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  tools: '<path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/><path d="M4 4l4 4M3.5 8 8 3.5"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  text: '<path d="M5 6h14M5 10h14M5 14h10M5 18h7"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  users: '<circle cx="9" cy="9" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 5.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
  send: '<path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m10 13 4-4"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
  logout: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 16v4h16v-4"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 8.5 13.2 10.8 15.5 12 13.2 13.2 12 15.5 10.8 13.2 8.5 12 10.8 10.8z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10C19.5 15.4 12 20 12 20z"/>',
});
Object.assign(TAB_ICONS, {
  box: '<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  play: '<rect x="3" y="4.5" width="18" height="15"/><path d="M10 9v6l5-3z"/>',
  chat: '<path d="M3.5 5h17v11h-10l-5 4v-4h-2z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 8 0 0 1 16 0v1"/>',
  spark: '<path d="M12 2.5 14.2 9.8 21.5 12 14.2 14.2 12 21.5 9.8 14.2 2.5 12 9.8 9.8z"/><path d="M19 3v3M17.5 4.5h3"/>',
});

const lms = { id: 'lms', name: 'LMS', hidden: true, defaults: lmsDefaults };
const MODULES = [lms, kelas, pustaka, lab, karya, chat, profil, admin, { ...design, name: 'Avatar' }];
MODULES.forEach((m) => {
  registry.push(m);
  if (m.defaults) registerDefaults(m.id, m.defaults);
  Object.entries(m.routes || {}).forEach(([p, v]) => route(p, v));
});
route('/today', homeView);
route('/settings', settingsView);
route('/welcome', welcomeView);

load();
// HP yang udah pernah buka versi lama: tambah tab baru & ganti nama tab sesuai config, tanpa ngacak tab buatan sendiri.
{
  const st = S().lms, tabs = S().settings.tabs;
  if (st && st.tabsVer !== APP.tabsVer && Array.isArray(tabs)) {
    const want = APP.tabs();
    want.forEach((w, i) => {
      const cur = tabs.find((t) => t.id === w.id);
      if (!cur) tabs.splice(Math.min(i, tabs.length), 0, w);
    });
    st.tabsVer = APP.tabsVer; save();
  }
}
document.title = APP.name;
setTipProvider(tips);
start();

// Cek server (live / demo), lalu ambil konten & profil terbaru.
detect().then(() => { refresh(true); if (loggedIn()) pullMe(); draw(); updateFab(); });
// Konten dicek ulang tiap app dibuka lagi.
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
window.__kuri = { S }; // buat debug di Safari Web Inspector
