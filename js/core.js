// KURA core — storage, router, UI helpers, mascot. Everything stays in localStorage on this device.
import { setLang, getLang, localize, trText } from './i18n.js';
import { APP } from './lms/config.js'; // KURI PATCH
import { buildGrid, toSVGTight, toSVGSized, toSVGHead } from './design/character.js';
export const VERSION = '2.0.6';

/* ---------- small utils ---------- */
export const uid = () => Math.random().toString(36).slice(2, 10);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const num = (v, d = 0) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : d; };

/* ---------- dates (local, YYYY-MM-DD keys) ---------- */
export const keyOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => keyOf();
export const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const dayNum = (k) => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const daysBetween = (a, b) => dayNum(b) - dayNum(a);
export const weekOf = (k = today()) => { const dow = (fromKey(k).getDay() + 6) % 7; const mon = addDays(k, -dow); return Array.from({ length: 7 }, (_, i) => addDays(mon, i)); };
export const DOW_MON = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
export const fmtTime = (hhmm) => { const [h, m] = String(hhmm).split(':').map(Number); return new Date(2000, 0, 1, h || 0, m || 0).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
export const nowHHMM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export const loc = () => (getLang() === 'en' ? 'en-US' : 'id-ID');
export const fmtDate = (k, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => fromKey(k).toLocaleDateString(loc(), opts);

/* ---------- storage ---------- */
const KEY = APP.storeKey; // KURI PATCH
let state = null;
const defaultsFns = {};
export function moveItem(arr, from, to) { if (from === to || from < 0 || to < 0) return; const [x] = arr.splice(from, 1); arr.splice(to, 0, x); }
export const registry = []; // modules, filled by app.js
export function registerDefaults(id, fn) { defaultsFns[id] = fn; }
const baseDefaults = () => ({ v: 1, settings: { name: '', currency: '$', hideMoney: false, onboarded: false, off: {}, installTipHidden: false, tabs: null, names: {}, titles: {}, links: {}, editMode: false, lang: 'id', sound: true, theme: { mode: 'dark', preset: 'kura', shadow: 'lavender', custom: {} }, comp: 'sakuga', avatarView: 'full', ...(APP.settings || {}) } });
function ensure() {
  const b = baseDefaults();
  state.settings = Object.assign(b.settings, state.settings || {});
  for (const k of ['off', 'names', 'titles', 'links']) if (!state.settings[k] || typeof state.settings[k] !== 'object') state.settings[k] = {};
  if (!state.settings.theme || typeof state.settings.theme !== 'object') state.settings.theme = b.settings.theme;
  state.settings.theme.custom = state.settings.theme.custom || {};
  setLang(state.settings.lang);
  if (!Array.isArray(state.settings.tabs) || !state.settings.tabs.length) state.settings.tabs = defaultTabs();
  // v1.2: tab Ideas pindah ke Routine, tab Design ditambahkan. Berjalan sekali per data (flag di settings.migrated).
  if (!state.settings.migrated || typeof state.settings.migrated !== 'object') state.settings.migrated = {};
  if (!APP.skipMigrations) { // KURI PATCH: migrasi tab Kura nggak berlaku di sini
  if (!state.settings.migrated.ideasToRoutine) {
    state.settings.migrated.ideasToRoutine = true;
    const rt = state.settings.tabs.find((t) => t.kind === 'hub' && t.id === 'routine');
    if (rt) {
      rt.items = rt.items || [];
      if (!rt.items.includes('ideas')) { const at = rt.items.indexOf('@trackers'); rt.items.splice(at < 0 ? rt.items.length : at, 0, 'ideas'); }
    }
    state.settings.tabs = state.settings.tabs.filter((t) => t.module !== 'ideas');
    if (!state.settings.tabs.some((t) => t.module === 'design')) state.settings.tabs.push({ id: 'design', label: 'Design', icon: 'design', kind: 'module', module: 'design' });
  }
  // v1.7: tab Notes ditambah kalau tab bar masih muat.
  if (!state.settings.migrated.notesTab) {
    state.settings.migrated.notesTab = true;
    if (!state.settings.tabs.some((t) => t.module === 'notes') && state.settings.tabs.filter((t) => !t.hidden).length < 6) {
      const at = state.settings.tabs.findIndex((t) => t.id === 'studio');
      state.settings.tabs.splice(at < 0 ? state.settings.tabs.length : at, 0, { id: 'notes', label: 'Notes', icon: 'note', kind: 'module', module: 'notes' });
    }
  }
  // v1.7.2: tab Posting pindah ke dalam Studio.
  if (!state.settings.migrated.postingInStudio) {
    state.settings.migrated.postingInStudio = true;
    state.settings.tabs = state.settings.tabs.filter((t) => t.module !== 'social');
    if (!state.settings.tabs.some((t) => t.module === 'studio')) state.settings.tabs.push({ id: 'studio', label: 'Studio', icon: 'studio', kind: 'module', module: 'studio' });
  }
  // v1.8: Today→Home, Routine→Personal, Studio/Design → hub Tools, tab Games baru.
  if (!state.settings.migrated.v18tabs) {
    state.settings.migrated.v18tabs = true;
    const old = state.settings.tabs, D = defaultTabs();
    const rt = old.find((t) => t.kind === 'hub' && t.id === 'routine');
    if (rt) {
      if (rt.label === 'Routine') rt.label = 'Personal';
      if (!rt.title || rt.title[0] === 'One hub.') rt.title = D[1].title;
      rt.items = (rt.items || []).filter((k) => !TOOL_ITEMS.includes(k));
      for (const k of ['reminders']) if (!rt.items.includes(k)) rt.items.splice(Math.max(0, rt.items.indexOf('@trackers')), 0, k);
    }
    const custom = old.filter((t) => !['today', 'routine', 'notes', 'tools', 'games'].includes(t.id) && !['studio', 'design', 'social', 'notes'].includes(t.module));
    const td = old.find((t) => t.kind === 'today'); if (td && td.label === 'Today') { td.label = 'Home'; td.icon = 'home'; }
    const nt = old.find((t) => t.module === 'notes');
    state.settings.tabs = [td || D[0], rt || D[1], nt || D[2], D[3], D[4], ...custom];
  }
  // v1.9.2: Gajian jadi tab "Rencana" di dalam Keuangan
  if (!state.settings.migrated.v191) {
    state.settings.migrated.v191 = true;
    for (const t of state.settings.tabs) if (t.items) t.items = t.items.filter((k) => k !== 'payday');
    if (state.settings.theme && ['y2k', 'cozy', 'paper'].includes(state.settings.theme.skin)) state.settings.theme.skin = 'sakuga';
  }
  // v1.9.3: Personal default cuma Olahraga, Makanan, Obat (Skincare, Pengingat, Water dihapus dari default)
  // v2.0: Tampilan disederhanakan (cuma Terang/Gelap/Otomatis). Bayangan custom pindah ke warna tema Sakuga.
  if (!state.settings.migrated.v200) {
    state.settings.migrated.v200 = true;
    const th = state.settings.theme; th.sc = th.sc || {};
    const shc = th.custom?.shadow || (th.shadow && th.shadow !== 'lavender' && SHADOWS[th.shadow] ? SHADOWS[th.shadow].soft : null);
    if (shc && !th.sc.sakuga?.soft) (th.sc.sakuga = th.sc.sakuga || {}).soft = shc;
    th.custom = {}; th.preset = 'kura'; th.shadow = 'lavender';
    if (!state.settings.comp) state.settings.comp = 'sakuga';
    if (!state.settings.avatarView) state.settings.avatarView = 'full';
  }
  if (!state.settings.migrated.v193) {
    state.settings.migrated.v193 = true;
    const rt = state.settings.tabs.find((t) => t.kind === 'hub' && t.id === 'routine');
    if (rt && rt.items) rt.items = rt.items.filter((k) => !['skincare', 'reminders', '@trackers'].includes(k) && !String(k).startsWith('tracker:'));
  }
  // v1.9: Stiker dihapus; Keuangan & Hitung mundur masuk Tools.
  if (!state.settings.migrated.v19tools) {
    state.settings.migrated.v19tools = true;
    for (const t of state.settings.tabs) if (t.items) t.items = t.items.filter((k) => k !== 'stickers');
    const tl = state.settings.tabs.find((t) => t.id === 'tools');
    if (tl) { for (const k of ['countdown', 'focus', 'finance']) if (!tl.items.includes(k)) tl.items.unshift(k); }
  }
  } // KURI PATCH
  for (const [id, fn] of Object.entries(defaultsFns)) {
    if (typeof fn !== 'function') continue;
    if (!state[id] || typeof state[id] !== 'object') state[id] = fn();
    else { const d = fn(); for (const k in d) if (!(k in state[id])) state[id][k] = d[k]; }
  }
}
export function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
  state = raw && typeof raw === 'object' ? raw : baseDefaults();
  ensure();
  return state;
}
export const S = () => state;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Could not save on this device'); } try { window.KuraSaved?.(); } catch {} }
export function replaceState(obj) { state = obj; ensure(); save(); }
export function resetState() { try { localStorage.removeItem(KEY); } catch (e) {} state = baseDefaults(); ensure(); save(); }
export const isOn = (id) => !state.settings.off[id];
export const money = (n, hideable = true) => {
  if (hideable && state.settings.hideMoney) return state.settings.currency + '•••';
  const v = Number(n) || 0;
  return (v < 0 ? '-' : '') + state.settings.currency + Math.abs(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

/* ---------- router & views ---------- */
// A view is { render(params) -> html, mount?(root, params), unmount?(), on?:{act(el, ev, params)}, input?:{}, change?:{} }
const routes = [];
let cur = null, root = null, sheetRoot = null;
export function route(pattern, view) {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
  routes.push({ re, keys, view });
}
export const go = (path) => { location.hash = '#' + path; };
function match(path) {
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) { const p = {}; r.keys.forEach((k, i) => (p[k] = decodeURIComponent(m[i + 1]))); return { view: r.view, params: p, path }; }
  }
  return null;
}
function onRoute() {
  const path = location.hash.replace(/^#/, '') || '/today';
  let m = match(path) || match('/today');
  if (!state.settings.onboarded) m = match('/welcome');
  try { cur?.view.unmount?.(); } catch (e) { console.error(e); }
  closeSheet(true);
  cur = m;
  // Pindah halaman: langsung ganti tanpa animasi (seperti tab bar iOS), jadi nggak ada kedip.
  draw(true); updateTabs(m.path);
  booted = true;
}
let booted = false;
// Tahan redraw sebentar setelah tap, supaya animasi Sakuga (toggle, checkbox, tab, squash kotak) sempat main
// sebelum elemennya diganti. sakuga-kit.js yang manggil holdDraw.
let holdUntil = 0, heldTop = null, heldSheet = false;
export function holdDraw(ms) { holdUntil = Math.max(holdUntil, performance.now() + ms); }
window.KuraHoldDraw = holdDraw;
function held(fn) {
  const wait = holdUntil - performance.now(); if (wait <= 0) return false;
  clearTimeout(held._t); held._t = setTimeout(fn, wait + 10); return true;
}
export function draw(top = false) {
  if (!cur) return;
  if (!top && held(() => { const t = !!heldTop; heldTop = null; draw(t); })) { heldTop = heldTop || top; return; }
  if (top) { holdUntil = 0; clearTimeout(held._t); heldTop = null; }
  const y = window.scrollY;
  const before = top ? null : keysIn(root);
  root.replaceChildren(localize(cur.view.render(cur.params)));
  if (before) markNew(root, before);
  // Entrance motion plays only on route change (draw(true)), not on every small redraw.
  root.classList.toggle('route-in', top);
  cur.view.mount?.(root, cur.params);
  lockCrumb();
  window.scrollTo(0, top ? 0 : y);
}
// Header dikunci di tempatnya (position: fixed) biar nggak ikut naik waktu scroll; ruangnya dijaga spacer, posisinya diukur dari #app.
export function lockCrumb() {
  const app = document.getElementById('app'), c = app?.querySelector(':scope > .crumb'); if (!c) return;
  let sp = app.querySelector(':scope > .crumb-sp');
  if (!sp) { sp = document.createElement('div'); sp.className = 'crumb-sp'; sp.setAttribute('aria-hidden', 'true'); app.insertBefore(sp, c); }
  // offset* (bukan getBoundingClientRect) biar nggak kena animasi scale waktu app baru kebuka
  const cs = getComputedStyle(app), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, ow = app.offsetWidth, ol = app.offsetLeft;
  c.classList.add('fx'); c.style.left = (ol + pl) + 'px'; c.style.width = Math.max(120, ow - pl - pr - 4) + 'px';
  sp.style.height = (c.offsetHeight + 8) + 'px';
}
window.addEventListener('resize', () => lockCrumb());
window.addEventListener('orientationchange', () => setTimeout(lockCrumb, 120));
document.fonts?.ready?.then(() => lockCrumb());

// Elemen ber-id yang baru muncul setelah redraw dikasih fade-in, jadi nggak "pop" tiba-tiba.
const KEY_SEL = '[data-ro-id], [data-id], [data-i], .swrow, .note';
function keysIn(el) { const s = new Set(); el.querySelectorAll(KEY_SEL).forEach((n) => s.add(keyOfEl(n))); return s; }
const keyOfEl = (n) => n.tagName + ':' + (n.dataset.roId || n.dataset.id || n.dataset.i || '') + ':' + (n.dataset.act || '') + ':' + (n.className || '').toString().split(' ')[0];
function markNew(el, before) {
  if (!before.size) return;
  el.querySelectorAll(KEY_SEL).forEach((n) => { if (!before.has(keyOfEl(n)) && !n.parentElement?.closest('.k-in')) n.classList.add('k-in'); });
}

function delegate(el, ctxFn) {
  el.addEventListener('click', (e) => {
    // Klik dari dalam switch/checkbox Sakuga diabaikan; aksinya jalan lewat event change (sakuga-kit.js), sekali per tap.
    if (e.composedPath().some((n) => n.tagName === 'SAKUGA-TOGGLE' || n.tagName === 'SAKUGA-CHECKBOX')) return;
    const t = e.target.closest('[data-act]');
    if (!t || !el.contains(t)) return;
    const act = t.dataset.act;
    if (act === 'pet') { petTalk(t); return; }
    if (act === '__close') { closeSheet(); return; }
    if (act === '__cur') { currencySheet(); return; }
    if (act === '__mode') { state.settings.theme.mode = isDark() ? 'light' : 'dark'; save(); applyTheme(); draw(); return; }
    if (act === '__back') { e.preventDefault(); if (history.length > 1) history.back(); else go('/today'); return; }
    if (act === '__title') { editTitle(); return; }
    if (act === '__lang') { state.settings.lang = t.dataset.v === 'en' ? 'en' : 'id'; setLang(state.settings.lang); save(); draw(true); updateTabs(); return; }
    if (act === '__editoff') { state.settings.editMode = false; save(); draw(); return; }
    const ctx = ctxFn();
    const fn = ctx?.on?.[act];
    if (!fn) return;
    // Hapus apa pun bisa diurungkan: simpan salinan data sebelum aksi hapus, lalu tawarkan Urungkan.
    const isDel = DEL_RE.test(act) || !!t.closest('.swdel');
    const snap = isDel ? JSON.stringify(state) : null;
    const r = fn(t, e, ctx.params);
    if (snap) Promise.resolve(r).finally(() => { if (JSON.stringify(state) !== snap) offerUndo(snap); });
  });
  el.addEventListener('input', (e) => {
    const t = e.target.closest('[data-in]'); if (!t || !el.contains(t)) return;
    const ctx = ctxFn(); ctx?.input?.[t.dataset.in]?.(t, e, ctx.params);
  });
  el.addEventListener('change', (e) => {
    const t = e.target.closest('[data-ch]'); if (!t || !el.contains(t)) return;
    const ctx = ctxFn(); ctx?.change?.[t.dataset.ch]?.(t, e, ctx.params);
  });
  // Drag-reorder finished: view.reorder[key]({ from, to, id })
  el.addEventListener('kura-reorder', (e) => {
    const ctx = ctxFn(); ctx?.reorder?.[e.detail.key]?.(e.detail, ctx.params);
  });
}

/* ---------- row gestures: swipe left = delete, long-press then drag = reorder ---------- */
// Markup contract (see styles.css .swrow):
//   <div class="swrow [sw-on]" data-ro-id="..">           one row (swipe-enabled if it has a .swdel)
//     <div class="swbody">…row content…</div>
//     <button class="swdel" data-act="delX" …>Hapus</button>  the existing delete action, revealed by swiping
//   <div data-reorder="key">…swrow children…</div>          container whose rows can be dragged
// Swipe-delete asks for confirmation first, then clicks the .swdel button so the module's own action runs.
const SW_W = 84, LONG_MS = 420;
let swBypass = false, swSuppressUntil = 0;
export function closeSwipeRows(except = null) {
  document.querySelectorAll('.swrow.open').forEach((r) => { if (r !== except) r.classList.remove('open'); });
}
function attachRowGestures(el) {
  let g = null;
  const suppress = () => { swSuppressUntil = Date.now() + 350; };
  // Confirm before the revealed delete button runs its action.
  el.addEventListener('click', (e) => {
    if (Date.now() < swSuppressUntil) { e.preventDefault(); e.stopPropagation(); return; }
    const del = e.target.closest('.swdel');
    if (del && el.contains(del) && !swBypass) {
      e.preventDefault(); e.stopPropagation();
      closeSwipeRows(); swBypass = true; try { del.click(); } finally { swBypass = false; }
      return;
    }
    // Tapping anywhere else while a row is open just closes it.
    if (e.target.closest('.swrow.open') && !e.target.closest('.swdel')) { closeSwipeRows(); e.preventDefault(); e.stopPropagation(); }
  }, true);
  el.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    const row = e.target.closest('.swrow');
    closeSwipeRows(row);
    if (!row || !el.contains(row) || e.target.closest('.swdel')) return;
    const fieldTap = e.target.closest('input, textarea, select');
    const grip = e.target.closest('.grip');
    const cont = row.parentElement?.closest('[data-reorder]');
    g = { row, body: row.querySelector(':scope > .swbody') || row, x0: t.clientX, y0: t.clientY, mode: 'pending', x: 0, grip: !!grip, cont: cont && row.parentElement === cont ? cont : null, timer: null };
    // Grip handle drags straight away; a long press on the row body drags after a short hold (not on inputs).
    if (g.cont && grip) g.timer = null;
    else if (g.cont && !fieldTap) g.timer = setTimeout(() => startDrag(), LONG_MS);
  }, { passive: true });
  el.addEventListener('touchmove', (e) => {
    if (!g) return;
    const t = e.touches[0], dx = t.clientX - g.x0, dy = t.clientY - g.y0;
    if (g.mode === 'pending') {
      if (g.grip && g.cont && Math.abs(dy) > 3) { clearTimeout(g.timer); startDrag(); }
      else if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) && g.row.querySelector(':scope > .swdel')) { g.mode = 'swipe'; g.row.classList.add('swiping'); clearTimeout(g.timer); }
      else if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { clearTimeout(g.timer); g.mode = 'scroll'; }
    }
    if (g.mode === 'swipe') {
      e.preventDefault();
      const base = g.row.classList.contains('open') ? -SW_W : 0;
      g.x = Math.max(-SW_W - 20, Math.min(0, base + dx));
      g.body.style.transition = 'none'; g.body.style.transform = `translateX(${g.x}px)`;
    } else if (g.mode === 'drag') {
      e.preventDefault(); moveDrag(dy, t.clientY);
    }
  }, { passive: false });
  const finish = (cancel) => {
    if (!g) return;
    clearTimeout(g.timer);
    if (g.mode === 'swipe') {
      g.row.classList.remove('swiping');
      g.body.style.transition = ''; g.body.style.transform = '';
      if (!cancel) g.row.classList.toggle('open', g.x < -SW_W / 2);
      suppress();
    } else if (g.mode === 'drag') { endDrag(cancel); suppress(); }
    g = null;
  };
  el.addEventListener('touchend', () => finish(false));
  el.addEventListener('touchcancel', () => finish(true));
  // Drag state: rows of the container slide out of the way; on release the order is reported.
  // Posisi dihitung dalam koordinat halaman, jadi daftar panjang bisa di-scroll otomatis kalau jari mendekati tepi layar.
  let d = null;
  function startDrag() {
    if (!g || g.mode !== 'pending') return;
    g.mode = 'drag';
    const cont = g.cont;
    const items = [...cont.children].filter((c) => c.classList.contains('swrow'));
    const from = items.indexOf(g.row);
    const mids = items.map((c) => { const r = c.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
    const step = items.length > 1 ? Math.abs(mids[1] - mids[0]) : g.row.offsetHeight + 8;
    d = { cont, items, from, to: from, mids, step, drag: g.row, sy0: scrollY, dy: 0, y: g.y0, raf: 0 };
    g.row.classList.add('dragging');
    navigator.vibrate?.(8);
    const auto = () => {
      if (!d) return;
      const top = 90 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0), bot = innerHeight - 120;
      if (d.y < top) scrollBy(0, -Math.min(14, (top - d.y) / 5 + 3)); else if (d.y > bot) scrollBy(0, Math.min(14, (d.y - bot) / 5 + 3));
      moveDrag(d.dy, d.y);
      d.raf = requestAnimationFrame(auto);
    };
    d.raf = requestAnimationFrame(auto);
  }
  function moveDrag(dy, y) {
    d.dy = dy; if (y != null) d.y = y;
    const eff = dy + (scrollY - d.sy0), c = d.mids[d.from] + eff;
    let to = 0;
    d.mids.forEach((m, i) => { if (i !== d.from && m < c) to++; });
    d.to = to;
    d.drag.style.transform = `translateY(${eff}px)`;
    d.items.forEach((it, i) => {
      if (i === d.from) return;
      let off = 0;
      if (d.from < to && i > d.from && i <= to) off = -d.step;
      if (to < d.from && i >= to && i < d.from) off = d.step;
      it.style.transition = 'transform .18s cubic-bezier(.2, 0, 0, 1)'; it.style.transform = off ? `translateY(${off}px)` : '';
    });
  }
  function endDrag(cancel) {
    if (!d) return;
    const { items, from, to, cont, drag } = d;
    cancelAnimationFrame(d.raf); d = null;
    drag.classList.remove('dragging'); drag.style.transform = '';
    items.forEach((it) => { it.style.transform = ''; it.style.transition = ''; });
    if (!cancel && to !== from) {
      cont.dispatchEvent(new CustomEvent('kura-reorder', { bubbles: true, detail: { key: cont.dataset.reorder, group: cont.dataset.rg || null, from, to, id: drag.dataset.roId || null } }));
    }
  }
}

/* ---------- bottom sheet ---------- */
// openSheet({ title, render: () => html, on, input, change, onClose })
let sheet = null;
export function openSheet(s) { sheet = s; drawSheet(true); }
export function redrawSheet() { const w = holdUntil - performance.now(); if (w > 0) { if (!heldSheet) { heldSheet = true; setTimeout(() => { heldSheet = false; redrawSheet(); }, w + 10); } return; } drawSheet(false); }
function drawSheet(fresh) {
  if (!sheet) { sheetRoot.innerHTML = ''; return; }
  const old = sheetRoot.querySelector('.sheet');
  const scroll = old ? old.scrollTop : 0;
  const before = fresh ? null : keysIn(sheetRoot);
  sheetRoot.replaceChildren(localize(`<div class="sheet-back ${fresh ? 'anim' : ''}"><div class="sheet ${fresh ? 'anim' : ''}" role="dialog" aria-modal="true">
    <div class="sheet-head"><div class="lbl">${esc(sheet.title || '')}</div></div>
    ${sheet.render()}</div></div>`));
  if (before) markNew(sheetRoot, before);
  const shEl = sheetRoot.querySelector('.sheet');
  // Tombol Simpan (nutup panel) menggantikan "Selesai" di pojok: ditaruh tepat di atas tombol hapus, atau di bawah isi kalau nggak ada.
  if (!sheet.noSave && !sheet.on?.ok) {
    const sv = document.createElement('sakuga-button'); sv.dataset.act = '__close'; sv.className = 'sheet-save'; sv.textContent = trText('Simpan');
    let d = shEl.querySelector('.danger, [data-act^="del"], [data-act="remove"]');
    while (d && d.parentElement !== shEl) d = d.parentElement;
    if (d) d.before(sv); else shEl.append(sv);
  }
  shEl.scrollTop = scroll;
  if (fresh && sheet.focus) setTimeout(() => sheetRoot.querySelector(sheet.focus)?.focus(), 250);
}
export function closeSheet(silent = false) {
  if (!sheet) return;
  const s = sheet; sheet = null;
  const back = sheetRoot.querySelector('.sheet-back');
  if (back && !silent && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    back.classList.add('out'); const keep = back; setTimeout(() => { if (sheetRoot.contains(keep) && !sheet) keep.remove(); }, 340);
  } else sheetRoot.innerHTML = '';
  s.onClose?.();
  if (!silent) draw();
}

/* ---------- toast ---------- */
const OK_RE = /✓|disimpan|tersimpan|saved|tersalin|terkirim|diperbarui|dihapus|goal reached|restored|ready|dicentang|selesai/i;
const ERR_RE = /gagal|failed|error|nggak ada|nggak bisa|belum bisa|hilang|pilih .* dulu|isi |add a|enter |minimal|tolak|not a kura|memori penuh|tidak valid|belum valid|isn't valid|invalid/i;
const DEL_RE = /^(del|rm|remove|delete|clear|hubDel|tabDel|trash)/i;
let undoT = null;
// Mata uang: dipilih langsung di modul uang (Gajian, Bagi tagihan, Keuangan), bukan di Settings.
export const curChip = () => `<button class="curchip" data-act="__cur"><span data-notr>${esc(state.settings.currency)}</span> · ${esc(trText('Ganti mata uang'))}</button>`;
function currencySheet() {
  const list = ['Rp', 'IDR', '$', 'US$', 'CA$', '€', '£', '¥', 'RM', 'S$', '₩', '₱', '฿', 'A$'];
  openSheet({
    title: trText('Mata uang'),
    render: () => `<div class="chips">${list.map((c) => `<button class="chip ${state.settings.currency === c ? 'on' : ''}" data-act="pick" data-c="${esc(c)}" data-notr>${esc(c)}</button>`).join('')}</div>
      <label class="field"><span class="lbl">${esc(trText('Atau ketik sendiri'))}</span><input type="text" data-in="cur" value="${esc(state.settings.currency)}" maxlength="4" style="width:110px"></label>`,
    input: { cur(el) { state.settings.currency = el.value.slice(0, 4); save(); } },
    on: { pick(el) { state.settings.currency = el.dataset.c; save(); closeSheet(); } },
  });
}
export function offerUndo(snap, msg = 'Dihapus') {
  let bar = document.getElementById('undo');
  if (!bar) { bar = document.createElement('div'); bar.id = 'undo'; bar.setAttribute('role', 'status'); document.body.appendChild(bar); }
  bar.innerHTML = `<span>${esc(trText(msg))}</span><button type="button">${ico('undo', 16, 2.4)}<b>${esc(trText('Urungkan'))}</b></button>`;
  bar.classList.add('show');
  bar.querySelector('button').onclick = () => {
    bar.classList.remove('show'); clearTimeout(undoT);
    const path = cur?.path; replaceState(JSON.parse(snap)); applyTheme(); updateTabs(); closeSheet();
    if (path && location.hash.slice(1) !== path) go(path); else draw();
    toast('Dibalikin ✓');
  };
  clearTimeout(undoT); undoT = setTimeout(() => bar.classList.remove('show'), 6000);
}
export function toast(msg) {
  msg = trText(String(msg));
  const fx = window.KuraFX;
  const ok = OK_RE.test(msg) && !ERR_RE.test(msg) && msg.length <= 30;
  if (ok && fx?.stamp) { fx.stamp(msg.replace(/\s*✓/, '')); return; }
  if (ERR_RE.test(msg)) fx?.shake?.();
  const t = document.getElementById('toast'); if (!t) return;
  if (typeof t.show === 'function') {
    // ikon tanda seru buat pesan gagal, centang buat sisanya
    const svg = t.shadowRoot?.querySelector('.ic svg');
    if (svg) svg.innerHTML = ERR_RE.test(msg) ? '<path d="M10 4.5v7M10 15.2v.4"/>' : '<path d="M3.5 10.5l4.5 4.5 8.5-10"/>';
    t.show(msg); return;
  }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- tabs (fully customizable, stored in settings.tabs) ---------- */
export const UI_ICONS = {
  cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18z"/>',
  rain: '<path d="M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 15z"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/><path d="M6 6l9-3 1 3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 7"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  game: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r="1" fill="currentColor"/><circle cx="18" cy="14" r="1" fill="currentColor"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  up: '<path d="M6 14l6-6 6 6"/>',
  down: '<path d="M6 10l6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9a5 5 0 0 1 0 10h-2"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m4 7 8 6 8-6"/>',
  bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8v12M7 13H3.5M20.5 13H17M8 4.5l2 3M16 4.5l-2 3M7.5 17.5 4.5 20M16.5 17.5l3 2.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  m1: '<circle cx="12" cy="12" r="9"/><path d="M8 16.5c2.5-2.5 5.5-2.5 8 0"/><path d="M9 10v.01M15 10v.01"/>',
  m2: '<circle cx="12" cy="12" r="9"/><path d="M8.5 16c2-1.3 5-1.3 7 0"/><path d="M9 10v.01M15 10v.01"/>',
  m3: '<circle cx="12" cy="12" r="9"/><path d="M8.5 15.5h7"/><path d="M9 10v.01M15 10v.01"/>',
  m4: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c2 1.5 5 1.5 7 0"/><path d="M9 10v.01M15 10v.01"/>',
  m5: '<circle cx="12" cy="12" r="9"/><path d="M7.5 13.5c2.5 3.5 6.5 3.5 9 0z"/><path d="M8.5 9.5l1.5 1M15.5 9.5l-1.5 1"/>',
  focus: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  recap: '<path d="M4 4.5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 4.5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  sticker: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
  pin: '<path d="M9 3.5h6l-1 6 3 3.5H7l3-3.5z"/><path d="M12 13v7.5"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>',
  music: '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  save: '<path d="M5 12.5 10 17.5 19 7"/>',
  back: '<path d="M14.5 5 7.5 12l7 7"/>',
  pencil: '<path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 3L8 18.5z"/><path d="m14.5 6 3 3"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  confetti: '<path d="M4 20 8.5 7.5 16.5 15.5z"/><path d="M14 5v.01M19 9v.01M17 3.5v.01M20 14v.01"/>',
};
export const ico = (k, n = 18, sw = 2) => `<svg class="uico" viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI_ICONS[k] || UI_ICONS.sticker}</svg>`;
export const TAB_ICONS = {
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  tools: '<path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/><path d="M4 4l4 4M3.5 8 8 3.5"/>',
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  routine: '<rect x="3.5" y="4" width="6" height="6"/><rect x="3.5" y="14" width="6" height="6"/><path d="M13 7h8M13 17h8"/>',
  studio: '<rect x="3" y="7" width="18" height="13"/><path d="M3 7l3-4M9 7l3-4M15 7l3-4M3 11h18"/>',
  social: '<path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m10 13 4-4"/>',
  design: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h4v4h-4zM18 18h3v3h-3z"/>',
  ideas: '<path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.6.5.8 1.1.8 1.8v.4h6v-.4c0-.7.3-1.3.8-1.8A6.5 6.5 0 0 0 12 2.5z"/>',
  money: '<rect x="2.5" y="6" width="19" height="12"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  settings: '<path d="M3 7h11M19 7h2M3 17h3M11 17h10"/><rect x="14" y="4.5" width="5" height="5"/><rect x="6" y="14.5" width="5" height="5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10C19.5 15.4 12 20 12 20z"/>',
  book: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
  folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
  game: '<rect x="2.5" y="7" width="19" height="11" rx="3"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>',
  note: '<path d="M5 3.5h14v11l-6 6H5z"/><path d="M13 20.5v-6h6M8.5 8h7M8.5 11.5h5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  starfill: '<path fill="currentColor" d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
};
export const PERSONAL_ITEMS = ['workout', 'food', 'meds'];
export const TOOL_ITEMS = ['finance', 'focus', 'countdown', 'studio', 'social', 'ideas', 'design', 'split'];
export function defaultTabs() {
  if (APP.tabs) return APP.tabs(); // KURI PATCH
  return [
    { id: 'today', label: 'Home', icon: 'home', kind: 'today' },
    { id: 'routine', label: 'Personal', icon: 'routine', kind: 'hub', title: ['Your life.', 'All in one place.'], items: [...PERSONAL_ITEMS] },
    { id: 'notes', label: 'Notes', icon: 'note', kind: 'module', module: 'notes' },
    { id: 'tools', label: 'Tools', icon: 'tools', kind: 'hub', title: ['Your tools.', 'Make your own.'], items: [...TOOL_ITEMS] },
    { id: 'games', label: 'Games', icon: 'game', kind: 'module', module: 'games' },
  ];
}
// "gumroad.com/x" -> "https://gumroad.com/x"; '' kalau bukan alamat web yang masuk akal
export function normUrl(raw) {
  let u = String(raw || '').trim(); if (!u || u === 'https://' || u === 'http://') return '';
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
  try { const x = new URL(u); if (!/^https?:$/.test(x.protocol)) return ''; if (!x.hostname.includes('.') && x.hostname !== 'localhost') return ''; return x.href; } catch { return ''; }
}
export function hostLabel(url) { try { const h = new URL(url).hostname.replace(/^www\./, '').split('.')[0]; return h ? h[0].toUpperCase() + h.slice(1) : ''; } catch { return ''; } }
export const tabs = () => state.settings.tabs;
export const modById = (id) => registry.find((m) => m.id === id);
export const displayName = (m) => (m && state.settings.names[m.id]) || m?.name || '';
export function tabPath(t) {
  if (!t) return '/today';
  if (t.kind === 'today') return '/today';
  if (t.kind === 'settings') return '/settings';
  if (t.kind === 'link') return '/__link/' + t.id;
  if (t.kind === 'hub') return '/' + t.id;
  if (String(t.module).startsWith('tracker:')) return '/routine/t/' + t.module.slice(8);
  return modById(t.module)?.href || '/today';
}
export const tabHref = (t) => (t?.kind === 'link' ? t.url : '#' + tabPath(t));
export const findTab = (id) => tabs().find((t) => t.id === id);
export function tabVisible(t) {
  if (t.hidden) return false;
  if (t.kind === 'link') return !!normUrl(t.url);
  if (t.kind === 'module') {
    if (String(t.module).startsWith('tracker:')) return !!state.trackers?.list?.some((x) => 'tracker:' + x.id === t.module);
    return !!modById(t.module) && isOn(t.module);
  }
  return true;
}
function moduleForPath(path) {
  if (path.startsWith('/routine/t/')) return 'tracker:' + path.split('/')[3];
  let best = null;
  for (const m of registry) if (m.href && (path === m.href || path.startsWith(m.href + '/')) && (!best || m.href.length > best.href.length)) best = m;
  return best?.id || null;
}
export function tabForPath(path) {
  const T = tabs().filter(tabVisible);
  const exact = T.find((t) => tabPath(t) === path); if (exact) return exact;
  let id = moduleForPath(path); if (!id) return null;
  if (id === 'payday') id = 'finance';
    return T.find((t) => t.kind === 'module' && t.module === id) ||
    T.find((t) => t.kind === 'hub' && (t.items || []).some((x) => x === id || (id.startsWith('tracker:') && x === '@trackers'))) || null;
}
export function updateTabs(path = cur?.path || '') {
  const nav = document.getElementById('tabs'); tabDrag(); edgeBack(); setTimeout(updateFab, 0);
  nav.hidden = path === '/welcome'; const cvr = document.querySelector('body > .crumb-cover'); if (cvr) cvr.hidden = path === '/welcome';
  const active = tabForPath(path);
  nav.innerHTML = tabs().filter(tabVisible).slice(0, APP.maxTabs || 6) /* KURI PATCH */.map((t) =>
    `<a href="${esc(tabHref(t))}"${t.kind === 'link' ? ' target="_blank" rel="noopener noreferrer"' : ''} draggable="false" class="${active && active.id === t.id ? 'on' : ''}" aria-label="${esc(t.label)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="round">${TAB_ICONS[t.icon] || TAB_ICONS.star}</svg><span>${esc(trText(t.label))}</span></a>`).join('');
}
export const setTabFilter = () => {};
// geser dari pinggir kiri layar buat balik. Cuma di mode aplikasi (Home Screen); di browser, gesture bawaan yang dipakai.
function edgeBack() {
  if (window._edgeBack) return; window._edgeBack = true;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!standalone) return;
  let st = null, el = null;
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0]; if (e.touches.length > 1 || t.clientX > 22 || !document.querySelector('.crumb .back') || document.querySelector('.sheet-back')) return;
    st = { x: t.clientX, y: t.clientY, dx: 0 };
    if (!el) { el = document.createElement('div'); el.className = 'edge-back'; el.innerHTML = ico('back', 20, 2.8); document.body.appendChild(el); }
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!st) return; const t = e.touches[0]; st.dx = t.clientX - st.x;
    if (Math.abs(t.clientY - st.y) > 40 && st.dx < 30) { st = null; el.style.opacity = 0; return; }
    const p = Math.min(1, Math.max(0, st.dx / 90));
    el.style.transform = `translateX(${-48 + p * 64}px)`; el.style.opacity = p; el.classList.toggle('go', p >= 1);
  }, { passive: true });
  document.addEventListener('touchend', () => {
    if (!st) return; const ok = st.dx >= 90; st = null;
    el.style.transition = 'transform .2s ease, opacity .2s ease'; el.style.transform = 'translateX(-48px)'; el.style.opacity = 0;
    setTimeout(() => { if (el) el.style.transition = ''; }, 220);
    if (ok) document.querySelector('.crumb .back')?.click();
  });
}
// tab bawah: tahan lalu geser buat pindah urutan (semua tab yang kelihatan, disimpan ke settings.tabs)
function tabDrag() {
  const nav = document.getElementById('tabs'); if (!nav || nav._drag) return; nav._drag = true;
  let st = null;
  const links = () => [...nav.querySelectorAll('a')];
  const clear = () => { if (!st) return; clearTimeout(st.t); links().forEach((a) => { a.classList.remove('tdrag', 'tshift'); a.style.transform = ''; }); st = null; };
  nav.addEventListener('pointerdown', (e) => {
    const a = e.target.closest('a'); if (!a || e.button > 0) return;
    const L = links(), i = L.indexOf(a);
    st = { a, i, x0: e.clientX, y0: e.clientY, v: matchMedia('(min-width: 700px)').matches, id: e.pointerId, on: false, to: i, rects: L.map((l) => l.getBoundingClientRect()) };
    st.t = setTimeout(() => { if (!st) return; st.on = true; a.classList.add('tdrag'); L.forEach((l) => l !== a && l.classList.add('tshift')); navigator.vibrate?.(12); try { nav.setPointerCapture(st.id); } catch {} }, 380);
  });
  nav.addEventListener('pointermove', (e) => {
    if (!st) return;
    if (!st.on) { if (Math.abs(st.v ? e.clientY - st.y0 : e.clientX - st.x0) > 8) clear(); return; }
    e.preventDefault();
    const w = st.v ? st.rects[st.i].height : st.rects[st.i].width, dx = st.v ? e.clientY - st.y0 : e.clientX - st.x0, L = links();
    const to = Math.max(0, Math.min(L.length - 1, Math.round(st.i + dx / w)));
    st.to = to;
    st.a.style.transform = st.v ? `translate(6px, ${dx}px) scale(1.08)` : `translate(${dx}px, -8px) scale(1.12)`;
    L.forEach((l, k) => { if (l === st.a) return; let sh = 0; if (st.i < to && k > st.i && k <= to) sh = -w; if (st.i > to && k < st.i && k >= to) sh = w; l.style.transform = sh ? (st.v ? `translateY(${sh}px)` : `translateX(${sh}px)`) : ''; });
  }, { passive: false });
  const end = () => {
    if (!st) return;
    const was = st.on, from = st.i, to = st.to; const vis = tabs().filter(tabVisible).slice(0, APP.maxTabs || 6); // KURI PATCH
    clear();
    if (was && from !== to) { const a = vis[from], b = vis[to]; const T = tabs(); const ia = T.indexOf(a), ib = T.indexOf(b); T.splice(ia, 1); T.splice(ib, 0, a); save(); updateTabs(); }
    if (was) nav._swallow = Date.now();
  };
  nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
  nav.addEventListener('click', (e) => { if (nav._swallow && Date.now() - nav._swallow < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
  nav.addEventListener('contextmenu', (e) => { if (st?.on) e.preventDefault(); });
}

/* ---------- theme: light / dark / auto + palettes ---------- */
export const SHADOWS = {
  lavender: { name: 'Lavender', soft: '#b8b3ff', fill: '#8f8df7' }, pink: { name: 'Pink', soft: '#ffb8d6', fill: '#ff8fbf' }, mint: { name: 'Mint', soft: '#a9eed3', fill: '#62d6a8' },
  sky: { name: 'Sky', soft: '#a8d8ff', fill: '#5fb4f4' }, peach: { name: 'Peach', soft: '#ffd0a6', fill: '#ffa264' }, lemon: { name: 'Lemon', soft: '#fff0a0', fill: '#ffd23f' }, gray: { name: 'Abu', soft: '#cfcfdc', fill: '#a8a8c0' },
};
export const SKINS = [['sakuga', 'Sakuga'], ['aura', 'Aura Clash'], ['mono', 'Minimal'], ['glass', 'Glass'], ['manga', 'Manga'], ['pixel', 'Pixel 8-bit'], ['terminal', 'Terminal'], ['neon', 'Neon'], ['vapor', 'Vaporwave'], ['chalk', 'Chalkboard'], ['candy', 'Candy'], ['brutal', 'Neo-brutal']];
// Token warna & bentuk per tema. Semua kotak, tombol, input, tab bar, dan sheet baca variabel ini, jadi semuanya ikut tema.
// Warna yang lo atur sendiri di Settings › Tampilan (aksen, latar, kartu, bayangan) tetap menimpa token ini.
const SK = {
  mono: { shape: { sh: 'none', shs: 'none', bw: '1.5px', bw2: '1.5px', r: '12px' },
    light: { bg: '#f4f4f5', card: '#ffffff', ink: '#18181b', dim: '#71717a', line: '#d4d4d8', soft: '#e4e4e7', fill: '#18181b', tint: '#f4f4f5' },
    dark: { bg: '#0b0b0d', card: '#151518', ink: '#ececef', dim: '#8b8b93', line: '#2c2c32', soft: '#26262b', fill: '#ececef', tint: '#1d1d21' } },
  glass: { shape: { sh: '0 10px 30px rgba(0,0,0,.12)', shs: '0 4px 14px rgba(0,0,0,.10)', bw: '1px', bw2: '1px', r: '22px' },
    light: { bg: '#e9ecf6', card: 'rgba(255,255,255,.55)', ink: '#1c1c28', dim: '#6b6f80', line: 'rgba(255,255,255,.8)', soft: 'rgba(0,0,0,.10)', fill: '#5b8cff', tint: 'rgba(255,255,255,.55)' },
    dark: { bg: '#0c0d14', card: 'rgba(44,46,64,.52)', ink: '#f2f2f7', dim: '#a3a6ba', line: 'rgba(255,255,255,.14)', soft: 'rgba(0,0,0,.4)', fill: '#7aa2ff', tint: 'rgba(255,255,255,.08)' } },
  manga: { shape: { sh: '5px 5px 0 var(--skp-soft)', shs: '3px 3px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '6px' },
    light: { bg: '#f3f3ef', card: '#ffffff', ink: '#111111', dim: '#555555', line: '#111111', soft: '#111111', fill: '#ff3b3b', tint: '#ececec' },
    dark: { bg: '#121212', card: '#1c1c1c', ink: '#f2f2f2', dim: '#a8a8a8', line: '#f2f2f2', soft: '#000000', fill: '#ff4d4d', tint: '#262626' } },
  pixel: { shape: { sh: '4px 4px 0 var(--skp-soft)', shs: '3px 3px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '0px' },
    light: { bg: '#e8f0ff', card: '#ffffff', ink: '#1b1f3b', dim: '#5b6390', line: '#1b1f3b', soft: '#7aa0ff', fill: '#ffcc3d', tint: '#eef3ff' },
    dark: { bg: '#141830', card: '#1f2547', ink: '#e8ecff', dim: '#9aa3d6', line: '#e8ecff', soft: '#4c63c9', fill: '#ffcc3d', tint: '#262d55' } },
  terminal: { shape: { sh: '0 0 14px var(--skp-soft)', shs: '0 0 8px var(--skp-soft)', bw: '1.5px', bw2: '1.5px', r: '2px' },
    light: { bg: '#050a06', card: '#07130a', ink: '#39ff7a', dim: '#22b85a', line: '#39ff7a', soft: 'rgba(57,255,122,.28)', fill: '#39ff7a', tint: '#0c2412' } },
  neon: { shape: { sh: '0 0 16px var(--skp-soft)', shs: '0 0 8px var(--skp-soft)', bw: '2px', bw2: '2px', r: '14px' },
    light: { bg: '#0b0418', card: '#140a2a', ink: '#f5e9ff', dim: '#bba8dc', line: '#ff2bd6', soft: 'rgba(255,43,214,.55)', fill: '#2bf3ff', tint: '#22123f' } },
  vapor: { shape: { sh: '5px 5px 0 var(--skp-soft)', shs: '3px 3px 0 var(--skp-soft)', bw: '2.5px', bw2: '2px', r: '4px' },
    light: { bg: '#3a0f5c', card: '#fff0fc', ink: '#2d0b4e', dim: '#7a4f9a', line: '#b967ff', soft: '#01cdfe', fill: '#ff71ce', tint: '#ffe3f7', page: '#ffffff' } },
  chalk: { shape: { sh: 'none', shs: 'none', bw: '2.5px', bw2: '2px', r: '12px' },
    light: { bg: '#22382c', card: '#2b4537', ink: '#f4f1e6', dim: '#c9c4b0', line: 'rgba(244,241,230,.75)', soft: 'rgba(0,0,0,.25)', fill: '#ffd98a', tint: '#345241' } },
  aura: { shape: { sh: '4px 4px 0 var(--skp-soft), 0 0 18px color-mix(in srgb, var(--skp-fill) 28%, transparent)', shs: '3px 3px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '11px' },
    light: { bg: '#f4f1ff', card: '#ffffff', ink: '#1a1236', dim: '#6b5f93', line: '#1a1236', soft: '#a78bfa', fill: '#7c3aed', tint: '#ede7ff' },
    dark: { bg: '#0b0818', card: '#15102b', ink: '#efeaff', dim: '#a89bd6', line: '#a78bfa', soft: 'rgba(124,58,237,.6)', fill: '#8b5cf6', tint: '#1e1740' } },
  candy: { shape: { sh: '0 6px 0 var(--skp-soft)', shs: '0 4px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '24px' },
    light: { bg: '#ffeef5', card: '#ffffff', ink: '#4a2338', dim: '#a06a86', line: '#ff6fa3', soft: '#ff9fbf', fill: '#ff4f93', tint: '#ffe3ee' },
    dark: { bg: '#2a1420', card: '#3a1d2d', ink: '#ffe6f0', dim: '#d49ab5', line: '#ff8fb1', soft: '#a83a68', fill: '#ff6fa3', tint: '#4a2538' } },
  brutal: { shape: { sh: '6px 6px 0 var(--skp-soft)', shs: '4px 4px 0 var(--skp-soft)', bw: '4px', bw2: '3px', r: '4px' },
    light: { bg: '#fff8e6', card: '#ffffff', ink: '#000000', dim: '#444444', line: '#000000', soft: '#000000', fill: '#ffd23f', tint: '#fff1c2' },
    dark: { bg: '#111111', card: '#1e1e1e', ink: '#ffffff', dim: '#bbbbbb', line: '#ffffff', soft: '#000000', fill: '#ffd23f', tint: '#2a2a2a' } },
};
const PP_KEYS = ['--pp-sheet', '--pp-card', '--pp-line', '--pp-sh', '--pp-sh-s', '--pp-bw2', '--pp-drop', '--skp-ink', '--skp-dim', '--skp-bw', '--skp-r'];
export const skin = () => state.settings.theme.skin || 'sakuga';
export const PRESETS = {
  kura: { name: 'Kura', light: { bg: '#f1f1ee', card: '#fbfbf9' }, dark: { bg: '#141414', card: '#0a0a0a' }, acc: { blue: '#0d4fa3', green: '#1d7a3c', red: '#b3261e', orange: '#c2620e', purple: '#6b4fa0', teal: '#0f7c7c' } },
  console: { name: 'Console', light: { bg: '#f4f3ef', card: '#ffffff' }, dark: { bg: '#141418', card: '#1e1f26' }, acc: { blue: '#2f6be0', green: '#1fae62', red: '#d9473e', orange: '#f28a2e', purple: '#7c5cc4', teal: '#2fb3b0' } },
  ocean: { name: 'Ocean', light: { bg: '#edf2f5', card: '#f9fbfc' }, dark: { bg: '#0d1418', card: '#142027' }, acc: { blue: '#1560bd', green: '#00897b', red: '#c62828', orange: '#e8710a', purple: '#5e5cc4', teal: '#00838f' } },
  forest: { name: 'Forest', light: { bg: '#eef1e9', card: '#fafbf6' }, dark: { bg: '#10140f', card: '#181e16' }, acc: { blue: '#2d6a8a', green: '#2e7d32', red: '#a83c2e', orange: '#b8731c', purple: '#6d5a99', teal: '#2a7f62' } },
  sunset: { name: 'Sunset', light: { bg: '#f6eee8', card: '#fdf8f4' }, dark: { bg: '#17100d', card: '#221814' }, acc: { blue: '#5145c8', green: '#2f8f5b', red: '#cf3d5a', orange: '#dd6b14', purple: '#9b3fa8', teal: '#16867f' } },
  grape: { name: 'Grape', light: { bg: '#f1eef6', card: '#fbfafd' }, dark: { bg: '#121019', card: '#1b1824' }, acc: { blue: '#6b4fa0', green: '#2a9d8f', red: '#c0396b', orange: '#d4792a', purple: '#8a4fc2', teal: '#227f8c' } },
};
const BASE_LIGHT = { ink: '#151515', muted: '#6e6e68', line: '#1c1c1c', soft: '#dcdcd6', tint: '#e7e7e2', surface: '#ffffff', 'on-ink': '#ffffff' };
const BASE_DARK = { ink: '#ecebe4', muted: '#a2a29a', line: '#c4c4bb', soft: '#34352f', tint: '#2b2c28', surface: '#232420', 'on-ink': '#121311' };
const hexRgb = (h) => { const n = parseInt(String(h).replace('#', '').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = (h) => { const [r, g, b] = hexRgb(h).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// warna teks yang kebaca di atas warna isi (tombol/tab aktif): pakai ink tema kalau cukup kontras, kalau nggak hitam/putih
const onColor = (fill, ink) => { if (/^#[0-9a-f]{6}$/i.test(ink || '') && contrast(fill, ink) >= 3.5) return ink; return contrast(fill, '#111114') >= contrast(fill, '#ffffff') ? '#111114' : '#ffffff'; };
const mix = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
// Layar "Duo" (iPhone lipat): ada kolom samping di kanan buat status. Di situ menu pindah ke kanan.
export function syncDuo() {
  const de = document.documentElement;
  let sar = 0;
  try { const p = document.createElement('div'); p.style.cssText = 'position:fixed;visibility:hidden;padding-right:env(safe-area-inset-right,0px)'; document.body.appendChild(p); sar = parseFloat(getComputedStyle(p).paddingRight) || 0; p.remove(); } catch {}
  const portrait = innerHeight > innerWidth, gap = (screen.width || 0) - innerWidth;
  const touch = (navigator.maxTouchPoints || 0) > 0 && Math.min(screen.width || 9999, screen.height || 9999) < 700;
  // Duo: layar hampir persegi (lebar/tinggi > .6, HP biasa ~.46), atau ada kolom status di sisi kanan. Cuma mode tegak.
  const sw = screen.width || 0, sh = screen.height || 0, sq = Math.min(sw, sh) / (Math.max(sw, sh) || 1);   // Duo ~.69, HP biasa ~.46
  const duo = portrait && touch && (gap >= 40 || sar >= 40 || innerWidth / innerHeight > 0.6 || sq > 0.6);
  de.classList.toggle('duo', duo); de.classList.toggle('duo-inset', duo && sar >= 40);
  de.style.setProperty('--sar', (sar >= 40 ? sar : 0) + 'px');
  // lebar kolom menu = lebar kolom status OS (widget jam/wifi menimpa kanan layar); kalau kolom itu di luar halaman, cukup 68px
  if (duo) de.style.setProperty('--railw', (sar >= 40 ? sar : gap >= 40 ? 68 : 78) + 'px'); else de.style.removeProperty('--railw');
  setTimeout(lockCrumb, 0);
  window.__screenInfo = { w: innerWidth, h: innerHeight, sw: screen.width, sar: Math.round(sar), duo };
  return duo;
}
export const isDark = () => { const m = state.settings.theme.mode; return m === 'dark' || (m === 'auto' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches); };
export function applyTheme() {
  const th = state.settings.theme, p = PRESETS[th.preset] || PRESETS.kura, dark = isDark(), c = th.custom || {};
  const v = { ...(dark ? BASE_DARK : BASE_LIGHT), ...(dark ? p.dark : p.light) };
  const sfx = dark ? 'Dark' : 'Light';
  if (/^#[0-9a-f]{6}$/i.test(c['bg' + sfx] || '')) v.bg = c['bg' + sfx];
  if (/^#[0-9a-f]{6}$/i.test(c['card' + sfx] || '')) v.card = c['card' + sfx];
  const acc = { ...p.acc }; for (const k of ['blue', 'green', 'red', 'orange']) if (/^#[0-9a-f]{6}$/i.test(c[k] || '')) acc[k] = c[k];
  for (const [k, x] of Object.entries(acc)) v[k] = dark ? mix(x, '#ffffff', 0.34) : x;
  const [r, g, b] = hexRgb(v.bg); v.glass = `rgba(${r},${g},${b},.94)`;
  const st = document.documentElement.style;
  for (const [k, x] of Object.entries(v)) st.setProperty('--' + k, x);
  try {
    st.setProperty('--sbar', dark ? v.bg : '#111111');
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => m.setAttribute('content', v.bg));
    document.querySelectorAll('link[rel=icon]').forEach((l) => l.setAttribute('href', dark ? 'icons/icon-dark-192.png' : 'icons/icon-192.png'));
    document.querySelectorAll('link[rel=apple-touch-icon]').forEach((l) => l.setAttribute('href', dark ? 'icons/apple-touch-icon-dark.png' : 'icons/apple-touch-icon.png'));
  } catch {}
  const sh = SHADOWS[th.shadow] || SHADOWS.lavender; let soft = sh.soft, fill = sh.fill;
  if (/^#[0-9a-f]{6}$/i.test(c.shadow || '')) { soft = c.shadow; fill = mix(soft, '#1d1a4a', 0.22); }
  st.setProperty('--skp-soft', soft); st.setProperty('--skp-fill', fill); st.setProperty('--skp-tint', dark ? mix(soft, v.card, 0.8) : mix(soft, '#ffffff', 0.78));
  // tema (skin): timpa token warna & bentuk; warna custom user tetap menang
  if (th.skin && th.skin !== 'sakuga' && !SK[th.skin]) th.skin = 'sakuga'; // termasuk tema yang sudah dihapus (Washi)
  for (const k of PP_KEYS) st.removeProperty(k);
  const sk = SK[th.skin], tk = sk && (dark ? sk.dark || sk.light : sk.light);
  if (tk) {
    const hex6 = (x) => /^#[0-9a-f]{6}$/i.test(x || '');
    const bg = hex6(c['bg' + sfx]) ? c['bg' + sfx] : tk.bg, card = hex6(c['card' + sfx]) ? c['card' + sfx] : tk.card;
    soft = hex6(c.shadow) ? c.shadow : tk.soft; fill = hex6(c.shadow) ? mix(c.shadow, tk.ink.startsWith('#') ? tk.ink : '#1d1a4a', 0.22) : tk.fill;
    const darkBg = (() => { const [r2, g2, b2] = hexRgb(bg); return (r2 * 299 + g2 * 587 + b2 * 114) / 1000 < 128; })();
    const pageInk = tk.page || (darkBg ? '#f2f2f5' : '#16161a'), pageDim = darkBg ? '#a7a7b2' : '#6e6e78';
    const set = { '--bg': bg, '--ink': pageInk, '--muted': pageDim, '--card': card, '--surface': card, '--line': tk.line, '--soft': tk.tint, '--tint': tk.tint,
      '--skp-ink': tk.ink, '--skp-dim': tk.dim, '--skp-soft': soft, '--skp-fill': fill, '--skp-tint': tk.tint, '--pp-card': card, '--pp-sheet': card.startsWith('rgba') ? `color-mix(in srgb, ${bg} 72%, ${darkBg ? '#3a3d55' : '#ffffff'})` : card, '--pp-line': tk.line,
      '--pp-sh': sk.shape.sh, '--pp-sh-s': sk.shape.shs, '--pp-drop': sk.shape.shs === 'none' ? '0 0 0 transparent' : sk.shape.shs, '--skp-bw': sk.shape.bw, '--pp-bw2': sk.shape.bw2, '--skp-r': sk.shape.r };
    const [r3, g3, b3] = hexRgb(bg); set['--glass'] = `rgba(${r3},${g3},${b3},.9)`;
    for (const [k, x] of Object.entries(set)) st.setProperty(k, x);
    st.setProperty('--skp-on', onColor(fill, tk.ink)); st.setProperty('--sk-pri-ink', onColor(fill, tk.ink));
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', bg);
    v.bg = bg;
  }
  // Sakuga mode gelap: kartu hitam, garis putih, bayangan biru muda (bukan kartu putih di latar gelap)
  if (dark && (!th.skin || th.skin === 'sakuga')) {
    if (!(th.sc?.sakuga?.soft)) { soft = '#a8d8ff'; }
    fill = mix(soft, '#0a0a0a', 0.12);
    for (const [k, x] of [['--pp-card', v.card], ['--pp-sheet', '#161618'], ['--card', v.card], ['--surface', v.card], ['--skp-ink', '#f4f4f6'], ['--skp-dim', '#9c9ca8'], ['--pp-line', '#f4f4f6'], ['--ink', '#f4f4f6'], ['--muted', '#a2a2ab'],
      ['--skp-soft', soft], ['--skp-fill', fill], ['--skp-tint', mix(soft, v.card, 0.82)]]) st.setProperty(k, x);
    st.setProperty('--skp-on', onColor(fill, '#0a0a0a')); st.setProperty('--sk-pri-ink', onColor(fill, '#0a0a0a'));
  }
  // warna per tema: tiap tema punya warna utama / latar / kartu / teks sendiri
  const ov = (th.sc && th.sc[th.skin && SK[th.skin] ? th.skin : 'sakuga']) || {}, hx = (x) => /^#[0-9a-f]{6}$/i.test(x || '');
  if (hx(ov.bg)) {
    const lt = lum(ov.bg) < 0.4; st.setProperty('--bg', ov.bg); st.setProperty('--ink', lt ? '#f2f2f5' : '#16161a'); st.setProperty('--muted', lt ? '#a7a7b2' : '#6e6e78');
    const [r4, g4, b4] = hexRgb(ov.bg); st.setProperty('--glass', `rgba(${r4},${g4},${b4},.9)`); v.bg = ov.bg;
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => m.setAttribute('content', ov.bg)); st.setProperty('--sbar', ov.bg);
  }
  let cardInk = null;
  if (hx(ov.card)) {
    for (const k of ['--card', '--surface', '--pp-card', '--pp-sheet']) st.setProperty(k, ov.card);
    cardInk = lum(ov.card) < 0.4 ? '#f4f4f8' : '#14142a';
  }
  if (hx(ov.ink)) cardInk = ov.ink;
  if (cardInk) { const cc = hx(ov.card) ? ov.card : (tk && tk.card.startsWith('#') ? tk.card : '#ffffff'); st.setProperty('--skp-ink', cardInk); st.setProperty('--skp-dim', mix(cardInk, cc, 0.45)); st.setProperty('--skp-soft', mix(cardInk, cc, 0.65)); }
  if (hx(ov.main)) {
    const sk0 = th.skin, glow = sk0 === 'neon' || sk0 === 'terminal' || sk0 === 'aura' && dark, rgb = hexRgb(ov.main).join(',');
    st.setProperty('--pp-line', ov.main); st.setProperty('--line', ov.main);
    soft = glow ? `rgba(${rgb},${sk0 === 'terminal' ? .28 : .55})` : mix(ov.main, '#ffffff', 0.35); st.setProperty('--skp-soft', soft);
    if (sk0 === 'terminal') { const cc = hx(ov.card) ? ov.card : '#07130a'; for (const [k, x] of [['--skp-ink', ov.main], ['--skp-dim', mix(ov.main, cc, 0.4)], ['--ink', ov.main], ['--muted', mix(ov.main, cc, 0.4)], ['--skp-fill', ov.main], ['--skp-tint', mix(ov.main, cc, 0.85)]]) st.setProperty(k, x); fill = ov.main; st.setProperty('--skp-on', onColor(fill, '#050a06')); st.setProperty('--sk-pri-ink', onColor(fill, '#050a06')); }
  }
  if (hx(ov.fill)) {
    fill = ov.fill; soft = mix(ov.fill, '#ffffff', 0.3); st.setProperty('--skp-fill', fill); st.setProperty('--skp-soft', soft); { const cc = hx(ov.card) ? ov.card : (tk && tk.card.startsWith('#') ? tk.card : v.card); st.setProperty('--skp-tint', lum(cc) < 0.3 ? mix(ov.fill, cc, 0.78) : mix(ov.fill, '#ffffff', 0.82)); }
    const on = onColor(fill, cardInk || (tk ? tk.ink : '#1d1a4a')); st.setProperty('--skp-on', on); st.setProperty('--sk-pri-ink', on);
  }
  if (hx(ov.soft)) {
    soft = ov.soft; st.setProperty('--skp-soft', soft);
    if (!tk && !hx(ov.fill)) { fill = mix(soft, '#1d1a4a', 0.22); st.setProperty('--skp-fill', fill); st.setProperty('--skp-tint', dark ? mix(soft, v.card, 0.8) : mix(soft, '#ffffff', 0.78)); const on = onColor(fill, '#1d1a4a'); st.setProperty('--skp-on', on); st.setProperty('--sk-pri-ink', on); }
  }
  const FP = window.SakugaFX?.P; if (FP) { FP.shade = soft; FP.line = mix(fill.startsWith('#') ? fill : '#8f8df7', '#1d1a4a', 0.4); FP.fill = tk ? (tk.card.startsWith('#') ? tk.card : '#ffffff') : '#ffffff'; }
  document.documentElement.dataset.mode = dark || (tk && !SK[th.skin].dark && tk.bg && hexRgb(tk.bg).reduce((a, x) => a + x, 0) < 300) ? 'dark' : 'light';
  document.documentElement.dataset.skin = th.skin && SK[th.skin] ? th.skin : 'sakuga';
  st.colorScheme = dark ? 'dark' : 'light';
  if (!tk) document.querySelector('meta[name=theme-color]')?.setAttribute('content', v.bg);
  try { window.KuraComp?.(); } catch {}
}

/* ---------- edit headline ---------- */
function editTitle() {
  const key = cur?.path; if (!key) return;
  const curT = state.settings.titles[key] || (root.querySelector('.hl') ? [...root.querySelectorAll('.hl span')].map((x) => x.textContent) : ['', '']);
  const val = [curT[0] || '', curT[1] || ''];
  openSheet({
    title: 'Ubah judul halaman',
    render: () => `<label class="field"><span class="lbl">Baris 1</span><sakuga-input data-in="t" data-i="0" value="${esc(val[0])}"></sakuga-input></label>
      <label class="field"><span class="lbl">Baris 2 (warna)</span><sakuga-input data-in="t" data-i="1" value="${esc(val[1])}"></sakuga-input></label>
      <div class="btns" style="margin-top:16px"><sakuga-button variant="secondary" data-act="reset">Balikin default</sakuga-button></div>`,
    input: { t(el) { val[+el.dataset.i] = el.value.slice(0, 40); state.settings.titles[key] = [...val]; save(); } },
    on: { reset() { delete state.settings.titles[key]; save(); closeSheet(); } },
  });
}

/* ---------- page scaffold ---------- */
// crumb: array of strings or [label, href]; back: href for the "‹ Back" link
export function page({ crumb = [], back = '', right = '', title = ['', ''], color = 'blue', body = '', pet = true, walk = false }) {
  const path = cur?.path || '', t = path ? tabForPath(path) : null, tp = t ? tabPath(t) : '', isRoot = !!t && tp === path;
  crumb = crumb.slice();
  if (t) {
    if (isRoot) { if (typeof crumb[0] === 'string') crumb[0] = t.label; }
    else if (Array.isArray(crumb[0])) { const old = crumb[0][1]; crumb[0] = [t.label, '#' + tp]; if (back === old) back = '#' + tp; }
  }
  if (!back && path && path !== '/welcome' && !isRoot && path !== '/today') back = '#/__back';   // setiap halaman dalam punya tombol Back
  if (title && state.settings.titles[path]) title = state.settings.titles[path];
  const parts = [APP.crumb, ...crumb].map((c) => Array.isArray(c) ? `<a href="${c[1]}">${esc(c[0])}</a>` : esc(c));
  const modeBtn = `<button class="tool" data-act="__mode" aria-label="Dark mode">${ico(isDark() ? 'sun' : 'moon', 17, 2.2)}</button>`;
  const tools = `<span class="tools">${right ? `<span>${right}</span>` : ''}${modeBtn}${!back && path !== '/settings' ? `<a class="tool" href="#/settings" aria-label="Settings">${ico('gear', 17, 2.2)}</a>` : ''}</span>`;
  const edit = state.settings.editMode;
  return `${edit ? '<div class="editbar"><span>Mode kustom: tap ikon pensil buat ganti judul</span><button class="link" data-act="__editoff">Selesai</button></div>' : ''}
  <header class="crumb${back ? ' has-back' : ''}">${back ? `<a class="back" href="${back}"${back === '#/__back' ? ' data-act="__back"' : ''} aria-label="Back">${ico('back', 18, 2.8)}</a>` : ''}<span class="path">${parts.join(' <i>★</i> ')}</span>${tools}</header>
  ${title ? `<h1 class="hl"><span>${esc(title[0])}</span><span class="c-${color}">${esc(title[1])}</span></h1>` : ''}
  ${edit ? `<div class="center" style="margin:-14px 0 14px"><button class="link" data-act="__title">${ico('pencil', 14)} Ubah judul</button></div>` : ''}
  ${body}
  `;
}
export const sw = (on) => `<sakuga-toggle${on ? ' checked' : ''} aria-label="Switch"></sakuga-toggle>`;
// Tab Sakuga: items = [[nilai, teks], ...]; pilihan dikirim sebagai klik data-act=act dengan data-<key>=nilai (lihat sakuga-kit.js).
export const skTabs = (label, act, key, items, cur) => `<div class="skseg" role="group" aria-label="${esc(label)}">${items.map(([k, n]) => `<button type="button" class="${k === cur ? 'on' : ''}" aria-pressed="${k === cur}" data-act="${act}" data-${key}="${esc(k)}">${esc(n)}</button>`).join('')}</div>`;
export const chk = (on) => `<sakuga-checkbox${on ? ' checked' : ''} aria-label="Pilih"></sakuga-checkbox>`;
export function weekStrip(statusFn, { sel = null, act = '' } = {}) {
  const t = today();
  return `<div class="week">${weekOf(t).map((k, i) => {
    const st = k > t ? 'future' : statusFn(k);
    return `<button class="${st} ${k === sel ? 'sel' : ''} ${k === t ? 'is-today' : ''}" ${act && k <= t ? `data-act="${act}" data-k="${k}"` : 'tabindex="-1"'} aria-label="${fmtDate(k)}">${esc(fromKey(k).toLocaleDateString(loc(), { weekday: 'narrow' }))}</button>`;
  }).join('')}</div>`;
}
export const bar = (pct, color = 'var(--ink)') => `<span class="bar"><i style="width:${clamp(pct, 0, 100)}%;background:${color}"></i></span>`;

/* ---------- mascot: Kura the pixel turtle (original) ---------- */
const PAL = { o: '#1d261a', s: '#3e5c34', p: '#6c8c48', g: '#cee26c', k: '#c4b070', d: '#968450', e: '#111111', w: '#ffffff', c: '#e49678', b: '#7a6640' };
const BODY = [
  '......ooooooo..........',
  '....oospppppsoo........',
  '...osppgpspppppso..ooo.',
  '..ospppppsppgppsso.okkko',
  '.osppsppppppppsppsookkkko',
  '.ospgppspppsppppsoookweko',
  'osppppppsppppgpppsookeekko',
  'osssssssssssssssssodkckkko',
  'obbbbbbbbbbbbbbbbbodkkkko.',
  '.oooooooooooooooooooooo..',
];
const LEGS_A = ['..okko......okko', '..oddo......oddo', '..oooo......oooo'];
const LEGS_B = ['...okko......okko', '...oddo......oddo', '...oooo......oooo'];
function rects(rows, y0 = 0, only = null) {
  let out = '';
  rows.forEach((r, y) => {
    let x = 0;
    while (x < r.length) {
      const ch = r[x];
      if (!PAL[ch] || (only && !only(x, y))) { x++; continue; }
      let x2 = x; while (x2 < r.length && r[x2] === ch && (!only || only(x2, y))) x2++;
      out += `<rect x="${x}" y="${y + y0}" width="${x2 - x}" height="1" fill="${PAL[ch]}"/>`;
      x = x2;
    }
  });
  return out;
}
let petCache = '';
export function petSVG() {
  if (petCache) return petCache;
  const closed = BODY.map((r, y) => (y === 5 || y === 6) ? r.replace(/w/g, 'k').replace(/e/g, 'o') : r);
  const diff = (x, y) => closed[y][x] !== BODY[y][x];
  petCache = `<svg viewBox="0 0 26 13" shape-rendering="crispEdges" aria-hidden="true"><g>${rects(BODY)}</g><g class="blink">${rects(closed, 0, diff)}</g><g class="la">${rects(LEGS_A, 10)}</g><g class="lb">${rects(LEGS_B, 10)}</g></svg>`;
  return petCache;
}
// Maskot: kura-kura bawaan, atau karakter dari tab Design (settings.mascot = id karakter).
export function setMascot(id) { state.settings.mascot = id || 'kura'; save(); }
function mascotChar() { const id = state.settings.mascot; return id && id !== 'kura' ? state.design?.list?.find((c) => c.id === id) : null; }
export const hasAvatarMascot = () => !!mascotChar();
// avatar: full badan atau kepala aja (settings.avatarView)
const avView = () => (state.settings.avatarView === 'head' ? 'head' : 'full');
export function avatarSVG(o, h) { const g = buildGrid(o); return avView() === 'head' ? toSVGHead(g, Math.round(h * 0.72)) : toSVGSized(g, h); }
export function petZone(walk = false, extra = '') {
  const ch = mascotChar();
  if (ch) {
    // Avatar buatan sendiri: diam di tempat (napas pelan), nggak jalan keliling, dan zonanya setinggi avatar supaya nggak nutupin konten.
    const h = /big/.test(extra) ? 118 : /tiny/.test(extra) ? 60 : 92;
    return `<div class="pet-zone avatar-zone ${extra}"><div class="bubble" hidden></div><button class="pet avatar" data-act="pet" aria-label="Avatar"><span class="avatar-art">${avatarSVG(ch.o, h)}</span></button></div>`;
  }
  const art = petSVG();
  return `<div class="pet-zone ${extra}"><div class="pet-walker ${walk ? 'strolling' : ''}"><div class="bubble" hidden></div><button class="pet ${walk ? 'walking' : ''}" data-act="pet" aria-label="Ask Kura">${art}</button></div></div>`;
}
// Avatar melayang: nempel di atas tab bar, bisa digeser ke mana aja (posisi disimpan). Tap = Tanya Avatar (pencarian + perintah).
let fabArt = '';
export function updateFab() {
  let fab = document.getElementById('fab');
  const path = cur?.path || '';
  if (!fab) {
    fab = document.createElement('button'); fab.id = 'fab'; fab.type = 'button'; fab.draggable = false; fab.setAttribute('aria-label', 'Tanya Avatar');
    document.body.appendChild(fab); fabDrag(fab);
  }
  const ch = mascotChar(), mood = (() => { try { return window.KuraMood?.(); } catch { return null; } })();
  const art = ch ? `<span class="avatar-art v-${avView()}${mood ? ' m-' + mood.mood : ''}"><span class="av-stack">${avatarSVG(mood && mood.eyes !== 'sleepy' ? { ...ch.o, eyes: mood.eyes, mouth: mood.mouth } : ch.o, 84)}</span></span>` : `<span class="fab-turtle">${petSVG()}</span>`;
  if (art !== fabArt) { fab.innerHTML = art + `<i class="fab-ic">${ico('search', 13, 3)}</i>`; fabArt = art; fab.classList.toggle('is-av', !!ch); }
  fab.hidden = path === '/welcome' || !path;
  placeFab(fab);
}
// Avatar: bisa digeser bebas ke mana aja (posisi disimpan). Tap = buka Tanya Avatar.
function fabBox(fab) {
  const W = innerWidth, H = innerHeight, w = fab.offsetWidth || 72, h = fab.offsetHeight || 110;
  const nav = document.getElementById('tabs'), de = document.documentElement;
  const side = matchMedia('(min-width: 700px)').matches && nav && !nav.hidden;
  const duo = de.classList.contains('duo'), rw = duo ? parseFloat(getComputedStyle(de).getPropertyValue('--railw')) || 0 : 0;
  const navTop = nav && !nav.hidden && !side ? nav.getBoundingClientRect().top : H - 10;
  // Bebas ke seluruh layar (termasuk area menu/tab bar) biar ruang kosong kepake. homeX/homeY = posisi awal yang rapi sebelum digeser.
  return { W, H, w, h, minX: 4, maxX: W - w - 4, minY: 8, maxY: H - h - 4, homeX: (side ? W : W - rw) - w - 10, homeY: duo ? H - h - 8 : navTop - h - 4, duo, rw };
}
// Area pojok kanan atas Duo ketutup widget OS (jam/wifi); avatar digeser turun supaya nggak hilang di baliknya.
function fabClamp(bx, x, y) {
  x = Math.max(bx.minX, Math.min(bx.maxX, x)); y = Math.max(bx.minY, Math.min(bx.maxY, y));
  if (bx.duo && x + bx.w > bx.W - 84 && y < 176) y = 176;
  return [x, y];
}
function placeFab(fab) {
  const p = state.settings.fab, bx = fabBox(fab), { W, H } = bx;
  let x = p && p.x != null ? p.x * W : bx.homeX, y = p && p.y != null ? p.y * H : bx.homeY;
  if (p && p.side) x = p.side === 'l' ? bx.minX : bx.maxX;
  [x, y] = fabClamp(bx, x, y);
  fab.style.transform = `translate(${x}px, ${y}px)`; fab._x = x; fab._y = y;
}
// Efek huruf berjatuhan waktu avatar digeser. Isi huruf ikut skin tema, gaya geraknya ikut gaya komponen (sakuga tebal, aura menyala, calm lembut).
const FX_GLYPHS = {
  sakuga: ['ド', 'ゴ', 'ッ', 'ズ', '!', 'バ', 'ヒュ'], manga: ['ド', 'ゴ', 'ッ', 'ズ', '!', 'バ', 'ヒュ'], brutal: ['!', '?', '#', 'X', 'ド', 'バ'],
  neon: ['ア', 'ネ', 'オ', 'ン', '✦', '✧', '+', '×'], vapor: ['ア', 'ネ', 'オ', 'ン', '✦', '✧', '+', '×'],
  pixel: ['0', '1', '#', '$', '%', '>', '_', '■'], terminal: ['0', '1', '>', '_', '$', '/', '{', '}'],
  candy: ['♥', '★', '♪', '✿', '✦', '♡'], glass: ['✦', '✧', '·', '○', '∘'], chalk: ['a', 'b', '+', '=', '×', '~', '✎'], mono: ['K', 'U', 'R', 'A', '·'],
};
let fxLive = 0;
function fabFall(fab, n, vx0 = 0, vy0 = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const de = document.documentElement, skin = de.dataset.skin || 'sakuga', comp = de.dataset.comp || (window.__kuraCalm ? 'calm' : 'sakuga');
  const set = FX_GLYPHS[skin] || FX_GLYPHS.sakuga;
  let layer = document.getElementById('fabfx'); if (!layer) { layer = document.createElement('div'); layer.id = 'fabfx'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < n && fxLive < 46; i++) {
    const g = document.createElement('b'); g.textContent = set[(Math.random() * set.length) | 0]; g.className = 's-' + comp;
    const size = comp === 'calm' ? rnd(13, 19) : comp === 'aura' ? rnd(18, 30) : rnd(18, 32);
    g.style.fontSize = size + 'px'; g.style.color = Math.random() < .55 ? 'var(--skp-ink)' : 'var(--skp-fill, var(--skp-ink))';
    layer.appendChild(g); fxLive++;
    const x0 = fab._x + (fab.offsetWidth || 72) / 2 + rnd(-24, 24), y0 = fab._y + (fab.offsetHeight || 110) * rnd(.35, .8);
    const dur = comp === 'calm' ? rnd(1100, 1600) : comp === 'aura' ? rnd(900, 1400) : rnd(700, 1100);
    const vx = rnd(-46, 46) + vx0 * 6, up = comp === 'aura' ? rnd(30, 80) : comp === 'calm' ? rnd(0, 14) : rnd(6, 34), grav = comp === 'calm' ? 120 : comp === 'aura' ? 210 : 330;
    const rot = rnd(-70, 70) * (comp === 'calm' ? .4 : 1), kf = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, sec = (t * dur) / 1000, dx = vx * sec, dy = -up * sec * (comp === 'aura' ? 1.4 : 1) + 0.5 * grav * sec * sec + vy0 * sec * .3;
      const sc = comp === 'sakuga' ? (t < .12 ? 0.4 + t * 5 : 1) : (t < .2 ? 0.5 + t * 2.5 : 1 - (t - .2) * .25);
      kf.push({ transform: `translate(${x0 + dx}px, ${y0 + dy}px) rotate(${rot * t}deg) scale(${sc})`, opacity: t < .08 ? t / .08 : t > .6 ? Math.max(0, 1 - (t - .6) / .4) : 1, offset: t });
    }
    const an = g.animate(kf, { duration: dur, easing: 'linear', fill: 'forwards' });
    an.onfinish = an.oncancel = () => { g.remove(); fxLive--; };
  }
}
function fabDrag(fab) {
  let st = null;
  fab.addEventListener('pointerdown', (e) => { st = { x0: e.clientX, y0: e.clientY, x: fab._x, y: fab._y, moved: false, id: e.pointerId }; });
  fab.addEventListener('pointermove', (e) => {
    if (!st) return; const dx = e.clientX - st.x0, dy = e.clientY - st.y0;
    if (!st.moved && Math.hypot(dx, dy) < 10) return;
    if (!st.moved) { st.moved = true; fab.classList.add('drag'); try { fab.setPointerCapture(st.id); } catch {} }
    const bx = fabBox(fab), px = fab._x, py = fab._y;
    const [x, y] = fabClamp(bx, st.x + dx, st.y + dy);
    fab.style.transform = `translate(${x}px, ${y}px)`; fab._x = x; fab._y = y;
    st.trail = (st.trail || 0) + Math.hypot(x - px, y - py);
    if (st.trail > 16) { fabFall(fab, 1 + (st.trail > 60 ? 1 : 0), Math.max(-8, Math.min(8, (x - px) / 3)), Math.max(-8, Math.min(8, (y - py) / 3))); st.trail = 0; }
  });
  const openAsk = () => {
    // reaksi senang, halus: gambar senang di-crossfade di atas gambar biasa (nggak ada ganti mendadak), lalu gerak naik-turun pelan.
    // full body = tangan ke atas, kepala aja = ekspresi senang.
    const ch = mascotChar(), stack = fab.querySelector('.av-stack'), turtle = fab.querySelector('.fab-turtle');
    if (ch && stack) {
      clearTimeout(fab._cheer); clearTimeout(fab._cheer2); stack.querySelector('.av-alt')?.remove();
      const alt = document.createElement('span'); alt.className = 'av-alt';
      alt.innerHTML = avatarSVG({ ...ch.o, eyes: 'happy', mouth: 'laugh', pose: avView() === 'full' ? 'cheer' : undefined }, 84);
      stack.appendChild(alt);
      requestAnimationFrame(() => requestAnimationFrame(() => { alt.classList.add('on'); stack.classList.add('alt-on'); }));
      stack.classList.remove('go'); void stack.offsetWidth; stack.classList.add('go');
      fab._cheer = setTimeout(() => {
        alt.classList.remove('on'); stack.classList.remove('alt-on');
        fab._cheer2 = setTimeout(() => { alt.remove(); stack.classList.remove('go'); }, 380);
      }, 1050);
    } else if (turtle) { turtle.classList.remove('r-hop'); void turtle.offsetWidth; turtle.classList.add('r-hop'); }
    window.KuraFX?.play?.('pon');
    setTimeout(() => import('./search.js').then((m) => m.openSearch()).catch(() => {}), ch ? 520 : 0);
  };
  const end = () => {
    if (!st) return; const moved = st.moved; st = null; fab.classList.remove('drag');
    if (moved) { state.settings.fab = { x: fab._x / innerWidth, y: fab._y / innerHeight }; save(); placeFab(fab); fab._skip = Date.now(); fabFall(fab, 6); }
  };
  fab.addEventListener('pointerup', end); fab.addEventListener('pointercancel', end);
  // Tap = event click biasa (kayak awal). Setelah digeser, click diabaikan.
  fab.addEventListener('click', () => { if (fab._skip && Date.now() - fab._skip < 350) return; openAsk(); });
  addEventListener('resize', () => placeFab(fab));
}
let tipProvider = () => [];
let tipIdx = 0;
export const setTipProvider = (fn) => { tipProvider = fn; };
const REACT = ['r-hop', 'r-spin', 'r-wave', 'r-jump'];
let reactIdx = 0;
function petTalk(btn) {
  const zone = btn.closest('.pet-zone'); if (!zone) return;
  const walker = btn.closest('.pet-walker'), isAv = btn.classList.contains('avatar');
  const b = zone.querySelector('.bubble');
  let tips = [];
  try { tips = tipProvider().filter(Boolean); } catch (e) { console.error(e); }
  if (!tips.length) tips = ['All quiet today. Everything here stays on this phone.'];
  b.textContent = trText(tips[tipIdx++ % tips.length]);
  if (walker) { walker.classList.add('talking'); b.classList.toggle('right', walker.offsetLeft + walker.offsetWidth / 2 > zone.clientWidth / 2); }
  b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  if (isAv) {
    // reaksi avatar gantian: loncat, muter, melambai, loncat dua kali
    const art = btn.querySelector('.avatar-art'), cls = REACT[reactIdx++ % REACT.length];
    REACT.forEach((c) => art.classList.remove(c)); void art.offsetWidth; art.classList.add(cls);
    art.addEventListener('animationend', () => art.classList.remove(cls), { once: true });
  } else { btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop'); }
  clearTimeout(petTalk._t);
  petTalk._t = setTimeout(() => { b.hidden = true; walker?.classList.remove('talking'); }, 4200);
}

/* ---------- sound (chiptune beeps for timers) ---------- */
let actx = null;
export function unlockAudio() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { actx = null; }
}
export function beep(freq = 880, dur = 0.12, vol = 0.15) {
  if (!actx) return;
  try {
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) {}
}

/* ---------- files ---------- */
export async function shareFile(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  try {
    const file = new File([blob], filename, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: filename }); return true; }
  } catch (e) { if (e && e.name === 'AbortError') return false; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}
// Petunjuk pasang ke Home Screen sesuai perangkat. Di Android/desktop Chrome/Edge ada tombol Install langsung.
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
export const canInstall = () => !!installEvt;
export async function promptInstall() { if (!installEvt) return false; installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); installEvt = null; return r?.outcome === 'accepted'; }
export function platform() {
  const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) return 'ios'; if (/Android/.test(u)) return /SamsungBrowser/.test(u) ? 'samsung' : 'android';
  if (/Macintosh/.test(u) && /Safari/.test(u) && !/Chrome|Edg|Firefox/.test(u)) return 'macsafari';
  if (/Firefox/.test(u)) return 'firefox'; return 'desktop';
}
const INSTALL_ID = {
  ios: ['iPhone / iPad', 'Buka di Safari (atau Chrome), tap tombol <b>Bagikan</b>, lalu pilih <b>Tambah ke Layar Utama</b>.'],
  android: ['Android (Chrome)', 'Tap menu <b>⋮</b> di pojok kanan atas, lalu pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke Layar utama</b>.'],
  samsung: ['Samsung Internet', 'Tap menu <b>≡</b>, pilih <b>Tambahkan halaman ke</b>, lalu <b>Layar Utama</b>.'],
  desktop: ['Laptop (Chrome / Edge)', 'Klik ikon <b>Instal</b> di ujung kanan kolom alamat, atau menu <b>⋮</b> lalu <b>Instal ' + APP.name + '</b>.'],
  macsafari: ['Mac (Safari)', 'Di menu bar, pilih <b>File</b> lalu <b>Tambahkan ke Dock</b>.'],
  firefox: ['Firefox', 'Firefox belum bisa pasang web app. Buka ' + APP.name + ' di Chrome, Edge, atau Safari.'],
};
const INSTALL_EN = {
  ios: ['iPhone / iPad', 'Open it in Safari (or Chrome), tap <b>Share</b>, then choose <b>Add to Home Screen</b>.'],
  android: ['Android (Chrome)', 'Tap the <b>⋮</b> menu at the top right, then choose <b>Install app</b> or <b>Add to Home screen</b>.'],
  samsung: ['Samsung Internet', 'Tap the <b>≡</b> menu, choose <b>Add page to</b>, then <b>Home screen</b>.'],
  desktop: ['Laptop (Chrome / Edge)', 'Click the <b>Install</b> icon at the right end of the address bar, or the <b>⋮</b> menu then <b>Install ' + APP.name + '</b>.'],
  macsafari: ['Mac (Safari)', 'In the menu bar, choose <b>File</b> then <b>Add to Dock</b>.'],
  firefox: ['Firefox', "Firefox can't install web apps yet. Open " + APP.name + " in Chrome, Edge or Safari."],
};
export const installSteps = () => (state.settings.lang === 'en' ? INSTALL_EN : INSTALL_ID);
export const INSTALL_STEPS = INSTALL_ID;
export const installLine = () => installSteps()[platform()][1];
export const isStandalone = () => window.navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;

/* ---------- boot ---------- */
// iOS kadang ninggalin layar ke-geser setelah keyboard ditutup (menu/samping ikut ke-scroll). Paksa layout ulang.
try { window.visualViewport?.addEventListener('resize', () => { if (Math.abs(visualViewport.height - innerHeight) < 2 && visualViewport.scale <= 1.01) window.scrollTo(scrollX, scrollY); }); } catch {}
export function start() {
  if (!document.querySelector('body > .crumb-cover')) { const cv = document.createElement('div'); cv.className = 'crumb-cover'; cv.setAttribute('aria-hidden', 'true'); document.body.insertBefore(cv, document.body.firstChild); }
  try {
    syncDuo(); addEventListener('resize', () => { syncDuo(); }); addEventListener('orientationchange', () => setTimeout(syncDuo, 250));
    // Habis deploy app reload sendiri dan ukuran jendela belum final; cek ulang beberapa kali + tiap app dibuka lagi, biar nggak nyangkut di tampilan HP biasa.
    [150, 400, 900, 1800, 3500].forEach((ms) => setTimeout(syncDuo, ms));
    addEventListener('pageshow', () => syncDuo()); addEventListener('focus', () => syncDuo());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { syncDuo(); setTimeout(syncDuo, 300); } });
  } catch {}
  applyTheme();
  document.documentElement.classList.add('boot'); setTimeout(() => document.documentElement.classList.remove('boot'), 1100);
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state.settings.theme.mode === 'auto') { applyTheme(); draw(); } }); } catch (e) {}
  root = document.getElementById('app');
  sheetRoot = document.getElementById('sheet');
  delegate(root, () => cur && { on: cur.view.on, input: cur.view.input, change: cur.view.change, reorder: cur.view.reorder, params: cur.params });
  attachRowGestures(root);
  delegate(sheetRoot, () => sheet && { on: sheet.on, input: sheet.input, change: sheet.change, reorder: sheet.reorder, params: cur?.params });
  attachRowGestures(sheetRoot);
  sheetRoot.addEventListener('click', (e) => { if (e.target.classList.contains('sheet-back')) closeSheet(); });
  window.addEventListener('hashchange', onRoute);
  // redraw when coming back to the app on a new day / after a while
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (Date.now() - hiddenAt > 60000 && !sheet) draw();
  });
  onRoute();
}
