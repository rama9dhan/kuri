// Kura Design — avatar pixel tampak depan, berbasis sprite Rama (templates/pixel-console/sprites.js).
// Karakter disimpan sebagai OPSI, bukan gambar. Tiap bagian = kotak di grid integer (x tengah = 0, kaki di y = 0),
// jadi SVG dan PNG sama-sama tajam. Outline dibikin per sel grid. Muka rounded: dagu menyempit kayak sprite aslinya.

export const OUTLINE = '#2B2D42';
const mix = (a, b, t) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const tone = (base) => ({ base, shade: mix(base, '#1b1530', 0.28), hi: mix(base, '#ffffff', 0.25) });

export const SKIN_TONES = [
  ['Terang', '#F6D2B5'], ['Langsat', '#F1B48C'], ['Sawo', '#E0A071'], ['Sedang', '#C68A5E'], ['Cokelat', '#A86F48'], ['Gelap', '#8D5A3B'], ['Gelap tua', '#6B4128'],
].map(([n, b]) => ({ n, base: b, shade: mix(b, '#5a2d18', 0.22) }));
export const HAIR_COLORS = [
  ['Hitam', '#1D1D26'], ['Cokelat tua', '#4A2E1E'], ['Cokelat', '#7A4A2A'], ['Pirang', '#D9A441'], ['Merah', '#9E2F22'], ['Oranye', '#D9682B'],
  ['Pink', '#E37AA6'], ['Ungu', '#7A4FC0'], ['Biru', '#2F4F9E'], ['Hijau', '#2E8B6A'], ['Abu', '#9C9AA8'], ['Putih', '#ECE8F0'],
].map(([n, b]) => ({ n, base: b, hi: mix(b, '#ffffff', 0.22) }));
export const CLOTH = [
  ['Merah', '#C42127'], ['Oranye', '#E0742A'], ['Kuning', '#E8B730'], ['Hijau', '#2E8B45'], ['Teal', '#168E84'], ['Biru', '#2550C0'],
  ['Navy', '#263A5E'], ['Ungu', '#7A4FC0'], ['Pink', '#E06D9C'], ['Cokelat', '#7A5236'], ['Arang', '#2D2D35'], ['Putih', '#EEEDF2'],
].map(([n, b]) => ({ n, ...tone(b) }));
const ACC = CLOTH;

// ---------- rambut ----------
const TOP = (r) => {
  r(-4, -47, 3, 1, 'hair'); r(0, -47, 2, 1, 'hair'); r(3, -46, 2, 1, 'hair');
  r(-7, -46, 13, 1, 'hair'); r(-8, -45, 16, 2, 'hair'); r(-8, -43, 16, 2, 'hair');
  r(-8, -41, 11, 1, 'hair'); r(-8, -40, 8, 1, 'hair'); r(-8, -39, 5, 1, 'hair'); r(-8, -38, 2, 3, 'hair'); r(6, -41, 2, 5, 'hair');
  r(-5, -45, 6, 1, 'hairH'); r(-6, -44, 2, 1, 'hairH'); r(2, -44, 3, 1, 'hairH');
};
const CAP = (r) => { r(-6, -47, 12, 1, 'hair'); r(-8, -46, 16, 3, 'hair'); r(-8, -43, 2, 4, 'hair'); r(6, -43, 2, 4, 'hair'); r(-4, -45, 6, 1, 'hairH'); };
export const HAIR_STYLES = {
  messy: { label: 'Berantakan', f: TOP },
  short: { label: 'Pendek', f: (r) => { CAP(r); r(2, -44, 3, 1, 'hairH'); r(-7, -42, 5, 1, 'hair'); } },
  buzz: { label: 'Cepak', f: (r) => { r(-6, -45, 12, 1, 'hair'); r(-7, -44, 14, 2, 'hair'); r(-8, -42, 1, 4, 'hair'); r(7, -42, 1, 4, 'hair'); r(-3, -44, 4, 1, 'hairH'); } },
  spiky: { label: 'Jabrik', f: (r) => { CAP(r); r(-7, -49, 2, 3, 'hair'); r(-4, -51, 2, 5, 'hair'); r(0, -50, 2, 4, 'hair'); r(4, -49, 2, 3, 'hair'); r(-3, -50, 1, 2, 'hairH'); r(-7, -42, 4, 1, 'hair'); } },
  side: { label: 'Belah samping', f: (r) => { r(-6, -47, 12, 1, 'hair'); r(-8, -46, 16, 3, 'hair'); r(-8, -43, 9, 2, 'hair'); r(-8, -41, 5, 1, 'hair'); r(-8, -40, 2, 3, 'hair'); r(6, -43, 2, 5, 'hair'); r(1, -46, 1, 2, 'hairH'); r(-6, -45, 5, 1, 'hairH'); } },
  curly: { label: 'Keriting', f: (r) => { r(-8, -47, 16, 5, 'hair'); r(-6, -48, 3, 1, 'hair'); r(-1, -48, 3, 1, 'hair'); r(4, -48, 3, 1, 'hair'); r(-9, -46, 1, 4, 'hair'); r(8, -46, 1, 4, 'hair'); r(-9, -42, 2, 6, 'hair'); r(7, -42, 2, 6, 'hair'); r(-7, -42, 3, 1, 'hair'); r(3, -42, 3, 1, 'hair'); [-6, -2, 2, 5].forEach((x) => r(x, -46, 1, 1, 'hairH')); [-4, 0, 4].forEach((x) => r(x, -44, 1, 1, 'hairH')); } },
  afro: { label: 'Afro', f: (r) => { r(-9, -52, 18, 1, 'hair'); r(-11, -51, 22, 10, 'hair'); r(-12, -49, 1, 7, 'hair'); r(11, -49, 1, 7, 'hair'); r(-11, -41, 3, 7, 'hair'); r(8, -41, 3, 7, 'hair'); r(-6, -42, 12, 1, 'hair'); [-8, -3, 2, 7].forEach((x) => r(x, -49, 2, 1, 'hairH')); [-6, 0, 5].forEach((x) => r(x, -46, 1, 1, 'hairH')); } },
  mohawk: { label: 'Mohawk', f: (r) => { r(-6, -44, 12, 2, 'skinS'); r(-2, -52, 4, 10, 'hair'); r(-1, -53, 2, 1, 'hair'); r(-1, -51, 1, 6, 'hairH'); } },
  bald: { label: 'Botak', f: (r) => { r(-5, -45, 10, 1, 'skin'); r(-6, -44, 12, 2, 'skin'); r(-3, -44, 3, 1, 'white'); r(-8, -40, 1, 3, 'skinS'); r(7, -40, 1, 3, 'skinS'); } },
  long: { label: 'Panjang', f: (r) => { TOP(r); r(-9, -42, 2, 15, 'hair'); r(7, -42, 2, 15, 'hair'); r(-10, -36, 1, 8, 'hair'); r(9, -36, 1, 8, 'hair'); } },
  wavy: { label: 'Panjang ikal', f: (r) => { TOP(r); r(-9, -42, 2, 6, 'hair'); r(-10, -36, 2, 5, 'hair'); r(-9, -31, 2, 5, 'hair'); r(7, -42, 2, 6, 'hair'); r(8, -36, 2, 5, 'hair'); r(7, -31, 2, 5, 'hair'); r(-10, -34, 1, 1, 'hairH'); r(9, -34, 1, 1, 'hairH'); } },
  bob: { label: 'Bob', f: (r) => { r(-6, -47, 12, 1, 'hair'); r(-8, -46, 16, 3, 'hair'); r(-9, -43, 3, 12, 'hair'); r(6, -43, 3, 12, 'hair'); r(-7, -43, 14, 2, 'hair'); r(-7, -41, 3, 1, 'hair'); r(3, -41, 3, 1, 'hair'); r(-5, -45, 6, 1, 'hairH'); r(-8, -40, 1, 6, 'hairH'); } },
  ponytail: { label: 'Kuncir', f: (r) => { CAP(r); r(-7, -42, 5, 1, 'hair'); r(8, -45, 3, 3, 'hair'); r(9, -42, 3, 9, 'hair'); r(10, -33, 2, 3, 'hair'); r(8, -45, 1, 2, 'acc'); r(10, -40, 1, 5, 'hairH'); } },
  twin: { label: 'Kuncir dua', f: (r) => { CAP(r); r(-7, -42, 5, 1, 'hair'); r(-11, -44, 3, 2, 'acc'); r(8, -44, 3, 2, 'acc'); r(-12, -42, 3, 11, 'hair'); r(9, -42, 3, 11, 'hair'); r(-11, -31, 2, 2, 'hair'); r(9, -31, 2, 2, 'hair'); r(-11, -40, 1, 6, 'hairH'); r(10, -40, 1, 6, 'hairH'); } },
  bun: { label: 'Sanggul', f: (r) => { TOP(r); r(-3, -51, 6, 4, 'hair'); r(-2, -52, 4, 1, 'hair'); r(-1, -50, 2, 1, 'hairH'); } },
  hijab: { label: 'Hijab', f: (r) => { r(-7, -48, 14, 1, 'hair'); r(-9, -47, 18, 4, 'hair'); r(-10, -43, 3, 13, 'hair'); r(7, -43, 3, 13, 'hair'); r(-7, -43, 14, 1, 'hair'); r(-8, -31, 16, 2, 'hair'); r(-10, -30, 20, 4, 'hair'); r(-9, -26, 18, 2, 'hair'); r(-5, -46, 8, 1, 'hairH'); r(-9, -42, 1, 10, 'hairH'); r(-6, -30, 12, 1, 'hairH'); } },
};
// ---------- wajah ----------
export const EYES = {
  n: { label: 'Biasa', f: (r) => { r(-5, -36, 2, 2, 'ink'); r(2, -36, 2, 2, 'ink'); r(-5, -36, 1, 1, 'white'); r(2, -36, 1, 1, 'white'); } },
  happy: { label: 'Senang', f: (r) => { r(-5, -35, 1, 1, 'ink'); r(-4, -36, 1, 1, 'ink'); r(-3, -35, 1, 1, 'ink'); r(2, -35, 1, 1, 'ink'); r(3, -36, 1, 1, 'ink'); r(4, -35, 1, 1, 'ink'); } },
  wide: { label: 'Kaget', f: (r) => { r(-5, -37, 3, 3, 'white'); r(2, -37, 3, 3, 'white'); r(-4, -36, 1, 2, 'ink'); r(3, -36, 1, 2, 'ink'); } },
  sleepy: { label: 'Ngantuk', f: (r) => { r(-5, -35, 3, 1, 'ink'); r(2, -35, 3, 1, 'ink'); r(-5, -36, 3, 1, 'skinS'); r(2, -36, 3, 1, 'skinS'); } },
  wink: { label: 'Kedip', f: (r) => { r(-5, -36, 2, 2, 'ink'); r(-5, -36, 1, 1, 'white'); r(2, -35, 3, 1, 'ink'); r(4, -36, 1, 1, 'ink'); } },
  closed: { label: 'Merem', f: (r) => { r(-5, -35, 3, 1, 'ink'); r(2, -35, 3, 1, 'ink'); } },
  big: { label: 'Bulat besar', f: (r) => { r(-6, -37, 3, 3, 'ink'); r(2, -37, 3, 3, 'ink'); r(-6, -37, 1, 1, 'white'); r(2, -37, 1, 1, 'white'); r(-4, -35, 1, 1, 'white'); r(4, -35, 1, 1, 'white'); } },
  dot: { label: 'Titik', f: (r) => { r(-4, -36, 1, 2, 'ink'); r(3, -36, 1, 2, 'ink'); } },
};
export const BROWS = {
  n: { label: 'Biasa', f: (r) => { r(-5, -38, 3, 1, 'hair'); r(2, -38, 3, 1, 'hair'); } },
  thick: { label: 'Tebal', f: (r) => { r(-6, -39, 4, 2, 'hair'); r(2, -39, 4, 2, 'hair'); } },
  thin: { label: 'Tipis', f: (r) => { r(-5, -38, 2, 1, 'hair'); r(3, -38, 2, 1, 'hair'); } },
  angry: { label: 'Marah', f: (r) => { r(-6, -39, 2, 1, 'hair'); r(-4, -38, 2, 1, 'hair'); r(4, -39, 2, 1, 'hair'); r(2, -38, 2, 1, 'hair'); } },
  worried: { label: 'Cemas', f: (r) => { r(-6, -38, 2, 1, 'hair'); r(-4, -39, 2, 1, 'hair'); r(4, -38, 2, 1, 'hair'); r(2, -39, 2, 1, 'hair'); } },
  none: { label: 'Nggak ada', f: () => {} },
};
export const MOUTHS = {
  smile: { label: 'Senyum', f: (r) => { r(-2, -32, 4, 1, 'mouth'); r(-3, -33, 1, 1, 'mouth'); r(2, -33, 1, 1, 'mouth'); } },
  flat: { label: 'Datar', f: (r) => r(-2, -32, 4, 1, 'mouth') },
  o: { label: 'Oh', f: (r) => r(-1, -33, 2, 2, 'mouth') },
  grin: { label: 'Nyengir', f: (r) => { r(-3, -33, 6, 1, 'mouth'); r(-2, -32, 4, 1, 'white'); } },
  sad: { label: 'Sedih', f: (r) => { r(-2, -33, 4, 1, 'mouth'); r(-3, -32, 1, 1, 'mouth'); r(2, -32, 1, 1, 'mouth'); } },
  tongue: { label: 'Melet', f: (r) => { r(-2, -33, 4, 1, 'mouth'); r(0, -32, 2, 1, 'tongue'); } },
  smirk: { label: 'Senyum miring', f: (r) => { r(-2, -32, 3, 1, 'mouth'); r(1, -33, 1, 1, 'mouth'); } },
  laugh: { label: 'Ketawa', f: (r) => { r(-3, -33, 6, 1, 'mouth'); r(-2, -32, 4, 1, 'mouthIn'); r(-1, -31, 2, 1, 'tongue'); } },
};
export const FACIAL = {
  none: { label: 'Nggak ada', f: () => {} },
  stubble: { label: 'Tipis', f: (r) => { [-5, -3, -1, 1, 3].forEach((x) => r(x, -31, 1, 1, 'stub')); r(-6, -33, 1, 1, 'stub'); r(5, -33, 1, 1, 'stub'); r(-4, -30, 1, 1, 'stub'); r(2, -30, 1, 1, 'stub'); } },
  mustache: { label: 'Kumis', f: (r) => { r(-4, -34, 3, 1, 'hair'); r(1, -34, 3, 1, 'hair'); r(-1, -34, 2, 1, 'hair'); } },
  goatee: { label: 'Jenggot dagu', f: (r) => { r(-2, -31, 4, 1, 'hair'); r(-1, -30, 2, 1, 'hair'); } },
  beard: { label: 'Brewok', f: (r) => { r(-7, -36, 1, 4, 'hair'); r(6, -36, 1, 4, 'hair'); r(-6, -33, 1, 2, 'hair'); r(5, -33, 1, 2, 'hair'); r(-6, -32, 12, 1, 'hair'); r(-5, -31, 10, 1, 'hair'); r(-4, -30, 8, 1, 'hair'); r(-3, -34, 6, 1, 'hair'); } },
  sideburn: { label: 'Cambang', f: (r) => { r(-7, -40, 1, 5, 'hair'); r(6, -40, 1, 5, 'hair'); } },
};
// ---------- baju ----------
const torso = (r) => { r(-6, -28, 12, 11, 'top'); r(3, -27, 3, 10, 'topS'); r(-6, -18, 12, 1, 'topS'); r(-5, -27, 2, 6, 'topL'); };
const sleeves = (r, kind) => {
  for (const x of [-9, 6]) {
    if (kind === 'none') { r(x, -28, 3, 11, 'skin'); r(x, -17, 3, 2, 'skin'); r(x === -9 ? -7 : 6, -27, 1, 10, 'skinS'); continue; }
    if (kind === 'long') { r(x, -28, 3, 10, 'top'); r(x, -19, 3, 1, 'topS'); r(x === -9 ? -7 : 6, -27, 1, 8, 'topS'); r(x, -18, 3, 3, 'skin'); continue; }
    if (kind === 'puff') { r(x === -9 ? -10 : 6, -28, 4, 4, 'top'); r(x === -9 ? -10 : 6, -25, 4, 1, 'topS'); }
    else { r(x, -28, 3, 5, 'top'); r(x, -24, 3, 1, 'topS'); }
    r(x, -23, 3, 6, 'skin'); r(x, -17, 3, 2, 'skin'); r(x === -9 ? -7 : 6, -23, 1, 6, 'skinS');
  }
};
const skirtShape = (r, k, y0 = -17, y1 = -9) => { for (let y = y0; y <= y1; y++) { const w = Math.floor((y - y0) / 3); r(-6 - w, y, 12 + w * 2, 1, k); } r(-6 - Math.floor((y1 - y0) / 3), y1, 12 + Math.floor((y1 - y0) / 3) * 2, 1, k + 'S'); };
export const TOPS = {
  tee: { label: 'Kaos', f: (r) => { torso(r); sleeves(r, 'short'); r(-2, -28, 4, 1, 'topS'); } },
  stripe: { label: 'Kaos belang', f: (r) => { torso(r); sleeves(r, 'short'); [-25, -22, -19].forEach((y) => r(-6, y, 12, 1, 'white')); r(-9, -26, 3, 1, 'white'); r(6, -26, 3, 1, 'white'); r(-2, -28, 4, 1, 'topS'); } },
  hoodie: { label: 'Hoodie', f: (r) => { r(-6, -30, 12, 2, 'topS'); torso(r); sleeves(r, 'long'); r(-2, -27, 1, 4, 'white'); r(1, -27, 1, 4, 'white'); r(-4, -22, 8, 3, 'topS'); r(-6, -19, 12, 2, 'topS'); } },
  jacket: { label: 'Jaket', f: (r) => { torso(r); sleeves(r, 'long'); r(-2, -28, 4, 10, 'white'); r(-3, -28, 1, 10, 'topS'); r(2, -28, 1, 10, 'topS'); r(-5, -21, 2, 1, 'topS'); r(3, -21, 2, 1, 'topS'); } },
  shirt: { label: 'Kemeja', f: (r) => { torso(r); sleeves(r, 'long'); r(0, -28, 1, 10, 'topS'); r(-3, -28, 2, 2, 'topL'); r(1, -28, 2, 2, 'topL'); [-25, -22, -19].forEach((y) => r(0, y, 1, 1, 'white')); } },
  batik: { label: 'Batik', f: (r) => { torso(r); sleeves(r, 'short'); r(0, -28, 1, 10, 'topS'); r(-3, -28, 2, 2, 'topL'); r(1, -28, 2, 2, 'topL'); for (let y = -26; y < -18; y += 3) for (let x = -5; x < 6; x += 3) { if (x !== 0) r(x, y, 1, 1, 'acc2'); r(x + 1, y + 1, 1, 1, 'topL'); } } },
  tank: { label: 'Kaos singlet', f: (r) => { r(-5, -28, 10, 11, 'top'); r(-6, -26, 12, 9, 'top'); r(3, -26, 2, 8, 'topS'); r(-6, -18, 12, 1, 'topS'); r(-2, -28, 4, 2, 'skin'); sleeves(r, 'none'); } },
  sweater: { label: 'Sweter', f: (r) => { torso(r); sleeves(r, 'long'); r(-6, -24, 12, 1, 'topL'); r(-6, -23, 12, 1, 'topS'); r(-6, -19, 12, 2, 'topS'); r(-3, -28, 6, 1, 'topS'); } },
  jersey: { label: 'Jersey', f: (r) => { torso(r); sleeves(r, 'short'); r(-9, -25, 3, 1, 'white'); r(6, -25, 3, 1, 'white'); r(-2, -28, 4, 1, 'white'); r(-2, -25, 4, 1, 'white'); r(1, -24, 1, 4, 'white'); } },
  blouse: { label: 'Blus', f: (r) => { torso(r); sleeves(r, 'puff'); r(-3, -28, 6, 2, 'white'); r(-2, -26, 4, 1, 'white'); r(-6, -20, 12, 1, 'topS'); } },
  dress: { label: 'Dress', f: (r) => { r(-5, -28, 10, 9, 'top'); r(-6, -26, 12, 7, 'top'); r(3, -26, 2, 7, 'topS'); r(-6, -20, 12, 1, 'topS'); skirtShape(r, 'top', -19, -9); r(-2, -28, 4, 1, 'skin'); sleeves(r, 'short'); } },
  suit: { label: 'Jas', f: (r) => { torso(r); sleeves(r, 'long'); r(-2, -28, 4, 9, 'white'); r(-1, -27, 2, 6, 'acc'); r(-3, -28, 1, 7, 'topS'); r(2, -28, 1, 7, 'topS'); r(0, -20, 1, 1, 'topS'); r(0, -22, 1, 1, 'topS'); } },
};
export const BOTTOMS = {
  pants: { label: 'Celana panjang', legs: 'cloth' },
  jeans: { label: 'Jeans', legs: 'cloth', jeans: true },
  cargo: { label: 'Kargo', legs: 'cloth', pocket: true },
  shorts: { label: 'Celana pendek', legs: 'short' },
  skirt: { label: 'Rok', legs: 'skin', skirt: true },
  long: { label: 'Rok panjang', legs: 'skin', skirt: true, longSkirt: true },
};
export const SHOES = {
  hightop: { label: 'High-top' }, sneaker: { label: 'Sneakers' }, boots: { label: 'Boots' }, slip: { label: 'Slip-on' }, sandal: { label: 'Sandal' },
};
// ---------- aksesoris ----------
export const HEADWEAR = {
  none: { label: 'Nggak ada', f: () => {} },
  cap: { label: 'Topi', f: (r) => { r(-7, -50, 14, 1, 'acc'); r(-8, -49, 16, 5, 'acc'); r(-10, -44, 20, 2, 'accS'); r(-1, -51, 2, 1, 'accS'); r(-2, -47, 4, 2, 'white'); r(-6, -48, 3, 1, 'accL'); } },
  beanie: { label: 'Kupluk', f: (r) => { r(-7, -50, 14, 1, 'acc'); r(-8, -49, 16, 5, 'acc'); r(-9, -44, 18, 2, 'accS'); r(-2, -52, 4, 2, 'white'); [-6, -3, 0, 3, 6].forEach((x) => r(x, -44, 1, 2, 'acc')); } },
  band: { label: 'Bandana', f: (r) => { r(-8, -44, 16, 2, 'acc'); r(8, -44, 2, 1, 'acc'); r(9, -43, 2, 2, 'acc'); r(-6, -44, 2, 1, 'accL'); } },
  crown: { label: 'Mahkota', f: (r) => { r(-6, -49, 12, 3, 'gold'); r(-6, -51, 2, 2, 'gold'); r(-1, -52, 2, 3, 'gold'); r(4, -51, 2, 2, 'gold'); r(-1, -48, 2, 1, 'acc'); r(-5, -48, 1, 1, 'white'); r(4, -48, 1, 1, 'white'); } },
  cat: { label: 'Kuping kucing', f: (r) => { r(-8, -49, 4, 3, 'acc'); r(-7, -51, 2, 2, 'acc'); r(-7, -49, 2, 2, 'pink'); r(4, -49, 4, 3, 'acc'); r(5, -51, 2, 2, 'acc'); r(5, -49, 2, 2, 'pink'); } },
  bow: { label: 'Pita', f: (r) => { r(3, -50, 4, 4, 'acc'); r(7, -49, 2, 2, 'accS'); r(9, -50, 4, 4, 'acc'); r(4, -49, 1, 1, 'accL'); r(10, -49, 1, 1, 'accL'); } },
  phones: { label: 'Headphone', f: (r) => { r(-8, -49, 16, 1, 'ink'); r(-10, -48, 2, 1, 'ink'); r(8, -48, 2, 1, 'ink'); r(-11, -47, 1, 8, 'ink'); r(10, -47, 1, 8, 'ink'); r(-12, -40, 4, 6, 'acc'); r(8, -40, 4, 6, 'acc'); r(-11, -39, 1, 3, 'accL'); r(10, -39, 1, 3, 'accL'); } },
  flower: { label: 'Bunga', f: (r) => { r(4, -47, 3, 3, 'acc'); r(3, -46, 5, 1, 'acc'); r(5, -48, 1, 5, 'acc'); r(5, -46, 1, 1, 'gold'); } },
  halo: { label: 'Halo', f: (r) => { r(-5, -54, 10, 1, 'gold'); r(-6, -53, 1, 1, 'gold'); r(5, -53, 1, 1, 'gold'); r(-5, -52, 10, 1, 'gold'); } },
};
export const GLASSES = {
  none: { label: 'Nggak ada', f: () => {} },
  round: { label: 'Bulat', f: (r) => { for (const x of [-6, 1]) { r(x + 1, -38, 3, 1, 'frame'); r(x + 1, -34, 3, 1, 'frame'); r(x, -37, 1, 3, 'frame'); r(x + 4, -37, 1, 3, 'frame'); } r(-2, -36, 3, 1, 'frame'); r(-7, -36, 1, 1, 'frame'); r(6, -36, 1, 1, 'frame'); } },
  square: { label: 'Kotak', f: (r) => { for (const x of [-6, 1]) { r(x, -38, 5, 1, 'frame'); r(x, -34, 5, 1, 'frame'); r(x, -37, 1, 3, 'frame'); r(x + 4, -37, 1, 3, 'frame'); } r(-2, -36, 3, 1, 'frame'); r(-7, -37, 1, 1, 'frame'); r(6, -37, 1, 1, 'frame'); } },
  sun: { label: 'Kacamata hitam', f: (r) => { r(-6, -37, 5, 3, 'ink'); r(1, -37, 5, 3, 'ink'); r(-7, -37, 14, 1, 'ink'); r(-5, -36, 1, 1, 'white'); r(2, -36, 1, 1, 'white'); } },
  heart: { label: 'Love', f: (r) => { for (const x of [-6, 1]) { r(x, -37, 2, 1, 'acc'); r(x + 3, -37, 2, 1, 'acc'); r(x, -36, 5, 1, 'acc'); r(x + 1, -35, 3, 1, 'acc'); r(x + 2, -34, 1, 1, 'acc'); } r(-1, -36, 2, 1, 'acc'); } },
  patch: { label: 'Penutup mata', f: (r) => { r(-6, -37, 4, 4, 'ink'); r(-8, -39, 2, 1, 'ink'); r(-2, -38, 9, 1, 'ink'); } },
  visor: { label: 'Visor', f: (r) => { r(-7, -38, 14, 4, 'acc'); r(-6, -37, 12, 1, 'accL'); r(-8, -37, 1, 2, 'ink'); r(7, -37, 1, 2, 'ink'); } },
};
export const NECKWEAR = {
  none: { label: 'Nggak ada', f: () => {} },
  scarf: { label: 'Syal', f: (r) => { r(-5, -30, 10, 3, 'acc'); r(1, -27, 3, 6, 'acc'); r(1, -21, 3, 1, 'accS'); r(-4, -29, 8, 1, 'accL'); } },
  tie: { label: 'Dasi', f: (r) => { r(-1, -28, 2, 1, 'accS'); r(-1, -27, 2, 6, 'acc'); r(-2, -21, 4, 1, 'acc'); r(-1, -20, 2, 1, 'acc'); } },
  bowtie: { label: 'Dasi kupu', f: (r) => { r(-3, -29, 2, 2, 'acc'); r(1, -29, 2, 2, 'acc'); r(-1, -29, 2, 1, 'accS'); } },
  necklace: { label: 'Kalung', f: (r) => { r(-3, -28, 1, 1, 'gold'); r(2, -28, 1, 1, 'gold'); r(-2, -27, 4, 1, 'gold'); r(0, -26, 1, 1, 'acc'); } },
  bag: { label: 'Tas selempang', f: (r) => { for (let i = 0; i < 11; i++) r(-5 + i, -28 + i, 1, 1, 'accS'); r(3, -20, 5, 4, 'acc'); r(3, -20, 5, 1, 'accS'); } },
};
export const HANDWEAR = {
  watch: { label: 'Jam tangan', f: (r) => { r(6, -19, 3, 1, 'red'); r(8, -19, 1, 1, 'redD'); } },
  none: { label: 'Nggak ada', f: () => {} },
  bracelet: { label: 'Gelang', f: (r) => { r(-9, -19, 3, 1, 'gold'); r(6, -19, 3, 1, 'acc'); } },
  both: { label: 'Jam + gelang', f: (r) => { r(6, -19, 3, 1, 'red'); r(-9, -19, 3, 1, 'gold'); } },
};

// ---------- pilihan buat UI: kategori → grup ----------
const L = (o) => Object.entries(o).map(([k, v]) => [k, v.label]);
const C = (arr) => arr.map((t, i) => [i, t.n, t.base]);
export const CATS = [
  { k: 'body', label: 'Badan', groups: [{ key: 'gender', label: 'Gender', items: [['m', 'Cowok'], ['f', 'Cewek']] }, { key: 'skin', label: 'Warna kulit', colors: C(SKIN_TONES) }] },
  { k: 'face', label: 'Wajah', crop: 'head', groups: [{ key: 'eyes', label: 'Mata', items: L(EYES) }, { key: 'brows', label: 'Alis', items: L(BROWS) }, { key: 'mouth', label: 'Mulut', items: L(MOUTHS) }, { key: 'facial', label: 'Kumis & jenggot', items: L(FACIAL) }] },
  { k: 'hair', label: 'Rambut', crop: 'head', groups: [{ key: 'hair', label: 'Gaya rambut', items: L(HAIR_STYLES) }, { key: 'hairC', label: 'Warna rambut', colors: C(HAIR_COLORS) }] },
  { k: 'top', label: 'Atasan', crop: 'body', groups: [{ key: 'top', label: 'Model atasan', items: L(TOPS) }, { key: 'topC', label: 'Warna atasan', colors: C(CLOTH) }] },
  { k: 'bottom', label: 'Bawahan', crop: 'legs', groups: [{ key: 'bottom', label: 'Model bawahan', items: L(BOTTOMS) }, { key: 'botC', label: 'Warna bawahan', colors: C(CLOTH) }, { key: 'shoes', label: 'Model sepatu', items: L(SHOES) }, { key: 'shoeC', label: 'Warna sepatu', colors: C(CLOTH) }] },
  { k: 'acc', label: 'Aksesoris', groups: [{ key: 'head', label: 'Kepala', items: L(HEADWEAR), crop: 'head' }, { key: 'glasses', label: 'Kacamata', items: L(GLASSES), crop: 'head' }, { key: 'neck', label: 'Leher', items: L(NECKWEAR), crop: 'body' }, { key: 'hand', label: 'Tangan', items: L(HANDWEAR), crop: 'body' }, { key: 'accC', label: 'Warna aksesoris', colors: C(ACC) }] },
];
export const NUMERIC_OPTS = new Set(['skin', 'hairC', 'topC', 'botC', 'shoeC', 'accC']);
export const DEFAULT_OPTS = { gender: 'm', skin: 1, hair: 'messy', hairC: 0, eyes: 'n', brows: 'n', mouth: 'smile', facial: 'none', top: 'tee', topC: 0, bottom: 'pants', botC: 10, shoes: 'hightop', shoeC: 0, head: 'none', glasses: 'none', neck: 'none', hand: 'watch', accC: 5, outline: true };
export const GENDER_DEFAULTS = { m: { hair: 'messy', top: 'tee', bottom: 'pants', shoes: 'hightop' }, f: { hair: 'long', top: 'blouse', bottom: 'skirt', shoes: 'slip', topC: 7, botC: 6, eyes: 'big', mouth: 'smile' } };
// data lama (v1.6): shirt/pants → topC/botC
export function migrate(o) {
  const x = { ...DEFAULT_OPTS, ...o };
  if ('shirt' in o && !('topC' in o)) x.topC = [0, 5, 4, 3, 7][o.shirt] ?? 0;
  if ('pants' in o && !('botC' in o)) x.botC = [10, 6][o.pants] ?? 10;
  if (o.skin != null && !('gender' in o)) x.skin = [1, 2, 3, 5, 0][o.skin] ?? 1;
  delete x.shirt; delete x.pants;
  return x;
}
export function randomOpts(gender) {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const g = gender || pick(['m', 'f']);
  const hairs = Object.keys(HAIR_STYLES).filter((h) => g === 'f' ? h !== 'mohawk' : !['twin', 'bun', 'hijab'].includes(h));
  return {
    ...DEFAULT_OPTS, gender: g, skin: Math.floor(Math.random() * SKIN_TONES.length), hair: pick(hairs), hairC: Math.floor(Math.random() * HAIR_COLORS.length),
    eyes: pick(Object.keys(EYES)), brows: pick(['n', 'n', 'thick', 'thin']), mouth: pick(['smile', 'smile', 'grin', 'flat', 'smirk', 'laugh']),
    facial: g === 'm' ? pick(['none', 'none', 'none', 'stubble', 'mustache', 'goatee', 'beard']) : 'none',
    top: pick(Object.keys(TOPS).filter((t) => g === 'f' || t !== 'dress')), topC: Math.floor(Math.random() * CLOTH.length),
    bottom: pick(Object.keys(BOTTOMS).filter((b) => g === 'f' || !BOTTOMS[b].skirt)), botC: Math.floor(Math.random() * CLOTH.length),
    shoes: pick(Object.keys(SHOES)), shoeC: Math.floor(Math.random() * CLOTH.length),
    head: pick(['none', 'none', ...Object.keys(HEADWEAR)]), glasses: pick(['none', 'none', 'none', ...Object.keys(GLASSES)]), neck: pick(['none', 'none', ...Object.keys(NECKWEAR)]),
    hand: pick(Object.keys(HANDWEAR)), accC: Math.floor(Math.random() * ACC.length),
  };
}

function legs(r, o) {
  const b = BOTTOMS[o.bottom] || BOTTOMS.pants, isDress = o.top === 'dress';
  for (const [x, side] of [[-6, -1], [1, 1]]) {
    const cloth = !isDress && b.legs === 'cloth', short = !isDress && b.legs === 'short';
    if (cloth) { r(x, -16, 5, 12, 'bot'); r(side < 0 ? x : x + 4, -16, 1, 12, 'botL'); r(side < 0 ? x + 3 : x + 1, -14, 1, 10, 'botS'); r(x, -5, 5, 1, 'botS'); if (b.jeans) { r(side < 0 ? x + 1 : x + 2, -12, 1, 6, 'botL'); r(x, -9, 5, 1, 'botS'); } if (b.pocket) r(side < 0 ? x : x + 3, -12, 2, 3, 'botS'); }
    else if (short) { r(x, -16, 5, 6, 'bot'); r(side < 0 ? x + 3 : x + 1, -15, 1, 5, 'botS'); r(x, -10, 5, 1, 'botS'); r(x + 1, -9, 3, 5, 'skin'); r(side < 0 ? x + 3 : x + 1, -9, 1, 5, 'skinS'); }
    else { r(x + 1, -16, 3, 12, 'skin'); r(side < 0 ? x + 3 : x + 1, -16, 1, 12, 'skinS'); }
    shoe(r, o, x, side);
  }
  if (isDress) return;
  if (b.skirt) skirtShape(r, 'bot', -17, b.longSkirt ? -6 : -10);
  else { r(-6, -17, 12, 2, 'bot'); r(-1, -16, 2, 2, 'botS'); }
}
function shoe(r, o, x, side) {
  const sx = side < 0 ? x - 1 : x, s = o.shoes;
  if (s === 'sneaker') { r(sx + 1, -4, 4, 2, 'white'); r(sx, -2, 6, 1, 'shoe'); r(sx, -1, 6, 1, 'white'); r(sx, 0, 6, 1, 'grey'); r(sx + (side < 0 ? 0 : 4), -2, 2, 1, 'shoeS'); return; }
  if (s === 'boots') { r(x, -7, 5, 5, 'shoe'); r(sx, -2, 6, 2, 'shoe'); r(sx, 0, 6, 1, 'shoeS'); r(side < 0 ? x : x + 4, -7, 1, 5, 'shoeL'); r(x, -7, 5, 1, 'shoeS'); return; }
  if (s === 'slip') { r(sx + 1, -4, 4, 1, 'skin'); r(sx, -3, 6, 2, 'shoe'); r(sx, -1, 6, 1, 'white'); r(sx, 0, 6, 1, 'grey'); r(sx + 1, -3, 2, 1, 'shoeL'); return; }
  if (s === 'sandal') { r(sx + 1, -4, 4, 3, 'skin'); r(sx + 1, -3, 4, 1, 'shoe'); r(sx, -1, 6, 1, 'skin'); r(sx, 0, 6, 1, 'shoeS'); return; }
  // high-top (kayak sprite Rama)
  r(sx, -4, 5, 1, 'shoeS'); r(sx, -3, 2, 1, 'white'); r(sx + 2, -3, 3, 1, 'shoe');
  r(sx, -2, 2, 1, 'white'); r(sx + 2, -2, 4, 1, 'shoe'); r(sx, -1, 6, 1, 'white'); r(sx, 0, 6, 1, 'grey');
  if (side < 0) { r(sx - 1, -2, 1, 2, 'shoe'); r(sx - 1, -1, 1, 1, 'white'); } else { r(sx + 6, -2, 1, 2, 'shoe'); r(sx + 6, -1, 1, 1, 'white'); }
}

function layers(o) {
  const sk = SKIN_TONES[o.skin] || SKIN_TONES[1], hc = HAIR_COLORS[o.hairC] || HAIR_COLORS[0];
  const tp = CLOTH[o.topC] || CLOTH[0], bt = CLOTH[o.botC] || CLOTH[10], sh = CLOTH[o.shoeC] || CLOTH[0], ac = ACC[o.accC] || ACC[5];
  const f = o.gender === 'f';
  const c = {
    skin: sk.base, skinS: sk.shade, cheek: '#F59A8E', hair: hc.base, hairH: hc.hi, stub: mix(sk.shade, hc.base, 0.45),
    top: tp.base, topS: tp.shade, topL: tp.hi, bot: bt.base, botS: bt.shade, botL: bt.hi, shoe: sh.base, shoeS: sh.shade, shoeL: sh.hi,
    acc: ac.base, accS: ac.shade, accL: ac.hi, acc2: ac.base === tp.base ? '#FFFFFF' : ac.base,
    ink: OUTLINE, frame: OUTLINE, mouth: f ? '#B83A55' : OUTLINE, mouthIn: '#7A1F2E', tongue: '#E8707E',
    white: '#FFFFFF', red: '#E43B44', redD: '#B81D1F', grey: '#C9C3D6', gold: '#E8B730', pink: '#F7A8C4',
  };
  const out = [];
  const r = (x, y, w, h, k) => out.push([x, y, w, h, c[k] || k]);
  legs(r, o);
  (TOPS[o.top] || TOPS.tee).f(r);
  if (f) {
    // badan cewek: bahu lebih kecil (lengan 2 piksel) dan pinggang ramping
    const puff = /sleeves\(r, 'puff'\)/.test(String((TOPS[o.top] || TOPS.tee).f));
    for (let y = puff ? -24 : -28; y <= -15; y++) { r(-9, y, 1, 1, 'none'); r(8, y, 1, 1, 'none'); }
    if (o.top !== 'dress') for (let y = -22; y <= -19; y++) { r(-6, y, 1, 1, 'none'); r(5, y, 1, 1, 'none'); }
  }
  r(-2, -30, 4, 2, 'skinS'); // leher
  (NECKWEAR[o.neck] || NECKWEAR.none).f(r);
  (HANDWEAR[o.hand] || HANDWEAR.watch).f(r);
  if (o.pose === 'cheer') {
    // pose senang: dua tangan diangkat ke atas
    const tf = String((TOPS[o.top] || TOPS.tee).f), arm = /'long'/.test(tf) ? 'top' : 'skin', armS = arm === 'top' ? 'topS' : 'skinS';
    for (const x of [-9, 6]) r(x, -24, 3, 10, 'none');
    r(-10, -31, 3, 4, arm); r(-11, -35, 3, 4, arm); r(-12, -39, 3, 4, 'skin'); r(-10, -34, 1, 6, armS);
    r(7, -31, 3, 4, arm); r(8, -35, 3, 4, arm); r(9, -39, 3, 4, 'skin'); r(9, -34, 1, 6, armS);
  }
  // kepala rounded: atas sedikit sempit, dagu menyempit
  if (f) { // muka cewek: dagu lebih lancip, pipi lebih bulat
    r(-6, -42, 12, 1, 'skin'); r(-7, -41, 14, 8, 'skin'); r(-6, -33, 12, 1, 'skin'); r(-5, -32, 10, 1, 'skin'); r(-4, -31, 8, 1, 'skin'); r(-3, -30, 6, 1, 'skinS');
    r(-6, -33, 1, 1, 'skinS'); r(5, -33, 1, 1, 'skinS'); r(-5, -32, 1, 1, 'skinS'); r(4, -32, 1, 1, 'skinS'); r(-4, -31, 1, 1, 'skinS'); r(3, -31, 1, 1, 'skinS');
  } else {
    r(-6, -42, 12, 1, 'skin'); r(-7, -41, 14, 9, 'skin'); r(-6, -32, 12, 1, 'skin'); r(-5, -31, 10, 1, 'skin'); r(-4, -30, 8, 1, 'skinS');
    r(-6, -32, 1, 1, 'skinS'); r(5, -32, 1, 1, 'skinS'); r(-5, -31, 1, 1, 'skinS'); r(4, -31, 1, 1, 'skinS');
  }
  r(-8, -37, 1, 3, 'skin'); r(7, -37, 1, 3, 'skinS');
  (FACIAL[o.facial] || FACIAL.none).f(r);
  if (f && (o.brows || 'n') === 'n') { r(-6, -39, 1, 1, 'hair'); r(-5, -40, 3, 1, 'hair'); r(2, -40, 3, 1, 'hair'); r(5, -39, 1, 1, 'hair'); } // alis melengkung
  else (BROWS[o.brows] || BROWS.n).f(r);
  (EYES[o.eyes] || EYES.n).f(r);
  if (f && (o.eyes || 'n') === 'n') { r(-5, -37, 2, 1, 'ink'); r(2, -37, 2, 1, 'ink'); } // mata lebih tinggi
  if (f && ['n', 'big', 'wide', 'happy'].includes(o.eyes)) { r(-6, -37, 1, 1, 'ink'); r(5, -37, 1, 1, 'ink'); r(-7, -38, 1, 1, 'ink'); r(6, -38, 1, 1, 'ink'); } // bulu mata
  r(-1, -34, 1, 1, 'skinS');
  (MOUTHS[o.mouth] || MOUTHS.smile).f(r);
  r(-6, -34, 2, 1, 'cheek'); r(4, -34, 2, 1, 'cheek');
  if (f) { r(-6, -33, 2, 1, 'cheek'); r(4, -33, 2, 1, 'cheek'); }
  (HAIR_STYLES[o.hair] || HAIR_STYLES.messy).f(r);
  if (o.hair === 'hijab') { r(-7, -41, 1, 9, 'hair'); r(6, -41, 1, 9, 'hair'); }
  (HEADWEAR[o.head] || HEADWEAR.none).f(r);
  (GLASSES[o.glasses] || GLASSES.none).f(r);
  return out;
}

// hasil: { x0, y0, w, h, at(x, y) } dengan koordinat sudah digeser ke kiri-atas
const cache = new Map();
export function buildGrid(o = DEFAULT_OPTS) {
  const opt = migrate(o), key = JSON.stringify(opt);
  if (cache.has(key)) return cache.get(key);
  const cells = new Map();
  for (const [x, y, w, h, col] of layers(opt)) for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) { if (col === 'none') cells.delete(i + ',' + j); else cells.set(i + ',' + j, col); }
  if (opt.outline) {
    const add = [];
    for (const k of cells.keys()) {
      const [x, y] = k.split(',').map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nk = (x + dx) + ',' + (y + dy); if (!cells.has(nk)) add.push(nk); }
    }
    for (const k of add) cells.set(k, OUTLINE);
  }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const k of cells.keys()) { const [x, y] = k.split(',').map(Number); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const g = { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, at: (i, j) => cells.get((i + x0) + ',' + (j + y0)) || null };
  if (cache.size > 400) cache.clear();
  cache.set(key, g);
  return g;
}

// SVG: baris jadi run horizontal biar DOM kecil. crop: 'head' | 'body' | 'legs' buat thumbnail.
// Kotak crop ditaruh di koordinat dunia (y kaki = 0), jadi semua thumbnail sejajar.
const CROPS = { face: [-53, -25], head: [-55, -26], body: [-32, -14], legs: [-19, 2] };
export function toSVG(g, crop = null) {
  let out = '';
  for (let j = 0; j < g.h; j++) {
    let i = 0;
    while (i < g.w) {
      const c = g.at(i, j); if (!c) { i++; continue; }
      let k = i; while (k < g.w && g.at(k, j) === c) k++;
      out += `<rect x="${i + g.x0}" y="${j + g.y0}" width="${k - i}" height="1" fill="${c}"/>`; i = k;
    }
  }
  let vb = `${g.x0} ${g.y0} ${g.w} ${g.h}`;
  if (crop && CROPS[crop]) { const [a, b] = CROPS[crop], h = b - a; vb = `${-h / 2} ${a} ${h} ${h}`; }
  else { const s = Math.max(g.w, g.h); vb = `${-s / 2} ${g.y0 + g.h - s} ${s} ${s}`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" shape-rendering="crispEdges">${out}</svg>`;
}
// SVG pas badan (buat export dan maskot)
export function toSVGTight(g) {
  return toSVG(g).replace(/viewBox="[^"]*"/, `viewBox="${g.x0} ${g.y0} ${g.w} ${g.h}"`);
}

// SVG pas badan dengan ukuran piksel eksplisit (tinggi hpx). Safari kadang bikin lebar 0 kalau svg cuma punya viewBox.
export function toSVGSized(g, hpx) {
  return toSVGTight(g).replace('<svg ', `<svg width="${Math.max(8, Math.round(hpx * g.w / g.h))}" height="${hpx}" `);
}

// Kepala aja (buat maskot): dipotong di bawah dagu. Leher/bahu dibuang, dagu dibulatkan dengan outline tangga (tanpa garis lurus).
export function toSVGHead(g, px) {
  const j30 = -30 - g.y0, j29 = -29 - g.y0;
  let a = -1, z = -1;
  for (let i = 0; i < g.w; i++) if (g.at(i, j30)) { if (a < 0) a = i; z = i; }
  const line = a >= 0 ? g.at(a, j30) : null;
  const cell = (i, j) => {
    if (j === j29) return line && i >= a + 2 && i <= z - 2 ? line : null;
    if (j === j30 && line && (i === a + 1 || i === z - 1)) return line;
    return g.at(i, j);
  };
  let out = '';
  for (let j = 0; j <= j29; j++) {
    for (let i = 0; i < g.w;) {
      const c = cell(i, j);
      if (!c) { i++; continue; }
      let k = i + 1; while (k < g.w && cell(k, j) === c) k++;
      out += `<rect x="${i + g.x0}" y="${j + g.y0}" width="${k - i}" height="1" fill="${c}"/>`; i = k;
    }
  }
  const hh = j29 + 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(px * g.w / hh)}" height="${px}" viewBox="${g.x0} ${g.y0} ${g.w} ${hh}" shape-rendering="crispEdges">${out}</svg>`;
}

// PNG: tiap sel jadi kotak s×s piksel. Mengembalikan Promise<Blob>.
export function toPNG(g, s = 8) {
  return new Promise((resolve) => {
    const cv = document.createElement('canvas'); cv.width = g.w * s; cv.height = g.h * s;
    const x = cv.getContext('2d');
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const c = g.at(i, j); if (c) { x.fillStyle = c; x.fillRect(i * s, j * s, s, s); } }
    cv.toBlob(resolve, 'image/png');
  });
}
