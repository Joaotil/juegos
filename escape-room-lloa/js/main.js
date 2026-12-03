/* =====================================================================
   FLUJO PRINCIPAL — bienvenida → introducción → mapa → misiones →
   cofre del agua → asamblea final → victoria → resultados
   ===================================================================== */
(function () {
  const DATA = window.GAME_DATA;
  const { $, escapeHTML: esc, Dialogue, wait } = UI;
  const S = () => Game.state;

  /* ---------- Pantalla de bienvenida ---------- */
  async function welcome() {
    Scene.show('valle');
    document.body.dataset.screen = 'welcome';
    const saved = Game.hasSave() && (S().phase !== 'intro' || S().keys.length);
    const el = await UI.mount(`
      <p class="eyebrow">${esc(DATA.project)}</p>
      <h1 class="logo"><span class="logo-drop" aria-hidden="true"></span>${esc(DATA.title)}<em>${esc(DATA.subtitle)}</em></h1>
      <p class="lead">Lloa, Pichincha. El agua ya no alcanza para todas las parcelas de mashua y los turnos de riego generan conflictos. Supera cinco misiones, reúne las llaves y ayuda a la comunidad a decidir un reparto justo del agua.</p>
      <div class="cast">${['killa', 'lucia', 'oscar', 'nicolas'].map(w => `<figure>${Characters.portrait(w)}<figcaption>${esc(DATA.characters[w].name)}</figcaption></figure>`).join('')}</div>
      <label class="team"><span>Nombre del equipo</span><input type="text" maxlength="40" value="${esc(saved ? S().team : '')}" placeholder="Guardianes del Agua"></label>
      <div class="welcome-actions">
        ${saved ? `<button class="btn btn--primary" data-act="continue">Continuar aventura</button><button class="btn btn--ghost" data-act="new">Nueva partida</button>`
               : `<button class="btn btn--primary btn--big" data-act="new">Comenzar la misión</button>`}
      </div>
      <p class="fine">Para 3.º de Bachillerato · Historia · Biología · Física · Matemáticas · Emprendimiento · Inglés</p>`, 'card card--welcome');
    el.querySelector('[data-act]').focus({ preventScroll: true });
    const act = await new Promise(res => el.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => res(b.dataset.act))));
    const team = el.querySelector('.team input').value.trim();
    Sound.unlock();
    Sound.play('click');
    if (act === 'new') {
      const muted = Sound.isMuted();
      Game.reset();
      S().muted = muted;
    }
    if (team) S().team = team;
    Game.save();
    document.body.dataset.screen = 'game';
    $('#hud').hidden = false;
    UI.updateHUD();
    route();
  }

  /* ---------- Enrutador según el progreso guardado ---------- */
  async function route() {
    const s = S();
    UI.updateHUD();
    if (s.phase === 'intro') return intro();
    if (s.phase === 'map') return map();
    if (s.phase === 'mission') return mission(DATA.missions[s.mission]);
    if (s.phase === 'finale') return finale();
    if (s.phase === 'done') return results();
  }

  /* ---------- Introducción narrativa ---------- */
  async function intro() {
    Scene.show('valle');
    await UI.clearStage();
    await Dialogue.play(DATA.intro);
    const r = await Challenges.run(DATA.introOrder, { eyebrow: 'Orden de Killa · Inglés' });
    award(r);
    await UI.clearStage();
    await Dialogue.play(DATA.introOrder.success);
    S().phase = 'map'; Game.save();
    route();
  }

  function award(r) {
    const pts = Game.award(r.mistakes, r.hints);
    UI.updateHUD();
    const el = document.createElement('span');
    el.className = 'score-pop'; el.textContent = `+${pts}`;
    $('#hud-score').parentElement.appendChild(el);
    setTimeout(() => el.remove(), 1200);
    return pts;
  }

  /* ---------- Mapa del valle: muestra el avance ---------- */
  async function map() {
    Scene.show('valle');
    const s = S();
    const stops = [...DATA.missions.map((m, i) => ({ label: m.subject, title: m.title, i, reward: m.reward })), { label: 'Cofre', title: 'El cofre del agua', i: DATA.missions.length }];
    const pos = stops.map((_, i) => ({ x: 60 + i * (880 / (stops.length - 1)), y: i % 2 ? 150 : 70 }));
    const pathD = pos.map((p, i) => (i ? `S ${p.x - 70} ${p.y} ${p.x} ${p.y}` : `M ${p.x} ${p.y}`)).join(' ');
    const progress = Math.min(s.mission, stops.length - 1);
    const el = await UI.mount(`
      <p class="eyebrow">Mapa de Lloa</p>
      <h2 class="card-title">${s.mission === 0 ? 'El camino de los guardianes' : s.mission >= DATA.missions.length ? '¡Todas las llaves reunidas!' : 'Sigue el camino del agua'}</h2>
      <div class="map">
        <svg viewBox="0 0 1000 220" aria-hidden="true">
          <path d="${pathD}" stroke="#c9a77a" stroke-width="18" fill="none" stroke-linecap="round"/>
          <path d="${pathD}" stroke="#4f9cc0" stroke-width="8" fill="none" stroke-linecap="round" class="map-water" pathLength="100" style="--p:${(progress / (stops.length - 1)) * 100}"/>
        </svg>
        ${stops.map((st, i) => {
          const done = i < s.mission, current = i === progress;
          return `<button class="stop ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}" style="left:${pos[i].x / 10}%;top:${pos[i].y / 2.2}%" ${current ? '' : 'disabled'} data-i="${i}">
            <span class="stop-dot">${done ? UI.rewardIcon(st.reward, 26) : i === stops.length - 1 ? '🧰' : i + 1}</span>
            <span class="stop-label">${esc(st.label)}</span></button>`;
        }).join('')}
      </div>
      <p class="map-next">${progress < DATA.missions.length ? `Próxima: <b>Misión ${progress + 1} · ${esc(DATA.missions[progress].title)}</b>` : 'Próximo: <b>abrir el cofre del agua</b>'}</p>
      <button class="btn btn--primary btn--big go">${progress < DATA.missions.length ? 'Ir a la misión' : 'Ir al cofre'}</button>`, 'card card--map');
    el.querySelector('.go').focus({ preventScroll: true });
    await new Promise(res => { el.querySelector('.go').addEventListener('click', res); el.querySelector('.stop.is-current')?.addEventListener('click', res); });
    Sound.play('click');
    if (progress < DATA.missions.length) { s.phase = 'mission'; s.step = 0; } else { s.phase = 'finale'; s.finale = { stage: 'before', caseIdx: 0, equity: 0 }; }
    Game.save();
    route();
  }

  /* ---------- Una misión completa ---------- */
  async function mission(m) {
    const s = S();
    await UI.clearStage();
    Scene.show(m.scene);
    UI.updateHUD();
    if (s.step === 0) await UI.titleCard(m);
    const graded = m.steps.filter(st => st.type !== 'dialogue');
    if (s.step === 0) s.missionPts = 0;
    for (let i = s.step; i < m.steps.length; i++) {
      s.step = i; Game.save();
      const step = m.steps[i];
      if (step.type === 'dialogue') { await UI.clearStage(); await Dialogue.play(step.lines); continue; }
      const gi = graded.indexOf(step);
      const dots = graded.map((_, k) => `<li class="${k < gi ? 'is-done' : k === gi ? 'is-now' : ''}"></li>`).join('');
      const r = await Challenges.run(step, { eyebrow: `Misión ${m.number} · ${m.subject}${step.key ? ' · Pregunta clave' : ''}`, dots });
      s.missionPts = (s.missionPts || 0) + award(r);
      if (step.success) { await UI.clearStage(); await Dialogue.play(step.success); }
    }
    await UI.clearStage();
    s.keys.push(m.reward.id);
    s.mission += 1; s.step = 0; s.phase = 'map';
    Game.save();
    await UI.reward(m.reward, s.missionPts || 0);
    UI.updateHUD();
    route();
  }

  /* ---------- Final: cofre, asamblea y acta ---------- */
  async function finale() {
    const s = S(), F = DATA.finale;
    Scene.show(F.scene);
    UI.updateHUD();
    await UI.clearStage();
    if (s.finale.stage === 'before') {
      await Dialogue.play(F.before);
      // Las llaves entran en el cofre
      await insertKeys();
      s.finale.stage = 'riddle'; Game.save();
    }
    if (s.finale.stage === 'riddle') {
      const r = await Challenges.run(F.riddle, { eyebrow: 'Orden de Killa · Inglés' });
      award(r);
      await UI.clearStage();
      openChest();
      Sound.play('chest');
      await wait(1400);
      await Dialogue.play(F.assemblyIntro);
      s.finale.stage = 'assembly'; Game.save();
    }
    if (s.finale.stage === 'assembly') {
      document.body.classList.add('has-meter');
      updateMeter();
      for (let i = s.finale.caseIdx; i < F.cases.length; i++) {
        const c = F.cases[i];
        const dots = F.cases.map((_, k) => `<li class="${k < i ? 'is-done' : k === i ? 'is-now' : ''}"></li>`).join('');
        const r = await Challenges.run({ ...c, type: 'case', speaker: c.who, prompt: null, title: `Caso ${i + 1}: ${c.title}`, hints: ['Pregúntate: ¿esta decisión deja a alguna familia sin agua o sin ser escuchada?', 'Busca la opción que considere la necesidad real de todos y la convivencia.'] },
          { eyebrow: `Asamblea de la junta de riego · Decisión final`, dots });
        award(r);
        s.finale.caseIdx = i + 1;
        s.finale.equity = Math.round(((i + 1) / F.cases.length) * 100);
        Game.save(); updateMeter();
      }
      s.finale.stage = 'acta'; Game.save();
    }
    if (s.finale.stage === 'acta') {
      document.body.classList.add('has-meter'); updateMeter();
      const r = await Challenges.run({ type: 'acta', ...F.acta, title: 'El acta del agua', prompt: 'Último paso: redacten el acuerdo que todos firmarán. Justifiquen por qué estos criterios son equitativos.', speaker: 'oscar', hints: ['Un criterio equitativo considera la necesidad real (superficie, cultivo, agua disponible) y la convivencia (transparencia, diálogo, responsabilidad).'] },
        { eyebrow: 'Asamblea de la junta de riego · Acta final' });
      award(r);
      s.finale.stage = 'closing'; Game.save();
    }
    if (s.finale.stage === 'closing') {
      document.body.classList.remove('has-meter');
      await UI.clearStage();
      openChest();
      document.body.classList.add('is-victory');
      Sound.play('victory');
      UI.burst(innerWidth / 2, innerHeight / 3, 70);
      await Dialogue.play(F.closing);
      s.phase = 'done'; Game.save();
      results();
    }
  }

  async function insertKeys() {
    const chest = Scene.svgRoot()?.querySelector('.chest');
    if (!chest || UI.reduceMotion()) return;
    const target = chest.getBoundingClientRect();
    const slots = [...document.querySelectorAll('#hud-keys .slot')];
    Sound.play('key');
    await Promise.all(slots.map((slot, i) => {
      const r = slot.getBoundingClientRect();
      const ghost = document.createElement('div');
      ghost.className = 'key-ghost'; ghost.innerHTML = slot.innerHTML;
      ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px';
      document.body.appendChild(ghost);
      const a = ghost.animate([
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${target.left + target.width / 2 - r.left}px, ${target.top + target.height / 2 - r.top}px) scale(2)`, opacity: 0 }
      ], { duration: 900, delay: i * 140, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'forwards' });
      return a.finished.then(() => ghost.remove());
    }));
  }

  function openChest() { Scene.svgRoot()?.querySelector('.chest')?.classList.add('is-open'); }

  function updateMeter() {
    const m = $('#equity');
    const v = S().finale.equity || 0;
    m.style.setProperty('--v', v / 100);
    m.querySelector('.equity-val').textContent = `${v}%`;
  }

  /* ---------- Resultados ---------- */
  async function results() {
    const s = S();
    Scene.show('cofre');
    document.body.classList.add('is-victory');
    setTimeout(openChest, 300);
    UI.updateHUD();
    const pct = s.maxScore ? Math.round((s.score / s.maxScore) * 100) : 0;
    const rank = pct >= 90 ? 'Guardianes Mayores del Agua' : pct >= 75 ? 'Guardianes del Agua' : pct >= 55 ? 'Aprendices de la Acequia' : 'Caminantes de Lloa';
    const el = await UI.mount(`
      <p class="eyebrow">Misión cumplida · ${esc(s.team)}</p>
      <h1 class="results-title">¡Cada gota cuenta!</h1>
      <p class="rank">${esc(rank)}</p>
      <div class="stats">
        <div><b>${s.score}</b><span>puntos de ${s.maxScore}</span></div>
        <div><b>${pct}%</b><span>precisión</span></div>
        <div><b>${Game.formatTime(s.elapsed)}</b><span>tiempo</span></div>
        <div><b>${s.hints}</b><span>pistas usadas</span></div>
        <div><b>${s.mistakes}</b><span>intentos fallidos</span></div>
      </div>
      <div class="loot">${DATA.missions.map(m => `<span title="${esc(m.reward.name)}">${UI.rewardIcon(m.reward, 34)}<small>${esc(m.reward.name)}</small></span>`).join('')}</div>
      ${s.acta.criteria.length ? `<div class="acta-final"><h3>Acta del agua firmada</h3><ul>${s.acta.criteria.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
        ${s.acta.text ? `<blockquote>“${esc(s.acta.text)}”</blockquote>` : ''}</div>` : ''}
      <p class="closing">El agua de Lloa ahora llega a todas las parcelas. La cooperación, el conocimiento de los antepasados y la responsabilidad de cada familia hicieron posible un reparto justo.</p>
      <div class="welcome-actions"><button class="btn btn--primary" data-act="again">Volver a jugar</button><button class="btn btn--ghost" data-act="copy">Copiar resultados</button></div>`, 'card card--results');
    el.querySelector('[data-act="again"]').addEventListener('click', () => { Game.reset(); document.body.classList.remove('is-victory'); location.reload(); });
    el.querySelector('[data-act="copy"]').addEventListener('click', async e => {
      const txt = `Guardianes del Agua · ${s.team}\nPuntos: ${s.score}/${s.maxScore} (${pct}%) · Tiempo: ${Game.formatTime(s.elapsed)}\nActa: ${s.acta.criteria.join('; ')}\n${s.acta.text}`;
      try { await navigator.clipboard.writeText(txt); e.target.textContent = '¡Copiado!'; } catch (_) { UI.toast('No se pudo copiar en este navegador.'); }
    });
  }

  /* ---------- Pausa y sonido ---------- */
  function setupControls() {
    const pauseBtn = $('#btn-pause'), soundBtn = $('#btn-sound'), overlay = $('#pause');
    const paint = () => { soundBtn.setAttribute('aria-pressed', String(!Sound.isMuted())); soundBtn.querySelector('.lbl').textContent = Sound.isMuted() ? 'Sonido: no' : 'Sonido: sí'; soundBtn.classList.toggle('is-off', Sound.isMuted()); };
    soundBtn.addEventListener('click', () => { Sound.unlock(); Sound.setMuted(!Sound.isMuted()); if (Sound.isMuted()) Voice.stop(); S().muted = Sound.isMuted(); Game.save(); paint(); });
    Sound.setMuted(!!S().muted); paint();

    const open = () => { Game.setPaused(true); Sound.suspend(true); Voice.pause(true); overlay.hidden = false; requestAnimationFrame(() => overlay.classList.add('is-in')); document.body.classList.add('is-paused'); overlay.querySelector('[data-p="resume"]').focus(); };
    const close = () => { Game.setPaused(false); Sound.suspend(false); Voice.pause(false); overlay.querySelector('.restart-confirm').hidden = true; overlay.classList.remove('is-in'); document.body.classList.remove('is-paused'); setTimeout(() => overlay.hidden = true, 200); };
    pauseBtn.addEventListener('click', open);
    overlay.addEventListener('click', e => {
      const b = e.target.closest('[data-p]'); if (!b) return;
      if (b.dataset.p === 'resume') close();
      if (b.dataset.p === 'restart') overlay.querySelector('.restart-confirm').hidden = false;
      if (b.dataset.p === 'restart-yes') { Game.reset(); location.reload(); }
      if (b.dataset.p === 'home') { Game.save(); location.reload(); }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.dataset.screen === 'game') overlay.hidden ? open() : close();
    });
    $('#pause-stats').textContent = '';
    pauseBtn.addEventListener('click', () => { $('#pause-stats').textContent = `${S().keys.length} de 5 misiones · ${S().score} puntos · ${Game.formatTime(S().elapsed)}`; });
  }

  /* ---------- Arranque ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    Game.load();
    Scene.initParallax();
    setupControls();
    welcome();
  });
})();
