// KURI — satu tempat buat ngatur merek & isi dasar app. Ganti nama komunitas di sini aja.
export const APP = {
  name: 'Kuri',                 // nama app (ikon, judul, petunjuk install)
  crumb: 'KURI',                // teks kecil di kiri atas tiap halaman
  community: 'Kuri',            // nama komunitas (muncul di layar masuk: "email yang kamu daftarkan ke Tim …")
  tagline: ['Belajar bikin apa aja', 'pakai AI, bareng komunitas.'],
  version: '0.1.0',
  storeKey: 'kuri.v1',
  skipMigrations: true,            // migrasi tab lama milik Kura nggak dipakai
  contact: 'https://www.linkedin.com/in/rama9dhan', // tombol "Hubungi admin" kalau email belum terdaftar
  // Default pengaturan (sisanya ikut Kura: tema gelap Sakuga, bahasa Indonesia, dll.)
  settings: { mascot: '', avatarView: 'head' },
  maxTabs: 7,                      // Kura aslinya maks 6 tab; Kuri butuh 7 (Profil tetap di bar)
  tabsVer: 1,                      // naikkan kalau daftar tab di bawah berubah, biar HP yang udah pernah buka ikut ke-update
  tabs: () => [
    { id: 'today', label: 'Beranda', icon: 'home', kind: 'today' },
    { id: 'kelas', label: 'Kelas', icon: 'play', kind: 'module', module: 'kelas' },
    { id: 'pustaka', label: 'Pustaka', icon: 'book', kind: 'module', module: 'pustaka' },
    { id: 'lab', label: 'Lab AI', icon: 'spark', kind: 'module', module: 'lab' },
    { id: 'karya', label: 'Karya', icon: 'star', kind: 'module', module: 'karya' },
    { id: 'chat', label: 'Chat', icon: 'chat', kind: 'module', module: 'chat' },
    { id: 'profil', label: 'Profil', icon: 'user', kind: 'module', module: 'profil' },
  ],
};

// Jalur skill: tiap kelas, prompt, file, tantangan, dan karya bisa ditandai salah satu jalur ini.
// Mau nambah jalur (mis. "Musik", "Desain")? Tambah satu baris. id jangan diganti kalau udah ada isinya.
export const TRACKS = [
  { id: 'video', name: 'Video & Animasi', color: '#ff8fbf', glyph: 'ド', desc: 'Video pendek, animasi, voice over, dan musik pakai AI' },
  { id: 'app', name: 'Aplikasi', color: '#a8d8ff', glyph: 'ア', desc: 'Aplikasi HP & PWA tanpa harus jago ngoding' },
  { id: 'web', name: 'Website', color: '#cee26c', glyph: 'ウ', desc: 'Landing page, portofolio, toko online' },
  { id: 'game', name: 'Game', color: '#ffd0a6', glyph: 'ゲ', desc: 'Game web & prototipe main-mainan' },
  { id: 'dasar', name: 'Dasar AI', color: '#b8b3ff', glyph: '★', desc: 'Prompting, workflow, dan cara milih tools' },
];
export const track = (id) => TRACKS.find((t) => t.id === id) || null;

// Lab AI
export const TOOL_CATS = ['Teks & Kode', 'Gambar', 'Video', 'Suara & Musik', '3D', 'Builder'];
export const PRICES = ['Gratis', 'Freemium', 'Berbayar'];
export const FILE_CATS = ['Template', 'Starter kit', 'Aset', 'Script'];
// Jenis isi di "Pustaka"
export const KINDS = [['baca', 'Bacaan'], ['tonton', 'Tontonan']];
