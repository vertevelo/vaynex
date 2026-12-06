/* Collab page /c/<code>/: private beat preview for one rapper (template collab/page.html).
   Data comes from the edge function netlify/edge-functions/collab.js on /c/<code>/data:
   names, versions with short-lived signed audio URLs and waveform peaks, comments.
   Comments go to /c/<code>/comment (stored in Bunny) and to the Netlify form "collab-comment" (mail to Vaynex),
   a play after 5 seconds goes to /c/<code>/play so the Vaynex app can show "heard".
   If the data carries a tag (dev mock only), the tag is mixed in here; live audio comes tagged from the app. */
(() => {
  'use strict';

  const I18N = {
    en: {
      locale: 'en-GB',
      private: 'Private link',
      eyebrow: v => `Private preview · v${v}`,
      hello: n => `Yo ${n},`,
      sub: (v, b) => `here's <b>v${v}</b> of <b>${b}</b>.`,
      noteLabel: v => `Vaynex on v${v}`,
      isNew: 'New',
      hintMouse: 'Click the waveform to jump. Space plays and pauses.',
      hintTouch: 'Tap the waveform to jump.',
      cTitle: 'Your thoughts',
      placeholder: 'What works, what should change? Tap the waveform to pin your comment to a moment.',
      at: t => `at ${t}`,
      whole: 'whole track',
      cHelp: 'Goes straight to Vaynex.',
      send: 'Send',
      sent: 'Sent to Vaynex. Thanks!',
      notSent: "Didn't go through. Try again.",
      you: 'you',
      justNow: 'just now',
      until: (d, left) => `Link active until <b>${d}</b> · ${left}`,
      left: n => n <= 0 ? 'expires today' : n === 1 ? '1 day left' : `${n} days left`,
      keep: "This link is just for you. Please don't pass it on.",
      exTitle: 'This link has expired.',
      exText: 'Private previews stay online for a few days only. Hit up Vaynex for a fresh link.',
      exBtn: 'Message Vaynex',
      error: "The track didn't load. Reload the page or hit up Vaynex.",
    },
    de: {
      locale: 'de-CH',
      private: 'Privater Link',
      eyebrow: v => `Private Vorschau · v${v}`,
      hello: n => `Yo ${n},`,
      sub: (v, b) => `hier ist <b>v${v}</b> von <b>${b}</b>.`,
      noteLabel: v => `Vaynex zu v${v}`,
      isNew: 'Neu',
      hintMouse: 'Klick auf die Wellenform, um zu springen. Leertaste spielt und pausiert.',
      hintTouch: 'Tipp auf die Wellenform, um zu springen.',
      cTitle: 'Dein Feedback',
      placeholder: 'Was passt, was soll anders? Tipp auf die Wellenform, dann hängt dein Kommentar an genau dieser Stelle.',
      at: t => `bei ${t}`,
      whole: 'ganzer Track',
      cHelp: 'Geht direkt an Vaynex.',
      send: 'Senden',
      sent: 'An Vaynex geschickt. Danke!',
      notSent: 'Hat nicht geklappt. Versuch es nochmal.',
      you: 'du',
      justNow: 'gerade eben',
      until: (d, left) => `Link aktiv bis <b>${d}</b> · ${left}`,
      left: n => n <= 0 ? 'läuft heute ab' : n === 1 ? 'noch 1 Tag' : `noch ${n} Tage`,
      keep: 'Dieser Link ist nur für dich. Bitte nicht weitergeben.',
      exTitle: 'Dieser Link ist abgelaufen.',
      exText: 'Private Vorschauen bleiben nur ein paar Tage online. Schreib Vaynex für einen neuen Link.',
      exBtn: 'Vaynex schreiben',
      error: 'Der Track hat nicht geladen. Lade die Seite neu oder schreib Vaynex.',
    },
    it: {
      locale: 'it-CH',
      private: 'Link privato',
      eyebrow: v => `Anteprima privata · v${v}`,
      hello: n => `Yo ${n},`,
      sub: (v, b) => `ecco la <b>v${v}</b> di <b>${b}</b>.`,
      noteLabel: v => `Vaynex sulla v${v}`,
      isNew: 'Nuova',
      hintMouse: "Clicca sulla forma d'onda per saltare. Spazio per play e pausa.",
      hintTouch: "Tocca la forma d'onda per saltare.",
      cTitle: 'Il tuo feedback',
      placeholder: "Cosa funziona, cosa cambieresti? Tocca la forma d'onda per legare il commento a quel momento.",
      at: t => `a ${t}`,
      whole: 'tutto il brano',
      cHelp: 'Arriva direttamente a Vaynex.',
      send: 'Invia',
      sent: 'Inviato a Vaynex. Grazie!',
      notSent: 'Non è andato. Riprova.',
      you: 'tu',
      justNow: 'adesso',
      until: (d, left) => `Link attivo fino a <b>${d}</b> · ${left}`,
      left: n => n <= 0 ? 'scade oggi' : n === 1 ? 'ancora 1 giorno' : `ancora ${n} giorni`,
      keep: 'Questo link è solo per te. Per favore non condividerlo.',
      exTitle: 'Questo link è scaduto.',
      exText: 'Le anteprime private restano online solo pochi giorni. Scrivi a Vaynex per un nuovo link.',
      exBtn: 'Scrivi a Vaynex',
      error: 'Il brano non si è caricato. Ricarica la pagina o scrivi a Vaynex.',
    },
    fr: {
      locale: 'fr-CH',
      private: 'Lien privé',
      eyebrow: v => `Écoute privée · v${v}`,
      hello: n => `Yo ${n},`,
      sub: (v, b) => `voici la <b>v${v}</b> de <b>${b}</b>.`,
      noteLabel: v => `Vaynex sur la v${v}`,
      isNew: 'Nouveau',
      hintMouse: "Clique sur la forme d'onde pour sauter. Espace pour lecture et pause.",
      hintTouch: "Touche la forme d'onde pour sauter.",
      cTitle: 'Ton avis',
      placeholder: "Qu'est-ce qui marche, qu'est-ce qu'il faut changer ? Touche la forme d'onde pour accrocher ton commentaire à ce moment.",
      at: t => `à ${t}`,
      whole: 'tout le morceau',
      cHelp: 'Envoyé directement à Vaynex.',
      send: 'Envoyer',
      sent: 'Envoyé à Vaynex. Merci !',
      notSent: "Ça n'est pas passé. Réessaie.",
      you: 'toi',
      justNow: "à l'instant",
      until: (d, left) => `Lien actif jusqu'au <b>${d}</b> · ${left}`,
      left: n => n <= 0 ? "expire aujourd'hui" : n === 1 ? 'encore 1 jour' : `encore ${n} jours`,
      keep: 'Ce lien est juste pour toi. Merci de ne pas le partager.',
      exTitle: 'Ce lien a expiré.',
      exText: 'Les écoutes privées restent en ligne quelques jours seulement. Écris à Vaynex pour un nouveau lien.',
      exBtn: 'Écrire à Vaynex',
      error: "Le morceau ne s'est pas chargé. Recharge la page ou écris à Vaynex.",
    },
  };

  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const touch = matchMedia('(pointer: coarse)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  let M, T, cur;                 // manifest, strings, selected version object
  const audio = new Audio();
  audio.preload = 'auto';
  let peaks = null;              // Float32Array of 1000 peaks for the selected version
  let ready = false;
  let pinned = null;             // comment time pinned by focus or waveform tap, null = follows playback
  let chipOff = false;           // comment for the whole track
  let lastTap = 0;
  let hoverX = null;
  let comments = [];
  const cache = new Map();       // version + url -> { url, peaks }
  const reported = new Set();    // versions already reported as played on this page load

  // /c/<code>/ -> /c/<code>/data, /c/<code>/comment, /c/<code>/play
  const BASE = location.pathname.replace(/\/?$/, '/');

  // ---------- Boot ----------
  fetchData()
    .then(init)
    .catch(e => { console.error(e); T = I18N.en; showExpired(); });

  function fetchData() {
    return fetch(BASE + 'data', { cache: 'no-store' }).then(r => r.json());
  }

  function init(m) {
    M = m;
    const lang = I18N[params.get('lang')] ? params.get('lang') : (I18N[M.lang] ? M.lang : 'en');
    T = I18N[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T[el.dataset.t]; });

    const expires = new Date(M.expires);
    if (!M.ok || !M.versions || !M.versions.length || Date.now() > expires.getTime()) return showExpired();

    M.versions.sort((a, b) => b.v - a.v);
    comments = M.comments || [];

    $('live').hidden = false;
    $('pill').hidden = false;
    if (M.cover) $('cover').src = M.cover; else $('cover').hidden = true;
    $('hello').textContent = T.hello(M.rapper);
    $('sub').innerHTML = T.sub(M.versions[0].v, esc(M.beat));
    $('meta').textContent = [M.bpm && `${M.bpm} BPM`, M.style].filter(Boolean).join(' · ');
    $('hint').textContent = touch ? T.hintTouch : T.hintMouse;
    $('cTitle').textContent = T.cTitle;
    $('cText').placeholder = T.placeholder;
    $('cHelp').textContent = T.cHelp;
    $('send').textContent = T.send;
    $('keep').textContent = T.keep;
    const d = new Intl.DateTimeFormat(T.locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(expires);
    const daysLeft = Math.floor((startOfDay(expires) - startOfDay(new Date())) / 864e5);
    $('expiry').innerHTML = T.until(esc(d), T.left(daysLeft));
    document.title = `${M.beat} v${M.versions[0].v} · Vaynex`;

    renderTabs();
    bindPlayer();
    bindComment();
    select(M.versions[0], false);
  }

  function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); }

  function showExpired() {
    $('expired').hidden = false;
    $('exTitle').textContent = T.exTitle;
    $('exText').textContent = T.exText;
    $('exBtn').textContent = T.exBtn;
    $('pill').hidden = true;
    document.title = 'Vaynex';
  }

  // ---------- Versions ----------
  function renderTabs() {
    const df = new Intl.DateTimeFormat(T.locale, { day: 'numeric', month: 'short' });
    $('versions').innerHTML = M.versions.map((ver, i) => `
      <button class="vtab" role="tab" type="button" data-v="${ver.v}" aria-selected="false">
        v${ver.v} <small>${esc(df.format(new Date(ver.date)))}</small>${i === 0 ? ` <span class="new">${esc(T.isNew)}</span>` : ''}
      </button>`).join('');
    $('versions').addEventListener('click', e => {
      const b = e.target.closest('.vtab');
      if (b) select(M.versions.find(x => x.v === +b.dataset.v), true);
    });
  }

  async function select(ver, keepPosition) {
    if (cur === ver) return;
    const wasPlaying = !audio.paused;
    const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
    cur = ver;
    document.querySelectorAll('.vtab').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.v === ver.v)));
    $('eyebrow').textContent = T.eyebrow(ver.v);
    $('noteLabel').textContent = T.noteLabel(ver.v);
    $('noteText').textContent = ver.note || '';
    $('note').hidden = !ver.note;
    renderComments();
    await load(ver, keepPosition ? ratio : 0, wasPlaying);
  }

  // ---------- Audio: decode, tag, render ----------
  let decodeCtx;
  function decode(url) {
    decodeCtx = decodeCtx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100);
    return fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(buf => new Promise((res, rej) => decodeCtx.decodeAudioData(buf, res, rej)));
  }

  let tagPromise;
  function tagBuffer() {
    if (!tagPromise) tagPromise = decode(M.tag.url).then(trimTag);
    return tagPromise;
  }

  // The tag file has silence before and a long reverb tail: keep the audible part only.
  function trimTag(buf) {
    const chs = [...Array(buf.numberOfChannels)].map((_, c) => buf.getChannelData(c));
    const loud = i => chs.some(ch => Math.abs(ch[i]) > 0.01);
    const tail = i => chs.some(ch => Math.abs(ch[i]) > 0.003);
    let a = 0, b = buf.length - 1;
    while (a < b && !loud(a)) a++;
    while (b > a && !tail(b)) b--;
    const fade = Math.min(Math.floor(buf.sampleRate * 0.3), b - a);
    return { sr: buf.sampleRate, ch: chs.map(ch => {
      const out = ch.slice(a, b + 1);
      for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
      return out;
    }) };
  }

  // Loudness as median RMS of the non silent 400 ms windows.
  function loudness(chs, sr) {
    const w = Math.floor(sr * 0.4), vals = [];
    for (let s = 0; s + w <= chs[0].length; s += w) {
      let sum = 0, n = 0;
      for (const ch of chs) for (let i = s; i < s + w; i += 4) { sum += ch[i] * ch[i]; n++; }
      const r = Math.sqrt(sum / n);
      if (r > 0.003) vals.push(r);
    }
    vals.sort((x, y) => x - y);
    return vals.length ? vals[Math.floor(vals.length / 2)] : 0.1;
  }

  async function render(ver) {
    const key = `${ver.v}|${ver.url}`;
    if (cache.has(key)) return cache.get(key);
    let res;
    if (M.tag) res = await mixTag(ver);
    // Live: the app uploads tagged audio and the waveform peaks, the browser just streams the file
    else res = { url: ver.url, peaks: ver.peaks && ver.peaks.length ? Float32Array.from(ver.peaks) : new Float32Array(200).fill(0.5) };
    cache.set(key, res);
    return res;
  }

  async function mixTag(ver) {
    const s = M.tag;
    const [beat, tag] = await Promise.all([decode(ver.url), tagBuffer()]);
    const sr = beat.sampleRate;
    const out = [...Array(beat.numberOfChannels)].map((_, c) => beat.getChannelData(c).slice());
    const wavePeaks = makePeaks(out, 1000); // from the beat without tag, so the waveform doesn't show where the tag sits
    const gain = loudness(out, sr) / loudness(tag.ch, tag.sr) * Math.pow(10, s.db / 20);
    const step = tag.sr / sr; // tag resampled by nearest sample if rates differ
    const tagLen = Math.floor(tag.ch[0].length / step);
    const dur = beat.duration;
    for (let t = s.first; t < dur - 3; t += s.every) {
      const off = Math.floor(t * sr);
      for (let c = 0; c < out.length; c++) {
        const src = tag.ch[c % tag.ch.length], dst = out[c];
        for (let i = 0; i < tagLen && off + i < dst.length; i++) dst[off + i] += src[Math.floor(i * step)] * gain;
      }
    }
    for (const ch of out) for (let i = 0; i < ch.length; i++) {
      const a = Math.abs(ch[i]);
      if (a > 0.9) ch[i] = Math.sign(ch[i]) * (0.9 + 0.1 * Math.tanh((a - 0.9) / 0.1));
    }
    return { url: URL.createObjectURL(wav(out, sr)), peaks: wavePeaks };
  }

  // Energy per bar (RMS), stretched between the quietest and loudest bar so verses, breaks and drops stand out.
  function makePeaks(chs, n) {
    const p = new Float32Array(n), len = chs[0].length, step = len / n;
    for (let k = 0; k < n; k++) {
      let sum = 0, cnt = 0;
      const a = Math.floor(k * step), b = Math.floor((k + 1) * step);
      for (const ch of chs) for (let i = a; i < b; i += 8) { sum += ch[i] * ch[i]; cnt++; }
      p[k] = Math.sqrt(sum / (cnt || 1));
    }
    const sorted = [...p].sort((x, y) => x - y);
    const lo = sorted[Math.floor(n * 0.05)], hi = sorted[n - 1] || 1;
    for (let k = 0; k < n; k++) p[k] = 0.12 + 0.88 * Math.pow(Math.min(1, Math.max(0, (p[k] - lo) / (hi - lo || 1))), 1.4);
    return p;
  }

  function wav(chs, sr) {
    const nc = chs.length, len = chs[0].length, buf = new ArrayBuffer(44 + len * nc * 2), v = new DataView(buf);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + len * nc * 2, true); str(8, 'WAVEfmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true);
    str(36, 'data'); v.setUint32(40, len * nc * 2, true);
    let o = 44;
    for (let i = 0; i < len; i++) for (let c = 0; c < nc; c++) {
      const x = Math.max(-1, Math.min(1, chs[c][i]));
      v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2;
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  async function load(ver, ratio, autoplay) {
    ready = false;
    $('play').disabled = true;
    $('wave').classList.add('loading');
    audio.pause();
    try {
      const r = await render(ver);
      if (cur !== ver) return;
      peaks = r.peaks;
      audio.src = r.url;
      await new Promise((res, rej) => { audio.onloadedmetadata = res; audio.onerror = rej; });
      audio.onloadedmetadata = audio.onerror = null;
      if (ratio) audio.currentTime = Math.min(ratio * audio.duration, audio.duration - 0.2);
      ready = true;
      $('play').disabled = false;
      $('wave').classList.remove('loading');
      $('wave').setAttribute('aria-valuemax', Math.round(audio.duration));
      $('dur').textContent = fmt(audio.duration);
      setMediaSession();
      draw(); renderMarkers();
      if (autoplay) audio.play();
    } catch (e) {
      console.error(e);
      $('hint').textContent = T.error;
    }
  }

  // ---------- Player ----------
  function bindPlayer() {
    const play = $('play'), wave = $('wave');
    play.addEventListener('click', toggle);
    audio.addEventListener('play', () => { play.classList.add('playing'); play.setAttribute('aria-label', 'Pause'); loop(); });
    audio.addEventListener('pause', () => { play.classList.remove('playing'); play.setAttribute('aria-label', 'Play'); draw(); });
    audio.addEventListener('ended', () => { audio.currentTime = 0; draw(); });
    audio.addEventListener('error', refreshAudio);
    audio.addEventListener('timeupdate', () => {
      $('cur').textContent = fmt(audio.currentTime);
      if (!audio.paused && audio.currentTime > 5 && cur && !reported.has(cur.v)) {
        reported.add(cur.v);
        post('play', { v: cur.v }).catch(() => {});
      }
      // A tap pins the comment time for a few seconds; if no comment is started, follow playback again
      const ta = $('cText');
      if (pinned != null && !ta.value.trim() && document.activeElement !== ta && Date.now() - lastTap > 4000) { pinned = null; renderMarkers(); }
      updateChip();
    });

    let dragging = false;
    const timeAt = e => { const r = wave.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (audio.duration || 0); };
    wave.addEventListener('pointerdown', e => {
      if (!ready) return;
      dragging = true; wave.setPointerCapture(e.pointerId);
      seek(timeAt(e));
    });
    wave.addEventListener('pointermove', e => {
      const r = wave.getBoundingClientRect();
      if (e.pointerType === 'mouse' && ready) {
        hoverX = e.clientX - r.left;
        const ht = $('hoverTime');
        ht.hidden = false; ht.style.left = `${hoverX}px`; ht.textContent = fmt(timeAt(e));
        if (!audio.paused) return; draw();
      }
      if (dragging) seek(timeAt(e));
    });
    wave.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      if (!chipOff) { pinned = timeAt(e); lastTap = Date.now(); updateChip(); renderMarkers(); }
    });
    wave.addEventListener('pointerleave', () => { hoverX = null; $('hoverTime').hidden = true; draw(); });
    wave.addEventListener('keydown', e => {
      const k = { ArrowLeft: -5, ArrowRight: 5, PageDown: -15, PageUp: 15 }[e.key];
      if (k) { e.preventDefault(); seek(audio.currentTime + k); }
      if (e.key === 'Home') seek(0);
      if (e.key === 'End') seek(audio.duration - 1);
    });

    document.addEventListener('keydown', e => {
      if (e.code !== 'Space' || /TEXTAREA|INPUT|BUTTON|A/.test(e.target.tagName)) return;
      e.preventDefault(); toggle();
    });
    // No save menu on the player
    $('player').addEventListener('contextmenu', e => e.preventDefault());
    new ResizeObserver(() => { draw(); renderMarkers(); }).observe(wave);
  }

  // Signed audio URLs only live a few hours: if the page stayed open longer, get fresh ones and carry on
  let refreshing = false;
  async function refreshAudio() {
    if (!ready || refreshing || M.tag) return;
    refreshing = true;
    try {
      const fresh = await fetchData();
      if (!fresh.ok) return showExpired();
      const pos = audio.currentTime, playing = !audio.paused;
      for (const v of M.versions) { const f = fresh.versions.find(x => x.v === v.v); if (f) v.url = f.url; }
      cache.clear();
      const ver = cur; cur = null;
      await select(ver, false);
      if (audio.duration) seek(pos);
      if (playing) audio.play();
    } catch (e) { console.error(e); } finally { setTimeout(() => { refreshing = false; }, 10e3); }
  }

  function post(what, body) {
    return fetch(BASE + what, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  function toggle() { if (!ready) return; audio.paused ? audio.play() : audio.pause(); }
  function seek(t) {
    if (!ready) return;
    audio.currentTime = Math.min(Math.max(0, t), audio.duration - 0.05);
    $('cur').textContent = fmt(audio.currentTime);
    $('wave').setAttribute('aria-valuenow', Math.round(audio.currentTime));
    draw();
  }
  function loop() { draw(); if (!audio.paused) requestAnimationFrame(loop); }

  function draw() {
    const cv = $('canvas'), wave = $('wave');
    const W = wave.clientWidth, H = wave.clientHeight, dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (!peaks) return;
    const bw = 3, gap = 2, n = Math.max(1, Math.floor((W + gap) / (bw + gap)));
    const prog = audio.duration ? audio.currentTime / audio.duration : 0;
    const hov = hoverX == null ? null : hoverX / W;
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i / n * peaks.length), b = Math.max(a + 1, Math.floor((i + 1) / n * peaks.length));
      let p = 0; for (let k = a; k < b; k++) if (peaks[k] > p) p = peaks[k];
      const h = Math.max(2, p * H * 0.92);
      const x = i * (bw + gap), f = (i + 0.5) / n;
      g.fillStyle = f <= prog ? '#e8e7da' : (hov != null && f <= hov ? '#7b786d' : '#3a4250');
      roundRect(g, x, (H - h) / 2, bw, h, 1.5);
    }
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
    g.fill();
  }

  function setMediaSession() {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${M.beat} (v${cur.v})`, artist: 'Vaynex', album: 'Private preview',
      artwork: M.cover ? [{ src: M.cover, sizes: '640x640', type: 'image/jpeg' }] : [],
    });
    const ms = navigator.mediaSession;
    ms.setActionHandler('play', () => audio.play());
    ms.setActionHandler('pause', () => audio.pause());
    try { ms.setActionHandler('seekto', d => seek(d.seekTime)); } catch (_) { /* older Safari */ }
  }

  // ---------- Comments ----------

  function bindComment() {
    const ta = $('cText'), send = $('send');
    ta.addEventListener('focus', () => { if (pinned == null && !chipOff) { pinned = audio.currentTime; updateChip(); renderMarkers(); } });
    ta.addEventListener('blur', () => setTimeout(() => {
      if (!ta.value.trim() && Date.now() - lastTap > 400 && document.activeElement !== ta) { pinned = null; updateChip(); renderMarkers(); }
    }, 250));
    ta.addEventListener('input', () => {
      send.disabled = !ta.value.trim();
      ta.style.height = 'auto'; ta.style.height = `${Math.min(ta.scrollHeight, 220)}px`;
    });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $('cForm').requestSubmit(); } });
    $('chip').addEventListener('click', () => {
      chipOff = !chipOff;
      if (!chipOff && pinned == null) pinned = audio.currentTime;
      updateChip(); renderMarkers(); ta.focus();
    });
    $('cForm').addEventListener('submit', async e => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text || send.disabled) return;
      const t = chipOff ? null : Math.round((pinned ?? audio.currentTime) * 10) / 10;
      send.disabled = true;
      try {
        const c = await post('comment', { v: cur.v, t, text });
        comments.push(c);
        mailComment(c);
        ta.value = ''; ta.style.height = ''; pinned = null; chipOff = false;
        ta.blur(); updateChip(); renderComments(); toast(T.sent);
      } catch (err) {
        console.error(err);
        send.disabled = false;
        toast(T.notSent);
      }
    });
    updateChip();
  }

  // Netlify form "collab-comment" (in page.html), Netlify mails it to Vaynex. Stored already, so a failure here is silent.
  function mailComment(c) {
    const f = document.forms['collab-comment'];
    if (!f) return;
    const at = c.t == null ? 'whole track' : fmt(c.t);
    f.elements.subject.value = `Collab: ${M.rapper} on ${M.beat} v${c.v}${c.t == null ? '' : ' at ' + at}`;
    f.elements.rapper.value = M.rapper;
    f.elements.beat.value = M.beat;
    f.elements.version.value = 'v' + c.v;
    f.elements.at.value = at;
    f.elements.comment.value = c.text;
    f.elements.link.value = location.origin + BASE;
    f.elements.language.value = document.documentElement.lang.toUpperCase();
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() })
      .catch(() => {});
  }

  function updateChip() {
    const chip = $('chip');
    if (!chip || !T) return;
    chip.classList.toggle('off', chipOff);
    chip.textContent = chipOff ? T.whole : T.at(fmt(pinned ?? audio.currentTime));
  }

  function renderComments() {
    const list = [...comments].sort((a, b) => (b.v - a.v) || ((a.t ?? -1) - (b.t ?? -1)));
    const df = new Intl.DateTimeFormat(T.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    $('cList').innerHTML = list.map(c => {
      const when = Date.now() - c.at < 60e3 ? T.justNow : df.format(new Date(c.at));
      return `<li class="c-item" data-id="${c.id}">
        <span class="at num ${c.t == null ? 'gen' : ''}">${c.t == null ? '·' : fmt(c.t)}</span>
        <span class="txt">${esc(c.text)}</span>
        <span class="by">${esc(c.by === 'vaynex' ? 'Vaynex' : T.you)} · v${c.v} · ${esc(when)}</span>
      </li>`;
    }).join('');
    renderMarkers();
  }

  function renderMarkers() {
    const box = $('markers');
    if (!box || !audio.duration || !cur) { if (box) box.innerHTML = ''; return; }
    const W = $('wave').clientWidth;
    const own = comments.filter(c => c.v === cur.v && c.t != null);
    let html = own.map(c => `<span class="marker" data-id="${c.id}" style="left:${c.t / audio.duration * W}px" title="${fmt(c.t)}"></span>`).join('');
    if (pinned != null && !chipOff && ($('cText') === document.activeElement || $('cText').value.trim() || Date.now() - lastTap < 2000)) {
      html += `<span class="marker draft" style="left:${pinned / audio.duration * W}px"></span>`;
    }
    box.innerHTML = html;
  }

  // Click a comment or marker: jump there (switching version if needed)
  document.addEventListener('click', e => {
    const el = e.target.closest('.c-item, .marker[data-id]');
    if (!el) return;
    const c = comments.find(x => x.id === el.dataset.id);
    if (!c) return;
    const go = () => { if (c.t != null) seek(Math.max(0, c.t - 1)); audio.play(); };
    if (c.v !== cur.v) { select(M.versions.find(v => v.v === c.v), false).then(go); } else go();
    document.querySelectorAll('.hl').forEach(x => x.classList.remove('hl'));
    document.querySelectorAll(`[data-id="${c.id}"]`).forEach(x => x.classList.add('hl'));
  });

  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }

})();
