/* =====================================================================
   RETOS — un renderizador por tipo de desafío
   Challenges.run(step, ctx) muestra el reto y devuelve una promesa que
   se resuelve con { mistakes, hints } cuando el jugador lo supera.
   Para crear un tipo nuevo: añade una función a TYPES que devuelva
   { html, mount(el, api), check() }.
   ===================================================================== */
(function () {
  const { $, escapeHTML: esc, wait } = UI;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* Baraja asegurando que no quede en el orden original (si se puede) */
  function shuffleDifferent(arr) {
    if (arr.length < 2) return arr.slice();
    let s;
    do { s = shuffle(arr); } while (s.every((v, i) => v === arr[i]));
    return s;
  }
  /* Interpreta números escritos como 8,575 · 8.575 · 43.200 · 43200.
     Devuelve las lecturas posibles (separador decimal o de miles). */
  function readings(v) {
    const s = String(v).trim().replace(/\s/g, '');
    if (!/^-?[\d.,]+$/.test(s)) return [];
    const asDecimal = parseFloat(s.replace(/\.(?=.*[.,])/g, '').replace(',', '.'));
    const asThousands = parseFloat(s.replace(/[.,]/g, ''));
    return [asDecimal, asThousands].filter(n => !isNaN(n));
  }
  const num = v => readings(v)[0];

  /* Opción de respuesta; si trae audio, se agrega un botón 🔊 para escucharla */
  function optionHTML(o, i, lang, listItem) {
    const btn = `<button class="option" data-i="${i}" ${lang === 'en' ? 'lang="en"' : ''}><span class="option-letter">${'ABCD'[i]}</span><span>${esc(o.text)}</span></button>`;
    if (!o.audio) return listItem ? btn.replace('<button class="option"', '<button class="option" role="listitem"') : btn;
    return `<div class="option-row" ${listItem ? 'role="listitem"' : ''}>${btn}<button class="option-say" data-say="${i}" aria-label="Escuchar la opción ${'ABCD'[i]}">🔊</button></div>`;
  }
  function wireSay(root, list, lang) {
    root.querySelectorAll('.option-say').forEach(b => b.addEventListener('click', () => {
      const o = list[+b.dataset.say];
      Voice.say(o.text, 'nicolas', { lang, audio: o.audio });
    }));
  }

  /* =================== TIPOS =================== */
  const TYPES = {

    /* ---------- Opción múltiple ---------- */
    choice(step) {
      const opts = shuffle(step.options);
      return {
        noCheck: true,
        html: `<div class="options" role="list">${opts.map((o, i) =>
          optionHTML(o, i, step.lang, true)).join('')}</div>`,
        mount(el, api) {
          el.querySelectorAll('.option').forEach(b => b.addEventListener('click', () => {
            const o = opts[+b.dataset.i];
            if (o.correct) { b.classList.add('is-correct'); el.querySelectorAll('.option').forEach(x => x.disabled = true); api.solved(); }
            else { b.classList.add('is-wrong'); b.disabled = true; api.failed(); }
          }));
          wireSay(el, opts, step.lang);
        }
      };
    },

    /* ---------- Relacionar ---------- */
    match(step) {
      const left = step.pairs.map((p, i) => ({ text: p[0], i }));
      const right = shuffle(step.pairs.map((p, i) => ({ text: p[1], i })));
      const links = {}; // leftIndex -> rightIndex
      let sel = null;
      let el;
      const paint = () => {
        el.querySelectorAll('.m-item').forEach(b => { b.classList.remove('is-sel'); b.removeAttribute('data-pair'); });
        Object.entries(links).forEach(([l, r], k) => {
          const color = (Object.keys(links).indexOf(l) % 6) + 1;
          el.querySelector(`.m-left [data-i="${l}"]`).dataset.pair = color;
          el.querySelector(`.m-right [data-i="${r}"]`).dataset.pair = color;
        });
        if (sel) el.querySelector(`.m-${sel.side} [data-i="${sel.i}"]`).classList.add('is-sel');
      };
      return {
        html: `<p class="how">Toca un elemento de la izquierda y luego su pareja de la derecha.</p>
          <div class="match"><div class="m-col m-left">${left.map(o => `<button class="m-item" data-i="${o.i}">${esc(o.text)}</button>`).join('')}</div>
          <div class="m-col m-right">${right.map(o => `<button class="m-item" data-i="${o.i}">${esc(o.text)}</button>`).join('')}</div></div>`,
        mount(root) {
          el = root;
          el.querySelectorAll('.m-item').forEach(b => b.addEventListener('click', () => {
            if (b.classList.contains('is-locked')) return;
            Sound.play('click');
            const side = b.closest('.m-left') ? 'left' : 'right';
            const i = +b.dataset.i;
            // quitar enlace existente
            if (side === 'left' && links[i] !== undefined && !sel) { delete links[i]; paint(); return; }
            if (side === 'right') { const l = Object.keys(links).find(k => links[k] === i); if (l !== undefined && !sel) { delete links[l]; paint(); return; } }
            if (!sel || sel.side === side) { sel = { side, i }; paint(); return; }
            const l = side === 'left' ? i : sel.i, r = side === 'right' ? i : sel.i;
            Object.keys(links).forEach(k => { if (links[k] === r) delete links[k]; });
            links[l] = r; sel = null; paint();
          }));
        },
        check() {
          if (Object.keys(links).length < step.pairs.length) return 'Aún faltan parejas por relacionar.';
          let ok = 0;
          Object.entries(links).forEach(([l, r]) => {
            const L = el.querySelector(`.m-left [data-i="${l}"]`), R = el.querySelector(`.m-right [data-i="${r}"]`);
            if (+l === r) { ok++; L.classList.add('is-locked'); R.classList.add('is-locked'); }
            else { delete links[l]; L.classList.add('flash-wrong'); R.classList.add('flash-wrong'); setTimeout(() => { L.classList.remove('flash-wrong'); R.classList.remove('flash-wrong'); }, 700); }
          });
          paint();
          return ok === step.pairs.length || `${ok} de ${step.pairs.length} parejas correctas. Las correctas quedaron fijas.`;
        }
      };
    },

    /* ---------- Ordenar secuencia ---------- */
    order(step) {
      let items = shuffleDifferent(step.items);
      let el;
      const render = () => {
        const list = el.querySelector('.order');
        // FLIP: guardar posiciones antes de reordenar
        const before = {};
        list.querySelectorAll('li').forEach(li => before[li.dataset.t] = li.getBoundingClientRect().top);
        list.innerHTML = items.map((t, i) => `<li data-t="${esc(t)}"><span class="o-n">${i + 1}</span><span class="o-t">${esc(t)}</span>
          <span class="o-btns"><button class="icon-btn" data-up="${i}" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>▲</button><button class="icon-btn" data-down="${i}" aria-label="Bajar" ${i === items.length - 1 ? 'disabled' : ''}>▼</button></span></li>`).join('');
        if (!UI.reduceMotion()) list.querySelectorAll('li').forEach(li => {
          const prev = before[li.dataset.t]; if (prev === undefined) return;
          const dy = prev - li.getBoundingClientRect().top;
          if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
        });
      };
      return {
        html: `<p class="how">Usa las flechas para mover cada etapa.</p><ol class="order"></ol>`,
        mount(root) {
          el = root; render();
          el.querySelector('.order').addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            const i = +(b.dataset.up ?? b.dataset.down), j = b.dataset.up !== undefined ? i - 1 : i + 1;
            [items[i], items[j]] = [items[j], items[i]];
            Sound.play('click'); render();
            el.querySelector(`[data-${b.dataset.up !== undefined ? 'up' : 'down'}="${j}"]`)?.focus();
          });
        },
        check() {
          let ok = 0;
          el.querySelectorAll('.order li').forEach((li, i) => { const good = items[i] === step.items[i]; li.classList.toggle('is-good', good); if (good) ok++; });
          return ok === items.length || `${ok} de ${items.length} etapas en su lugar (en verde).`;
        }
      };
    },

    /* ---------- Clasificar en dos grupos ---------- */
    sort(step) {
      const items = shuffle(step.items.map((it, i) => ({ ...it, i })));
      const place = {}; // i -> bin
      let selected = new Set(), el;
      const render = () => {
        const chip = it => `<button class="chip ${selected.has(it.i) ? 'is-sel' : ''}" data-i="${it.i}" aria-pressed="${selected.has(it.i)}">${esc(it.text)}</button>`;
        el.querySelector('.pool').innerHTML = items.filter(it => place[it.i] === undefined).map(chip).join('') || '<p class="muted">¡Todo clasificado! Comprueba tu respuesta.</p>';
        step.bins.forEach((_, b) => { el.querySelector(`[data-bin="${b}"] .bin-items`).innerHTML = items.filter(it => place[it.i] === b).map(chip).join(''); });
      };
      return {
        html: `<p class="how">Arrastra cada tarjeta a su grupo (o tócala y luego toca el grupo).</p>
          <div class="pool"></div>
          <div class="bins">${step.bins.map((b, i) => `<div class="bin" data-bin="${i}"><button class="bin-head">${esc(b)} <span aria-hidden="true">＋</span></button><div class="bin-items"></div></div>`).join('')}</div>`,
        mount(root) {
          el = root; render();
          // Arrastrar y soltar: la tarjeta sigue al dedo 1:1; al soltar sobre un grupo, se coloca
          let drag = null, justDragged = false;
          el.addEventListener('pointerdown', e => {
            const c = e.target.closest('.chip'); if (!c || e.button > 0) return;
            drag = { c, i: +c.dataset.i, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId };
          });
          el.addEventListener('pointermove', e => {
            if (!drag || e.pointerId !== drag.id) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.ghost) {
              if (Math.hypot(dx, dy) < 6) return;
              const r = drag.c.getBoundingClientRect();
              drag.ghost = drag.c.cloneNode(true); drag.ghost.classList.add('chip-ghost');
              Object.assign(drag.ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
              document.body.appendChild(drag.ghost); drag.c.classList.add('is-dragging');
              try { el.setPointerCapture(e.pointerId); } catch (_) {}
            }
            drag.ghost.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-6, Math.min(6, dx / 30))}deg)`;
            const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.bin');
            el.querySelectorAll('.bin').forEach(b => b.classList.toggle('is-over', b === over));
          });
          const end = e => {
            if (!drag || e.pointerId !== drag.id) return;
            const d = drag; drag = null;
            if (!d.ghost) return;
            justDragged = true; setTimeout(() => justDragged = false, 0);
            const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.bin');
            el.querySelectorAll('.bin').forEach(b => b.classList.remove('is-over'));
            if (over) { place[d.i] = +over.dataset.bin; selected.delete(d.i); Sound.play('click'); d.ghost.remove(); render(); return; }
            // vuelve rápido a su sitio
            const back = d.ghost.animate([{ transform: d.ghost.style.transform }, { transform: 'translate(0,0)' }], { duration: UI.reduceMotion() ? 1 : 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
            back.onfinish = () => { d.ghost.remove(); d.c.classList.remove('is-dragging'); };
          };
          el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
          el.addEventListener('click', e => {
            if (justDragged) return;
            const c = e.target.closest('.chip');
            if (c) {
              const i = +c.dataset.i;
              if (place[i] !== undefined && !selected.size) { delete place[i]; }
              else selected.has(i) ? selected.delete(i) : selected.add(i);
              Sound.play('click'); render(); return;
            }
            const head = e.target.closest('.bin-head');
            if (head && selected.size) {
              const b = +head.parentElement.dataset.bin;
              selected.forEach(i => place[i] = b); selected.clear();
              Sound.play('click'); render();
            } else if (head) UI.toast('Primero selecciona una tarjeta.');
          });
        },
        check() {
          if (Object.keys(place).length < items.length) return 'Todavía hay tarjetas sin clasificar.';
          let wrong = 0;
          items.forEach(it => { if (place[it.i] !== it.bin) { delete place[it.i]; wrong++; } });
          render();
          return wrong === 0 || `${wrong} tarjeta(s) estaban en el grupo equivocado y volvieron arriba.`;
        }
      };
    },

    /* ---------- Completar palabras ---------- */
    fill(step) {
      const blanks = step.parts.filter(p => typeof p === 'object');
      const bank = shuffle([...blanks.map(b => b.answer), ...(step.bank || [])]);
      const filled = blanks.map(() => null); // índice del banco
      let active = 0, el;
      const render = () => {
        let k = 0;
        el.querySelector('.fill-text').innerHTML = step.parts.map(p => {
          if (typeof p === 'string') return esc(p);
          const idx = k++, w = filled[idx];
          return `<button class="blank ${w !== null ? 'is-filled' : ''} ${idx === active ? 'is-active' : ''}" data-b="${idx}" aria-label="Espacio ${idx + 1}${w !== null ? ': ' + esc(bank[w]) : ' vacío'}">${w !== null ? esc(bank[w]) : '&nbsp;'}</button>`;
        }).join('');
        el.querySelector('.bank').innerHTML = bank.map((w, i) => `<button class="chip ${filled.includes(i) ? 'is-used' : ''}" data-w="${i}" ${filled.includes(i) ? 'disabled' : ''}>${esc(w)}</button>`).join('');
      };
      return {
        html: `<p class="fill-text"></p><div class="bank"></div>`,
        mount(root) {
          el = root; render();
          el.addEventListener('click', e => {
            const bl = e.target.closest('.blank');
            if (bl) { const b = +bl.dataset.b; if (filled[b] !== null) filled[b] = null; active = b; Sound.play('click'); render(); return; }
            const ch = e.target.closest('.chip[data-w]');
            if (ch) {
              filled[active] = +ch.dataset.w;
              const nextEmpty = filled.findIndex(f => f === null);
              active = nextEmpty === -1 ? active : nextEmpty;
              Sound.play('click'); render();
            }
          });
        },
        check() {
          if (filled.includes(null)) return 'Completa todos los espacios.';
          let wrong = 0;
          filled.forEach((w, i) => { if (bank[w] !== blanks[i].answer) { filled[i] = null; wrong++; } });
          active = Math.max(0, filled.findIndex(f => f === null));
          render();
          return wrong === 0 || `${wrong} palabra(s) no encajaban y se retiraron.`;
        }
      };
    },

    /* ---------- Encontrar objetos en el escenario ---------- */
    hotspots(step) {
      const found = new Set();
      let cleanup = () => {};
      return {
        noCheck: true, compact: true,
        html: `<ul class="finds">${step.targets.map(t => `<li data-t="${t.id}"><span class="find-dot" aria-hidden="true"></span><span class="find-label">¿?</span></li>`).join('')}</ul>
          <div class="find-info" aria-live="polite"><p class="muted">Toca los objetos brillantes del paisaje.</p></div>`,
        mount(el, api) {
          const svg = Scene.svgRoot();
          document.body.classList.add('is-exploring');
          const narrow = innerWidth < 760;
          if (narrow) svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
          const hots = [...svg.querySelectorAll('.hot')];
          hots.forEach(h => { h.classList.add('is-active'); h.setAttribute('tabindex', '0'); h.setAttribute('role', 'button'); h.setAttribute('aria-label', 'Objeto del paisaje'); });
          const onHit = h => {
            const id = h.dataset.hot, t = step.targets.find(x => x.id === id);
            if (!t || found.has(id)) return;
            found.add(id);
            h.classList.remove('is-active'); h.classList.add('is-found');
            Sound.play('correct');
            const r = h.getBoundingClientRect(); UI.burst(r.left + r.width / 2, r.top + r.height / 2, 12);
            const li = el.querySelector(`[data-t="${id}"]`); li.classList.add('is-found'); li.querySelector('.find-label').textContent = t.label;
            el.querySelector('.find-info').innerHTML = `<p><strong>${esc(t.label)}:</strong> ${esc(t.info)}</p>`;
            if (found.size === step.targets.length) { cleanup(); api.solved(2200); }
          };
          const click = e => { const h = e.target.closest('.hot'); if (h) onHit(h); };
          const key = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.hot')) { e.preventDefault(); onHit(e.target.closest('.hot')); } };
          svg.addEventListener('click', click); svg.addEventListener('keydown', key);
          cleanup = () => {
            svg.removeEventListener('click', click); svg.removeEventListener('keydown', key);
            hots.forEach(h => { h.classList.remove('is-active'); h.removeAttribute('tabindex'); h.removeAttribute('role'); });
            document.body.classList.remove('is-exploring');
            if (narrow) svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
          };
        }
      };
    },

    /* ---------- Problemas numéricos (y candado) ---------- */
    numeric(step) {
      let el;
      return {
        html: `${step.lock ? `<div class="lock" aria-hidden="true"><svg viewBox="0 0 80 90" width="64"><path class="shackle" d="M20 40 V24 a20 20 0 0 1 40 0 V40" stroke="#6f665a" stroke-width="8" fill="none"/><rect x="8" y="38" width="64" height="48" rx="10" fill="#d8a93a"/><circle cx="40" cy="58" r="7" fill="#4a3424"/><rect x="37" y="60" width="6" height="14" rx="3" fill="#4a3424"/></svg>
            <div class="dials">${step.problems.map((_, i) => `<span class="dial" data-d="${i}">—</span>`).join('')}</div></div>` : ''}
          <div class="problems">${step.problems.map((p, i) => `<label class="problem"><span class="p-q"><b>${i + 1}.</b> ${esc(p.q)}</span>
            <span class="p-in"><input type="text" inputmode="decimal" autocomplete="off" data-p="${i}" aria-label="Respuesta ${i + 1}"><span class="unit">${esc(p.unit || '')}</span><span class="p-mark" aria-hidden="true"></span></span></label>`).join('')}</div>`,
        mount(root, api) {
          el = root;
          el.querySelectorAll('input').forEach(inp => {
            inp.addEventListener('input', () => { const d = el.querySelector(`.dial[data-d="${inp.dataset.p}"]`); if (d) d.textContent = inp.value || '—'; inp.closest('.problem').classList.remove('is-bad'); });
            inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); api.check(); } });
          });
          setTimeout(() => el.querySelector('input')?.focus({ preventScroll: true }), 250);
        },
        check() {
          const inputs = [...el.querySelectorAll('input')];
          if (inputs.some(i => i.value.trim() === '')) return 'Escribe una respuesta en cada casilla.';
          let wrong = 0;
          inputs.forEach((inp, i) => {
            const p = step.problems[i];
            const good = readings(inp.value).some(v => Math.abs(v - p.answer) <= (p.tolerance || 0) + 1e-9);
            inp.closest('.problem').classList.toggle('is-good', good);
            inp.closest('.problem').classList.toggle('is-bad', !good);
            if (good) inp.readOnly = true; else wrong++;
          });
          if (!wrong && step.lock) el.querySelector('.lock').classList.add('is-open');
          return wrong === 0 || `${wrong} resultado(s) no son correctos. Revisa las casillas marcadas.`;
        }
      };
    },

    /* ---------- Simulador del carrito (2.ª ley de Newton) ---------- */
    cart(step) {
      let el, F = Math.round(step.maxF / 4), busy = false;
      const a = () => F / step.m;
      return {
        noCheck: true,
        html: `<div class="sim">
            <svg viewBox="0 0 600 150" class="sim-track" aria-hidden="true">
              <rect x="0" y="118" width="600" height="32" fill="#c9a77a"/><path d="M0 118 H600" stroke="#8a5a3b" stroke-width="3"/>
              <g transform="translate(540 118)"><path d="M0 0 V-80" stroke="#4a3424" stroke-width="4"/><path d="M0 -80 l34 12 l-34 12 z" fill="#5f8f3e"/></g>
              <g transform="translate(420 118)"><rect x="-26" y="-50" width="52" height="50" rx="4" fill="#bfe3f0" stroke="#4f86b0" stroke-width="3"/><text x="0" y="-60" text-anchor="middle" font-size="13" fill="#4a3424">parcelas</text></g>
              <g class="sim-cart" transform="translate(40 0)">
                <rect x="0" y="96" width="120" height="12" rx="6" fill="#2f5d3a"/><circle cx="20" cy="112" r="8" fill="#4a3424"/><circle cx="100" cy="112" r="8" fill="#4a3424"/>
                ${[10, 36, 62, 88].map(x => `<g transform="translate(${x} 60)"><rect width="22" height="36" rx="4" fill="#d9ecf2" stroke="#4f86b0" stroke-width="2"/><rect x="2" y="14" width="18" height="20" rx="2" fill="#7fbcd6"/></g>`).join('')}
                <path class="sim-arrow" d="M130 90 H190" stroke="#c0532f" stroke-width="6" stroke-linecap="round" marker-end="url(#ah)"/>
              </g>
              <defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#c0532f"/></marker></defs>
            </svg>
            <div class="sim-controls">
              <label class="sim-label" for="force">Fuerza neta aplicada: <output id="force-out">${F} N</output></label>
              <input id="force" type="range" min="0" max="${step.maxF}" step="1" value="${F}">
              <div class="sim-readout"><span>m = <b>${step.m} kg</b></span><span>a = F ÷ m = <b class="sim-a">${a().toFixed(2)}</b> m/s²</span><span>Meta: <b>${step.targetA} m/s²</b></span></div>
              <button class="btn btn--primary sim-go">Jalar el carrito</button>
            </div></div>`,
        mount(root, api) {
          el = root;
          const range = el.querySelector('#force'), cart = el.querySelector('.sim-cart'), arrow = el.querySelector('.sim-arrow');
          const upd = () => {
            F = +range.value;
            el.querySelector('#force-out').textContent = `${F} N`;
            el.querySelector('.sim-a').textContent = a().toFixed(2);
            arrow.setAttribute('d', `M130 90 H${130 + 10 + F * 0.8}`);
          };
          range.addEventListener('input', upd); upd();
          el.querySelector('.sim-go').addEventListener('click', async () => {
            if (busy) return; busy = true;
            const acc = a(), diff = acc - step.targetA;
            // recorrido: llega a la meta si a ≈ objetivo; se queda corto o se pasa si no
            const target = Math.abs(diff) <= step.tolerance ? 340 : diff < 0 ? 340 * Math.max(0.05, acc / step.targetA) : 470;
            const dur = UI.reduceMotion() ? 10 : Math.min(2400, 600 + 1800 / Math.max(acc, 0.3));
            const anim = cart.animate([{ transform: 'translate(40px, 0)' }, { transform: `translate(${40 + target}px, 0)` }],
              { duration: dur, easing: diff < -step.tolerance ? 'cubic-bezier(0.23, 1, 0.32, 1)' : 'cubic-bezier(0.55, 0, 1, 0.45)', fill: 'forwards' });
            await anim.finished;
            if (Math.abs(diff) <= step.tolerance) { api.solved(); return; }
            api.failed(diff < 0 ? `Con ${F} N la aceleración es ${acc.toFixed(2)} m/s²: le falta fuerza.` : `Con ${F} N la aceleración es ${acc.toFixed(2)} m/s²: ¡demasiado rápido, el agua se derrama!`);
            await wait(500);
            cart.animate([{ transform: `translate(${40 + target}px, 0)` }, { transform: 'translate(40px, 0)' }], { duration: 400, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'forwards' });
            busy = false;
          });
        }
      };
    },

    /* ---------- Tabla de turnos ---------- */
    turns(step) {
      const mins = step.families.map(() => step.start);
      const totalArea = step.families.reduce((s, f) => s + f.area, 0);
      let el;
      const fmt = n => n.toLocaleString('es-EC');
      const render = () => {
        const sum = mins.reduce((s, m) => s + m, 0);
        step.families.forEach((f, i) => {
          const row = el.querySelector(`[data-f="${i}"]`);
          row.querySelector('.t-min').textContent = `${mins[i]} min`;
          row.querySelector('.t-bar span').style.transform = `scaleX(${mins[i] / step.totalMinutes})`;
          row.querySelector('[data-dec]').disabled = mins[i] <= 0;
        });
        const tot = el.querySelector('.t-total');
        tot.textContent = `${sum} / ${step.totalMinutes} min`;
        tot.classList.toggle('is-over', sum > step.totalMinutes);
        tot.classList.toggle('is-ok', sum === step.totalMinutes);
      };
      return {
        html: `<div class="turns" role="table">
            <div class="t-row t-head" role="row"><span role="columnheader">Familia</span><span role="columnheader">Superficie</span><span role="columnheader">Tiempo de riego</span></div>
            ${step.families.map((f, i) => `<div class="t-row" role="row" data-f="${i}">
              <span role="cell"><b>${esc(f.name)}</b></span>
              <span role="cell">${fmt(f.area)} m²<small>${esc(f.note || '')}</small></span>
              <span role="cell" class="t-ctrl"><button class="icon-btn" data-dec="${i}" aria-label="Quitar ${step.step} minutos a ${esc(f.name)}">−</button>
                <span class="t-min">${mins[i]} min</span><button class="icon-btn" data-inc="${i}" aria-label="Añadir ${step.step} minutos a ${esc(f.name)}">+</button>
                <span class="t-bar"><span></span></span></span></div>`).join('')}
            <div class="t-row t-foot"><span>Total</span><span>${fmt(totalArea)} m²</span><span class="t-total"></span></div></div>`,
        mount(root) {
          el = root; render();
          el.querySelector('.turns').addEventListener('click', e => {
            const b = e.target.closest('button'); if (!b) return;
            if (b.dataset.inc !== undefined) mins[+b.dataset.inc] += step.step;
            else mins[+b.dataset.dec] = Math.max(0, mins[+b.dataset.dec] - step.step);
            Sound.play('click'); render();
          });
        },
        check() {
          const sum = mins.reduce((s, m) => s + m, 0);
          if (sum !== step.totalMinutes) return `La suma debe ser exactamente ${step.totalMinutes} minutos (ahora: ${sum}).`;
          const bad = step.families.filter((f, i) => Math.abs(mins[i] - f.area / totalArea * step.totalMinutes) > 0.01).length;
          if (bad) return `${bad} familia(s) no reciben tiempo proporcional a su superficie.`;
          el.querySelectorAll('.t-row[data-f]').forEach((row, i) => row.querySelector('small').textContent = `${Math.round(step.families[i].area / totalArea * 100)} % del total`);
          return true;
        }
      };
    },

    /* ---------- Matriz de viabilidad ---------- */
    matrix(step) {
      let el, chosen = null;
      const totals = step.solutions.map(s => s.scores.reduce((a, b) => a + b, 0));
      const best = totals.indexOf(Math.max(...totals));
      return {
        html: `<div class="matrix-wrap"><table class="matrix">
            <thead><tr><th>Criterios</th>${step.solutions.map((s, i) => `<th><button class="mx-pick" data-s="${i}" aria-pressed="false">${esc(s.name)}</button></th>`).join('')}</tr></thead>
            <tbody>${step.criteria.map((c, r) => `<tr><th scope="row">${esc(c)}</th>${step.solutions.map(s => `<td class="sc sc--${s.scores[r]}">${s.scores[r]}</td>`).join('')}</tr>`).join('')}</tbody>
            <tfoot><tr><th>Total</th>${step.solutions.map((_, i) => `<td><input type="text" inputmode="numeric" data-t="${i}" aria-label="Total de la solución ${i + 1}"></td>`).join('')}</tr></tfoot>
          </table></div><p class="how">Escribe los totales y toca el encabezado de la solución más viable.</p>`,
        mount(root) {
          el = root;
          el.querySelectorAll('.mx-pick').forEach(b => b.addEventListener('click', () => {
            chosen = +b.dataset.s; Sound.play('click');
            el.querySelectorAll('.mx-pick').forEach(x => x.setAttribute('aria-pressed', x === b));
          }));
        },
        check() {
          const ins = [...el.querySelectorAll('tfoot input')];
          if (ins.some(i => !i.value.trim())) return 'Escribe el total de cada solución.';
          let wrong = 0;
          ins.forEach((i, k) => { const good = num(i.value) === totals[k]; i.classList.toggle('is-bad', !good); i.classList.toggle('is-good', good); if (!good) wrong++; });
          if (wrong) return `${wrong} total(es) no coinciden. Suma de nuevo la columna.`;
          if (chosen === null) return 'Ahora elige la solución más viable tocando su encabezado.';
          return chosen === best || 'Esa no es la de mayor puntaje. Compara los totales.';
        }
      };
    },


    /* ---------- Compuertas: dirigir el agua a la familia del turno ---------- */
    gates(step) {
      const n = step.parcels.length;
      const open = new Array(n).fill(false);
      let round = 0, el, busy = false;
      const X = i => 140 + i * (420 / Math.max(1, n - 1));
      const branch = i => `M${X(i)} 92 V200`;
      return {
        noCheck: true,
        html: `<div class="gates-round" aria-live="polite"></div>
          <div class="gates-wrap"><svg viewBox="0 0 640 300" class="gates-svg">
            <defs><linearGradient id="gw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7fd0ee"/><stop offset="1" stop-color="#2f8fc0"/></linearGradient></defs>
            <rect x="0" y="0" width="640" height="300" rx="14" fill="#cfe3b0"/>
            <g transform="translate(46 70)"><ellipse cx="0" cy="34" rx="40" ry="10" fill="#8b8173"/><rect x="-40" y="-10" width="80" height="44" fill="#a89c8a"/><ellipse cx="0" cy="-10" rx="40" ry="10" fill="#4f9cc0"/><text x="0" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#fbf6ea">Vertiente</text></g>
            <path d="M86 92 H${X(n - 1) + 20}" stroke="#8a6a4a" stroke-width="26" stroke-linecap="round"/>
            <path class="g-main" d="M86 92 H${X(n - 1) + 20}" stroke="url(#gw)" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
            ${step.parcels.map((p, i) => `
              <path d="${branch(i)}" stroke="#8a6a4a" stroke-width="22" stroke-linecap="round"/>
              <path class="g-branch" data-b="${i}" d="${branch(i)}" stroke="url(#gw)" stroke-width="11" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
              <g class="g-plot" data-p="${i}" transform="translate(${X(i)} 236)">
                <rect x="-62" y="-26" width="124" height="60" rx="10" fill="#9b7a52"/>
                ${[-40, -14, 12, 38].map(x => `<g class="g-plant" transform="translate(${x} 10)"><path d="M0 0 V-14" stroke="#4d7a32" stroke-width="3"/><circle cx="-5" cy="-14" r="6" fill="#6f9e45"/><circle cx="5" cy="-18" r="6" fill="#5d8a3a"/><circle cx="2" cy="-24" r="3" fill="#e0722f"/></g>`).join('')}
              </g>
              <text x="${X(i)}" y="292" text-anchor="middle" font-size="13" font-weight="700" fill="#33261b">${esc(p)}</text>
              <g class="g-gate" data-g="${i}" transform="translate(${X(i)} 126)" role="button" tabindex="0" aria-label="Compuerta de ${esc(p)}">
                <rect x="-30" y="-18" width="60" height="36" rx="8" fill="transparent"/>
                <rect x="-22" y="-14" width="44" height="8" rx="3" fill="#5b3a24"/>
                <g class="g-door"><rect x="-17" y="-8" width="34" height="26" rx="3" fill="#c98a3c" stroke="#5b3a24" stroke-width="2.5"/><path d="M-11 -2 h22 M-11 5 h22 M-11 12 h22" stroke="#8a5a3b" stroke-width="2"/></g>
                <text class="g-state" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#7a2e1c">CERRADA</text>
              </g>`).join('')}
          </svg></div>
          <div class="gates-foot"><p class="how">Toca las compuertas para abrirlas o cerrarlas. Luego suelta el agua.</p><button class="btn btn--primary g-go">Soltar el agua 💧</button></div>`,
        mount(root, api) {
          el = root;
          const paintRound = () => {
            const r = step.rounds[round];
            el.querySelector('.gates-round').innerHTML = `<span class="turn-chip">Turno ${round + 1} de ${step.rounds.length}</span> <b>${esc(r.time)}</b> → ${esc(r.label)}`;
          };
          const paintGate = i => {
            const g = el.querySelector(`.g-gate[data-g="${i}"]`);
            g.classList.toggle('is-open', open[i]);
            g.querySelector('.g-state').textContent = open[i] ? 'ABIERTA' : 'CERRADA';
            g.querySelector('.g-state').setAttribute('fill', open[i] ? '#2c4a1f' : '#7a2e1c');
          };
          const toggle = i => { if (busy) return; open[i] = !open[i]; Sound.play('click'); paintGate(i); };
          el.querySelectorAll('.g-gate').forEach(g => {
            g.addEventListener('click', () => toggle(+g.dataset.g));
            g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(+g.dataset.g); } });
          });
          const fill = (path, on, dur) => path.animate([{ strokeDashoffset: getComputedStyle(path).strokeDashoffset }, { strokeDashoffset: on ? 0 : 100 }], { duration: UI.reduceMotion() ? 1 : dur, fill: 'forwards', easing: 'linear' }).finished;
          paintRound();
          el.querySelector('.g-go').addEventListener('click', async () => {
            if (busy) return; busy = true; el.classList.add('is-busy');
            const r = step.rounds[round];
            Sound.play('hint');
            await fill(el.querySelector('.g-main'), true, 700);
            await Promise.all(open.map((o, i) => o ? fill(el.querySelector(`.g-branch[data-b="${i}"]`), true, 500) : null));
            const wrongOpen = open.map((o, i) => o && !r.targets.includes(i) ? step.parcels[i] : null).filter(Boolean);
            const missing = r.targets.filter(t => !open[t]).map(t => step.parcels[t]);
            if (!wrongOpen.length && !missing.length) {
              r.targets.forEach(t => el.querySelector(`.g-plot[data-p="${t}"]`).classList.add('is-watered'));
              Sound.play('correct');
              round++;
              await wait(700);
              if (round >= step.rounds.length) { api.solved(1200); return; }
              api.note(`¡Bien! El agua llegó solo a quien le tocaba. Siguiente turno…`);
            } else {
              api.failed(wrongOpen.length ? `El agua también se fue a ${wrongOpen.join(' y ')}, que no tenía turno. ¡Eso causa conflictos!` : `${missing.join(' y ')} se quedó sin agua en su turno.`);
              await wait(500);
            }
            await Promise.all([fill(el.querySelector('.g-main'), false, 300), ...open.map((o, i) => fill(el.querySelector(`.g-branch[data-b="${i}"]`), false, 300))]);
            open.fill(false); open.forEach((_, i) => paintGate(i));
            if (round < step.rounds.length) paintRound();
            busy = false; el.classList.remove('is-busy');
          });
        }
      };
    },

    /* ---------- Memoria: voltear cartas y encontrar parejas ---------- */
    memory(step) {
      const cards = shuffle(step.pairs.flatMap((p, i) => [{ t: p[0], k: i, term: true }, { t: p[1], k: i }]));
      let first = null, lock = false, found = 0;
      return {
        noCheck: true,
        html: `<p class="how">Voltea dos cartas: un término y su significado. ¡Encuentra las ${step.pairs.length} parejas!</p>
          <div class="memory">${cards.map((c, i) => `<button class="mem" data-i="${i}" aria-label="Carta ${i + 1}"><span class="mem-in"><span class="mem-back" aria-hidden="true"></span><span class="mem-front ${c.term ? 'is-term' : ''}">${esc(c.t)}</span></span></button>`).join('')}</div>`,
        mount(el, api) {
          el.querySelector('.memory').addEventListener('click', async e => {
            const b = e.target.closest('.mem'); if (!b || lock || b.classList.contains('is-flip')) return;
            Sound.play('click');
            b.classList.add('is-flip'); b.setAttribute('aria-label', cards[+b.dataset.i].t);
            if (!first) { first = b; return; }
            const a = cards[+first.dataset.i], c = cards[+b.dataset.i];
            if (a.k === c.k && a.term !== c.term) {
              first.classList.add('is-match'); b.classList.add('is-match'); first = null; found++;
              Sound.play('correct');
              if (found === step.pairs.length) api.solved(1300);
            } else {
              lock = true;
              await wait(950);
              first.classList.remove('is-flip'); b.classList.remove('is-flip');
              first.setAttribute('aria-label', 'Carta'); b.setAttribute('aria-label', 'Carta');
              first = null; lock = false;
            }
          });
        }
      };
    },

    /* ---------- Caso de la asamblea (decisión + justificación) ---------- */
    case(step) {
      const decisions = shuffle(step.decisions), criteria = shuffle(step.criteria);
      let stage = 0;
      return {
        noCheck: true,
        html: `<p class="situation" ${step.lang === 'en' ? 'lang="en"' : ''}>${esc(step.situation)}</p>
          <div class="case-stage" data-stage="0"><p class="q">1. ¿Qué decide la asamblea?</p><div class="options">${decisions.map((d, i) => optionHTML(d, i, step.lang)).join('')}</div></div>
          <div class="case-stage" data-stage="1" hidden><p class="q">2. ¿Qué criterio justifica esa decisión?</p><div class="options">${criteria.map((d, i) => `<button class="option" data-i="${i}"><span class="option-letter">${'ABC'[i]}</span><span>${esc(d.text)}</span></button>`).join('')}</div></div>`,
        mount(el, api) {
          wireSay(el.querySelector('[data-stage="0"]'), decisions, step.lang);
          el.querySelectorAll('.case-stage').forEach(st => st.addEventListener('click', e => {
            const b = e.target.closest('.option'); if (!b || b.disabled) return;
            const s = +st.dataset.stage, list = s === 0 ? decisions : criteria, o = list[+b.dataset.i];
            if (s !== stage) return;
            if (!o.correct) { b.classList.add('is-wrong'); b.disabled = true; api.failed(s === 0 ? 'Esa decisión deja a alguien sin agua o sin voz. Piensa en todos.' : 'Ese criterio no es equitativo. ¿Cuál considera las necesidades reales y la convivencia?'); return; }
            b.classList.add('is-correct'); st.querySelectorAll('.option').forEach(x => x.disabled = true);
            Sound.play('correct');
            if (s === 0) { stage = 1; const n = el.querySelector('[data-stage="1"]'); n.hidden = false; n.classList.add('reveal'); n.scrollIntoView({ block: 'nearest', behavior: UI.reduceMotion() ? 'auto' : 'smooth' }); }
            else api.solved(1600, step.lesson);
          }));
        }
      };
    },

    /* ---------- Acta final: criterios + justificación + firma ---------- */
    acta(step) {
      const all = shuffle([...step.fair.map(t => ({ t, fair: true })), ...step.unfair.map(t => ({ t, fair: false }))]);
      let el, phase = 'select';
      return {
        noCheck: true,
        html: `<p class="how">Marca los criterios que la comunidad incluirá en el calendario firmado. Elige solo los que sean equitativos.</p>
          <div class="criteria">${all.map((c, i) => `<label class="crit"><input type="checkbox" data-i="${i}"><span>${esc(c.t)}</span></label>`).join('')}</div>
          <label class="just"><span>Justificación de los guardianes <small>(mínimo 40 caracteres)</small></span>
            <textarea rows="3" maxlength="600" placeholder="Ejemplo: Elegimos estos criterios porque…"></textarea><small class="just-count">0 / 40</small></label>
          <div class="acta-actions"><button class="btn btn--primary acta-check">Revisar el acta</button>
          <button class="btn btn--sign" hidden><span class="sign-fill" aria-hidden="true"></span><span class="sign-label">Mantén presionado para firmar</span></button></div>`,
        mount(root, api) {
          el = root;
          const ta = el.querySelector('textarea'), cnt = el.querySelector('.just-count');
          ta.value = Game.state.acta.text || '';
          const updCount = () => { cnt.textContent = `${ta.value.trim().length} / 40`; cnt.classList.toggle('is-ok', ta.value.trim().length >= 40); };
          ta.addEventListener('input', () => { updCount(); Game.state.acta.text = ta.value; Game.save(); }); updCount();
          el.querySelector('.acta-check').addEventListener('click', () => {
            const picked = [...el.querySelectorAll('.crit input:checked')].map(i => all[+i.dataset.i]);
            const unfair = picked.filter(p => !p.fair), fair = picked.filter(p => p.fair);
            el.querySelectorAll('.crit').forEach(l => l.classList.remove('is-bad'));
            if (unfair.length) {
              unfair.forEach(u => el.querySelector(`[data-i="${all.indexOf(u)}"]`).closest('.crit').classList.add('is-bad'));
              api.failed(`“${unfair[0].t}” no es un criterio equitativo: favorece a unos y excluye a otros.`); return;
            }
            if (fair.length < 4) { api.failed('Incluye al menos 4 criterios equitativos para que el acuerdo sea completo.'); return; }
            if (ta.value.trim().length < 40) { api.failed('Escribe por qué eligieron estos criterios (mínimo 40 caracteres).'); ta.focus(); return; }
            Game.state.acta = { criteria: fair.map(f => f.t), text: ta.value.trim() }; Game.save();
            Sound.play('correct');
            el.querySelectorAll('.crit input, textarea').forEach(x => x.disabled = true);
            el.querySelector('.acta-check').hidden = true;
            const sign = el.querySelector('.btn--sign'); sign.hidden = false; sign.focus();
            api.note('¡Acta lista! Mantén presionado el botón para firmarla en nombre de la comunidad.');
            phase = 'sign';
            holdToConfirm(sign, () => { sign.classList.add('is-signed'); sign.querySelector('.sign-label').textContent = '✓ Acta firmada'; api.solved(1200); });
          });
        }
      };
    }
  };

  /* Botón "mantener presionado": lento al presionar, rápido al soltar */
  function holdToConfirm(btn, done) {
    let timer = null;
    const HOLD = 1400;
    const start = e => {
      if (btn.classList.contains('is-signed')) return;
      if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return;
      if (e.repeat) return;
      e.preventDefault();
      btn.classList.add('is-holding');
      timer = setTimeout(() => { btn.classList.remove('is-holding'); stopListening(); Sound.play('key'); done(); }, HOLD);
    };
    const end = () => { clearTimeout(timer); btn.classList.remove('is-holding'); };
    const stopListening = () => { ['pointerdown', 'keydown'].forEach(t => btn.removeEventListener(t, start)); ['pointerup', 'pointerleave', 'pointercancel', 'keyup'].forEach(t => btn.removeEventListener(t, end)); };
    ['pointerdown', 'keydown'].forEach(t => btn.addEventListener(t, start));
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup'].forEach(t => btn.addEventListener(t, end));
  }

  /* =================== MARCO COMÚN DE UN RETO =================== */
  function run(step, ctx = {}) {
    return new Promise(async resolve => {
      const impl = TYPES[step.type](step);
      const speaker = step.speaker ? `<div class="speaker">${Characters.portrait(step.speaker)}</div>` : '';
      const html = `
        <header class="card-head">
          <p class="eyebrow">${esc(ctx.eyebrow || '')}${step.lang === 'en' ? ' <span class="lang-badge" title="Reto en inglés">EN</span>' : ''}</p>
          ${ctx.dots ? `<ol class="dots" aria-label="Progreso de la misión">${ctx.dots}</ol>` : ''}
        </header>
        <h2 class="card-title">${esc(step.title || '')}</h2>
        ${step.prompt ? `<div class="prompt ${speaker ? 'has-speaker' : ''}">${speaker}<p ${step.lang === 'en' ? 'lang="en"' : ''}>${esc(step.prompt)}</p></div>` : ''}
        ${step.speaker ? '<button class="listen-btn" type="button">🔊 Escuchar otra vez</button>' : ''}
        <div class="card-body">${impl.html}</div>
        <div class="feedback" aria-live="polite"></div>
        <div class="hints" aria-live="polite"></div>
        <footer class="card-foot">
          <button class="btn btn--ghost hint-btn" ${step.hints && step.hints.length ? '' : 'hidden'}>💡 Pista <small>(−${Game.SCORING.perHint})</small></button>
          ${impl.noCheck ? '' : '<button class="btn btn--primary check-btn">Comprobar</button>'}
        </footer>`;
      const el = await UI.mount(html, `card ${impl.compact ? 'card--compact' : ''} card--${step.type} ${step.speaker ? 'has-host' : ''}`);
      let mistakes = 0, hints = 0, done = false;
      // El personaje aparece junto al reto y lee la pregunta en voz alta
      const sayText = step.prompt || step.situation;
      if (step.speaker) { UI.Actors.host(step.speaker); if (sayText) UI.speakAs(step.speaker, sayText, step.lang, step.promptAudio); }
      el.querySelector('.listen-btn')?.addEventListener('click', () => { UI.Actors.host(step.speaker); UI.speakAs(step.speaker, sayText, step.lang, step.promptAudio); });
      const finish = v => { Voice.stop(); UI.Actors.clear(); resolve(v); };
      const fb = el.querySelector('.feedback');

      const api = {
        solved(delay = 900, extra) {
          if (done) return; done = true;
          Sound.play('correct');
          Voice.stop(); UI.Actors.react('good');
          el.classList.add('is-solved');
          fb.className = 'feedback is-good';
          fb.innerHTML = `<strong>¡Correcto!</strong> ${extra ? esc(extra) : ''}`;
          const r = el.getBoundingClientRect(); UI.burst(r.left + r.width / 2, r.top + 40, 18);
          el.querySelectorAll('.check-btn, .hint-btn').forEach(b => b.disabled = true);
          setTimeout(() => finish({ mistakes, hints }), UI.reduceMotion() ? Math.min(delay, 600) : delay);
        },
        failed(msg) {
          if (done) return;
          mistakes++;
          Sound.play('wrong');
          fb.className = 'feedback is-bad';
          const tip = msg || step.wrongTip || 'Todavía no. Revisa y vuelve a intentarlo.';
          fb.innerHTML = step.speaker && !msg ? `<span class="fb-who">${esc(GAME_DATA.characters[step.speaker].name)}:</span> ${esc(tip)}` : esc(tip);
          el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
          if (step.speaker) { UI.Actors.react('bad'); UI.speakAs(step.speaker, tip, msg ? 'es' : step.lang, msg ? null : step.wrongAudio); }
        },
        note(msg) { fb.className = 'feedback is-note'; fb.textContent = msg; },
        check() {
          const r = impl.check();
          if (r === true) api.solved(); else api.failed(typeof r === 'string' ? r : null);
        }
      };
      el.querySelector('.check-btn')?.addEventListener('click', () => { Sound.play('click'); api.check(); });
      el.querySelector('.hint-btn')?.addEventListener('click', e => {
        if (hints >= step.hints.length) return;
        const h = step.hints[hints++];
        Sound.play('hint');
        const p = document.createElement('p'); p.className = 'hint'; p.textContent = h;
        el.querySelector('.hints').appendChild(p);
        if (hints >= step.hints.length) { e.currentTarget.disabled = true; e.currentTarget.innerHTML = 'Sin más pistas'; }
      });
      impl.mount(el, api);
    });
  }

  window.Challenges = { run };
})();
