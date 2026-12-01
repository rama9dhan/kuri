// Panel admin: kelola anggota (daftar email yang boleh masuk), kelas & pelajaran, pustaka, pengumuman, jadwal, channel.
import { save, draw, esc, page, ico, toast, go, openSheet, redrawSheet, closeSheet, skTabs, uid } from '../core.js';
import { trText } from '../i18n.js';
import { api, isAdmin, MODE, INFO, errText, uploadFile, me } from './api.js';
import { KINDS, TRACKS, TOOL_CATS, PRICES, FILE_CATS, track } from './config.js';
import { C, L, courseById, lessonsOf, cover, TYPE, LEVELS, refresh, bookCover, when, avHead, dueText } from './store.js';

const COLORS = ['#ff8fbf', '#a8d8ff', '#cee26c', '#ffd0a6', '#b8b3ff', '#a9eed3', '#fff0a0', '#ff9f80'];
const GLYPHS = ['ド', 'ア', 'ウ', 'ゲ', 'ゴ', 'ズ', '★', '!', '◆'];
const TRACK_OPTS = [['', '—'], ...TRACKS.map((t) => [t.id, t.name])];
const guard = (fn) => (p) => (isAdmin() ? fn(p) : page({ crumb: ['Admin'], back: '#/profil', title: ['Admin', 'khusus pengelola.'], body: '<div class="empty"><b>Khusus admin</b><span>Akun kamu belum punya akses admin.</span></div>' }));
async function commit(body, msg = 'Tersimpan ✓') {
  try { const c = await api.edit(body); L().cache = c; L().cacheAt = Date.now(); save(); toast(msg); draw(); return true; }
  catch (e) { toast(errText(e)); return false; }
}

/* ---------- form generik di bottom sheet ---------- */
const toLocal = (ts) => { if (!ts) return ''; const d = new Date(ts); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
export function formSheet({ title, fields, value = {}, onSave, onDelete }) {
  const v = JSON.parse(JSON.stringify(value)); let busy = false, up = null;
  const field = (f) => {
    const val = v[f.k] ?? '';
    if (f.type === 'textarea') return `<label class="field"><span class="lbl">${f.label}</span><textarea data-in="f" data-k="${f.k}" rows="${f.rows || 4}" placeholder="${esc(f.ph || '')}">${esc(val)}</textarea></label>`;
    if (f.type === 'select') return `<div class="field"><span class="lbl">${f.label}</span><div class="chips">${f.opts.map((o) => `<button class="chip ${String(val) === String(o[0]) ? 'on' : ''}" data-act="pick" data-k="${f.k}" data-v="${esc(o[0])}"${o[2] ? ' data-notr' : ''}>${esc(o[1])}</button>`).join('')}</div></div>`;
    if (f.type === 'color') return `<div class="field"><span class="lbl">${f.label}</span><div class="chips">${COLORS.map((c) => `<button class="chip c ${val === c ? 'on' : ''}" style="background:${c}" data-act="pick" data-k="${f.k}" data-v="${c}" aria-label="${c}"></button>`).join('')}</div></div>`;
    if (f.type === 'glyph') return `<div class="field"><span class="lbl">${f.label}</span><div class="chips">${GLYPHS.map((g) => `<button class="chip ${val === g ? 'on' : ''}" data-act="pick" data-k="${f.k}" data-v="${g}" data-notr>${g}</button>`).join('')}</div></div>`;
    if (f.type === 'check') return `<div class="row ffield" role="button" tabindex="0" data-act="tog" data-k="${f.k}" style="cursor:pointer"><span>${f.label}${f.hint ? `<span class="sub" style="display:block">${f.hint}</span>` : ''}</span><span class="check ${val ? 'on' : ''}"></span></div>`;
    if (f.type === 'datetime') return `<label class="field"><span class="lbl">${f.label}</span><input type="datetime-local" data-in="dt" data-k="${f.k}" value="${toLocal(val)}"></label>`;
    if (f.type === 'url') return `<label class="field"><span class="lbl">${f.label}</span><input type="url" inputmode="url" data-in="f" data-k="${f.k}" value="${esc(val)}" placeholder="${esc(f.ph || 'https://')}" autocapitalize="off"></label>
      ${f.upload ? `<div class="upl"><label class="btn sm">${ico('upload', 14, 2.4)} <span class="upt">${up != null ? `Mengunggah ${up}%` : 'Upload file'}</span><input type="file" accept="${esc(f.upload)}" data-ch="file" data-k="${f.k}" hidden ${up ? 'disabled' : ''}></label><span class="sub">${MODE === 'live' ? 'Atau tempel link YouTube / Vimeo / Google Drive / PDF.' : 'Upload butuh server. Di demo, tempel link aja.'}</span></div>` : ''}`;
    return `<label class="field"><span class="lbl">${f.label}</span><input type="text" data-in="f" data-k="${f.k}" value="${esc(val)}" placeholder="${esc(f.ph || '')}" maxlength="${f.max || 200}"></label>`;
  };
  openSheet({
    title, noSave: true,
    render: () => `${fields.filter((f) => !f.when || f.when(v)).map(field).join('')}
      <sakuga-button style="margin-top:16px" data-act="ok">${busy ? 'Menyimpan…' : 'Simpan'}</sakuga-button>
      ${onDelete ? `<sakuga-button class="danger" variant="secondary" style="margin-top:10px" data-act="drop">${v.__arm ? 'Tap lagi buat hapus' : 'Hapus'}</sakuga-button>` : ''}`,
    input: { f(el) { v[el.dataset.k] = el.value; }, dt(el) { v[el.dataset.k] = el.value ? new Date(el.value).getTime() : null; } },
    change: {
      async file(el) {
        const f = el.files?.[0], k = el.dataset.k; if (!f) return;
        try { up = 0; redrawSheet(); const url = await uploadFile(f, (p) => { up = Math.round(p); document.querySelectorAll('.upl .upt').forEach((x) => { x.textContent = `Mengunggah ${up}%`; }); }); v[k] = url; if (!v.title && fields.some((x) => x.k === 'title')) v.title = f.name.replace(/\.[^.]+$/, ''); toast('Terunggah ✓'); }
        catch (e) { toast(errText(e)); }
        up = null; redrawSheet();
      },
    },
    on: {
      pick(el) { v[el.dataset.k] = el.dataset.v; redrawSheet(); },
      tog(el) { v[el.dataset.k] = !v[el.dataset.k]; redrawSheet(); },
      async ok() {
        if (busy) return;
        const miss = fields.find((f) => f.req && !String(v[f.k] ?? '').trim()); if (miss) { toast(`Isi ${trText(miss.label).toLowerCase()} dulu`); return; }
        busy = true; redrawSheet(); delete v.__arm;
        const ok = await onSave(v); busy = false;
        if (ok !== false) closeSheet(true); else redrawSheet();
      },
      async drop() { if (!v.__arm) { v.__arm = true; redrawSheet(); return; } closeSheet(true); await onDelete(v); },
    },
  });
}

/* ---------- beranda admin ---------- */
const homeView = {
  render: guard(() => {
    const c = C();
    const rows = [['users', 'Anggota', 'Daftarkan email yang boleh masuk', '#/admin/anggota', ''], ['play', 'Kelas', 'Kelas per jalur skill, modul, pelajaran', '#/admin/kelas', c.courses.length], ['book', 'Pustaka', 'Bacaan PDF & tontonan video', '#/admin/pustaka', c.books.length],
      ['spark', 'Prompt', 'Resep prompt siap salin (Lab AI)', '#/admin/prompt', (c.prompts || []).length], ['tools', 'AI Tools', 'Direktori tools AI + tips', '#/admin/aitools', (c.aitools || []).length], ['box', 'File', 'Template, starter kit, aset, script', '#/admin/file', (c.assets || []).length],
      ['star', 'Tantangan', 'Tema mingguan buat Karya', '#/admin/tantangan', (c.challenges || []).length], ['bell', 'Pengumuman', 'Muncul di Beranda', '#/admin/pengumuman', c.anns.length], ['cal', 'Jadwal live', 'Sesi live + link meeting', '#/admin/jadwal', c.events.length], ['chat', 'Channel chat', 'Nama & akses channel', '#/admin/channel', c.channels.length]];
    return page({
      crumb: ['Admin'], back: '#/profil', title: ['Panel admin', 'atur komunitas.'], color: 'red',
      body: `<div class="card brief"><div class="lbl">Status server</div>
          <div class="brow"><i class="bic">${ico(MODE === 'live' ? 'check' : 'x', 16, 2.6)}</i><span>${MODE === 'live' ? '<b>Live.</b> Data tersimpan di server (Upstash Redis).' : '<b>Demo.</b> Data cuma di perangkat ini. Pasang server biar semua anggota lihat isi yang sama.'}</span></div>
          ${MODE === 'live' ? `<div class="brow"><i class="bic">${ico(INFO.mail ? 'check' : 'x', 16, 2.6)}</i><span>${INFO.mail ? 'Email kode masuk aktif (Resend).' : '<b>Email belum aktif.</b> Set RESEND_API_KEY & MAIL_FROM di Vercel.'}</span></div><div class="brow"><i class="bic">${ico(INFO.blob ? 'check' : 'x', 16, 2.6)}</i><span>${INFO.blob ? 'Upload video/PDF aktif (Vercel Blob).' : '<b>Upload belum aktif.</b> Sambungin Vercel Blob ke project.'}</span></div>` : ''}</div>
        <div class="menu" style="margin-top:12px">${rows.map(([i, t, d, h, n]) => `<a class="mrow" href="${h}"><span class="ico-l">${ico(i, 18)}</span><span class="grow">${t}<span class="sub" style="display:block">${d}</span></span>${n !== '' ? `<span class="st">${n}</span>` : ''}<span class="chev">›</span></a>`).join('')}</div>`,
    });
  }),
  mount() { refresh(true); },
};

/* ---------- anggota ---------- */
let mem = null, addTxt = '', addRole = 'member', memQ = '';
const loadMem = () => api.members().then((r) => { mem = r.members || []; draw(); }).catch((e) => toast(errText(e)));
const memberView = {
  render: guard(() => {
    const q = memQ.trim().toLowerCase(), list = (mem || []).filter((m) => !q || `${m.name} ${m.email}`.toLowerCase().includes(q));
    const n = (mem || []).length, pend = (mem || []).filter((m) => m.pending).length;
    return page({
      crumb: [['Admin', '#/admin'], 'Anggota'], back: '#/admin', title: null,
      body: `<div class="card"><div class="lbl">Tambah anggota</div><div class="sub" style="margin:4px 0 8px">Tempel satu atau banyak email (pisah koma, spasi, atau baris baru). Cuma email terdaftar yang bisa minta kode masuk.</div>
          <textarea data-in="add" rows="3" placeholder="dina@gmail.com, bayu@gmail.com">${esc(addTxt)}</textarea>
          <div style="margin-top:10px">${skTabs('Peran', 'role', 'v', [['member', 'Anggota'], ['mentor', 'Mentor'], ['admin', 'Admin']], addRole)}</div>
          <sakuga-button style="margin-top:12px" data-act="add">Daftarkan</sakuga-button></div>
        <div class="lbl sec">${n} terdaftar${pend ? ` · ${pend} belum pernah masuk` : ''}</div>
        <input type="search" class="srch-in" data-in="mq" placeholder="Cari nama atau email" value="${esc(memQ)}">
        ${mem ? `<div class="menu">${list.map((m) => `<div class="mrow memrow">${avHead(m.av, 34, m.name || m.email)}<span class="grow"><b data-notr>${esc(m.name || '(belum masuk)')}</b><span class="sub" style="display:block" data-notr>${esc(m.email || '')}</span></span><button class="chip" data-act="roleSheet" data-e="${esc(m.email)}">${esc({ admin: 'Admin', mentor: 'Mentor' }[m.role] || 'Anggota')}</button></div>`).join('') || '<div class="mrow muted">Nggak ada yang cocok</div>'}</div><div class="sub" style="margin:8px 4px">Tap peran buat ganti peran atau cabut akses.</div>` : '<div class="sub center" style="padding:20px">Memuat…</div>'}`,
    });
  }),
  mount() { if (isAdmin()) loadMem(); },
  input: { add(el) { addTxt = el.value; }, mq(el) { memQ = el.value; clearTimeout(memberView._t); memberView._t = setTimeout(draw, 250); } },
  on: {
    role(el) { addRole = el.dataset.v; draw(); },
    async add() {
      const emails = addTxt.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
      if (!emails.length) { toast('Tempel email dulu'); return; }
      try { const r = await api.addMembers(emails, addRole); addTxt = ''; toast(`${r.added} anggota ditambah ✓`); loadMem(); } catch (e) { toast(errText(e)); }
    },
    roleSheet(el) {
      const e = el.dataset.e, m = mem.find((x) => x.email === e); if (!m) return;
      openSheet({ title: 'Peran ' + (m.name || e), noSave: true,
        render: () => `<div class="menu">${[['member', 'Anggota', 'Nonton kelas, baca pustaka, chat'], ['mentor', 'Mentor', 'Plus nulis di channel pengumuman'], ['admin', 'Admin', 'Akses penuh panel admin']].map(([k, n, d]) => `<button class="mrow" data-act="set" data-v="${k}"><span class="grow">${n}<span class="sub" style="display:block">${d}</span></span>${m.role === k ? ico('check', 18, 2.6) : ''}</button>`).join('')}</div>
          ${e !== me()?.email ? `<sakuga-button class="danger" variant="secondary" style="margin-top:14px" data-act="revoke">${m.__arm ? 'Tap lagi buat cabut akses' : 'Cabut akses'}</sakuga-button>` : ''}`,
        on: {
          async set(b) { try { await api.setRole(e, b.dataset.v); m.role = b.dataset.v; closeSheet(); toast('Peran diganti ✓'); } catch (er) { toast(errText(er)); } },
          async revoke() { if (!m.__arm) { m.__arm = true; redrawSheet(); return; } try { await api.removeMember(e); mem = mem.filter((x) => x.email !== e); closeSheet(); toast('Akses dicabut'); } catch (er) { toast(errText(er)); } },
        } });
    },
  },
};

/* ---------- kelas ---------- */
const courseFields = [
  { k: 'title', label: 'Judul kelas', req: true },
  { k: 'desc', label: 'Deskripsi', type: 'textarea' },
  { k: 'track', label: 'Jalur skill', type: 'select', opts: TRACK_OPTS },
  { k: 'level', label: 'Level', type: 'select', opts: LEVELS.map((l) => [l, l]) },
  { k: 'color', label: 'Warna sampul', type: 'color' },
  { k: 'glyph', label: 'Simbol sampul', type: 'glyph' },
  { k: 'cover', label: 'Gambar sampul (opsional)', type: 'url', upload: 'image/*' },
  { k: 'published', label: 'Tampilkan ke anggota', type: 'check', hint: 'Matikan buat nyimpen sebagai draf' },
];
const lessonFields = [
  { k: 'title', label: 'Judul pelajaran', req: true },
  { k: 'type', label: 'Jenis', type: 'select', opts: Object.entries(TYPE).map(([k, [, n]]) => [k, n]) },
  { k: 'url', label: 'Link video / PDF', type: 'url', upload: 'video/*,application/pdf', when: (v) => v.type !== 'text' },
  { k: 'body', label: 'Isi / catatan pelajaran', type: 'textarea', rows: 6 },
  { k: 'dur', label: 'Durasi (mis. 12 mnt / 20 hlm)', max: 20 },
  { k: 'free', label: 'Preview gratis', type: 'check', hint: 'Bisa ditonton tanpa masuk (buat promosi)' },
];
const coursesView = {
  render: guard(() => page({
    crumb: [['Admin', '#/admin'], 'Kelas'], back: '#/admin', title: null,
    body: `<sakuga-button data-act="newC">+ Kelas baru</sakuga-button>
      <div class="stack" style="margin-top:14px" data-reorder="courses">${C().courses.map((c) => `<div class="swrow" data-ro-id="${esc(c.id)}"><div class="swbody"><a class="card lcard sm" href="#/admin/kelas/${esc(c.id)}">${cover(c, 'sm')}<span class="grow"><b data-notr>${esc(c.title)}</b><span class="sub">${esc(track(c.track)?.name || '—')} · ${esc(c.level || '')} · ${(c.modules || []).length} modul · ${lessonsOf(c).length} pelajaran${c.published === false ? ' · <b>draf</b>' : ''}</span></span><span class="grip" aria-hidden="true">⋮⋮</span></a></div></div>`).join('') || '<div class="empty"><b>Belum ada kelas</b><span>Bikin kelas pertama.</span></div>'}</div>
      <div class="sub" style="margin:8px 4px">Tahan & geser buat ngurutin.</div>`,
  })),
  reorder: { courses({ from, to }) { const ids = C().courses.map((c) => c.id); const [x] = ids.splice(from, 1); ids.splice(to, 0, x); commit({ op: 'reorder', col: 'courses', ids }, 'Urutan disimpan ✓'); } },
  on: { newC() { formSheet({ title: 'Kelas baru', fields: courseFields, value: { track: 'dasar', level: 'Pemula', color: COLORS[C().courses.length % COLORS.length], glyph: GLYPHS[C().courses.length % GLYPHS.length], published: true, modules: [{ id: uid(), title: 'Modul 1', lessons: [] }] }, onSave: async (v) => { v.id = 'c-' + uid(); const ok = await commit({ op: 'upsert', col: 'courses', item: v }, 'Kelas dibuat ✓'); if (ok) go('/admin/kelas/' + v.id); return ok; } }); } },
};
const saveCourse = (c, msg) => commit({ op: 'upsert', col: 'courses', item: c }, msg);
const courseEdit = {
  render: guard(({ cid }) => {
    const c = courseById(cid); if (!c) return page({ crumb: [['Admin', '#/admin'], ['Kelas', '#/admin/kelas'], '…'], back: '#/admin/kelas', title: null, body: '<div class="empty"><b>Kelas nggak ketemu</b></div>' });
    return page({
      crumb: [['Admin', '#/admin'], ['Kelas', '#/admin/kelas'], c.title], back: '#/admin/kelas', title: null,
      body: `<button class="card lcard" data-act="editC" style="width:100%;text-align:left">${cover(c, 'md')}<span class="grow"><span class="lc-top"><span class="tag">${esc(c.level || '')}</span>${c.published === false ? '<span class="tag draft">Draf</span>' : ''}</span><b data-notr>${esc(c.title)}</b><span class="sub clamp2" data-notr>${esc(c.desc || 'Tanpa deskripsi')}</span><span class="sub">${ico('pencil', 12)} Tap buat ubah info kelas</span></span></button>
        ${(c.modules || []).map((m, mi) => `<div class="lbl sec row"><span>Modul ${mi + 1} · <span data-notr>${esc(m.title)}</span></span><span><button class="link sm" data-act="editM" data-m="${mi}">Ubah</button></span></div>
          <div class="menu" data-reorder="les" data-rg="${mi}">${(m.lessons || []).map((l, li) => `<div class="swrow" data-ro-id="${esc(l.id)}"><div class="swbody"><button class="mrow lrow" data-act="editL" data-m="${mi}" data-l="${li}"><span class="lr-ic">${ico((TYPE[l.type] || TYPE.text)[0], 15, 2.2)}</span><span class="grow"><span class="lr-t" data-notr>${esc(l.title)}</span><span class="sub"><span>${esc((TYPE[l.type] || TYPE.text)[1])}</span>${l.dur ? ' · ' + esc(l.dur) : ''}${l.free ? ' · Gratis' : ''}${l.type !== 'text' && !l.url ? ' · <b class="warn">belum ada link</b>' : ''}</span></span><span class="grip">⋮⋮</span></button></div></div>`).join('')}
            <button class="mrow add" data-act="newL" data-m="${mi}">+ Pelajaran</button></div>`).join('')}
        <div class="btns" style="margin-top:16px"><sakuga-button variant="secondary" data-act="newM">+ Modul</sakuga-button><a class="btn sm" href="#/kelas/${esc(c.id)}" style="display:grid;place-items:center">Lihat sebagai anggota</a></div>
        <sakuga-button class="danger" variant="secondary" style="margin-top:26px" data-act="dropC">${delArm ? 'Tap lagi buat hapus kelas' : 'Hapus kelas'}</sakuga-button>`,
    });
  }),
  reorder: { les({ from, to, group }, { cid }) { const c = structuredClone(courseById(cid)), ls = c.modules[+group].lessons; const [x] = ls.splice(from, 1); ls.splice(to, 0, x); saveCourse(c, 'Urutan disimpan ✓'); } },
  on: {
    editC(el, e, { cid }) { const c = courseById(cid); formSheet({ title: 'Info kelas', fields: courseFields, value: c, onSave: (v) => saveCourse(v) }); },
    newM(el, e, { cid }) { const c = structuredClone(courseById(cid)); formSheet({ title: 'Modul baru', fields: [{ k: 'title', label: 'Nama modul', req: true }], value: { title: `Modul ${(c.modules || []).length + 1}` }, onSave: (v) => { (c.modules ||= []).push({ id: uid(), title: v.title, lessons: [] }); return saveCourse(c, 'Modul ditambah ✓'); } }); },
    editM(el, e, { cid }) {
      const c = structuredClone(courseById(cid)), mi = +el.dataset.m, m = c.modules[mi];
      formSheet({ title: 'Ubah modul', fields: [{ k: 'title', label: 'Nama modul', req: true }], value: m, onSave: (v) => { m.title = v.title; return saveCourse(c); },
        onDelete: () => { if (m.lessons?.length && !confirmEmpty(m)) return; c.modules.splice(mi, 1); return saveCourse(c, 'Modul dihapus'); } });
    },
    newL(el, e, { cid }) { const c = structuredClone(courseById(cid)), m = c.modules[+el.dataset.m]; formSheet({ title: 'Pelajaran baru', fields: lessonFields, value: { type: 'video' }, onSave: (v) => { v.id = 'l-' + uid(); (m.lessons ||= []).push(v); return saveCourse(c, 'Pelajaran ditambah ✓'); } }); },
    editL(el, e, { cid }) {
      const c = structuredClone(courseById(cid)), m = c.modules[+el.dataset.m], li = +el.dataset.l;
      formSheet({ title: 'Ubah pelajaran', fields: lessonFields, value: m.lessons[li], onSave: (v) => { m.lessons[li] = v; return saveCourse(c); }, onDelete: () => { m.lessons.splice(li, 1); return saveCourse(c, 'Pelajaran dihapus'); } });
    },
    async dropC(el, e, { cid }) {
      if (!delArm) { delArm = true; draw(); setTimeout(() => { delArm = false; }, 3000); return; }
      delArm = false; if (await commit({ op: 'delete', col: 'courses', id: cid }, 'Kelas dihapus')) go('/admin/kelas');
    },
  },
};
let delArm = false;
const confirmEmpty = (m) => { toast(`Kosongin dulu ${m.lessons.length} pelajaran di modul ini`); return false; };

/* ---------- list sederhana: pustaka, pengumuman, jadwal, channel ---------- */
function simpleList({ col, crumb, fields, row, blank, newLabel, hint }) {
  return {
    render: guard(() => page({
      crumb: [['Admin', '#/admin'], crumb], back: '#/admin', title: null,
      body: `<sakuga-button data-act="add">${newLabel}</sakuga-button>${hint ? `<div class="sub" style="margin:8px 4px 0">${hint}</div>` : ''}
        <div class="menu" style="margin-top:14px" data-reorder="items">${(C()[col] || []).map((it, i) => `<div class="swrow" data-ro-id="${esc(it.id)}"><div class="swbody"><button class="mrow" data-act="edit" data-i="${i}">${row(it)}<span class="grip">⋮⋮</span></button></div></div>`).join('') || '<div class="mrow muted">Masih kosong</div>'}</div>`,
    })),
    reorder: { items({ from, to }) { const ids = C()[col].map((x) => x.id); const [x] = ids.splice(from, 1); ids.splice(to, 0, x); commit({ op: 'reorder', col, ids }, 'Urutan disimpan ✓'); } },
    on: {
      add() { formSheet({ title: newLabel.replace('+ ', ''), fields, value: blank(), onSave: (v) => commit({ op: 'upsert', col, item: v }) }); },
      edit(el) { const it = C()[col][+el.dataset.i]; formSheet({ title: 'Ubah', fields, value: it, onSave: (v) => commit({ op: 'upsert', col, item: v }), onDelete: () => commit({ op: 'delete', col, id: it.id }, 'Dihapus') }); },
    },
  };
}
const booksView = simpleList({
  col: 'books', crumb: 'Pustaka', newLabel: '+ Bacaan / tontonan baru', hint: 'Bacaan = PDF. Tontonan = video lepas (YouTube, Vimeo, Drive, atau file MP4).',
  fields: [{ k: 'kind', label: 'Jenis', type: 'select', opts: KINDS }, { k: 'title', label: 'Judul', req: true }, { k: 'author', label: 'Penulis / pembuat' }, { k: 'cat', label: 'Kategori (mis. Teori, Tutorial, Rekaman live)', max: 30 }, { k: 'url', label: 'File PDF / link video', type: 'url', upload: 'application/pdf,video/*,image/*' }, { k: 'desc', label: 'Deskripsi', type: 'textarea' }, { k: 'color', label: 'Warna sampul', type: 'color' }, { k: 'cover', label: 'Gambar sampul (opsional)', type: 'url', upload: 'image/*' }, { k: 'free', label: 'Bisa dibaca tamu', type: 'check' }],
  blank: () => ({ kind: 'baca', color: COLORS[(C().books || []).length % COLORS.length] }),
  row: (b) => `<span class="mini-b">${bookCover(b)}</span><span class="grow"><span data-notr>${esc(b.title)}</span><span class="sub" style="display:block">${b.kind === 'tonton' ? 'Tontonan' : 'Bacaan'} · ${esc(b.cat || '—')}${b.url ? '' : ' · <b class="warn">belum ada file</b>'}</span></span>`,
});
const filesView = simpleList({
  col: 'assets', crumb: 'File', newLabel: '+ File baru', hint: 'Template, starter kit, aset, atau script. Cuma bisa diunduh anggota yang udah masuk, kecuali ditandai gratis.',
  fields: [{ k: 'title', label: 'Nama file', req: true }, { k: 'cat', label: 'Kategori', type: 'select', opts: FILE_CATS.map((c) => [c, c]) }, { k: 'track', label: 'Jalur skill', type: 'select', opts: TRACK_OPTS }, { k: 'ver', label: 'Versi (mis. v1.0)', max: 20 }, { k: 'desc', label: 'Deskripsi', type: 'textarea' }, { k: 'how', label: 'Cara pakai', type: 'textarea', rows: 3 }, { k: 'url', label: 'File / link unduhan', type: 'url', upload: '*/*' }, { k: 'color', label: 'Warna sampul', type: 'color' }, { k: 'cover', label: 'Gambar sampul (opsional)', type: 'url', upload: 'image/*' }, { k: 'free', label: 'Bisa diunduh tamu', type: 'check' }],
  blank: () => ({ cat: FILE_CATS[0], track: '', color: COLORS[(C().assets || []).length % COLORS.length] }),
  row: (a) => `<span class="mini-b">${bookCover(a)}</span><span class="grow"><span data-notr>${esc(a.title)}</span><span class="sub" style="display:block">${esc(a.cat || '—')}${a.track ? ' · ' + esc(track(a.track)?.name || '') : ''}${a.url ? '' : ' · <b class="warn">belum ada file</b>'}</span></span>`,
});
const promptsView = simpleList({
  col: 'prompts', crumb: 'Prompt', newLabel: '+ Prompt baru', hint: 'Tulis bagian yang perlu diganti pakai [kurung siku]. Tamu cuma lihat judul, kecuali ditandai gratis.',
  fields: [{ k: 'title', label: 'Judul prompt', req: true }, { k: 'track', label: 'Jalur skill', type: 'select', opts: TRACK_OPTS }, { k: 'tool', label: 'Dipakai di tool (sama dengan nama di AI Tools)', max: 40 }, { k: 'desc', label: 'Buat apa', max: 160 }, { k: 'text', label: 'Isi prompt', type: 'textarea', rows: 8, req: true }, { k: 'tips', label: 'Tips (opsional)', type: 'textarea', rows: 3 }, { k: 'out', label: 'Contoh hasil (link gambar / video, opsional)', type: 'url', upload: 'image/*,video/*' }, { k: 'free', label: 'Bisa dilihat tamu', type: 'check' }],
  blank: () => ({ track: 'dasar' }),
  row: (p) => `<span class="ico-l">${ico('spark', 18)}</span><span class="grow"><span data-notr>${esc(p.title)}</span><span class="sub" style="display:block">${esc(track(p.track)?.name || '—')}${p.tool ? ' · <span data-notr>' + esc(p.tool) + '</span>' : ''}${p.free ? ' · Gratis' : ''}</span></span>`,
});
const aitoolsView = simpleList({
  col: 'aitools', crumb: 'AI Tools', newLabel: '+ Tool AI baru', hint: 'Direktori tools yang direkomendasikan komunitas. Info ini kelihatan buat semua orang.',
  fields: [{ k: 'title', label: 'Nama tool', req: true, max: 40 }, { k: 'cat', label: 'Kategori', type: 'select', opts: TOOL_CATS.map((c) => [c, c]) }, { k: 'price', label: 'Harga', type: 'select', opts: PRICES.map((c) => [c, c]) }, { k: 'url', label: 'Situs resmi', type: 'url' }, { k: 'desc', label: 'Fungsinya apa', type: 'textarea', rows: 3 }, { k: 'tips', label: 'Tips dari komunitas', type: 'textarea', rows: 4 }, { k: 'color', label: 'Warna', type: 'color' }],
  blank: () => ({ cat: TOOL_CATS[0], price: 'Freemium', color: COLORS[(C().aitools || []).length % COLORS.length] }),
  row: (t) => `<span class="tl-ic sm" style="--cc:${esc(t.color || '#a8d8ff')}" data-notr>${esc((t.title || '?').slice(0, 1))}</span><span class="grow"><span data-notr>${esc(t.title)}</span><span class="sub" style="display:block">${esc(t.cat || '—')} · ${esc(t.price || '')}</span></span>`,
});
const chalView = simpleList({
  col: 'challenges', crumb: 'Tantangan', newLabel: '+ Tantangan baru', hint: 'Tantangan aktif muncul di Beranda dan halaman Karya. Anggota kirim karya dan bisa milih ikut tantangan ini.',
  fields: [{ k: 'title', label: 'Judul tantangan', req: true, max: 80 }, { k: 'track', label: 'Jalur skill', type: 'select', opts: TRACK_OPTS }, { k: 'brief', label: 'Brief / aturan', type: 'textarea', rows: 5 }, { k: 'due', label: 'Batas kirim', type: 'datetime' }, { k: 'prize', label: 'Hadiah / apresiasi (opsional)', max: 100 }],
  blank: () => { const d = new Date(); d.setDate(d.getDate() + 7); d.setHours(23, 59, 0, 0); return { track: 'video', due: d.getTime() }; },
  row: (c) => `<span class="ico-l">${ico('star', 18)}</span><span class="grow"><span data-notr>${esc(c.title)}</span><span class="sub" style="display:block">${esc(track(c.track)?.name || '—')} · ${esc(dueText(c.due))}</span></span>`,
});
const annView = simpleList({
  col: 'anns', crumb: 'Pengumuman', newLabel: '+ Pengumuman baru', hint: 'Yang disematkan selalu tampil paling atas di Beranda.',
  fields: [{ k: 'title', label: 'Judul', req: true }, { k: 'body', label: 'Isi', type: 'textarea' }, { k: 'pin', label: 'Sematkan', type: 'check' }],
  blank: () => ({ at: Date.now() }),
  row: (a) => `<span class="ico-l">${ico(a.pin ? 'pin' : 'bell', 18)}</span><span class="grow"><span data-notr>${esc(a.title)}</span><span class="sub clamp1" style="display:block" data-notr>${esc(a.body || '')}</span></span>`,
});
const evView = simpleList({
  col: 'events', crumb: 'Jadwal live', newLabel: '+ Jadwal baru', hint: 'Link-nya cuma kelihatan buat anggota yang udah masuk.',
  fields: [{ k: 'title', label: 'Judul sesi', req: true }, { k: 'at', label: 'Waktu', type: 'datetime', req: true }, { k: 'link', label: 'Link meeting (Zoom / Meet / YouTube Live)', type: 'url' }, { k: 'desc', label: 'Keterangan', max: 120 }],
  blank: () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(20, 0, 0, 0); return { at: d.getTime() }; },
  row: (e) => `<span class="ico-l">${ico('cal', 18)}</span><span class="grow"><span data-notr>${esc(e.title)}</span><span class="sub" style="display:block">${esc(when(e.at))}${e.at < Date.now() ? ' · lewat' : ''}</span></span>`,
});
const chanView = simpleList({
  col: 'channels', crumb: 'Channel chat', newLabel: '+ Channel baru', hint: 'Channel terkunci cuma bisa ditulis admin & mentor (cocok buat info).',
  fields: [{ k: 'name', label: 'Nama channel (tanpa #)', req: true, max: 30 }, { k: 'desc', label: 'Keterangan', max: 80 }, { k: 'locked', label: 'Terkunci (cuma admin/mentor nulis)', type: 'check' }],
  blank: () => ({}),
  row: (c) => `<span class="hash">#</span><span class="grow"><span data-notr>${esc(c.name)}</span><span class="sub" style="display:block" data-notr>${esc(c.desc || '')}${c.locked ? ' · terkunci' : ''}</span></span>`,
});
// Nama channel jadi id yang rapi kalau baru
chanView.on.add = () => formSheet({ title: 'Channel baru', fields: [{ k: 'name', label: 'Nama channel (tanpa #)', req: true, max: 30 }, { k: 'desc', label: 'Keterangan', max: 80 }, { k: 'locked', label: 'Terkunci (cuma admin/mentor nulis)', type: 'check' }], value: {},
  onSave: (v) => { v.name = v.name.trim().toLowerCase().replace(/^#/, '').replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, ''); v.id = v.name.slice(0, 24) || uid(); if (C().channels.some((c) => c.id === v.id)) { toast('Nama channel udah dipakai'); return false; } return commit({ op: 'upsert', col: 'channels', item: v }, 'Channel dibuat ✓'); } });

export default {
  id: 'admin', name: 'Admin', href: '/admin', hidden: true,
  routes: { '/admin': homeView, '/admin/anggota': memberView, '/admin/kelas': coursesView, '/admin/kelas/:cid': courseEdit, '/admin/pustaka': booksView, '/admin/file': filesView, '/admin/prompt': promptsView, '/admin/aitools': aitoolsView, '/admin/tantangan': chalView, '/admin/pengumuman': annView, '/admin/jadwal': evView, '/admin/channel': chanView },
};
