// Gaya komponen (Settings › Tema): 'sakuga' (efek gambar tangan bawaan), 'aura' (efek Aura Clash UI per komponen), 'calm' (tanpa efek).
// Efek Aura diambil dari engine Canvas2D Aura Clash UI (MIT, finktheartist) di js/vendor/aura-fx.js, digambar di satu lapisan tetap
// di atas halaman, jadi komponen aslinya (tombol, switch, centang, tab, field) tetap jalan seperti biasa.
import { S } from './core.js';

let fx = null, lib = null, host = null, loading = null;
const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const mode = () => S()?.settings?.comp || 'sakuga';
const on = () => mode() === 'aura' && !reduce() && fx;
const EL = () => {
  const k = S()?.settings?.auraEl || 'arcane', e = lib?.ELEMENTS?.[k] || lib?.ELEMENTS?.arcane;
  return { e, sfx: k === 'thunder' ? 'thunder' : k === 'solar' ? 'solar' : 'arcane' };
};
const play = (n) => { try { window.KuraFX?.play?.(n); } catch {} };

async function ensure() {
  if (fx || mode() !== 'aura') return;
  loading ||= import('./vendor/aura-fx.js').then((m) => {
    lib = m;
    host = document.createElement('div'); host.id = 'aurafx'; host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
    fx = new m.VfxCanvas(host, { z: 1 });
    const size = () => fx.size(); size(); addEventListener('resize', size);
  }).catch(() => { loading = null; });
  await loading;
}
function apply() {
  const m = mode();
  window.__kuraCalm = m !== 'sakuga';
  document.documentElement.dataset.comp = m;
  if (m === 'aura') ensure();
  if (fx) fx.dark = document.documentElement.dataset.mode === 'dark';
}
window.KuraComp = apply;

const sfx = (text, x, y, size = 34, tilt = -10) => { try { lib.spawnSfx(host, text, { x, y, palette: EL().sfx, size, tilt, dur: 720 }); } catch {} };
const mid = (el) => { const b = el.getBoundingClientRect(); return { b, x: b.left + b.width / 2, y: b.top + b.height / 2 }; };

// tombol: tombol utama = impact frame + ドン!, tombol lain = cincin tekanan + percikan kecil
document.addEventListener('click', (e) => {
  if (!on() || !e.isTrusted) return;
  const t = e.target instanceof Element ? e.target : null; if (!t) return;
  if (t.closest('sakuga-toggle, sakuga-checkbox, sakuga-tabs, sakuga-slider, .skseg, input, textarea, select, sakuga-input, #fab')) return;
  const el = t.closest('sakuga-button, button, a.card, .mrow, .chip, [data-act], .quick a, .tabs a'); if (!el) return;
  const { b } = mid(el), x = e.clientX || b.left + b.width / 2, y = e.clientY || b.top + b.height / 2, h = EL().e.hex;
  fx.size();
  const primary = el.matches('sakuga-button:not([variant=secondary]):not(.danger), .btn:not(.ghost):not(.danger)');
  if (primary) {
    play('don');
    fx.impactFrame(x, y, { rMax: Math.min(150, 70 + b.width / 3), spikes: 22, dur: 440, colors: [h.pri, h.sec, '#ffca2c', '#ffffff'] });
    fx.sparks(x, y, { n: 14, speed: 260, colors: h.sparks, debris: true });
    sfx('ドン!', x + 10, y - 56, 36);
  } else {
    play('pon');
    fx.compressRings(x, y, { hw: Math.min(64, b.width / 2.4), hh: Math.min(22, b.height / 2.2), dur: 320, pri: h.light, sec: h.pri });
    fx.sparks(x, y, { n: 7, speed: 170, size: 3.5, colors: h.sparks });
  }
});

// switch: nyala = flash-step (garis kecepatan + kilau + cincin), mati = asap
// centang: perisai heksagon pecah + パリン!
document.addEventListener('change', (e) => {
  if (!on()) return;
  const el = e.target; if (!(el instanceof Element)) return;
  const h = EL().e.hex; fx.size();
  if (el.tagName === 'SAKUGA-TOGGLE') {
    const { b, y } = mid(el);
    if (el.checked) {
      fx.speedLines(b.left - 6, y, b.right, y, { n: 7, spreadY: b.height / 2.4, dur: 260, color: h.pri });
      fx.glint(b.right - b.height / 2, y, { r: 20, dur: 260, color: '#ffca2c' });
      fx.ring(b.right - b.height / 2, y, { r0: 8, r1: 46, dur: 360, color: h.light, outerColor: h.pri, width: 4 });
      play('pon');
    } else fx.smoke(b.left + b.height / 2, y, { n: 6, r: 9, spread: 14, rise: 26, dur: 620 });
  } else if (el.tagName === 'SAKUGA-CHECKBOX') {
    if (!el.checked) return;
    const { x, y } = mid(el);
    fx.hexShatter(x, y, 24, { dur: 520 });
    sfx('パリン!', x + 6, y - 40, 24);
    play('pon');
  } else if (el.tagName === 'SAKUGA-SLIDER') {
    const { x, y } = mid(el);
    fx.compressRings(x, y, { hw: 60, hh: 14, dur: 300, pri: h.light, sec: h.pri });
  }
});

// tab / pilihan segmen: tebasan energi dari tab lama ke tab baru
let prevSeg = null;
document.addEventListener('pointerdown', (e) => {
  const seg = e.target instanceof Element ? e.target.closest('.skseg, sakuga-tabs') : null;
  prevSeg = seg ? (seg.querySelector('button.on, [aria-pressed=true]') || null)?.getBoundingClientRect() : null;
}, true);
document.addEventListener('click', (e) => {
  if (!on()) return;
  const btn = e.target instanceof Element ? e.target.closest('.skseg button') : null; if (!btn) return;
  const { b, y } = mid(btn), h = EL().e.hex; fx.size();
  const x1 = prevSeg ? prevSeg.left + prevSeg.width / 2 : b.left, x2 = b.left + b.width / 2;
  fx.slash(x1, y + 6, x2, y - 4, { dur: 300, bend: -22, width: 12, color: h.slash, midColor: h.slashMid });
  fx.sparks(x2, y, { n: 8, speed: 180, size: 3.5, colors: h.sparks });
  play('pon');
}, true);

// ngetik: tiap ketukan ngeluarin efek kecil di posisi kursor, bentuknya ikut elemen Aura yang dipilih
// (Arcane = tebasan ungu + kilau, Thunder = petir mini, Solar = bara + cincin panas). Tiap kata selesai (spasi) ada kilau + huruf SFX kecil.
// Dibatasi tiap ~70 ms dan maksimal beberapa efek sekaligus biar tetap ringan.
const MIRROR = ['direction', 'boxSizing', 'width', 'height', 'overflowX', 'overflowY', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize', 'lineHeight', 'fontFamily', 'textAlign', 'textTransform', 'textIndent', 'letterSpacing', 'wordSpacing', 'tabSize'];
function caretPt(inp) {
  const b = inp.getBoundingClientRect(), cs = getComputedStyle(inp), ta = inp.tagName === 'TEXTAREA';
  const div = document.createElement('div'), st = div.style;
  for (const k of MIRROR) st[k] = cs[k];
  st.position = 'fixed'; st.visibility = 'hidden'; st.left = '-9999px'; st.top = '0'; st.height = 'auto'; st.overflow = 'hidden';
  st.whiteSpace = ta ? 'pre-wrap' : 'pre'; st.wordWrap = ta ? 'break-word' : 'normal';
  const pos = inp.selectionStart ?? inp.value.length;
  div.textContent = inp.type === 'password' ? '\u2022'.repeat(pos) : inp.value.slice(0, pos);
  const mark = document.createElement('span'); mark.textContent = '\u200b'; div.appendChild(mark);
  document.body.appendChild(div);
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
  const x = mark.offsetLeft - inp.scrollLeft, y = mark.offsetTop - inp.scrollTop + lh / 2;
  div.remove();
  return { x: b.left + Math.max(6, Math.min(b.width - 6, x + (parseFloat(cs.borderLeftWidth) || 0))), y: b.top + Math.max(6, Math.min(b.height - 6, y + (parseFloat(cs.borderTopWidth) || 0))) };
}
let lastType = 0, typed = 0;
const KANA = { arcane: ['\u30D4\u30AD\u30F3!', '\u30B7\u30E3\u30E9\u30F3!'], thunder: ['\u30D3\u30EA\u30C3!', '\u30D0\u30C1\u30C3!'], solar: ['\u30DC\u30C3!', '\u30D1\u30C1\u30C3!'] };
document.addEventListener('input', (e) => {
  if (!on()) return;
  const host = e.target; if (!(host instanceof Element) || !host.matches('input:not([type=color]):not([type=file]):not([type=range]):not([type=checkbox]):not([type=radio]), textarea, sakuga-input')) return;
  const now = performance.now(); if (now - lastType < 70) return; lastType = now;
  const el = host.matches('sakuga-input') ? (host.inp || host.shadowRoot?.querySelector('input')) : host; if (!el) return;
  let pt; try { pt = caretPt(el); } catch { return; }
  const k = S()?.settings?.auraEl || 'arcane', h = EL().e.hex, x = pt.x + 4, y = pt.y;
  const word = e.data === ' ' || e.inputType === 'insertLineBreak';
  fx.size(); typed++;
  if (k === 'thunder') {
    fx.bolt(x - 2, y + 7, x + 12 + Math.random() * 8, y - 13 - Math.random() * 6, { dur: 190, width: 1.9, jag: .3, midColor: h.boltMid, outerColor: h.boltOut, outerColorDark: h.boltDark });
    fx.sparks(x, y, { n: 4, speed: 120, size: 2.6, dur: 340, colors: h.sparks, dir: -Math.PI / 3, spread: 2 });
  } else if (k === 'solar') {
    fx.ring(x, y + 2, { r0: 3, r1: 15, dur: 300, width: 3.2, color: h.light, outerColor: h.sec });
    fx.sparks(x, y + 4, { n: 5, speed: 105, size: 2.8, dur: 460, colors: h.sparks, dir: -Math.PI / 2, spread: 1.5, gravity: -30 });
  } else {
    fx.slash(x - 14, y + 11, x + 15, y - 11, { dur: 230, bend: -9, width: 6, color: h.slash, midColor: h.slashMid });
    fx.sparks(x + 2, y, { n: 3, speed: 110, size: 2.6, dur: 360, colors: h.sparks, dir: -Math.PI / 2, spread: 2.4 });
  }
  if (word) {
    fx.glint(x + 2, y - 6, { r: 15, dur: 260, color: h.light });
    if (typed % 3 === 0) sfx(KANA[k][typed % 2], x + 20, y - 28, 20, -8);
  }
}, true);

apply();
