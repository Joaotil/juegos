/* =====================================================================
   ESCENARIOS — paisajes SVG de Lloa dibujados por código
   Cada escenario = cielo + nubes + cordillera + colinas + objetos.
   Para añadir un escenario: crea una función en SCENE_PROPS y úsala
   desde missions.js con su nombre (scene: 'nombre').
   ===================================================================== */
(function () {
  const W = 1600, H = 900;

  /* Generador aleatorio con semilla: el paisaje sale igual cada vez */
  function rng(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  /* ---------- Piezas reutilizables ---------- */
  function cloud(x, y, s, dur, delay) {
    return `<g class="cloud" style="animation-duration:${dur}s;animation-delay:${delay}s;--rx:${Math.round(-delay / dur * 2000)}px">
      <g transform="translate(${x} ${y}) scale(${s})" fill="#fffdf6">
        <ellipse cx="0" cy="0" rx="70" ry="26"/><ellipse cx="-42" cy="8" rx="44" ry="20"/>
        <ellipse cx="46" cy="6" rx="52" ry="22"/><ellipse cx="8" cy="-18" rx="40" ry="26"/>
        <ellipse cx="0" cy="14" rx="96" ry="14" fill="#f1ead8"/>
      </g></g>`;
  }

  function mashua(x, y, s, r) {
    // Hojas redondas (peltadas) y flores tubulares anaranjadas
    const leaves = [[-18, -30], [16, -38], [-4, -56], [22, -14], [-26, -8], [4, -20]]
      .map(([lx, ly], i) => {
        const rr = 11 + (i % 3) * 2;
        const shade = i % 2 ? '#5d8a3a' : '#6f9e45';
        return `<circle cx="${lx}" cy="${ly}" r="${rr}" fill="${shade}"/><circle cx="${lx}" cy="${ly}" r="2" fill="#4a7230"/>`;
      }).join('');
    const flowers = [[-10, -64], [26, -46], [-30, -40]].slice(0, 1 + Math.floor(r() * 3))
      .map(([fx, fy]) => `<path d="M${fx} ${fy} l7 -14 l5 3 z" fill="#e0722f"/><circle cx="${fx + 9}" cy="${fy - 14}" r="3.5" fill="#f2b33d"/>`).join('');
    const delay = (r() * -4).toFixed(2);
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="animation-delay:${delay}s">
      <path d="M0 0 C-4 -20 4 -40 -2 -60" stroke="#4d7a32" stroke-width="3" fill="none"/>
      ${leaves}${flowers}</g></g>`;
  }

  function mashuaRows(x0, y0, cols, rows, gapX, gapY, s, seed) {
    const r = rng(seed);
    let out = '';
    for (let j = 0; j < rows; j++) {
      out += `<path d="M${x0 - 30} ${y0 + j * gapY + 6} h${cols * gapX + 20}" stroke="#7a5236" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;
      for (let i = 0; i < cols; i++) {
        out += mashua(x0 + i * gapX + (j % 2) * gapX / 2, y0 + j * gapY, s * (0.9 + r() * 0.25), r);
      }
    }
    return out;
  }

  function house(x, y, s, opts = {}) {
    const wall = opts.wall || '#e8d6b4', roof = opts.roof || '#a4553a';
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-70" y="-60" width="140" height="70" fill="${wall}"/>
      <rect x="-70" y="-60" width="140" height="70" fill="url(#adobe)" opacity=".35"/>
      <path d="M-86 -56 L0 -112 L86 -56 Z" fill="${roof}"/>
      <path d="M-86 -56 L0 -112 L86 -56" stroke="#7d3c27" stroke-width="5" fill="none"/>
      <rect x="-16" y="-30" width="32" height="40" rx="2" fill="#7a5236"/>
      <rect x="30" y="-40" width="24" height="20" fill="#5b7f95"/><path d="M42 -40 v20 M30 -30 h24" stroke="#e8d6b4" stroke-width="2"/>
      <rect x="-54" y="-40" width="24" height="20" fill="#5b7f95"/><path d="M-42 -40 v20 M-54 -30 h24" stroke="#e8d6b4" stroke-width="2"/>
      ${opts.sign ? `<rect x="-52" y="-100" width="104" height="22" rx="4" fill="#fbf6ea" stroke="#7a5236" stroke-width="2"/><text x="0" y="-84" text-anchor="middle" font-size="13" font-weight="700" fill="#4a3424" font-family="Georgia, serif">${opts.sign}</text>` : ''}
    </g>`;
  }

  function tree(x, y, s, tone) {
    // Árbol andino estilizado (eucalipto / aliso)
    const c = tone || '#3f6b3d';
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway sway--slow">
      <path d="M0 0 L-4 -80 L4 -80 Z" fill="#6b4a33"/>
      <ellipse cx="0" cy="-104" rx="30" ry="44" fill="${c}"/>
      <ellipse cx="-16" cy="-86" rx="20" ry="26" fill="${c}" opacity=".9"/>
      <ellipse cx="14" cy="-124" rx="18" ry="24" fill="#4f7f45" opacity=".8"/>
    </g></g>`;
  }

  /* Agua animada: un trazo de color base + trazo punteado que avanza */
  function water(d, width, cls = '') {
    return `<g class="water ${cls}">
      <path d="${d}" stroke="#6e5238" stroke-width="${width + 12}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
      <path d="${d}" stroke="#4f9cc0" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="flow" d="${d}" stroke="#bfe3f0" stroke-width="${Math.max(2, width / 4)}" fill="none" stroke-linecap="round" stroke-dasharray="18 30"/>
      <path class="flow flow--b" d="${d}" stroke="#e6f6fb" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="6 46"/>
    </g>`;
  }

  function stones(x, y, w, h, seed) {
    // Muro de piedra poligonal
    const r = rng(seed);
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8b8173"/>`;
    for (let yy = y; yy < y + h; yy += 18) {
      let xx = x + (r() * 10);
      while (xx < x + w - 10) {
        const sw = 22 + r() * 26;
        const ww = Math.min(sw, x + w - xx - 2);
        out += `<rect x="${xx.toFixed(1)}" y="${yy + 1}" width="${(ww - 3).toFixed(1)}" height="15" rx="4" fill="${r() > 0.5 ? '#a89c8a' : '#9b8f7d'}"/>`;
        xx += sw;
      }
    }
    return out;
  }

  function terraces(x, y, n, seed) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const yy = y + i * 46, xx = x - i * 26, w = 260 + i * 52;
      out += `<path d="M${xx} ${yy} q${w / 2} -18 ${w} 0 v14 h-${w} z" fill="${i % 2 ? '#7fa24f' : '#8fb05a'}"/>`;
      out += stones(xx, yy + 14, w, 26, seed + i);
    }
    return out;
  }

  function galon(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-14" y="-40" width="28" height="40" rx="5" fill="#d9ecf2" stroke="#4f86b0" stroke-width="2"/>
      <rect x="-12" y="-24" width="24" height="22" rx="3" fill="#7fbcd6"/>
      <rect x="-5" y="-48" width="10" height="9" rx="2" fill="#2f5d3a"/>
    </g>`;
  }

  /* Contenedor clicable para los retos de "encontrar objetos" */
  function hot(id, inner) {
    return `<g class="hot" data-hot="${id}" tabindex="-1">${inner}</g>`;
  }

  /* ---------- Objetos de cada escenario ---------- */
  const SCENE_PROPS = {
    valle() {
      return `
        ${house(1240, 610, 0.9)}${house(380, 640, 0.75, { roof: '#8a5a3b' })}
        ${tree(1120, 640, 1)}${tree(470, 650, 0.8, '#4b7a43')}${tree(1380, 640, 1.2)}
        ${water('M-20 760 C 300 700, 520 780, 820 730 S 1300 700, 1620 760', 18)}
        ${mashuaRows(560, 790, 9, 2, 70, 60, 0.9, 7)}`;
    },
    acequia() {
      return `
        ${hot('andenes', terraces(150, 470, 5, 3))}
        ${hot('captacion', `<path d="M900 520 q40 -60 110 -40 q60 20 40 70 z" fill="#8b8173"/><path d="M950 500 q20 -20 50 -10" stroke="#a89c8a" stroke-width="10" fill="none"/>
            <rect x="1010" y="520" width="44" height="26" rx="4" fill="#6f665a"/><g class="drips"><circle cx="1000" cy="540" r="4" fill="#bfe3f0"/><circle cx="1020" cy="552" r="3" fill="#bfe3f0"/></g>`)}
        ${hot('muro', stones(620, 640, 470, 80, 11))}
        ${hot('canal', water('M1030 548 C 980 600, 900 620, 820 628 S 640 640, 560 690 S 420 780, 300 840', 22))}
        ${house(1330, 600, 0.85)}${tree(1220, 610, 1.1)}${tree(1480, 620, 0.9, '#4b7a43')}
        ${mashuaRows(1060, 760, 6, 2, 80, 56, 0.85, 21)}`;
    },
    chacra() {
      return `
        ${house(1300, 560, 0.8, { roof: '#8a5a3b' })}${tree(1180, 570, 0.9)}${tree(220, 600, 1.1)}
        ${water('M-20 690 C 400 660, 900 700, 1620 670', 14)}
        ${mashuaRows(160, 740, 15, 1, 92, 0, 1.05, 4)}
        ${mashuaRows(110, 830, 16, 1, 96, 0, 1.25, 9)}`;
    },
    camino() {
      return `
        <path d="M640 900 C 700 760, 860 700, 900 640 S 980 560, 1060 540" stroke="#c9a77a" stroke-width="120" fill="none" stroke-linecap="round"/>
        <path d="M640 900 C 700 760, 860 700, 900 640 S 980 560, 1060 540" stroke="#d8bb8f" stroke-width="70" fill="none" stroke-linecap="round" opacity=".7"/>
        ${tree(420, 650, 1.3)}${tree(300, 700, 1)}${tree(1300, 620, 1.2, '#4b7a43')}${tree(1440, 660, 1)}
        <g transform="translate(700 800)"><rect x="-70" y="-14" width="160" height="16" rx="8" fill="#2f5d3a"/>
          <circle cx="-44" cy="8" r="10" fill="#4a3424"/><circle cx="64" cy="8" r="10" fill="#4a3424"/>
          ${galon(-40, -14, 1)}${galon(-6, -14, 1)}${galon(28, -14, 1)}${galon(62, -14, 1)}
          <path d="M-70 -6 C -140 -10, -170 20, -220 10" stroke="#8a5a3b" stroke-width="4" fill="none"/></g>
        ${mashuaRows(1080, 780, 5, 2, 84, 60, 0.95, 31)}
        ${house(1180, 540, 0.6)}`;
    },
    tanque() {
      return `
        <g transform="translate(980 620)">
          <ellipse cx="0" cy="0" rx="150" ry="34" fill="#9b8f7d"/>
          <rect x="-150" y="-180" width="300" height="180" fill="#b8ac98"/>
          <rect x="-150" y="-180" width="300" height="180" fill="url(#adobe)" opacity=".25"/>
          <ellipse cx="0" cy="-180" rx="150" ry="34" fill="#4f9cc0"/>
          <ellipse class="ripple" cx="0" cy="-180" rx="90" ry="18" fill="none" stroke="#bfe3f0" stroke-width="3"/>
          <rect x="-60" y="-120" width="120" height="44" rx="8" fill="#2f5d3a"/>
          <text x="0" y="-92" text-anchor="middle" fill="#fbf6ea" font-size="20" font-family="Georgia, serif" font-weight="700">RESERVA</text>
          <g transform="translate(150 -60)"><rect x="0" y="-10" width="60" height="20" fill="#6f665a"/>
          <rect x="44" y="-30" width="16" height="44" rx="3" fill="#8a5a3b"/></g>
        </g>
        ${water('M1190 570 C 1260 640, 1300 700, 1400 760 S 1560 820, 1620 830', 16)}
        ${water('M840 590 C 760 650, 640 700, 520 740 S 260 800, -20 820', 16)}
        ${['#7fa24f', '#8fb05a', '#6f9445', '#9bb862'].map((c, i) => `<path d="M${60 + i * 140} ${860 - i * 4} l120 -60 l120 0 l-120 60 z" fill="${c}" opacity=".9"/>`).join('')}
        ${house(330, 600, 0.75)}${tree(220, 620, 1)}${tree(1450, 600, 1.1)}
        ${mashuaRows(1250, 850, 5, 1, 70, 0, 0.9, 41)}`;
    },
    casa() {
      return `
        ${house(800, 660, 1.9, { sign: 'CASA COMUNAL', roof: '#a4553a' })}
        <g transform="translate(800 680)"><rect x="-240" y="0" width="480" height="20" fill="#c9a77a"/></g>
        ${tree(330, 680, 1.4)}${tree(1270, 680, 1.3, '#4b7a43')}${tree(1420, 700, 1)}
        <g class="bunting">${Array.from({ length: 11 }, (_, i) => `<path d="M${560 + i * 48} ${410 + Math.sin(i / 10 * Math.PI) * 22} l20 34 l20 -34 z" fill="${['#c98a3c', '#5f8f3e', '#4f86b0', '#d8a93a', '#a4553a'][i % 5]}"/>`).join('')}</g>
        ${mashuaRows(120, 820, 5, 1, 70, 0, 0.9, 51)}${mashuaRows(1180, 820, 5, 1, 70, 0, 0.9, 52)}`;
    },
    cofre() {
      return `
        ${house(300, 610, 0.9)}${house(1320, 600, 0.9, { roof: '#8a5a3b' })}
        ${tree(170, 620, 1.1)}${tree(1460, 610, 1.2)}
        ${water('M-20 720 C 300 690, 600 740, 800 720 S 1300 690, 1620 730', 16, 'water--final')}
        <g class="chest" transform="translate(800 760)">
          <ellipse cx="0" cy="40" rx="170" ry="20" fill="#000" opacity=".12"/>
          <rect x="-140" y="-60" width="280" height="100" rx="10" fill="#8a5a3b"/>
          <rect x="-140" y="-60" width="280" height="100" rx="10" fill="url(#wood)" opacity=".5"/>
          <rect x="-150" y="-20" width="300" height="14" fill="#d8a93a"/>
          <g class="chest-lid"><path d="M-146 -60 q146 -90 292 0 z" fill="#9c6a45"/><path d="M-146 -60 q146 -90 292 0" stroke="#d8a93a" stroke-width="10" fill="none"/></g>
          <g class="chest-glow"><circle cx="0" cy="-70" r="80" fill="url(#glow)"/></g>
          <rect x="-24" y="-40" width="48" height="44" rx="6" fill="#d8a93a"/><circle cx="0" cy="-22" r="7" fill="#4a3424"/>
        </g>
        ${mashuaRows(130, 840, 6, 1, 72, 0, 0.95, 61)}${mashuaRows(1080, 840, 6, 1, 72, 0, 0.95, 62)}`;
    }
  };

  /* Tonos del cielo por escenario (amanecer, día, tarde) */
  const SKIES = {
    valle: ['#a9d4e6', '#f4e7c6'], acequia: ['#9fcfe4', '#f3e9cf'], chacra: ['#b4dbe9', '#f6ecd0'],
    camino: ['#a7d0e2', '#f7e2b5'], tanque: ['#9cc8dc', '#efe3c8'], casa: ['#b5d6e2', '#f6dfb0'], cofre: ['#f0c98e', '#fbefd6']
  };

  function build(name) {
    const sky = SKIES[name] || SKIES.valle;
    const props = (SCENE_PROPS[name] || SCENE_PROPS.valle)();
    const r = rng(name.length * 97);
    const fields = Array.from({ length: 14 }, (_, i) => {
      const x = 80 + i * 112 + r() * 30, y = 450 + r() * 70, w = 90 + r() * 70;
      const c = ['#94b45f', '#7fa24f', '#b2c27a', '#a6b86a', '#6f9445', '#c7c487'][Math.floor(r() * 6)];
      return `<path d="M${x} ${y} l${w} ${-12 + r() * 10} l${20} ${32} l${-w} ${8} z" fill="${c}" opacity=".85"/>`;
    }).join('');

    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Paisaje de Lloa">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
        <radialGradient id="sun"><stop offset="0" stop-color="#fff6d8"/><stop offset=".35" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
        <radialGradient id="glow"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
        <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3b8"/><stop offset="1" stop-color="#b9d0c6"/></linearGradient>
        <linearGradient id="mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a9a5e"/><stop offset=".25" stop-color="#6f8a4a"/><stop offset="1" stop-color="#4e7a3e"/></linearGradient>
        <linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa24f"/><stop offset="1" stop-color="#557f3a"/></linearGradient>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ea" stop-opacity="0"/><stop offset="1" stop-color="#fbf6ea" stop-opacity=".7"/></linearGradient>
        <pattern id="adobe" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 h24 M12 0 v12" stroke="#8a5a3b" stroke-width="1"/></pattern>
        <pattern id="wood" width="40" height="10" patternUnits="userSpaceOnUse"><path d="M0 9 h40" stroke="#5b3a24" stroke-width="2"/></pattern>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#sky)"/>
      <g class="layer" data-depth="4"><circle cx="1240" cy="170" r="170" fill="url(#sun)"/><circle cx="1240" cy="170" r="48" fill="#fff4cf"/></g>
      <g class="clouds">${cloud(-200, 140, 1.1, 120, -20)}${cloud(-200, 240, 0.7, 95, -70)}${cloud(-200, 90, 0.8, 150, -110)}${cloud(-200, 300, 0.55, 80, -30)}</g>
      <g class="layer" data-depth="8">
        <path d="M0 470 L120 360 L230 410 L360 300 L470 380 L560 330 L700 420 L820 350 L940 400 L1080 310 L1200 380 L1330 330 L1460 390 L1600 340 V900 H0 Z" fill="url(#far)"/>
      </g>
      <g class="layer" data-depth="16">
        <path d="M0 520 C 140 470, 250 470, 380 430 L560 300 Q 600 270 640 300 L820 420 C 980 470, 1140 440, 1300 470 C 1420 490, 1520 470, 1600 480 V900 H0 Z" fill="url(#mid)"/>
        <path d="M560 300 Q 600 270 640 300 L680 330 Q 600 318 520 330 Z" fill="#b8a86a" opacity=".7"/>
        <rect y="430" width="${W}" height="140" fill="url(#mist)"/>
      </g>
      <g class="layer" data-depth="28">
        <path d="M0 560 C 260 500, 520 540, 760 520 S 1260 500, 1600 540 V900 H0 Z" fill="url(#near)"/>
        ${fields}
      </g>
      <g class="layer" data-depth="44">
        <path d="M0 640 C 300 600, 700 640, 1000 620 S 1400 600, 1600 630 V900 H0 Z" fill="#6f9445"/>
        ${props}
      </g>
      <g class="layer" data-depth="60">
        <path d="M0 860 C 300 830, 700 870, 1000 850 S 1400 830, 1600 860 V900 H0 Z" fill="#4e7a3e"/>
        ${Array.from({ length: 40 }, (_, i) => `<path class="blade" style="animation-delay:${(-i * 0.37).toFixed(2)}s" d="M${i * 41 + 10} 900 q4 -30 ${i % 2 ? 10 : -8} -${40 + (i * 13) % 30}" stroke="#3f6b3d" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}
      </g>
    </svg>`;
  }

  /* ---------- API pública ---------- */
  let current = null;
  const root = () => document.getElementById('scene');

  function show(name) {
    if (current === name) return;
    current = name;
    const layer = document.createElement('div');
    layer.className = 'scene-layer';
    layer.innerHTML = build(name);
    const el = root();
    const old = [...el.children];
    el.appendChild(layer);
    requestAnimationFrame(() => layer.classList.add('is-in'));
    old.forEach(o => { o.classList.add('is-out'); setTimeout(() => o.remove(), 900); });
  }

  /* Paralaje suave con el puntero (solo escritorio, sin movimiento reducido) */
  function initParallax() {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = null;
    window.addEventListener('pointermove', e => {
      tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    });
    function tick() {
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      root().querySelectorAll('.scene-layer:last-child .layer').forEach(l => {
        const d = +l.dataset.depth;
        l.setAttribute('transform', `translate(${(-x * d).toFixed(2)} ${(-y * d * 0.4).toFixed(2)})`);
      });
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : null;
    }
  }

  function svgRoot() { return root().querySelector('.scene-layer:last-child svg'); }

  window.Scene = { show, initParallax, svgRoot, current: () => current };
})();
