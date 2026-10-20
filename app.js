/* =========================================================
   Amgen Photo Roulette — peer-to-peer party game (PWA)
   The host phone ("the Dragon") is the game server; the others
   connect with a 4-digit room number. Photos go phone to phone.
   ========================================================= */
'use strict';

const PREFIX = 'amgen-scholars-roulette-v2-';
const COLORS = ['#038EEB', '#E5452B', '#F2B705', '#2F8F5B', '#E86FA8', '#7B5EA7', '#00A6A6', '#F28C28'];
const COUNTRIES = ['es', 'cat', 'ie', 'fr', 'rs', 'uk', 'cal', 'xx'];
const REACTS = ['😂', '😱', '🌽', '🥞', '👀', '🐉', 'SA'];
const MAX_VIDEO = 15 * 1024 * 1024;
const AMAZING_MS = 2000;

/* ---------- utils ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = {
  get(k, d) { try { const v = localStorage.getItem('apr_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('apr_' + k, JSON.stringify(v)); } catch {} }
};
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), ms); }
function vibrate(p) { try { if (prefs.vibrate && navigator.vibrate) navigator.vibrate(p); } catch {} }
function avChip(id, color, size = 34) { return `<span class="av" style="width:${size}px;height:${size}px">${avatarSVG(id, color, size - 6)}</span>`; }

/* ---------- language ---------- */
function detectLang() {
  for (const l of (navigator.languages || [navigator.language || 'en'])) {
    const c = String(l).slice(0, 2).toLowerCase();
    if (LANGS.some(x => x.code === c)) return c;
  }
  return 'en';
}
let prefs = Object.assign({ lang: detectLang(), sound: true, vibrate: true, wake: true }, store.get('prefs', {}));
const t = (k, ...a) => { const v = (I18N[prefs.lang] || I18N.en)[k] ?? I18N.en[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
function applyI18n() {
  document.documentElement.lang = prefs.lang;
  $$('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
  $('#meName').placeholder = '…';
  $('#langs').innerHTML = LANGS.map(l => `<button data-lang="${l.code}" class="${l.code === prefs.lang ? 'sel' : ''}" title="${l.name}">${l.label}</button>`).join('');
  $('#helpBody').innerHTML = t('help');
  updateModeHint();
  if (C.lobby) renderLobby();
  if (screen === 'lib') renderLibMode();
}
$('#langs').onclick = e => { const b = e.target.closest('[data-lang]'); if (!b) return; prefs.lang = b.dataset.lang; store.set('prefs', prefs); applyI18n(); };

/* ---------- sound ---------- */
let AC;
function beep(f = 660, d = .08, type = 'sine', v = .07, when = 0) {
  if (!prefs.sound) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), now = AC.currentTime + when;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(.0001, now + d);
    o.connect(g).connect(AC.destination); o.start(now); o.stop(now + d + .03);
  } catch {}
}
const SFX = {
  tick: () => beep(990, .04, 'square', .025),
  go: () => { beep(392, .09, 'triangle', .07); beep(587, .14, 'triangle', .07, .09); },
  tap: () => beep(520, .05, 'sine', .05),
  ok: () => { beep(523, .1); beep(659, .1, 'sine', .07, .09); beep(784, .2, 'sine', .07, .18); },
  amazing: () => [523, 659, 784, 1046, 1318].forEach((f, i) => beep(f, .12, 'triangle', .07, i * .07)),
  no: () => { beep(240, .18, 'sawtooth', .04); beep(180, .25, 'sawtooth', .04, .15); },
  dragon: () => { beep(110, .4, 'sawtooth', .05); beep(98, .5, 'sawtooth', .05, .2); },
  /* the métro door chime, more or less */
  chime: () => { beep(784, .16, 'sine', .06); beep(988, .16, 'sine', .06, .16); beep(659, .3, 'sine', .06, .32); },
  fanfare: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => beep(f, .18, 'triangle', .07, i * .13))
};
document.addEventListener('pointerdown', () => { try { AC && AC.state === 'suspended' && AC.resume(); } catch {} }, { passive: true });

let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && prefs.wake && 'wakeLock' in navigator) { if (!wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener?.('release', () => wakeLock = null); } }
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (H.active || C.pin)) keepAwake(true); });

/* ---------- screens ---------- */
let screen = 'home', screenBeforeLib = 'home';
function show(name) {
  screen = name;
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
  window.scrollTo(0, 0);
  if (name === 'lib') {
    renderLibMode();
    if (C.lobby && C.lobby.phase === 'lobby' && !C.isHost && C.ready) { C.sendHost({ t: 'rdy', v: false }); toast(t('unreadyLib')); }
  }
  if (name === 'adv') renderPrefs();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (!g) return;
  if (g.dataset.go === 'lib') screenBeforeLib = screen;
  show(g.dataset.go);
});

/* ---------- profile (the Pasteur badge) ---------- */
const me = Object.assign({ id: uid(), name: '', avatar: rnd(AV).id, color: rnd(COLORS), country: '' }, store.get('me', {}));
if (!AVM[me.avatar]) me.avatar = rnd(AV).id;
if (!COLORS.includes(me.color)) me.color = rnd(COLORS);
store.set('me', me);
function saveMe() {
  store.set('me', me);
  if (C.conn || H.active) C.sendHost({ t: 'profile', name: me.name, avatar: me.avatar, color: me.color, country: me.country });
}
function renderProfile() {
  $('#meAvatar').innerHTML = avatarSVG(me.avatar, me.color, 76);
  $('#meJob').textContent = AVM[me.avatar].job;
  $('#meName').value = me.name;
  $('#meFlags').innerHTML = COUNTRIES.map(c => `<button data-c="${c}" class="${me.country === c ? 'sel' : ''}" title="${FLAGS[c].name}">${flagSVG(c, 27)}</button>`).join('');
  $('#colorRow').innerHTML = COLORS.map(c => `<button data-col="${c}" style="background:${c}" class="${c === me.color ? 'sel' : ''}"></button>`).join('');
  $('#avGrid').innerHTML = AV.map(a => `<button data-av="${a.id}" class="${a.id === me.avatar ? 'sel' : ''}">${avatarSVG(a.id, me.color, 46)}<span>${esc(a.label)}</span></button>`).join('');
}
$('#mePic').onclick = () => { renderProfile(); $('#avSheet').classList.remove('hidden'); };
$('#avClose').onclick = () => $('#avSheet').classList.add('hidden');
$('#avSheet').onclick = e => { if (e.target.id === 'avSheet') $('#avSheet').classList.add('hidden'); };
$('#avGrid').onclick = e => { const b = e.target.closest('[data-av]'); if (!b) return; me.avatar = b.dataset.av; saveMe(); renderProfile(); SFX.tap(); setTimeout(() => $('#avSheet').classList.add('hidden'), 180); };
$('#colorRow').onclick = e => { const b = e.target.closest('[data-col]'); if (!b) return; me.color = b.dataset.col; saveMe(); renderProfile(); };
$('#meFlags').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; me.country = me.country === b.dataset.c ? '' : b.dataset.c; saveMe(); renderProfile(); };
$('#meName').oninput = e => { me.name = e.target.value.trim().slice(0, 16); saveMe(); };

/* ---------- local media library (IndexedDB) ---------- */
let _db;
function db() {
  return _db ||= new Promise((res, rej) => {
    const r = indexedDB.open('amgen-photo-roulette', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('media', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const tr = d.transaction('media', mode), s = tr.objectStore('media'); let out;
    const r = fn(s); if (r) r.onsuccess = () => out = r.result;
    tr.oncomplete = () => res(out); tr.onerror = () => rej(tr.error); tr.onabort = () => rej(tr.error);
  });
}
const mediaAll = () => tx('readonly', s => s.getAll());
const mediaPut = it => tx('readwrite', s => s.put(it));
const mediaDel = id => tx('readwrite', s => s.delete(id));
const mediaClear = () => tx('readwrite', s => s.clear());

const L = { items: [], urls: new Map(), mode: 'ex' };
async function loadLib() {
  try { L.items = (await mediaAll()) || []; } catch (e) { L.items = []; console.warn(e); }
  L.items.sort((a, b) => b.added - a.added);
  updateLibCount();
}
const libIncluded = () => L.items.filter(i => !i.excluded);
/* what this phone can contribute, in either mode */
function myCounts() {
  if (prefs.libMode === 'rnd') { const a = poolAvail(); return { n: a.length, nv: a.filter(x => x.video).length }; }
  const inc = libIncluded(); return { n: inc.length, nv: inc.filter(i => i.kind === 'video').length };
}
function updateLibCount() {
  const c = myCounts();
  $('#libCount').textContent = c.n;
  if (C.conn || H.active) C.sendHost({ t: 'count', n: c.n, nv: c.nv });
}
function thumbUrl(it) {
  if (!L.urls.has(it.id)) L.urls.set(it.id, URL.createObjectURL(it.thumb || it.blob));
  return L.urls.get(it.id);
}
function renderLib() {
  const it = L.items;
  $('#stTotal').textContent = it.length;
  $('#stIn').textContent = it.filter(i => !i.excluded).length;
  $('#stEx').textContent = it.filter(i => i.excluded).length;
  $('#stStar').textContent = it.filter(i => i.star && !i.excluded).length;
  $('#libEmpty').classList.toggle('hidden', it.length > 0);
  $('#grid').classList.toggle('hidden', !it.length);
  $('#grid').innerHTML = it.map((i, k) => `<div class="cell ${i.excluded ? 'ex' : ''}" data-id="${i.id}">
    <img loading="lazy" src="${thumbUrl(i)}" alt=""><span class="num">${String(k + 1).padStart(3, '0')}</span>
    ${i.star ? '<span class="star">★</span>' : ''}${i.kind === 'video' ? '<span class="vid">VID</span>' : ''}${i.caption ? '<span class="cap">✎</span>' : ''}
  </div>`).join('');
  $$('#tapMode button').forEach(b => b.classList.toggle('sel', b.dataset.m === L.mode));
  updateModeHint();
}
function updateModeHint() { const h = $('#modeHint'); if (h) h.textContent = t({ ex: 'hEx', star: 'hStar', cap: 'hCap', del: 'hDel' }[L.mode]); }
$('#tapMode').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; L.mode = b.dataset.m; renderLib(); };
$('#grid').onclick = async e => {
  const c = e.target.closest('.cell'); if (!c) return;
  const it = L.items.find(i => i.id === c.dataset.id); if (!it) return;
  if (L.mode === 'ex') it.excluded = !it.excluded;
  else if (L.mode === 'star') { it.star = !it.star; if (it.star) it.excluded = false; }
  else if (L.mode === 'cap') { const v = prompt(t('capQ'), it.caption || ''); if (v === null) return; it.caption = v.trim().slice(0, 120); }
  else if (L.mode === 'del') { await mediaDel(it.id); L.items = L.items.filter(i => i !== it); URL.revokeObjectURL(L.urls.get(it.id)); L.urls.delete(it.id); renderLib(); updateLibCount(); return; }
  await mediaPut(it); SFX.tap(); renderLib(); updateLibCount();
};
async function bulk(fn) { for (const it of L.items) { fn(it); await mediaPut(it); } renderLib(); updateLibCount(); }
$('#allIn').onclick = () => bulk(i => i.excluded = false);
$('#allEx').onclick = () => bulk(i => { i.excluded = true; i.star = false; });
$('#resetPlayed').onclick = () => bulk(i => i.played = 0).then(() => toast('↺'));
$('#wipe').onclick = async () => { if (!confirm(t('wipeQ'))) return; await mediaClear(); L.urls.forEach(u => URL.revokeObjectURL(u)); L.urls.clear(); L.items = []; renderLib(); updateLibCount(); };
$('#libBack').onclick = () => show(screenBeforeLib === 'lib' ? 'home' : screenBeforeLib);

/* import: downscale photos on-device so games stay fast */
function loadImg(file) {
  return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 1000); }; im.onerror = rej; im.src = u; });
}
async function drawTo(src, w, h, max, q) {
  const s = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', q));
}
async function processImage(file) {
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { src = await loadImg(file); }
  const w = src.width || src.naturalWidth, h = src.height || src.naturalHeight;
  const blob = await drawTo(src, w, h, 1280, .82), thumb = await drawTo(src, w, h, 260, .7);
  src.close?.();
  return { kind: 'image', mime: 'image/jpeg', blob, thumb };
}
function videoThumb(file) {
  return new Promise(res => {
    const v = document.createElement('video'), u = URL.createObjectURL(file); let done = false;
    const fin = b => { if (done) return; done = true; URL.revokeObjectURL(u); res(b); };
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
    v.onloadeddata = () => { try { v.currentTime = Math.min(.5, (v.duration || 1) / 2); } catch { fin(null); } };
    v.onseeked = async () => { try { fin(await drawTo(v, v.videoWidth, v.videoHeight, 260, .7)); } catch { fin(null); } };
    v.onerror = () => fin(null); setTimeout(() => fin(null), 6000);
  });
}
function placeholderThumb() {
  const c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d');
  g.fillStyle = '#2A2F55'; g.fillRect(0, 0, 120, 120); g.fillStyle = '#F2B705'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.fillText('VID', 60, 70);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
/* Big albums: the phone copies every original before handing them over, which can take
   minutes. Show that we are waiting, offer a random sample, and block double imports. */
const SAMPLE = 300;
let importing = false, prepTimer;
function setPreparing(on) {
  clearTimeout(prepTimer);
  const box = $('#importBox'), note = $('#prepNote'), bar = $('#importBar').parentElement;
  note.classList.toggle('hidden', !on); bar.classList.toggle('wait', on);
  if (on) { note.textContent = t('preparing'); $('#importTxt').textContent = ''; box.classList.remove('hidden'); prepTimer = setTimeout(() => setPreparing(false), 10 * 60 * 1000); }
  else if (!importing) box.classList.add('hidden');
}
$('#addLabel').addEventListener('click', e => { if (importing) { e.preventDefault(); toast(t('importing')); return; } setTimeout(() => setPreparing(true), 600); });
$('#fileIn').addEventListener('cancel', () => setPreparing(false));
$('#fileIn').onchange = async e => {
  let files = [...e.target.files]; e.target.value = '';
  setPreparing(false);
  if (!files.length || importing) return;
  if (files.length > SAMPLE * 1.5 && confirm(t('bigQ', files.length, SAMPLE))) files = shuffle(files).slice(0, SAMPLE);
  importing = true; $('#addLabel').style.opacity = .4;
  const box = $('#importBox'); box.classList.remove('hidden');
  let ok = 0, big = 0;
  try {
    for (let k = 0; k < files.length; k++) {
      const f = files[k];
      $('#importTxt').textContent = `${k + 1}/${files.length}`; $('#importBar').style.width = (100 * (k + 1) / files.length) + '%';
      try {
        let rec;
        if (f.type.startsWith('video/')) {
          if (f.size > MAX_VIDEO) { big++; continue; }
          rec = { kind: 'video', mime: f.type || 'video/mp4', blob: f, thumb: (await videoThumb(f)) || (await placeholderThumb()) };
        } else rec = await processImage(f);
        const it = Object.assign(rec, { id: uid(), excluded: false, star: false, caption: '', played: 0, added: Date.now() + k });
        await mediaPut(it); L.items.unshift(it); ok++;
        if (k % 24 === 23) { renderLib(); $('#libCount').textContent = libIncluded().length; }
      } catch (err) { console.warn('import failed', f.name, err); }
    }
  } finally {
    importing = false; $('#addLabel').style.opacity = '';
    box.classList.add('hidden'); L.items.sort((a, b) => b.added - a.added);
    renderLib(); updateLibCount();
    toast(t('imported', ok) + (big ? ' · ' + t('tooBig', big) : ''));
  }
};

/* when the host asks: jokers first, then least-played */
async function pickMedia(k, allowVideo) {
  if (prefs.libMode === 'rnd') return pickFromHand(k, allowVideo);
  const pool = libIncluded().filter(i => allowVideo || i.kind !== 'video');
  const stars = shuffle(pool.filter(i => i.star));
  const rest = shuffle(pool.filter(i => !i.star)).sort((a, b) => (a.played || 0) - (b.played || 0));
  const chosen = [...stars, ...rest].slice(0, k);
  for (const it of chosen) { it.played = (it.played || 0) + 1; it.star = false; mediaPut(it); }
  return chosen;
}


/* =========================================================
   Mode 2 — random roulette.
   The player hands over a whole album once per session. Only
   File references are kept in memory (nothing copied to storage);
   a "hand" of random photos is drawn for the next game and only
   those are compressed and sent. Removed photos are remembered by
   a fingerprint (name|size|date) so they never come back.
   ========================================================= */
const P = { files: [], hand: [], handSize: 8, busy: false,
  banned: new Set(store.get('banned', [])), seen: new Set(store.get('seen', [])), skip: new Set() };
const fkey = f => `${f.name}|${f.size}|${f.lastModified}`;
function poolAvail() { return P.files.filter(x => !P.banned.has(x.key)); }
function saveSets() { store.set('banned', [...P.banned].slice(-20000)); store.set('seen', [...P.seen].slice(-20000)); }
function drawCandidate(extraExclude = new Set(), allowVideo = true) {
  const inHand = new Set(P.hand.map(h => h.key));
  const ok = poolAvail().filter(x => !inHand.has(x.key) && !extraExclude.has(x.key) && (allowVideo || !x.video));
  if (!ok.length) return null;
  const fresh = ok.filter(x => !P.seen.has(x.key) && !P.skip.has(x.key));
  const fresh2 = ok.filter(x => !P.seen.has(x.key));
  return rnd(fresh.length ? fresh : fresh2.length ? fresh2 : ok);
}
async function prepareEntry(x) {
  if (x.video) return { key: x.key, kind: 'video', mime: x.file.type || 'video/mp4', blob: x.file, thumb: (await videoThumb(x.file)) || (await placeholderThumb()) };
  const r = await processImage(x.file);
  return { key: x.key, kind: 'image', mime: r.mime, blob: r.blob, thumb: r.thumb };
}
function dropHandItem(h) { if (h.url) URL.revokeObjectURL(h.url); }
async function refillHand() {
  if (P.busy) { P.again = true; return; }
  P.busy = true;
  try {
    do {
      P.again = false;
      while (P.hand.length < P.handSize) {
        const x = drawCandidate(); if (!x) break;
        P.hand.push({ key: x.key, pending: true }); renderHand();
        const idx = P.hand.findIndex(h => h.key === x.key);
        try {
          const e = await prepareEntry(x);
          if (idx >= 0 && P.hand[idx] && P.hand[idx].key === x.key) { e.url = URL.createObjectURL(e.thumb); P.hand[idx] = e; }
        } catch (err) { console.warn('draw failed', err); P.banned.add(x.key); P.hand = P.hand.filter(h => h.key !== x.key); }
        renderHand();
      }
    } while (P.again);
  } finally { P.busy = false; renderHand(); updateLibCount(); }
}
async function pickFromHand(k, allowVideo) {
  while (P.busy) await sleep(150);
  let ready = P.hand.filter(h => !h.pending && (allowVideo || h.kind !== 'video'));
  const out = ready.slice(0, k);
  const used = new Set(out.map(h => h.key));
  while (out.length < k) {                     // hand too small: draw more on the fly
    const x = drawCandidate(used, allowVideo); if (!x) break;
    used.add(x.key);
    try { out.push(await prepareEntry(x)); } catch {}
  }
  for (const h of out) P.seen.add(h.key);
  saveSets();
  P.hand = P.hand.filter(h => { if (used.has(h.key)) { dropHandItem(h); return false; } return true; });
  setTimeout(() => refillHand(), 1500);       // a fresh hand for the next game
  return out.map(h => ({ blob: h.blob, mime: h.mime, kind: h.kind, caption: '' }));
}
function setHandSize(n) {
  n = Math.max(3, Math.min(30, n));
  if (n === P.handSize) return;
  P.handSize = n;
  if (prefs.libMode === 'rnd') refillHand();
}
function renderHand() {
  if (screen !== 'lib' || prefs.libMode !== 'rnd') return;
  const has = P.files.length > 0;
  $('#poolEmpty').classList.toggle('hidden', has);
  $('#handGrid').classList.toggle('hidden', !has);
  $('#poolStats').textContent = has ? t('poolStats', poolAvail().length, P.banned.size, [...P.seen].filter(k => P.files.some(f => f.key === k)).length) : '';
  $('#handCount').textContent = has ? `${P.hand.filter(h => !h.pending).length} / ${P.handSize}` : '';
  $('#handGrid').innerHTML = P.hand.map(h => h.pending
    ? `<div class="cell pending"><span class="spin" style="width:22px;height:22px;border-width:2px"></span></div>`
    : `<div class="cell" data-hk="${esc(h.key)}"><img src="${h.url}" alt="">${h.kind === 'video' ? '<span class="vid">VID</span>' : ''}<span class="x">✕</span></div>`).join('');
}
$('#handGrid').onclick = e => {
  const c = e.target.closest('[data-hk]'); if (!c) return;
  const h = P.hand.find(x => x.key === c.dataset.hk); if (!h) return;
  P.banned.add(h.key); saveSets(); dropHandItem(h);
  P.hand = P.hand.filter(x => x !== h); SFX.tap();
  renderHand(); refillHand();
};
$('#reroll').onclick = () => {
  if (P.busy) return;
  P.skip = new Set(P.hand.map(h => h.key));
  P.hand.forEach(dropHandItem); P.hand = []; renderHand(); refillHand();
};
$('#unban').onclick = () => { P.banned.clear(); saveSets(); renderHand(); updateLibCount(); toast('↺'); };
$('#poolLabel').addEventListener('click', () => setTimeout(() => { const n = $('#poolPrep'); n.textContent = t('preparing'); n.classList.remove('hidden'); }, 600));
$('#poolIn').addEventListener('cancel', () => $('#poolPrep').classList.add('hidden'));
$('#poolIn').onchange = e => {
  const files = [...e.target.files]; e.target.value = '';
  $('#poolPrep').classList.add('hidden');
  if (!files.length) return;
  const known = new Set(P.files.map(x => x.key)); let added = 0, big = 0;
  for (const f of files) {
    const video = (f.type || '').startsWith('video/');
    if (video && f.size > MAX_VIDEO) { big++; continue; }
    const key = fkey(f); if (known.has(key)) continue;
    known.add(key); P.files.push({ key, file: f, video }); added++;
  }
  toast(t('imported', added) + (big ? ' · ' + t('tooBig', big) : ''));
  renderHand(); updateLibCount(); refillHand();
};
function renderLibMode() {
  const m = prefs.libMode === 'rnd' ? 'rnd' : 'cur';
  $$('#libMode button').forEach(b => b.classList.toggle('sel', b.dataset.lm === m));
  $('#libModeHint').textContent = t(m === 'rnd' ? 'modeRndH' : 'modeCurH');
  $('#rndBox').classList.toggle('hidden', m !== 'rnd');
  $('#curBox').classList.toggle('hidden', m !== 'cur');
  if (m === 'rnd') { renderHand(); if (P.files.length && P.hand.length < P.handSize) refillHand(); } else renderLib();
}
$('#libMode').onclick = e => {
  const b = e.target.closest('[data-lm]'); if (!b) return;
  prefs.libMode = b.dataset.lm; store.set('prefs', prefs);
  renderLibMode(); updateLibCount();
};

/* ---------- networking ---------- */
function peerOptions() {
  const n = store.get('net', {}), o = { debug: 1, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } };
  const q = new URLSearchParams(location.search);
  const host = q.get('peerhost') || n.host, port = q.get('peerport') || n.port;
  if (host) { o.host = host; o.port = +port || 443; o.secure = q.get('peersecure') ? q.get('peersecure') === '1' : (+port || 443) === 443; if (n.path) o.path = n.path; }
  if (n.turn) o.config.iceServers.push({ urls: n.turn, username: n.tUser || '', credential: n.tPass || '' });
  return o;
}

/* ===================== HOST (the Dragon) ===================== */
const DEF = { title: 'Amgen Scholars 2025', rounds: 15, time: 15, effect: 'mix', dist: 'balanced', video: true, doubleLast: true, dragon: true, streak: true, ownerBonus: 100, maxPts: 1000, minPts: 400, auto: 0, captions: true, hostPlays: true };
const SCHEMA = [
  { k: 'title', type: 'text' },
  { k: 'rounds', type: 'num', min: 3, max: 60, step: 1 },
  { k: 'time', type: 'num', min: 6, max: 45, step: 1, unit: 's' },
  { k: 'effect', type: 'seg', opts: ['none', 'blur', 'pixel', 'zoom', 'mix'], pre: 'e_' },
  { k: 'dist', type: 'seg', opts: ['balanced', 'random'], pre: 'd_' },
  { k: 'dragon', type: 'bool', hint: 's_dragonH' },
  { k: 'doubleLast', type: 'bool' },
  { k: 'streak', type: 'bool' },
  { k: 'ownerBonus', type: 'num', min: 0, max: 500, step: 50, hint: 's_ownerBonusH' },
  { k: 'maxPts', type: 'num', min: 100, max: 3000, step: 100 },
  { k: 'minPts', type: 'num', min: 0, max: 3000, step: 50 },
  { k: 'video', type: 'bool' },
  { k: 'captions', type: 'bool' },
  { k: 'auto', type: 'num', min: 0, max: 20, step: 1, unit: 's', hint: 's_autoH' },
  { k: 'hostPlays', type: 'bool', hint: 's_hostPlaysH' }
];

const H = {
  active: false, peer: null, pin: null, players: new Map(), settings: Object.assign({}, DEF, store.get('settings', {})),
  phase: 'lobby', deck: [], round: -1, answers: new Map(), acks: {}, sentMedia: {}, lastGo: null, lastReveal: null, lastEnd: null, collect: null,

  async create() {
    this.active = true; this.players.clear(); this.phase = 'lobby';
    const host = this.newPlayer({ id: me.id, name: me.name, avatar: me.avatar, color: me.color, country: me.country, local: true, isHost: true });
    const hc = myCounts(); host.count = hc.n; host.nv = hc.nv; host.isPlayer = this.settings.hostPlays;
    this.players.set(me.id, host);
    const tryOpen = () => new Promise((res, rej) => {
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const p = new Peer(PREFIX + pin, peerOptions());
      p.on('open', () => res({ p, pin }));
      p.on('error', err => { if (err.type === 'unavailable-id') { p.destroy(); res(null); } else rej(err); });
    });
    let r = null;
    for (let i = 0; i < 5 && !r; i++) r = await tryOpen();
    if (!r) throw new Error('no-id');
    this.peer = r.p; this.pin = r.pin;
    this.peer.on('connection', conn => this.onConn(conn));
    this.peer.on('disconnected', () => setTimeout(() => { try { this.peer && !this.peer.destroyed && this.peer.reconnect(); } catch {} }, 1500));
    this.peer.on('error', err => console.warn('host peer error', err.type));
    C.attachLocal(this.pin);
    this.broadcastLobby();
  },
  newPlayer(o) { return Object.assign({ score: 0, streak: 0, connected: true, isPlayer: true, ready: false, count: 0, nv: 0, stats: { correct: 0, wrong: 0, msSum: 0, bestStreak: 0, amazing: 0, ownFound: 0, ownGuesses: 0, bluff: 0 } }, o); },
  pub(p) { return { id: p.id, name: p.name, avatar: p.avatar, color: p.color, country: p.country || '', count: p.count, score: p.score, isHost: !!p.isHost, connected: p.connected, isPlayer: p.isPlayer, ready: !!p.ready || !!p.isHost }; },
  broadcastLobby() { this.broadcast({ t: 'lobby', pin: this.pin, players: [...this.players.values()].map(p => this.pub(p)), settings: this.settings, phase: this.phase }); },
  send(p, msg) {
    if (!p) return;
    if (p.local) { setTimeout(() => C.onMsg(msg), 0); return; }
    if (p.conn && p.conn.open) { try { p.conn.send(msg); } catch (e) { console.warn('send fail', e); } }
  },
  broadcast(msg, filter) { for (const p of this.players.values()) if (p.connected && (!filter || filter(p))) this.send(p, msg); },
  onConn(conn) {
    conn.on('data', d => this.onMsg(conn, d));
    conn.on('close', () => this.onClose(conn));
    conn.on('error', () => this.onClose(conn));
  },
  onClose(conn) {
    const p = [...this.players.values()].find(p => p.conn === conn); if (!p) return;
    p.connected = false; p.conn = null;
    if (this.phase === 'lobby') this.players.delete(p.id);
    this.broadcastLobby(); this.checkAllAnswered(); this.checkCollectDone();
  },
  playerFor(conn) { return conn ? [...this.players.values()].find(p => p.conn === conn) : this.players.get(me.id); },

  onMsg(conn, m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hello') return this.onHello(conn, m);
    const p = this.playerFor(conn); if (!p) return;
    switch (m.t) {
      case 'count': p.count = m.n | 0; p.nv = m.nv | 0; if (this.phase === 'lobby') this.broadcastLobby(); break;
      case 'rdy': if (this.phase === 'lobby') { p.ready = !!m.v; this.broadcastLobby(); } break;
      case 'profile': Object.assign(p, { name: String(m.name || p.name).slice(0, 16), avatar: AVM[m.avatar] ? m.avatar : p.avatar, color: m.color || p.color, country: m.country || '' }); if (this.phase === 'lobby') this.broadcastLobby(); break;
      case 'item': this.onItem(p, m); break;
      case 'itemsDone': if (this.collect && m.rid === this.collect.rid) { this.collect.done.add(p.id); this.checkCollectDone(); } break;
      case 'ready': (this.acks[m.i] ||= new Set()).add(p.id); break;
      case 'ans': this.onAnswer(p, m); break;
      case 'react': this.broadcast({ t: 'react', e: String(m.e).slice(0, 4), n: p.name }); break;
      case 'setting': if (p.isHost) this.setSetting(m.k, m.v); break;
      case 'kick': if (p.isHost) this.kick(m.id); break;
      case 'start': if (p.isHost) this.start(); break;
      case 'next': if (p.isHost) this.next(); break;
      case 'revealNow': if (p.isHost) this.reveal(); break;
      case 'again': if (p.isHost) this.toLobby(); break;
    }
  },
  onHello(conn, m) {
    let p = this.players.get(m.id);
    if (p && p.local) return;
    if (p && p.conn && p.conn !== conn && p.conn.open) { try { p.conn.close(); } catch {} }
    if (!p) {
      p = this.newPlayer({ id: m.id });
      this.players.set(p.id, p);
      this.broadcast({ t: 'joinedFx', n: String(m.name || '?').slice(0, 16) }, q => q.id !== p.id);
    }
    Object.assign(p, { conn, connected: true, name: String(m.name || p.name || '?').slice(0, 16), avatar: AVM[m.avatar] ? m.avatar : 'dna', color: m.color || '#038EEB', country: m.country || '', count: m.n | 0, nv: m.nv | 0 });
    this.send(p, { t: 'welcome', pin: this.pin });
    this.broadcastLobby();
    // a phone that comes back mid-game is put back in sync
    if (this.phase === 'collect') this.send(p, { t: 'collect', got: this.collect?.got || 0, need: this.collect?.need || 0 });
    if (this.phase === 'play' || this.phase === 'reveal') {
      this.send(p, { t: 'start', total: this.deck.length });
      for (const i of [this.round, this.round + 1]) if (this.deck[i]) this.sendMedia(p, i);
      if (this.phase === 'play' && this.lastGo) this.send(p, Object.assign({}, this.lastGo, { yours: this.deck[this.round].owner === p.id, T: Math.max(3, Math.round((this.deadline - Date.now()) / 1000) - 2) }));
      if (this.phase === 'reveal' && this.lastReveal) this.send(p, this.lastReveal);
    }
    if (this.phase === 'end' && this.lastEnd) this.send(p, this.lastEnd);
  },
  setSetting(k, v) {
    const sc = SCHEMA.find(s => s.k === k); if (!sc) return;
    if (sc.type === 'num') v = Math.max(sc.min, Math.min(sc.max, +v || 0));
    if (sc.type === 'bool') v = !!v;
    if (sc.type === 'text') v = String(v).slice(0, 30) || DEF.title;
    if (sc.type === 'seg' && !sc.opts.includes(v)) return;
    this.settings[k] = v; store.set('settings', this.settings);
    if (k === 'hostPlays') this.players.get(me.id).isPlayer = v;
    this.broadcastLobby();
  },
  kick(id) {
    const p = this.players.get(id); if (!p || p.local) return;
    this.send(p, { t: 'kicked' }); setTimeout(() => { try { p.conn?.close(); } catch {} }, 300);
    this.players.delete(id); this.broadcastLobby();
  },

  /* ---- game ---- */
  start() {
    if (this.phase !== 'lobby') return;
    const S = this.settings;
    const players = [...this.players.values()].filter(p => p.isPlayer && p.connected);
    const avail = p => S.video ? p.count : p.count - p.nv;
    const owners = players.filter(p => avail(p) > 0);
    const hostP = this.players.get(me.id);
    if (players.length < 2) return this.send(hostP, { t: 'err', k: 'needPlayers' });
    if ([...this.players.values()].some(p => p.connected && !p.isHost && !p.ready)) return this.send(hostP, { t: 'err', k: 'notAllReady' });
    if (!owners.length) return this.send(hostP, { t: 'err', k: 'needPhotos' });
    for (const p of this.players.values()) { p.score = 0; p.streak = 0; p.stats = this.newPlayer({}).stats; }
    const cap = new Map(owners.map(p => [p.id, avail(p)]));
    const seq = [];
    if (S.dist === 'balanced') {
      let order = shuffle(owners.map(p => p.id));
      while (seq.length < S.rounds && order.length) {
        for (const id of order) { if (seq.length >= S.rounds) break; if (cap.get(id) > 0) { seq.push(id); cap.set(id, cap.get(id) - 1); } }
        order = shuffle(order.filter(id => cap.get(id) > 0));
      }
    } else {
      while (seq.length < S.rounds) {
        const av = owners.filter(p => cap.get(p.id) > 0); if (!av.length) break;
        const tot = av.reduce((s, p) => s + cap.get(p.id), 0); let r = Math.random() * tot, pick = av[0];
        for (const p of av) { r -= cap.get(p.id); if (r <= 0) { pick = p; break; } }
        seq.push(pick.id); cap.set(pick.id, cap.get(pick.id) - 1);
      }
    }
    const perOwner = new Map(); seq.forEach(id => perOwner.set(id, (perOwner.get(id) || 0) + 1));
    this.phase = 'collect';
    this.collect = { rid: uid(), seq, perOwner, need: seq.length, got: 0, items: new Map(), done: new Set() };
    this.broadcast({ t: 'collect', got: 0, need: seq.length });
    for (const [id, k] of perOwner) this.send(this.players.get(id), { t: 'req', rid: this.collect.rid, k, video: S.video });
    this.resetCollectTimer();
  },
  resetCollectTimer() { clearTimeout(this.collectTimer); this.collectTimer = setTimeout(() => this.buildDeck(), 25000); },
  onItem(p, m) {
    if (!this.collect || m.rid !== this.collect.rid) return;
    const arr = this.collect.items.get(p.id) || [];
    arr.push({ owner: p.id, buf: m.buf, mime: m.mime, kind: m.kind, caption: m.caption || '' });
    this.collect.items.set(p.id, arr); this.collect.got++;
    this.broadcast({ t: 'collect', got: this.collect.got, need: this.collect.need });
    this.resetCollectTimer();
  },
  checkCollectDone() {
    if (this.phase !== 'collect' || !this.collect) return;
    const waiting = [...this.collect.perOwner.keys()].filter(id => !this.collect.done.has(id) && this.players.get(id)?.connected);
    if (!waiting.length) setTimeout(() => this.buildDeck(), 900); // let the train reach Pasteur
  },
  buildDeck() {
    if (this.phase !== 'collect' || !this.collect) return;
    clearTimeout(this.collectTimer);
    const c = this.collect, pools = new Map([...c.items].map(([k, v]) => [k, shuffle(v)]));
    const deck = [];
    for (const id of c.seq) { const pl = pools.get(id); if (pl && pl.length) deck.push(pl.pop()); }
    for (let i = 1; i < deck.length; i++) if (deck[i].owner === deck[i - 1].owner) {
      const j = deck.findIndex((d, k) => k > i && d.owner !== deck[i - 1].owner && (!deck[i + 1] || d.owner !== deck[i + 1].owner));
      if (j > 0) [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    this.deck = deck; this.collect = null;
    if (!deck.length) { this.phase = 'lobby'; this.broadcastLobby(); this.send(this.players.get(me.id), { t: 'err', k: 'needPhotos' }); return; }
    const S = this.settings, n = deck.length;
    this.effects = deck.map(() => S.effect === 'mix' ? rnd(['none', 'blur', 'pixel', 'zoom', 'zoom', 'blur', 'pixel']) : S.effect);
    this.dragons = deck.map((_, i) => S.dragon && i > 0 && i < n - 1 && Math.random() < .22);
    this.phase = 'play'; this.round = -1; this.acks = {}; this.sentMedia = {};
    this.broadcast({ t: 'start', total: n });
    this.preload(0); this.preload(1);
    this.beginRound(0);
  },
  sendMedia(p, i) { const d = this.deck[i]; if (d) this.send(p, { t: 'media', i, buf: d.buf, mime: d.mime, kind: d.kind }); },
  preload(i) { if (!this.deck[i] || this.sentMedia[i]) return; this.sentMedia[i] = true; for (const p of this.players.values()) if (p.connected) this.sendMedia(p, i); },
  async beginRound(i) {
    this.round = i; this.phase = 'play'; this.answers = new Map(); this.lastReveal = null;
    const t0 = Date.now();
    while (Date.now() - t0 < 8000) { // everyone must have the photo before the clock starts
      const ack = this.acks[i] || new Set();
      if ([...this.players.values()].every(p => !p.connected || ack.has(p.id))) break;
      await sleep(120);
      if (this.round !== i || !this.active) return;
    }
    const S = this.settings, d = this.deck[i], last = i === this.deck.length - 1;
    const final = S.doubleLast && last && this.deck.length > 2, dragon = !final && this.dragons[i];
    const T = dragon ? Math.max(4, Math.round(S.time / 2)) : S.time;
    const options = [...this.players.values()].filter(p => p.isPlayer).map(p => ({ id: p.id, name: p.name, avatar: p.avatar, color: p.color }));
    this.lastGo = { t: 'go', i, total: this.deck.length, T, effect: this.effects[i], mult: final ? 2 : dragon ? 1.5 : 1, dragon, final, options };
    this.roundStart = Date.now(); this.deadline = this.roundStart + T * 1000 + 2500;
    for (const p of this.players.values()) if (p.connected) this.send(p, Object.assign({}, this.lastGo, { yours: d.owner === p.id }));
    this.preload(i + 1);
    clearTimeout(this.roundTimer); this.roundTimer = setTimeout(() => this.reveal(), this.deadline - Date.now());
    this.broadcastCount();
  },
  eligible() { const d = this.deck[this.round]; return [...this.players.values()].filter(p => p.isPlayer && p.connected && p.id !== d.owner); },
  broadcastCount() { this.broadcast({ t: 'count', i: this.round, a: this.answers.size, n: this.eligible().length, who: [...this.answers.keys()] }); },
  onAnswer(p, m) {
    if (this.phase !== 'play' || m.i !== this.round || !p.isPlayer || this.answers.has(p.id)) return;
    if (this.deck[this.round].owner === p.id) return;
    const T = this.lastGo.T * 1000, hostMs = Date.now() - this.roundStart;
    const ms = Math.max(0, Math.min(T, Math.min(+m.ms || hostMs, hostMs + 1000)));
    this.answers.set(p.id, { target: m.target, ms });
    this.broadcastCount(); this.checkAllAnswered();
  },
  checkAllAnswered() {
    if (this.phase !== 'play') return;
    if (this.eligible().every(p => this.answers.has(p.id))) setTimeout(() => this.reveal(), 400);
  },
  reveal() {
    if (this.phase !== 'play') return;
    clearTimeout(this.roundTimer); this.phase = 'reveal';
    const S = this.settings, i = this.round, d = this.deck[i], owner = this.players.get(d.owner);
    const G = this.lastGo, mult = G.mult, T = G.T * 1000;
    const results = []; let wrong = 0, found = 0, guesses = 0;
    for (const p of this.players.values()) {
      if (!p.isPlayer || p.id === d.owner) continue;
      const a = this.answers.get(p.id), prev = p.score, prevStreak = p.streak;
      const correct = !!a && a.target === d.owner;
      if (correct) {
        p.streak++; p.stats.correct++; p.stats.msSum += a.ms; p.stats.bestStreak = Math.max(p.stats.bestStreak, p.streak); found++;
        if (a.ms < AMAZING_MS) p.stats.amazing++;
        let pts = S.minPts + (S.maxPts - S.minPts) * (1 - a.ms / T);
        if (S.streak && p.streak >= 2) pts += 100 * Math.min(p.streak - 1, 4);
        p.score += Math.round(pts * mult);
      } else { p.streak = 0; p.stats.wrong++; if (a) wrong++; }
      if (a) guesses++;
      results.push({ id: p.id, target: a ? a.target : null, ms: a ? a.ms : null, correct, pts: p.score - prev, streak: p.streak,
        amazing: correct && a.ms < AMAZING_MS, ripped: !correct && prevStreak >= 3 });
    }
    let ownerPts = 0;
    if (owner) {
      ownerPts = Math.round(wrong * S.ownerBonus * mult); owner.score += ownerPts;
      owner.stats.ownFound += found; owner.stats.ownGuesses += guesses; owner.stats.bluff += ownerPts;
    }
    const last = i >= this.deck.length - 1;
    this.lastReveal = { t: 'reveal', i, total: this.deck.length, owner: d.owner, caption: S.captions ? d.caption : '', results, ownerPts, last, auto: S.auto,
      scores: [...this.players.values()].filter(p => p.isPlayer).map(p => ({ id: p.id, name: p.name, avatar: p.avatar, color: p.color, score: p.score })).sort((a, b) => b.score - a.score) };
    this.broadcast(this.lastReveal);
    if (S.auto > 0) { clearTimeout(this.autoTimer); this.autoTimer = setTimeout(() => this.next(), S.auto * 1000 + 600); }
  },
  next() {
    clearTimeout(this.autoTimer);
    if (this.phase !== 'reveal') return;
    if (this.round >= this.deck.length - 1) return this.end();
    this.beginRound(this.round + 1);
  },
  end() {
    this.phase = 'end';
    const ps = [...this.players.values()].filter(p => p.isPlayer);
    const ranking = ps.map(p => ({ id: p.id, name: p.name, avatar: p.avatar, color: p.color, country: p.country || '', score: p.score })).sort((a, b) => b.score - a.score);
    const pick = (ok, val, min) => { const c = ps.filter(ok); if (!c.length) return null; return c.reduce((a, b) => (min ? val(b) < val(a) : val(b) > val(a)) ? b : a); };
    const aw = [], used = new Set();
    const add = (k, p) => { if (p) aw.push({ k, id: p.id, name: p.name, avatar: p.avatar, color: p.color }); };
    add('eye', pick(p => p.stats.correct > 0, p => p.stats.correct));
    add('fast', pick(p => p.stats.correct >= 2, p => p.stats.msSum / p.stats.correct, true));
    add('streak', pick(p => p.stats.bestStreak >= 3, p => p.stats.bestStreak));
    add('ripped', pick(p => p.stats.wrong > 0, p => p.stats.wrong));
    add('jim', pick(p => p.stats.bluff > 0, p => p.stats.bluff));
    const walls = pick(p => p.stats.ownFound > 0, p => p.stats.ownFound / p.stats.ownGuesses); add('walls', walls);
    add('lost', pick(p => p.stats.ownGuesses > 0 && p !== walls, p => p.stats.ownFound / p.stats.ownGuesses, true));
    if (ranking.length >= 3) { const lastP = ps.find(p => p.id === ranking[ranking.length - 1].id); add('crepe', lastP); }
    this.lastEnd = { t: 'end', ranking, awards: aw };
    this.broadcast(this.lastEnd);
  },
  toLobby() {
    this.phase = 'lobby'; this.deck = []; this.lastEnd = null;
    for (const [id, p] of this.players) { if (!p.connected) this.players.delete(id); else { p.score = 0; p.ready = false; } }
    this.broadcastLobby();
  },
  destroy() {
    this.active = false; [this.roundTimer, this.autoTimer, this.collectTimer].forEach(clearTimeout);
    try { this.broadcast({ t: 'bye' }); } catch {}
    setTimeout(() => { try { this.peer?.destroy(); } catch {} this.peer = null; }, 300);
    this.players.clear();
  }
};

/* ===================== CLIENT (every phone, host included) ===================== */
const C = {
  pin: null, conn: null, peer: null, local: false, ready: false, lobby: null, media: new Map(), cur: null, wanted: false, retries: 0, isHost: false,
  attachLocal(pin) { this.local = true; this.isHost = true; this.pin = pin; this.wanted = true; keepAwake(true); show('lobby'); },
  sendHost(m) {
    if (this.local) { H.onMsg(null, m); return; }
    if (this.conn && this.conn.open) { try { this.conn.send(m); } catch (e) { console.warn(e); } }
  },
  hello() { const c = myCounts(); return { t: 'hello', id: me.id, name: me.name, avatar: me.avatar, color: me.color, country: me.country, n: c.n, nv: c.nv }; },
  join(pin) {
    this.pin = pin; this.wanted = true; this.isHost = false; this.local = false;
    toast(t('connecting'), 8000);
    const go = () => {
      const conn = this.peer.connect(PREFIX + pin, { reliable: true });
      let opened = false;
      conn.on('open', () => { opened = true; this.conn = conn; this.retries = 0; conn.send(this.hello()); keepAwake(true); });
      conn.on('data', d => this.onMsg(d));
      conn.on('close', () => { if (this.conn === conn) this.conn = null; if (this.wanted) this.reconnect(); });
      conn.on('error', () => {});
      setTimeout(() => { if (!opened && this.wanted && this.conn !== conn) { try { conn.close(); } catch {} this.reconnect(); } }, 9000);
    };
    if (this.peer && !this.peer.destroyed && this.peer.open) return go();
    try { this.peer?.destroy(); } catch {}
    this.peer = new Peer(undefined, peerOptions());
    this.peer.on('open', go);
    this.peer.on('disconnected', () => { try { this.peer.reconnect(); } catch {} });
    this.peer.on('error', err => {
      if (err.type === 'peer-unavailable') { if (this.retries > 0) return this.reconnect(true); this.leave(); toast(t('noGame')); }
      else if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(err.type)) { if (!this.conn) toast(t('netErr')); }
      else console.warn('peer error', err.type);
    });
  },
  reconnect(fromErr) {
    if (!this.wanted || this.local) return;
    if (++this.retries > 8) { toast(t('hostLeft')); this.leave(); return; }
    toast(t('lost'), 3000);
    setTimeout(() => { if (this.wanted && !this.conn) this.join(this.pin); }, fromErr ? 2500 : 1200);
  },
  leave() {
    this.wanted = false; keepAwake(false);
    if (this.local) H.destroy();
    try { this.conn?.close(); } catch {} try { this.peer?.destroy(); } catch {}
    this.conn = null; this.peer = null; this.pin = null; this.local = false; this.isHost = false; this.lobby = null;
    stopEffect(); clearInterval(this.tickTimer); clearInterval(this.autoTick); clearInterval(quipTimer);
    this.media.forEach(m => URL.revokeObjectURL(m.url)); this.media.clear();
    show('home');
  },

  async onMsg(m) {
    if (!m || typeof m !== 'object') return;
    switch (m.t) {
      case 'welcome': SFX.chime(); clearTimeout(toast._t); $('#toast').classList.remove('on'); break;
      case 'lobby': {
        this.lobby = m;
        const mine = m.players.find(p => p.id === me.id); this.ready = !!(mine && mine.ready);
        const owners = Math.max(1, m.players.filter(p => p.isPlayer && p.count > 0).length);
        setHandSize(Math.ceil(m.settings.rounds / owners) + 2);
        if (m.phase === 'lobby' && !['lib', 'lobby'].includes(screen)) { stopEffect(); clearInterval(quipTimer); show('lobby'); }
        if (screen === 'lib' && m.phase === 'lobby') screenBeforeLib = 'lobby';
        renderLobby(); break;
      }
      case 'joinedFx': flyEmoji('👋', m.n); break;
      case 'kicked': this.wanted = false; this.leave(); toast(t('kicked')); break;
      case 'bye': if (!this.local) { this.wanted = false; this.leave(); toast(t('hostLeft')); } break;
      case 'err': toast(t(m.k)); break;
      case 'collect': renderCollect(m); break;
      case 'req': {
        const items = await pickMedia(m.k, m.video);
        for (const it of items) { const buf = await it.blob.arrayBuffer(); this.sendHost({ t: 'item', rid: m.rid, buf, mime: it.mime, kind: it.kind, caption: it.caption || '' }); await sleep(20); }
        this.sendHost({ t: 'itemsDone', rid: m.rid, n: items.length }); break;
      }
      case 'start': this.media.forEach(x => URL.revokeObjectURL(x.url)); this.media.clear(); this.cur = null; break;
      case 'media': {
        if (this.media.has(m.i)) { this.sendHost({ t: 'ready', i: m.i }); break; }
        this.media.set(m.i, { url: URL.createObjectURL(new Blob([m.buf], { type: m.mime })), kind: m.kind });
        for (const k of [...this.media.keys()]) if (k < m.i - 2) { URL.revokeObjectURL(this.media.get(k).url); this.media.delete(k); }
        this.sendHost({ t: 'ready', i: m.i });
        if (this.cur && this.cur.i === m.i && !this.cur.shown) startRound();
        break;
      }
      case 'go': clearInterval(quipTimer); this.cur = Object.assign({}, m, { shown: false, answered: null }); startRound(); break;
      case 'count': if (this.cur && this.cur.i === m.i) renderCount(m); break;
      case 'reveal': renderReveal(m); break;
      case 'end': renderEnd(m); break;
      case 'react': flyEmoji(m.e, m.n); break;
    }
  }
};

/* ---------- home actions ---------- */
function canPlay() {
  if (!me.name) { toast(t('needName')); $('#meName').focus(); return false; }
  if (typeof Peer === 'undefined') { toast(t('netErr')); return false; }
  return true;
}
$('#createBtn').onclick = async () => {
  if (!canPlay()) return;
  $('#createBtn').disabled = true;
  try { await H.create(); } catch (e) { console.warn(e); toast(t('netErr')); H.active = false; }
  $('#createBtn').disabled = false;
};
$('#joinBtn').onclick = () => {
  if (!canPlay()) return;
  const pin = $('#pinIn').value.replace(/\D/g, '');
  if (pin.length !== 4) { toast(t('badPin')); return; }
  C.retries = 0; C.join(pin);
};
$('#pinIn').oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); };
$('#pinIn').onkeydown = e => { if (e.key === 'Enter') $('#joinBtn').click(); };

/* ---------- lobby ---------- */
let qrFor = null;
const CHECK = '<svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function renderLobby() {
  const L0 = C.lobby; if (!L0) return;
  const S = L0.settings, host = C.isHost;
  $('#lobbyTitle').textContent = S.title;
  $('#pinShow').textContent = L0.pin;
  const http = location.protocol.startsWith('http'), link = location.origin + location.pathname + '?join=' + L0.pin;
  if (http && qrFor !== link && typeof QRCode !== 'undefined') { $('#qr').innerHTML = ''; new QRCode($('#qr'), { text: link, width: 112, height: 112, colorDark: '#1D2140', colorLight: '#ffffff' }); qrFor = link; }
  $('#qrCard').classList.toggle('hidden', !http);
  const ps = L0.players;
  $('#pCount').textContent = ps.filter(p => p.isPlayer).length + ' / ' + ps.length;
  $('#plist').innerHTML = ps.map(p => `<div class="r ${p.connected ? '' : 'off'}">
     ${avChip(p.avatar, p.color, 40)}
     <div class="grow"><div class="nm">${esc(p.name)}${p.id === me.id ? ` <span class="label" style="letter-spacing:0">(${t('you')})</span>` : ''}</div>
       <div class="label" style="letter-spacing:.04em">${p.isPlayer ? t('photos', p.count) : 'big screen'}</div></div>
     ${flagSVG(p.country, 24)}
     ${p.isHost ? `<span class="stamp-tag">${t('dragon')}</span>` : p.ready ? `<span class="stamp-tag">✓ ${t('readyTag')}</span>` : `<span class="stamp-tag wait">…</span>`}
     ${host && !p.isHost ? `<button class="kick" data-kick="${p.id}" aria-label="kick">✕</button>` : ''}
   </div>`).join('');
  renderSettings(S, !host);
  $('#protoLock').textContent = host ? '' : '🔒 ' + t('dragon');
  $('#startBtn').classList.toggle('hidden', !host);
  $('#readyBtn').classList.toggle('hidden', host);
  $('#readyBtn').className = 'btn ' + (C.ready ? '' : 'green') + (host ? ' hidden' : '');
  $('#readyBtn').textContent = C.ready ? t('notReadyBtn') : t('imReady');
  const players = ps.filter(p => p.isPlayer && p.connected), owners = players.filter(p => p.count > 0);
  const waiting = ps.filter(p => p.connected && !p.isHost && !p.ready);
  $('#startBtn').disabled = players.length < 2 || !owners.length || waiting.length > 0;
  $('#lobbyHint').textContent = players.length < 2 ? t('needPlayers') : !owners.length ? t('needPhotos')
    : waiting.length ? t('waitReady', waiting.map(p => p.name).join(', ')) : host ? '' : t('waitHost');
}
$('#plist').onclick = e => { const b = e.target.closest('[data-kick]'); if (b) C.sendHost({ t: 'kick', id: b.dataset.kick }); };
$('#startBtn').onclick = () => C.sendHost({ t: 'start' });
$('#readyBtn').onclick = () => { SFX.tap(); vibrate(15); C.sendHost({ t: 'rdy', v: !C.ready }); };
$('#leaveLobby').onclick = () => { if (confirm(t('leaveQ'))) C.leave(); };
$('#shareBtn').onclick = async () => {
  const link = location.origin + location.pathname + '?join=' + C.lobby.pin;
  try { if (navigator.share) await navigator.share({ title: 'Amgen Photo Roulette', text: `${t('shareText')} ${t('roomNo')} ${C.lobby.pin}`, url: link }); else { await navigator.clipboard.writeText(link); toast(t('copied')); } } catch {}
};
function renderSettings(S, locked) {
  const box = $('#settings'); box.classList.toggle('locked', locked);
  box.innerHTML = SCHEMA.map((sc, n) => {
    const v = S[sc.k], no = `<span class="no">${String(n + 1).padStart(2, '0')}</span>`;
    const lab = `<label>${t('s_' + sc.k)}${sc.hint ? `<span class="hint">${t(sc.hint)}</span>` : ''}</label>`;
    if (sc.type === 'num') return `<div class="s">${no}${lab}<div class="stepper"><button data-step="${sc.k}" data-d="-1">−</button><b>${v}${sc.unit || ''}</b><button data-step="${sc.k}" data-d="1">+</button></div></div>`;
    if (sc.type === 'bool') return `<div class="s">${no}${lab}<button class="check ${v ? 'on' : ''}" data-bool="${sc.k}" aria-pressed="${v}">${v ? CHECK : ''}</button></div>`;
    if (sc.type === 'seg') return `<div class="s block">${no}${lab}<div class="seg">${sc.opts.map(o => `<button data-seg="${sc.k}" data-v="${o}" class="${v === o ? 'sel' : ''}">${t(sc.pre + o)}</button>`).join('')}</div></div>`;
    if (sc.type === 'text') return `<div class="s block">${no}${lab}<input class="textin" data-text="${sc.k}" value="${esc(v)}" maxlength="30" ${locked ? 'disabled' : ''}></div>`;
  }).join('');
}
$('#settings').onclick = e => {
  if (!C.isHost) return;
  const st = e.target.closest('[data-step]'), bo = e.target.closest('[data-bool]'), sg = e.target.closest('[data-seg]');
  const S = C.lobby.settings;
  if (st) { const sc = SCHEMA.find(s => s.k === st.dataset.step); C.sendHost({ t: 'setting', k: sc.k, v: S[sc.k] + sc.step * +st.dataset.d }); }
  if (bo) C.sendHost({ t: 'setting', k: bo.dataset.bool, v: !S[bo.dataset.bool] });
  if (sg) C.sendHost({ t: 'setting', k: sg.dataset.seg, v: sg.dataset.v });
};
$('#settings').addEventListener('change', e => { const x = e.target.closest('[data-text]'); if (x && C.isHost) C.sendHost({ t: 'setting', k: x.dataset.text, v: x.value }); });

/* ---------- loading screen: the commute from Cité U to Pasteur ---------- */
const STATIONS = [
  { n: 'Cité Universitaire', s: 'RER B' },
  { n: 'Denfert-Rochereau', s: 'B ↔ 6' },
  { n: 'Raspail', s: '' },
  { n: 'Edgar Quinet', s: '' },
  { n: 'Montparnasse–Bienvenüe', s: '' },
  { n: 'Pasteur', s: 'Institut Pasteur ★' }
];
const MAP = { x: 30, y0: 22, dy: 46 };
function metroMapSVG() {
  const { x, y0, dy } = MAP, yN = y0 + dy * (STATIONS.length - 1), H_ = yN + 24;
  let s = `<svg viewBox="0 0 320 ${H_}" aria-hidden="true">`;
  s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + dy}" stroke="#5291CE" stroke-width="10"/>`;
  s += `<line x1="${x}" y1="${y0 + dy}" x2="${x}" y2="${yN}" stroke="#6ECA97" stroke-width="10"/>`;
  STATIONS.forEach((st, i) => {
    const y = y0 + i * dy, big = i === 0 || i === 1 || i === STATIONS.length - 1;
    s += i === 1 ? `<rect x="${x - 11}" y="${y - 8}" width="22" height="16" rx="8" fill="#fff" stroke="#1D2140" stroke-width="2.5"/>` : `<circle cx="${x}" cy="${y}" r="${big ? 8 : 6}" fill="#fff" stroke="#1D2140" stroke-width="2.5"/>`;
    s += `<text x="${x + 24}" y="${y + 5}" font-family="Courier Prime,monospace" font-weight="700" font-size="${i === STATIONS.length - 1 ? 18 : 15}" fill="#1D2140">${st.n}</text>`;
    if (st.s) s += `<text x="${x + 24}" y="${y + 20}" font-family="Courier Prime,monospace" font-size="11" fill="#7A7668">${st.s}</text>`;
  });
  s += `<g class="train" id="train"><rect x="${x - 12}" y="${y0 - 16}" width="24" height="32" rx="7" fill="#E5452B" stroke="#1D2140" stroke-width="2.5"/><rect x="${x - 7}" y="${y0 - 10}" width="14" height="8" rx="2" fill="#FBF8F1" stroke="#1D2140" stroke-width="1.5"/><circle cx="${x - 5}" cy="${y0 + 8}" r="2" fill="#F2B705"/><circle cx="${x + 5}" cy="${y0 + 8}" r="2" fill="#F2B705"/></g>`;
  return s + '</svg>';
}
let quipTimer, quipOrder = [], lastProg = -1;
function nextQuip() {
  const q = t('quips'); if (!quipOrder.length) quipOrder = shuffle(q.map((_, i) => i));
  const el = $('#quip'); el.style.opacity = 0;
  setTimeout(() => { el.textContent = q[quipOrder.pop()] || ''; el.style.opacity = 1; }, 250);
}
function renderCollect(m) {
  if (screen !== 'collect') {
    show('collect'); $('#metroMap').innerHTML = metroMapSVG(); lastProg = -1;
    nextQuip(); clearInterval(quipTimer); quipTimer = setInterval(nextQuip, 2600);
  }
  $('#collectTxt').textContent = t('collectTxt', m.got, m.need);
  const p = m.need ? m.got / m.need : 0;
  if (p !== lastProg) { lastProg = p; const tr = $('#train'); if (tr) tr.style.transform = `translateY(${p * MAP.dy * (STATIONS.length - 1)}px)`; }
}

/* ---------- play ---------- */
let fxRaf = null;
function stopEffect() { cancelAnimationFrame(fxRaf); fxRaf = null; }
function playerById(id) { return (C.lobby?.players || []).find(p => p.id === id) || (C.cur?.options || []).find(p => p.id === id) || { name: '?', avatar: 'dna', color: '#999' }; }
const isPlayerMe = () => !!(C.cur?.options || []).find(o => o.id === me.id);

function startRound() {
  const m = C.cur; if (!m) return;
  const md = C.media.get(m.i);
  show('play');
  $('#s-play').classList.toggle('wide', !isPlayerMe());
  $('#roundTxt').textContent = `Nº ${m.i + 1}/${m.total}`;
  const fb = $('#flagbar');
  fb.className = 'flagbar' + (m.dragon ? ' dragon' : m.final ? ' final' : ' hidden');
  fb.textContent = m.dragon ? '×1.5' : m.final ? '×2' : '';
  $('#polaroid').style.setProperty('--rot', (Math.random() * 3 - 1.5).toFixed(2) + 'deg');
  $('#scrawl').textContent = m.yours ? '← ' + t('ownerRound').toLowerCase() : '?';
  const stage = $('#stage');
  if (!md) { stage.innerHTML = `<div class="spin" style="position:absolute;inset:0"></div>`; $('#answerZone').innerHTML = ''; return; }
  if (m.shown) return; m.shown = true;
  stopEffect(); clearInterval(C.tickTimer);
  const isVideo = md.kind === 'video';
  stage.innerHTML = `${isVideo ? '' : `<div class="bgfill" style="background-image:url('${md.url}')"></div>`}
    ${isVideo ? `<video class="media" src="${md.url}" autoplay muted loop playsinline></video><button class="sq unmute" id="unmute">♪̸</button>` : `<img class="media" src="${md.url}" alt="">`}`;
  if (isVideo) { const v = stage.querySelector('video'); v.play?.().catch(() => {}); $('#unmute').onclick = () => { v.muted = !v.muted; $('#unmute').textContent = v.muted ? '♪̸' : '♪'; }; }
  if (m.final) $('#flagbar').textContent = t('finalRound');
  if (m.dragon) {
    stage.insertAdjacentHTML('beforeend', `<div class="dragonbanner"><div>${avChip('dragon', '#2F8F5B', 36)}<span>${t('dragonRound')}<small>${t('dragonSub')}</small></span></div></div>`);
    SFX.dragon(); vibrate([60, 40, 60]);
  }
  const T = m.T * 1000;
  if (!m.yours) applyEffect(m.effect, T, isVideo);
  else stage.insertAdjacentHTML('beforeend', `<div class="note">${t('yours')}</div>`);
  const bar = $('#timerBar'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; void bar.offsetWidth;
  bar.style.transition = `transform ${m.T}s linear`; bar.style.transform = 'scaleX(0)';
  m.t0 = performance.now();
  C.tickTimer = setInterval(() => { const left = T - (performance.now() - m.t0); if (left < 3200 && left > 0 && !m.answered) SFX.tick(); if (left <= 0) clearInterval(C.tickTimer); }, 1000);
  if (!m.dragon) SFX.go();
  vibrate(25);
  renderAnswers();
  $('#forceReveal').classList.toggle('hidden', !C.isHost);
  renderReactBar('#reactPlay');
}
function renderAnswers() {
  const m = C.cur, z = $('#answerZone');
  if (m.yours) { z.innerHTML = `<div class="waiting" id="cnt"></div>`; return; }
  if (!isPlayerMe()) {
    z.innerHTML = `<div class="waiting">${t('whose')}</div><div class="dots" id="dots">${m.options.map(o => `<span class="av" data-p="${o.id}" style="width:40px;height:40px">${avatarSVG(o.avatar, o.color, 34)}</span>`).join('')}</div><div class="waiting" id="cnt"></div>`;
    return;
  }
  if (m.answered) {
    const o = m.options.find(o => o.id === m.answered);
    z.innerHTML = `<div class="answers"><div class="ans picked" style="grid-column:1/-1">${avChip(o.avatar, o.color, 38)}<span>${esc(o.name)}</span></div></div><div class="waiting">${t('locked')}</div><div class="waiting" id="cnt"></div>`;
    return;
  }
  z.innerHTML = `<div class="answers">${m.options.filter(o => o.id !== me.id).map(o => `<button class="ans" data-a="${o.id}">${avChip(o.avatar, o.color, 38)}<span>${esc(o.name)}</span></button>`).join('')}</div>`;
}
$('#answerZone').onclick = e => {
  const b = e.target.closest('[data-a]'); const m = C.cur; if (!b || !m || m.answered) return;
  const ms = Math.round(performance.now() - m.t0);
  if (ms > m.T * 1000 + 300) return;
  m.answered = b.dataset.a; SFX.tap(); vibrate(15);
  C.sendHost({ t: 'ans', i: m.i, target: m.answered, ms });
  renderAnswers();
};
function renderCount(c) {
  const el = $('#cnt'); if (el) el.textContent = t('answered', c.a, c.n);
  $$('#dots [data-p]').forEach(d => d.classList.toggle('done', c.who.includes(d.dataset.p)));
}
$('#forceReveal').onclick = () => C.sendHost({ t: 'revealNow' });

function applyEffect(effect, T, isVideo) {
  const el = $('#stage .media'); if (!el) return;
  const dur = T * .72;
  if (effect === 'pixel' && isVideo) effect = 'blur';
  if (effect === 'blur') {
    el.style.filter = 'blur(38px)'; void el.offsetWidth;
    el.style.transition = `filter ${dur}ms cubic-bezier(.3,.1,.6,1)`; el.style.filter = 'blur(0px)';
  } else if (effect === 'zoom') {
    el.style.transformOrigin = `${20 + Math.random() * 60}% ${20 + Math.random() * 60}%`; el.style.transform = 'scale(6)'; void el.offsetWidth;
    el.style.transition = `transform ${dur}ms cubic-bezier(.45,0,.4,1)`; el.style.transform = 'scale(1)';
  } else if (effect === 'pixel') {
    const img = el;
    const run = () => {
      const w = img.naturalWidth, h = img.naturalHeight; if (!w) return;
      const cv = document.createElement('canvas'); cv.className = 'media'; cv.width = w; cv.height = h;
      const g = cv.getContext('2d'), small = document.createElement('canvas'), sg = small.getContext('2d');
      img.replaceWith(cv);
      const t0 = performance.now();
      const frame = () => {
        const p = Math.min(1, (performance.now() - t0) / dur), e = p * p;
        if (p >= 1) { g.imageSmoothingEnabled = true; g.drawImage(img, 0, 0, w, h); return; }
        const blocks = Math.round(6 + (Math.max(w, h) - 6) * e * e);
        const sw = Math.max(1, Math.round(blocks * w / Math.max(w, h))), sh = Math.max(1, Math.round(blocks * h / Math.max(w, h)));
        small.width = sw; small.height = sh; sg.drawImage(img, 0, 0, sw, sh);
        g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); g.drawImage(small, 0, 0, sw, sh, 0, 0, w, h);
        fxRaf = requestAnimationFrame(frame);
      };
      frame();
    };
    img.complete && img.naturalWidth ? run() : img.addEventListener('load', run, { once: true });
  }
}

/* ---------- reveal ---------- */
function renderReveal(r) {
  stopEffect(); clearInterval(C.tickTimer); clearInterval(C.autoTick);
  show('reveal');
  const owner = playerById(r.owner), mine = r.results.find(x => x.id === me.id);
  $('#roundTxt2').textContent = `Nº ${r.i + 1}/${r.total}`;
  const st = $('#stamp');
  if (r.owner === me.id) { st.className = 'stamp neutral'; st.innerHTML = `${t('ownerRound')}${r.ownerPts ? `<small>+${r.ownerPts} ${t('pts')} · poker face</small>` : ''}`; }
  else if (mine) {
    if (mine.amazing) { st.className = 'stamp amazing'; st.innerHTML = `Simply Amazing!<small>+${mine.pts} ${t('pts')} · ${(Math.floor(mine.ms / 100) / 10).toFixed(1)}s</small>`; SFX.amazing(); vibrate([20, 30, 20, 30, 60]); }
    else if (mine.correct) { st.className = 'stamp'; st.innerHTML = `${t('correct')}<small>+${mine.pts} ${t('pts')}</small>`; SFX.ok(); vibrate([20, 40, 20]); }
    else if (mine.ripped) { st.className = 'stamp ko'; st.innerHTML = `Ripped shorts!<small>${mine.target ? t('wrong') : t('missed')}</small>`; SFX.no(); vibrate(150); }
    else { st.className = 'stamp ko'; st.textContent = mine.target ? t('wrong') : t('missed'); SFX.no(); vibrate(120); }
  } else { st.className = 'stamp neutral'; st.textContent = r.results.length && r.results.every(x => x.correct) ? t('everyone') : !r.results.some(x => x.correct) ? t('nobody') : t('itWas') + ' ' + owner.name; }
  // replay the animation
  st.style.animation = 'none'; void st.offsetWidth; st.style.animation = '';
  const md = C.media.get(r.i);
  $('#rvStage').innerHTML = md ? (md.kind === 'video' ? `<video class="media" src="${md.url}" autoplay muted loop playsinline style="object-fit:cover"></video>` : `<img class="media" src="${md.url}" alt="" style="object-fit:cover">`) : '';
  $('#rvScrawl').textContent = owner.name;
  $('#rvAv').style.cssText = 'margin-top:8px;width:60px;height:60px'; $('#rvAv').innerHTML = avatarSVG(owner.avatar, owner.color, 52);
  $('#rvName').textContent = owner.name;
  $('#rvJob').textContent = (AVM[owner.avatar] || AV[0]).job;
  $('#rvCap').textContent = r.caption ? `“${r.caption}”` : '';
  $('#rvRes').innerHTML = r.results.map(x => {
    const p = playerById(x.id), g = x.target ? playerById(x.target) : null;
    const tag = x.amazing ? `<span class="tiny-stamp" style="color:var(--amgen)">simply amazing</span>` : x.ripped ? `<span class="tiny-stamp" style="color:var(--tomato)">ripped shorts</span>` : x.streak >= 3 ? `<span class="tiny-stamp" style="color:var(--green)">streak ${x.streak}</span>` : '';
    return `<div class="r">${avChip(p.avatar, p.color, 30)}<span class="grow" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.name)} → ${g ? esc(g.name) : `<span class="mute">${t('noAnswer')}</span>`}</span>
      ${tag}${x.correct ? `<span class="mute small">${(x.ms / 1000).toFixed(1)}s</span><span class="ok pts">+${x.pts}</span>` : `<span class="ko">✕</span>`}</div>`;
  }).join('') + (r.ownerPts ? `<div class="r">${avChip(owner.avatar, owner.color, 30)}<span class="grow">${esc(owner.name)} · poker face</span><span class="ok pts">+${r.ownerPts}</span></div>` : '');
  const deltas = new Map(r.results.map(x => [x.id, x.pts])); deltas.set(r.owner, r.ownerPts);
  renderFoos($('#board'), r.scores, deltas);
  const nb = $('#nextBtn');
  nb.classList.toggle('hidden', !C.isHost);
  nb.textContent = r.last ? t('last') : t('next');
  const tag = $('#autoTag');
  if (r.auto > 0) { let s = r.auto; tag.textContent = t('nextIn', s); C.autoTick = setInterval(() => { s--; tag.textContent = s > 0 ? t('nextIn', s) : '…'; if (s <= 0) clearInterval(C.autoTick); }, 1000); }
  else tag.textContent = C.isHost ? '' : t('waitNext');
  renderReactBar('#reactRev');
}
/* scoreboard: each player is a babyfoot figure sliding along a rod */
function renderFoos(el, scores, deltas, offset = 0) {
  const max = Math.max(1, ...scores.map(s => s.score));
  el.innerHTML = scores.map((s, k) => `<div class="r ${s.id === me.id ? 'me' : ''}"><span class="rk">${k + 1 + offset}</span>${avChip(s.avatar, s.color, 32)}
    <div style="min-width:0"><div class="nm">${esc(s.name)}</div><div class="rod"><span class="man" data-to="${(s.score / max * 100).toFixed(1)}" style="left:${deltas ? Math.max(0, (s.score - (deltas.get(s.id) || 0)) / max * 100).toFixed(1) : (s.score / max * 100).toFixed(1)}%">${footmanSVG(s.color)}</span></div></div>
    <span class="sc">${s.score}${deltas && deltas.get(s.id) ? `<span class="d">+${deltas.get(s.id)}</span>` : ''}</span></div>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll('.man').forEach(m => m.style.left = m.dataset.to + '%')));
}
$('#nextBtn').onclick = () => C.sendHost({ t: 'next' });

/* ---------- end: Cambridge symposium + The Dundies ---------- */
const AWARD_NAMES = { eye: 'The Dragon\'s Eye', fast: 'Mangez et Cassez-vous', streak: 'Babyfoot Legend', ripped: 'Ripped Shorts', jim: 'The Jim Halpert', walls: 'Cité U Thin Walls', lost: 'Lost on the RER B', crepe: 'Crêpe Genia' };
const AWARD_ICON = { eye: 'dragon', fast: 'pipette', streak: 'babyfoot', ripped: 'shorts', jim: 'microscope', walls: 'plate', lost: 'metro', crepe: 'crepe' };
function renderEnd(e) {
  stopEffect(); clearInterval(C.autoTick);
  show('end'); SFX.fanfare(); confetti();
  const r = e.ranking, order = [r[1], r[0], r[2]], cls = ['p2', 'p1', 'p3'], num = [2, 1, 3];
  $('#podium').innerHTML = order.map((p, k) => p ? `<div class="p ${cls[k]}">${avChip(p.avatar, p.color, k === 1 ? 72 : 54)}<div class="nm">${esc(p.name)}</div><div class="box"><b>${num[k]}</b><span>${p.score} ${t('pts')}</span></div></div>` : '<div></div>').join('')
    + (r[0] ? `<div class="stamp amazing">Simply Amazing!</div>` : '');
  const rest = r.slice(3);
  $('#restBoard').classList.toggle('hidden', !rest.length);
  if (rest.length) renderFoos($('#restBoard'), rest, null, 3);
  $('#dundies').innerHTML = e.awards.map(a => `<div class="dundie"><span class="trophy">${avChip(AWARD_ICON[a.k], '#F2B705', 34)}</span><h4>${AWARD_NAMES[a.k]}</h4>
    <div class="w">${avChip(a.avatar, a.color, 28)}<span>${esc(a.name)}</span></div><div class="d">${t('a_' + a.k)}</div></div>`).join('');
  // country standings, Eurovision style
  const by = new Map();
  for (const p of r) { const c = p.country || 'xx'; const o = by.get(c) || { sum: 0, n: 0 }; o.sum += p.score; o.n++; by.set(c, o); }
  const rows = [...by].map(([c, o]) => ({ c, avg: Math.round(o.sum / o.n), n: o.n })).sort((a, b) => b.avg - a.avg);
  $('#countryList').innerHTML = rows.map((x, k) => `<div class="r"><span class="mute" style="width:16px">${k + 1}</span>${flagSVG(x.c, 30)}<span class="grow">${x.c === 'xx' ? t('other') : FLAGS[x.c].name} <span class="mute">×${x.n}</span></span><span class="pts">${t('avg')} ${x.avg}</span></div>`).join('');
  $('#againBtn').classList.toggle('hidden', !C.isHost);
  renderReactBar('#reactEnd');
}
$('#againBtn').onclick = () => C.sendHost({ t: 'again' });
$('#quitBtn').onclick = () => C.leave();
function confetti() {
  const cols = ['#038EEB', '#E5452B', '#F2B705', '#2F8F5B', '#FBF8F1'];
  for (let i = 0; i < 60; i++) {
    const d = document.createElement('div'); d.className = 'confetti';
    d.style.left = Math.random() * 100 + 'vw'; d.style.background = rnd(cols);
    d.style.animationDuration = (2.2 + Math.random() * 2.5) + 's'; d.style.animationDelay = Math.random() * .8 + 's';
    document.body.appendChild(d); setTimeout(() => d.remove(), 6000);
  }
}

/* ---------- reactions ---------- */
let lastReact = 0;
function renderReactBar(sel) { $(sel).innerHTML = REACTS.map(e => e === 'SA' ? `<button class="txt" data-r="SA">Simply amazing!</button>` : `<button data-r="${e}">${e}</button>`).join(''); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b) return;
  if (Date.now() - lastReact < 350) return; lastReact = Date.now();
  C.sendHost({ t: 'react', e: b.dataset.r });
});
function flyEmoji(e, name) {
  const d = document.createElement('div'); d.className = 'fly';
  d.style.left = (6 + Math.random() * 70) + 'vw'; d.style.setProperty('--rot', (Math.random() * 40 - 20) + 'deg');
  d.innerHTML = (e === 'SA' ? `<span class="sticker">Simply amazing!</span>` : esc(e)) + (name ? `<small>${esc(name)}</small>` : '');
  $('#fx').appendChild(d); setTimeout(() => d.remove(), 2700);
}

/* ---------- device settings ---------- */
function renderPrefs() {
  const row = (k, v, n) => `<div class="s"><span class="no">${n}</span><label>${t(k)}</label><button class="check ${v ? 'on' : ''}" data-pref="${k.slice(2)}">${v ? CHECK : ''}</button></div>`;
  $('#prefs').innerHTML = `<div class="s block"><span class="no">01</span><label>${t('p_lang')}</label><div class="seg">${LANGS.map(l => `<button data-lang="${l.code}" class="${prefs.lang === l.code ? 'sel' : ''}">${l.label}</button>`).join('')}</div></div>`
    + row('p_sound', prefs.sound, '02') + row('p_vibrate', prefs.vibrate, '03') + row('p_wake', prefs.wake, '04');
  const n = store.get('net', {});
  $('#pHost').value = n.host || ''; $('#pPort').value = n.port || ''; $('#pPath').value = n.path || '';
  $('#tUrl').value = n.turn || ''; $('#tUser').value = n.tUser || ''; $('#tPass').value = n.tPass || '';
}
$('#prefs').onclick = e => {
  const p = e.target.closest('[data-pref]'), l = e.target.closest('[data-lang]');
  if (p) prefs[p.dataset.pref] = !prefs[p.dataset.pref];
  if (l) prefs.lang = l.dataset.lang;
  store.set('prefs', prefs); applyI18n(); renderPrefs();
};
$('#saveNet').onclick = () => {
  store.set('net', { host: $('#pHost').value.trim(), port: $('#pPort').value.trim(), path: $('#pPath').value.trim(), turn: $('#tUrl').value.trim(), tUser: $('#tUser').value.trim(), tPass: $('#tPass').value.trim() });
  toast('✓');
};

/* ---------- boot ---------- */
$('#wheelSlot').innerHTML = wheelSVG();
renderProfile(); applyI18n(); loadLib();
const qp = new URLSearchParams(location.search);
if (qp.get('join')) $('#pinIn').value = qp.get('join').replace(/\D/g, '').slice(0, 4);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.addEventListener('beforeunload', () => { if (H.active) H.destroy(); });
