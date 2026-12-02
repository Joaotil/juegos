/* =========================================================================
   YAKU ÑAN — Motor del juego
   Pantallas, diálogos, desafíos, progreso (localStorage), sonido y efectos.
   El contenido está en data.js y las ilustraciones en art.js.
   ========================================================================= */
(() => {
  'use strict';

  const D = GAME_DATA;
  const N = D.missions.length; // 6
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  /* ======================================================= ESTADO */
  const KEY = 'yakuNan.save.v1';
  const fresh = (sound = true) => ({
    team: '', players: '', intro: false,
    done: Array(N).fill(false), stage: Array(N).fill(0),
    decision: null, hints: 0, errors: 0,
    started: null, finished: null, sound
  });
  let S = load();

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.done) && s.done.length === N && Array.isArray(s.stage)) return Object.assign(fresh(), s);
    } catch (e) { /* guardado dañado: se empieza de nuevo */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* almacenamiento no disponible */ }
  }
  const doneCount = () => S.done.filter(Boolean).length;
  const nextMission = () => S.done.indexOf(false); // -1 si todas listas
  const hasProgress = () => !!S.team;

  /* ======================================================= SONIDO
     Efectos y música ambiental sintetizados con Web Audio (sin archivos). */
  const Snd = (() => {
    let ctx = null, master = null, music = null, musicTimer = null, unlocked = false;
    function ensure() {
      if (!unlocked) return null; // los navegadores exigen un gesto del usuario antes de crear el audio
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
        music = ctx.createGain(); music.gain.value = 0.22; music.connect(master);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(freq, dur, o = {}) {
      if (!S.sound) return;
      const c = ensure(); if (!c) return;
      const t = c.currentTime + (o.when || 0);
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(freq, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(o.vol || 0.15, t + (o.attack || 0.01));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(o.dest || master);
      osc.start(t); osc.stop(t + dur + 0.05);
    }
    // Escala pentatónica andina (La menor)
    const PENTA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
    function musicStep() {
      if (!S.sound || !ctx) return;
      const f = PENTA[Math.floor(Math.random() * PENTA.length)];
      tone(f, 1.8, { type: 'triangle', vol: 0.09, attack: 0.08, dest: music });
      if (Math.random() < 0.35) tone(f * 1.5, 1.4, { type: 'sine', vol: 0.04, attack: 0.1, dest: music, when: 0.25 });
      if (Math.random() < 0.18) tone(110, 3.2, { type: 'sine', vol: 0.06, attack: 0.6, dest: music });
      musicTimer = setTimeout(musicStep, 900 + Math.random() * 1300);
    }
    return {
      unlock() { unlocked = true; if (S.sound) { ensure(); this.music(true); } },
      music(on) {
        clearTimeout(musicTimer); musicTimer = null;
        if (on && S.sound && ensure()) musicTimer = setTimeout(musicStep, 400);
      },
      click: () => tone(660, 0.08, { type: 'triangle', vol: 0.07 }),
      blip: () => tone(480 + Math.random() * 90, 0.035, { vol: 0.02 }),
      good: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.4, { type: 'triangle', vol: 0.12, when: i * 0.09 })),
      bad: () => { tone(220, 0.28, { type: 'sawtooth', vol: 0.04, slide: 160 }); tone(196, 0.3, { vol: 0.08, when: 0.04 }); },
      unlockSfx: () => { tone(300, 0.15, { type: 'square', vol: 0.04 }); [392, 523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => tone(f, 0.7, { type: 'triangle', vol: 0.1, when: 0.18 + i * 0.07 })); },
      gate: () => { tone(140, 0.25, { type: 'square', vol: 0.03, slide: 90 }); tone(880, 0.5, { type: 'sine', vol: 0.06, when: 0.15 }); },
      fanfare: () => [392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i === 6 ? 1.2 : 0.3, { type: 'triangle', vol: 0.13, when: i * 0.14 }))
    };
  })();

  function setSound(on) {
    S.sound = on; save();
    document.body.classList.toggle('muted', !on);
    $$('.js-sound').forEach((b) => b.setAttribute('aria-pressed', String(on)));
    $$('.js-sound-text').forEach((b) => { b.textContent = 'Sonido: ' + (on ? 'activado' : 'silenciado'); });
    Snd.music(on);
  }

  /* ======================================================= EFECTOS */
  let toastTimer;
  function toast(msg, kind = '') {
    const t = $('#toast');
    t.className = 'toast show ' + kind;
    t.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.className = 'toast'; }, 3200);
  }

  function sparkle(target, n = 18) {
    if (reduced || !target) return;
    const r = target.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + Math.min(r.height / 2, 220);
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spark' + (i % 3 === 0 ? ' drop' : '');
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4, d = 70 + Math.random() * 120;
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1000);
    }
  }

  function shake(el) {
    if (!el) return;
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  }

  /* ======================================================= ESCENARIOS */
  let currentScene = '';
  function setScene(name) {
    if (name === currentScene) return;
    currentScene = name;
    const bg = $('#bg');
    const layer = document.createElement('div');
    layer.className = 'bg-layer';
    layer.innerHTML = Art.landscape(name);
    bg.appendChild(layer);
    requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('in')));
    const old = $$('.bg-layer', bg).slice(0, -1);
    setTimeout(() => old.forEach((o) => o.remove()), 1100);
  }

  /* ======================================================= PANTALLAS */
  let screen = 'start';
  const HUD_SCREENS = ['map', 'mission', 'reward', 'final', 'victory', 'story'];

  async function go(id, scene) {
    const veil = $('#mist');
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
  let hintCtx = null; // { guide, hints, i } durante una etapa
  function setObjective(t) { $('#hud-obj').textContent = t; }
  function updateHud() {
    const c = doneCount() + (S.decision ? 1 : 0);
    $('#hud-bar-fill').style.width = (c / (N + 1)) * 100 + '%';
    $('#hud-count').textContent = doneCount() + '/' + N;
    $('#btn-hint').disabled = !hintCtx;
    $('#btn-map').hidden = screen === 'map';
    $('#pz-map').hidden = !HUD_SCREENS.includes(screen) || screen === 'map';
  }

  /* ======================================================= DIÁLOGOS */
  const portraitCache = {};
  const portraitOf = (k) => (portraitCache[k] = portraitCache[k] || Art.portrait(k));
  let dialogOpen = false;

  function speakerName(who) {
    if (who === 'visit') return S.team ? S.team + ' (tú)' : 'Visitante';
    if (who === 'act') return 'Narrador';
    return D.characters[who] ? D.characters[who].name : who;
  }

  function playDialogue(lines) {
    return new Promise((resolve) => {
      const box = $('#dialog'), txt = $('#dlg-text'), nm = $('#dlg-name'), pt = $('#dlg-portrait');
      const next = $('#dlg-next'), skip = $('#dlg-skip');
      const ac = new AbortController();
      let i = 0, typing = false, timer = null, full = '';
      dialogOpen = true;
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add('open'));

      function close() {
        clearInterval(timer); ac.abort(); dialogOpen = false;
        box.classList.remove('open');
        setTimeout(() => { if (!dialogOpen) box.hidden = true; }, 220);
        resolve();
      }
      function finish() {
        clearInterval(timer); typing = false;
        txt.textContent = full; pt.classList.remove('talking');
        next.textContent = i >= lines.length - 1 ? 'Continuar' : 'Siguiente';
      }
      function show() {
        if (i >= lines.length) return close();
        const [who, t] = lines[i];
        const key = who === 'act' ? 'narr' : who;
        if (pt.dataset.who !== key) { pt.innerHTML = portraitOf(key); pt.dataset.who = key; pt.classList.remove('pop'); void pt.offsetWidth; pt.classList.add('pop'); }
        box.classList.toggle('is-act', who === 'act');
        box.classList.toggle('is-visit', who === 'visit');
        nm.textContent = speakerName(who);
        full = t; txt.textContent = '';
        next.textContent = 'Siguiente';
        if (reduced) return finish();
        typing = true; pt.classList.add('talking');
        let n = 0;
        timer = setInterval(() => {
          n += 2; txt.textContent = full.slice(0, n);
          if (n % 8 === 0) Snd.blip();
          if (n >= full.length) finish();
        }, 24);
      }
      function advance() { Snd.click(); if (typing) finish(); else { i++; show(); } }

      next.addEventListener('click', (e) => { e.stopPropagation(); advance(); }, { signal: ac.signal });
      skip.addEventListener('click', (e) => { e.stopPropagation(); Snd.click(); close(); }, { signal: ac.signal });
      $('.dialog-box', box).addEventListener('click', (e) => { if (!e.target.closest('button')) advance(); }, { signal: ac.signal });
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
      $('#modal-title').textContent = title;
      $('#modal-text').innerHTML = html;
      $('#modal-ok').textContent = ok;
      const c = $('#modal-cancel');
      c.textContent = cancel || ''; c.hidden = !cancel;
      m.hidden = false;
      const ac = new AbortController();
      const done = (v) => { ac.abort(); m.hidden = true; Snd.click(); resolve(v); };
      $('#modal-ok').addEventListener('click', () => done(true), { signal: ac.signal });
      c.addEventListener('click', () => done(false), { signal: ac.signal });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(false); }, { signal: ac.signal });
      setTimeout(() => $('#modal-ok').focus(), 30);
    });
  }

  /* ======================================================= INICIO */
  function renderStart() {
    const p = hasProgress();
    $('#btn-start').hidden = p;
    $('#btn-continue').hidden = !p;
    $('#btn-new').hidden = !p;
  }

  async function startNew() {
    S = fresh(S.sound); save();
    $('#in-team').value = ''; $('#in-players').value = '';
    $('#reg-error').textContent = '';
    await go('register', 'start');
    $('#in-team').focus();
  }

  async function continueGame() {
    if (!S.intro) return go('characters', 'start').then(renderCharacters);
    if (S.finished) return showVictory();
    openMap();
  }

  /* ======================================================= INTRO Y PERSONAJES */
  async function showIntro() {
    await go('intro', 'story');
    const box = $('#intro-lines');
    box.innerHTML = D.intro.map((t, i) => `<p style="--d:${0.3 + i * 1.1}s">${esc(t)}</p>`).join('');
    const b = $('#btn-intro-next');
    b.style.setProperty('--d', 0.3 + D.intro.length * 1.1 + 's');
  }

  function renderCharacters() {
    const order = ['killa', 'inti', 'sisa', 'yaku', 'visit', 'narr'];
    $('#chars-grid').innerHTML = order.map((k, i) => {
      const c = D.characters[k];
      const name = k === 'visit' && S.team ? `${c.name} · ${esc(S.team)}` : esc(c.name);
      return `<li class="char-card" style="--d:${i * 0.08}s">
        <div class="char-portrait">${Art.portrait(k)}</div>
        <div class="char-info">
          <h3 class="char-name">${name}</h3>
          <p class="char-role">${esc(c.role)}</p>
          <p class="char-desc">${esc(c.desc)}</p>
          <p class="char-func"><strong>Función:</strong> ${esc(c.func)}</p>
        </div></li>`;
    }).join('');
  }

  async function playStory() {
    await go('story', 'story');
    setObjective('Escucha a la comunidad de Lloa.');
    await playDialogue(D.problem);
    S.intro = true; save();
    openMap();
  }

  /* ======================================================= MAPA */
  const NODE_FRACS = [0.07, 0.22, 0.37, 0.52, 0.66, 0.8, 0.97];
  let lastWater = 0.02;

  function nodeState(i) {
    if (i < N) return S.done[i] ? 'done' : (i === 0 || S.done[i - 1]) ? 'open' : 'locked';
    return S.decision ? 'done' : doneCount() === N ? 'open' : 'locked';
  }

  async function openMap() {
    await go('map', 'map');
    const nm = nextMission();
    setObjective(nm >= 0 ? `Misión ${nm + 1} · ${D.missions[nm].subject}: ${D.missions[nm].title}` : S.decision ? '¡Misión cumplida! Revisa tu victoria.' : 'Toma la decisión final sobre las acequias.');
    renderMap();
  }

  function renderMap() {
    const wrap = $('#map-wrap');
    wrap.innerHTML = Art.map();
    const path = $('#mapPath', wrap);
    const L = path.getTotalLength();
    const labels = D.missions.map((m) => m.subject).concat('Decisión final');

    // Botones de cada zona sobre el camino
    labels.forEach((label, i) => {
      const p = path.getPointAtLength(L * NODE_FRACS[i]);
      const st = nodeState(i);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `map-node is-${st}` + (i === N ? ' is-final' : '');
      b.style.left = (p.x / 1000) * 100 + '%';
      b.style.top = (p.y / 750) * 100 + '%';
      b.setAttribute('aria-label', `${i < N ? 'Misión ' + (i + 1) + ': ' : ''}${label} — ${st === 'done' ? 'completada' : st === 'open' ? 'disponible' : 'bloqueada'}`);
      b.innerHTML = `<span class="node-disc">${st === 'done' ? '✓' : st === 'locked' ? '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' : i < N ? i + 1 : '★'}</span><span class="node-label">${esc(label)}</span>`;
      b.addEventListener('click', () => onNode(i, b));
      wrap.appendChild(b);
    });

    // El agua avanza hasta la última zona completada
    const dc = doneCount() + (S.decision ? 1 : 0);
    const target = dc === 0 ? 0.02 : NODE_FRACS[dc - 1];
    const water = $('#mapWater', wrap), mask = $('#mwmaskpath', wrap);
    [water, mask].forEach((el) => { el.style.strokeDasharray = L; el.style.strokeDashoffset = L * (1 - lastWater); });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      [water, mask].forEach((el) => { el.style.transition = reduced ? 'none' : 'stroke-dashoffset 2.4s cubic-bezier(.4,0,.2,1)'; el.style.strokeDashoffset = L * (1 - target); });
    }));
    lastWater = target;

    // Lista lateral
    $('#mission-list').innerHTML = labels.map((label, i) => {
      const st = nodeState(i);
      const title = i < N ? D.missions[i].title : D.final.title;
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
    if (st === 'done') {
      const m = D.missions[i];
      confirmModal(`Evidencia ${i + 1}: ${m.evidence.title}`, `<div class="evidence-card mini"><p class="ev-text">${esc(m.evidence.text)}</p><p class="ev-subject">${esc(m.subject)}</p></div>`, 'Cerrar', null);
      return;
    }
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
    $('#stage').innerHTML = '';
    $('#stage').classList.remove('in');
    renderDots(i);
    if (S.stage[i] === 0) await playDialogue(m.intro);
    if (screen !== 'mission' || curMission !== i) return; // el jugador salió durante el diálogo
    runStage(i);
  }

  function renderDots(i) {
    const m = D.missions[i];
    $('#stage-dots').innerHTML = m.stages.map((st, k) =>
      `<li class="${k < S.stage[i] ? 'done' : k === S.stage[i] ? 'now' : ''}" title="${esc(st.title)}"><span class="sr-only">Etapa ${k + 1}: ${esc(st.title)}</span></li>`).join('');
  }

  function runStage(i) {
    const m = D.missions[i];
    const s = S.stage[i];
    if (s >= m.stages.length) return completeMission(i);
    const st = m.stages[s];
    renderDots(i);
    hintCtx = { guide: m.guide, hints: st.hints || [], i: 0 };
    updateHud();
    setObjective(st.title + ': ' + st.instr);
    const panel = $('#stage');
    panel.classList.remove('in');
    panel.innerHTML = `
      <header class="stage-head">
        <p class="eyebrow">Etapa ${s + 1} de ${m.stages.length}</p>
        <h3 class="h3">${esc(st.title)}</h3>
        <p class="stage-instr">${esc(st.instr)}</p>
      </header>
      <div class="stage-body"></div>
      <p class="feedback" role="status" aria-live="polite"></p>`;
    const body = $('.stage-body', panel);
    RENDER[st.type](st, body, panel, () => stageDone(i, st, panel));
    requestAnimationFrame(() => panel.classList.add('in'));
    panel.scrollTop = 0;
  }

  async function stageDone(i, st, panel) {
    hintCtx = null; updateHud();
    Snd.good(); sparkle(panel);
    setFeedback(panel, '✔ ' + (st.success || '¡Correcto!'), 'good');
    S.stage[i]++; save();
    renderDots(i);
    await sleep(reduced ? 300 : 1600);
    if (screen === 'mission' && curMission === i) runStage(i);
  }

  async function completeMission(i) {
    const m = D.missions[i];
    S.done[i] = true; save();
    await go('reward', m.scene);
    setObjective('¡Has conseguido una evidencia del cuaderno!');
    const lock = $('#rw-lock'), card = $('#rw-card'), btn = $('#btn-reward-next');
    lock.classList.remove('open', 'gone'); card.classList.remove('show'); btn.hidden = true;
    $('#rw-eyebrow').textContent = `Evidencia ${i + 1} de ${N}`;
    $('#rw-title').textContent = m.evidence.title;
    $('#rw-text').textContent = m.evidence.text;
    $('#rw-subject').textContent = m.subject;
    await sleep(500);
    lock.classList.add('open'); Snd.unlockSfx();
    await sleep(reduced ? 100 : 700);
    lock.classList.add('gone'); card.classList.add('show'); sparkle(card, 24);
    await sleep(reduced ? 100 : 900);
    await playDialogue(m.outro);
    btn.hidden = false; btn.focus();
  }

  function setFeedback(panel, msg, kind) {
    const f = $('.feedback', panel);
    f.className = 'feedback ' + (kind || '');
    f.textContent = msg;
  }

  function wrong(panel, msg, el) {
    S.errors++; save();
    Snd.bad(); shake(el || panel);
    setFeedback(panel, msg, 'bad');
  }

  function passageHtml(st) {
    if (!st.passage) return '';
    return `<div class="passages">${st.passage.map((p) => `<article class="passage"><h4>${esc(p.h)}</h4><p>${esc(p.t)}</p></article>`).join('')}</div>`;
  }

  function shuffle(a, seed = 7) {
    const r = a.slice();
    let s = seed;
    for (let i = r.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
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
        ghost = st.chip.cloneNode(true);
        ghost.classList.add('ghost'); ghost.style.width = r.width + 'px';
        st.ox = st.x - r.left; st.oy = st.y - r.top;
        document.body.appendChild(ghost);
        st.chip.classList.add('lifting');
      }
      if (st.drag) {
        e.preventDefault();
        ghost.style.transform = `translate(${e.clientX - st.ox}px, ${e.clientY - st.oy}px) rotate(-2deg)`;
        const b = binAt(e.clientX, e.clientY);
        if (b !== over) { over && over.classList.remove('over'); over = b; over && over.classList.add('over'); }
      }
    }, { passive: false });
    const end = (e) => {
      if (!st || e.pointerId !== st.id) return;
      if (st.drag) {
        ghost.remove(); ghost = null;
        st.chip.classList.remove('lifting');
        over && over.classList.remove('over'); over = null;
        const b = binAt(e.clientX, e.clientY);
        if (b) onDrop(st.chip, b);
        suppress = true; setTimeout(() => { suppress = false; }, 50);
      }
      st = null;
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);

    // Modo toque / teclado: seleccionar tarjeta y luego el grupo
    root.addEventListener('click', (e) => {
      if (suppress) return;
      const chip = e.target.closest('.chip');
      if (chip) {
        const sel = $('.chip.selected', root);
        if (sel && sel !== chip && chip.closest('.bin') !== sel.closest('.bin') && !chip.closest('.pool')) { onDrop(sel, chip.closest('.bin')); return; }
        $$('.chip.selected', root).forEach((c) => c !== chip && c.classList.remove('selected'));
        chip.classList.toggle('selected');
        chip.setAttribute('aria-pressed', chip.classList.contains('selected'));
        Snd.click();
        return;
      }
      const bin = e.target.closest('.bin');
      const sel = $('.chip.selected', root);
      if (bin && sel) onDrop(sel, bin);
    });
  }

  const RENDER = {
    /* ---------- Clasificar / Relacionar ---------- */
    sort(st, body, panel, done) {
      const isMatch = st.type === 'match';
      const items = shuffle(st.items.map((it, k) => ({ ...it, k })), st.items.length * 13 + 5);
      body.innerHTML = `${passageHtml(st)}
        <p class="mechanic-tip">${isMatch ? 'Arrastra cada tarjeta a su pareja, o tócala y luego toca el recuadro.' : 'Arrastra cada tarjeta al grupo correcto, o tócala y luego toca el grupo.'}</p>
        <div class="bin pool" data-bin="pool" aria-label="Tarjetas por ubicar"><div class="bin-list"></div></div>
        <div class="bins ${isMatch ? 'bins-match' : ''}">
          ${st.bins.map((b) => `<div class="bin" data-bin="${esc(b.id)}" role="group" aria-label="${esc(b.label)}">
              <button type="button" class="bin-head">${esc(b.label)}</button><div class="bin-list"></div></div>`).join('')}
        </div>
        <div class="row-end"><button type="button" class="btn btn-primary js-check">Comprobar</button></div>`;
      const pool = $('.pool .bin-list', body);
      items.forEach((it) => {
        const c = document.createElement('button');
        c.type = 'button'; c.className = 'chip'; c.dataset.k = it.k; c.setAttribute('aria-pressed', 'false');
        c.textContent = it.t;
        pool.appendChild(c);
      });
      const moveTo = (chip, bin) => {
        if (!bin) return;
        chip.classList.remove('selected', 'wrong'); chip.setAttribute('aria-pressed', 'false');
        const list = $('.bin-list', bin);
        if (isMatch && bin.dataset.bin !== 'pool') {
          const occ = $('.chip', list);
          if (occ && occ !== chip) chip.closest('.bin-list').appendChild(occ); // intercambia
        }
        list.appendChild(chip);
        chip.classList.remove('drop-in'); void chip.offsetWidth; chip.classList.add('drop-in');
        Snd.click();
        $('.pool', body).classList.toggle('empty', !$('.pool .chip', body));
      };
      enableDrag(body, moveTo);
      $('.js-check', body).addEventListener('click', () => {
        if ($('.pool .chip', body)) return wrong(panel, 'Todavía hay tarjetas sin ubicar.', $('.pool', body));
        let bad = 0;
        $$('.bins .chip', body).forEach((c) => {
          const ok = st.items[+c.dataset.k].bin === c.closest('.bin').dataset.bin;
          c.classList.toggle('right', ok); c.classList.toggle('wrong', !ok);
          if (ok) c.disabled = true; else bad++;
        });
        if (!bad) return done();
        wrong(panel, `${bad} ${bad === 1 ? 'tarjeta está' : 'tarjetas están'} en el lugar equivocado. Regresaron al montón.`);
        setTimeout(() => $$('.bins .chip.wrong', body).forEach((c) => moveTo(c, $('.pool', body))), 900);
      });
    },
    match(st, body, panel, done) { RENDER.sort(st, body, panel, done); },

    /* ---------- Ordenar ---------- */
    order(st, body, panel, done) {
      let order = shuffle(st.items.map((_, k) => k), 11);
      if (order.every((v, k) => v === k)) order.reverse();
      body.innerHTML = `<p class="mechanic-tip">Usa las flechas para mover cada paso, o toca dos pasos para intercambiarlos.</p>
        <ol class="order-list"></ol>
        <div class="row-end"><button type="button" class="btn btn-primary js-check">Comprobar</button></div>`;
      const list = $('.order-list', body);
      let sel = -1;
      const draw = (flash = []) => {
        list.innerHTML = order.map((k, p) => `<li class="order-item ${flash.includes(p) ? 'moved' : ''} ${sel === p ? 'selected' : ''}">
          <span class="order-num">${p + 1}</span>
          <button type="button" class="order-text" data-p="${p}" aria-pressed="${sel === p}">${esc(st.items[k])}</button>
          <span class="order-arrows">
            <button type="button" class="arrow" data-p="${p}" data-d="-1" aria-label="Subir" ${p === 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="arrow" data-p="${p}" data-d="1" aria-label="Bajar" ${p === order.length - 1 ? 'disabled' : ''}>▼</button>
          </span></li>`).join('');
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
      $('.js-check', body).addEventListener('click', () => {
        const ok = order.filter((k, p) => k === p).length;
        $$('.order-item', list).forEach((li, p) => { li.classList.toggle('right', order[p] === p); li.classList.toggle('wrong', order[p] !== p); });
        if (ok === order.length) { $$('button', list).forEach((b) => { b.disabled = true; }); return done(); }
        wrong(panel, `${ok} de ${order.length} pasos están en su lugar. Sigue ordenando.`, list);
      });
    },

    /* ---------- Preguntas ---------- */
    quiz(st, body, panel, done) {
      const Q = st.questions;
      let qi = 0;
      body.innerHTML = `${passageHtml(st)}
        ${st.gates ? `<div class="gates" aria-hidden="true"><div class="gates-water"></div>${Q.map(() => '<span class="gate"></span>').join('')}</div>` : ''}
        <div class="q-wrap"></div>`;
      const wrap = $('.q-wrap', body);
      const setGates = () => {
        if (!st.gates) return;
        $$('.gate', body).forEach((g, k) => g.classList.toggle('open', k < qi));
        $('.gates-water', body).style.width = (qi / Q.length) * 100 + '%';
      };
      const show = () => {
        setGates();
        const q = Q[qi];
        const multi = Array.isArray(q.answer);
        const kind = q.type === 'fill' ? 'fill' : multi ? 'multi' : 'single';
        let inner;
        if (kind === 'fill') {
          const [a, b] = q.q.split('___');
          inner = `<p class="q-text q-fill">${esc(a)}<select class="fill-select" aria-label="Completa la frase"><option value="">Seleccionar respuesta</option>${q.options.map((o, k) => `<option value="${k}">${esc(o)}</option>`).join('')}</select>${esc(b || '')}</p>
            <div class="row-end"><button type="button" class="btn btn-primary js-q-check">Comprobar</button></div>`;
        } else {
          inner = `<p class="q-text">${esc(q.q)}</p>
            ${multi ? '<p class="q-note">Selecciona todas las opciones correctas.</p>' : ''}
            <div class="options">${q.options.map((o, k) => `<button type="button" class="option" data-k="${k}" ${multi ? 'aria-pressed="false"' : ''}><span class="opt-letter">${LETTERS[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
            ${multi ? '<div class="row-end"><button type="button" class="btn btn-primary js-q-check">Comprobar</button></div>' : ''}`;
        }
        wrap.innerHTML = `<div class="question"><p class="q-count">${st.gates ? 'Compuerta' : 'Pregunta'} ${qi + 1} de ${Q.length}</p>${inner}<div class="q-explain" hidden></div></div>`;
        const qEl = $('.question', wrap);
        requestAnimationFrame(() => qEl.classList.add('in'));
        setFeedback(panel, '', '');

        const correct = () => {
          $$('.option, .fill-select, .js-q-check', qEl).forEach((b) => { b.disabled = true; });
          const ex = $('.q-explain', qEl);
          ex.hidden = false;
          ex.innerHTML = `<p><strong>¡Correcto!</strong> ${esc(q.explain || '')}</p><div class="row-end"><button type="button" class="btn btn-primary js-q-next">${qi === Q.length - 1 ? 'Terminar' : st.gates ? 'Abrir compuerta' : 'Siguiente pregunta'}</button></div>`;
          Snd.good(); sparkle(ex, 10);
          const nb = $('.js-q-next', ex);
          nb.focus({ preventScroll: true });
          ex.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
          nb.addEventListener('click', () => {
            qi++;
            if (st.gates) { Snd.gate(); setGates(); }
            if (qi >= Q.length) { wrap.innerHTML = ''; done(); } else show();
          });
        };

        if (kind === 'single') {
          $$('.option', qEl).forEach((b) => b.addEventListener('click', () => {
            if (+b.dataset.k === q.answer) { b.classList.add('right'); correct(); }
            else { b.classList.add('wrong'); b.disabled = true; wrong(panel, 'Esa no es la respuesta. ¡Inténtalo de nuevo!', b); }
          }));
        } else if (kind === 'multi') {
          $$('.option', qEl).forEach((b) => b.addEventListener('click', () => {
            b.classList.toggle('picked'); b.classList.remove('wrong');
            b.setAttribute('aria-pressed', b.classList.contains('picked')); Snd.click();
          }));
          $('.js-q-check', qEl).addEventListener('click', () => {
            const picked = $$('.option.picked', qEl).map((b) => +b.dataset.k);
            if (picked.length !== q.answer.length) return wrong(panel, `Debes seleccionar ${q.answer.length} respuestas.`, $('.options', qEl));
            const ok = picked.every((k) => q.answer.includes(k));
            if (ok) { $$('.option.picked', qEl).forEach((b) => b.classList.add('right')); return correct(); }
            $$('.option.picked', qEl).forEach((b) => { if (!q.answer.includes(+b.dataset.k)) b.classList.add('wrong'); });
            wrong(panel, 'Al menos una opción no ayuda. Revisa tu selección.', $('.options', qEl));
          });
        } else {
          const sel = $('.fill-select', qEl);
          $('.js-q-check', qEl).addEventListener('click', () => {
            if (sel.value === '') return wrong(panel, 'Elige una palabra para completar la frase.', sel);
            if (+sel.value === q.answer) { sel.classList.add('right'); correct(); }
            else { sel.classList.add('wrong'); wrong(panel, 'Esa palabra no completa bien la frase.', sel); }
          });
          sel.addEventListener('change', () => sel.classList.remove('wrong'));
        }
      };
      show();
    },

    /* ---------- Candado numérico (con tabla) ---------- */
    numeric(st, body, panel, done) {
      const f = Object.fromEntries(st.fields.map((x) => [x.id, x]));
      const cell = (v) => {
        const m = /^\{(\w+)\}$/.exec(v);
        if (!m) return esc(v);
        const fd = f[m[1]];
        return `<span class="num-field"><input type="text" inputmode="decimal" autocomplete="off" class="num-in" data-id="${fd.id}" aria-label="${esc(fd.id)}" placeholder="?">${fd.unit ? `<span class="unit">${esc(fd.unit)}</span>` : ''}</span>`;
      };
      const alts = st.alternatives ? `<div class="alts">${D.final.alternatives.map((a) => `<div class="alt-mini"><strong>${a.id} · ${esc(a.name)}</strong><span>${esc(a.text)}</span></div>`).join('')}</div>
        <p class="mechanic-tip">Escala: 1 = Bajo · 2 = Medio · 3 = Alto</p>` : '';
      body.innerHTML = `${alts}
        <div class="table-scroll"><table class="data-table">
          <thead><tr>${st.table.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${st.table.rows.map((r) => `<tr>${r.map((v, k) => k === 0 ? `<th scope="row">${esc(v)}</th>` : `<td>${cell(v)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
        <div class="row-end"><button type="button" class="btn btn-primary js-check">Abrir candado</button></div>`;
      // Etiquetas accesibles: fila + columna
      $$('.num-in', body).forEach((inp) => {
        const td = inp.closest('td'), tr = td.parentElement;
        const col = Array.from(tr.children).indexOf(td);
        inp.setAttribute('aria-label', `${st.table.head[col]} — ${tr.firstElementChild.textContent}`);
        inp.addEventListener('input', () => inp.classList.remove('wrong'));
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('.js-check', body).click(); });
      });
      $('.js-check', body).addEventListener('click', () => {
        const ins = $$('.num-in', body);
        if (ins.some((i) => i.value.trim() === '')) return wrong(panel, 'Completa todas las casillas del candado.', $('.data-table', body));
        let bad = 0;
        ins.forEach((inp) => {
          if (inp.readOnly) return;
          const v = parseFloat(inp.value.trim().replace(/\s/g, '').replace(',', '.'));
          const fd = f[inp.dataset.id];
          const ok = Number.isFinite(v) && Math.abs(v - fd.answer) <= fd.tol + 1e-9;
          inp.classList.toggle('right', ok); inp.classList.toggle('wrong', !ok);
          if (ok) inp.readOnly = true; else bad++;
        });
        if (!bad) return done();
        wrong(panel, `${bad} ${bad === 1 ? 'valor no coincide' : 'valores no coinciden'}. Revisa las casillas marcadas.`, $('.data-table', body));
      });
      setTimeout(() => $('.num-in', body)?.focus({ preventScroll: true }), 400);
    }
  };

  /* ======================================================= PISTAS */
  async function giveHint() {
    if (!hintCtx || dialogOpen) return;
    const h = hintCtx;
    if (!h.hints.length) return toast('No hay pistas para esta etapa.');
    const last = h.i >= h.hints.length;
    const k = Math.min(h.i, h.hints.length - 1);
    if (!last) { S.hints++; save(); h.i++; }
    $('#btn-hint').classList.remove('glow');
    const pre = last ? 'Ya te di todas mis pistas. Recuerda: ' : `Pista ${k + 1} de ${h.hints.length}: `;
    await playDialogue([[Math.random() < 0.3 ? 'yaku' : h.guide, pre + h.hints[k]]]);
  }

  /* ======================================================= DECISIÓN FINAL */
  async function openFinal() {
    await go('final', 'final');
    setObjective('Elige la alternativa más viable y justifícala con evidencias.');
    $('#final-stage').innerHTML = '';
    $('#final-stage').classList.remove('in');
    finalDots(0);
    await playDialogue(D.final.intro);
    if (screen === 'final') finalStep1();
  }

  function finalDots(s) {
    $('#final-dots').innerHTML = ['Elegir', 'Justificar', 'Presentar'].map((t, k) =>
      `<li class="${k < s ? 'done' : k === s ? 'now' : ''}" title="${t}"><span class="sr-only">Paso ${k + 1}: ${t}</span></li>`).join('');
  }

  function finalPanel(html) {
    const p = $('#final-stage');
    p.classList.remove('in');
    p.innerHTML = html + '<p class="feedback" role="status" aria-live="polite"></p>';
    requestAnimationFrame(() => p.classList.add('in'));
    p.scrollTop = 0;
    return p;
  }

  function finalStep1() {
    finalDots(0);
    hintCtx = { guide: 'sisa', hints: ['Revisa la quinta evidencia: la matriz de viabilidad tiene los puntajes de cada alternativa.', 'La alternativa con 10 puntos responde a la necesidad inmediata y favorece la equidad y sostenibilidad.'], i: 0 };
    updateHud();
    const p = finalPanel(`
      <header class="stage-head"><p class="eyebrow">Paso 1 de 3</p><h3 class="h3">Elige la alternativa</h3>
      <p class="stage-instr">¿Qué alternativa es la más viable para mantener las acequias de Lloa?</p></header>
      <div class="alt-cards">${D.final.alternatives.map((a) => `
        <button type="button" class="alt-card" data-id="${a.id}">
          <span class="alt-letter">${a.id}</span>
          <strong>${esc(a.name)}</strong>
          <span>${esc(a.text)}</span>
        </button>`).join('')}</div>`);
    $$('.alt-card', p).forEach((b) => b.addEventListener('click', async () => {
      const a = D.final.alternatives.find((x) => x.id === b.dataset.id);
      Snd.click();
      if (a.correct) { b.classList.add('right'); Snd.good(); sparkle(b); await sleep(700); finalStep2(a); return; }
      b.classList.add('wrong'); wrong(p, `La comunidad tiene dudas sobre «${a.name}».`, b);
      await playDialogue(a.feedback);
      b.classList.remove('wrong');
    }));
  }

  function finalStep2(alt) {
    finalDots(1);
    hintCtx = { guide: 'inti', hints: ['Elige solo los argumentos que apoyan las mingas periódicas.', 'Cuidado con los datos que apoyan a otra alternativa o que contradicen lo que aprendiste.'], i: 0 };
    updateHud();
    const ev = D.missions.map((m, k) => ({ id: 'e' + k, title: `Evidencia ${k + 1} · ${m.subject}`, t: m.evidence.text, ok: true }));
    const ds = D.final.distractors.map((d, k) => ({ id: 'd' + k, title: 'Dato', t: d.t, ok: false, why: d.why }));
    const all = shuffle(ev.concat(ds), 23);
    const p = finalPanel(`
      <header class="stage-head"><p class="eyebrow">Paso 2 de 3</p><h3 class="h3">Arma tu justificación</h3>
      <p class="stage-instr">Elegiste <strong>${esc(alt.name)}</strong> (${esc(D.final.decision.toLowerCase())}). Selecciona al menos dos evidencias que demuestren por qué es la mejor opción. Evita los datos que no la apoyan.</p></header>
      <div class="arg-grid">${all.map((a) => `
        <button type="button" class="arg" data-id="${a.id}" aria-pressed="false">
          <span class="arg-title">${esc(a.title)}</span><span>${esc(a.t)}</span>
        </button>`).join('')}</div>
      <div class="row-end"><span class="arg-count" aria-live="polite">0 seleccionadas</span><button type="button" class="btn btn-primary js-check">Comprobar justificación</button></div>`);
    const count = () => { const n = $$('.arg.picked', p).length; $('.arg-count', p).textContent = n + (n === 1 ? ' seleccionada' : ' seleccionadas'); };
    $$('.arg', p).forEach((b) => b.addEventListener('click', () => {
      b.classList.toggle('picked'); b.classList.remove('wrong');
      b.setAttribute('aria-pressed', b.classList.contains('picked')); Snd.click(); count();
    }));
    $('.js-check', p).addEventListener('click', async () => {
      const picked = $$('.arg.picked', p).map((b) => all.find((a) => a.id === b.dataset.id));
      const bad = picked.filter((a) => !a.ok);
      const good = picked.filter((a) => a.ok);
      if (bad.length) {
        bad.forEach((a) => $(`.arg[data-id="${a.id}"]`, p).classList.add('wrong'));
        wrong(p, 'Uno de los argumentos no apoya tu decisión.', $('.arg-grid', p));
        await playDialogue(bad.map((a) => ['sisa', `«${a.t}» ${a.why}`]));
        return;
      }
      if (good.length < 2) return wrong(p, 'Necesitas al menos dos evidencias para justificar la decisión.', $('.arg-grid', p));
      Snd.good(); sparkle($('.arg-grid', p));
      $$('.arg.picked', p).forEach((b) => b.classList.add('right'));
      await sleep(800);
      finalStep3(alt, good);
    });
  }

  function finalStep3(alt, good) {
    finalDots(2);
    hintCtx = null; updateHud();
    const p = finalPanel(`
      <header class="stage-head"><p class="eyebrow">Paso 3 de 3</p><h3 class="h3">Presenta la decisión a la comunidad</h3>
      <p class="stage-instr">Esta es tu justificación. Puedes añadir con tus palabras por qué el servicio comunitario de mantenimiento es la mejor solución (opcional).</p></header>
      <div class="decision-box">
        <p class="eyebrow">Decisión</p>
        <p class="decision-name">${esc(D.final.decision)}: ${esc(alt.name)}</p>
        <ul class="decision-args">${good.map((g) => `<li><strong>${esc(g.title)}:</strong> ${esc(g.t)}</li>`).join('')}</ul>
      </div>
      <label class="field"><span>Justificación del equipo <small>(opcional)</small></span>
        <textarea id="in-just" rows="4" maxlength="600" placeholder="Elegimos las mingas periódicas porque…"></textarea></label>
      <div class="row-end"><button type="button" class="btn btn-primary btn-big js-present">Presentar decisión</button></div>`);
    $('.js-present', p).addEventListener('click', async () => {
      Snd.unlockSfx();
      S.decision = { alt: alt.id, name: alt.name, args: good.map((g) => g.title), text: $('#in-just', p).value.trim().slice(0, 600) };
      save(); updateHud();
      await playDialogue(D.final.after);
      setScene('victory');
      await playDialogue(D.ending);
      S.finished = S.finished || Date.now(); save();
      showVictory();
    });
  }

  /* ======================================================= VICTORIA */
  async function showVictory() {
    await go('victory', 'victory');
    setObjective('¡Misión cumplida! El agua vuelve a los campos de quinua.');
    Snd.fanfare();
    const players = S.players.split(/\n|,/).map((x) => x.trim()).filter(Boolean);
    $('#vic-team').innerHTML = `Reconocimiento al equipo <strong>${esc(S.team || 'Visitante')}</strong>${players.length ? `<span class="vic-players">${players.map(esc).join(' · ')}</span>` : ''}`;
    $('#vic-list').innerHTML = D.missions.map((m) => `<li><span class="vic-check">✓</span><span><strong>${esc(m.subject)}:</strong> ${esc(m.title)}</span></li>`).join('');
    const d = S.decision || {};
    $('#vic-decision').innerHTML = `<p class="decision-name">${esc(D.final.decision)}: ${esc(d.name || '')}</p>
      ${d.args ? `<p class="muted">Justificada con: ${d.args.map(esc).join(', ')}.</p>` : ''}
      ${d.text ? `<blockquote>${esc(d.text)}</blockquote>` : ''}`;
    const mins = S.started && S.finished ? Math.max(1, Math.round((S.finished - S.started) / 60000)) : null;
    $('#vic-stats').innerHTML = `<div><dt>Pistas usadas</dt><dd>${S.hints}</dd></div><div><dt>Intentos fallidos</dt><dd>${S.errors}</dd></div>${mins ? `<div><dt>Tiempo</dt><dd>${mins} min</dd></div>` : ''}`;
    confetti();
  }

  function confetti() {
    const cv = $('#confetti');
    if (reduced || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize();
    const cols = ['#d9a93a', '#c9822f', '#a8423a', '#9bb36b', '#6fa9c4', '#f4ecd8'];
    const P = Array.from({ length: 140 }, () => ({
      x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.8,
      vx: (Math.random() - 0.5) * 1.2, vy: 1.2 + Math.random() * 2.2,
      r: 3 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.2,
      c: cols[Math.floor(Math.random() * cols.length)], drop: Math.random() < 0.25
    }));
    const t0 = performance.now();
    (function frame(t) {
      if (screen !== 'victory') { ctx.clearRect(0, 0, cv.width, cv.height); return; }
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const life = (t - t0) / 1000;
      P.forEach((p) => {
        p.x += p.vx + Math.sin(life * 2 + p.a) * 0.4; p.y += p.vy; p.a += p.va;
        if (p.y > innerHeight + 20 && life < 6) { p.y = -20; p.x = Math.random() * innerWidth; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.globalAlpha = Math.max(0, Math.min(1, 9 - life));
        ctx.fillStyle = p.c;
        if (p.drop) { ctx.beginPath(); ctx.moveTo(0, -p.r * 1.4); ctx.quadraticCurveTo(p.r, 0, 0, p.r); ctx.quadraticCurveTo(-p.r, 0, 0, -p.r * 1.4); ctx.fill(); }
        else { ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      });
      if (life < 9.5) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }

  /* ======================================================= PAUSA Y REINICIO */
  function openPause() {
    if (!$('#modal').hidden) return;
    $('#pause').hidden = false;
    document.body.classList.add('paused');
    $('#pz-resume').focus();
  }
  function closePause() { $('#pause').hidden = true; document.body.classList.remove('paused'); }

  async function resetGame() {
    closePause();
    const ok = await confirmModal('¿Reiniciar la partida?', '<p>Se borrará todo el progreso guardado: evidencias, decisión y estadísticas. Esta acción no se puede deshacer.</p>', 'Sí, reiniciar', 'Cancelar');
    if (!ok) return;
    S = fresh(S.sound); save();
    lastWater = 0.02; curMission = -1;
    if (dialogOpen) $('#dlg-skip').click();
    renderStart();
    go('start', 'start');
  }

  /* ======================================================= EVENTOS */
  function bind() {
    // Primer gesto: activa el audio (los navegadores lo exigen)
    document.addEventListener('pointerdown', () => Snd.unlock(), { once: true });
    document.addEventListener('keydown', () => Snd.unlock(), { once: true });

    $('#btn-start').addEventListener('click', () => { Snd.click(); startNew(); });
    $('#btn-continue').addEventListener('click', () => { Snd.click(); continueGame(); });
    $('#btn-new').addEventListener('click', async () => {
      Snd.click();
      if (await confirmModal('¿Empezar una nueva partida?', '<p>Se perderá el progreso guardado de este navegador.</p>', 'Nueva partida', 'Cancelar')) startNew();
    });

    $('#form-register').addEventListener('submit', (e) => {
      e.preventDefault();
      const team = $('#in-team').value.trim();
      if (!team) { $('#reg-error').textContent = 'Escribe el nombre de tu equipo para continuar.'; shake($('#in-team')); $('#in-team').focus(); Snd.bad(); return; }
      S.team = team.slice(0, 40);
      S.players = $('#in-players').value.trim().slice(0, 400);
      S.started = Date.now(); save();
      Snd.click();
      showIntro();
    });

    $('#btn-intro-next').addEventListener('click', async () => { Snd.click(); await go('characters', 'start'); renderCharacters(); });
    $('#btn-chars-next').addEventListener('click', () => { Snd.click(); playStory(); });
    $('#btn-reward-next').addEventListener('click', () => { Snd.click(); openMap(); });
    $('#btn-vic-map').addEventListener('click', () => { Snd.click(); openMap(); });
    $('#btn-replay').addEventListener('click', () => { Snd.click(); resetGame(); });

    $('#btn-hint').addEventListener('click', () => { Snd.click(); giveHint(); });
    $('#btn-map').addEventListener('click', () => { Snd.click(); if (dialogOpen) $('#dlg-skip').click(); if (screen === 'mission' || screen === 'final') toast('Tu avance se guardó al inicio de la etapa actual.'); openMap(); });
    $('#btn-pause').addEventListener('click', () => { Snd.click(); openPause(); });
    $$('.js-sound').forEach((b) => b.addEventListener('click', () => { setSound(!S.sound); Snd.click(); }));
    $('#pz-sound').addEventListener('click', () => { setSound(!S.sound); Snd.click(); });
    $('#pz-resume').addEventListener('click', () => { Snd.click(); closePause(); });
    $('#pz-map').addEventListener('click', () => { closePause(); if (dialogOpen) $('#dlg-skip').click(); openMap(); });
    $('#pz-reset').addEventListener('click', resetGame);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('#modal').hidden) { $('#pause').hidden ? (HUD_SCREENS.includes(screen) && openPause()) : closePause(); }
    });
  }

  /* ======================================================= ARRANQUE */
  function init() {
    bind();
    setSound(S.sound);
    renderStart();
    setScene('start');
    $('#screen-start').hidden = false;
    document.body.dataset.screen = 'start';
    updateHud();
  }
  init();
})();
