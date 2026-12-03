/* =====================================================================
   ESTADO DEL JUEGO — progreso, puntuación, tiempo y guardado
   El progreso se guarda en LocalStorage para continuar tras recargar.
   ===================================================================== */
(function () {
  const STORAGE_KEY = 'lloa-escape-room-v1';

  /* Reglas de puntuación (editables) */
  const SCORING = {
    perChallenge: 100,   // puntos máximos por reto
    perMistake: 20,      // se restan por cada intento fallido
    perHint: 15,         // se restan por cada pista usada
    minimum: 40          // nadie baja de esto si resuelve el reto
  };

  function fresh() {
    return {
      v: 1,
      team: 'Guardianes',
      phase: 'intro',          // intro → map → mission → finale → done
      mission: 0,              // índice de la misión actual
      step: 0,                 // índice del paso dentro de la misión
      keys: [],                // recompensas obtenidas
      score: 0,
      maxScore: 0,
      hints: 0,
      mistakes: 0,
      elapsed: 0,              // milisegundos jugados (sin pausas)
      finale: { stage: 'before', caseIdx: 0, equity: 0 },
      acta: { criteria: [], text: '' },
      muted: false
    };
  }

  let state = fresh();
  let paused = false, lastTick = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) state = Object.assign(fresh(), s); }
    } catch (e) { /* datos dañados: empezar de cero */ }
    return state;
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* almacenamiento lleno o bloqueado */ }
  }

  function hasSave() {
    try { return !!localStorage.getItem(STORAGE_KEY); } catch (e) { return false; }
  }

  function reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = fresh();
  }

  /* Puntos de un reto según errores y pistas */
  function award(mistakes, hints) {
    const pts = Math.max(SCORING.minimum, SCORING.perChallenge - mistakes * SCORING.perMistake - hints * SCORING.perHint);
    state.score += pts;
    state.maxScore += SCORING.perChallenge;
    state.mistakes += mistakes;
    state.hints += hints;
    save();
    return pts;
  }

  /* Cronómetro que se detiene en pausa o con la pestaña oculta */
  function tick() {
    const now = performance.now();
    if (lastTick !== null && !paused && !document.hidden && state.phase !== 'done') state.elapsed += now - lastTick;
    lastTick = now;
  }
  setInterval(() => { tick(); if (window.UI) UI.updateTime(state.elapsed); }, 1000);
  setInterval(save, 5000);

  function setPaused(p) { tick(); paused = p; }

  function formatTime(ms) {
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600);
    const mmss = `${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    return h ? `${h}:${mmss}` : mmss;
  }

  window.Game = {
    get state() { return state; },
    load, save, reset, hasSave, award, setPaused, isPaused: () => paused, formatTime, SCORING
  };
})();
