// Bahasa UI Kura. Teks di kode campur (sebagian Inggris, sebagian Indonesia), jadi kamus ini dua arah:
// tiap baris "Indonesia | English". Saat bahasa Indonesia, teks Inggris diganti versi Indonesia santai; saat English, kebalikannya.
// localize(html) menerjemahkan HTML sebelum masuk DOM (teks + placeholder/label/aria-label/title), jadi semua halaman ikut.
// Isi yang ditulis user tetap apa adanya, kecuali kebetulan sama persis dengan teks menu.
import { LMS_PAIRS, LMS_TO_EN, LMS_TO_ID } from './lms/i18n-lms.js'; // KURI PATCH
const PAIRS = LMS_PAIRS + `
Today | Today
Hari ini | Today
Rutinitas | Routine
Routine | Routine
Studio | Studio
Posting | Posting
Design | Design
Desain | Design
Notes | Notes
Catatan | Notes
Settings | Settings
Pengaturan | Settings
Bahasa | Language
Tampilan | Appearance
Terang | Light
Gelap | Dark
Otomatis | Auto
☀ Terang | ☀ Light
☾ Gelap | ☾ Dark
Palet | Palette
Warna bayangan | Shadow color
Bayangan custom | Custom shadow
Warna custom | Custom colors
Warna custom (mode gelap) | Custom colors (dark mode)
Warna custom (mode terang) | Custom colors (light mode)
Warna utama | Main color
Sukses | Success
Peringatan | Warning
Aksen | Accent
Background | Background
Kartu | Card
palet | palette
Reset | Reset
Suara | Sound
Bunyi pendek tiap tap dan efek | Short sounds on taps and effects
Mode kustom | Custom mode
Munculin ✎ buat ganti judul tiap halaman | Show ✎ to rename each page title
Mode kustom: tap ✎ buat ganti judul | Custom mode: tap ✎ to rename titles
✎ Ubah judul | ✎ Edit title
Ubah judul halaman | Edit page title
Baris 1 | Line 1
Baris 2 (warna) | Line 2 (colored)
Balikin default | Reset to default
Balikin tab ke default | Reset tabs to default
Tab balik ke default | Tabs reset to default
+ Tambah tab | + Add tab
Tambah tab | Add tab
Tab baru | New tab
Atur tab | Tab settings
Nama tab | Tab name
Judul halaman baris 1 | Page title line 1
Judul halaman baris 2 | Page title line 2
Isi tab | Tab content
Ikon | Icon
Tampil di tab bar | Show in tab bar
Tab bar cuma muat 6. Sembunyiin satu biar semuanya kelihatan. | The tab bar fits 6. Hide one so everything shows.
Hapus tab | Delete tab
Minimal satu tab harus tampil | At least one tab has to show
Minimal satu tab harus ada | You need at least one tab
Jenis | Type
Jenis tab | Tab type
Kumpulan | Collection
Satu halaman | Single page
Halaman | Page
Bikin tab | Create tab
Tab ditambah | Tab added
Tab | Tab
Tab ini | This tab
nggak ada. | doesn't exist.
Ke Today | Go to Today
Modul | Modules
Nama modul | Module name
Nama | Name
Balikin nama asli | Restore original name
Tap nama buat ganti. Switch buat tampil/sembunyi di Today dan tab. | Tap a name to rename. Use the switch to show or hide it on Today and tabs.
Data lo | Your data
Your data | Your data
Semua data cuma ada di HP ini. Export backup sesekali biar aman. | All data lives only on this phone. Export a backup now and then to be safe.
Semua data ada di HP ini. Nggak ada yang dikirim ke mana-mana kecuali lo nyambungin Google di bawah (opsional). Sesekali bikin backup ya. Kalau app-nya dihapus, datanya ikut hilang. (Video di post tetap di HP dan nggak ikut backup.) | Everything lives on this phone. Nothing is sent anywhere unless you connect Google below (optional). Make a backup now and then. If you delete the app, its data goes with it. (Videos attached to posts stay on the phone and aren't in the backup.)
Export backup | Export backup
Import | Import
Install | Install
Reset all data | Reset all data
Hapus semua data | Reset all data
Semua data udah dihapus | All data erased
Backup siap | Backup ready
Backup restored | Backup dibalikin
File itu bukan backup Kura | That file is not a Kura backup
Buka halaman ini di Safari, tap Share → Add to Home Screen. Kura bakal kebuka full-screen dan jalan offline. | Open this page in Safari, tap Share → Add to Home Screen. Kura then opens full-screen and works offline.
Kura manggil lo apa? | What should Kura call you?
Gue manggil lo apa? | What should I call you?
Simbol mata uang | Currency symbol
App lo, | Your app,
aturan lo. | your rules.
Nama lo | Your name
Gas | Let's go
Rutinitas, duit, dan ide lo di satu tempat. Semua tetap di HP ini: tanpa akun, tanpa cloud, tanpa iklan. | Your routines, money and ideas in one place. Everything stays on this phone: no account, no cloud, no ads.
Bawa rumahnya ke mana-mana. | Carries its home.
Jaga data lo. | Keeps your data.
· local-first · dibikin buat satu orang | · local-first · made for one person
Pasang Kura di iPhone lo: | Install Kura on your iPhone:
di Safari tap | in Safari tap
Add to Home Screen | Add to Home Screen
. Nanti kebuka full-screen dan jalan offline. | . It then opens full-screen and works offline.
Oke | Got it
Pagi | Good morning
Siang | Good afternoon
Malem | Good evening
Begadang nih | Up late
Ini hari lo. | Here's your day.
Nyalain modul di Pengaturan biar muncul di sini. | Turn on a module in Settings to see it here.
Tap kurakuranya buat cek status | Tap the turtle for a status check
Tap avatarnya buat cek status | Tap the avatar for a status check
+ Tambah ke Beranda | + Add to Home
Tanpa judul | Untitled
pengingat | reminders
Dari topik jadi naskah bernomor, siap direkam. | From topic to a numbered script, ready to record.
Karakter baru | New avatar
Tambah ke Sarapan | Add to Breakfast
Tambah ke Makan siang | Add to Lunch
Tambah ke Makan malam | Add to Dinner
Tambah ke Camilan | Add to Snacks
★ Simpan | ★ Save
Pengaturan makanan | Food settings
Edit olahraga | Edit workout
Tambah ke koleksi & rencana | Add to library & plan
Bagikan ke Story (9:16) | Share to Story (9:16)
Lagi bikin kartunya… | Making your card…
Gagal bikin kartu | Couldn't make the card
Dibuat dengan Kura | Made with Kura
Tambah ke Beranda | Add to Home
Dikeluarin dari Today | Removed from Today
Tap buat nampilin lagi di Beranda. | Tap to bring it back to Home.
Semua udah ada di Beranda | Everything is already on Home
Geser kartu ke kiri buat nyembunyiin yang nggak perlu. | Swipe a card left to hide what you don't need.
Beranda masih kosong. Tambah kartu yang lo mau lewat tombol di bawah. | Home is empty. Add the cards you want with the button below.
Belum ada avatar | No avatars yet
Tanya Kura | Ask Kura
Hari ini sepi. Semua di sini tetap di HP ini. | All quiet today. Everything here stays on this phone.
Satu tempat. | One hub.
Semua rutinitas. | Every routine.
Semua di sini. | Everything here.
Semua tracker | All trackers
Tab ini masih kosong. | This tab is still empty.
+ Tracker baru | + New tracker
+ Tracker baru | + New tracker
minum, baca, langkah… | water, reading, steps…
✎ Edit isi tab | ✎ Edit this tab
Edit isi tab · urutkan, ganti nama, hapus | Edit tab · reorder, rename, delete
Selesai | Done
Done | Done
Kosong. Tambah isi di bawah. | Empty. Add something below.
Tambah ke tab ini | Add to this tab
+ Link | + Link
Nama, ikon & judul tab | Name, icon & tab title
Ubah | Edit
Naik | Up
Turun | Down
Hapus | Delete
Hapus | Delete
Hapus | Remove
Keluarin dari tab | Remove from tab
Hapus tracker | Delete tracker
Tracker dihapus | Tracker deleted
Tambah link | Add link
Tambah | Add
Tambah | Add
Isi nama dan URL yang valid | Enter a name and a valid URL
Link-nya belum valid, contoh: youtube.com | That link isn't valid, e.g. youtube.com
Link ditambah ✓ | Link added ✓
Link website | Website link
Nama (boleh kosong) | Name (optional)
Sekali tap langsung buka website apa pun yang lo mau. | One tap opens any website you want.
mis. Gumroad | e.g. Gumroad
mis. Kerja | e.g. Work
Modul | Module
Link | Link
Tracker | Tracker
Hapus item ini? Nggak bisa dibalikin. | Delete this item? This can't be undone.
Simpan | Save
Simpan | Save
Tersimpan | Saved
Batal | Cancel
Bagikan | Share
Edit | Edit
Baru | New
Tambah | Plus
Kurang | Minus
Kosong | Nothing
Kosong | Empty
Semua | All
Pilih | Pick
Tersalin | Copied
Salin | Copy
Gagal menyalin | Couldn't copy
Gagal menyalin. Tekan lama teksnya buat pilih manual. | Couldn't copy. Long-press the text to select it.
Nggak bisa nyimpen di HP ini | Could not save on this device
Nggak bisa share di HP ini | Could not share on this device
Memuat… | Loading…
‹ Balik | ‹ Back
‹ Kembali | ‹ Back
Balik | Back
Mode gelap | Dark mode
Switch | Switch
Item baru | New item
Belum ada | Nothing yet
Belum ada. | None yet.
Belum ada yang disimpan. | Nothing saved yet.
Minggu ini | This week
Minggu ini | This week
Rencana hari ini | Today's plan
Tips | Tip
Lo | You
Teman | Friend
Teman 1 | Friend 1
Water | Water
Tracker custom | Custom trackers
Tracker baru | New tracker
Edit tracker | Edit tracker
Nama | Name
mis. Minum air, Baca, Stretching | e.g. Water, Reading, Stretch
Tipe | Type
Hitungan (naik) | Counter (count up)
Checklist | Checklist
Target harian | Daily goal
Satuan | Unit
+ Tambah item | + Add item
Warna | Color
Hapus tracker | Delete tracker
Tracker nggak ketemu. | Tracker not found.
nggak ketemu. | not found.
tiap hari. | every day.
dari | of
Target ✓ | Goal ✓
Belum ada item | No items yet
Tap Edit tracker buat nambah. | Tap Edit tracker to add some.
kali | times
gelas | glasses
Olahraga | Exercise
Olahraga | Workout
Rencana makan | Food Plans
Obat & suplemen | Medicine & Supplements
Obat | Medicine
Skincare | Skincare
Skincare | Skin care
Rencana gajian | Payday plan
Gajian | Payday
Patungan | Split the bill
Papan ide | Ideas board
Ide | Ideas
Ide | Idea
Latihan pakai | Train with
yang lo punya. | what you've got.
Belum ada latihan | No exercises yet
Tap Edit buat nambah yang pertama. | Tap Edit to add the first one.
Gerakan | Exercises
Gerakan · tap ↻ buat ganti | Exercises · tap ↻ to swap
Ganti gerakan | Swap exercise
Diganti ↻ | Swapped ↻
Nggak ada pilihan lain sama alat lo | No other option with your gear
Gerakan hilang | Missing exercise
Tambahin gerakan sendiri ke library | Add your own exercise to the library
mis. Kettlebell swing | e.g. Kettlebell swing
+ Tambah gerakan | + Add exercise
Set | Sets
Set | Set
Repetisi | Reps
REPS | REPS
Pakai waktu | Timed
Istirahat antar set (detik) | Rest between sets (seconds)
Istirahat · berikutnya | Rest · up next
Lewati istirahat | Skip rest
Balik ke latihan | Back to workout
Sesi kecatet. | Session logged.
Mantap. | Nice work.
Gimana rasanya? | How did it feel?
Gimana rasanya | How did it feel
Hari | Days
Seberapa sering | How often
Bangku | Bench
Dumbel | Dumbbells
Palang pull-up | Pull-up bar
Resistance band | Resistance band
Yang lo punya hari ini | What you have today
Edit template | Edit template
Nama rutinitas | Routine name
Rutinitas baru | New routine
+ Tambah rutinitas | + Add routine
Hapus rutinitas | Delete routine
Edit rutinitas | Edit routines
Belum ada rutinitas | No routines yet
Tap Edit routines buat mulai. | Tap Edit routines to start.
Tiap langkah, | Every step,
Semua langkah beres. Kulit happy. | All steps done. Skin happy.
Belum ada langkah. | No steps yet.
+ Tambah langkah | + Add step
Langkah | Step
Hapus langkah | Remove step
Pagi | Morning
Malam | Night
Protein, | Protein,
Protein | Protein
Protein (g) | Protein (g)
Protein harian | Daily protein
Target protein harian (g) | Daily protein target (g)
sesuai target. | on target.
Nama makanan | Food name
Makanan | Meals
+ Tambah makanan | + Add meal
Hapus makanan | Remove meal
Hapus makanan | Remove food
Makanan tersimpan | Saved foods
Tambah cepat · makanan lo | Quick add · your foods
Isi nama dan gram proteinnya | Add a name and protein grams
Dosis pas, | Right dose,
waktu pas. | right time.
Obat & suplemen lo | Your medicine & supplements
+ Tambah obat atau suplemen | + Add medicine or supplement
Tambah obatnya dulu | Add a medicine first
mis. Vitamin D | e.g. Vitamin D
mis. 1 tablet | e.g. 1 tablet
Dosis | Dose
+ Tambah jam | + Add time
Hapus jam | Remove time
Minimal satu jam | Keep at least one time
Tambah pengingat ke Calendar | Add reminders to Calendar
Buka file-nya pakai Calendar, terus tap Add All | Open the file with Calendar, then tap Add All
Notif di HP lo | Alerts on your phone
udah dicentang. | checked off.
Beres hari ini ✓ | Done today ✓
Tiap rupiah, | Each dollar,
tanpa ribet ngitung. | zero math.
Gaji | Paycheck
Jumlah per gajian | Amount per paycheck
Tanggal gajian (yang udah lewat atau yang bakal datang) | A payday date (any past or upcoming one)
Gajian berikutnya | Next payday
Gajian berikutnya: | Next payday:
Pembagian gaji | Payday allocation
Kebutuhan | Needs
+ Tambah kategori | + Add category
Edit kategori | Edit categories
Pasin ke 100% | Balance to 100%
Totalnya | Adds up to
%. Atur biar totalnya 100%. | %. Adjust so it totals 100%.
Nama rencana | Plan name
Bagi rata, | Fair shares,
Total yang dibagi | Total to split
Total: | Total:
Orang · tap kotaknya kalau udah bayar | People · tap the box when they've paid
+ Tambah orang | + Add person
Minimal satu orang | Need at least one person
Utang ke lo | Owed to you
Udah bayar | Paid
Pengeluaran | Expense
Patungan tersimpan | Saved splits
Mulai patungan baru | Start a new split
Bagiin ringkasan | Share summary
Ringkasan tersalin | Summary copied
udah dibagi. | already assigned.
Simpen dulu, | Park it now,
bikin nanti. | build it later.
+ Ide baru | + New idea
Idenya apa? | What's the idea?
Kenapa penting, langkah pertama, link… | Why it matters, first step, links…
Apa tuh? | What was it?
Hapus ide | Delete idea
Kasih nama dulu | Give it a name first
Bikin karakter | Make your own
kamu sendiri. | character.
Belum ada karakter | No characters yet
Mulai dari avatar dasar, lalu ganti bagian-bagiannya. | Start from a base avatar, then swap its parts.
+ Karakter baru | + New character
Karakterku | My character
Karakter dihapus | Character deleted
Hapus karakter | Delete character
Export PNG | Export PNG
Export SVG | Export SVG
Garis | Outline
Ada garis tepi | With outline
Avatar | Avatar
Satu brief, | One brief,
episode jadi. | a finished episode.
Bahan & output. | Inputs & output.
Bahan | Inputs
Output | Output
Produksi video | Video production
Katalog | Catalog
Prompt | Prompt
Prompt baru | New prompt
Mulai prompt baru | Start a new prompt
Salin prompt | Copy prompt
Prompt tersalin | Prompt copied
Semua prompt | All prompts
Template | Template
Template baru | New template
Template prompt | Prompt template
Template prompt, | Prompt templates,
bebas lo ubah. | yours to edit.
Hapus template | Delete template
Isi template | Template content
Template balik ke default | Template reset to default
Revisi | Revision
Naskah VO | VO script
Naskah, satu kalimat per baris | Script, one sentence per line
Judul | Title
Isi topik dulu | Fill in the topic first
Pilih universe dulu | Pick a universe first
Cari universe… | Search universes…
Universe · | Universe ·
Klip asli | Real clips
Lanjutkan draft · langkah | Continue draft · step
Studio · draft | Studio · draft
Catatan tersimpan ✓ | Note saved ✓
Catatan kosong nggak disimpan | Empty note was not saved
Posting & jadwal | Posting & schedule
Posting &amp; jadwal | Posting & schedule
Atur Studio | Studio settings
Isi katalog · tap buat edit atau tambah | Catalog · tap to edit or add
Belum ada. Prompt tersimpan otomatis setiap kali disalin. | Nothing yet. Prompts are saved automatically each time you copy one.
Terakhir dibuat | Last made
yang pernah dibuat. | made so far.
Pakai lagi | Use again
Duplikat | Duplicate
Acak yang belum dipakai | Random unused
Pilih yang cocok (biar AI) | Let AI pick
Format program | Program format
Salin prompt "sync Kura" | Copy "sync Kura" prompt
Update template + skill | Update template + skill
Balikin ke versi skill | Restore skill version
Dibalikin ke versi skill | Restored to skill version
Yang diubah (satu poin per baris) | What changed (one point per line)
Tempel di chat yang ada di project CURIOSIVERSE, biar AI bisa baca skill dan template-nya sendiri. | Paste in a chat inside the CURIOSIVERSE project so the AI can read the skill and templates itself.
Post baru | New post
+ Post baru | + New post
Bikin beda. | Make it count.
Posting, | Posting,
sesuai jadwal. | on schedule.
Judul (buat lo) | Title (for you)
mis. WHATIFVERSE: TAKUT GAGAL | e.g. WHATIFVERSE: FEAR OF FAILING
Video | Video
Pilih video | Pick video
Pilih video dulu | Pick a video first
Upload video… | Upload video…
Nyimpen video… | Saving video…
Video tersimpan di HP ini | Video saved on this phone
· disimpan di HP ini | · saved on this phone
Ganti | Change
Gagal nyimpen video | Couldn't save the video
Gagal nyimpen video (memori penuh?) | Couldn't save the video (storage full?)
Videonya hilang dari HP, pilih lagi | The video is missing from this phone, pick it again
Pilih video dari Photos/Files. Videonya disimpan di HP ini aja, biar pas jamnya tinggal kirim. | Pick a video from Photos/Files. It's saved on this phone only, so it's ready when it's time.
Thumbnail | Thumbnail
Frame dari video | Frame from video
Upload gambar | Upload image
Ganti gambar | Change image
Frame thumbnail | Thumbnail frame
Geser buat pilih frame. Jadi cover di Instagram dan TikTok. | Slide to pick a frame. It becomes the cover on Instagram and TikTok.
JPG atau PNG. Gambar ini disimpan di HP ini. | JPG or PNG. The image is saved on this phone.
Pilih gambar JPG atau PNG | Pick a JPG or PNG image
Gagal nyimpen gambar | Couldn't save the image
Thumbnail disimpan | Thumbnail saved
Cover gambar belum dikirim ke Tebar, pakai frame video | The image cover isn't sent to Tebar yet, using a video frame
Jadwal | Schedule
Slot berikutnya | Next slot
Jadiin draft | Make it a draft
Jam terbaik | Best times
· jam terbaik | · best times
Caption | Caption
Tulis caption… | Write a caption…
Caption khusus | Custom caption
Kosongin buat pakai caption utama | Leave empty to use the main caption
Batas caption | Caption limit
Hashtag | Hashtags
Set hashtag | Hashtag sets
+ Set hashtag baru | + New hashtag set
Nama set | Set name
Hapus set | Delete set
Hashtag default platform ini | Default hashtags for this platform
Catatan | Notes
mis. pin komen pertama, tag kolaborator | e.g. pin the first comment, tag collaborators
Audio / kredit musik (opsional) | Audio / music credit (optional)
mis. Sound: Lo-fi — Artist | e.g. Sound: Lo-fi — Artist
Judul YouTube (maks 100) | YouTube title (max 100)
Privacy TikTok | TikTok privacy
Pilih privacy TikTok dulu | Pick TikTok privacy first
Publik | Public
Teman (saling follow) | Friends (mutual follows)
Follower | Followers
Cuma aku | Only me
Kirim | Send
Kirim ke Tebar sekarang | Send to Tebar now
langsung tayang | publish now
Kirim dari Kura lewat Tebar | Send from Kura via Tebar
Tebar akan posting | Tebar will post
kiriman sesuai tanggal & jam masing-masing. HP nggak perlu nyala. | posts at their own date & time. Your phone doesn't need to be on.
Nggak ada platform Tebar yang dicentang | No Tebar platform is checked
Nggak ada yang siap dikirim | Nothing ready to send
TikTok yang privacy-nya belum dipilih dilewati. Pilih dulu di post-nya. | TikTok posts without privacy are skipped. Pick it in the post first.
Post yang dikirim ke Tebar | Posts sent to Tebar
Belum ada post terjadwal | No scheduled posts yet
Belum ada jadwal | No schedule yet
Bikin post baru, slot berikutnya otomatis keisi. | Make a new post, the next slot fills in automatically.
Hari ini kosong | Nothing today
Nggak ada post di hari ini. | No posts on this day.
Jadwal dihapus | Schedule deleted
Hapus post | Delete post
Lewat jadwal · | Overdue ·
Draft · | Draft ·
Sudah diposting · | Posted ·
Udah tayang? | Posted yet?
lihat post ↗ | view post ↗
Link post (opsional) | Post link (optional)
Cek status | Check status
Status: | Status:
Gagal cek status: | Couldn't check status:
Gagal kirim: | Couldn't send:
Gagal: | Failed:
Kirim video ke app | Send video to app
Video siap, tap Kirim | Video ready, tap Send
Browser ini belum bisa kirim file. Buka Kura dari Home Screen di iPhone. | This browser can't send files yet. Open Kura from the Home Screen on your iPhone.
Di share sheet pilih | In the share sheet pick
. Kalau nggak muncul, simpan video ke Photos lalu buka app-nya. | . If it doesn't show up, save the video to Photos then open the app.
Atau buka app-nya langsung | Or open the app directly
Buka app | Open app
Akun | Accounts
Akun & | Accounts &
Akun & jadwal rutin | Accounts & routine schedule
jadwal rutin. | routine schedule.
Jadwal rutin (buat "slot berikutnya") | Routine schedule (for "next slot")
Jam | Time
+ Tambah jam | + Add time
Username | Username
Link web | Web link
Link app (URL scheme) | App link (URL scheme)
Web | Web
+ Platform lain (Threads, X, dll) | + Other platform (Threads, X, etc.)
Platform lain (Threads, X, dll) | Other platform (Threads, X, etc.)
Hapus platform | Delete platform
mis. Threads | e.g. Threads
Platform · tap buat isi username dan atur | Platforms · tap to set username and options
Platform · tap "Posting" pas jamnya | Platforms · tap "Posting" when it's time
Aktifin platform di Akun & jadwal. | Turn on platforms in Accounts & schedule.
Username dipakai buat pengingat dan buka profil. Login tetap di app masing-masing; Kura nggak nyimpen password. | Username is used for reminders and opening profiles. Log in stays in each app; Kura never stores passwords.
Ke Calendar | To Calendar
Tambah semua jadwal ke Calendar | Add every schedule to Calendar
Buka file-nya di Calendar, lalu Add All | Open the file in Calendar, then Add All
Kura nggak posting sendiri (butuh server + izin API). Pas jamnya, Calendar ngingetin, lalu di Kura tinggal salin caption dan kirim video ke app-nya. | Kura doesn't post by itself (that needs a server + API access). When it's time, Calendar reminds you, then in Kura just copy the caption and send the video to the app.
Tebar: komentar, automation, post | Tebar: comments, automations, posts
Komentar belum dibalas | Unanswered comments
Automation | Automations
Sinkron terakhir | Last sync
Balas komentar, bikin automation baru, DM, insight, dan jam terbaik belum ada di app. Path API-nya belum terkonfirmasi. | Replying to comments, new automations, DMs, insights and best times aren't in the app yet. Their API paths aren't confirmed.
Terapkan ke semua video serupa | Apply to all similar videos
Pakai contoh: | Use example:
Abu | Gray
Lavender | Lavender
Pink | Pink
Mint | Mint
Sky | Sky
Peach | Peach
Lemon | Lemon
Indonesia | Indonesia
English | English
Ganti bahasa menu dan tombol. Isi yang kamu tulis nggak ikut diterjemahin. | Changes the menus and buttons. What you write yourself isn't translated.
Bantuan bahasa | Language help
Bantuan data | Data help
Bantuan modul | Module help
Kura v | Kura v
Sticky notes | Sticky notes
Tulis apa aja. | Write anything.
Nempel di sini. | It sticks here.
+ Catatan baru | + New note
Catatan baru | New note
Cari catatan… | Search notes…
Disematkan | Pinned
Sematkan | Pin
Lepas sematan | Unpin
Hapus catatan | Delete note
Catatan dihapus | Note deleted
Belum ada catatan | No notes yet
Tap + Catatan baru buat mulai nulis. | Tap + New note to start writing.
Nggak ketemu | No matches
Tulis di sini… | Write here…
Warna kertas | Paper color
☐ Checklist | ☐ Checklist
• Poin | • Bullet
Hapus | Delete
kata | words
Dibuat oleh | Created by
Barusan | Just now
Kemarin | Yesterday
Habit (sekali sehari) | Habit (once a day)
Batas (jangan lewat) | Limit (stay under)
Mingguan (x per minggu) | Weekly (x per week)
Angka (berat, langkah…) | Number (weight, steps…)
Timer (menit) | Timer (minutes)
Mood (1–5) | Mood (1–5)
Jurnal harian | Daily journal
Target per minggu | Goal per week
Batas harian | Daily limit
Target (opsional) | Goal (optional)
Target menit | Minute goal
Udah hari ini? | Done today?
Tandai beres | Mark done
Beres ✓ | Done ✓
Batalin | Undo
Lewat batas | Over the limit
Masih aman | Still under
minggu ini | this week
Catat angka | Log a number
Riwayat | History
Mulai | Start
Stop | Stop
menit | min
Lagi jalan… | Running…
Gimana mood lo hari ini? | How's your mood today?
Tulis jurnal hari ini… | Write today's journal…
Maskot | Mascot
Maskot yang jalan di bawah halaman | The mascot walking at the bottom of pages
Kura (kura-kura) | Kura (turtle)
Jadiin maskot | Set as mascot
Udah jadi maskot | Already the mascot
Maskot diganti | Mascot changed
Gender | Gender
Cowok | Male
Cewek | Female
Badan | Body
Wajah | Face
Rambut | Hair
Atasan | Top
Bawahan | Bottom
Sepatu | Shoes
Aksesoris | Accessories
Kepala | Head
Kacamata | Glasses
Leher | Neck
Tangan | Hand
Warna kulit | Skin tone
Gaya rambut | Hairstyle
Warna rambut | Hair color
Mata | Eyes
Alis | Brows
Mulut | Mouth
Kumis & jenggot | Facial hair
Model atasan | Top style
Warna atasan | Top color
Model bawahan | Bottom style
Warna bawahan | Bottom color
Model sepatu | Shoe style
Warna sepatu | Shoe color
Acak | Random
Nggak ada | None
Pengingat | Reminders
+ Pengingat baru | + New reminder
Pengingat baru | New reminder
Teks pengingat | Reminder text
mis. Minum air | e.g. Drink water
Hari | Days
Kirim ke Calendar biar ada notif | Send to Calendar for notifications
Pengingat muncul di app pas lo buka Kura. Biar HP ngasih notif walau app ditutup, kirim ke Calendar. | Reminders show in the app when you open Kura. For phone notifications even when it's closed, send them to Calendar.
Waktunya! | It's time!
Oke, beres | Okay, done
Nanti | Later
Stiker | Stickers
Koleksi stiker | Sticker collection
Dapet tiap 7 hari berturut-turut. | Earned every 7 days in a row.
Stiker baru! | New sticker!
Belum kebuka | Locked
Mode fokus | Focus mode
Satu-satu. | One at a time.
Pelan tapi beres. | Slow but done.
Lewati | Skip
Beres | Done
Semua beres hari ini. | Everything's done today.
Timer fokus | Focus timer
Ringkasan minggu | Weekly recap
Minggu lo, | Your week,
versi komik. | comic edition.
Hari paling rajin | Best day
Streak terpanjang | Longest streak
Post terjadwal | Scheduled posts
Lanjut terus minggu depan! | Keep it going next week!
Fokus | Focus
Belah samping | Side part
Berantakan | Messy
Biasa | Normal
Blus | Blouse
Botak | Bald
Brewok | Full beard
Bulat | Round
Bulat besar | Big round
Bunga | Flower
Cambang | Sideburns
Celana panjang | Pants
Celana pendek | Shorts
Cemas | Worried
Cepak | Buzz cut
Dasi | Tie
Dasi kupu | Bow tie
Datar | Flat
Gelang | Bracelet
Jabrik | Spiky
Jaket | Jacket
Jam + gelang | Watch + bracelet
Jam tangan | Watch
Jas | Suit
Jenggot dagu | Goatee
Kacamata hitam | Sunglasses
Kaget | Surprised
Kalung | Necklace
Kaos | T-shirt
Kaos belang | Striped tee
Kaos singlet | Tank top
Kargo | Cargo
Kedip | Wink
Kemeja | Shirt
Keriting | Curly
Ketawa | Laugh
Kotak | Square
Kumis | Mustache
Kuncir | Ponytail
Kuncir dua | Twin tails
Kuping kucing | Cat ears
Kupluk | Beanie
Mahkota | Crown
Marah | Angry
Melet | Tongue out
Merem | Closed
Ngantuk | Sleepy
Nyengir | Grin
Panjang | Long
Panjang ikal | Long wavy
Pendek | Short
Penutup mata | Eye patch
Pita | Bow
Rok | Skirt
Rok panjang | Long skirt
Sanggul | Bun
Sedih | Sad
Senang | Happy
Senyum | Smile
Senyum miring | Smirk
Sweter | Sweater
Syal | Scarf
Tas selempang | Sling bag
Tebal | Thick
Tipis | Thin
Titik | Dot
Topi | Cap
Arang | Charcoal
Biru | Blue
Cokelat | Brown
Cokelat tua | Dark brown
Gelap tua | Deepest
Hijau | Green
Hitam | Black
Kuning | Yellow
Langsat | Fair
Merah | Red
Oranye | Orange
Pirang | Blonde
Putih | White
Sawo | Tan
Sedang | Medium
Ungu | Purple
Sen | Mon
Sel | Tue
Rab | Wed
Kam | Thu
Jum | Fri
Sab | Sat
Min | Sun
Tiap hari | Every day
Kura-kura | Turtle
Tracker custom baru | + New custom tracker
+ Tracker custom baru | + New custom tracker
Papan | Board
Rencana makan | Food plans
Nggak ada bangku | No bench
Nggak ada palang pull-up | No pull-up bar
Nggak ada resistance band | No resistance band
Belum ada obat atau suplemen. Tambah satu di bawah, nanti muncul di sini tiap hari. | No medicine or supplements yet. Add one below and it shows up here every day.
Mulai latihan | Start workout
Tap + Ide baru buat nambah | Tap + New idea to add one
Besok | Tomorrow
Lunas semua | All settled
diganti | swapped
Web app di iPhone nggak bisa bunyi sendiri, jadi Kura nyerahin jadwal lo ke app Calendar. Calendar bakal ngingetin tiap jam minum obat, walau Kura ditutup. | Web apps on iPhone can't ring by themselves, so Kura hands your schedule to the Calendar app. Calendar then alerts you at each dose time, even when Kura is closed.
Atur | Settings
Buat | Make
Catatan revisi: ubah hanya yang lo sebut. | Revision notes: change only what you mention.
VO + naskah jadi brief lengkap buat bikin video pakai skill. | VO + script become a full brief for making the video with the skill.
Warna hook | Hook color
dari skill lo. | from your skill.
+ dari Produksi video | + from Video production
+ dari Revisi | + from Revision
Rutinitas pagi | Morning routine
Rutinitas malam | Night routine
Bantuan data | Data help
Jangan lupa, | Don't forget,
gue ingetin. | I'll remind you.
Tiap hari | Every day
stiker | stickers
hari | days
Isi teks pengingat dulu | Enter the reminder text first
Belum ada pengingat | No reminders yet
Tap + Pengingat baru. | Tap + New reminder.
Streak sekarang | Current streaks
Buka | Open
target harian beres | daily goals done
Minggu yang mantap! | What a week!
Lumayan, tinggal dikit lagi. | Not bad, almost there.
Pelan-pelan, minggu depan bisa. | Slowly does it, next week you've got this.
Dikeluarin dari tab | Removed from tab
Keluarin | Remove
Ganti tipe bakal ngosongin riwayat tracker ini. Lanjut? | Changing the type clears this tracker's history. Continue?
Ringkasan | Recap
Kura udah kepasang di Home Screen ✓ | Kura is installed on your Home Screen ✓
Tap sekali lagi buat hapus semuanya | Tap again to erase everything
Penyimpanan aman dari pembersihan otomatis ✓ | Storage protected from automatic cleanup ✓
disembunyiin | hidden
username belum diisi | no username yet
asli: | original:
Hapus catatan? | Delete note?
Hapus karakter? | Delete character?
Ini hari lo. | Here's your day.
Bikin kebiasaan | Build habits
File itu bukan backup Kura | That file isn't a Kura backup
Beranda | Home
Pribadi | Personal
Alat | Tools
Game | Games
Hidupmu. | Your life.
Semua di satu tempat. | All in one place.
Alat lo. | Your tools.
Bikin sendiri. | Make your own.
Game. | Games.
Segera hadir. | Coming soon.
Belum ada game | No games yet
Game-game kecil bakal muncul di sini. Pantengin update berikutnya. | Small games will show up here. Stay tuned for the next update.
Pasang Kura di HP lo: | Install Kura on your phone:
Nanti kebuka full-screen, jalan offline, dan bisa kirim notifikasi. | It then opens full-screen, works offline and can send notifications.
Install Kura | Install Kura
Kura udah terpasang di Home Screen ✓ | Kura is installed on your Home Screen ✓
iPhone / iPad | iPhone / iPad
Android (Chrome) | Android (Chrome)
Laptop (Chrome / Edge) | Laptop (Chrome / Edge)
Mac (Safari) | Mac (Safari)
Buka di Safari (atau Chrome), tap tombol <b>Bagikan</b>, lalu pilih <b>Tambah ke Layar Utama</b>. | Open it in Safari (or Chrome), tap <b>Share</b>, then choose <b>Add to Home Screen</b>.
Tap menu <b>⋮</b> di pojok kanan atas, lalu pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke Layar utama</b>. | Tap the <b>⋮</b> menu at the top right, then choose <b>Install app</b> or <b>Add to Home screen</b>.
Tap menu <b>≡</b>, pilih <b>Tambahkan halaman ke</b>, lalu <b>Layar Utama</b>. | Tap the <b>≡</b> menu, choose <b>Add page to</b>, then <b>Home screen</b>.
Klik ikon <b>Instal</b> di ujung kanan kolom alamat, atau menu <b>⋮</b> lalu <b>Instal Kura</b>. | Click the <b>Install</b> icon at the right end of the address bar, or the <b>⋮</b> menu then <b>Install Kura</b>.
Di menu bar, pilih <b>File</b> lalu <b>Tambahkan ke Dock</b>. | In the menu bar, choose <b>File</b> then <b>Add to Dock</b>.
Firefox belum bisa pasang web app. Buka Kura di Chrome, Edge, atau Safari. | Firefox can't install web apps yet. Open Kura in Chrome, Edge or Safari.
Tema | Theme
Bentuk kotak, pola latar, dan efek tap/ketik ikut tema. | Box shapes, background pattern and tap/typing effects follow the theme.
Posting · kunci pemilik | Posting · owner key
Posting ke Tebar dan upload video cuma jalan kalau kunci ini cocok dengan yang di server. Isi sekali di HP lo. | Posting to Tebar and uploading videos only work when this key matches the one on the server. Enter it once on your phone.
Tempel kunci pemilik | Paste the owner key
Bantuan & masukan | Help & feedback
Laporkan bug | Report a bug
Usulkan fitur | Suggest a feature
Reset tampilan ke default | Reset look to default
Tema, warna, tab, nama modul, dan judul balik ke awal. Data lo nggak dihapus. | Theme, colors, tabs, module names and titles go back to the start. Your data stays.
Tampilan balik ke default ✓ | Look reset to default ✓
Usulan | Idea
Apa yang salah? Langkahnya gimana? | What went wrong? What were the steps?
Fitur apa yang lo mau? | What feature do you want?
Contoh: pas buka Catatan lalu tap Simpan, layarnya kosong. | Example: when I open Notes and tap Save, the screen goes blank.
Contoh: bisa ekspor catatan ke PDF. | Example: export notes to PDF.
Email lo (opsional, buat dibalas) | Your email (optional, for a reply)
Mengirim… | Sending…
Info versi app dan jenis perangkat ikut terkirim biar gampang dicek. | The app version and device type are sent too, to make checking easier.
Tulis sedikit lebih detail ya | Add a bit more detail
Makasih! Masukan lo terkirim ✓ | Thanks! Your feedback was sent ✓
Gagal kirim. Cek koneksi lalu coba lagi. | Couldn't send. Check your connection and try again.
Dihapus | Deleted
Urungkan | Undo
Dibalikin ✓ | Restored ✓
Tanya Avatar | Ask Avatar
Cari apa aja, atau ketik perintah | Search anything, or type a command
Nggak ketemu apa-apa | Nothing found
Coba ketik | Try typing
tambah catatan beli susu | add note buy milk
ingetin meeting jam 3 sore | remind me meeting at 3 pm
Bikin pengingat | Create reminder
Tambah ide | Add idea
Bikin catatan | Create note
Pengingat dibuat | Reminder created
Ide ditambah ✓ | Idea added ✓
Catatan dibuat ✓ | Note created ✓
Catatan kosong | Empty note
Tema, bahasa, tab, backup | Theme, language, tabs, backup
Postingan | Post
Karakter | Character
Tool baru | New tool
+ Tool baru | + New tool
Tool ditambah ✓ | Tool added ✓
Tracker / checklist / timer | Tracker / checklist / timer
Hitung, centang, catat angka, atau stopwatch | Count, tick, log numbers or use a stopwatch
Link ke web atau app | Link to a website or app
Buka situs atau app favorit sekali tap | Open a favourite site or app in one tap
Pasang modul yang ada | Add an existing module
Grafik jadwal | Schedule charts
Rentang | Range
Bulan ini | This month
Selesai per hari (%) | Done per day (%)
Jadwal minggu ini | This week's schedule
rata-rata | average
Jarang | Rarely
Rutin | Regular
Seberapa rutin tiap tracker | How regular each tracker is
Bikin tracker dulu biar grafiknya muncul. | Create a tracker first to see the charts.
Ditulis ✓ | Written ✓
mis. Minum air, Baca buku, Stretching | e.g. Water, Reading, Stretching
mis. Toner | e.g. Toner
mis. Tabungan | e.g. Savings
Nama teman | Friend's name
Mode kustom: tap ikon pensil buat ganti judul | Custom mode: tap the pencil icon to change a title
Keuangan | Finance
Uang lo, | Your money,
kelihatan jelas. | crystal clear.
Masuk | In
Keluar | Out
Sisa bulan ini | Left this month
Pengeluaran per hari | Spending per day
Per kategori | By category
Transaksi | Transactions
Belum ada transaksi | No transactions yet
Tap tombol di bawah buat mulai catat. | Tap the button below to start logging.
Catat transaksi | Log a transaction
Edit transaksi | Edit transaction
Pemasukan | Income
Jumlah | Amount
Kategori | Category
Tanggal | Date
mis. Kopi pagi | e.g. Morning coffee
Isi jumlahnya dulu | Enter the amount first
Makan | Food
Transport | Transport
Tagihan | Bills
Belanja | Shopping
Hiburan | Fun
Kesehatan | Health
Lainnya | Other
Sampingan | Side income
Hadiah | Gift
Ganti mata uang | Change currency
Mata uang | Currency
Atau ketik sendiri | Or type your own
Hitung mundur | Countdown
Hari penting, | Big days,
makin dekat. | getting closer.
Hitung mundur baru | New countdown
Edit hitung mundur | Edit countdown
Nama acara | Event name
mis. Liburan ke Bali | e.g. Trip to Bali
Ulang tiap tahun | Repeat every year
Isi nama acaranya dulu | Enter the event name first
Hari ini! | Today!
hari lagi | days to go
hari lalu | days ago
Pomodoro | Pomodoro
Fokus dulu, | Focus first,
istirahat kemudian. | rest later.
Istirahat pendek | Short break
Istirahat panjang | Long break
Istirahat panjang tiap (sesi) | Long break every (sessions)
Atur menit | Set minutes
Lanjut otomatis ke sesi berikutnya | Auto-start the next session
Jeda | Pause
sesi fokus | focus sessions
Tugas sekarang | Current task
Balik fokus | Back to focus
Waktunya istirahat | Break time
Main bentar, | Play a bit,
otak seger lagi. | fresh mind again.
Sortir Air | Water Sort
Baut Warna | Color Bolts
Satu Garis | One Line
Ular | Snake
Tuang warna sampai rapi | Pour until each tube is one color
Susun mur sewarna | Stack nuts by color
Gabung angka sampai 2048 | Merge numbers up to 2048
Lewati semua kotak sekali | Visit every square once
Makan, tumbuh, jangan nabrak | Eat, grow, don't crash
Level | Level
Rekor | Best
Link game | Game links
game web favorit lo | your favourite web games
Link game baru | New game link
Edit link game | Edit game link
mis. Wordle | e.g. Wordle
Isi nama dan link yang diawali https:// | Enter a name and a link starting with https://
Level beres! | Level cleared!
Ulang | Restart
Main lagi | Play again
Nggak bisa gerak lagi. | No moves left.
Geser ke atas, bawah, kiri, atau kanan | Swipe up, down, left or right
Tarik dari kotak bulat, lewati semua kotak hijau sekali. | Drag from the round square and pass every green square once.
Geser buat belok | Swipe to turn
Tap buat lihat contohnya, lalu tambahin ke tab | Tap to see an example, then add it to the tab
Penghitung | Counter
Kebiasaan harian | Daily habit
Target mingguan | Weekly goal
Batasi | Limit
Stopwatch | Stopwatch
Mood | Mood
Udah ada | Already added
+ Tambah | + Add
Pasang modul lain | Add other modules
Catat pemasukan & pengeluaran, lihat sisa uang per bulan. | Log income and expenses and see what's left each month.
Timer fokus dan istirahat, menitnya bisa lo atur. | Focus and break timer with minutes you set.
Berapa hari lagi ke liburan, ulang tahun, atau deadline. | Days until a trip, a birthday or a deadline.
Tambah +1 tiap kali, misalnya gelas air atau push-up. | Add +1 each time, like glasses of water or push-ups.
Daftar yang dicentang tiap hari, misalnya belanja atau rutinitas pagi. | A list you tick every day, like shopping or a morning routine.
Satu centang sehari, lihat streak-nya. | One tick a day, watch the streak grow.
Berapa kali seminggu, misalnya gym 3x. | Times per week, like gym 3x.
Jaga biar nggak lewat batas, misalnya kopi maks 2. | Stay under a limit, like max 2 coffees.
Berat badan, langkah, atau angka apa aja per hari. | Weight, steps or any number per day.
Catat berapa menit lo ngerjain sesuatu. | Log how many minutes you spent on something.
Nilai mood lo 1–5 tiap hari. | Rate your mood 1–5 every day.
Tulis satu catatan singkat tiap hari. | Write one short note every day.
Gym | Gym
Kopi | Coffee
Berat badan | Weight
Belajar | Study
Jurnal | Journal
cangkir | cups
Profil | Profile
Minimal | Minimal
Papan kapur | Chalkboard
Ingat | Remind
semua di satu tempat | all in one place
Terbaik | Best
Waktu | Time
Tabung | Tube
koin | coins
Belanja baju avatar | Shop avatar outfits
Fruit Chop | Fruit Chop
Potong buahnya, hindari bom | Slice the fruit, dodge the bombs
Buka di tab baru | Open in a new tab
Level beres! +10 koin | Level cleared! +10 coins
Rencana | Plan
Koin kurang | Not enough coins
Main game buat dapet koin. | Play games to earn coins.
Tap lagi buat beli | Tap again to buy
Kebeli! | Bought!
Barang berlogo koin bisa dibeli | Items with a coin tag can be bought
Semua tracker beres! +15 koin | All trackers done! +15 coins
Ringkasan hari ini | Today at a glance
Tampilkan cuaca di sini | Show the weather here
Ngambil cuaca… | Getting the weather…
Keluar kemarin | Spent yesterday
Cerah | Clear
Berawan | Cloudy
Berkabut | Foggy
Hujan | Rain
Salju | Snow
Badai | Storm
Perangkat ini nggak bisa kasih lokasi | This device can't share its location
Izin lokasi ditolak. Cuaca nggak bisa ditampilkan. | Location permission denied. The weather can't be shown.
Backup siap ✓ | Backup ready ✓
Backup otomatis aktif ✓ | Auto backup on ✓
Backup terakhir | Last backup
Belum pernah backup | Never backed up
Ingetin backup tiap minggu | Remind me to back up weekly
Ganti folder backup otomatis | Change auto-backup folder
Backup otomatis ke folder di perangkat | Auto backup to a folder on this device
Tiap minggu Kura nyimpen file backup baru ke folder itu waktu app dibuka. | Every week Kura saves a new backup file to that folder when the app opens.
Di iPhone, backup otomatis ke folder belum bisa dari web app. Kura bakal ngingetin tiap minggu, tinggal tap Backup lalu simpan ke Files atau iCloud Drive. | On iPhone, web apps can't back up to a folder automatically yet. Kura reminds you every week; tap Back up and save it to Files or iCloud Drive.
Backup sekarang | Back up now
Udah seminggu belum backup. | It's been a week since your last backup.
Data Kura cuma ada di HP ini. | Kura's data only lives on this phone.
Chalkboard | Chalkboard
Tracker & link | Trackers & links
Fitur | Features
Tracker kosong | Blank tracker
Mulai dari nol: pilih tipe, target, dan warna sendiri. | Start from scratch: pick the type, target and color yourself.
Pilih tipe | Pick a type
Atur target | Set a target
Pilih warna | Pick a color
lihat contohnya | see examples
Catat berapa menit lo ngerjain sesuatu, ada stopwatch-nya. | Log how many minutes you spent on something, with a stopwatch.
Jadwal latihan, set, dan riwayat tiap sesi. | Workout plan, sets and history for each session.
Rencana makan harian dan daftar belanja. | Daily meal plan and shopping list.
Jadwal obat dan suplemen, dicentang tiap diminum. | Medicine and supplement schedule, ticked each time you take one.
Rutinitas skincare pagi dan malam. | Morning and evening skincare routine.
Semua tracker custom lo dalam satu daftar. | All your custom trackers in one list.
Bagi gaji ke pos-pos sebelum habis. | Split your salary into categories before it's gone.
Patungan: hitung siapa bayar berapa. | Split a bill: who pays how much.
Bikin brief video dan naskah dari VO. | Build video briefs and scripts from a voice-over.
Jadwal dan antrean posting ke IG, TikTok, YouTube. | Schedule and queue posts to IG, TikTok and YouTube.
Papan ide: tarik ide dari catatan ke rencana. | Idea board: move ideas from notes into plans.
Catatan cepat dengan warna dan pin. | Quick notes with colors and pins.
Bikin dan dandanin avatar lo, beli baju pakai koin. | Build and dress your avatar, buy outfits with coins.
Game kecil buat istirahat, dapat koin tiap menang. | Small games for a break, earn coins for every win.
Pengingat dengan jam dan hari, bisa sekali atau berulang. | Reminders with a time and days, one-off or repeating.
Ringkasan mingguan dengan grafik sederhana. | Weekly summary with simple charts.
Push day · 45 menit | Push day · 45 min
Pull day | Pull day
Sarapan · oatmeal | Breakfast · oatmeal
Makan siang · ayam + nasi | Lunch · chicken + rice
Makan malam · sup | Dinner · soup
Pagi · cleanser | Morning · cleanser
Pagi · sunscreen | Morning · sunscreen
Malam · serum | Evening · serum
Ide konten minggu depan | Content idea for next week
Series baru | New series
Beli susu, bayar listrik… | Buy milk, pay the bill…
Brief | Brief
VO + naskah jadi brief lengkap… | VO + script turned into a full brief…
Tabungan | Savings
Per orang | Per person
Total | Total
Meeting · 15:00 | Meeting · 3:00 PM
Minum obat · 20:00 | Take medicine · 8:00 PM
5 dari 7 hari | 5 of 7 days
Vitamin D · 08:00 | Vitamin D · 8:00 AM
Omega-3 · 20:00 | Omega-3 · 8:00 PM
Instagram · 19:00 | Instagram · 7:00 PM
TikTok · 18:00 | TikTok · 6:00 PM
Ketemu klien, presentasi lancar… | Met the client, presentation went well…
Warna tema ini | Colors for this theme
Latar | Background
Kartu | Card
Teks kartu | Card text
Balikin warna tema | Reset theme colors
Reset | Reset
Garis & glow | Lines & glow
Aksen tombol | Button accent
Bayangan | Shadow
Tampilan avatar | Avatar view
Full badan | Full body
Kepala aja | Head only
Tap avatar: full badan loncat sambil angkat tangan, kepala aja ganti ekspresi. | Tap the avatar: full body jumps with arms up, head only changes expression.
Gaya komponen | Component style
Kalem | Calm
Tombol, switch, centang, dan tab pakai efek gambar tangan Sakuga. | Buttons, switches, checkboxes and tabs use Sakuga's hand-drawn effects.
Tiap komponen punya efek Aura Clash sendiri: tombol impact, switch flash-step, centang perisai pecah, tab tebasan energi, ketik percikan. | Each control gets its own Aura Clash effect: impact buttons, flash-step switches, shattering-guard checkboxes, energy-slash tabs, sparks while typing.
Tanpa efek. Cuma gerak halus seperlunya. | No effects. Only gentle motion where needed.
Backup otomatis harian | Daily auto backup
Salinan 7 hari terakhir disimpan di HP ini | Copies of the last 7 days are kept on this device
Sync Google | Google sync
Opsional. Data disimpan di folder app tersembunyi di Google Drive lo sendiri, cuma Kura yang bisa baca. Bisa juga dikunci pakai sandi. Tanpa login pun Kura tetap jalan seperti biasa. | Optional. Data is stored in a hidden app folder in your own Google Drive that only Kura can read. You can also lock it with a passphrase. Without signing in, Kura works as usual.
Tap lagi buat pulihkan | Tap again to restore
Data dipulihkan ✓ | Data restored ✓
Gagal memulihkan | Couldn't restore
Tap lagi buat putusin | Tap again to disconnect
Google diputus. Data di HP tetap ada. | Google disconnected. Data on this device stays.
Kunci data pakai sandi | Lock data with a passphrase
Data di Google bakal diacak pakai sandi ini (AES-256). Tanpa sandi, isinya nggak kebaca, termasuk oleh Google. Sandi cuma disimpan di perangkat lo. Kalau lupa, data di Google nggak bisa dibuka (data di HP tetap aman). | Data in Google gets encrypted with this passphrase (AES-256). Without it nobody can read it, Google included. The passphrase stays only on your devices. If you forget it, the Google copy can't be opened (data on this device stays safe).
Sandi baru (min. 8 huruf) | New passphrase (min. 8 characters)
Simpan sandi | Save passphrase
Hapus sandi | Remove passphrase
Sandi minimal 8 huruf | Passphrase needs at least 8 characters
Data dikunci ✓ | Data locked ✓
Sandi dihapus | Passphrase removed
Login pakai akun Google biar data Kura ikut di semua perangkat lo dan otomatis kesimpen. Nggak wajib. | Sign in with Google so your Kura data follows you to every device and saves automatically. Optional.
Sambungin Google | Connect Google
belum pernah | never
Tersambung | Connected
Sync terakhir | Last sync
ada perubahan belum kekirim | changes not sent yet
Dikunci pakai sandi | Locked with a passphrase
Belum dikunci sandi | Not locked with a passphrase
Sync sekarang | Sync now
Ganti sandi | Change passphrase
Kunci pakai sandi | Lock with passphrase
Putusin Google | Disconnect Google
Perubahan otomatis dikirim tiap beberapa detik. Kalau izin Google kedaluwarsa, muncul tombol ☁ Sync buat sambung lagi sekali tap. | Changes are sent automatically every few seconds. If Google access expires, a ☁ Sync button appears so you can reconnect in one tap.
Belum ada salinan. Dibuat otomatis waktu lo ngubah data. | No copies yet. They're made automatically when you change data.
sebelum sync | before sync
Pulihkan | Restore
Tersambung ke Google ✓ | Connected to Google ✓
Data terbaru dari Google dimuat ✓ | Latest data from Google loaded ✓
Data mana yang dipakai? | Which data should Kura use?
Di Google ada data Kura yang disimpan | Google has Kura data saved on
Pilih satu. Yang nggak dipilih bakal ketimpa (snapshot lokal tetap ada di Settings). | Pick one. The other gets overwritten (local snapshots stay in Settings).
Pakai data dari Google | Use data from Google
Pakai data HP ini | Use this device's data
Data dari Google dimuat ✓ | Data from Google loaded ✓
Gagal ambil data dari Google | Couldn't get data from Google
Data HP ini disimpan ke Google ✓ | This device's data saved to Google ✓
Gagal simpan ke Google | Couldn't save to Google
Data di Google dikunci sandi | Google data is locked
Masukin sandi yang lo pakai di perangkat lain. | Enter the passphrase you used on your other device.
Buka | Unlock
Sandi salah | Wrong passphrase
Login Google belum disetel di server | Google sign-in isn't set up on the server yet
Gagal nyambung ke Google | Couldn't connect to Google
Sync selesai ✓ | Sync done ✓
Gagal sync | Sync failed
Sync ke Google | Sync to Google
`;

// Pola buat teks yang ada angkanya. [regex-id, ganti-en] dan [regex-en, ganti-id].
const TO_EN = [
  ...LMS_TO_EN, // KURI PATCH
  [/^\+ Tambah ke Beranda · (\d+)$/, '+ Add to Home · $1'], [/^jam terbaik (.+)$/, 'best times $1'], [/^(\d+) kali seminggu\. Slot berikutnya:$/, '$1 times a week. Next slot:'],
  [/^(\d+) ide$/, '$1 ideas'], [/^(\d+)\/(\d+) kali$/, '$1/$2 times'],
  [/^(\d+) catatan$/, '$1 notes'], [/^Terjadwal · (\d+)$/, 'Scheduled · $1'], [/^(\d+) menit lalu$/, '$1 min ago'], [/^(\d+) jam lalu$/, '$1 h ago'],
  [/^Kura v([\d.]+) · local-first · dibikin buat satu orang$/, 'Kura v$1 · local-first · made for one person'], [/^Tab bar · (\d+) tampil \(maks 6\)$/, 'Tab bar · $1 shown (max 6)'],
  [/^Pagi(, .+)?\.$/, 'Good morning$1.'], [/^Siang(, .+)?\.$/, 'Good afternoon$1.'], [/^Malem(, .+)?\.$/, 'Good evening$1.'], [/^Begadang nih(, .+)?\.$/, 'Up late$1.'],
  [/^(\d+) hari berturut-turut$/, '$1 days in a row'], [/^(\d+) dari (\d+)$/, '$1 of $2'], [/^(\d+) stiker\.$/, '$1 stickers.'], [/^(\d+) hari$/, '$1 days'],
  [/^Tab bar · (\d+) tampil \(maks 6\)$/, 'Tab bar · $1 shown (max 6)'], [/^(\d+)\/(\d+) minggu ini$/, '$1/$2 this week'], [/^(\d+)\/(\d+) menit( ▶)?$/, '$1/$2 min$3'], [/^(.+): (\d+) (.+) lagi hari ini\.$/, '$1: $2 $3 left today.'], [/^(.+) belum diisi hari ini\.$/, "$1 isn't filled in today."], [/^(\d+) \/ (\d+) hari$/, '$1 / $2 days'],
];
const TO_ID = [
  ...LMS_TO_ID, // KURI PATCH
  [/^for (.+)$/, 'buat $1'],
  [/^Tomorrow · in (\d+) days?$/, 'Besok · $1 hari lagi'], [/^in (\d+) days?( · .+)?$/, '$1 hari lagi$2'], [/^(\d+)\/(\d+) today$/, '$1/$2 hari ini'], [/^(.+) • ~?(\d+) min$/, '$1 • ~$2 menit'], [/^(Morning|Night) routine • (.+)$/, (m, a, b) => (a === 'Morning' ? 'Rutinitas pagi' : 'Rutinitas malam') + ' • ' + b], [/^Every (\d+) weeks$/, 'Tiap $1 minggu'],
  [/^Good morning(, .+)?\.$/, 'Pagi$1.'], [/^Good afternoon(, .+)?\.$/, 'Siang$1.'], [/^Good evening(, .+)?\.$/, 'Malem$1.'], [/^Up late(, .+)?\.$/, 'Begadang nih$1.'],
  [/^(\d+) ideas?$/, '$1 ide'], [/^(\d+)\/(\d+) times$/, '$1/$2 kali'], [/^(\d+) \/ (\d+) times$/, '$1 / $2 kali'], [/^(\d+) \/ (\d+) done( ✓)?$/, '$1 / $2 beres$3'],
  [/^(\d+)\/(\d+) glasses$/, '$1/$2 gelas'], [/^(\d+) \/ (\d+) glasses( ✓)?$/, '$1 / $2 gelas$3'], [/^of (\d+) (.+)$/, 'dari $1 $2'],
  [/^(.+): goal reached!$/, '$1: target kecapai!'], [/^(.+): (\d+) (.+) to go today\.$/, '$1: $2 $3 lagi hari ini.'],
  [/^Kura is installed on your Home Screen ✓$/, 'Kura udah kepasang di Home Screen ✓'], [/^Tap again to erase everything$/, 'Tap sekali lagi buat hapus semuanya'], [/^Storage protected from automatic cleanup ✓$/, 'Penyimpanan aman dari pembersihan otomatis ✓'], [/^Kura v([\d.]+) · local-first · made for one person$/, 'Kura v$1 · local-first · dibikin buat satu orang'], [/^(\d+) \/ (\d+) times( ✓)?$/, '$1 / $2 kali$3'],
  [/^(\d+) exercises • ~(\d+) min$/, '$1 gerakan • ~$2 menit'], [/^~(\d+) min$/, '~$1 menit'], [/^(.+) owed$/, '$1 belum dibayar'],
];

const ID2EN = new Map(), EN2ID = new Map();
for (const line of PAIRS.split('\n')) {
  const i = line.indexOf(' | '); if (i < 0) continue;
  const a = line.slice(0, i).trim(), b = line.slice(i + 3).trim(); if (!a || !b) continue;
  if (!ID2EN.has(a)) ID2EN.set(a, b);
  if (!EN2ID.has(b) && b !== a) EN2ID.set(b, a);
}

let current = 'id';
export const setLang = (l) => {
  current = l === 'en' ? 'en' : 'id';
  if (typeof document !== 'undefined') document.documentElement.lang = current;
};
export const getLang = () => current;

// Terjemahkan satu teks utuh (spasi di pinggir dipertahankan).
export function trText(s) {
  if (!s || typeof s !== 'string') return s;
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); const core = m[2]; if (!core || !/[A-Za-z]/.test(core)) return s;
  const map = current === 'en' ? ID2EN : EN2ID;
  let out = map.get(core);
  if (out === undefined) {
    for (const [re, rep] of current === 'en' ? TO_EN : TO_ID) if (re.test(core)) { out = core.replace(re, rep); break; }
  }
  if (out === undefined && /\s[·•]\s/.test(core)) {
    // teks gabungan ("Hari ini · 7:00 PM · video"): terjemahkan per potongan
    const parts = core.split(/(\s[·•]\s)/); let changed = false;
    const res = parts.map((x, i) => { if (i % 2) return x; const y = trText(x); if (y !== x) changed = true; return y; });
    if (changed) out = res.join('');
  }
  return out === undefined ? s : m[1] + out + m[3];
}
// t('Simpan') dipakai kode lama; tetap jalan.
export const t = (s, vars) => {
  let out = trText(s);
  if (vars) out = out.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return out;
};

const ATTRS = ['placeholder', 'aria-label', 'label', 'title', 'done-label', 'text'];
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);
export function translateTree(rootNode) {
  const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n = walker.currentNode;
  while (n) {
    if (n.nodeType === 3) { const v = n.nodeValue, t2 = trText(v); if (t2 !== v) n.nodeValue = t2; }
    else if (n.nodeType === 1) {
      // atribut (placeholder, aria-label, dst) selalu diterjemahkan, walau isi elemennya data-notr / textarea
      for (const a of ATTRS) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t2 = trText(v); if (t2 !== v) n.setAttribute(a, t2); }
      if (SKIP.has(n.tagName) || n.hasAttribute('data-notr')) { n = nextSkip(walker); continue; }
    }
    n = walker.nextNode();
  }
}
function nextSkip(w) { let n = w.currentNode; while (n) { if (w.nextSibling()) return w.currentNode; if (!w.parentNode()) return null; n = w.currentNode; } return null; }
// HTML → fragment yang sudah diterjemahkan (sebelum komponen Sakuga di-upgrade, jadi labelnya ikut).
export function localize(html) {
  const tpl = document.createElement('template'); tpl.innerHTML = html;
  translateTree(tpl.content);
  return tpl.content;
}
