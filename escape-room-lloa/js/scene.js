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
        <ellipse cx="-6" cy="16" rx="90" ry="11" fill="#e3dcf0" opacity=".9"/><ellipse cx="14" cy="-22" rx="26" ry="14" fill="#ffffff"/>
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
      <rect x="-16" y="-30" width="32" height="40" rx="2" fill="${opts.door || '#2f7aa0'}"/><rect x="-20" y="-34" width="40" height="4" fill="#d8a93a"/><circle cx="-34" cy="6" r="7" fill="#e64980"/><circle cx="34" cy="6" r="7" fill="#fab005"/><rect x="-40" y="6" width="12" height="8" fill="#a4553a"/><rect x="28" y="6" width="12" height="8" fill="#a4553a"/>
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

  /* Paletas por escenario: cielo (arriba → horizonte), cordillera lejana y luz */
  const SKIES = {
    valle:   { sky: ['#1f5fa8', '#4c9bd6', '#9fd4ea', '#ffe2b0', '#ffb98f'], far: '#7d7fc0', sun: [1240, 190] },
    acequia: { sky: ['#1d63ad', '#55a6dc', '#a9dcee', '#ffeec4', '#ffcf9e'], far: '#6f87c4', sun: [1300, 170] },
    chacra:  { sky: ['#2a6fb8', '#64b2e0', '#b8e3ef', '#fff0c8', '#ffd8a8'], far: '#7b8fcc', sun: [300, 170] },
    camino:  { sky: ['#1b5aa3', '#4f9ad6', '#a4d6ec', '#ffdca0', '#ff9f80'], far: '#8a7fc0', sun: [1180, 200] },
    tanque:  { sky: ['#245fae', '#5aa5da', '#aedbec', '#f6ecc8', '#f4c7a0'], far: '#768ac6', sun: [260, 190] },
    casa:    { sky: ['#3a4fa8', '#7a78c8', '#c79bd0', '#ffc6a8', '#ffd98e'], far: '#8f78b8', sun: [1250, 230] },
    cofre:   { sky: ['#232f7a', '#5a4ea8', '#c06fa8', '#ff9a7a', '#ffd27a'], far: '#7a5aa0', sun: [800, 300] }
  };

  /* Volcán nevado (inspirado en el Pichincha) con cara iluminada y de sombra */
  function volcano(cx, base, h, w) {
    const L = cx - w / 2, R = cx + w / 2, top = base - h;
    return `<g class="volcano">
      <path d="M${L} ${base} C ${L + w * .22} ${base - h * .35}, ${cx - w * .14} ${top + 30}, ${cx - 40} ${top + 6} L ${cx - 14} ${top + 18} L ${cx + 10} ${top} C ${cx + w * .16} ${top + 40}, ${R - w * .2} ${base - h * .3}, ${R} ${base} Z" fill="url(#volLit)"/>
      <path d="M${cx + 10} ${top} C ${cx + w * .16} ${top + 40}, ${R - w * .2} ${base - h * .3}, ${R} ${base} L ${cx + 40} ${base} C ${cx + 30} ${base - h * .4}, ${cx + 20} ${top + 80}, ${cx + 10} ${top} Z" fill="#3c4f6e" opacity=".35"/>
      <path d="M${cx - 40} ${top + 6} L ${cx - 14} ${top + 18} L ${cx + 10} ${top} C ${cx + 40} ${top + 26}, ${cx + 70} ${top + 60}, ${cx + 96} ${top + 92} q -18 -6 -26 8 q -14 -22 -30 -4 q -10 -26 -28 -10 q -16 -18 -30 2 q -14 -16 -28 4 q -12 -14 -26 0 q -10 -20 -26 -2 q -6 -10 -16 -6 C ${cx - 90} ${top + 60}, ${cx - 62} ${top + 26}, ${cx - 40} ${top + 6} Z" fill="#f7fbff"/>
      <path d="M${cx + 10} ${top} C ${cx + 40} ${top + 26}, ${cx + 70} ${top + 60}, ${cx + 96} ${top + 92} q -18 -6 -26 8 q -14 -22 -30 -4 q -10 -26 -28 -10 C ${cx + 20} ${top + 50}, ${cx + 16} ${top + 20}, ${cx + 10} ${top} Z" fill="#c5d6ee"/>
    </g>`;
  }

  /* Cóndor andino planeando, con aleteo suave */
  function condor(y, dur, delay, s) {
    return `<g class="condor" style="animation-duration:${dur}s;animation-delay:${delay}s"><g transform="translate(-160 ${y}) scale(${s})">
      <g class="wing wing--l"><path d="M0 0 C -30 -16, -70 -14, -96 -4 l -8 6 l 10 -1 l -6 6 l 11 -3 l -4 6 C -50 8, -20 6, 0 4 Z" fill="#1d1a1c"/><path d="M-60 -2 C -70 0 -80 2 -90 4" stroke="#e9e4dc" stroke-width="3"/></g>
      <g class="wing wing--r"><path d="M0 0 C 30 -16, 70 -14, 96 -4 l 8 6 l -10 -1 l 6 6 l -11 -3 l 4 6 C 50 8, 20 6, 0 4 Z" fill="#1d1a1c"/><path d="M60 -2 C 70 0 80 2 90 4" stroke="#e9e4dc" stroke-width="3"/></g>
      <ellipse cx="0" cy="2" rx="14" ry="7" fill="#262224"/><circle cx="15" cy="-1" r="5" fill="#f4f0ea"/><circle cx="20" cy="-2" r="3.5" fill="#c98a7a"/>
    </g></g>`;
  }

  function waterfall(x, y1, y2) {
    return `<g class="waterfall">
      <path d="M${x - 14} ${y1} Q ${x - 18} ${(y1 + y2) / 2} ${x - 22} ${y2} H ${x + 22} Q ${x + 18} ${(y1 + y2) / 2} ${x + 14} ${y1} Z" fill="#cdeefa" opacity=".9"/>
      ${[-10, -2, 6, 13].map((dx, i) => `<path class="fall" style="animation-delay:${-i * .3}s" d="M${x + dx} ${y1} L ${x + dx * 1.4} ${y2}" stroke="#ffffff" stroke-width="3" stroke-dasharray="14 22" stroke-linecap="round"/>`).join('')}
      <ellipse class="foam" cx="${x}" cy="${y2 + 4}" rx="40" ry="10" fill="#ffffff" opacity=".85"/>
    </g>`;
  }

  function rainbow(cx, cy, r) {
    return `<g class="rainbow" opacity=".55">${['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].map((c, i) =>
      `<path d="M${cx - r + i * 12} ${cy} A ${r - i * 12} ${r - i * 12} 0 0 1 ${cx + r - i * 12} ${cy}" stroke="${c}" stroke-width="12" fill="none"/>`).join('')}</g>`;
  }

  /* Flores silvestres del páramo en primer plano */
  function wildflowers(seed, n = 70) {
    const r = rng(seed), cols = ['#ffd43b', '#f06595', '#cc5de8', '#ff922b', '#ffffff', '#e64980', '#fab005'];
    return Array.from({ length: n }, () => {
      const x = r() * 1600, y = 850 + r() * 50, c = cols[Math.floor(r() * cols.length)], sz = 3 + r() * 4;
      return `<g class="flower" style="animation-delay:${(-r() * 4).toFixed(2)}s"><path d="M${x.toFixed(0)} ${y + 18} q2 -10 0 -18" stroke="#3f7a3a" stroke-width="2" fill="none"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${sz.toFixed(1)}" fill="${c}"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(sz / 2.6).toFixed(1)}" fill="#fff3bf"/></g>`;
    }).join('');
  }

  function build(name) {
    const P = SKIES[name] || SKIES.valle, sky = P.sky, [sx, sy] = P.sun;
    const props = (SCENE_PROPS[name] || SCENE_PROPS.valle)();
    const r = rng(name.length * 97);
    // Mosaico de chacras de colores (quinua, chocho en flor, trigo, pastos)
    const fieldCols = ['#9bc25a', '#c7d36a', '#e8c35a', '#b07ac4', '#7fb24f', '#d9a441', '#5f9d48', '#e3a0b8', '#a9cf6b'];
    const fields = Array.from({ length: 22 }, (_, i) => {
      const x = -40 + (i % 11) * 150 + r() * 40, y = 470 + Math.floor(i / 11) * 52 + r() * 30, w = 110 + r() * 80;
      const c = fieldCols[Math.floor(r() * fieldCols.length)];
      return `<g><path d="M${x} ${y} l${w} ${-14 + r() * 12} l26 34 l${-w} 10 z" fill="${c}"/><path d="M${x + 8} ${y + 8} l${w - 8} -10 M${x + 14} ${y + 18} l${w - 6} -10" stroke="#00000018" stroke-width="2"/></g>`;
    }).join('');

    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Paisaje de Lloa">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${[0, .3, .55, .78, 1][i]}" stop-color="${c}"/>`).join('')}</linearGradient>
        <radialGradient id="sun"><stop offset="0" stop-color="#fffbe6"/><stop offset=".3" stop-color="#ffe7a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient>
        <radialGradient id="glow"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
        <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.far}"/><stop offset="1" stop-color="#b9c8e0"/></linearGradient>
        <linearGradient id="volLit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a7a8c6"/><stop offset=".45" stop-color="#7f9a7a"/><stop offset="1" stop-color="#4f7d55"/></linearGradient>
        <linearGradient id="mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fa07a"/><stop offset=".5" stop-color="#3f8a5a"/><stop offset="1" stop-color="#2f6f46"/></linearGradient>
        <linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc456"/><stop offset="1" stop-color="#4f9a3e"/></linearGradient>
        <linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fae45"/><stop offset="1" stop-color="#3d7d34"/></linearGradient>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset=".6" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
        <pattern id="adobe" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 h24 M12 0 v12" stroke="#8a5a3b" stroke-width="1"/></pattern>
        <pattern id="wood" width="40" height="10" patternUnits="userSpaceOnUse"><path d="M0 9 h40" stroke="#5b3a24" stroke-width="2"/></pattern>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#sky)"/>
      <g class="layer" data-depth="3">
        <g class="rays" style="transform-origin:${sx}px ${sy}px">${Array.from({ length: 12 }, (_, i) => `<path d="M${sx} ${sy} L${sx + Math.cos(i / 12 * 6.283) * 1400} ${sy + Math.sin(i / 12 * 6.283) * 1400} L${sx + Math.cos((i + .35) / 12 * 6.283) * 1400} ${sy + Math.sin((i + .35) / 12 * 6.283) * 1400} Z" fill="#fff6d0" opacity=".09"/>`).join('')}</g>
        <circle cx="${sx}" cy="${sy}" r="210" fill="url(#sun)"/><circle cx="${sx}" cy="${sy}" r="56" fill="#fff8dc"/>
      </g>
      <g class="clouds clouds--high" opacity=".7">${cloud(-200, 80, .6, 160, -40)}${cloud(-200, 140, .45, 140, -100)}</g>
      <g class="layer" data-depth="6">
        <path d="M0 430 L90 330 L150 360 L240 250 L300 290 L380 210 L450 280 L520 240 L600 330 L700 280 L800 340 L900 260 L980 300 L1060 200 L1140 270 L1220 230 L1320 300 L1420 250 L1520 320 L1600 280 V900 H0 Z" fill="url(#far)"/>
        <path d="M240 250 L262 270 L250 268 L236 282 L226 266 Z M380 210 L404 236 L390 234 L378 248 L366 232 Z M1060 200 L1086 226 L1072 224 L1060 240 L1046 224 Z M1220 230 L1240 250 L1226 250 L1212 260 L1204 248 Z" fill="#f4f8ff" opacity=".9"/>
      </g>
      <g class="layer" data-depth="10">${volcano(620, 520, 380, 760)}</g>
      ${condor(250, 46, -8, 1)}${condor(320, 60, -34, .6)}
      <g class="clouds">${cloud(-200, 300, 1.2, 110, -20)}${cloud(-200, 380, .9, 90, -60)}${cloud(-200, 250, .7, 130, -95)}</g>
      <rect class="mist" y="380" width="${W}" height="180" fill="url(#mist)"/>
      <g class="layer" data-depth="16">
        <path d="M0 520 C 160 440, 300 430, 420 470 C 520 500, 600 470, 700 480 C 880 500, 980 420, 1120 400 C 1260 380, 1420 430, 1600 450 V900 H0 Z" fill="url(#mid)"/>
        <path d="M1120 400 C 1180 392 1240 396 1300 410 L1220 470 Z" fill="#ffffff" opacity=".12"/>
        ${waterfall(1215, 420, 520)}
      </g>
      <g class="layer" data-depth="26">
        <path d="M0 570 C 260 500, 520 540, 760 520 S 1260 500, 1600 540 V900 H0 Z" fill="url(#near)"/>
        <path d="M0 570 C 260 500, 520 540, 760 520 S 1260 500, 1600 540" stroke="#d7f08a" stroke-width="4" fill="none" opacity=".5"/>
        ${fields}
      </g>
      ${name === 'cofre' ? rainbow(800, 560, 520) : ''}
      <g class="layer" data-depth="40">
        <path d="M0 640 C 300 600, 700 640, 1000 620 S 1400 600, 1600 630 V900 H0 Z" fill="url(#front)"/>
        ${props}
      </g>
      <g class="layer" data-depth="56">
        <path d="M0 860 C 300 830, 700 870, 1000 850 S 1400 830, 1600 860 V900 H0 Z" fill="#3f7d34"/>
        ${Array.from({ length: 40 }, (_, i) => `<path class="blade" style="animation-delay:${(-i * 0.37).toFixed(2)}s" d="M${i * 41 + 10} 900 q4 -30 ${i % 2 ? 10 : -8} -${40 + (i * 13) % 30}" stroke="#2f6a2c" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}
        ${wildflowers(name.length * 31)}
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
