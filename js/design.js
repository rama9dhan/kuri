// Kura Design — bikin avatar pixel. Preview nempel di atas (sticky), pilihan dibagi per kategori dan ditampilkan
// sebagai thumbnail, jadi lo bisa lihat hasilnya tanpa scroll bolak-balik. Karakter disimpan di state.design.
import { S, save, draw, uid, esc, page, toast, shareFile, setMascot, ico } from './core.js';
import { CATS, NUMERIC_OPTS, DEFAULT_OPTS, GENDER_DEFAULTS, buildGrid, toSVG, toSVGTight, toSVGSized, toPNG, migrate, randomOpts } from './design/character.js';
import { trText } from './i18n.js';

function defaults() { return { list: [], cur: null }; }
const DS = () => S().design;
const cur = () => DS().list.find((x) => x.id === DS().cur) || DS().list[0] || null;
let cat = 'body';

function newChar(o) {
  const c = { id: uid(), name: 'Avatar', o: o || { ...DEFAULT_OPTS } };
  DS().list.push(c); DS().cur = c.id; save(); return c;
}
async function sharePng(name, blob) {
  const file = new File([blob], name + '.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const TITLE = { title: ['Bikin karakter', 'kamu sendiri.'], color: 'purple' };
export const charSVG = (c, crop) => toSVG(buildGrid(c.o), crop);

function groupHTML(c, catDef, g) {
  const o = migrate(c.o), v = o[g.key];
  if (g.colors) return `<div class="lbl sec">${esc(g.label)}</div><div class="dswatch">${g.colors.map(([i, n, hex]) => `<button class="${v === i ? 'on' : ''}" style="--c:${hex}" data-act="set" data-g="${g.key}" data-v="${i}" aria-label="${esc(n)}"></button>`).join('')}</div>`;
  const crop = g.crop || catDef.crop || null;
  const thumbs = g.key !== 'gender';
  return `<div class="lbl sec">${esc(g.label)}</div><div class="${thumbs ? 'dgrid' : 'chips'}">${g.items.map(([k, n]) => {
    const on = String(v) === String(k);
    if (!thumbs) return `<button class="chip ${on ? 'on' : ''}" data-act="set" data-g="${g.key}" data-v="${k}">${esc(n)}</button>`;
    const preview = { ...o, [g.key]: k }, price = PREMIUM[g.key + ':' + k], locked = price && !owned().includes(g.key + ':' + k);
    return `<button class="dopt ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-act="set" data-g="${g.key}" data-v="${k}"><span class="dimg">${toSVG(buildGrid(preview), crop)}</span><span class="dlbl">${esc(n)}</span>${locked ? `<span class="dprice"><span class="coin">●</span>${price}</span>` : ''}</button>`;
  }).join('')}</div>`;
}

// Toko baju avatar: barang ini dibuka pakai koin dari game & tracker.
const PREMIUM = { 'head:crown': 80, 'head:halo': 60, 'head:cat': 40, 'head:phones': 40, 'head:flower': 30, 'glasses:heart': 30, 'glasses:visor': 40, 'glasses:sun': 30, 'top:jersey': 50, 'top:batik': 50 };
const owned = () => S().games?.owned || [];
let buyArm = null;
const view = {
  render() {
    const c = cur();
    if (!c) {
      return page({ crumb: ['Avatar'], ...TITLE, body: `<div class="card"><div class="empty" style="box-shadow:none;border-width:2.5px"><b>Belum ada karakter</b><span>Mulai dari avatar dasar, lalu ganti bagian-bagiannya.</span></div>
        <div class="btns" style="margin-top:14px"><sakuga-button data-act="new">+ Karakter baru</sakuga-button><sakuga-button variant="secondary" data-act="rand">${ico('dice', 16)} Acak</sakuga-button></div></div>` });
    }
    c.o = migrate(c.o);
    if (c.name === 'Karakterku' || c.name === 'My character') { c.name = 'Avatar'; save(); }
    const catDef = CATS.find((x) => x.k === cat) || CATS[0];
    const isMascot = S().settings.mascot === c.id;
    return page({
      crumb: ['Avatar'], ...TITLE, pet: false,
      body: `<div class="coinbar"><span class="coin">●</span><b>${S().games?.coins || 0}</b><span>${trText('koin')}</span><span class="sub" style="margin-left:auto">${trText('Barang berlogo koin bisa dibeli')}</span></div>
        <div class="dstrip">${DS().list.map((x) => `<button class="dchar ${x.id === c.id ? 'on' : ''}" data-act="pick" data-id="${x.id}" aria-label="${esc(x.name)}">${charSVG(x, 'face')}</button>`).join('')}<button class="dchar add" data-act="new" aria-label="Karakter baru">+</button></div>
        <div class="dstage">
          <div class="dpreview"><div class="dbob">${toSVGSized(buildGrid(c.o), 132)}</div></div>
          <div class="dside">
            <input type="text" data-in="name" value="${esc(c.name)}" maxlength="30" aria-label="Nama" data-notr>
            <button class="chip" data-act="rand">${ico('dice', 16)} Acak</button>
            <button class="chip ${isMascot ? 'on' : ''}" data-act="mascot">${isMascot ? 'Udah jadi maskot' : 'Jadiin maskot'}</button>
          </div>
        </div>
        <div class="dcats">${CATS.map((x) => `<button class="${x.k === cat ? 'on' : ''}" data-act="cat" data-k="${x.k}">${esc(x.label)}</button>`).join('')}</div>
        <div class="dpanel">${catDef.groups.map((g) => groupHTML(c, catDef, g)).join('')}
          ${cat === 'body' ? `<div class="lbl sec">Garis</div><div class="chips"><button class="chip ${c.o.outline ? 'on' : ''}" data-act="outline">Ada garis tepi</button></div>` : ''}</div>
        <div class="btns" style="margin-top:20px"><sakuga-button data-act="svg">Export SVG</sakuga-button><sakuga-button data-act="png">Export PNG</sakuga-button></div>
        <sakuga-button class="danger" variant="secondary" style="margin-top:14px" data-act="del">Hapus karakter</sakuga-button>`,
    });
  },
  on: {
    new() { newChar(); draw(); },
    rand() { const c = cur(); if (!c) { newChar(randomOpts()); } else { c.o = { ...randomOpts(c.o.gender), outline: c.o.outline }; save(); } draw(); },
    pick(el) { DS().cur = el.dataset.id; save(); draw(); },
    cat(el) { cat = el.dataset.k; draw(); document.querySelector('.dcats')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    set(el) {
      const c = cur(); if (!c) return;
      const g = el.dataset.g, v = el.dataset.v, key = g + ':' + v, price = PREMIUM[key];
      if (price && !owned().includes(key)) {
        const G = S().games, coins = G?.coins || 0;
        if (coins < price) { toast(trText('Koin kurang') + ` (${coins}/${price}). ` + trText('Main game buat dapet koin.')); return; }
        if (buyArm !== key) { buyArm = key; toast(trText('Tap lagi buat beli') + ` · ${price} ` + trText('koin')); setTimeout(() => { if (buyArm === key) buyArm = null; }, 3000); return; }
        buyArm = null; G.coins = coins - price; (G.owned ||= []).push(key); window.KuraFX?.stamp?.(trText('Kebeli!'));
      }
      c.o[g] = NUMERIC_OPTS.has(g) ? +v : v;
      if (g === 'gender') Object.assign(c.o, GENDER_DEFAULTS[v] || {});
      save(); draw();
    },
    outline() { const c = cur(); if (!c) return; c.o.outline = !c.o.outline; save(); draw(); },
    mascot() { const c = cur(); if (!c) return; setMascot(S().settings.mascot === c.id ? 'kura' : c.id); toast('Maskot diganti'); draw(); },
    svg() { const c = cur(); if (c) shareFile(c.name + '.svg', toSVGTight(buildGrid(c.o)), 'image/svg+xml'); },
    png() { const c = cur(); if (c) toPNG(buildGrid(c.o), 8).then((b) => sharePng(c.name, b)); },
    del() {
      const c = cur(); if (!c) return;
      DS().list = DS().list.filter((x) => x.id !== c.id);
      DS().cur = DS().list[0] ? DS().list[0].id : null;
      if (S().settings.mascot === c.id) setMascot('kura');
      save(); toast('Karakter dihapus'); draw();
    },
  },
  input: { name(el) { const c = cur(); if (!c) return; c.name = el.value.slice(0, 30) || 'Karakter'; save(); } },
};

export default {
  id: 'design', name: 'Avatar', group: 'design', href: '/design', defaults,
  routes: { '/design': view },
  status() { const n = DS().list.length; return n ? `${n} avatar` : 'Belum ada'; },
  card() { const n = DS().list.length; return { label: 'Design', value: n ? `${n} avatar` : 'Belum ada avatar', href: '#/design' }; },
};
