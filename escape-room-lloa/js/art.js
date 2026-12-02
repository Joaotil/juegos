/* =========================================================================
   ARTE — Ilustraciones SVG originales generadas por código.
   No se usan imágenes externas: todo funciona sin conexión.
   - Art.landscape(scene)  -> paisaje andino de Lloa por escenario
   - Art.portrait(key)     -> retrato animado de cada personaje
   - Art.map()             -> mapa del recorrido de la acequia
   ========================================================================= */

const Art = (() => {
  'use strict';

  /* Generador pseudoaleatorio con semilla: el paisaje sale igual siempre. */
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let uid = 0;

  /* Paletas por momento del día */
  const SKIES = {
    day:   { top: '#8fbcd0', mid: '#c9dfe2', low: '#efe4c8', sun: '#f3d27a', far: '#8aa6a6', far2: '#a7bcb6', mist: '#f4efe0' },
    dawn:  { top: '#9fb5c4', mid: '#e8c99c', low: '#f3dcae', sun: '#f6c768', far: '#9a9fa6', far2: '#b9b2a8', mist: '#f6e6c8' },
    dusk:  { top: '#3e5068', mid: '#8a7f86', low: '#d9a56e', sun: '#e9a85a', far: '#5e6a78', far2: '#7c8088', mist: '#c9b9a6' },
    gold:  { top: '#86b6cb', mid: '#d6e2d2', low: '#f4dfa6', sun: '#f5cf5f', far: '#86a49c', far2: '#a9bca8', mist: '#fbf1d6' }
  };

  const SCENES = {
    start:          { sky: 'day',  water: 'blocked' },
    story:          { sky: 'day',  water: 'blocked' },
    map:            { sky: 'day',  water: 'blocked' },
    historia:       { sky: 'day',  water: 'blocked', prop: 'terraces' },
    biologia:       { sky: 'day',  water: 'blocked', prop: 'bigQuinoa' },
    fisica:         { sky: 'day',  water: 'blocked', prop: 'cart' },
    matematicas:    { sky: 'day',  water: 'blocked', prop: 'gates' },
    emprendimiento: { sky: 'gold', water: 'blocked', prop: 'communal' },
    ingles:         { sky: 'dusk', water: 'blocked', prop: 'lantern' },
    final:          { sky: 'dawn', water: 'blocked' },
    victory:        { sky: 'gold', water: 'flow', prop: 'birds' }
  };

  /* ---------------------------------------------------------- piezas */
  function cloud(x, y, s, dur, delay) {
    return `<g class="cloud" style="animation-duration:${dur}s;animation-delay:${delay}s">
      <g transform="translate(${x} ${y}) scale(${s})" opacity=".92">
        <ellipse cx="0" cy="0" rx="90" ry="26" fill="#fffaf0"/>
        <ellipse cx="-38" cy="-14" rx="42" ry="28" fill="#fffaf0"/>
        <ellipse cx="22" cy="-24" rx="50" ry="34" fill="#fffdf6"/>
        <ellipse cx="66" cy="-6" rx="34" ry="22" fill="#fffaf0"/>
        <ellipse cx="0" cy="8" rx="96" ry="14" fill="#e9e3d3" opacity=".7"/>
      </g></g>`;
  }

  function quinoa(x, y, h, color, r, cls = 'sway') {
    const lean = (r() - 0.5) * 10;
    const tx = x + lean, ty = y - h;
    const dur = (4 + r() * 3).toFixed(2), del = (-r() * 6).toFixed(2);
    let leaves = '';
    for (let i = 1; i <= 3; i++) {
      const ly = y - h * (0.22 * i);
      const side = i % 2 ? 1 : -1;
      leaves += `<path d="M${x + lean * (i / 4)} ${ly} q${side * h * 0.16} ${-h * 0.05} ${side * h * 0.2} ${-h * 0.14} q${-side * h * 0.1} ${h * 0.02} ${-side * h * 0.2} ${h * 0.14}z" fill="#7d9a48"/>`;
    }
    let pan = '';
    const n = 9;
    for (let i = 0; i < n; i++) {
      const py = ty + (i / n) * h * 0.34;
      const w = (1 - Math.abs(i / n - 0.45)) * h * 0.075;
      pan += `<circle cx="${tx + (r() - 0.5) * w * 1.6}" cy="${py}" r="${w * (0.75 + r() * 0.4)}" fill="${color}"/>`;
    }
    return `<g class="${cls}" style="animation-duration:${dur}s;animation-delay:${del}s">
      <path d="M${x} ${y} Q${x + lean * 0.3} ${y - h * 0.5} ${tx} ${ty + h * 0.05}" stroke="#6b7a3a" stroke-width="${Math.max(2, h * 0.025)}" fill="none" stroke-linecap="round"/>
      ${leaves}${pan}
      <circle cx="${tx - h * 0.02}" cy="${ty + h * 0.06}" r="${h * 0.03}" fill="#fff6d8" opacity=".35"/>
    </g>`;
  }

  function eucalyptus(x, y, h, r) {
    const dur = (6 + r() * 3).toFixed(2), del = (-r() * 6).toFixed(2);
    let f = '';
    for (let i = 0; i < 7; i++) {
      const fy = y - h * (0.35 + i * 0.09);
      const fx = x + (r() - 0.5) * h * 0.16;
      f += `<ellipse cx="${fx}" cy="${fy}" rx="${h * (0.11 - i * 0.008)}" ry="${h * 0.075}" fill="${i % 2 ? '#3f5f36' : '#4d6f3f'}"/>`;
    }
    return `<g class="sway sway-slow" style="animation-duration:${dur}s;animation-delay:${del}s">
      <path d="M${x - 4} ${y} L${x - 2} ${y - h * 0.8} L${x + 2} ${y - h * 0.8} L${x + 5} ${y}z" fill="#8a6a4a"/>
      ${f}</g>`;
  }

  function house(x, y, s, lit) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-46" y="-48" width="92" height="48" fill="#e8dbbd"/>
      <rect x="-46" y="-48" width="92" height="48" fill="url(#adobe)" opacity=".35"/>
      <path d="M-58 -46 L0 -84 L58 -46 Z" fill="#a5563a"/>
      <path d="M-58 -46 L0 -84 L58 -46" stroke="#7e3e28" stroke-width="3" fill="none"/>
      <path d="M-50 -52 L0 -80 M50 -52 L0 -80" stroke="#bf6c4a" stroke-width="2" opacity=".6"/>
      <rect x="-10" y="-30" width="20" height="30" rx="2" fill="#6e4a2e"/>
      <rect x="-36" y="-36" width="16" height="14" fill="${lit ? '#f6cf72' : '#5a6f78'}"/>
      <rect x="20" y="-36" width="16" height="14" fill="${lit ? '#f6cf72' : '#5a6f78'}"/>
      <rect x="22" y="-92" width="10" height="20" fill="#8c5a40"/>
      <g class="smoke"><circle cx="27" cy="-100" r="6" fill="#efe8dc" opacity=".7"/><circle cx="33" cy="-114" r="8" fill="#efe8dc" opacity=".5"/><circle cx="29" cy="-130" r="10" fill="#efe8dc" opacity=".3"/></g>
    </g>`;
  }

  function rocksPile(x, y) {
    return `<g class="block-pile">
      <ellipse cx="${x}" cy="${y + 6}" rx="64" ry="12" fill="#5d4630" opacity=".5"/>
      <ellipse cx="${x - 28}" cy="${y - 4}" rx="22" ry="15" fill="#8c8a80"/>
      <ellipse cx="${x + 6}" cy="${y - 10}" rx="26" ry="18" fill="#a19e92"/>
      <ellipse cx="${x + 34}" cy="${y - 2}" rx="18" ry="12" fill="#7f7c72"/>
      <ellipse cx="${x - 4}" cy="${y + 2}" rx="40" ry="9" fill="#9a7650"/>
      <rect x="${x - 12}" y="${y - 30}" width="16" height="10" rx="2" fill="#c9604a" transform="rotate(-18 ${x} ${y})"/>
      <rect x="${x + 22}" y="${y - 22}" width="12" height="8" rx="2" fill="#e6e0d0" transform="rotate(12 ${x} ${y})"/>
      <path d="M${x - 46} ${y - 12} q8 -10 16 0 q-8 6 -16 0z" fill="#9d8a3c"/>
      <path d="M${x + 40} ${y - 16} q8 -10 16 0 q-8 6 -16 0z" fill="#8a7a30"/>
    </g>`;
  }

  /* ---------------------------------------------------------- props */
  const PROPS = {
    terraces() {
      let s = '<g>';
      for (let i = 0; i < 5; i++) {
        const y = 560 + i * 34, x = 20 + i * 18, w = 420 - i * 36;
        s += `<path d="M${x} ${y} h${w} l10 -26 h${-w} z" fill="${i % 2 ? '#7e9a4f' : '#6d8a45'}"/>
              <rect x="${x}" y="${y}" width="${w}" height="12" fill="#a39a86"/>
              <path d="M${x} ${y + 6} h${w}" stroke="#7c7466" stroke-dasharray="14 6" stroke-width="12" opacity=".45"/>`;
      }
      s += `<path d="M470 520 L470 720" stroke="#8d8576" stroke-width="22"/>
            <path d="M470 520 L470 720" stroke="#6fa9c4" stroke-width="10" class="flow" stroke-dasharray="14 18"/>
            <path d="M448 520 h44 v-40 h-44z" fill="#a39a86"/><path d="M448 480 l22 -18 l22 18z" fill="#8d8576"/>`;
      return s + '</g>';
    },
    bigQuinoa(r) {
      let s = '';
      const cols = ['#c9822f', '#a8423a', '#d9b44a', '#b86a2c'];
      for (let i = 0; i < 6; i++) s += quinoa(40 + i * 70, 920, 240 + r() * 90, cols[i % 4], r);
      for (let i = 0; i < 6; i++) s += quinoa(1220 + i * 70, 920, 240 + r() * 90, cols[(i + 2) % 4], r);
      s += `<g class="butterfly"><path d="M0 0 q-14 -16 -18 0 q4 10 18 0 q14 -16 18 0 q-4 10 -18 0z" fill="#e8b94a"/></g>`;
      return s;
    },
    cart() {
      return `<g transform="translate(1080 800)">
        <ellipse cx="80" cy="64" rx="120" ry="12" fill="#3b4f25" opacity=".4"/>
        <rect x="0" y="0" width="170" height="40" rx="4" fill="#9a6a3e"/>
        <path d="M0 14 h170 M0 28 h170" stroke="#7c5230" stroke-width="3"/>
        <circle cx="34" cy="50" r="18" fill="#5c3d22"/><circle cx="34" cy="50" r="7" fill="#c49a62"/>
        <circle cx="136" cy="50" r="18" fill="#5c3d22"/><circle cx="136" cy="50" r="7" fill="#c49a62"/>
        <rect x="14" y="-46" width="24" height="46" rx="8" fill="#8cc3dc" opacity=".9"/><rect x="18" y="-56" width="16" height="12" fill="#3f6f86"/>
        <rect x="52" y="-56" width="26" height="56" rx="8" fill="#7ab4d0" opacity=".9"/><rect x="57" y="-66" width="16" height="12" fill="#3f6f86"/>
        <rect x="92" y="-66" width="30" height="66" rx="9" fill="#6aa6c4" opacity=".9"/><rect x="99" y="-76" width="16" height="12" fill="#3f6f86"/>
        <rect x="134" y="-50" width="26" height="50" rx="8" fill="#82bcd6" opacity=".9"/><rect x="139" y="-60" width="16" height="12" fill="#3f6f86"/>
        <path d="M0 18 C -60 10 -90 30 -150 20" stroke="#d8c39a" stroke-width="4" fill="none"/>
        <rect x="-190" y="6" width="44" height="26" rx="6" fill="#d9a93a"/><rect x="-184" y="11" width="28" height="14" rx="2" fill="#2f4a2b"/>
        <text x="-170" y="22" font-size="10" fill="#c9f0a0" text-anchor="middle" font-family="monospace">5,49</text>
      </g>`;
    },
    gates() {
      let s = '';
      [[420, 712], [800, 724], [1140, 712]].forEach(([x, y], i) => {
        s += `<g transform="translate(${x} ${y})">
          <rect x="-8" y="-70" width="10" height="80" fill="#6e4a2e"/><rect x="30" y="-70" width="10" height="80" fill="#6e4a2e"/>
          <rect x="-12" y="-76" width="56" height="10" fill="#8a5c38"/>
          <rect x="2" y="${i === 0 ? -64 : -20}" width="28" height="34" fill="#b0834f" stroke="#6e4a2e" stroke-width="3"/>
          <circle cx="16" cy="-82" r="7" fill="#d9a93a"/></g>`;
      });
      s += `<g transform="translate(1330 760)">
        <rect x="0" y="-90" width="150" height="100" rx="8" fill="#b8b2a2"/>
        <rect x="10" y="-60" width="130" height="62" fill="#6fa9c4"/>
        <path d="M10 -60 q32 -8 65 0 t65 0" fill="none" stroke="#bfe0ee" stroke-width="3" class="ripple"/>
        <text x="75" y="-70" font-size="16" fill="#3b2a1a" text-anchor="middle" font-family="Georgia,serif">Q = V / t</text></g>`;
      return s;
    },
    communal() {
      return `<g transform="translate(980 760)">
        <rect x="-130" y="-110" width="260" height="110" fill="#eadcbc"/>
        <path d="M-150 -108 L0 -170 L150 -108Z" fill="#a5563a"/>
        <rect x="-26" y="-70" width="52" height="70" fill="#6e4a2e"/>
        <rect x="-110" y="-80" width="50" height="34" fill="#f2cf78"/><rect x="60" y="-80" width="50" height="34" fill="#f2cf78"/>
        <rect x="-70" y="-148" width="140" height="26" rx="4" fill="#2f4a2b"/>
        <text x="0" y="-130" font-size="15" fill="#f4ecd8" text-anchor="middle" font-family="Georgia,serif">CASA COMUNAL</text>
      </g>
      <g transform="translate(1240 790)">
        <rect x="-4" y="-10" width="8" height="70" fill="#6e4a2e"/>
        <rect x="-70" y="-90" width="140" height="90" fill="#9a6a3e"/>
        <rect x="-62" y="-82" width="58" height="36" fill="#f4ecd8" transform="rotate(-3)"/>
        <rect x="4" y="-80" width="56" height="44" fill="#e6d6b4" transform="rotate(4)"/>
        <rect x="-50" y="-36" width="70" height="28" fill="#f4ecd8" transform="rotate(2)"/>
        <circle cx="-34" cy="-80" r="4" fill="#c9604a"/><circle cx="32" cy="-78" r="4" fill="#c9604a"/></g>`;
    },
    lantern() {
      let stars = '';
      const r = rng(77);
      for (let i = 0; i < 50; i++) stars += `<circle class="star" style="animation-delay:${(-r() * 4).toFixed(2)}s" cx="${r() * 1600}" cy="${r() * 260}" r="${0.8 + r() * 1.6}" fill="#fff6dc"/>`;
      return `<g>${stars}</g>
        <g transform="translate(1180 800)">
          <ellipse cx="0" cy="0" rx="140" ry="40" fill="#f6c768" opacity=".18" class="glow"/>
          <rect x="-4" y="-120" width="8" height="120" fill="#4a3020"/>
          <rect x="-18" y="-152" width="36" height="40" rx="6" fill="#3b2a1a"/>
          <rect x="-12" y="-146" width="24" height="28" rx="4" fill="#f6c768" class="flame"/>
        </g>
        <g transform="translate(1310 840) rotate(-8)">
          <rect x="0" y="0" width="90" height="58" rx="4" fill="#efe4c8" stroke="#a5563a" stroke-width="2"/>
          <path d="M0 0 L45 32 L90 0" fill="none" stroke="#a5563a" stroke-width="2"/>
          <circle cx="45" cy="32" r="8" fill="#a8423a"/></g>`;
    },
    birds() {
      let s = '';
      for (let i = 0; i < 4; i++) {
        s += `<g class="bird" style="animation-delay:${-i * 3}s;animation-duration:${22 + i * 3}s">
          <path transform="translate(0 ${140 + i * 38}) scale(${1.2 - i * 0.15})" d="M0 0 q14 -12 28 0 q14 -12 28 0" stroke="#3b3a36" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
      }
      return s;
    }
  };

  /* ---------------------------------------------------------- paisaje */
  function landscape(name) {
    const sc = SCENES[name] || SCENES.start;
    const k = SKIES[sc.sky];
    const r = rng(1234);
    const id = 'ls' + (++uid);
    const flow = sc.water === 'flow';

    // Nubes
    let clouds = '';
    for (let i = 0; i < 6; i++) clouds += cloud(0, 70 + r() * 170, 0.6 + r() * 0.8, 70 + r() * 60, -r() * 120);

    // Parcelas (mosaico agrícola) en la colina media
    const patchCols = ['#8fa95c', '#a8b86d', '#c9b98a', '#7e9a4f', '#b9a16a', '#9cae63', '#a65a3e', '#d0b35a'];
    let patches = '';
    for (let row = 0; row < 4; row++) {
      let x = -40;
      while (x < 1640) {
        const w = 120 + r() * 160;
        const y0 = 520 + row * 42, y1 = y0 + 42;
        const sk = (r() - 0.5) * 40;
        patches += `<path d="M${x} ${y0} L${x + w} ${y0 + sk * 0.2} L${x + w + sk} ${y1} L${x + sk} ${y1}Z" fill="${patchCols[Math.floor(r() * patchCols.length)]}" stroke="#6b7a3a" stroke-opacity=".35"/>`;
        x += w;
      }
    }

    // Quinua del primer plano
    const qCols = ['#c9822f', '#a8423a', '#d9b44a', '#b86a2c', '#9e5a2a'];
    let back = '', front = '';
    for (let i = 0; i < 34; i++) back += quinoa(20 + i * 48 + r() * 18, 840 + r() * 14, 70 + r() * 40, qCols[i % 5], r);
    for (let i = 0; i < 22; i++) front += quinoa(-10 + i * 76 + r() * 20, 905 + r() * 10, 120 + r() * 60, qCols[(i + 2) % 5], r);

    // Flores
    let flowers = '';
    for (let i = 0; i < 40; i++) flowers += `<circle cx="${r() * 1600}" cy="${770 + r() * 40}" r="${2 + r() * 2.5}" fill="${['#f4ecd8', '#e8b94a', '#d07a5a', '#c9a0c0'][i % 4]}"/>`;

    // Acequia
    const canal = 'M-40 742 C 260 700, 520 790, 800 748 S 1300 712, 1660 770';
    const clipW = flow ? 1700 : 760;

    return `<svg class="landscape" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${k.top}"/><stop offset=".55" stop-color="${k.mid}"/><stop offset="1" stop-color="${k.low}"/>
        </linearGradient>
        <radialGradient id="${id}sun"><stop offset="0" stop-color="${k.sun}" stop-opacity=".9"/><stop offset="1" stop-color="${k.sun}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.mist}" stop-opacity="0"/><stop offset=".5" stop-color="${k.mist}" stop-opacity=".7"/><stop offset="1" stop-color="${k.mist}" stop-opacity="0"/></linearGradient>
        <pattern id="adobe" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M0 10h16M8 0v5M0 5h16" stroke="#b49a72" stroke-width="1"/></pattern>
        <clipPath id="${id}hill"><path d="M0 540 Q200 500 420 525 T860 520 T1300 505 T1600 520 L1600 900 L0 900Z"/></clipPath>
        <clipPath id="${id}wc"><rect x="-60" y="600" width="${clipW}" height="300"/></clipPath>
      </defs>

      <rect width="1600" height="900" fill="url(#${id}sky)"/>
      <circle cx="1250" cy="190" r="190" fill="url(#${id}sun)"/>
      <circle cx="1250" cy="190" r="56" fill="${k.sun}"/>
      ${clouds}

      <!-- cordillera lejana -->
      <path d="M0 520 L90 450 L170 480 L260 400 L360 460 L450 420 L560 470 L640 430 L700 470 L1290 470 L1360 420 L1450 450 L1520 400 L1600 440 L1600 600 L0 600Z" fill="${k.far2}"/>
      <!-- volcán Pichincha -->
      <path d="M620 560 L900 262 Q935 236 965 246 Q992 232 1020 252 L1310 560Z" fill="${k.far}"/>
      <path d="M870 296 L900 262 Q935 236 965 246 Q992 232 1020 252 L1052 288 L1030 300 L1006 282 L984 304 L958 284 L930 306 L902 286Z" fill="#f2f0e8"/>
      <rect class="mist" x="-200" y="380" width="2000" height="180" fill="url(#${id}mist)"/>

      <!-- colinas medias con parcelas -->
      <path d="M0 540 Q200 500 420 525 T860 520 T1300 505 T1600 520 L1600 900 L0 900Z" fill="#7d9a55"/>
      <g clip-path="url(#${id}hill)">${patches}</g>
      ${eucalyptus(120, 610, 190, r)}${eucalyptus(1470, 600, 210, r)}${eucalyptus(1540, 620, 150, r)}
      ${house(300, 640, 1, sc.sky === 'dusk')}${house(1330, 640, 0.8, sc.sky === 'dusk')}

      <!-- colina cercana -->
      <path d="M0 680 Q300 640 640 672 T1240 660 T1600 680 L1600 900 L0 900Z" fill="#5f7f3e"/>

      <!-- acequia -->
      <path d="${canal}" stroke="#6e5034" stroke-width="40" fill="none" stroke-linecap="round"/>
      <path d="${canal}" stroke="#9b7a52" stroke-width="28" fill="none" stroke-linecap="round"/>
      <g clip-path="url(#${id}wc)">
        <path d="${canal}" stroke="#4f8eae" stroke-width="20" fill="none"/>
        <path d="${canal}" class="flow" stroke="#bfe3f0" stroke-width="6" fill="none" stroke-dasharray="26 30" stroke-linecap="round" opacity=".85"/>
      </g>
      ${flow ? '' : rocksPile(776, 740)}

      ${sc.prop === 'terraces' ? PROPS.terraces() : ''}
      ${back}
      <path d="M0 860 Q400 830 800 850 T1600 845 L1600 900 L0 900Z" fill="#4a6a30"/>
      ${flowers}
      ${sc.prop && sc.prop !== 'terraces' ? PROPS[sc.prop](r) : ''}
      ${front}
    </svg>`;
  }

  /* ---------------------------------------------------------- retratos */
  function face(skin, extra = '') {
    return `<g class="pt-head">
      <ellipse cx="36" cy="58" rx="5" ry="7" fill="${skin}"/><ellipse cx="84" cy="58" rx="5" ry="7" fill="${skin}"/>
      <ellipse cx="60" cy="56" rx="24" ry="27" fill="${skin}"/>
      <g class="eyes"><ellipse cx="51" cy="55" rx="3" ry="3.6" fill="#2b1d14"/><ellipse cx="69" cy="55" rx="3" ry="3.6" fill="#2b1d14"/></g>
      <path d="M46 48 q5 -3 10 0 M64 48 q5 -3 10 0" stroke="#3b2618" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M58 58 q2 5 -1 7" stroke="#8a5434" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path class="mouth" d="M53 70 q7 5 14 0" stroke="#5a2e1e" stroke-width="2.6" fill="#7a3a28" stroke-linecap="round"/>
      <ellipse cx="45" cy="64" rx="4" ry="2.5" fill="#d0705a" opacity=".35"/><ellipse cx="75" cy="64" rx="4" ry="2.5" fill="#d0705a" opacity=".35"/>
      ${extra}</g>`;
  }

  const PORTRAITS = {
    killa: () => `
      <path class="pt-body" d="M18 120 Q22 88 60 84 Q98 88 102 120Z" fill="#9c3b2a"/>
      <path d="M24 104 h72 M21 112 h78" stroke="#d9a93a" stroke-width="3"/>
      <path d="M50 84 L60 98 L70 84" fill="#e6d6b4"/>
      ${face('#b0754a', `<path d="M50 64 q10 6 20 0 q-4 4 -10 4 q-6 0 -10 -4z" fill="#3b2618"/>`)}
      <ellipse cx="60" cy="34" rx="40" ry="8" fill="#6e4a2e"/>
      <path d="M40 34 Q40 12 60 12 Q80 12 80 34Z" fill="#7c5434"/>
      <rect x="40" y="27" width="40" height="5" fill="#2f2015"/>`,
    inti: () => `
      <path class="pt-body" d="M20 120 Q24 88 60 84 Q96 88 100 120Z" fill="#efe4c8"/>
      <path d="M20 120 Q24 90 42 86 L46 120Z M100 120 Q96 90 78 86 L74 120Z" fill="#5d7a3a"/>
      ${face('#c08656')}
      <path d="M34 50 Q34 20 60 20 Q86 20 86 50 L86 56 Q80 52 80 46 L40 46 Q40 52 34 56Z" fill="#a8423a"/>
      <path d="M36 38 h48" stroke="#d9a93a" stroke-width="5"/><path d="M38 30 h44" stroke="#2f4a2b" stroke-width="3" stroke-dasharray="4 3"/>
      <path d="M34 56 v14 M86 56 v14" stroke="#a8423a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="60" cy="16" r="6" fill="#d9a93a"/>`,
    sisa: () => `
      <path class="pt-body" d="M16 120 Q20 86 60 82 Q100 86 104 120Z" fill="#2f4f6b"/>
      <path d="M30 100 h60" stroke="#9bb36b" stroke-width="3"/>
      <rect x="62" y="98" width="30" height="22" rx="2" fill="#7c5434" transform="rotate(-8 77 109)"/>
      <path d="M66 102 h20" stroke="#e6d6b4" stroke-width="2" transform="rotate(-8 77 109)"/>
      ${face('#a86f45', `<path d="M36 50 v10 M84 50 v10" stroke="#9a948a" stroke-width="4" stroke-linecap="round"/>`)}
      <ellipse cx="60" cy="33" rx="34" ry="6" fill="#1f1f1f"/>
      <path d="M42 33 Q42 14 60 13 Q78 14 78 33Z" fill="#2a2a2a"/>
      <rect x="42" y="25" width="36" height="5" fill="#d9a93a"/>
      <path d="M72 25 q8 -10 4 -18" stroke="#a8423a" stroke-width="3" fill="none"/>`,
    yaku: () => `
      <defs><radialGradient id="ykg" cx=".35" cy=".35"><stop offset="0" stop-color="#d6f0fa"/><stop offset=".55" stop-color="#7fbfdc"/><stop offset="1" stop-color="#3e7fa0"/></radialGradient></defs>
      <g class="pt-head yaku-bob">
        <path d="M60 10 C60 10 98 56 98 78 A38 38 0 0 1 22 78 C22 56 60 10 60 10Z" fill="url(#ykg)" stroke="#2f6a88" stroke-width="2"/>
        <g class="eyes"><ellipse cx="48" cy="72" rx="7" ry="9" fill="#fff"/><ellipse cx="72" cy="72" rx="7" ry="9" fill="#fff"/>
        <circle cx="49" cy="74" r="4" fill="#173a4c"/><circle cx="73" cy="74" r="4" fill="#173a4c"/></g>
        <ellipse cx="40" cy="86" rx="5" ry="3" fill="#f2a0a0" opacity=".6"/><ellipse cx="80" cy="86" rx="5" ry="3" fill="#f2a0a0" opacity=".6"/>
        <path class="mouth" d="M52 90 q8 7 16 0" stroke="#173a4c" stroke-width="2.6" fill="#2b5d76" stroke-linecap="round"/>
        <ellipse cx="44" cy="44" rx="6" ry="12" fill="#fff" opacity=".55" transform="rotate(30 44 44)"/>
      </g>`,
    narr: () => `
      <circle cx="60" cy="62" r="46" fill="#d9a93a" opacity=".25"/>
      <g class="pt-head">
        <path d="M22 50 Q42 40 60 52 Q78 40 98 50 L98 92 Q78 82 60 94 Q42 82 22 92Z" fill="#f4ecd8" stroke="#7a5235" stroke-width="3"/>
        <path d="M60 52 V94" stroke="#7a5235" stroke-width="3"/>
        <path d="M30 60 q12 -5 24 0 M30 68 q12 -5 24 0 M30 76 q12 -5 24 0 M66 60 q12 -5 24 0 M66 68 q12 -5 24 0" stroke="#a89878" stroke-width="2" fill="none"/>
        <path d="M84 20 Q100 26 92 50 L88 52 Q90 34 84 20Z" fill="#6b7a3a"/><path d="M90 52 L86 66" stroke="#4a3020" stroke-width="2.5"/>
      </g>`,
    visit: () => `
      <path class="pt-body" d="M18 120 Q22 88 60 84 Q98 88 102 120Z" fill="#6b7a3a"/>
      <path d="M34 92 L40 120 M86 92 L80 120" stroke="#d9a93a" stroke-width="6"/>
      ${face('#b98058')}
      <path d="M36 44 Q36 24 60 24 Q84 24 84 44Z" fill="#2f4a2b"/>
      <path d="M60 42 Q86 40 98 46 Q86 50 60 46Z" fill="#2f4a2b"/>`
  };

  function portrait(key) {
    const k = PORTRAITS[key] ? key : 'narr';
    return `<svg class="portrait pt-${k}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="62" r="54" fill="#f4ecd8" opacity=".0"/>${PORTRAITS[k]()}</svg>`;
  }

  /* ---------------------------------------------------------- mapa */
  const MAP_PATH = 'M520 120 C 360 150, 170 210, 230 300 S 640 330, 760 400 S 560 500, 330 520 S 260 640, 520 660 S 840 640, 900 700';

  function map() {
    const r = rng(42);
    let patches = '';
    const cols = ['#8fa95c', '#a8b86d', '#c9b98a', '#7e9a4f', '#b9a16a', '#9cae63', '#a65a3e', '#d0b35a'];
    for (let i = 0; i < 46; i++) {
      const x = r() * 980, y = 170 + r() * 560, w = 60 + r() * 90, h = 30 + r() * 40, a = (r() - 0.5) * 30;
      patches += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${cols[i % cols.length]}" opacity=".55" transform="rotate(${a} ${x + w / 2} ${y + h / 2})"/>`;
    }
    let trees = '';
    for (let i = 0; i < 26; i++) {
      const x = r() * 1000, y = 190 + r() * 540;
      trees += `<g class="sway sway-slow" style="animation-delay:${(-r() * 5).toFixed(2)}s"><rect x="${x - 2}" y="${y}" width="4" height="12" fill="#7a5235"/><circle cx="${x}" cy="${y - 6}" r="${9 + r() * 5}" fill="${i % 2 ? '#3f5f36' : '#4d6f3f'}"/></g>`;
    }
    let qf = '';
    const qCols = ['#c9822f', '#a8423a', '#d9b44a', '#b86a2c'];
    for (let i = 0; i < 46; i++) qf += quinoa(780 + (i % 12) * 18 + r() * 6, 720 + Math.floor(i / 12) * 9, 22 + r() * 10, qCols[i % 4], r);

    return `<svg class="map-svg" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbcd0"/><stop offset="1" stop-color="#efe4c8"/></linearGradient>
        <linearGradient id="mland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d9a55"/><stop offset="1" stop-color="#5f7f3e"/></linearGradient>
        <mask id="mwmask"><path id="mwmaskpath" d="${MAP_PATH}" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round"/></mask>
      </defs>
      <rect width="1000" height="750" fill="url(#msky)"/>
      ${cloud(0, 60, 0.5, 80, -20)}${cloud(0, 100, 0.4, 100, -70)}
      <path d="M0 170 L120 110 L210 140 L330 70 L420 120 L470 40 Q500 22 530 34 L600 110 L700 80 L800 130 L900 90 L1000 140 L1000 200 L0 200Z" fill="#8aa6a6"/>
      <path d="M445 72 L470 40 Q500 22 530 34 L560 66 L540 74 L518 56 L496 76 L472 60Z" fill="#f2f0e8"/>
      <path d="M0 170 Q250 140 500 160 T1000 160 L1000 750 L0 750Z" fill="url(#mland)"/>
      ${patches}
      ${trees}
      <g transform="translate(140 600) scale(.55)">${house(0, 0, 1, false)}</g>
      <g transform="translate(880 600) scale(.5)">${house(0, 0, 1, false)}</g>
      <g transform="translate(650 250) scale(.45)">${house(0, 0, 1, false)}</g>
      ${qf}
      <text x="560" y="112" class="map-label">Vertiente</text>
      <text x="985" y="738" class="map-label" text-anchor="end">Campos de quinua</text>
      <circle cx="520" cy="120" r="16" fill="#6fa9c4" stroke="#3e7fa0" stroke-width="3"/>
      <path id="mapPath" d="${MAP_PATH}" stroke="#6e5034" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="${MAP_PATH}" stroke="#a88660" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path id="mapWater" d="${MAP_PATH}" stroke="#4f8eae" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="${MAP_PATH}" class="flow" mask="url(#mwmask)" stroke="#d2eef8" stroke-width="4" fill="none" stroke-dasharray="12 18" stroke-linecap="round"/>
    </svg>`;
  }

  return { landscape, portrait, map };
})();
