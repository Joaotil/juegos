/* =========================================================================
   YAKU ÑAN — Motor del juego
   Pantallas, diálogos animados, 14 mecánicas de juego, progreso
   (localStorage), sonido, efectos y modo revisión.
   Contenido en data.js; ilustraciones en art.js.

   Modo revisión: abre revision.html (o index.html#revision). Todo queda
   desbloqueado, cada etapa muestra la clave de respuestas y un botón
   "Resolver etapa".
   ========================================================================= */
(() => {
  'use strict';

  const D = GAME_DATA;
  const N = D.missions.length;
  const REVIEW = !!window.REVIEW_MODE || location.hash === '#revision';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LETTERS = ['A', 'B', 'C', 'D'];

  /* ======================================================= ESTADO */
  const KEY = REVIEW ? 'yakuNan.review.v2' : 'yakuNan.save.v2';
  const fresh = (sound = true) => ({ intro: false, done: Array(N).fill(false), stage: Array(N).fill(0), decision: null, hints: 0, errors: 0, started: null, finished: null, sound });
  let S = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.done) && s.done.length === N && Array.isArray(s.stage)) return Object.assign(fresh(), s);
    } catch (e) { /* guardado dañado o no disponible */ }
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sin almacenamiento */ } }
  const doneCount = () => S.done.filter(Boolean).length;
  const nextMission = () => S.done.indexOf(false);

  /* ======================================================= SONIDO (Web Audio, sin archivos) */
  const Snd = (() => {
    let ctx = null, master = null, music = null, timer = null, unlocked = false;
    function ensure() {
      if (!unlocked) return null; // el navegador exige un gesto del usuario
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
        music = ctx.createGain(); music.gain.value = 0.22; music.connect(master);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(freq, dur, o = {}) {
      if (!S.sound) return;
      const c = ensure(); if (!c) return;
      const t = c.currentTime + (o.when || 0), osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(freq, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol || 0.15, t + (o.attack || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(o.dest || master); osc.start(t); osc.stop(t + dur + 0.05);
    }
    const PENTA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
    function step() {
      if (!S.sound || !ctx) return;
      const f = PENTA[Math.floor(Math.random() * PENTA.length)];
      tone(f, 1.8, { type: 'triangle', vol: 0.09, attack: 0.08, dest: music });
      if (Math.random() < 0.35) tone(f * 1.5, 1.4, { vol: 0.04, attack: 0.1, dest: music, when: 0.25 });
      if (Math.random() < 0.18) tone(110, 3.2, { vol: 0.06, attack: 0.6, dest: music });
      timer = setTimeout(step, 900 + Math.random() * 1300);
    }
    return {
      unlock() { unlocked = true; if (S.sound) { ensure(); this.music(true); } },
      duck(on) { if (music && ctx) music.gain.setTargetAtTime(on ? 0.05 : 0.22, ctx.currentTime, 0.15); },
      music(on) { clearTimeout(timer); timer = null; if (on && S.sound && ensure()) timer = setTimeout(step, 400); },
      click: () => tone(660, 0.08, { type: 'triangle', vol: 0.07 }),
      blip: () => tone(480 + Math.random() * 90, 0.035, { vol: 0.02 }),
      flip: () => tone(900, 0.06, { type: 'triangle', vol: 0.05, slide: 600 }),
      whoosh: () => tone(500, 0.18, { type: 'sine', vol: 0.05, slide: 1200 }),
      good: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.4, { type: 'triangle', vol: 0.12, when: i * 0.09 })),
      bad: () => { tone(220, 0.28, { type: 'sawtooth', vol: 0.04, slide: 160 }); tone(196, 0.3, { vol: 0.08, when: 0.04 }); },
      unlockSfx: () => { tone(300, 0.15, { type: 'square', vol: 0.04 }); [392, 523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => tone(f, 0.7, { type: 'triangle', vol: 0.1, when: 0.18 + i * 0.07 })); },
      splash: () => { tone(140, 0.25, { type: 'square', vol: 0.03, slide: 90 }); tone(880, 0.5, { vol: 0.06, when: 0.15, slide: 1400 }); },
      fanfare: () => [392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i === 6 ? 1.2 : 0.3, { type: 'triangle', vol: 0.13, when: i * 0.14 }))
    };
  })();
  function setSound(on) {
    S.sound = on; save();
    document.body.classList.toggle('muted', !on);
    $$('.js-sound').forEach((b) => b.setAttribute('aria-pressed', String(on)));
    $$('.js-sound-text').forEach((b) => { b.textContent = 'Sonido: ' + (on ? 'activado' : 'silenciado'); });
    Snd.music(on);
    if (!on) stopVoice();
  }

  /* ======================================================= EFECTOS */
  let toastTimer;
  function toast(msg, kind = '') {
    const t = $('#toast');
    t.className = 'toast show ' + kind; t.textContent = msg;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = 'toast'; }, 3200);
  }
  function sparkle(target, n = 18) {
    if (reduced || !target) return;
    const r = target.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + Math.min(r.height / 2, 220);
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spark' + (i % 3 === 0 ? ' drop' : '');
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4, d = 70 + Math.random() * 120;
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      document.body.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  /* ======================================================= ESCENARIOS */
  let currentScene = '';
  function setScene(name) {
    if (name === currentScene) return;
    currentScene = name;
    const bg = $('#bg'), layer = document.createElement('div');
    layer.className = 'bg-layer'; layer.innerHTML = Art.landscape(name);
    bg.appendChild(layer);
    requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('in')));
    const old = $$('.bg-layer', bg).slice(0, -1);
    setTimeout(() => old.forEach((o) => o.remove()), 1100);
  }

  /* ======================================================= PANTALLAS */
  let screen = 'start';
  const HUD_SCREENS = ['map', 'mission', 'reward', 'final', 'victory', 'story'];
  let stageAC = new AbortController(); // listeners de la etapa actual
  const resetStageListeners = () => { stageAC.abort(); stageAC = new AbortController(); };

  async function go(id, scene) {
    const veil = $('#mist');
    resetStageListeners();
    if (!reduced) { veil.classList.add('on'); await sleep(380); }
    $$('.screen').forEach((s) => { s.hidden = true; });
    $('#screen-' + id).hidden = false;
    if (scene) setScene(scene);
    screen = id;
    $('#hud').hidden = !HUD_SCREENS.includes(id);
    document.body.dataset.screen = id;
    hintCtx = null; updateHud();
    window.scrollTo(0, 0);
    if (!reduced) { await sleep(60); veil.classList.remove('on'); }
  }

  /* ======================================================= HUD */
  let hintCtx = null;
  const setObjective = (t) => { $('#hud-obj').textContent = t; };
  function updateHud() {
    $('#hud-bar-fill').style.width = ((doneCount() + (S.decision ? 1 : 0)) / (N + 1)) * 100 + '%';
    $('#hud-count').textContent = doneCount() + '/' + N;
    $('#btn-hint').disabled = !hintCtx;
    $('#btn-map').hidden = screen === 'map';
    $('#pz-map').hidden = !HUD_SCREENS.includes(screen) || screen === 'map';
  }

  /* ======================================================= DIÁLOGOS
     Cada vez que habla un personaje aparece de cuerpo entero, animado. */
  let dialogOpen = false;
  let voice = null; // voz grabada que suena ahora (Yaku, Sisa)
  function stopVoice() { if (voice) { voice.pause(); voice = null; Snd.duck(false); } }
  function playVoice(id) {
    stopVoice();
    if (!id || !S.sound) return null;
    voice = new Audio(`assets/sounds/${id.split('-')[0]}/${id}.mp3`); // 'sisa-05' -> assets/sounds/sisa/sisa-05.mp3
    const v = voice;
    v.play().then(() => Snd.duck(true)).catch(() => { if (voice === v) voice = null; });
    return v;
  }
  function playDialogue(lines) {
    return new Promise((resolve) => {
      const box = $('#dialog'), txt = $('#dlg-text'), nm = $('#dlg-name'), role = $('#dlg-role'), stage = $('#dlg-actor');
      const next = $('#dlg-next'), skip = $('#dlg-skip'), ac = new AbortController();
      let i = 0, typing = false, timer = null, full = '', actor = null, who0 = '';
      dialogOpen = true; box.hidden = false; stage.innerHTML = '';
      requestAnimationFrame(() => box.classList.add('open'));

      function close() {
        clearInterval(timer); ac.abort(); dialogOpen = false; stopVoice();
        box.classList.remove('open');
        setTimeout(() => { if (!dialogOpen) box.hidden = true; }, 240);
        resolve();
      }
      function finish() {
        clearInterval(timer); typing = false; txt.textContent = full;
        if (!voice) actor && actor.classList.remove('talking'); // con voz, la boca se mueve hasta que termina el audio
        next.textContent = i >= lines.length - 1 ? 'Continuar' : 'Siguiente';
      }
      function show() {
        if (i >= lines.length) return close();
        const [who, t, clip] = lines[i];
        const c = D.characters[who] || D.characters.narr;
        box.classList.toggle('is-narr', who === 'narr');
        if (who !== who0) {
          who0 = who;
          if (actor) { const old = actor; old.classList.add('leave'); setTimeout(() => old.remove(), 300); }
          actor = null;
          if (who !== 'narr') {
            actor = document.createElement('div');
            actor.className = 'actor enter';
            actor.innerHTML = Art.character(who);
            stage.appendChild(actor);
            Snd.whoosh();
          }
          box.querySelector('.dlg-box').classList.remove('pop'); void box.offsetWidth; box.querySelector('.dlg-box').classList.add('pop');
        }
        nm.textContent = c.name; role.textContent = c.role;
        full = t; txt.textContent = ''; next.textContent = 'Siguiente';
        const v = playVoice(clip);
        if (v) {
          actor && actor.classList.add('talking');
          v.addEventListener('ended', () => { if (voice === v) { voice = null; Snd.duck(false); actor && actor.classList.remove('talking'); } });
        }
        if (reduced) return finish();
        typing = true; actor && actor.classList.add('talking');
        // con voz, el texto aparece al ritmo del audio
        let n = 0, step = v ? 0.5 : 2;
        if (v) v.addEventListener('loadedmetadata', () => { if (isFinite(v.duration) && v.duration > 0) step = full.length / (v.duration * 0.9 * 1000 / 22); });
        timer = setInterval(() => {
          n += step; txt.textContent = full.slice(0, Math.floor(n));
          if (!v && Math.floor(n) % 8 === 0) Snd.blip();
          if (n >= full.length) finish();
        }, 22);
      }
      function advance() { Snd.click(); if (typing) finish(); else { stopVoice(); i++; show(); } }

      next.addEventListener('click', (e) => { e.stopPropagation(); advance(); }, { signal: ac.signal });
      skip.addEventListener('click', (e) => { e.stopPropagation(); Snd.click(); close(); }, { signal: ac.signal });
      $('.dlg-box', box).addEventListener('click', (e) => { if (!e.target.closest('button')) advance(); }, { signal: ac.signal });
      document.addEventListener('keydown', (e) => {
        if (!$('#pause').hidden || !$('#modal').hidden) return;
        if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('input,textarea,select')) {
          if (e.target.closest('button') && e.target !== next) return;
          e.preventDefault(); advance();
        }
      }, { signal: ac.signal });
      show();
      setTimeout(() => next.focus({ preventScroll: true }), 50);
    });
  }

  /* ======================================================= MODAL */
  function confirmModal(title, html, ok = 'Aceptar', cancel = 'Cancelar') {
    return new Promise((resolve) => {
      const m = $('#modal');
      $('#modal-title').textContent = title; $('#modal-text').innerHTML = html; $('#modal-ok').textContent = ok;
      const c = $('#modal-cancel'); c.textContent = cancel || ''; c.hidden = !cancel;
      m.hidden = false;
      const ac = new AbortController();
      const done = (v) => { ac.abort(); m.hidden = true; Snd.click(); resolve(v); };
      $('#modal-ok').addEventListener('click', () => done(true), { signal: ac.signal });
      c.addEventListener('click', () => done(false), { signal: ac.signal });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(false); }, { signal: ac.signal });
      setTimeout(() => $('#modal-ok').focus(), 30);
    });
  }

  /* ======================================================= INICIO E HISTORIA */
  const cast = (cls = '') => ['killa', 'inti', 'yaku', 'sisa'].map((k, i) => `<div class="cast-member ${cls}" style="--i:${i}">${Art.character(k)}</div>`).join('');
  function renderStart() {
    const p = !!S.started;
    $('#btn-start').hidden = p; $('#btn-continue').hidden = !p; $('#btn-new').hidden = !p;
    $('#review-badge').hidden = !REVIEW;
    if (REVIEW) $('#btn-start').textContent = 'Comenzar revisión';
    $('#start-cast').innerHTML = cast();
  }
  async function startNew() {
    S = fresh(S.sound); S.started = Date.now(); save();
    if (REVIEW) { S.intro = true; save(); return openMap(); }
    playStory();
  }
  function continueGame() {
    if (!S.intro) return playStory();
    if (S.finished) return showVictory();
    openMap();
  }
  async function playStory() {
    await go('story', 'story');
    setObjective('Conoce a la comunidad de Lloa.');
    await playDialogue(D.intro);
    S.intro = true; save();
    openMap();
  }

  /* ======================================================= MAPA */
  const NODE_FRACS = [0.07, 0.22, 0.37, 0.52, 0.66, 0.8, 0.97];
  let lastWater = 0.02;
  function nodeState(i) {
    if (i < N) return S.done[i] ? 'done' : (REVIEW || i === 0 || S.done[i - 1]) ? 'open' : 'locked';
    return S.decision ? 'done' : (REVIEW || doneCount() === N) ? 'open' : 'locked';
  }
  async function openMap() {
    await go('map', 'map');
    const nm = nextMission();
    setObjective(nm >= 0 ? `Misión ${nm + 1} · ${D.missions[nm].subject}: ${D.missions[nm].title}` : S.decision ? '¡Misión cumplida!' : 'Toma la decisión final sobre las acequias.');
    renderMap();
  }
  function renderMap() {
    const wrap = $('#map-wrap');
    wrap.innerHTML = Art.map();
    const path = $('#mapPath', wrap), L = path.getTotalLength();
    const labels = D.missions.map((m) => m.subject).concat('Decisión final');
    labels.forEach((label, i) => {
      const p = path.getPointAtLength(L * NODE_FRACS[i]), st = nodeState(i), b = document.createElement('button');
      b.type = 'button'; b.className = `map-node is-${st}` + (i === N ? ' is-final' : '');
      b.style.left = (p.x / 1000) * 100 + '%'; b.style.top = (p.y / 750) * 100 + '%';
      b.setAttribute('aria-label', `${i < N ? 'Misión ' + (i + 1) + ': ' : ''}${label} — ${st === 'done' ? 'completada' : st === 'open' ? 'disponible' : 'bloqueada'}`);
      b.innerHTML = `<span class="node-disc">${st === 'done' ? '✓' : st === 'locked' ? '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' : i < N ? i + 1 : '★'}</span><span class="node-label">${esc(label)}</span>`;
      b.addEventListener('click', () => onNode(i, b));
      wrap.appendChild(b);
    });
    const dc = doneCount() + (S.decision ? 1 : 0), target = dc === 0 ? 0.02 : NODE_FRACS[Math.min(dc, N + 1) - 1];
    const water = $('#mapWater', wrap), mask = $('#mwmaskpath', wrap);
    [water, mask].forEach((el) => { el.style.strokeDasharray = L; el.style.strokeDashoffset = L * (1 - lastWater); });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      [water, mask].forEach((el) => { el.style.transition = reduced ? 'none' : 'stroke-dashoffset 2.4s cubic-bezier(.4,0,.2,1)'; el.style.strokeDashoffset = L * (1 - target); });
    }));
    lastWater = target;
    $('#mission-list').innerHTML = labels.map((label, i) => {
      const st = nodeState(i), title = i < N ? D.missions[i].title : D.final.title;
      return `<li class="ml-item is-${st}"><button type="button" data-i="${i}" ${st === 'locked' ? 'aria-disabled="true"' : ''}>
        <span class="ml-num">${st === 'done' ? '✓' : i < N ? i + 1 : '★'}</span>
        <span class="ml-text"><strong>${esc(label)}</strong><small>${esc(title)}</small></span>
        <span class="ml-state">${st === 'done' ? 'Completada' : st === 'open' ? 'Disponible' : 'Bloqueada'}</span></button></li>`;
    }).join('');
    $$('#mission-list button').forEach((b) => b.addEventListener('click', () => onNode(+b.dataset.i, b)));
  }
  function onNode(i, el) {
    const st = nodeState(i);
    Snd.click();
    if (st === 'locked') { Snd.bad(); shake(el); toast(i < N ? 'Primero completa la misión anterior.' : 'Reúne las seis evidencias para desbloquear la decisión final.', 'warn'); return; }
    if (i === N) return S.decision ? showVictory() : openFinal();
    if (st === 'done' && !REVIEW) {
      const m = D.missions[i];
      confirmModal(`Evidencia ${i + 1}: ${m.evidence.title}`, `<div class="evidence-card mini"><p class="ev-text">${esc(m.evidence.text)}</p><p class="ev-subject">${esc(m.subject)}</p></div>`, 'Cerrar', null);
      return;
    }
    if (REVIEW && st === 'done') { S.stage[i] = 0; S.done[i] = false; save(); }
    openMission(i);
  }

  /* ======================================================= MISIONES */
  let curMission = -1;
  async function openMission(i) {
    const m = D.missions[i];
    curMission = i;
    await go('mission', m.scene);
    $('#mis-badge').textContent = 'Misión ' + (i + 1);
    $('#mis-subject').textContent = m.subject;
    $('#mis-title').textContent = m.title;
    setObjective(m.objective);
    $('#stage').innerHTML = ''; $('#stage').classList.remove('in');
    renderDots(i);
    if (S.stage[i] === 0) await playDialogue(m.intro);
    if (screen !== 'mission' || curMission !== i) return;
    runStage(i);
  }
  function renderDots(i) {
    $('#stage-dots').innerHTML = D.missions[i].stages.map((st, k) =>
      `<li class="${k < S.stage[i] ? 'done' : k === S.stage[i] ? 'now' : ''}" title="${esc(st.title)}"><span class="sr-only">Etapa ${k + 1}: ${esc(st.title)}</span></li>`).join('');
  }
  function runStage(i) {
    const m = D.missions[i], s = S.stage[i];
    if (s >= m.stages.length) return completeMission(i);
    const st = m.stages[s];
    resetStageListeners();
    renderDots(i);
    hintCtx = { guide: m.guide, hints: st.hints || [], i: 0 };
    updateHud();
    setObjective(st.title + ': ' + st.instr);
    const panel = $('#stage');
    panel.classList.remove('in');
    panel.innerHTML = `
      <header class="stage-head">
        <p class="eyebrow">Juego ${s + 1} de ${m.stages.length}</p>
        <h3 class="h3">${esc(st.title)}</h3>
        <p class="stage-instr">${esc(st.instr)}</p>
      </header>
      ${REVIEW ? reviewBox(st) : ''}
      <div class="stage-body game-${st.type}"></div>
      <p class="feedback" role="status" aria-live="polite"></p>`;
    const done = once(() => stageDone(i, st, panel));
    GAMES[st.type](st, $('.stage-body', panel), panel, done);
    if (REVIEW) $('.js-solve', panel).addEventListener('click', done);
    requestAnimationFrame(() => panel.classList.add('in'));
    panel.scrollTop = 0;
  }
  const once = (fn) => { let used = false; return () => { if (!used) { used = true; fn(); } }; };

  async function stageDone(i, st, panel) {
    hintCtx = null; updateHud();
    Snd.good(); sparkle(panel);
    setFeedback(panel, '✔ ' + (st.success || '¡Correcto!'), 'good');
    if (st.note) { const n = document.createElement('p'); n.className = 'stage-note'; n.textContent = st.note; $('.feedback', panel).after(n); }
    S.stage[i]++; save(); renderDots(i);
    const btn = document.createElement('div');
    btn.className = 'row-center';
    btn.innerHTML = `<button type="button" class="btn btn-primary js-next-stage">${S.stage[i] >= D.missions[i].stages.length ? 'Abrir la evidencia' : 'Siguiente juego'}</button>`;
    panel.appendChild(btn);
    const nb = $('.js-next-stage', panel);
    nb.focus({ preventScroll: true });
    nb.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    nb.addEventListener('click', () => { Snd.click(); if (screen === 'mission' && curMission === i) runStage(i); }, { once: true });
  }

  async function completeMission(i) {
    const m = D.missions[i];
    S.done[i] = true; save();
    await go('reward', m.scene);
    setObjective('¡Has conseguido una evidencia del cuaderno!');
    const lock = $('#rw-lock'), card = $('#rw-card'), btn = $('#btn-reward-next');
    lock.classList.remove('open', 'gone'); card.classList.remove('show'); btn.hidden = true;
    $('#rw-eyebrow').textContent = `Evidencia ${i + 1} de ${N}`;
    $('#rw-title').textContent = m.evidence.title; $('#rw-text').textContent = m.evidence.text; $('#rw-subject').textContent = m.subject;
    await sleep(500);
    lock.classList.add('open'); Snd.unlockSfx();
    await sleep(reduced ? 100 : 700);
    lock.classList.add('gone'); card.classList.add('show'); sparkle(card, 24);
    await sleep(reduced ? 100 : 900);
    await playDialogue(m.outro);
    btn.hidden = false; btn.focus();
  }

  function setFeedback(panel, msg, kind) { const f = $('.feedback', panel); f.className = 'feedback ' + (kind || ''); f.textContent = msg; }
  function wrong(panel, msg, el) { S.errors++; save(); Snd.bad(); shake(el || panel); setFeedback(panel, msg, 'bad'); }
  function right(panel, msg) { Snd.good(); setFeedback(panel, msg, 'good'); }
  function shuffle(a, seed = 7) {
    const r = a.slice(); let s = seed;
    for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  }
  const num = (v) => parseFloat(String(v).trim().replace(/\s/g, '').replace(',', '.'));
  const fmt = (n) => String(n).replace('.', ',');

  /* ---------- Teclado numérico compartido ---------- */
  function keypad(host, onEnter) {
    host.insertAdjacentHTML('beforeend', `<div class="keypad">
      <output class="kp-display" aria-live="polite">&nbsp;</output>
      <div class="kp-keys">${['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫'].map((k) => `<button type="button" class="kp-key" data-k="${k}" aria-label="${k === '⌫' ? 'Borrar' : k === ',' ? 'Coma decimal' : k}">${k}</button>`).join('')}
      <button type="button" class="kp-key kp-ok" data-k="ok">Comprobar</button></div></div>`);
    const kp = host.lastElementChild, disp = $('.kp-display', kp);
    let val = '';
    const draw = () => { disp.textContent = val || ' '; };
    const press = (k) => {
      if (k === 'ok') return onEnter(val);
      if (k === '⌫') val = val.slice(0, -1);
      else if (k === ',') { if (!val.includes(',')) val = (val || '0') + ','; }
      else if (val.length < 7) val += k;
      Snd.click(); draw();
      disp.classList.remove('bad');
    };
    kp.addEventListener('click', (e) => { const b = e.target.closest('.kp-key'); if (b) press(b.dataset.k); });
    document.addEventListener('keydown', (e) => {
      if (dialogOpen || !$('#modal').hidden || !$('#pause').hidden || !document.body.contains(kp)) return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === ',' || e.key === '.') press(',');
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); press('ok'); }
    }, { signal: stageAC.signal });
    return { clear() { val = ''; draw(); }, bad() { disp.classList.add('bad'); shake(disp); val = ''; setTimeout(() => { if (!val) disp.textContent = ' '; }, 600); }, get value() { return val; } };
  }

  /* ---------- Arrastrar o tocar (tarjetas) ---------- */
  function enableDrag(root, onDrop) {
    let st = null, ghost = null, suppress = false, over = null;
    const binAt = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest('.bin'); };
    root.addEventListener('pointerdown', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip || chip.disabled || e.button > 0) return;
      st = { chip, x: e.clientX, y: e.clientY, id: e.pointerId, drag: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.id) return;
      if (!st.drag && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) {
        st.drag = true;
        const r = st.chip.getBoundingClientRect();
        ghost = st.chip.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px';
        st.ox = st.x - r.left; st.oy = st.y - r.top;
        document.body.appendChild(ghost); st.chip.classList.add('lifting');
      }
      if (st.drag) {
        e.preventDefault();
        ghost.style.transform = `translate(${e.clientX - st.ox}px, ${e.clientY - st.oy}px) rotate(-2deg)`;
        const b = binAt(e.clientX, e.clientY);
        if (b !== over) { over && over.classList.remove('over'); over = b; over && over.classList.add('over'); }
      }
    }, { passive: false, signal: stageAC.signal });
    const end = (e) => {
      if (!st || e.pointerId !== st.id) return;
      if (st.drag) {
        ghost.remove(); ghost = null; st.chip.classList.remove('lifting');
        over && over.classList.remove('over'); over = null;
        const b = binAt(e.clientX, e.clientY);
        if (b) onDrop(st.chip, b);
        suppress = true; setTimeout(() => { suppress = false; }, 50);
      }
      st = null;
    };
    window.addEventListener('pointerup', end, { signal: stageAC.signal });
    window.addEventListener('pointercancel', end, { signal: stageAC.signal });
    root.addEventListener('click', (e) => {
      if (suppress) return;
      const chip = e.target.closest('.chip');
      if (chip) {
        const sel = $('.chip.selected', root);
        if (sel && sel !== chip && chip.closest('.bin') !== sel.closest('.bin') && !chip.closest('.pool')) { onDrop(sel, chip.closest('.bin')); return; }
        $$('.chip.selected', root).forEach((c) => c !== chip && c.classList.remove('selected'));
        chip.classList.toggle('selected'); chip.setAttribute('aria-pressed', chip.classList.contains('selected'));
        Snd.click(); return;
      }
      const bin = e.target.closest('.bin'), sel = $('.chip.selected', root);
      if (bin && sel) onDrop(sel, bin);
    });
  }

  /* ---------- Una pregunta (opciones, varias, completar o número) ---------- */
  function question(q, host, panel, onCorrect, opts = {}) {
    const multi = Array.isArray(q.answer);
    const kind = q.type === 'fill' ? 'fill' : q.type === 'number' ? 'number' : multi ? 'multi' : 'single';
    let inner = '';
    if (kind === 'fill') {
      const [a, b] = q.q.split('___');
      inner = `<p class="q-text">${esc(a)}<span class="blank" aria-live="polite">______</span>${esc(b || '')}</p>
        <div class="word-bank">${q.options.map((o, k) => `<button type="button" class="word" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
    } else if (kind === 'number') {
      inner = `<p class="q-text">${esc(q.q)}</p><p class="q-note">Escribe el resultado en ${esc(q.unit)}.</p><div class="kp-host"></div>`;
    } else {
      inner = `<p class="q-text">${esc(q.q)}</p>${multi ? '<p class="q-note">Selecciona dos opciones.</p>' : ''}
        <div class="options ${opts.style || ''}">${q.options.map((o, k) => `<button type="button" class="option" data-k="${k}" ${multi ? 'aria-pressed="false"' : ''}><span class="opt-letter">${LETTERS[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
        ${multi ? '<div class="row-end"><button type="button" class="btn btn-primary js-q-check">Comprobar</button></div>' : ''}`;
    }
    host.innerHTML = `<div class="question">${opts.counter ? `<p class="q-count">${opts.counter}</p>` : ''}${inner}<div class="q-explain" hidden></div></div>`;
    const qEl = $('.question', host);
    requestAnimationFrame(() => qEl.classList.add('in'));
    const correct = () => {
      $$('.option, .word, .js-q-check, .kp-key', qEl).forEach((b) => { b.disabled = true; });
      const ex = $('.q-explain', qEl);
      ex.hidden = false;
      ex.innerHTML = `<p><strong>¡Correcto!</strong> ${esc(q.explain || '')}</p><div class="row-end"><button type="button" class="btn btn-primary js-q-next">${opts.nextLabel || 'Continuar'}</button></div>`;
      Snd.good(); sparkle(ex, 10);
      const nb = $('.js-q-next', ex);
      nb.focus({ preventScroll: true });
      ex.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      nb.addEventListener('click', onCorrect, { once: true });
    };
    if (kind === 'single') {
      $$('.option', qEl).forEach((b) => b.addEventListener('click', () => {
        if (+b.dataset.k === q.answer) { b.classList.add('right'); correct(); }
        else { b.classList.add('wrong'); b.disabled = true; wrong(panel, 'Esa no es. ¡Inténtalo de nuevo!', b); }
      }));
    } else if (kind === 'multi') {
      $$('.option', qEl).forEach((b) => b.addEventListener('click', () => { b.classList.toggle('picked'); b.classList.remove('wrong'); b.setAttribute('aria-pressed', b.classList.contains('picked')); Snd.click(); }));
      $('.js-q-check', qEl).addEventListener('click', () => {
        const picked = $$('.option.picked', qEl).map((b) => +b.dataset.k);
        if (picked.length !== q.answer.length) return wrong(panel, `Debes seleccionar ${q.answer.length} opciones.`, $('.options', qEl));
        if (picked.every((k) => q.answer.includes(k))) { $$('.option.picked', qEl).forEach((b) => b.classList.add('right')); return correct(); }
        $$('.option.picked', qEl).forEach((b) => { if (!q.answer.includes(+b.dataset.k)) b.classList.add('wrong'); });
        wrong(panel, 'Al menos una opción no ayuda. Revisa tu selección.', $('.options', qEl));
      });
    } else if (kind === 'fill') {
      const blank = $('.blank', qEl);
      $$('.word', qEl).forEach((b) => b.addEventListener('click', () => {
        blank.textContent = b.textContent;
        if (+b.dataset.k === q.answer) { blank.classList.add('right'); b.classList.add('right'); correct(); }
        else { b.classList.add('wrong'); b.disabled = true; blank.classList.add('wrong'); setTimeout(() => { blank.textContent = '______'; blank.classList.remove('wrong'); }, 700); wrong(panel, 'Esa palabra no completa bien la frase.', blank); }
      }));
    } else {
      const kp = keypad($('.kp-host', qEl), (v) => {
        if (v === '') return wrong(panel, 'Escribe un número.', $('.kp-display', qEl));
        if (Math.abs(num(v) - q.answer) <= (q.tol || 0) + 1e-9) correct();
        else { kp.bad(); wrong(panel, 'Revisa tu cálculo.', $('.kp-display', qEl)); }
      });
    }
  }

  /* ======================================================= LOS JUEGOS */
  const GAMES = {
    /* ---------- Memoria ---------- */
    memory(st, body, panel, done) {
      const cards = shuffle(st.pairs.flatMap((p, k) => [{ k, t: p[0] }, { k, t: p[1] }]), 31);
      let open = [], matched = 0, moves = 0, lock = false;
      body.innerHTML = `<p class="game-meta"><span class="js-moves">Intentos: 0</span> · <span class="js-pairs">Parejas: 0/${st.pairs.length}</span></p>
        <div class="mem-grid">${cards.map((c, i) => `<button type="button" class="mem-card" data-i="${i}" aria-label="Carta oculta"><span class="mem-inner"><span class="mem-back" aria-hidden="true"></span><span class="mem-face">${esc(c.t)}</span></span></button>`).join('')}</div>`;
      body.addEventListener('click', async (e) => {
        const b = e.target.closest('.mem-card');
        if (!b || lock || b.classList.contains('up')) return;
        b.classList.add('up'); b.setAttribute('aria-label', cards[+b.dataset.i].t); Snd.flip();
        open.push(b);
        if (open.length < 2) return;
        moves++; $('.js-moves', body).textContent = 'Intentos: ' + moves;
        const [a, c] = open; open = [];
        if (cards[+a.dataset.i].k === cards[+c.dataset.i].k) {
          a.classList.add('matched'); c.classList.add('matched'); a.disabled = c.disabled = true; matched++;
          $('.js-pairs', body).textContent = `Parejas: ${matched}/${st.pairs.length}`;
          Snd.good(); sparkle(c, 8);
          if (matched === st.pairs.length) done();
        } else {
          lock = true; await sleep(900);
          a.classList.remove('up'); c.classList.remove('up'); a.setAttribute('aria-label', 'Carta oculta'); c.setAttribute('aria-label', 'Carta oculta'); lock = false;
        }
      });
    },

    /* ---------- Deslizar ---------- */
    swipe(st, body, panel, done) {
      const items = shuffle(st.items, 17);
      let i = 0, streak = 0;
      body.innerHTML = `<p class="game-meta"><span class="js-count">1/${items.length}</span> · <span class="js-streak">Racha: 0</span></p>
        <div class="swipe-zone">
          <button type="button" class="swipe-side left" data-side="left"><span class="arrow-l" aria-hidden="true">◀</span>${esc(st.left)}</button>
          <div class="swipe-deck"></div>
          <button type="button" class="swipe-side right" data-side="right">${esc(st.right)}<span class="arrow-r" aria-hidden="true">▶</span></button>
        </div><p class="mechanic-tip">Desliza la tarjeta, usa las flechas del teclado o toca un lado.</p>`;
      const deck = $('.swipe-deck', body);
      const draw = () => {
        deck.innerHTML = items.slice(i, i + 3).map((it, k) => `<div class="swipe-card ${k ? 'behind' : 'top'}" style="--k:${k}">${esc(it.t)}</div>`).reverse().join('');
        $('.js-count', body).textContent = `${Math.min(i + 1, items.length)}/${items.length}`;
        bindTop();
      };
      const decide = (side) => {
        const card = $('.swipe-card.top', deck);
        if (!card) return;
        if (items[i].side === side) {
          streak++; $('.js-streak', body).textContent = 'Racha: ' + streak;
          card.style.transition = 'transform .35s ease-in, opacity .35s';
          card.style.transform = `translateX(${side === 'left' ? -420 : 420}px) rotate(${side === 'left' ? -24 : 24}deg)`; card.style.opacity = '0';
          Snd.whoosh(); $(`.swipe-side.${side}`, body).classList.add('flash');
          setTimeout(() => $(`.swipe-side.${side}`, body)?.classList.remove('flash'), 400);
          i++;
          setTimeout(() => { if (i >= items.length) { deck.innerHTML = ''; done(); } else draw(); }, 330);
        } else {
          streak = 0; $('.js-streak', body).textContent = 'Racha: 0';
          card.style.transition = 'transform .3s var(--ease-spring)'; card.style.transform = '';
          wrong(panel, '¡Ups! Esa tarjeta va al otro lado.', card);
        }
      };
      function bindTop() {
        const card = $('.swipe-card.top', deck);
        if (!card) return;
        let x0 = null, id = null;
        card.addEventListener('pointerdown', (e) => { x0 = e.clientX; id = e.pointerId; card.setPointerCapture(id); card.style.transition = 'none'; });
        card.addEventListener('pointermove', (e) => { if (x0 === null) return; const dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; card.classList.toggle('lean-l', dx < -40); card.classList.toggle('lean-r', dx > 40); });
        const up = (e) => {
          if (x0 === null) return;
          const dx = e.clientX - x0; x0 = null; card.classList.remove('lean-l', 'lean-r');
          if (Math.abs(dx) > 90) decide(dx < 0 ? 'left' : 'right');
          else { card.style.transition = 'transform .3s var(--ease-spring)'; card.style.transform = ''; }
        };
        card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
      }
      $$('.swipe-side', body).forEach((b) => b.addEventListener('click', () => decide(b.dataset.side)));
      document.addEventListener('keydown', (e) => {
        if (dialogOpen || !$('#modal').hidden || !$('#pause').hidden) return;
        if (e.key === 'ArrowLeft') decide('left'); else if (e.key === 'ArrowRight') decide('right');
      }, { signal: stageAC.signal });
      draw();
    },

    /* ---------- Candado de dígitos ---------- */
    dial(st, body, panel, done) {
      const n = st.code.length, val = Array(n).fill(0);
      body.innerHTML = `<ol class="clues">${st.clues.map((c, k) => `<li><span class="clue-n">Dígito ${k + 1}</span>${esc(c)}</li>`).join('')}</ol>
        <div class="dial-lock"><div class="dial-shackle" aria-hidden="true"></div><div class="dial-body">
          ${val.map((_, k) => `<div class="wheel-d" role="group" aria-label="Dígito ${k + 1}"><button type="button" class="dial-btn" data-k="${k}" data-d="1" aria-label="Subir dígito ${k + 1}">▲</button><span class="dial-num" aria-live="polite">0</span><button type="button" class="dial-btn" data-k="${k}" data-d="-1" aria-label="Bajar dígito ${k + 1}">▼</button></div>`).join('')}
        </div></div>
        <div class="row-center"><button type="button" class="btn btn-primary js-check">Abrir el candado</button></div>`;
      body.addEventListener('click', (e) => {
        const b = e.target.closest('.dial-btn');
        if (!b) return;
        const k = +b.dataset.k; val[k] = (val[k] + +b.dataset.d + 10) % 10;
        const el = $$('.dial-num', body)[k];
        el.textContent = val[k]; el.classList.remove('roll'); void el.offsetWidth; el.classList.add('roll'); Snd.click();
      });
      $('.js-check', body).addEventListener('click', async () => {
        const ok = val.filter((v, k) => String(v) === st.code[k]).length;
        if (ok === n) { $('.dial-lock', body).classList.add('open'); Snd.unlockSfx(); await sleep(600); done(); }
        else wrong(panel, `El candado no se abre: ${ok} de ${n} dígitos son correctos.`, $('.dial-lock', body));
      });
    },

    /* ---------- Hacer crecer la quinua ---------- */
    grow(st, body, panel, done) {
      const items = shuffle(st.items, 5);
      let i = 0;
      body.innerHTML = `<div class="grow-layout"><div class="grow-plant stage-0">${Art.growPlant()}</div>
        <div class="grow-side"><p class="game-meta js-count">Función 1 de ${items.length}</p><div class="grow-card" aria-live="polite"></div>
        <div class="need-grid">${st.needs.map((nd) => `<button type="button" class="need" data-id="${nd.id}">${Art.icon(nd.id)}<span>${esc(nd.label)}</span></button>`).join('')}</div></div></div>`;
      const plant = $('.grow-plant', body);
      const draw = () => { $('.grow-card', body).textContent = items[i].t; $('.js-count', body).textContent = `Función ${i + 1} de ${items.length}`; $('.grow-card', body).classList.remove('in'); void body.offsetWidth; $('.grow-card', body).classList.add('in'); };
      $$('.need', body).forEach((b) => b.addEventListener('click', () => {
        if (i >= items.length) return;
        if (b.dataset.id === items[i].need) {
          i++; plant.className = 'grow-plant stage-' + i; Snd.splash(); sparkle(plant, 10);
          b.classList.add('right'); setTimeout(() => b.classList.remove('right'), 500);
          if (i >= items.length) { $('.grow-card', body).textContent = '¡La quinua dio su panoja!'; done(); } else draw();
        } else wrong(panel, 'Esa necesidad no cumple esa función.', b);
      }));
      draw();
    },

    /* ---------- Encontrar diferencias ---------- */
    spot(st, body, panel, done) {
      const found = new Set();
      body.innerHTML = `<div class="spot-layout"><figure class="spot-fig"><figcaption>Quinua 1</figcaption>${Art.spotPlant('a')}</figure>
        <figure class="spot-fig spot-b"><figcaption>Quinua 2 · toca aquí</figcaption>${Art.spotPlant('b')}</figure></div>
        <ul class="spot-list">${st.diffs.map((d) => `<li data-id="${d.id}"><span class="spot-check" aria-hidden="true"></span>${esc(d.label)}</li>`).join('')}</ul>
        <p class="game-meta js-found">Diferencias: 0/${st.diffs.length}</p>`;
      const svg = $('.spot-b svg', body);
      svg.addEventListener('click', (e) => {
        const hit = e.target.closest('.hit');
        if (!hit) { const pt = svg.getBoundingClientRect(); const m = document.createElement('span'); m.className = 'miss'; m.style.left = e.clientX - pt.left + 'px'; m.style.top = e.clientY - pt.top + 'px'; svg.parentElement.appendChild(m); setTimeout(() => m.remove(), 600); Snd.click(); return; }
        const id = hit.dataset.id;
        if (found.has(id)) return;
        found.add(id); hit.classList.add('found'); Snd.good();
        $(`.spot-list li[data-id="${id}"]`, body).classList.add('found');
        $('.js-found', body).textContent = `Diferencias: ${found.size}/${st.diffs.length}`;
        if (found.size === st.diffs.length) done();
      });
      // Teclado: las diferencias también se pueden marcar desde la lista
      $$('.spot-list li', body).forEach((li) => { li.tabIndex = 0; li.setAttribute('role', 'button'); li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $(`.hit[data-id="${li.dataset.id}"]`, svg).dispatchEvent(new MouseEvent('click', { bubbles: true })); } }); });
    },

    /* ---------- Dominó (ordenar) ---------- */
    order(st, body, panel, done) {
      let order = shuffle(st.items.map((_, k) => k), 11);
      if (order.every((v, k) => v === k)) order.reverse();
      body.innerHTML = `<p class="mechanic-tip">Usa las flechas para mover cada ficha, o toca dos fichas para intercambiarlas.</p><ol class="order-list domino"></ol>
        <div class="row-end"><button type="button" class="btn btn-primary js-check">¡Empujar el dominó!</button></div>`;
      const list = $('.order-list', body);
      let sel = -1;
      const draw = (flash = []) => {
        list.innerHTML = order.map((k, p) => `<li class="order-item ${flash.includes(p) ? 'moved' : ''} ${sel === p ? 'selected' : ''}" style="--p:${p}">
          <span class="order-num" aria-hidden="true"><i></i><i></i></span>
          <button type="button" class="order-text" data-p="${p}" aria-pressed="${sel === p}">${esc(st.items[k])}</button>
          <span class="order-arrows"><button type="button" class="arrow" data-p="${p}" data-d="-1" aria-label="Subir" ${p === 0 ? 'disabled' : ''}>▲</button><button type="button" class="arrow" data-p="${p}" data-d="1" aria-label="Bajar" ${p === order.length - 1 ? 'disabled' : ''}>▼</button></span></li>`).join('');
      };
      const swap = (a, b) => { [order[a], order[b]] = [order[b], order[a]]; Snd.click(); };
      list.addEventListener('click', (e) => {
        const ar = e.target.closest('.arrow');
        if (ar) { const p = +ar.dataset.p, q = p + +ar.dataset.d; swap(p, q); sel = -1; draw([p, q]); const nx = $(`.arrow[data-p="${q}"][data-d="${ar.dataset.d}"]`, list); (nx && !nx.disabled ? nx : $(`.order-text[data-p="${q}"]`, list)).focus(); return; }
        const t = e.target.closest('.order-text');
        if (!t) return;
        const p = +t.dataset.p;
        if (sel === -1) { sel = p; draw(); $(`.order-text[data-p="${p}"]`, list).focus(); Snd.click(); }
        else if (sel === p) { sel = -1; draw(); }
        else { const a = sel; swap(a, p); sel = -1; draw([a, p]); }
      });
      draw();
      $('.js-check', body).addEventListener('click', async () => {
        const ok = order.filter((k, p) => k === p).length;
        $$('.order-item', list).forEach((li, p) => { li.classList.toggle('right', order[p] === p); li.classList.toggle('wrong', order[p] !== p); });
        if (ok === order.length) { $$('button', list).forEach((b) => { b.disabled = true; }); list.classList.add('fall'); await sleep(reduced ? 0 : 900); return done(); }
        wrong(panel, `${ok} de ${order.length} fichas están en su lugar. ¡El dominó se detuvo!`, list);
      });
    },

    /* ---------- Teclado: calcular ---------- */
    keypad(st, body, panel, done) {
      let i = 0;
      body.innerHTML = `<div class="kp-layout"><div class="kp-task"><p class="kp-label"></p><p class="kp-data"></p><p class="kp-ask"></p></div><div class="kp-host"></div></div>
        <div class="tokens" aria-label="Progreso">${st.items.map(() => `<span class="token">${Art.icon(st.token)}</span>`).join('')}<span class="token-track" aria-hidden="true"></span></div>`;
      const draw = () => { const it = st.items[i]; $('.kp-label', body).textContent = it.label; $('.kp-data', body).textContent = it.data; $('.kp-ask', body).textContent = `${it.ask} ? ${it.unit}`; };
      const kp = keypad($('.kp-host', body), (v) => {
        const it = st.items[i];
        if (v === '') return wrong(panel, 'Escribe tu resultado con el teclado.', $('.kp-display', body));
        if (Math.abs(num(v) - it.answer) <= it.tol + 1e-9) {
          $$('.token', body)[i].classList.add('on'); right(panel, `✔ ${it.label}: ${fmt(it.answer)} ${it.unit}`); sparkle($$('.token', body)[i], 8);
          i++; kp.clear();
          if (i >= st.items.length) { $$('.kp-key', body).forEach((b) => { b.disabled = true; }); done(); } else draw();
        } else { kp.bad(); wrong(panel, 'No coincide. Revisa la operación y el redondeo.', $('.kp-display', body)); }
      });
      draw();
    },

    /* ---------- Carrera de carritos ---------- */
    race(st, body, panel, done) {
      let i = 0;
      body.innerHTML = `<p class="game-meta js-count"></p><p class="q-text js-q"></p><div class="race-track"></div>`;
      const cart = '<svg viewBox="0 0 80 46" aria-hidden="true"><rect x="4" y="10" width="64" height="20" rx="4" fill="#9a6a3e"/><rect x="12" y="0" width="12" height="12" rx="3" fill="#6fa9c4"/><rect x="30" y="-2" width="14" height="14" rx="3" fill="#6fa9c4"/><circle cx="18" cy="34" r="8" fill="#4a3020"/><circle cx="56" cy="34" r="8" fill="#4a3020"/><circle cx="18" cy="34" r="3" fill="#c49a62"/><circle cx="56" cy="34" r="3" fill="#c49a62"/></svg>';
      const draw = () => {
        const r = st.rounds[i];
        setFeedback(panel, '', '');
        $('.js-count', body).textContent = `Carrera ${i + 1} de ${st.rounds.length}`;
        $('.js-q', body).textContent = r.q;
        $('.race-track', body).innerHTML = ['a', 'b'].map((k) => `<button type="button" class="lane" data-k="${k}"><span class="lane-info"><strong>${esc(r[k].label)}</strong><small>${esc(r[k].sub)}</small></span><span class="lane-road"><span class="racer">${cart}</span><span class="finish" aria-hidden="true"></span></span></button>`).join('');
        $$('.lane', body).forEach((b) => b.addEventListener('click', async () => {
          if (b.dataset.k !== r.answer) return wrong(panel, 'Esa predicción no es correcta. Piensa en a = F / m.', b);
          $$('.lane', body).forEach((l) => { l.disabled = true; l.classList.add(l.dataset.k === r.answer ? 'win' : 'lose'); });
          Snd.whoosh(); right(panel, '✔ ' + r.explain);
          await sleep(reduced ? 200 : 1500);
          i++;
          if (i >= st.rounds.length) done(); else draw();
        }));
      };
      draw();
    },

    /* ---------- Limpia la acequia (preguntas) ---------- */
    canal(st, body, panel, done) {
      const Q = st.questions;
      let qi = 0;
      body.innerHTML = `<div class="canal" aria-hidden="true"><div class="canal-water"></div><span class="canal-yaku">${Art.portrait('yaku')}</span>${Q.map((_, k) => `<span class="rock" style="--k:${k}"></span>`).join('')}</div><div class="q-wrap"></div>`;
      const setCanal = () => {
        $$('.rock', body).forEach((r, k) => r.classList.toggle('gone', k < qi));
        const pct = (qi / Q.length) * 100;
        $('.canal-water', body).style.width = pct + '%';
        $('.canal-yaku', body).style.left = `calc(${pct}% - ${pct > 0 ? 20 : 0}px)`;
      };
      const show = () => {
        setCanal();
        question(Q[qi], $('.q-wrap', body), panel, () => {
          qi++; Snd.splash(); setCanal();
          if (qi >= Q.length) { $('.q-wrap', body).innerHTML = ''; done(); } else show();
        }, { counter: `Obstáculo ${qi + 1} de ${Q.length}`, style: 'stones', nextLabel: qi === Q.length - 1 ? 'Retirar el último obstáculo' : 'Retirar obstáculo' });
      };
      show();
    },

    /* ---------- Monedas de la matriz ---------- */
    coins(st, body, panel, done) {
      const coin = Art.icon('coin');
      body.innerHTML = `<div class="table-scroll"><table class="coin-table">
          <thead><tr><th scope="col">Criterio</th>${st.cols.map((c) => `<th scope="col">${c.id} · ${esc(c.name)}</th>`).join('')}</tr></thead>
          <tbody>${st.criteria.map((cr, r) => `<tr><th scope="row">${esc(cr)}</th>${st.cols.map((c) => `<td><span class="coin-stack" aria-label="${c.scores[r]} puntos">${coin.repeat(c.scores[r])}</span></td>`).join('')}</tr>`).join('')}
          <tr class="tot"><th scope="row">Total</th>${st.cols.map((c) => `<td><span class="stepper"><button type="button" class="step" data-c="${c.id}" data-d="-1" aria-label="Restar a ${c.id}">−</button><output class="step-val" data-c="${c.id}">0</output><button type="button" class="step" data-c="${c.id}" data-d="1" aria-label="Sumar a ${c.id}">+</button></span></td>`).join('')}</tr></tbody>
        </table></div>
        <div class="row-center"><button type="button" class="btn btn-primary js-check">Contar el tesoro</button></div>
        <div class="podium" hidden>${st.cols.map((c) => `<button type="button" class="pod" data-c="${c.id}"><span class="pod-bar" style="--h:${c.scores.reduce((a, b) => a + b, 0)}"><b>${c.scores.reduce((a, b) => a + b, 0)}</b></span><span class="pod-name">${c.id} · ${esc(c.name)}</span></button>`).join('')}</div>`;
      const tot = Object.fromEntries(st.cols.map((c) => [c.id, 0]));
      body.addEventListener('click', (e) => {
        const b = e.target.closest('.step');
        if (!b) return;
        tot[b.dataset.c] = Math.max(0, Math.min(12, tot[b.dataset.c] + +b.dataset.d));
        $(`.step-val[data-c="${b.dataset.c}"]`, body).textContent = tot[b.dataset.c]; Snd.click();
      });
      $('.js-check', body).addEventListener('click', () => {
        const bad = st.cols.filter((c) => tot[c.id] !== c.scores.reduce((a, b) => a + b, 0));
        $$('.step-val', body).forEach((o) => o.classList.toggle('bad', bad.some((c) => c.id === o.dataset.c)));
        if (bad.length) return wrong(panel, `Revisa el total de ${bad.map((c) => c.id).join(' y ')}.`, $('.coin-table', body));
        $$('.step', body).forEach((s) => { s.disabled = true; });
        $('.js-check', body).hidden = true;
        right(panel, '✔ ¡Totales correctos! Ahora toca la alternativa más viable.');
        $('.podium', body).hidden = false;
        $('.podium', body).scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
        $$('.pod', body).forEach((p) => p.addEventListener('click', () => {
          if (p.dataset.c === st.winner) { p.classList.add('win'); $$('.pod', body).forEach((x) => { x.disabled = true; }); done(); }
          else wrong(panel, 'Esa no tiene el puntaje más alto.', p);
        }));
      });
    },

    /* ---------- Ruleta ---------- */
    wheel(st, body, panel, done) {
      const n = st.questions.length, left = st.questions.map((_, k) => k), cols = ['#c9822f', '#3e7fa0', '#6b8a3a', '#a8423a'];
      let rot = 0, spinning = false;
      body.innerHTML = `<div class="wheel-wrap"><div class="wheel-pointer" aria-hidden="true"></div>
        <div class="wheel" style="background:conic-gradient(${cols.map((c, k) => `${c} ${k * 360 / n}deg ${(k + 1) * 360 / n}deg`).join(',')})">${st.questions.map((_, k) => `<span class="wheel-n" style="--a:${k * 360 / n + 180 / n}deg">${k + 1}</span>`).join('')}</div>
        <button type="button" class="btn btn-primary js-spin">Girar la ruleta</button></div><div class="q-wrap"></div>
        <p class="game-meta js-left">Preguntas respondidas: 0/${n}</p>`;
      const wheel = $('.wheel', body);
      $('.js-spin', body).addEventListener('click', async () => {
        if (spinning || !left.length) return;
        spinning = true; $('.js-spin', body).disabled = true;
        const k = left[Math.floor(Math.random() * left.length)];
        const center = k * 360 / n + 180 / n;
        rot += 1440 + ((360 - center - (rot % 360)) % 360 + 360) % 360;
        wheel.style.transform = `rotate(${rot}deg)`; Snd.whoosh();
        await sleep(reduced ? 50 : 2600);
        $$('.wheel-n', body)[k].classList.add('hit');
        question(st.questions[k], $('.q-wrap', body), panel, () => {
          left.splice(left.indexOf(k), 1);
          $$('.wheel-n', body)[k].classList.add('done');
          $('.js-left', body).textContent = `Preguntas respondidas: ${n - left.length}/${n}`;
          $('.q-wrap', body).innerHTML = '';
          spinning = false;
          if (!left.length) { $('.js-spin', body).hidden = true; done(); } else { $('.js-spin', body).disabled = false; $('.js-spin', body).focus(); }
        }, { counter: `Pregunta ${k + 1}` });
      });
    },

    /* ---------- Sopa de letras ---------- */
    words(st, body, panel, done) {
      const grid = buildWordGrid(st.words, st.size);
      const N2 = st.size, found = new Set();
      body.innerHTML = `<div class="ws-layout"><div class="ws-grid" style="--n:${N2}" role="grid" aria-label="Sopa de letras">${grid.cells.map((ch, k) => `<button type="button" class="ws-cell" data-k="${k}" aria-label="Fila ${Math.floor(k / N2) + 1}, columna ${(k % N2) + 1}: ${ch}">${ch}</button>`).join('')}</div>
        <ul class="ws-words">${st.words.map((w) => `<li data-w="${w}">${w}</li>`).join('')}</ul></div>`;
      const cells = $$('.ws-cell', body);
      let start = null, dragging = false;
      const line = (a, b) => {
        const ra = Math.floor(a / N2), ca = a % N2, rb = Math.floor(b / N2), cb = b % N2;
        const dr = Math.sign(rb - ra), dc = Math.sign(cb - ca), len = Math.max(Math.abs(rb - ra), Math.abs(cb - ca));
        if (!(ra === rb || ca === cb || Math.abs(rb - ra) === Math.abs(cb - ca))) return null;
        return Array.from({ length: len + 1 }, (_, t) => (ra + dr * t) * N2 + (ca + dc * t));
      };
      const paint = (ks) => { cells.forEach((c) => c.classList.remove('sel')); (ks || []).forEach((k) => cells[k].classList.add('sel')); };
      const finishSel = (a, b) => {
        const ks = line(a, b); paint(null);
        if (!ks || ks.length < 2) return;
        const w = ks.map((k) => grid.cells[k]).join(''), wr = [...w].reverse().join('');
        const hit = st.words.find((x) => !found.has(x) && (x === w || x === wr));
        if (hit) {
          found.add(hit); ks.forEach((k) => cells[k].classList.add('found', 'f' + (found.size % 4)));
          $(`.ws-words li[data-w="${hit}"]`, body).classList.add('found'); Snd.good();
          if (found.size === st.words.length) done();
        } else { Snd.bad(); }
      };
      const cellAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('.ws-cell') && body.contains(el) ? +el.closest('.ws-cell').dataset.k : null; };
      const gridEl = $('.ws-grid', body);
      gridEl.addEventListener('pointerdown', (e) => { const k = cellAt(e); if (k === null) return; e.preventDefault(); if (start !== null && !dragging) { const a = start; start = null; finishSel(a, k); return; } start = k; dragging = true; paint([k]); });
      gridEl.addEventListener('pointermove', (e) => { if (!dragging || start === null) return; const k = cellAt(e); if (k !== null) paint(line(start, k)); });
      window.addEventListener('pointerup', (e) => {
        if (!dragging) return; dragging = false;
        const k = cellAt(e);
        if (k !== null && k !== start) { const a = start; start = null; finishSel(a, k); } else if (start !== null) paint([start]); // toque: espera la última letra
      }, { signal: stageAC.signal });
      gridEl.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.ws-cell')) { e.preventDefault(); const k = +e.target.dataset.k; if (start === null) { start = k; paint([k]); } else { const a = start; start = null; finishSel(a, k); } } });
    },

    /* ---------- Completar el mensaje ---------- */
    cloze(st, body, panel, done) {
      const parts = st.text.split(/\[([^\]]+)\]/);
      const answers = parts.filter((_, k) => k % 2);
      const bank = shuffle(answers.concat(st.extra), 9);
      let sel = 0;
      body.innerHTML = `<div class="letter"><p>${parts.map((p, k) => k % 2 ? `<button type="button" class="gap" data-g="${(k - 1) / 2}" aria-label="Espacio ${(k + 1) / 2}">&nbsp;</button>` : esc(p)).join('')}</p></div>
        <div class="word-bank">${bank.map((w) => `<button type="button" class="word">${esc(w)}</button>`).join('')}</div>
        <div class="row-end"><button type="button" class="btn btn-primary js-check">Comprobar mensaje</button></div>`;
      const gaps = $$('.gap', body);
      const mark = () => gaps.forEach((g, k) => g.classList.toggle('active', k === sel));
      gaps.forEach((g, k) => g.addEventListener('click', () => {
        if (g.dataset.w) { $$('.word', body).find((w) => w.textContent === g.dataset.w && w.disabled)?.removeAttribute('disabled'); delete g.dataset.w; g.innerHTML = '&nbsp;'; g.classList.remove('filled', 'wrong'); }
        sel = k; mark(); Snd.click();
      }));
      $$('.word', body).forEach((w) => w.addEventListener('click', () => {
        if (sel < 0) return;
        const g = gaps[sel];
        if (g.dataset.w) $$('.word', body).find((x) => x.textContent === g.dataset.w && x.disabled)?.removeAttribute('disabled');
        g.dataset.w = w.textContent; g.textContent = w.textContent; g.classList.add('filled'); g.classList.remove('wrong'); w.disabled = true; Snd.click();
        const nx = gaps.findIndex((x) => !x.dataset.w);
        sel = nx; mark();
      }));
      mark();
      $('.js-check', body).addEventListener('click', () => {
        if (gaps.some((g) => !g.dataset.w)) return wrong(panel, 'Completa todos los espacios del mensaje.', $('.letter', body));
        let bad = 0;
        gaps.forEach((g, k) => { const ok = g.dataset.w === answers[k]; g.classList.toggle('right', ok); g.classList.toggle('wrong', !ok); if (ok) g.disabled = true; else bad++; });
        if (!bad) { $$('.word', body).forEach((w) => { w.disabled = true; }); return done(); }
        wrong(panel, `${bad} ${bad === 1 ? 'palabra no encaja' : 'palabras no encajan'}. Toca las marcadas para cambiarlas.`, $('.letter', body));
        sel = gaps.findIndex((g) => g.classList.contains('wrong')); mark();
      });
    },

    /* ---------- Relacionar (arrastrar o tocar) ---------- */
    match(st, body, panel, done) {
      const items = shuffle(st.items.map((it, k) => ({ ...it, k })), st.items.length * 13 + 5);
      body.innerHTML = `<p class="mechanic-tip">Arrastra cada tarjeta a su pareja, o tócala y luego toca el recuadro.</p>
        <div class="bin pool" data-bin="pool"><div class="bin-list"></div></div>
        <div class="bins">${st.bins.map((b) => `<div class="bin" data-bin="${esc(b.id)}" role="group" aria-label="${esc(b.label)}"><button type="button" class="bin-head">${esc(b.label)}</button><div class="bin-list"></div></div>`).join('')}</div>
        <div class="row-end"><button type="button" class="btn btn-primary js-check">Comprobar</button></div>`;
      const pool = $('.pool .bin-list', body);
      items.forEach((it) => { const c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.dataset.k = it.k; c.setAttribute('aria-pressed', 'false'); c.textContent = it.t; pool.appendChild(c); });
      const moveTo = (chip, bin) => {
        if (!bin) return;
        chip.classList.remove('selected', 'wrong'); chip.setAttribute('aria-pressed', 'false');
        const list = $('.bin-list', bin);
        if (bin.dataset.bin !== 'pool') { const occ = $('.chip', list); if (occ && occ !== chip) chip.closest('.bin-list').appendChild(occ); }
        list.appendChild(chip);
        chip.classList.remove('drop-in'); void chip.offsetWidth; chip.classList.add('drop-in'); Snd.click();
        $('.pool', body).classList.toggle('empty', !$('.pool .chip', body));
      };
      enableDrag(body, moveTo);
      $('.js-check', body).addEventListener('click', () => {
        if ($('.pool .chip', body)) return wrong(panel, 'Todavía hay tarjetas sin ubicar.', $('.pool', body));
        let bad = 0;
        $$('.bins .chip', body).forEach((c) => { const ok = st.items[+c.dataset.k].bin === c.closest('.bin').dataset.bin; c.classList.toggle('right', ok); c.classList.toggle('wrong', !ok); if (ok) c.disabled = true; else bad++; });
        if (!bad) return done();
        wrong(panel, `${bad} ${bad === 1 ? 'tarjeta está' : 'tarjetas están'} en el lugar equivocado.`);
        setTimeout(() => $$('.bins .chip.wrong', body).forEach((c) => moveTo(c, $('.pool', body))), 900);
      });
    }
  };

  /* Sopa de letras determinista: palabras en horizontal o vertical */
  function buildWordGrid(words, n) {
    for (let seed = 3; seed < 200; seed++) {
      let s = seed;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const cells = Array(n * n).fill('');
      const ok = words.every((w) => {
        for (let t = 0; t < 300; t++) {
          const h = rnd() < 0.5, r = Math.floor(rnd() * (h ? n : n - w.length + 1)), c = Math.floor(rnd() * (h ? n - w.length + 1 : n));
          const ks = [...w].map((_, j) => (h ? r * n + c + j : (r + j) * n + c));
          if (ks.every((k, j) => cells[k] === '' || cells[k] === w[j])) { ks.forEach((k, j) => { cells[k] = w[j]; }); return true; }
        }
        return false;
      });
      if (ok) {
        const A = 'ABCDEFGHIJKLMNOPRSTUVWY';
        return { cells: cells.map((ch) => ch || A[Math.floor(rnd() * A.length)]) };
      }
    }
    throw new Error('No se pudo armar la sopa de letras');
  }

  /* ======================================================= MODO REVISIÓN */
  function answerKey(st) {
    const L = (q) => Array.isArray(q.answer) ? q.answer.map((k) => q.options[k]).join(' + ') : q.type === 'number' ? `${q.answer} ${q.unit}` : q.options[q.answer];
    switch (st.type) {
      case 'memory': return st.pairs.map((p) => `${p[0]} ↔ ${p[1]}`);
      case 'swipe': return st.items.map((it) => `${it.t} → ${it.side === 'left' ? st.left : st.right}`);
      case 'dial': return [`Código: ${st.code}`].concat(st.clues.map((c, k) => `Dígito ${k + 1} = ${st.code[k]}: ${c}`));
      case 'grow': return st.items.map((it) => `${it.t} → ${st.needs.find((n) => n.id === it.need).label}`);
      case 'spot': return st.diffs.map((d) => d.label);
      case 'order': return st.items.map((t, k) => `${k + 1}. ${t}`);
      case 'keypad': return st.items.map((it) => `${it.label}: ${it.ask} ${fmt(it.answer)} ${it.unit}`);
      case 'race': return st.rounds.map((r) => `${r.q} → ${r[r.answer].label}`);
      case 'canal': case 'wheel': return st.questions.map((q, k) => `${k + 1}. ${L(q)}`);
      case 'coins': return st.cols.map((c) => `${c.id} · ${c.name}: ${c.scores.reduce((a, b) => a + b, 0)}`).concat(`Más viable: ${st.winner}`);
      case 'words': return st.words;
      case 'cloze': return st.text.split(/\[([^\]]+)\]/).filter((_, k) => k % 2).map((w, k) => `${k + 1}. ${w}`);
      case 'match': return st.items.map((it) => `${it.t} → ${st.bins.find((b) => b.id === it.bin).label}`);
      default: return [];
    }
  }
  const reviewBox = (st) => `<div class="review-key"><p class="review-title">Clave de respuestas</p><ul>${answerKey(st).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <button type="button" class="btn btn-primary btn-small js-solve">Resolver etapa ✓</button></div>`;

  /* ======================================================= PISTAS */
  async function giveHint() {
    if (!hintCtx || dialogOpen) return;
    const h = hintCtx;
    if (!h.hints.length) return toast('No hay pistas para este juego.');
    const last = h.i >= h.hints.length, k = Math.min(h.i, h.hints.length - 1);
    if (!last) { S.hints++; save(); h.i++; }
    await playDialogue([[Math.random() < 0.3 ? 'yaku' : h.guide, (last ? 'Ya te di todas mis pistas. Recuerda: ' : `Pista ${k + 1}: `) + h.hints[k]]]);
  }

  /* ======================================================= DECISIÓN FINAL */
  async function openFinal() {
    await go('final', 'final');
    setObjective('Elige la alternativa más viable y justifícala con evidencias.');
    $('#final-stage').innerHTML = ''; $('#final-stage').classList.remove('in');
    finalDots(0);
    await playDialogue(D.final.intro);
    if (screen === 'final') finalStep1();
  }
  function finalDots(s) {
    $('#final-dots').innerHTML = ['Elegir', 'Justificar', 'Presentar'].map((t, k) => `<li class="${k < s ? 'done' : k === s ? 'now' : ''}" title="${t}"><span class="sr-only">Paso ${k + 1}: ${t}</span></li>`).join('');
  }
  function finalPanel(html) {
    const p = $('#final-stage');
    p.classList.remove('in'); p.innerHTML = html + '<p class="feedback" role="status" aria-live="polite"></p>';
    requestAnimationFrame(() => p.classList.add('in')); p.scrollTop = 0;
    return p;
  }
  const evidenceArgs = () => D.missions.map((m, k) => ({ id: 'e' + k, title: `Evidencia ${k + 1} · ${m.subject}`, t: m.evidence.text, ok: true }));
  function finalStep1() {
    finalDots(0);
    hintCtx = { guide: 'sisa', hints: ['Revisa la quinta evidencia: la matriz tiene los puntajes.', 'La alternativa con 10 puntos responde a la necesidad inmediata y es sostenible.'], i: 0 };
    updateHud();
    const p = finalPanel(`<header class="stage-head"><p class="eyebrow">Paso 1 de 3</p><h3 class="h3">Elige la alternativa</h3>
      <p class="stage-instr">¿Qué alternativa es la más viable para mantener las acequias de Lloa?</p></header>
      ${REVIEW ? `<div class="review-key"><p class="review-title">Clave de respuestas</p><ul><li>A · Mingas periódicas (servicio comunitario de mantenimiento)</li><li>Evidencias válidas: las 6. Datos trampa: ${D.final.distractors.map((d) => esc(d.t)).join(' / ')}</li></ul><button type="button" class="btn btn-primary btn-small js-solve">Resolver decisión ✓</button></div>` : ''}
      <div class="alt-cards">${D.final.alternatives.map((a) => `<button type="button" class="alt-card" data-id="${a.id}"><span class="alt-letter">${a.id}</span><strong>${esc(a.name)}</strong><span>${esc(a.text)}</span></button>`).join('')}</div>`);
    if (REVIEW) $('.js-solve', p).addEventListener('click', () => finalStep3(D.final.alternatives[0], evidenceArgs().slice(0, 3)));
    $$('.alt-card', p).forEach((b) => b.addEventListener('click', async () => {
      const a = D.final.alternatives.find((x) => x.id === b.dataset.id);
      Snd.click();
      if (a.correct) { b.classList.add('right'); Snd.good(); sparkle(b); await sleep(700); finalStep2(a); return; }
      b.classList.add('wrong'); wrong(p, `La comunidad tiene dudas sobre «${a.name}».`, b);
      await playDialogue(a.feedback); b.classList.remove('wrong');
    }));
  }
  function finalStep2(alt) {
    finalDots(1);
    hintCtx = { guide: 'inti', hints: ['Elige solo los argumentos que apoyan las mingas periódicas.', 'Cuidado con los datos que apoyan otra alternativa o contradicen lo que aprendiste.'], i: 0 };
    updateHud();
    const ds = D.final.distractors.map((d, k) => ({ id: 'd' + k, title: 'Dato', t: d.t, ok: false, why: d.why }));
    const all = shuffle(evidenceArgs().concat(ds), 23);
    const p = finalPanel(`<header class="stage-head"><p class="eyebrow">Paso 2 de 3</p><h3 class="h3">Arma tu justificación</h3>
      <p class="stage-instr">Elegiste <strong>${esc(alt.name)}</strong> (${esc(D.final.decision.toLowerCase())}). Selecciona al menos dos evidencias que lo demuestren. ¡Cuidado con los datos trampa!</p></header>
      <div class="arg-grid">${all.map((a) => `<button type="button" class="arg" data-id="${a.id}" aria-pressed="false"><span class="arg-title">${esc(a.title)}</span><span>${esc(a.t)}</span></button>`).join('')}</div>
      <div class="row-end"><span class="arg-count" aria-live="polite">0 seleccionadas</span><button type="button" class="btn btn-primary js-check">Comprobar justificación</button></div>`);
    const count = () => { const n = $$('.arg.picked', p).length; $('.arg-count', p).textContent = n + (n === 1 ? ' seleccionada' : ' seleccionadas'); };
    $$('.arg', p).forEach((b) => b.addEventListener('click', () => { b.classList.toggle('picked'); b.classList.remove('wrong'); b.setAttribute('aria-pressed', b.classList.contains('picked')); Snd.click(); count(); }));
    $('.js-check', p).addEventListener('click', async () => {
      const picked = $$('.arg.picked', p).map((b) => all.find((a) => a.id === b.dataset.id)), bad = picked.filter((a) => !a.ok), good = picked.filter((a) => a.ok);
      if (bad.length) {
        bad.forEach((a) => $(`.arg[data-id="${a.id}"]`, p).classList.add('wrong'));
        wrong(p, 'Uno de los argumentos no apoya tu decisión.', $('.arg-grid', p));
        await playDialogue(bad.map((a) => ['sisa', `«${a.t}» ${a.why}`]));
        return;
      }
      if (good.length < 2) return wrong(p, 'Necesitas al menos dos evidencias.', $('.arg-grid', p));
      Snd.good(); sparkle($('.arg-grid', p)); $$('.arg.picked', p).forEach((b) => b.classList.add('right'));
      await sleep(800); finalStep3(alt, good);
    });
  }
  function finalStep3(alt, good) {
    finalDots(2); hintCtx = null; updateHud();
    const p = finalPanel(`<header class="stage-head"><p class="eyebrow">Paso 3 de 3</p><h3 class="h3">Presenta la decisión a la comunidad</h3>
      <p class="stage-instr">Puedes añadir con tus palabras por qué es la mejor solución (opcional).</p></header>
      <div class="decision-box"><p class="eyebrow">Decisión</p><p class="decision-name">${esc(D.final.decision)}: ${esc(alt.name)}</p>
        <ul class="decision-args">${good.map((g) => `<li><strong>${esc(g.title)}:</strong> ${esc(g.t)}</li>`).join('')}</ul></div>
      <label class="field"><span>Tu justificación <small>(opcional)</small></span><textarea id="in-just" rows="3" maxlength="600" placeholder="Elijo las mingas periódicas porque…"></textarea></label>
      <div class="row-end"><button type="button" class="btn btn-primary btn-big js-present">Presentar decisión</button></div>`);
    if (D.final.ask) playDialogue(D.final.ask);
    $('.js-present', p).addEventListener('click', async () => {
      Snd.unlockSfx();
      S.decision = { alt: alt.id, name: alt.name, args: good.map((g) => g.title), text: $('#in-just', p).value.trim().slice(0, 600) };
      save(); updateHud();
      await playDialogue(D.final.after);
      setScene('victory');
      await playDialogue(D.ending);
      S.finished = S.finished || Date.now(); save();
      showVictory();
    }, { once: true });
  }

  /* ======================================================= VICTORIA */
  async function showVictory() {
    await go('victory', 'victory');
    setObjective('¡Misión cumplida! El agua vuelve a los campos de quinua.');
    Snd.fanfare();
    $('#vic-cast').innerHTML = cast('cheer');
    $('#vic-list').innerHTML = D.missions.map((m) => `<li><span class="vic-check">✓</span><span><strong>${esc(m.subject)}:</strong> ${esc(m.title)}</span></li>`).join('');
    const d = S.decision || {};
    $('#vic-decision').innerHTML = `<p class="decision-name">${esc(D.final.decision)}: ${esc(d.name || '')}</p>
      ${d.args ? `<p class="muted">Justificada con: ${d.args.map(esc).join(', ')}.</p>` : ''}${d.text ? `<blockquote>${esc(d.text)}</blockquote>` : ''}`;
    const mins = S.started && S.finished ? Math.max(1, Math.round((S.finished - S.started) / 60000)) : null;
    $('#vic-stats').innerHTML = `<div><dt>Pistas usadas</dt><dd>${S.hints}</dd></div><div><dt>Intentos fallidos</dt><dd>${S.errors}</dd></div>${mins ? `<div><dt>Tiempo</dt><dd>${mins} min</dd></div>` : ''}`;
    confetti();
  }
  function confetti() {
    const cv = $('#confetti');
    if (reduced || !cv.getContext) return;
    const ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ['#d9a93a', '#c9822f', '#a8423a', '#9bb36b', '#6fa9c4', '#f4ecd8'];
    const P = Array.from({ length: 140 }, () => ({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.8, vx: (Math.random() - 0.5) * 1.2, vy: 1.2 + Math.random() * 2.2, r: 3 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.2, c: cols[Math.floor(Math.random() * cols.length)], drop: Math.random() < 0.25 }));
    const t0 = performance.now();
    (function frame(t) {
      if (screen !== 'victory') { ctx.clearRect(0, 0, innerWidth, innerHeight); return; }
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const life = (t - t0) / 1000;
      P.forEach((p) => {
        p.x += p.vx + Math.sin(life * 2 + p.a) * 0.4; p.y += p.vy; p.a += p.va;
        if (p.y > innerHeight + 20 && life < 6) { p.y = -20; p.x = Math.random() * innerWidth; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = Math.max(0, Math.min(1, 9 - life)); ctx.fillStyle = p.c;
        ctx.beginPath();
        if (p.drop) { ctx.moveTo(0, -p.r * 1.4); ctx.quadraticCurveTo(p.r, 0, 0, p.r); ctx.quadraticCurveTo(-p.r, 0, 0, -p.r * 1.4); } else ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.restore();
      });
      if (life < 9.5) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }

  /* ======================================================= PAUSA Y REINICIO */
  function openPause() { if (!$('#modal').hidden) return; $('#pause').hidden = false; document.body.classList.add('paused'); $('#pz-resume').focus(); }
  function closePause() { $('#pause').hidden = true; document.body.classList.remove('paused'); }
  async function resetGame() {
    closePause();
    const ok = await confirmModal('¿Reiniciar la partida?', '<p>Se borrará todo el progreso guardado: evidencias, decisión y estadísticas. Esta acción no se puede deshacer.</p>', 'Sí, reiniciar', 'Cancelar');
    if (!ok) return;
    S = fresh(S.sound); save(); lastWater = 0.02; curMission = -1;
    if (dialogOpen) $('#dlg-skip').click();
    renderStart(); go('start', 'start');
  }

  /* ======================================================= EVENTOS */
  function bind() {
    document.addEventListener('pointerdown', () => Snd.unlock(), { once: true });
    document.addEventListener('keydown', () => Snd.unlock(), { once: true });
    $('#btn-start').addEventListener('click', () => { Snd.click(); startNew(); });
    $('#btn-continue').addEventListener('click', () => { Snd.click(); continueGame(); });
    $('#btn-new').addEventListener('click', async () => { Snd.click(); if (await confirmModal('¿Empezar una nueva partida?', '<p>Se perderá el progreso guardado en este navegador.</p>', 'Nueva partida', 'Cancelar')) startNew(); });
    $('#btn-reward-next').addEventListener('click', () => { Snd.click(); openMap(); });
    $('#btn-vic-map').addEventListener('click', () => { Snd.click(); openMap(); });
    $('#btn-replay').addEventListener('click', () => { Snd.click(); resetGame(); });
    $('#btn-hint').addEventListener('click', () => { Snd.click(); giveHint(); });
    $('#btn-map').addEventListener('click', () => { Snd.click(); if (dialogOpen) $('#dlg-skip').click(); if (screen === 'mission' || screen === 'final') toast('Tu avance se guardó al inicio del juego actual.'); openMap(); });
    $('#btn-pause').addEventListener('click', () => { Snd.click(); openPause(); });
    $$('.js-sound').forEach((b) => b.addEventListener('click', () => { setSound(!S.sound); Snd.click(); }));
    $('#pz-sound').addEventListener('click', () => { setSound(!S.sound); Snd.click(); });
    $('#pz-resume').addEventListener('click', () => { Snd.click(); closePause(); });
    $('#pz-map').addEventListener('click', () => { closePause(); if (dialogOpen) $('#dlg-skip').click(); openMap(); });
    $('#pz-reset').addEventListener('click', resetGame);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#modal').hidden) { $('#pause').hidden ? (HUD_SCREENS.includes(screen) && openPause()) : closePause(); } });
  }

  /* ======================================================= ARRANQUE */
  function init() {
    if (REVIEW) document.body.classList.add('review');
    bind(); setSound(S.sound); renderStart(); setScene('start');
    $('#screen-start').hidden = false; document.body.dataset.screen = 'start';
    updateHud();
  }
  init();
  // Autocomprobación: cada etapa tiene un juego implementado
  D.missions.forEach((m) => m.stages.forEach((st) => console.assert(GAMES[st.type], 'Juego sin implementar: ' + st.type)));
})();
