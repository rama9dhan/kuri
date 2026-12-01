// Isi contoh buat mode demo (sebelum server dipasang). Semua video & PDF di sini file contoh publik,
// dan info tools/harga cuma contoh: cek situs resminya buat info terbaru.
const V = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/';
const PDF = 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';
const day = 864e5;
const nextDow = (dow, h) => { const d = new Date(); d.setHours(h, 0, 0, 0); d.setDate(d.getDate() + ((dow - d.getDay() + 7) % 7 || 7)); return d.getTime(); };
const endIn = (n) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(23, 59, 0, 0); return d.getTime(); };

export function demoContent() {
  const now = Date.now();
  return {
    v: 1,
    courses: [
      { id: 'c-prompt', track: 'dasar', title: 'Prompting 101', desc: 'Cara ngobrol sama AI biar hasilnya nggak asal. Dasar yang kepake di semua jalur: video, aplikasi, website, game.', level: 'Pemula', color: '#b8b3ff', glyph: '★', published: true, at: now - 20 * day,
        modules: [
          { id: 'm1', title: 'Cara AI "mikir"', lessons: [
            { id: 'l-p1', title: 'AI itu tebak-kata yang jago banget', type: 'video', url: V + 'BigBuckBunny.mp4', dur: '8 mnt', free: true, body: 'AI nggak "tahu" maksud kamu. Dia nebak lanjutan paling masuk akal dari yang kamu tulis. Makin jelas konteksnya, makin bagus tebakannya.' },
            { id: 'l-p2', title: '4 bagian prompt yang bagus', type: 'text', dur: '6 mnt', body: 'Pakai rumus PKTF:\n\n1. Peran: "Kamu animator senior…"\n2. Konteks: buat siapa, tujuannya apa, batasannya apa\n3. Tugas: satu kalimat jelas, kata kerja di depan\n4. Format: mau hasil berupa daftar, tabel, kode, atau naskah\n\nLatihan: ambil satu prompt lama kamu, tulis ulang pakai PKTF, bandingin hasilnya.' },
          ] },
          { id: 'm2', title: 'Iterasi', lessons: [
            { id: 'l-p3', title: 'Jangan puas di jawaban pertama', type: 'video', url: V + 'ElephantsDream.mp4', dur: '10 mnt', body: 'Minta 3 versi, pilih satu, lalu minta revisi spesifik: "bikin lebih singkat", "ganti nada jadi lucu", "tambahin contoh".' },
            { id: 'l-p4', title: 'Cheat sheet prompting', type: 'pdf', url: PDF, dur: '4 hlm', body: 'Simpan di HP, buka tiap kali mau nulis prompt.' },
          ] },
        ] },
      { id: 'c-video', track: 'video', title: 'Video Pendek 60 Detik Pakai AI', desc: 'Dari ide ke video vertikal siap upload: naskah, gambar, animasi, suara, dan edit. Semua langkah pakai tools AI.', level: 'Pemula', color: '#ff8fbf', glyph: 'ド', published: true, at: now - 6 * day,
        modules: [
          { id: 'm1', title: 'Pra-produksi', lessons: [
            { id: 'l-v1', title: 'Naskah 60 detik: hook, isi, penutup', type: 'video', url: V + 'Sintel.mp4', dur: '12 mnt', free: true, body: '3 detik pertama nentuin orang lanjut nonton atau nggak. Mulai dari pertanyaan atau fakta yang bikin penasaran.' },
            { id: 'l-v2', title: 'Storyboard pakai AI gambar', type: 'text', dur: '8 mnt', body: 'Pecah naskah jadi 6–10 shot. Tiap shot satu prompt gambar.\n\nKunci konsistensi: tulis deskripsi karakter yang sama persis di tiap prompt, plus gaya visual yang sama.' },
          ] },
          { id: 'm2', title: 'Produksi', lessons: [
            { id: 'l-v3', title: 'Gambar jadi video (image-to-video)', type: 'video', url: V + 'TearsOfSteel.mp4', dur: '14 mnt' },
            { id: 'l-v4', title: 'Voice over & musik', type: 'video', url: V + 'ForBiggerBlazes.mp4', dur: '9 mnt', body: 'Suara AI terdengar lebih natural kalau naskahnya ditulis kayak orang ngomong: kalimat pendek, ada jeda.' },
            { id: 'l-v5', title: 'Tugas: video 60 detik pertamamu', type: 'text', dur: '2 jam', body: 'Bikin satu video 60 detik tentang hal yang kamu suka. Kirim ke tab Karya, pilih jalur Video & Animasi.' },
          ] },
        ] },
      { id: 'c-app', track: 'app', title: 'Aplikasi Pertama Tanpa Ngoding', desc: 'Ubah ide jadi aplikasi yang bisa dipasang di HP (PWA). Kamu nulis spesifikasinya, AI yang nulis kodenya.', level: 'Pemula', color: '#a8d8ff', glyph: 'ア', published: true, at: now - 3 * day,
        modules: [
          { id: 'm1', title: 'Dari ide ke spesifikasi', lessons: [
            { id: 'l-a1', title: 'Masalah kecil = aplikasi bagus', type: 'video', url: V + 'ForBiggerJoyrides.mp4', dur: '7 mnt', free: true },
            { id: 'l-a2', title: 'Nulis spesifikasi 1 halaman', type: 'text', dur: '10 mnt', body: 'Isi: siapa penggunanya, 3 fitur utama, tampilan per layar, data apa yang disimpan.\n\nSpesifikasi ini yang nanti kamu tempel ke AI. Makin jelas, makin sedikit revisi.' },
          ] },
          { id: 'm2', title: 'Build & rilis', lessons: [
            { id: 'l-a3', title: 'Build pertama bareng AI', type: 'video', url: V + 'Sintel.mp4', dur: '15 mnt' },
            { id: 'l-a4', title: 'Online-in gratis di Vercel', type: 'link', url: 'https://vercel.com/docs/getting-started-with-vercel', dur: '10 mnt', body: 'Ikutin panduan resminya, lalu share link aplikasimu ke Karya.' },
          ] },
        ] },
      { id: 'c-web', track: 'web', title: 'Landing Page dalam Sejam', desc: 'Website satu halaman buat portofolio, jualan, atau acara. Desain, teks, dan kode dibantu AI.', level: 'Pemula', color: '#cee26c', glyph: 'ウ', published: true, at: now - 2 * day,
        modules: [
          { id: 'm1', title: 'Rancang', lessons: [
            { id: 'l-w1', title: 'Struktur landing page yang jualan', type: 'video', url: V + 'ElephantsDream.mp4', dur: '9 mnt', free: true },
            { id: 'l-w2', title: 'Nulis copy pakai AI', type: 'text', dur: '6 mnt', body: 'Urutan aman: judul (manfaat utama) → bukti → fitur → harga/aksi → FAQ.' },
          ] },
          { id: 'm2', title: 'Bangun', lessons: [{ id: 'l-w3', title: 'Generate, revisi, rilis', type: 'video', url: V + 'BigBuckBunny.mp4', dur: '18 mnt' }] },
        ] },
      { id: 'c-game', track: 'game', title: 'Game Web Pertama Pakai AI', desc: 'Bikin game kecil yang jalan di browser: dari ide mekanik, aset, sampai bisa dimainin temen.', level: 'Menengah', color: '#ffd0a6', glyph: 'ゲ', published: true, at: now - 1 * day,
        modules: [
          { id: 'm1', title: 'Desain game', lessons: [
            { id: 'l-g1', title: 'Satu mekanik inti dulu', type: 'video', url: V + 'TearsOfSteel.mp4', dur: '11 mnt', free: true, body: 'Game kecil yang seru > game besar yang nggak pernah jadi. Tentuin satu aksi yang diulang-ulang pemain.' },
            { id: 'l-g2', title: 'Aset pixel art pakai AI', type: 'text', dur: '7 mnt', body: 'Minta sprite dengan ukuran grid jelas (mis. 32×32), latar transparan, palet terbatas.' },
          ] },
          { id: 'm2', title: 'Coding bareng AI', lessons: [{ id: 'l-g3', title: 'Loop game, kontrol, skor', type: 'video', url: V + 'ForBiggerBlazes.mp4', dur: '16 mnt' }] },
        ] },
    ],
    books: [
      { id: 'w-live1', kind: 'tonton', title: 'Rekaman Live: Bedah Karya Minggu Ini', author: 'Komunitas', cat: 'Rekaman live', url: V + 'TearsOfSteel.mp4', color: '#ff9f80', desc: 'Contoh tontonan. Sesi review karya anggota.', at: now - 1 * day },
      { id: 'w-tips', kind: 'tonton', title: '5 Menit: Bikin Karakter Konsisten', author: 'Tim Kuri', cat: 'Tips singkat', url: V + 'ForBiggerJoyrides.mp4', color: '#cee26c', free: true, desc: 'Contoh tontonan gratis, bisa dilihat tanpa masuk.', at: now - 4 * day },
      { id: 'b-glos', title: 'Kamus Istilah AI', author: 'Tim Kuri', cat: 'Referensi', url: PDF, color: '#a9eed3', desc: 'Prompt, token, model, image-to-video, LoRA, agent, dan istilah lain yang sering muncul.', at: now - 2 * day },
      { id: 'b-ide', title: '100 Ide Proyek AI buat Pemula', author: 'Komunitas', cat: 'Ide', url: PDF, color: '#fff0a0', desc: 'Bingung mau bikin apa? Pilih satu, kerjain seminggu.', at: now - 5 * day },
      { id: 'b-etika', title: 'Pakai AI dengan Jujur', author: 'Tim Kuri', cat: 'Etika', url: PDF, color: '#b8b3ff', desc: 'Hak cipta, kredit, dan kapan harus bilang "ini dibantu AI".', at: now - 8 * day },
    ],
    prompts: [
      { id: 'p-pktf', track: 'dasar', tool: 'Claude', title: 'Template prompt PKTF', desc: 'Rumus dasar buat tugas apa aja.', free: true, at: now - 9 * day,
        text: 'Kamu adalah [peran, mis. guru animasi yang sabar].\nKonteks: [buat siapa, tujuannya apa, batasannya apa].\nTugas: [satu kalimat, kata kerja di depan].\nFormat: [daftar bernomor / tabel / naskah / kode], maksimal [panjang].\nKalau ada yang kurang jelas, tanya dulu sebelum mulai.' },
      { id: 'p-naskah', track: 'video', tool: 'Claude', title: 'Naskah video pendek 60 detik', desc: 'Naskah vertikal dengan hook kuat.', at: now - 7 * day,
        text: 'Tulis naskah video vertikal 60 detik tentang [topik] buat penonton [umur/minat].\nStruktur: hook 3 detik (pertanyaan atau fakta mengejutkan), 3 poin isi, penutup yang ngajak komen.\nBahasa santai, kalimat pendek, maksimal 150 kata.\nTambahin saran visual per kalimat dalam [kurung siku].',
        tips: 'Minta 3 versi hook dulu, pilih yang paling bikin penasaran, baru minta naskah lengkap.' },
      { id: 'p-shot', track: 'video', tool: 'Kling', title: 'Prompt image-to-video', desc: 'Gerakan kamera + aksi yang jelas.', at: now - 6 * day,
        text: '[subjek] [aksi spesifik, mis. menoleh pelan ke kamera lalu tersenyum], kamera [dolly in pelan / pan ke kanan], cahaya [sore hangat], gaya [anime 2D / 3D Pixar-like], gerakan halus, 5 detik.',
        tips: 'Satu shot satu aksi. Kalau aksinya dua, pecah jadi dua klip.' },
      { id: 'p-vo', track: 'video', tool: 'ElevenLabs', title: 'Naskah voice over yang natural', desc: 'Biar suara AI nggak kaku.', at: now - 5 * day,
        text: 'Tulis ulang naskah ini biar enak dibacakan suara AI: kalimat maksimal 12 kata, tambah jeda pakai "…" di tempat napas, ganti angka jadi tulisan, hindari singkatan.\n\nNaskah:\n[tempel naskah]' },
      { id: 'p-spec', track: 'app', tool: 'Claude', title: 'Spesifikasi aplikasi → kode', desc: 'Prompt pembuka buat build aplikasi.', at: now - 4 * day,
        text: 'Bikinin aplikasi web (PWA) satu file HTML, tanpa framework, yang bisa dipasang di HP.\nPengguna: [siapa]\nMasalah: [apa]\nFitur:\n1. [fitur 1]\n2. [fitur 2]\n3. [fitur 3]\nData disimpan di localStorage. Desain bersih, tombol besar, ramah jempol, mode gelap.\nJelasin dulu rencana tampilannya per layar, tunggu aku setuju, baru tulis kodenya.' },
      { id: 'p-land', track: 'web', tool: 'v0', title: 'Landing page satu halaman', desc: 'Struktur yang jualan.', at: now - 3 * day,
        text: 'Landing page untuk [produk/jasa] buat [target]. Bagian: hero dengan judul manfaat + tombol [aksi], 3 keunggulan dengan ikon, testimoni (placeholder), harga [paket], FAQ 5 pertanyaan, footer. Warna utama [warna], font modern, responsif, teks bahasa Indonesia santai.' },
      { id: 'p-game', track: 'game', tool: 'Claude', title: 'Game web dari satu mekanik', desc: 'Prototipe yang langsung bisa dimainin.', at: now - 2 * day,
        text: 'Bikin game HTML5 canvas satu file. Mekanik inti: [mis. lompat ngindarin rintangan]. Kontrol: tap/klik dan spasi. Ada skor, high score (localStorage), layar game over, tombol main lagi. Grafis pakai bentuk sederhana dulu, warna cerah. Kode rapi dengan komentar bahasa Indonesia.' },
      { id: 'p-sprite', track: 'game', tool: 'Gemini', title: 'Sprite pixel art', desc: 'Aset karakter yang konsisten.', at: now - 1 * day,
        text: 'Pixel art sprite sheet [karakter], 32x32 per frame, 4 frame animasi jalan menghadap kanan, latar transparan polos, palet 16 warna, outline gelap 1px, gaya retro 16-bit.' },
    ],
    aitools: [
      { id: 't-claude', title: 'Claude', cat: 'Teks & Kode', price: 'Freemium', url: 'https://claude.ai', color: '#ffd0a6', desc: 'Contoh. Asisten AI buat nulis, mikir bareng, dan bikin kode aplikasi/website/game.', tips: 'Minta rencana dulu sebelum kode. Kalau error, tempel pesan errornya utuh.' },
      { id: 't-chatgpt', title: 'ChatGPT', cat: 'Teks & Kode', price: 'Freemium', url: 'https://chatgpt.com', color: '#a9eed3', desc: 'Contoh. Asisten AI serbaguna buat teks dan gambar.' },
      { id: 't-gemini', title: 'Gemini', cat: 'Gambar', price: 'Freemium', url: 'https://gemini.google.com', color: '#a8d8ff', desc: 'Contoh. Asisten AI dari Google, bisa bikin dan edit gambar.' },
      { id: 't-kling', title: 'Kling', cat: 'Video', price: 'Freemium', url: 'https://klingai.com', color: '#ff8fbf', desc: 'Contoh. Ubah gambar atau teks jadi klip video pendek.', tips: 'Image-to-video biasanya lebih konsisten daripada text-to-video.' },
      { id: 't-runway', title: 'Runway', cat: 'Video', price: 'Freemium', url: 'https://runwayml.com', color: '#b8b3ff', desc: 'Contoh. Generate dan edit video pakai AI.' },
      { id: 't-eleven', title: 'ElevenLabs', cat: 'Suara & Musik', price: 'Freemium', url: 'https://elevenlabs.io', color: '#fff0a0', desc: 'Contoh. Voice over, kloning suara, dan efek suara.' },
      { id: 't-suno', title: 'Suno', cat: 'Suara & Musik', price: 'Freemium', url: 'https://suno.com', color: '#ff9f80', desc: 'Contoh. Bikin lagu lengkap dari deskripsi.' },
      { id: 't-capcut', title: 'CapCut', cat: 'Video', price: 'Freemium', url: 'https://www.capcut.com', color: '#cee26c', desc: 'Contoh. Editor video dengan subtitle otomatis dan efek.' },
      { id: 't-v0', title: 'v0', cat: 'Builder', price: 'Freemium', url: 'https://v0.dev', color: '#a8d8ff', desc: 'Contoh. Bikin tampilan website dan aplikasi dari prompt.' },
      { id: 't-meshy', title: 'Meshy', cat: '3D', price: 'Freemium', url: 'https://www.meshy.ai', color: '#a9eed3', desc: 'Contoh. Model 3D dari teks atau gambar.' },
    ],
    assets: [
      { id: 'f-story', cat: 'Template', track: 'video', title: 'Template Storyboard 9:16', ver: 'v1', color: '#ff8fbf', desc: 'Contoh. 10 kotak shot vertikal + kolom prompt & durasi.', at: now - 6 * day },
      { id: 'f-spec', cat: 'Template', track: 'app', title: 'Template Spesifikasi Aplikasi', ver: 'v1', color: '#a8d8ff', desc: 'Contoh. Satu halaman: pengguna, fitur, layar, data.', free: true, at: now - 5 * day },
      { id: 'f-pwa', cat: 'Starter kit', track: 'app', title: 'Starter PWA Satu File', ver: 'v1.0', color: '#cee26c', desc: 'Contoh. HTML + manifest + service worker, tinggal ganti isi.', how: 'Ekstrak, buka index.html, minta AI nambah fitur.', at: now - 4 * day },
      { id: 'f-game', cat: 'Starter kit', track: 'game', title: 'Starter Game Canvas', ver: 'v0.3', color: '#ffd0a6', desc: 'Contoh. Loop game, input, skor, layar game over.', at: now - 3 * day },
      { id: 'f-sfx', cat: 'Aset', track: 'video', title: 'Paket SFX Transisi', ver: 'v1', color: '#b8b3ff', desc: 'Contoh. Whoosh, pop, glitch buat video pendek.', at: now - 2 * day },
    ],
    challenges: [
      { id: 'ch-1', track: 'video', title: 'Video 30 detik: "Hewan peliharaan impian"', brief: 'Bikin video 30 detik tentang hewan peliharaan khayalan kamu. Bebas pakai tool apa aja. Wajib ada voice over.', prize: 'Karya terpilih diputar di live review', due: endIn(5), at: now - 2 * day },
      { id: 'ch-2', track: 'app', title: 'Aplikasi kecil buat keluarga', brief: 'Bikin aplikasi sederhana yang beneran dipakai orang rumah: daftar belanja, jadwal piket, tabungan.', due: endIn(12), at: now - 1 * day },
    ],
    anns: [
      { id: 'a-1', title: 'Selamat datang di Kuri!', body: 'Kenalin diri di #umum ya. Baru mulai? Ambil kelas Prompting 101 dulu, terus pilih jalur yang kamu suka.', pin: true, at: now - 3 * day },
      { id: 'a-2', title: 'Tantangan video minggu ini dibuka', body: 'Cek tab Karya. Karya terpilih kita bedah bareng pas live review.', at: now - 1 * day },
    ],
    events: [
      { id: 'e-1', title: 'Live review karya', at: nextDow(5, 20), link: 'https://meet.google.com/', desc: 'Bawa karya kamu, kita bedah bareng.' },
      { id: 'e-2', title: 'Ngoding bareng AI: bikin game', at: nextDow(0, 19), link: 'https://meet.google.com/' },
    ],
    channels: [
      { id: 'umum', name: 'umum', desc: 'Ngobrol bebas & kenalan' },
      { id: 'tanya', name: 'tanya-jawab', desc: 'Mentok? Tanya di sini' },
      { id: 'proyek', name: 'proyek', desc: 'Share WIP & minta feedback' },
      { id: 'prompt', name: 'tukar-prompt', desc: 'Prompt jago? Bagi di sini' },
      { id: 'info', name: 'info', desc: 'Pengumuman dari admin', locked: true },
    ],
  };
}

export const DEMO_PEOPLE = [
  { email: 'dina@contoh.id', name: 'Dina', role: 'member' },
  { email: 'bayu@contoh.id', name: 'Bayu', role: 'member' },
  { email: 'sekar@contoh.id', name: 'Sekar', role: 'mentor' },
];
export function demoChat() {
  const t = Date.now();
  return {
    umum: [
      { id: 'd1', email: 'sekar@contoh.id', name: 'Sekar', text: 'Halo semua! Yang baru gabung, kenalin diri & mau bikin apa ya 👋', at: t - 5 * 36e5 },
      { id: 'd2', email: 'dina@contoh.id', name: 'Dina', text: 'Halo! Dina, pengen bisa bikin video animasi pendek buat TikTok.', at: t - 4 * 36e5 },
      { id: 'd3', email: 'bayu@contoh.id', name: 'Bayu', text: 'Bayu dari Bandung, lagi nyoba bikin game pertama. Salam kenal!', at: t - 2 * 36e5 },
    ],
    tanya: [
      { id: 'd4', email: 'dina@contoh.id', name: 'Dina', text: 'Kenapa karakter gue mukanya beda-beda tiap shot ya?', at: t - 3 * 36e5 },
      { id: 'd5', email: 'sekar@contoh.id', name: 'Sekar', text: 'Tulis deskripsi karakter yang sama persis di tiap prompt, terus pakai satu gambar referensi buat image-to-video. Cek prompt "image-to-video" di Lab AI.', at: t - 2.5 * 36e5 },
    ],
    proyek: [{ id: 'd6', email: 'bayu@contoh.id', name: 'Bayu', text: 'WIP game lompat-lompatan, udah bisa dimainin. Minta feedback 🙏', at: t - 50 * 6e4 }],
    prompt: [{ id: 'd8', email: 'sekar@contoh.id', name: 'Sekar', text: 'Tips: tambahin "tanya dulu kalau ada yang kurang jelas" di akhir prompt. Hasilnya jauh lebih nyambung.', at: t - 8 * 36e5 }],
    info: [{ id: 'd7', email: 'admin', name: 'Admin', text: 'Live review tiap Jumat jam 20.00. Link-nya ada di Beranda.', at: t - 26 * 36e5 }],
  };
}
export function demoKarya() {
  const t = Date.now(), h = 36e5;
  return [
    { id: 'k-d1', email: 'dina@contoh.id', name: 'Dina', role: 'member', track: 'video', ch: 'ch-1', title: 'Kucing Astronot (30 detik)', url: V + 'ForBiggerBlazes.mp4', tool: 'Gemini, Kling, ElevenLabs, CapCut', desc: 'Gambar karakter di Gemini, animasi per shot di Kling, VO pakai ElevenLabs, edit & subtitle di CapCut. Total 3 jam.', prompt: 'Kucing oranye gemuk pakai baju astronot putih, melayang pelan di dalam pesawat, kamera dolly in pelan, gaya 3D lembut, cahaya hangat.', at: t - 5 * h, likes: ['u:bayu@contoh.id', 'u:sekar@contoh.id'] },
    { id: 'k-d2', email: 'bayu@contoh.id', name: 'Bayu', role: 'member', track: 'game', title: 'Lompat Kodok (game web)', url: 'https://example.com', tool: 'Claude', desc: 'Game satu file HTML. Mekanik: tap buat lompat, hindarin batang kayu. Ada high score.', at: t - 26 * h, likes: ['u:dina@contoh.id'], pick: true },
    { id: 'k-d3', email: 'sekar@contoh.id', name: 'Sekar', role: 'mentor', track: 'app', ch: 'ch-2', title: 'Jadwal Piket Rumah', url: 'https://example.com', tool: 'Claude, Vercel', desc: 'PWA buat bagi tugas rumah, bisa dipasang di HP. Dipakai beneran sama keluarga.', at: t - 50 * h, likes: [] },
    { id: 'k-d4', email: 'dina@contoh.id', name: 'Dina', role: 'member', track: 'web', title: 'Landing Page Kue Ibu', url: 'https://example.com', tool: 'v0, Claude', desc: 'Satu halaman buat jualan kue, tombol pesan langsung ke WhatsApp.', at: t - 80 * h, likes: ['u:sekar@contoh.id'] },
  ];
}
