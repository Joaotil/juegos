/* =====================================================================
   INTERFAZ — diálogos animados, HUD, tarjetas, avisos y recompensas
   ===================================================================== */
(function () {
  const $ = (sel, el = document) => el.querySelector(sel);
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------- Íconos ---------- */
  function keyIcon(color = '#d8a93a', size = 28) {
    return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="20" cy="32" r="13" fill="none" stroke="${color}" stroke-width="7"/>
      <path d="M32 32 H58 M48 32 v10 M56 32 v7" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="20" cy="32" r="4" fill="${color}" opacity=".5"/></svg>`;
  }
  function sealIcon(color = '#a4553a', size = 28) {
    return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="32" cy="30" r="20" fill="${color}"/><circle cx="32" cy="30" r="14" fill="none" stroke="#fbf6ea" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M32 20 C 26 28, 26 34, 32 38 C 38 34, 38 28, 32 20 Z" fill="#bfe3f0"/>
      <path d="M22 46 l-4 14 l8 -4 l6 6 l2 -14 M42 46 l4 14 l-8 -4 l-6 6 l-2 -14" fill="${color}"/></svg>`;
  }
  function rewardIcon(r, size) { return r.id === 'acuerdo' ? sealIcon(r.color, size) : keyIcon(r.color, size); }

  /* ---------- Actores: personajes de cuerpo entero en escena ---------- */
  const Actors = (() => {
    let current = null;
    const box = () => $('#actors');
    const find = who => box().querySelector(`.actor[data-who="${who}"]:not(.is-out)`);
    function enter(who, side, extra = '') {
      const d = document.createElement('div');
      d.className = `actor ${extra}`; d.dataset.who = who; d.dataset.side = side;
      d.innerHTML = Characters.figure(who);
      box().appendChild(d);
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-in')));
      return d;
    }
    function leave(d) { d.classList.remove('is-in', 'is-talking'); d.classList.add('is-out'); setTimeout(() => d.remove(), 450); }
    return {
      /* El que habla pasa al frente; el anterior se queda escuchando */
      speak(who) {
        if (current === who && find(who)) return find(who);
        const cur = current && find(current);
        box().querySelectorAll('.actor:not(.is-out)').forEach(d => { if (d !== cur && d.dataset.who !== who) leave(d); });
        if (who === 'all' && cur) leave(cur);
        let d = find(who);
        if (!d) d = enter(who, who === 'all' ? 'center' : cur && cur.dataset.side === 'left' ? 'right' : 'left');
        box().querySelectorAll('.actor:not(.is-out)').forEach(a => a.classList.toggle('is-listening', a !== d));
        current = who;
        return d;
      },
      /* Personaje que acompaña un reto (pantallas anchas) */
      host(who) {
        this.clear();
        if (innerWidth < 1180) return null;
        current = who;
        return enter(who, 'left', 'is-host');
      },
      talk(on) { $('.dlg-portrait')?.classList.toggle('is-talking', on); const d = current && find(current); if (d) d.classList.toggle('is-talking', on); },
      react(kind) { const d = current && find(current); if (!d) return; d.classList.remove('react-good', 'react-bad'); void d.offsetWidth; d.classList.add(`react-${kind}`); },
      clear() { box().querySelectorAll('.actor:not(.is-out)').forEach(leave); current = null; }
    };
  })();

  /* Hace hablar a un personaje: voz + boca animada */
  function speakAs(who, text, lang, audio) {
    Actors.talk(true);
    return Voice.say(text, who, { lang, audio, onStart: () => Actors.talk(true), onEnd: () => Actors.talk(false) });
  }

  /* ---------- Diálogos ---------- */
  const Dialogue = {
    play(lines) {
      return new Promise(resolve => {
        const box = $('#dialogue');
        const chars = window.GAME_DATA.characters;
        let i = 0, typing = null, full = '', voiceOn = false;
        box.hidden = false;
        requestAnimationFrame(() => box.classList.add('is-open'));

        const showLine = () => {
          const line = lines[i];
          const who = line.who;
          const info = who === 'all' ? { name: 'Todos', role: 'Guardianes del Agua' } : chars[who];
          box.dataset.who = who;
          $('.dlg-portrait', box).innerHTML = Characters.portrait(who);
          $('.dlg-portrait', box).classList.remove('pop'); void box.offsetWidth; $('.dlg-portrait', box).classList.add('pop');
          $('.dlg-name', box).textContent = info.name;
          $('.dlg-role', box).textContent = info.role;
          $('.dlg-lang', box).hidden = line.lang !== 'en';
          $('.dlg-count', box).textContent = `${i + 1} / ${lines.length}`;
          const textEl = $('.dlg-text', box);
          full = line.text;
          textEl.textContent = '';
          clearInterval(typing);
          Actors.speak(who);
          // la boca se mueve mientras suena la voz o se escribe el texto
          voiceOn = true;
          Voice.say(full, who, { lang: line.lang, audio: line.audio, onStart: () => Actors.talk(true), onEnd: () => { voiceOn = false; if (!typing) Actors.talk(false); } });
          Actors.talk(true);
          if (reduceMotion() && !voiceOn) setTimeout(() => Actors.talk(false), 900);
          if (reduceMotion()) { textEl.textContent = full; typing = null; return; }
          let n = 0;
          box.classList.add('is-typing');
          typing = setInterval(() => {
            n += 2;
            textEl.textContent = full.slice(0, n);
            if (n % 6 === 0) Sound.play('type');
            if (n >= full.length) { clearInterval(typing); typing = null; box.classList.remove('is-typing'); if (!voiceOn) Actors.talk(false); }
          }, 24);
        };

        const next = () => {
          if (Game.isPaused()) return;
          if (typing) { clearInterval(typing); typing = null; $('.dlg-text', box).textContent = full; box.classList.remove('is-typing'); if (!voiceOn) Actors.talk(false); return; }
          Sound.play('click');
          Voice.stop();
          i++;
          if (i >= lines.length) { cleanup(); return; }
          showLine();
        };
        const onKey = e => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('input, textarea, button:not(.dlg-next)')) { e.preventDefault(); next(); }
        };
        const cleanup = () => {
          box.removeEventListener('click', next);
          document.removeEventListener('keydown', onKey);
          box.classList.remove('is-open');
          Voice.stop(); Actors.clear();
          setTimeout(() => { if (!box.classList.contains('is-open')) box.hidden = true; }, 220);
          resolve();
        };
        box.addEventListener('click', next);
        document.addEventListener('keydown', onKey);
        showLine();
        $('.dlg-next', box).focus({ preventScroll: true });
      });
    }
  };

  /* ---------- Escenario central (tarjetas) ---------- */
  function stage() { return $('#stage'); }

  async function clearStage() {
    const old = [...stage().children];
    old.forEach(o => o.classList.add('is-leaving'));
    if (old.length) await wait(reduceMotion() ? 0 : 200);
    old.forEach(o => o.remove());
  }

  async function mount(html, cls = 'card') {
    await clearStage();
    const el = document.createElement('section');
    el.className = cls;
    el.innerHTML = html;
    stage().appendChild(el);
    return el;
  }

  /* ---------- Avisos ---------- */
  function toast(text, kind = 'info') {
    const t = document.createElement('div');
    t.className = `toast toast--${kind}`;
    t.setAttribute('role', 'status');
    t.textContent = text;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 300); }, 2600);
  }

  /* ---------- HUD ---------- */
  function updateHUD() {
    const s = Game.state, data = window.GAME_DATA;
    $('#hud-score').textContent = s.score;
    const slots = data.missions.map(m => {
      const got = s.keys.includes(m.reward.id);
      return `<li class="slot ${got ? 'is-got' : ''}" title="${escapeHTML(m.reward.name)}${got ? '' : ' (pendiente)'}">${rewardIcon(m.reward, 22)}</li>`;
    }).join('');
    $('#hud-keys').innerHTML = slots;
    const m = data.missions[s.mission];
    const label = s.phase === 'mission' && m ? `Misión ${m.number} · ${m.subject}`
      : s.phase === 'finale' ? 'El cofre del agua' : s.phase === 'map' ? 'Mapa de Lloa' : data.subtitle;
    $('#hud-mission').textContent = label;
    const done = s.keys.length;
    $('#hud-progress').style.transform = `scaleX(${done / data.missions.length})`;
    $('#hud-progress-label').textContent = `${done}/${data.missions.length} misiones`;
  }
  function updateTime(ms) { const el = $('#hud-time'); if (el) el.textContent = Game.formatTime(ms); }

  /* ---------- Recompensa: aparece la llave y vuela al HUD ---------- */
  async function reward(r, points) {
    Sound.play('key');
    const ov = document.createElement('div');
    ov.className = 'reward';
    ov.innerHTML = `<div class="reward-card" role="dialog" aria-label="${escapeHTML(r.name)}">
        <div class="reward-rays" aria-hidden="true"></div>
        <div class="reward-icon">${rewardIcon(r, 120)}</div>
        <p class="eyebrow">¡Misión superada!</p>
        <h2>${escapeHTML(r.name)}</h2>
        <p class="reward-en" lang="en">${escapeHTML(r.en)}</p>
        <p class="reward-pts">+${points} puntos en esta misión</p>
        <button class="btn btn--primary">Guardar en el morral</button></div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('is-in'));
    burst(innerWidth / 2, innerHeight / 2, 40);
    const btn = $('button', ov);
    btn.focus();
    await new Promise(res => btn.addEventListener('click', res, { once: true }));
    Sound.play('click');
    // vuelo hasta el morral
    const icon = $('.reward-icon', ov);
    const from = icon.getBoundingClientRect();
    const slot = $('#hud-keys').getBoundingClientRect();
    if (!reduceMotion()) {
      icon.animate([
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${slot.left + slot.width / 2 - (from.left + from.width / 2)}px, ${slot.top + slot.height / 2 - (from.top + from.height / 2)}px) scale(.2)`, opacity: 0.4 }
      ], { duration: 650, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'forwards' });
      $('.reward-card', ov).classList.add('is-flying');
      await wait(600);
    }
    ov.classList.remove('is-in');
    await wait(200);
    ov.remove();
  }

  /* ---------- Partículas de celebración ---------- */
  function burst(x, y, n = 24) {
    if (reduceMotion()) return;
    const colors = ['#d8a93a', '#5f8f3e', '#4f9cc0', '#e0722f', '#fbf6ea'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span');
      p.className = 'confetti';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = colors[i % colors.length];
      document.body.appendChild(p);
      const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260;
      p.animate([
        { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 160}px)) rotate(${Math.random() * 720}deg)`, opacity: 0 }
      ], { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }).onfinish = () => p.remove();
    }
  }

  /* ---------- Tarjeta de título de misión ---------- */
  async function titleCard(m) {
    const el = document.createElement('div');
    el.className = 'title-card';
    el.innerHTML = `<p class="eyebrow">Misión ${m.number} de ${window.GAME_DATA.missions.length} · ${escapeHTML(m.subject)}</p>
      <h1>${escapeHTML(m.title)}</h1><p class="place">${escapeHTML(m.place)}</p>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    await wait(reduceMotion() ? 1200 : 2200);
    el.classList.remove('is-in'); el.classList.add('is-out');
    await wait(400);
    el.remove();
  }

  window.UI = { Actors, speakAs, $, escapeHTML, keyIcon, sealIcon, rewardIcon, Dialogue, mount, clearStage, toast, updateHUD, updateTime, reward, burst, titleCard, wait, reduceMotion };
})();
