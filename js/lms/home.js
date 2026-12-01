// Beranda: lanjut belajar, pengumuman, jadwal live, kelas terbaru.
import { S, save, esc, page, ico, today, fmtDate, isStandalone, installLine, canInstall, promptInstall, draw, go } from '../core.js';
import { APP, TRACKS } from './config.js';
import { setTrack } from './kelas.js';
import { loadKarya, karyaList, openSubmit } from './karya.js';
import { loggedIn, me, MODE } from './api.js';
import { C, courses, refresh, resume, pct, cover, pbar, lessonsOf, isDone, when, ago, linkify, demoBadge, needLogin, syncAvatar, L, activeChallenges, trackTag, dueText, avHead } from './store.js';

const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Begadang' : h < 11 ? 'Pagi' : h < 15 ? 'Siang' : h < 18 ? 'Sore' : 'Malam'; };

export const homeView = {
  render() {
    const u = me(), nm = (u?.name || S().settings.name || '').trim();
    const c = C(), r = resume();
    const anns = [...(c.anns || [])].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.at - a.at).slice(0, 3);
    const evs = (c.events || []).filter((e) => e.at > Date.now() - 2 * 36e5).sort((a, b) => a.at - b.at).slice(0, 3);
    const cs = courses().slice().sort((a, b) => (b.at || 0) - (a.at || 0));
    const doneN = Object.values(L().progress).filter((v) => v > 0).length;
    const ch = activeChallenges()[0], ks = karyaList().slice(0, 8);
    const tip = !isStandalone() && !S().settings.installTipHidden
      ? `<div class="banner"><b>Pasang ${esc(APP.name)} di HP:</b> <span data-notr>${installLine()}</span> ${canInstall() ? '<button class="link" style="padding:0 0 0 4px;font-size:13px" data-act="doInstall">Install</button>' : ''}<button class="link" style="padding:0 0 0 4px;font-size:13px" data-act="hideTip">Oke</button></div>` : '';
    const guest = !loggedIn() ? `<div class="banner lgn-cta"><b>Akses penuh pakai email.</b> Video, PDF, dan chat kebuka setelah kamu masuk pakai email yang terdaftar. <button class="link" style="padding:0 0 0 4px;font-size:13px" data-act="login">Masuk</button></div>` : '';
    const resumeCard = r ? `<a class="card resume-c" href="#/kelas/${esc(r.c.id)}/${esc(r.l.id)}">${cover(r.c, 'sm')}<span class="grow"><span class="lbl">Lanjut belajar</span><b class="rc-t" data-notr>${esc(r.l.title)}</b><span class="sub" data-notr>${esc(r.c.title)} · ${pct(r.c)}%</span>${pbar(pct(r.c))}</span><span class="rc-play">${ico('play', 20, 2.4)}</span></a>`
      : cs[0] ? `<a class="card resume-c" href="#/kelas/${esc(cs[cs.length - 1].id)}">${cover(cs[cs.length - 1], 'sm')}<span class="grow"><span class="lbl">Mulai dari sini</span><b class="rc-t" data-notr>${esc(cs[cs.length - 1].title)}</b><span class="sub">${lessonsOf(cs[cs.length - 1]).length} pelajaran</span></span><span class="rc-play">${ico('play', 20, 2.4)}</span></a>` : '';
    return page({
      crumb: ['Beranda'], right: esc(fmtDate(today(), { weekday: 'short', month: 'short', day: 'numeric' })),
      title: loggedIn() ? [`${greet()}${nm ? ', ' + nm : ''}.`, 'Mau belajar apa?'] : APP.tagline, color: 'blue',
      body: `${demoBadge()}${guest}${tip}${resumeCard}
        <div class="lbl sec">Mau bikin apa?</div>
        <div class="trk-grid">${TRACKS.map((t) => { const n = cs.filter((x) => x.track === t.id).length; return `<button class="card trk-c" style="--tc:${esc(t.color)}" data-act="trk" data-v="${esc(t.id)}"><span class="trk-g" data-notr>${esc(t.glyph)}</span><b>${esc(t.name)}</b><span class="sub">${n} kelas</span></button>`; }).join('')}</div>
        ${ch ? `<div class="lbl sec row"><span>Tantangan aktif</span><a href="#/karya" class="see">Karya ›</a></div><div class="card chal"><span class="pr-top">${trackTag(ch.track)}<span class="tag">${esc(dueText(ch.due))}</span></span><b class="chal-t" data-notr>${esc(ch.title)}</b>${ch.brief ? `<div class="sub clamp2" data-notr>${esc(ch.brief)}</div>` : ''}<div class="btns chal-act"><sakuga-button data-act="submit" data-ch="${esc(ch.id)}">Kirim karya</sakuga-button><a class="btn sm" href="#/karya">Lihat karya</a></div></div>` : ''}
        ${loggedIn() ? `<div class="stats3"><div class="card"><b>${doneN}</b><span>pelajaran selesai</span></div><div class="card"><b>${cs.filter((x) => pct(x) > 0).length}</b><span>kelas diikuti</span></div><div class="card"><b>${cs.filter((x) => pct(x) === 100).length}</b><span>kelas tamat</span></div></div>` : ''}
        ${anns.length ? `<div class="lbl sec">Pengumuman</div><div class="stack tight">${anns.map((a) => `<div class="card ann${a.pin ? ' pin' : ''}">${a.pin ? `<span class="tag">${ico('pin', 12, 2.4)} Disematkan</span>` : ''}<b data-notr>${esc(a.title)}</b><div class="ann-b" data-notr>${linkify(a.body || '')}</div><span class="sub">${ago(a.at)}</span></div>`).join('')}</div>` : ''}
        ${evs.length ? `<div class="lbl sec">Jadwal live</div><div class="card brief">${evs.map((e) => `<div class="brow ev"><i class="bic">${ico('cal', 16)}</i><span class="grow"><b data-notr>${esc(e.title)}</b><br><span class="sub">${esc(when(e.at))}${e.desc ? ' · <span data-notr>' + esc(e.desc) + '</span>' : ''}</span></span>${e.link ? (loggedIn() ? `<a class="chip" href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">Gabung</a>` : `<button class="chip" data-act="login">${ico('lock', 12, 2.4)} Gabung</button>`) : ''}</div>`).join('')}</div>` : ''}
        ${cs.length ? `<div class="lbl sec row"><span>Kelas terbaru</span><a href="#/kelas" class="see">Semua ›</a></div><div class="hscroll">${cs.slice(0, 6).map((x) => `<a class="card ccard" href="#/kelas/${esc(x.id)}">${cover(x, 'wide')}<b data-notr>${esc(x.title)}</b><span class="sub">${esc(x.level || '')} · ${lessonsOf(x).length} pelajaran</span>${loggedIn() ? pbar(pct(x)) : ''}</a>`).join('')}</div>` : (MODE === 'unknown' ? '<div class="card muted">Memuat…</div>' : '<div class="empty"><b>Belum ada kelas</b><span>Admin belum nambahin kelas.</span></div>')}
        ${ks.length ? `<div class="lbl sec row"><span>Karya terbaru</span><a href="#/karya" class="see">Semua ›</a></div><div class="hscroll">${ks.map((k) => `<a class="card ccard kmini" href="#/karya/${esc(k.id)}">${k.img ? `<span class="cover wide"><img src="${esc(k.img)}" alt="" loading="lazy"></span>` : `<span class="cover wide" style="--cc:${esc((TRACKS.find((t) => t.id === k.track) || TRACKS[4]).color)}"><b data-notr>${esc((TRACKS.find((t) => t.id === k.track) || TRACKS[4]).glyph)}</b></span>`}<b class="clamp1" data-notr>${esc(k.title)}</b><span class="kby">${avHead(k.av, 18, k.name)}<span class="clamp1" data-notr>${esc(k.name || '')}</span></span></a>`).join('')}</div>` : ''}
        <div class="pwr">Tap avatar buat cari kelas, prompt, tools, atau karya</div>`,
    });
  },
  mount() { refresh(); syncAvatar(); loadKarya(); },
  on: {
    login() { needLogin(); },
    trk(el) { setTrack(el.dataset.v); go('/kelas'); },
    submit(el) { openSubmit(el.dataset.ch || ''); },
    hideTip() { S().settings.installTipHidden = true; save(); draw(); },
    async doInstall() { if (await promptInstall()) { S().settings.installTipHidden = true; save(); } draw(); },
  },
};

export function tips() {
  const out = [], r = resume();
  if (!loggedIn()) out.push('Masuk pakai email buat buka semua video dan chat.');
  if (r) out.push(`Lanjut "${r.l.title}" yuk, tinggal ${100 - pct(r.c)}% lagi di ${r.c.title}.`);
  const ev = (C().events || []).filter((e) => e.at > Date.now()).sort((a, b) => a.at - b.at)[0];
  if (ev) out.push(`Jangan lupa: ${ev.title}, ${when(ev.at)}.`);
  const n = Object.values(L().progress).filter((v) => v > 0).length;
  if (n) out.push(`Kamu udah nyelesain ${n} pelajaran. Mantap!`);
  const chl = activeChallenges()[0]; if (chl) out.push(`Tantangan "${chl.title}" masih buka. Ikutan yuk!`);
  out.push('Mentok? Tanya aja di #tanya-jawab.');
  out.push('Coba resep prompt di Lab AI, tinggal salin.');
  return out;
}
