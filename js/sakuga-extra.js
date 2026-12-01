// Efek tambahan Kura: suara klik (Web Audio, tanpa file), stempel sukses, goyang saat error,
// tarik buat refresh, dan angka yang naik pelan. Semuanya mati sendiri kalau "reduce motion" aktif (suara ikut setelan Suara).
import { S, draw } from './core.js';

const FX = () => window.SakugaFX;
const calm = () => !!FX()?.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ---------- suara ---------- */
let ac;
const ctx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} return ac; };
const tone = (type, f0, f1, dur, vol) => {
  const c = ctx(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.04);
};
const noise = (dur, vol, f0, f1, q = 1) => {
  const c = ctx(); if (!c) return; const t = c.currentTime, n = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
};
const SND = {
  pon: () => tone('sine', 640, 300, 0.11, 0.16),
  kachi: () => { tone('square', 1500, 900, 0.03, 0.04); noise(0.035, 0.07, 3200, 3200); },
  zuza: () => noise(0.18, 0.12, 2600, 500, 1.2),
  don: () => { tone('sine', 150, 45, 0.22, 0.3); noise(0.06, 0.08, 900, 300, 0.8); },
  gogo: () => { tone('sawtooth', 170, 70, 0.28, 0.1); tone('square', 120, 55, 0.28, 0.06); },
  tick: () => tone('triangle', 1900, 1500, 0.025, 0.035),
  stamp: () => { tone('sine', 120, 40, 0.18, 0.32); noise(0.05, 0.09, 1400, 400); },
};
export const play = (n) => { try { if (S().settings.sound === false) return; SND[n]?.(); } catch (e) {} };
['pointerdown', 'touchstart'].forEach((ev) => document.addEventListener(ev, () => { if (S().settings.sound !== false) ctx(); }, { once: true, passive: true }));

/* ---------- stempel sukses ---------- */
let stampEl;
export function stamp(text) {
  if (!stampEl) { stampEl = document.createElement('div'); stampEl.id = 'stamp'; stampEl.setAttribute('role', 'status'); document.body.appendChild(stampEl); }
  stampEl.textContent = text; stampEl.classList.remove('show'); void stampEl.offsetWidth; stampEl.classList.add('show'); play('stamp');
  const f = FX(); if (f && !f.calm) { const x = innerWidth / 2 + scrollX, y = innerHeight * 0.36 + scrollY; f.burst(x, y, { r: 50, spikes: 12, life: 0.3 }); f.shards(x, y, { n: 6, speed: 200, size: 5, arc: 6.28, grav: 300 }); }
}

/* ---------- error: goyang + ゴゴ ---------- */
export function shake() {
  const el = document.querySelector('.sheet') || document.getElementById('app'); if (!el) return;
  play('gogo');
  if (calm()) return;
  el.classList.remove('sk-shake'); void el.offsetWidth; el.classList.add('sk-shake'); setTimeout(() => el.classList.remove('sk-shake'), 420);
  const f = FX(); if (f) f.sfx('gogo', innerWidth / 2 + scrollX, 120 + scrollY, { size: 120, rot: -0.1, ...f.dotted() });
}

/* ---------- angka naik pelan: <el data-count="5" data-from="3" data-goal="1"> ---------- */
const run = (el) => {
  el.dataset.counted = '1';
  const to = +el.dataset.count, from = +(el.dataset.from ?? to);
  if (calm() || !isFinite(to) || !isFinite(from) || from === to) { el.textContent = to; return; }
  const dur = 520, t = performance.now(); let last = from; el.textContent = from;
  const step = (now) => {
    const k = Math.min(1, (now - t) / dur), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
    if (v !== last) { last = v; el.textContent = v; play('tick'); }
    if (k < 1) requestAnimationFrame(step);
    else if (el.dataset.goal === '1') { const f = FX(); if (f) { const b = el.getBoundingClientRect(), x = b.left + b.width / 2 + scrollX, y = b.top + b.height / 2 + scrollY; f.burst(x, y, { r: 70, spikes: 14, life: 0.45 }); f.shards(x, y, { n: 10, speed: 240, size: 6, arc: 6.28, grav: 300 }); f.sfx('pon', x + 40, y - 50, { size: 80, rot: -0.12, ...f.hollow() }); } play('don'); }
  };
  requestAnimationFrame(step);
};
const scan = (n) => { if (n.nodeType !== 1) return; if (n.matches?.('[data-count]:not([data-counted])')) run(n); n.querySelectorAll?.('[data-count]:not([data-counted])').forEach(run); };
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(scan))).observe(document.documentElement, { childList: true, subtree: true });

window.KuraFX = { play, stamp, shake };
