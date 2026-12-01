# Kuri — LMS komunitas belajar bikin apa aja pakai AI

PWA (vanilla JS, tanpa build) di atas tampilan **Kura**: tema Sakuga/Aura + semua skin, avatar pixel, tab bar bawah / sidebar (tablet & laptop) / rail kanan (iPhone Duo), sheet, toast, efek.

Isinya:
- **Beranda**: lanjut belajar, *Mau bikin apa?* (5 jalur skill), tantangan aktif, pengumuman, jadwal live, kelas & karya terbaru.
- **Kelas**: per jalur skill (Video & Animasi, Aplikasi, Website, Game, Dasar AI) → modul → pelajaran video/PDF/bacaan/link, progres, catatan, preview gratis.
- **Pustaka**: bacaan (PDF) & tontonan (video lepas).
- **Lab AI**: *Prompt* (resep siap salin), *AI Tools* (direktori + tips), *File* (template, starter kit, aset, script).
- **Karya**: anggota kirim hasil belajarnya (link + gambar + tools + prompt), suka, ★ Pilihan admin, dan **Tantangan** dari admin.
- **Chat**, **Profil**, **Panel admin**.

Login: email → kode 6 digit dikirim otomatis → masuk. Cuma email yang didaftarkan admin yang bisa minta kode. Tamu bisa lihat katalog, karya, dan isi yang ditandai gratis.

Jalur skill, kategori tools/file ada di `js/lms/config.js` (`TRACKS`, `TOOL_CATS`, `FILE_CATS`).

## Mode demo vs live
Tanpa server, app jalan di **mode demo**: isi contoh, data di perangkat, kode masuk muncul di layar, siapa pun yang masuk jadi admin. Begitu env di bawah dipasang, otomatis pindah ke **live**.

## Pasang di Vercel (Hobby cukup)
1. Upload folder ini ke repo baru → Import di Vercel (Framework: Other, tanpa build command).
2. **Storage → Marketplace → Upstash Redis** → sambungin ke project (otomatis ngisi `KV_REST_API_URL` & `KV_REST_API_TOKEN`).
3. **Storage → Blob** → sambungin (ngisi `BLOB_READ_WRITE_TOKEN`, buat upload video/PDF dari panel admin).
4. Environment Variables:
   | Nama | Isi |
   |---|---|
   | `AUTH_SECRET` | string acak min. 16 karakter (`openssl rand -hex 32`) |
   | `ADMIN_EMAILS` | email kamu, pisah koma kalau lebih dari satu |
   | `RESEND_API_KEY` | API key dari resend.com (gratis 3.000 email/bulan) |
   | `MAIL_FROM` | mis. `Kuri <kode@domainkamu.com>` (domain harus diverifikasi di Resend) |
   | `APP_NAME` | opsional, nama di email (default Kuri) |
   | `OPEN_SIGNUP` | opsional, `1` = siapa pun boleh daftar sendiri |
   | `DEV_SHOW_CODE` | opsional, `1` = kode tampil di layar kalau email belum disetel (cuma buat tes!) |
5. Redeploy. Buka app → Masuk pakai email admin → Profil → Panel admin → daftarkan email anggota.

7 endpoint di `api/` (batas Hobby 12): `auth`, `me`, `content`, `chat`, `members`, `upload`, `karya`. Anggota boleh upload gambar sampul karya (maks 8 MB); admin bebas (video/PDF/zip).

## Ganti nama / merek
`js/lms/config.js` (nama, nama komunitas, tagline, tab). Ikon di `icons/`, judul di `index.html` & `manifest.webmanifest`.

## Update tampilan dari Kura
File tampilan dasar diambil dari Kura apa adanya. Kalau Kura update:
```
node tools/sync-kura.mjs /path/ke/kura-yang-diekstrak
node tools/build-sw.mjs
```
Yang disalin: `styles.css`, `fonts/`, `js/vendor/`, `js/i18n.js`, `js/sakuga-kit.js`, `js/sakuga-extra.js`, `js/aura-comp.js`, `js/design.js`, `js/design/`, dan `js/core.js` (+9 patch kecil bertanda `KURI PATCH`, termasuk batas 7 tab). Kalau Kura ngubah struktur `core.js`, script berhenti dan kasih tahu patch mana yang gagal. Bagian tema di `js/lms/profil.js` mirror Settings Kura (`hubs.js`), jadi kalau Kura nambah opsi tema, salin juga ke situ.

File khusus Kuri (nggak disentuh sync): `js/app.js`, `js/search.js`, `js/lms/*`, `lms.css`, `api/*`, `icons/`.

## Rilis
Naikkan `version` di `js/lms/config.js`, jalankan `node tools/build-sw.mjs`, deploy.

## Chat: cara kerjanya
- Pesan disimpan di Upstash Redis (satu list per channel, maks 500 pesan terakhir) lewat `api/chat.mjs`.
- App nanya server tiap 4 detik cuma pas halaman chat kebuka (polling), jadi pesan baru muncul dalam beberapa detik. Kirim pesan langsung tampil (optimistic).
- Channel terkunci (mis. #info) cuma bisa ditulis admin/mentor. Pesan sendiri bisa ditarik; admin bisa hapus pesan siapa pun.
- Kalau nanti butuh benar-benar realtime (typing indicator, notifikasi push), tambahkan layanan seperti Ably/Pusher atau Supabase Realtime; bentuk datanya nggak perlu diubah.
