// Sakuga kit: efek anime (squash + gambar efek) buat semua kotak, baris, chip dan kontrol bawaan di Kura.
// Komponen <sakuga-*> sudah punya efeknya sendiri, jadi dilewati di sini. Pakai window.SakugaFX dari js/vendor/sakuga.

const FX = () => window.SakugaFX;
const TAP = [
  '[data-act]', 'a[href]', '[role="button"]', 'label.btn', '.btn', '.card', '.mrow', '.chip', '.plat', '.iconbtn',
  '.week > *', '.postrow', '.hubedit', '.preset', '.idea', '.tabs a', '.tabs button', '.swatch', 'summary',
].join(',');
const FIELD = 'input:not([type="file"]):not([type="hidden"]):not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea, select';
const WORDS = ['pon', 'kachi', 'zuza', 'pon', 'kachi'];
let wi = 0;

const inSakuga = (el) => !!el.closest('sakuga-button, sakuga-toggle, sakuga-slider, sakuga-checkbox, sakuga-radio, sakuga-input, sakuga-tabs, sakuga-progress, sakuga-rating, sakuga-toast, sakuga-tooltip');
const target = (e) => { const t = e.target; if (!(t instanceof Element) || inSakuga(t) || t.closest('#fab')) return null; return t.closest(TAP); };

// Tekan: squash pakai CSS (kelas sk-down), lepas: overshoot (kelas sk-pop).
// Lama animasi tiap komponen (ms): redraw ditahan segini biar animasinya nggak kepotong.
const HOLD = { 'SAKUGA-TOGGLE': 1450, 'SAKUGA-CHECKBOX': 750, 'SAKUGA-TABS': 650, 'SAKUGA-RADIO': 650, 'SAKUGA-RATING': 700, 'SAKUGA-BUTTON': 420, 'SAKUGA-SLIDER': 500 };
document.addEventListener('pointerdown', (e) => {
  if (FX()?.calm) return;
  const t = e.target instanceof Element ? e.target : null;
  const host = t?.closest('sakuga-toggle, sakuga-checkbox, sakuga-tabs, sakuga-radio, sakuga-rating, sakuga-button, sakuga-slider');
  if (host) { window.KuraHoldDraw?.(HOLD[host.tagName] || 400); return; }
  const el = target(e); if (!el) return;
  el.classList.remove('sk-pop'); el.classList.add('sk-down');
}, { passive: true });
const release = (e) => {
  document.querySelectorAll('.sk-down').forEach((el) => {
    el.classList.remove('sk-down'); void el.offsetWidth; el.classList.add('sk-pop');
    setTimeout(() => el.classList.remove('sk-pop'), 420);
  });
};
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, release, { passive: true }));

// Tap di baris yang isinya switch/checkbox (bukan di kontrolnya): teruskan ke kontrolnya supaya animasinya tetap main.
document.addEventListener('click', (e) => {
  const t = e.target; if (!e.isTrusted || !(t instanceof Element) || inSakuga(t)) return;
  const row = t.closest('[data-act]'); if (!row) return;
  const ctl = row.querySelector('sakuga-toggle, sakuga-checkbox'); if (!ctl || ctl.closest('[data-act]') !== row) return;
  const inner = ctl.shadowRoot?.querySelector('button, input'); if (!inner) return;
  e.stopPropagation(); e.preventDefault(); e.__skFwd = true;
  window.KuraHoldDraw?.(HOLD[ctl.tagName] || 700); inner.click();
}, true);

// Klik: efek digambar di titik sentuh, ukurannya ikut besar kotaknya.
document.addEventListener('click', (e) => {
  const f = FX(); if (!f || f.calm || !e.isTrusted || e.__skFwd) return;
  if (e.target instanceof Element && e.target.closest('textarea, input, select, .nedit, sakuga-input')) return;   // field: cuma efek ketik, tanpa bintang
  const el = target(e); if (!el) return;
  const b = el.getBoundingClientRect();
  const x = (e.clientX || b.left + b.width / 2) + scrollX, y = (e.clientY || b.top + b.height / 2) + scrollY;
  if (window.KuraSkinTap?.(x, y)) return;
  const big = b.width >= 180 && b.height >= 48;
  const primary = el.matches('.btn:not(.ghost):not(.danger), label.btn');
  const { rnd } = f; const snd = window.KuraFX?.play;
  if (primary) { snd?.('don');
    f.burst(x, y, { r: 70, spikes: 15, life: 0.4 });
    f.shards(x, y, { n: 8, speed: 220, size: 7, arc: 6.28, grav: 320 });
    f.puff(x - b.width / 2, y, { n: 4, size: 12, vx: -40 }); f.puff(x + b.width / 2, y, { n: 4, size: 12, vx: 40 });
    f.sfx('don', x + 6, y - 64, { size: 120, rot: -0.12 });
  } else if (big) {
    f.burst(x, y, { r: 38, spikes: 12, life: 0.3 });
    f.puff(b.left + scrollX + 8, y, { n: 3, size: 10, vx: -30, vy: -10 });
    f.puff(b.right + scrollX - 8, y, { n: 3, size: 10, vx: 30, vy: -10 });
    f.ticks(b.right + scrollX - 10, b.top + scrollY + 6, { n: 3, r: 6, len: 14, dir: -0.8 });
    const w = WORDS[wi++ % WORDS.length]; snd?.(w);
    f.sfx(w, Math.min(x + 40, b.right + scrollX - 30), b.top + scrollY - 6, { size: 70, rot: rnd(-0.2, 0.1), life: 0.8, ...(w === 'zuza' ? f.dotted() : f.hollow()) });
  } else {
    snd?.('tick');
    f.ticks(x + 8, y - 8, { n: 3, r: 8, len: 12, dir: -0.9 });
    f.puff(x, y + 4, { n: 3, size: 8, vy: -14, life: 0.6 });
    f.kira(x - 10, y - 14, { r: 7 });
  }
}, true);

// Efek fokus & ketik: ledakan runcing ala anime, digambar sebagai elemen kecil DI DALAM kotak field (bukan di kanvas layar),
// tepat di posisi kursor (dihitung pakai cermin teks, jadi presisi di textarea panjang juga). Karena menempel di field,
// efeknya ikut geser waktu sheet/halaman di-scroll atau keyboard iPhone muncul. Dipakai juga oleh <sakuga-input>.
const NS = 'http://www.w3.org/2000/svg';
const mirrorProps = ['direction', 'boxSizing', 'width', 'height', 'overflowX', 'overflowY', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderStyle',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize', 'fontFamily', 'lineHeight', 'textAlign',
  'textTransform', 'textIndent', 'letterSpacing', 'wordSpacing', 'tabSize', 'whiteSpace', 'wordBreak', 'overflowWrap'];
// Posisi kursor (x, y tengah baris) relatif ke pojok kiri-atas kotak field.
function caretXY(inp) {
  const cs = getComputedStyle(inp), isTA = inp.tagName === 'TEXTAREA';
  const div = document.createElement('div'), st = div.style;
  for (const k of mirrorProps) st[k] = cs[k];
  st.position = 'fixed'; st.visibility = 'hidden'; st.left = '-9999px'; st.top = '0'; st.overflow = 'hidden'; st.height = 'auto';
  st.whiteSpace = isTA ? 'pre-wrap' : 'pre'; st.wordWrap = isTA ? 'break-word' : 'normal';
  const pos = inp.selectionStart ?? inp.value.length;
  const text = inp.type === 'password' ? '•'.repeat(pos) : inp.value.slice(0, pos);
  div.textContent = text;
  const mark = document.createElement('span'); mark.textContent = '\u200b'; div.appendChild(mark);
  document.body.appendChild(div);
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
  const x = mark.offsetLeft - inp.scrollLeft, y = mark.offsetTop - inp.scrollTop + lh / 2;
  div.remove();
  const w = inp.clientWidth, h = inp.clientHeight;
  return { x: Math.max(4, Math.min(w - 4, x + (parseFloat(cs.borderLeftWidth) || 0))), y: Math.max(4, Math.min(h - 4, y + (parseFloat(cs.borderTopWidth) || 0))) };
}
function hostOf(el) {
  const outer = el.getRootNode()?.host || el; // sakuga-input → elemen host-nya
  const h = outer.parentElement; if (!h) return null;
  if (getComputedStyle(h).position === 'static') h.classList.add('kfx-host');
  return { h, outer };
}
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
// Efek gaya Sakuga (sama seperti dulu): kepulan kecil + serpihan kristal yang jatuh, warna ikut warna bayangan tema.
// Digambar sebagai elemen SVG kecil di dalam field (bukan kanvas layar) dan dianimasikan lewat Web Animations.
const rr = (a, b) => a + Math.random() * (b - a);
const pal = () => { const P = window.SakugaFX?.P || {}; return { fill: P.fill || '#fff', shade: P.shade || '#b8b3ff', line: P.line || '#5a4fd8', accent: P.accent || '#ff5fa8' }; };
function mk(h, x, y, size) {
  const svg = svgEl('svg', { viewBox: `${-size / 2} ${-size / 2} ${size} ${size}`, width: size, height: size, class: 'kfx' });
  svg.style.left = x + 'px'; svg.style.top = y + 'px'; svg.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
  h.appendChild(svg); return svg;
}
function fly(el, frames, ms) { const an = el.animate(frames, { duration: ms, easing: 'linear', fill: 'forwards' }); an.onfinish = () => el.remove(); }
function puffFx(h, x, y, c) {
  const size = rr(5, 7), svg = mk(h, x, y - 4, 44), g = svgEl('g', {});
  const lobes = [[0, 0, size], [rr(-5, 5), rr(-3, 3), size * rr(0.6, 0.9)], [rr(-6, 6), rr(-4, 2), size * rr(0.55, 0.85)]];
  for (const [cx, cy, r] of lobes) g.appendChild(svgEl('circle', { cx, cy, r, fill: c.line, stroke: c.line, 'stroke-width': 1.6 }));
  for (const [cx, cy, r] of lobes) g.appendChild(svgEl('circle', { cx, cy, r: r - 0.8, fill: c.shade }));
  for (const [cx, cy, r] of lobes) g.appendChild(svgEl('circle', { cx: cx - 0.9, cy: cy - 1.4, r: r * 0.78, fill: c.fill }));
  svg.appendChild(g);
  const vx = rr(14, 26), vy = rr(3, 9);
  fly(svg, [0, .2, .55, 1].map((t, i) => ({ offset: t, opacity: i === 3 ? 0 : 1, transform: `translate(${vx * t * 0.8}px, ${vy * t * 0.9}px) scale(${[0.2, 1.08, 0.95, 0.25][i]})` })), 480);
}
function shardFx(h, x, y, c, n = 2, grav = 0.55) {
  for (let i = 0; i < n; i++) {
    const size = rr(3.2, 5) * 1.5, svg = mk(h, x, y, 30), pts = [[-1.4, 0.1], [-0.6, -0.7], [1.2, -0.45], [1.5, 0.15], [0.4, 0.75]].map(([u, w]) => [u * rr(0.8, 1.2) * size, w * rr(0.8, 1.2) * size]);
    const d = 'M' + pts.map((q) => q.join(' ')).join('L') + 'Z';
    svg.append(svgEl('path', { d, fill: c.line, stroke: c.line, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), svgEl('path', { d, fill: c.shade }), svgEl('path', { d, fill: c.fill, transform: 'translate(-1 -1.4) scale(.72)' }), svgEl('path', { d: `M${pts[1].join(' ')}L${pts[4].join(' ')}`, stroke: c.line, 'stroke-width': 0.9, fill: 'none' }));
    const a = rr(-0.35, 1.0), v = 110 * rr(0.5, 1.15), spin = rr(-7, 7), life = rr(0.38, 0.52);
    const fr = []; for (let k = 0; k <= 8; k++) { const t = (k / 8) * life, f = k / 8; fr.push({ offset: f, opacity: f > 0.85 ? 1 - (f - 0.85) / 0.15 : 1, transform: `translate(${Math.cos(a) * v * t}px, ${Math.sin(a) * v * t + 420 * t * t * grav}px) rotate(${(spin * t + a) * 57.3}deg) scale(${1 - Math.max(0, f - 0.6) * 1.5})` }); }
    fly(svg, fr, life * 1000);
  }
}
function tickFx(h, x, y, c) {
  const svg = mk(h, x, y, 44), g = svgEl('g', { fill: c.accent });
  for (let i = -1; i <= 1; i++) { const an = -1.05 + i * 0.36 + Math.PI; g.appendChild(svgEl('path', { d: `M${Math.cos(an) * 8} ${Math.sin(an) * 8}L${Math.cos(an - 0.13) * 17} ${Math.sin(an - 0.13) * 17}L${Math.cos(an + 0.13) * 17} ${Math.sin(an + 0.13) * 17}Z` })); }
  svg.appendChild(g);
  fly(svg, [{ offset: 0, opacity: 1, transform: 'translate(2px, 2px) scale(.7)' }, { offset: 0.5, opacity: 1, transform: 'translate(-2px, -2px) scale(1)' }, { offset: 1, opacity: 0, transform: 'translate(-5px, -5px) scale(1.15)' }], 420);
}
window.KuraFieldFX = (inp, kind) => {
  if (FX()?.calm) return;
  const o = hostOf(inp); if (!o) return;
  const hb = o.h.getBoundingClientRect(), ib = inp.getBoundingClientRect(), c = pal();
  const ox = ib.left - hb.left - (o.h.clientLeft || 0), oy = ib.top - hb.top - (o.h.clientTop || 0);
  if (kind === 'focus') { if ((document.documentElement.dataset.skin || 'sakuga') === 'sakuga') tickFx(o.h, ox + 6, oy + 4, c); return; }
  // efek muncul sedikit di kanan caret, biar huruf yang baru diketik tetap kelihatan
  const k = caretXY(inp), x = Math.min(ox + k.x + 7, ox + ib.width - 12), y = oy + k.y;
  const sk = document.documentElement.dataset.skin || 'sakuga';
  if (sk !== 'sakuga') { skinFx(o.h, x, y + 4, sk, 3, 'type'); return; }
  // muncul tepat di kanan caret, sejajar baris, lalu melayang ke kanan-bawah ke area kosong: nggak nutupin teks
  puffFx(o.h, x + 2, y + 6, c);
  if (Math.random() < 0.8) shardFx(o.h, x, y + 6, c, 2, 0.35);
};
// Efek tema lain: partikel kecil yang bentuk dan geraknya ikut tema. mode 'type' = kecil di field, 'tap' = di titik sentuh.
const SHAPES = {
  mono: () => `<circle r="2.2" fill="currentColor"/>`,
  glass: () => `<circle r="6" fill="rgba(255,255,255,.35)" stroke="rgba(255,255,255,.9)" stroke-width="1.2"/><circle cx="-2" cy="-2" r="1.6" fill="#fff"/>`,
  terminal: (c, i) => `<text x="0" y="4" text-anchor="middle" font-family="monospace" font-weight="700" font-size="11" fill="#39ff7a">${'01<>/#$'[i % 7]}</text>`,
  neon: (c, i) => `<path d="M-7 0H7" stroke="${['#ff2bd6', '#2bf3ff', '#fff36b'][i % 3]}" stroke-width="2.4" stroke-linecap="round" style="filter:drop-shadow(0 0 3px ${['#ff2bd6', '#2bf3ff', '#fff36b'][i % 3]})"/>`,
  vapor: (c, i) => `<path d="M0 -6L6 5H-6Z" fill="none" stroke="${['#ff71ce', '#01cdfe', '#b967ff'][i % 3]}" stroke-width="1.8"/>`,
  chalk: () => `<circle r="${(1 + Math.random() * 2).toFixed(1)}" fill="rgba(255,255,255,.85)"/>`,
  aura: (c, i) => `<path d="M-2 -10L5 -1H0.5L3 10L-5.5 0H-1Z" fill="${i % 2 ? 'var(--skp-soft)' : 'var(--skp-fill)'}" stroke="#fff" stroke-width=".9" stroke-linejoin="round"/>`,
  candy: (c, i) => `<circle r="5.5" fill="${['#ff8fb1', '#8fe3ff', '#ffe08f', '#b3ff8f'][i % 4]}" stroke="#fff" stroke-width="1.6"/>`,
  manga: (c) => `<path d="M0 -1.6 L22 0 L0 1.6 Z" fill="${c.ink}"/>`,
  pixel: (c, i) => `<rect x="-3" y="-3" width="6" height="6" fill="${i % 2 ? c.shade : c.line}"/>`,
  paper: (c, i) => `<rect x="-5" y="-3" width="10" height="6" rx="1" fill="${['#ffd166', '#ef8fb1', '#8fd3c7', c.shade][i % 4]}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>`,
  y2k: (c, i) => `<path d="M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8Z" fill="${['#ff6ec7', '#7b6cff', '#43d6ff', '#fff'][i % 4]}" stroke="${c.line}" stroke-width=".8"/>`,
  cozy: (c, i) => `<path d="M0 6 C-7 1 -6 -5 -2.5 -5 C-1 -5 0 -4 0 -3 C0 -4 1 -5 2.5 -5 C6 -5 7 1 0 6Z" fill="${['#ff8fab', '#ffb3c6', c.shade][i % 3]}" stroke="${c.line}" stroke-width="1"/>`,
  brutal: (c, i) => `<rect x="-5" y="-5" width="10" height="10" fill="${i % 2 ? '#000' : c.shade}" stroke="#000" stroke-width="2"/>`,
};
function skinFx(host, x, y, sk, n, mode) {
  const c = { ...pal(), ink: '#111' }, shape = SHAPES[sk]; if (!shape) return;
  host.style.color ||= '';
  const tap = mode === 'tap', N = tap ? n : n;
  for (let i = 0; i < N; i++) {
    const el = document.createElementNS(NS, 'svg'); el.setAttribute('viewBox', '-12 -12 24 24'); el.setAttribute('width', tap ? 26 : 18); el.setAttribute('height', tap ? 26 : 18);
    el.setAttribute('class', tap ? 'tapfx' : 'kfx-p'); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.margin = tap ? '-13px 0 0 -13px' : '-9px 0 0 -9px'; el.style.overflow = 'visible';
    el.innerHTML = shape(c, i); host.appendChild(el);
    let a = tap ? (i / N) * Math.PI * 2 + rr(-0.3, 0.3) : rr(-0.35, 1.0);
    const d = tap ? rr(34, 60) : rr(14, 26), dx = Math.cos(a) * d, dy = Math.sin(a) * d, deg = (a * 180) / Math.PI;
    let frames, ms = tap ? 520 : 420, easing = 'cubic-bezier(.2,.7,.3,1)';
    if (sk === 'manga' || sk === 'neon' || sk === 'aura') frames = [{ transform: `rotate(${deg}deg) translateX(${tap ? 6 : 2}px) scaleX(.2)`, opacity: 1 }, { transform: `rotate(${deg}deg) translateX(${d * 0.6}px) scaleX(1)`, opacity: 1, offset: 0.5 }, { transform: `rotate(${deg}deg) translateX(${d}px) scaleX(.3)`, opacity: 0 }];
    else if (sk === 'pixel' || sk === 'terminal') { easing = 'steps(5, end)'; frames = [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }]; }
    else if (sk === 'paper' || sk === 'washi') frames = [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx * 0.7}px, ${dy * 0.7 - 6}px) rotate(${rr(-120, 120)}deg)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px, ${dy + 26}px) rotate(${rr(-260, 260)}deg)`, opacity: 0 }];
    else if (sk === 'y2k' || sk === 'vapor') frames = [{ transform: 'translate(0,0) scale(.2) rotate(0)', opacity: 0 }, { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) scale(1.1) rotate(45deg)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px, ${dy}px) scale(.3) rotate(90deg)`, opacity: 0 }];
    else if (sk === 'cozy' || sk === 'glass' || sk === 'candy' || sk === 'chalk' || sk === 'mono') { ms += 200; frames = [{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { transform: `translate(${dx * 0.4}px, ${dy * 0.5 - 8}px) scale(1)`, opacity: 1, offset: 0.35 }, { transform: `translate(${dx * 0.6 + rr(-6, 6)}px, ${dy - 22}px) scale(.8)`, opacity: 0 }]; }
    else frames = [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(${rr(-30, 30)}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(${dx * 1.05}px, ${dy * 1.05}px)`, opacity: 0 }];
    const an = el.animate(frames, { duration: ms, easing, fill: 'forwards', delay: tap ? 0 : i * 30 }); an.onfinish = () => el.remove();
  }
}
window.KuraSkinTap = (x, y) => { const sk = document.documentElement.dataset.skin || 'sakuga'; if (sk === 'sakuga') return false; skinFx(document.body, x, y, sk, sk === 'manga' ? 12 : 8, 'tap'); return true; };
document.addEventListener('focusin', (e) => {
  const el = e.target; if (!(el instanceof Element) || !el.matches(FIELD) || inSakuga(el)) return;
  window.KuraFieldFX(el, 'focus');
});
document.addEventListener('input', (e) => {
  const el = e.target; if (!(el instanceof Element) || !el.matches(FIELD) || inSakuga(el)) return;
  if (el.matches('select')) return;
  window.KuraFieldFX(el, 'type');
});

// Switch/checkbox Sakuga di dalam baris data-act: begitu nilainya berubah, jalankan aksi barisnya sekali.
document.addEventListener('change', (e) => {
  const host = e.target; if (!(host instanceof Element) || (host.tagName !== 'SAKUGA-TOGGLE' && host.tagName !== 'SAKUGA-CHECKBOX')) return;
  const row = host.closest('[data-act]'); if (!row) return;
  window.KuraHoldDraw?.(HOLD[host.tagName] || 700); row.click();
});

// Tab Sakuga (<sakuga-tabs data-tab-act="...">): pilihan dikirim sebagai klik data-act biasa, jadi handler lama tetap jalan.
document.addEventListener('change', (e) => {
  const host = e.target; if (!(host instanceof Element) || host.tagName !== 'SAKUGA-TABS' || !host.dataset.tabAct) return;
  const key = host.dataset.tabKey || 'v';
  const value = e.detail?.value ?? host.querySelectorAll('option')[e.detail?.index ?? 0]?.value;
  const btn = document.createElement('button'); btn.hidden = true; btn.dataset.act = host.dataset.tabAct; btn.dataset[key] = value;
  host.appendChild(btn); btn.click(); btn.remove();
});

// Progress Sakuga: <sakuga-progress data-from="0.2" data-to="0.4"> jalan dari nilai lama ke nilai baru.
const fillProgress = (root) => root.querySelectorAll?.('sakuga-progress[data-to]:not([data-filled])').forEach((el) => {
  el.dataset.filled = '1';
  const go = () => { try { el.set(+el.dataset.from || 0, true); requestAnimationFrame(() => el.set(+el.dataset.to)); } catch (er) {} };
  customElements.whenDefined('sakuga-progress').then(() => requestAnimationFrame(go));
});
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && (n.matches?.('sakuga-progress') ? fillProgress(n.parentNode) : fillProgress(n)))))
  .observe(document.documentElement, { childList: true, subtree: true });

// Suara untuk komponen Sakuga (efek visualnya sudah dari komponennya).
document.addEventListener('click', (e) => {
  if (!e.isTrusted) return; const h = e.target instanceof Element ? e.target.closest('sakuga-button, sakuga-radio, sakuga-rating') : null; if (!h) return;
  window.KuraFX?.play(h.tagName === 'SAKUGA-BUTTON' ? 'don' : 'pon');
}, true);
document.addEventListener('change', (e) => {
  const h = e.target; if (!(h instanceof Element)) return;
  if (h.tagName === 'SAKUGA-TOGGLE') window.KuraFX?.play('kachi'); else if (h.tagName === 'SAKUGA-CHECKBOX') window.KuraFX?.play('pon');
});

// Di tema selain Sakuga, efek bawaan komponen <sakuga-*> (ledakan, tulisan, kepulan) diganti partikel tema.
(function wrapFX() {
  const f = FX(); if (!f || f.__skinWrapped) { if (!f) setTimeout(wrapFX, 300); return; }
  f.__skinWrapped = true;
  const isSak = () => (document.documentElement.dataset.skin || 'sakuga') === 'sakuga';
  let last = 0;
  for (const k of ['burst', 'sfx', 'puff', 'shards', 'slash', 'ring', 'splash', 'lines', 'ticks', 'kira', 'donut']) {
    const orig = f[k]; if (typeof orig !== 'function') continue;
    f[k] = function (x, y, ...rest) {
      if (isSak()) return orig.call(this, x, y, ...rest);
      const now = performance.now(); if (now - last > 160 && typeof x === 'number' && typeof y === 'number') { last = now; window.KuraSkinTap?.(x, y); }
    };
  }
})();
