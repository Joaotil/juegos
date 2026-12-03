/* =========================================================================
   ARTE — Ilustraciones SVG originales generadas por código (sin imágenes
   externas, funciona sin conexión).
   - Art.landscape(scene)    paisaje andino de Lloa con luz y profundidad
   - Art.character(key)      personaje de cuerpo entero, animable por CSS
   - Art.portrait(key)       el mismo personaje recortado a la cabeza
   - Art.map()               mapa del recorrido de la acequia
   - Art.growPlant()         quinua que crece por etapas (Biología)
   - Art.spotPlant(variant)  quinuas para encontrar diferencias (Biología)
   - Art.icon(name)          iconos de los juegos
   ========================================================================= */

const Art = (() => {
  'use strict';

  /* Pseudoaleatorio con semilla: el paisaje sale siempre igual */
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let uid = 0;
  const nid = (p) => p + (++uid);

  const SKIES = {
    day:  { top: '#7fb3cc', mid: '#c4dde2', low: '#f1e2bf', sun: '#fbe08a', far: '#7f9ea3', far2: '#a3b9b3', mist: '#f6efdc', light: '#fff4d0' },
    dawn: { top: '#8aa6bd', mid: '#e9c79a', low: '#f6d9a6', sun: '#ffd27a', far: '#8e94a0', far2: '#b5ab9f', mist: '#f8e4c2', light: '#ffe0a8' },
    dusk: { top: '#34465f', mid: '#86798a', low: '#dca66e', sun: '#f2ad5e', far: '#56627a', far2: '#757a88', mist: '#c9b4a0', light: '#ffc98a' },
    gold: { top: '#78afc9', mid: '#d2e1d0', low: '#f6dd9e', sun: '#ffd45c', far: '#7e9f98', far2: '#a6bba5', mist: '#fcf0d0', light: '#fff0b8' }
  };
  const SCENES = {
    start: { sky: 'day', water: 'blocked' }, story: { sky: 'day', water: 'blocked' }, map: { sky: 'day', water: 'blocked' },
    historia: { sky: 'day', water: 'blocked', prop: 'terraces' }, biologia: { sky: 'day', water: 'blocked', prop: 'bigQuinoa' },
    fisica: { sky: 'day', water: 'blocked', prop: 'cart' }, matematicas: { sky: 'day', water: 'blocked', prop: 'gates' },
    emprendimiento: { sky: 'gold', water: 'blocked', prop: 'communal' }, ingles: { sky: 'dusk', water: 'blocked', prop: 'lantern' },
    final: { sky: 'dawn', water: 'blocked' }, victory: { sky: 'gold', water: 'flow', prop: 'birds' }
  };

  /* ------------------------------------------------------------ piezas */
  function cloud(x, y, s, dur, delay) {
    return `<g class="cloud" style="animation-duration:${dur}s;animation-delay:${delay}s"><g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="4" cy="16" rx="100" ry="16" fill="#9fb3bd" opacity=".25"/>
      <ellipse cx="0" cy="0" rx="92" ry="26" fill="url(#cloudG)"/>
      <ellipse cx="-40" cy="-14" rx="44" ry="30" fill="url(#cloudG)"/>
      <ellipse cx="20" cy="-26" rx="52" ry="36" fill="url(#cloudG)"/>
      <ellipse cx="66" cy="-6" rx="36" ry="24" fill="url(#cloudG)"/>
      <ellipse cx="6" cy="-34" rx="26" ry="12" fill="#fff" opacity=".8"/></g></g>`;
  }

  function quinoa(x, y, h, color, r, cls = 'sway') {
    const lean = (r() - 0.5) * 10, tx = x + lean, ty = y - h;
    const dur = (4 + r() * 3).toFixed(2), del = (-r() * 6).toFixed(2);
    let leaves = '';
    for (let i = 1; i <= 3; i++) {
      const ly = y - h * (0.22 * i), sd = i % 2 ? 1 : -1;
      leaves += `<path d="M${x + lean * (i / 4)} ${ly} q${sd * h * 0.16} ${-h * 0.05} ${sd * h * 0.22} ${-h * 0.15} q${-sd * h * 0.1} ${h * 0.03} ${-sd * h * 0.22} ${h * 0.15}z" fill="#7d9a48"/>
        <path d="M${x + lean * (i / 4)} ${ly} q${sd * h * 0.1} ${-h * 0.06} ${sd * h * 0.2} ${-h * 0.14}" stroke="#a9c06e" stroke-width="1" fill="none" opacity=".7"/>`;
    }
    let pan = '';
    for (let i = 0; i < 10; i++) {
      const py = ty + (i / 10) * h * 0.36, w = (1 - Math.abs(i / 10 - 0.45)) * h * 0.08, px = tx + (r() - 0.5) * w * 1.6, pr = w * (0.75 + r() * 0.4);
      pan += `<circle cx="${px + pr * 0.25}" cy="${py + pr * 0.3}" r="${pr}" fill="#000" opacity=".16"/><circle cx="${px}" cy="${py}" r="${pr}" fill="${color}"/>`;
    }
    return `<g class="${cls}" style="animation-duration:${dur}s;animation-delay:${del}s">
      <path d="M${x} ${y} Q${x + lean * 0.3} ${y - h * 0.5} ${tx} ${ty + h * 0.05}" stroke="#5f6e32" stroke-width="${Math.max(2, h * 0.028)}" fill="none" stroke-linecap="round"/>
      ${leaves}${pan}<circle cx="${tx - h * 0.025}" cy="${ty + h * 0.05}" r="${h * 0.035}" fill="#fff6d8" opacity=".45"/></g>`;
  }

  function eucalyptus(x, y, h, r) {
    const dur = (6 + r() * 3).toFixed(2), del = (-r() * 6).toFixed(2);
    let f = '';
    for (let i = 0; i < 7; i++) {
      const fy = y - h * (0.35 + i * 0.09), fx = x + (r() - 0.5) * h * 0.16;
      f += `<ellipse cx="${fx}" cy="${fy}" rx="${h * (0.12 - i * 0.008)}" ry="${h * 0.08}" fill="url(#treeG)"/>`;
    }
    return `<ellipse cx="${x + 18}" cy="${y + 2}" rx="${h * 0.16}" ry="${h * 0.03}" fill="#2a3a18" opacity=".35"/>
      <g class="sway sway-slow" style="animation-duration:${dur}s;animation-delay:${del}s">
      <path d="M${x - 5} ${y} L${x - 2} ${y - h * 0.8} L${x + 2} ${y - h * 0.8} L${x + 6} ${y}z" fill="#8a6a4a"/><path d="M${x + 1} ${y} L${x + 1} ${y - h * 0.8} L${x + 2} ${y - h * 0.8} L${x + 6} ${y}z" fill="#5e4630"/>${f}</g>`;
  }

  function house(x, y, s, lit) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="10" cy="2" rx="70" ry="8" fill="#2a3a18" opacity=".3"/>
      <rect x="-46" y="-48" width="92" height="48" fill="#ecdfc1"/><rect x="-46" y="-48" width="92" height="48" fill="url(#adobe)" opacity=".4"/>
      <path d="M20 -48 h26 v48 h-26z" fill="#000" opacity=".1"/>
      <path d="M-58 -46 L0 -86 L58 -46 Z" fill="url(#roofG)"/>
      <path d="M-58 -46 L58 -46 L50 -40 L-50 -40Z" fill="#000" opacity=".18"/>
      <rect x="-10" y="-30" width="20" height="30" rx="2" fill="#6e4a2e"/>
      <rect x="-36" y="-36" width="16" height="14" fill="${lit ? '#ffd277' : '#566c76'}"/><rect x="20" y="-36" width="16" height="14" fill="${lit ? '#ffd277' : '#566c76'}"/>
      <rect x="22" y="-94" width="10" height="20" fill="#8c5a40"/>
      <g class="smoke"><circle cx="27" cy="-102" r="6" fill="#efe8dc" opacity=".7"/><circle cx="33" cy="-116" r="8" fill="#efe8dc" opacity=".5"/><circle cx="29" cy="-132" r="10" fill="#efe8dc" opacity=".3"/></g></g>`;
  }

  function rocksPile(x, y) {
    return `<g><ellipse cx="${x}" cy="${y + 8}" rx="66" ry="12" fill="#3d2c1c" opacity=".45"/>
      <ellipse cx="${x - 28}" cy="${y - 4}" rx="22" ry="15" fill="url(#rockG)"/><ellipse cx="${x + 6}" cy="${y - 10}" rx="27" ry="19" fill="url(#rockG)"/>
      <ellipse cx="${x + 34}" cy="${y - 2}" rx="18" ry="12" fill="url(#rockG)"/><ellipse cx="${x - 4}" cy="${y + 3}" rx="42" ry="9" fill="#8f6c46"/>
      <rect x="${x - 12}" y="${y - 32}" width="16" height="10" rx="2" fill="#c9604a" transform="rotate(-18 ${x} ${y})"/>
      <rect x="${x + 22}" y="${y - 24}" width="12" height="8" rx="2" fill="#e6e0d0" transform="rotate(12 ${x} ${y})"/>
      <path d="M${x - 46} ${y - 12} q8 -10 16 0 q-8 6 -16 0z" fill="#9d8a3c"/><path d="M${x + 40} ${y - 16} q8 -10 16 0 q-8 6 -16 0z" fill="#8a7a30"/></g>`;
  }

  /* ------------------------------------------------------------ props */
  const PROPS = {
    terraces() {
      let s = '<g>';
      for (let i = 0; i < 5; i++) {
        const y = 560 + i * 34, x = 20 + i * 18, w = 420 - i * 36;
        s += `<path d="M${x} ${y} h${w} l10 -26 h${-w} z" fill="url(#hillG)"/><rect x="${x}" y="${y}" width="${w}" height="12" fill="#a8a08c"/>
              <path d="M${x} ${y + 6} h${w}" stroke="#7c7466" stroke-dasharray="14 6" stroke-width="12" opacity=".45"/><rect x="${x}" y="${y + 10}" width="${w}" height="3" fill="#000" opacity=".15"/>`;
      }
      return s + `<path d="M470 520 L470 720" stroke="#8d8576" stroke-width="22"/><path d="M470 520 L470 720" stroke="#6fa9c4" stroke-width="10" class="flow" stroke-dasharray="14 18"/>
        <path d="M448 520 h44 v-40 h-44z" fill="#a39a86"/><path d="M448 480 l22 -18 l22 18z" fill="#8d8576"/></g>`;
    },
    bigQuinoa(r) {
      let s = '';
      const cols = ['#c9822f', '#a8423a', '#d9b44a', '#b86a2c'];
      for (let i = 0; i < 6; i++) s += quinoa(40 + i * 70, 920, 240 + r() * 90, cols[i % 4], r);
      for (let i = 0; i < 6; i++) s += quinoa(1220 + i * 70, 920, 240 + r() * 90, cols[(i + 2) % 4], r);
      return s + '<g class="butterfly"><path d="M0 0 q-14 -16 -18 0 q4 10 18 0 q14 -16 18 0 q-4 10 -18 0z" fill="#e8b94a"/></g>';
    },
    cart() {
      return `<g transform="translate(1080 800)"><ellipse cx="80" cy="66" rx="120" ry="12" fill="#2a3a18" opacity=".4"/>
        <rect x="0" y="0" width="170" height="40" rx="4" fill="#9a6a3e"/><path d="M0 14 h170 M0 28 h170" stroke="#7c5230" stroke-width="3"/>
        <circle cx="34" cy="50" r="18" fill="#5c3d22"/><circle cx="34" cy="50" r="7" fill="#c49a62"/><circle cx="136" cy="50" r="18" fill="#5c3d22"/><circle cx="136" cy="50" r="7" fill="#c49a62"/>
        ${[[14, 24, 46], [52, 26, 56], [92, 30, 66], [134, 26, 50]].map(([x, w, h]) => `<rect x="${x}" y="${-h}" width="${w}" height="${h}" rx="8" fill="url(#bottleG)"/><rect x="${x + w / 2 - 8}" y="${-h - 10}" width="16" height="12" fill="#3f6f86"/>`).join('')}
        <path d="M0 18 C -60 10 -90 30 -150 20" stroke="#d8c39a" stroke-width="4" fill="none"/></g>`;
    },
    gates() {
      let s = '';
      [[420, 712], [800, 724], [1140, 712]].forEach(([x, y], i) => {
        s += `<g transform="translate(${x} ${y})"><rect x="-8" y="-70" width="10" height="80" fill="#6e4a2e"/><rect x="30" y="-70" width="10" height="80" fill="#6e4a2e"/>
          <rect x="-12" y="-76" width="56" height="10" fill="#8a5c38"/><rect x="2" y="${i === 0 ? -64 : -20}" width="28" height="34" fill="#b0834f" stroke="#6e4a2e" stroke-width="3"/></g>`;
      });
      return s;
    },
    communal() {
      return `<g transform="translate(980 760)"><ellipse cx="10" cy="4" rx="170" ry="12" fill="#2a3a18" opacity=".3"/>
        <rect x="-130" y="-110" width="260" height="110" fill="#eadcbc"/><path d="M60 -110 h70 v110 h-70z" fill="#000" opacity=".08"/>
        <path d="M-150 -108 L0 -170 L150 -108Z" fill="url(#roofG)"/><rect x="-26" y="-70" width="52" height="70" fill="#6e4a2e"/>
        <rect x="-110" y="-80" width="50" height="34" fill="#f2cf78"/><rect x="60" y="-80" width="50" height="34" fill="#f2cf78"/>
        <rect x="-70" y="-150" width="140" height="26" rx="4" fill="#2f4a2b"/>
        <text x="0" y="-132" font-size="15" fill="#f4ecd8" text-anchor="middle" font-family="Georgia,serif">CASA COMUNAL</text></g>`;
    },
    lantern() {
      let stars = '';
      const r = rng(77);
      for (let i = 0; i < 50; i++) stars += `<circle class="star" style="animation-delay:${(-r() * 4).toFixed(2)}s" cx="${r() * 1600}" cy="${r() * 260}" r="${0.8 + r() * 1.6}" fill="#fff6dc"/>`;
      return `<g>${stars}</g><g transform="translate(1180 800)"><ellipse rx="160" ry="46" fill="#f6c768" opacity=".18" class="glow"/>
        <rect x="-4" y="-120" width="8" height="120" fill="#4a3020"/><rect x="-18" y="-152" width="36" height="40" rx="6" fill="#3b2a1a"/>
        <rect x="-12" y="-146" width="24" height="28" rx="4" fill="#ffd277" class="flame"/></g>`;
    },
    birds() {
      let s = '';
      for (let i = 0; i < 4; i++) s += `<g class="bird" style="animation-delay:${-i * 3}s;animation-duration:${22 + i * 3}s"><path transform="translate(0 ${140 + i * 38}) scale(${1.2 - i * 0.15})" d="M0 0 q14 -12 28 0 q14 -12 28 0" stroke="#3b3a36" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
      return s;
    }
  };

  /* Gradientes compartidos por paisaje y mapa */
  function sharedDefs() {
    return `<linearGradient id="cloudG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#dfe3e0"/></linearGradient>
      <linearGradient id="treeG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a8d4f"/><stop offset="1" stop-color="#2f4a2b"/></linearGradient>
      <linearGradient id="roofG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c46b48"/><stop offset="1" stop-color="#8a3f28"/></linearGradient>
      <linearGradient id="hillG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cb867"/><stop offset="1" stop-color="#5f7f3e"/></linearGradient>
      <radialGradient id="rockG" cx=".35" cy=".3"><stop offset="0" stop-color="#c4c0b2"/><stop offset="1" stop-color="#6f6c62"/></radialGradient>
      <linearGradient id="bottleG" x1="0" x2="1"><stop offset="0" stop-color="#bfe3f0"/><stop offset=".5" stop-color="#6fa9c4"/><stop offset="1" stop-color="#3e7fa0"/></linearGradient>
      <pattern id="adobe" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M0 10h16M8 0v5M0 5h16" stroke="#b49a72" stroke-width="1"/></pattern>`;
  }

  /* ------------------------------------------------------------ paisaje */
  function landscape(name) {
    const sc = SCENES[name] || SCENES.start, k = SKIES[sc.sky], r = rng(1234), id = nid('ls'), flow = sc.water === 'flow';
    let clouds = '';
    for (let i = 0; i < 6; i++) clouds += cloud(0, 70 + r() * 170, 0.6 + r() * 0.8, 70 + r() * 60, -r() * 120);
    const patchCols = ['#9bb563', '#b4c174', '#d3c08e', '#86a253', '#c2a86c', '#a6b866', '#ad6244', '#d8bb5e'];
    let patches = '';
    for (let row = 0; row < 4; row++) {
      let x = -40;
      while (x < 1640) {
        const w = 120 + r() * 160, y0 = 520 + row * 42, y1 = y0 + 42, sk = (r() - 0.5) * 40;
        patches += `<path d="M${x} ${y0} L${x + w} ${y0 + sk * 0.2} L${x + w + sk} ${y1} L${x + sk} ${y1}Z" fill="${patchCols[Math.floor(r() * patchCols.length)]}" stroke="#5f6e32" stroke-opacity=".3"/>`;
        x += w;
      }
    }
    const qCols = ['#c9822f', '#a8423a', '#d9b44a', '#b86a2c', '#9e5a2a'];
    let back = '', front = '', flowers = '', grass = '';
    for (let i = 0; i < 34; i++) back += quinoa(20 + i * 48 + r() * 18, 840 + r() * 14, 70 + r() * 40, qCols[i % 5], r);
    for (let i = 0; i < 22; i++) front += quinoa(-10 + i * 76 + r() * 20, 905 + r() * 10, 120 + r() * 60, qCols[(i + 2) % 5], r);
    for (let i = 0; i < 40; i++) flowers += `<circle cx="${r() * 1600}" cy="${775 + r() * 40}" r="${2 + r() * 2.5}" fill="${['#f4ecd8', '#e8b94a', '#d07a5a', '#c9a0c0'][i % 4]}"/>`;
    for (let i = 0; i < 70; i++) { const gx = r() * 1600, gy = 880 + r() * 20; grass += `<path d="M${gx} ${gy} q2 -16 6 -24 q-1 12 2 24z" fill="#3f5a28"/>`; }
    let rays = '';
    for (let i = 0; i < 9; i++) rays += `<path d="M1250 190 L${1250 + Math.cos(i * 0.7) * 1400} ${190 + Math.sin(i * 0.7) * 1400} L${1250 + Math.cos(i * 0.7 + 0.12) * 1400} ${190 + Math.sin(i * 0.7 + 0.12) * 1400}Z" fill="${k.light}"/>`;
    const canal = 'M-40 742 C 260 700, 520 790, 800 748 S 1300 712, 1660 770';
    const hill = 'M0 540 Q200 500 420 525 T860 520 T1300 505 T1600 520 L1600 900 L0 900Z';

    return `<svg class="landscape" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>${sharedDefs()}
        <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.top}"/><stop offset=".55" stop-color="${k.mid}"/><stop offset="1" stop-color="${k.low}"/></linearGradient>
        <radialGradient id="${id}sun"><stop offset="0" stop-color="${k.sun}" stop-opacity=".95"/><stop offset="1" stop-color="${k.sun}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.mist}" stop-opacity="0"/><stop offset=".5" stop-color="${k.mist}" stop-opacity=".75"/><stop offset="1" stop-color="${k.mist}" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.far2}"/><stop offset="1" stop-color="${k.far}"/></linearGradient>
        <linearGradient id="${id}vl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".55" stop-color="#000" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93b05d"/><stop offset="1" stop-color="#5a7838"/></linearGradient>
        <linearGradient id="${id}near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a9a4a"/><stop offset="1" stop-color="#3d5828"/></linearGradient>
        <linearGradient id="${id}shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1d2a10" stop-opacity=".35"/></linearGradient>
        <linearGradient id="${id}water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc9e0"/><stop offset="1" stop-color="#3e7fa0"/></linearGradient>
        <radialGradient id="${id}vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1d1408" stop-opacity=".45"/></radialGradient>
        <clipPath id="${id}hill"><path d="${hill}"/></clipPath>
        <clipPath id="${id}wc"><rect x="-60" y="600" width="${flow ? 1700 : 760}" height="300"/></clipPath>
      </defs>
      <rect width="1600" height="900" fill="url(#${id}sky)"/>
      <g class="rays" opacity=".14">${rays}</g>
      <circle cx="1250" cy="190" r="220" fill="url(#${id}sun)"/><circle cx="1250" cy="190" r="56" fill="${k.sun}"/><circle cx="1238" cy="178" r="40" fill="#fff" opacity=".35"/>
      ${clouds}
      <path d="M0 520 L90 450 L170 480 L260 400 L360 460 L450 420 L560 470 L640 430 L700 470 L1290 470 L1360 420 L1450 450 L1520 400 L1600 440 L1600 600 L0 600Z" fill="url(#${id}far)" opacity=".85"/>
      <path d="M620 560 L900 262 Q935 236 965 246 Q992 232 1020 252 L1310 560Z" fill="${k.far}"/>
      <path d="M965 246 Q992 232 1020 252 L1310 560 L1000 560 Q990 400 965 246Z" fill="#000" opacity=".14"/>
      <path d="M870 296 L900 262 Q935 236 965 246 Q992 232 1020 252 L1052 288 L1030 300 L1006 282 L984 304 L958 284 L930 306 L902 286Z" fill="#f6f4ee"/>
      <path d="M965 246 Q992 232 1020 252 L1052 288 L1030 300 L1006 282 L990 296 Q980 270 965 246Z" fill="#c9d3d6"/>
      <rect class="mist" x="-200" y="380" width="2000" height="190" fill="url(#${id}mist)"/>
      <path d="${hill}" fill="url(#${id}mid)"/>
      <g clip-path="url(#${id}hill)">${patches}<rect width="1600" height="900" fill="url(#${id}shade)"/></g>
      <path d="M0 540 Q200 500 420 525 T860 520 T1300 505 T1600 520" stroke="#d6e6a8" stroke-width="3" fill="none" opacity=".6"/>
      ${eucalyptus(120, 610, 190, r)}${eucalyptus(1470, 600, 210, r)}${eucalyptus(1540, 620, 150, r)}
      ${house(300, 640, 1, sc.sky === 'dusk')}${house(1330, 640, 0.8, sc.sky === 'dusk')}
      <path d="M0 680 Q300 640 640 672 T1240 660 T1600 680 L1600 900 L0 900Z" fill="url(#${id}near)"/>
      <path d="M0 680 Q300 640 640 672 T1240 660 T1600 680" stroke="#b9d17a" stroke-width="3" fill="none" opacity=".55"/>
      <path d="${canal}" stroke="#4a3220" stroke-width="44" fill="none" stroke-linecap="round"/>
      <path d="${canal}" stroke="#9b7a52" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="${canal}" stroke="#6e5034" stroke-width="22" fill="none" stroke-linecap="round" opacity=".6"/>
      <g clip-path="url(#${id}wc)">
        <path d="${canal}" stroke="url(#${id}water)" stroke-width="22" fill="none"/>
        <path d="${canal}" class="flow" stroke="#d8f1fa" stroke-width="5" fill="none" stroke-dasharray="26 30" stroke-linecap="round" opacity=".9"/>
        <path d="${canal}" class="flow flow-slow" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="6 50" stroke-linecap="round" opacity=".8" transform="translate(0 -5)"/>
      </g>
      ${flow ? '' : rocksPile(776, 740)}
      ${sc.prop === 'terraces' ? PROPS.terraces() : ''}
      ${back}
      <path d="M0 860 Q400 830 800 850 T1600 845 L1600 900 L0 900Z" fill="#40602a"/>
      ${flowers}
      ${sc.prop && sc.prop !== 'terraces' ? PROPS[sc.prop](r) : ''}
      ${front}${grass}
      <rect width="1600" height="900" fill="url(#${id}vl)"/>
      <rect width="1600" height="900" fill="url(#${id}vig)"/>
    </svg>`;
  }

  /* ------------------------------------------------------------ personajes
     Grupos animables: .ch-body (respira), .ch-head (asiente), .ch-eyes
     (parpadea), .ch-mouth (habla), .ch-arm (gesto). */
  function eyes(cx1, cx2, cy, rx = 6.5, ry = 7, iris = '#3b2414') {
    return `<g class="ch-eyes">
      <ellipse cx="${cx1}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/><ellipse cx="${cx2}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>
      <circle cx="${cx1 + 1}" cy="${cy + 1}" r="${rx * 0.6}" fill="${iris}"/><circle cx="${cx2 + 1}" cy="${cy + 1}" r="${rx * 0.6}" fill="${iris}"/>
      <circle cx="${cx1 + 2.4}" cy="${cy - 1.2}" r="1.6" fill="#fff"/><circle cx="${cx2 + 2.4}" cy="${cy - 1.2}" r="1.6" fill="#fff"/></g>`;
  }
  const skinDefs = (p, a, b) => `<radialGradient id="${p}sk" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  function zigzag(x0, x1, y, h, col, w = 3) {
    let d = `M${x0} ${y}`;
    for (let x = x0; x < x1; x += 8) d += ` l4 ${-h} l4 ${h}`;
    return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`;
  }

  const CHARS = {
    killa(p) {
      return `<defs>${skinDefs(p, '#dca474', '#a66b42')}
          <linearGradient id="${p}po" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cf5a44"/><stop offset="1" stop-color="#86281f"/></linearGradient>
          <linearGradient id="${p}ha" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6a44"/><stop offset="1" stop-color="#553620"/></linearGradient>
          <linearGradient id="${p}pa" x1="0" x2="1"><stop offset="0" stop-color="#4f3e30"/><stop offset="1" stop-color="#2a2019"/></linearGradient></defs>
        <ellipse class="ch-shadow" cx="100" cy="326" rx="60" ry="9" fill="#1d1408" opacity=".3"/>
        <g class="ch-body">
          <path d="M80 252 L76 312 Q76 318 84 318 L95 318 L97 254Z" fill="url(#${p}pa)"/><path d="M120 252 L124 312 Q124 318 116 318 L105 318 L103 254Z" fill="url(#${p}pa)"/>
          <ellipse cx="85" cy="320" rx="17" ry="7" fill="#2b1d14"/><ellipse cx="115" cy="320" rx="17" ry="7" fill="#2b1d14"/>
          <path d="M28 300 L72 128" stroke="#8a6a4a" stroke-width="6" stroke-linecap="round"/>
          <path d="M62 120 L90 114 L88 130 L66 134Z" fill="#8d8f8a"/><path d="M62 120 L90 114 L89 119 L63 125Z" fill="#c8cac4"/>
          <path d="M46 168 Q100 142 154 168 L176 262 Q100 282 24 262 Z" fill="url(#${p}po)" stroke="#6e231b" stroke-width="2"/>
          <path d="M86 152 L80 272 M114 152 L120 272" stroke="#e2b54a" stroke-width="3" opacity=".9"/>
          <path d="M28 236 Q100 252 172 236" stroke="#2f4a2b" stroke-width="5" fill="none"/>
          <path d="M26 248 Q100 264 174 248" stroke="#e2b54a" stroke-width="6" fill="none"/>
          ${zigzag(36, 166, 262, 6, '#f2e6c8', 2.5)}
          <path d="M122 160 L176 262 Q150 272 128 274Z" fill="#000" opacity=".16"/>
          <path d="M84 146 Q100 158 116 146 L112 156 Q100 164 88 156Z" fill="#f3ead5"/>
          <circle cx="38" cy="250" r="9.5" fill="url(#${p}sk)"/>
          <g class="ch-arm" style="transform-origin:148px 172px">
            <path d="M146 170 Q170 190 172 222 L156 226 Q150 202 136 186Z" fill="url(#${p}po)" stroke="#6e231b" stroke-width="2"/>
            <circle cx="164" cy="230" r="9.5" fill="url(#${p}sk)"/></g>
          <rect x="90" y="130" width="20" height="20" fill="#a66b42"/>
          <g class="ch-head" style="transform-origin:100px 140px">
            <ellipse cx="66" cy="104" rx="7" ry="10" fill="#b8784c"/><ellipse cx="134" cy="104" rx="7" ry="10" fill="#b8784c"/>
            <ellipse cx="100" cy="100" rx="34" ry="38" fill="url(#${p}sk)"/>
            <path d="M67 84 Q66 104 71 114 L75 94Z M133 84 Q134 104 129 114 L125 94Z" fill="#1f1610"/>
            <path d="M80 88 q8 -5 16 0 M104 88 q8 -5 16 0" stroke="#1f1610" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            ${eyes(88, 112, 100)}
            <path d="M100 104 q5 8 -2 12" stroke="#8a5434" stroke-width="2.2" fill="none" stroke-linecap="round"/>
            <ellipse cx="80" cy="114" rx="6" ry="3.5" fill="#e07a62" opacity=".35"/><ellipse cx="120" cy="114" rx="6" ry="3.5" fill="#e07a62" opacity=".35"/>
            <g class="ch-mouth"><path d="M90 125 Q100 133 110 125 Q100 128 90 125Z" fill="#6a2a1c"/></g>
            <path d="M83 118 Q100 110 117 118 Q108 123 100 120 Q92 123 83 118Z" fill="#1f1610"/>
            <ellipse cx="100" cy="82" rx="34" ry="6" fill="#000" opacity=".16"/>
            <ellipse cx="100" cy="74" rx="66" ry="13" fill="url(#${p}ha)"/>
            <path d="M68 74 Q68 34 100 32 Q132 34 132 74Z" fill="url(#${p}ha)"/>
            <rect x="68" y="61" width="64" height="9" fill="#2b1d14"/>
            <path d="M74 60 Q76 42 92 37" stroke="#c4946a" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
          </g>
        </g>`;
    },
    inti(p) {
      return `<defs>${skinDefs(p, '#e3ae80', '#b07548')}
          <linearGradient id="${p}ve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a9a4a"/><stop offset="1" stop-color="#355a27"/></linearGradient>
          <linearGradient id="${p}ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d0563f"/><stop offset="1" stop-color="#8f2f24"/></linearGradient>
          <linearGradient id="${p}je" x1="0" x2="1"><stop offset="0" stop-color="#5a7c9c"/><stop offset="1" stop-color="#2f4a66"/></linearGradient></defs>
        <ellipse class="ch-shadow" cx="100" cy="326" rx="52" ry="8" fill="#1d1408" opacity=".3"/>
        <g class="ch-body">
          <path d="M82 256 L79 312 L95 312 L97 258Z" fill="url(#${p}je)"/><path d="M118 256 L121 312 L105 312 L103 258Z" fill="url(#${p}je)"/>
          <path d="M70 312 h28 v8 q0 4 -4 4 h-26 q-4 0 -3 -6z" fill="#f2efe6"/><path d="M102 312 h28 q3 2 3 6 q0 6 -4 6 h-24 q-3 0 -3 -4z" fill="#f2efe6"/>
          <path d="M70 318 h28 M102 318 h30" stroke="#c9604a" stroke-width="3"/>
          <path d="M62 172 Q100 154 138 172 L146 262 L54 262Z" fill="#f1e7cf"/>
          <path d="M62 172 Q80 162 92 164 L90 262 L54 262Z" fill="url(#${p}ve)"/><path d="M138 172 Q120 162 108 164 L110 262 L146 262Z" fill="url(#${p}ve)"/>
          <path d="M60 230 h30 M110 230 h36" stroke="#e2b54a" stroke-width="3" stroke-dasharray="4 4"/>
          <path d="M120 170 L146 262 L126 262Z" fill="#000" opacity=".14"/>
          <path d="M62 174 Q50 200 50 236 L62 238 Q64 206 72 186Z" fill="#f1e7cf"/><circle cx="56" cy="242" r="8.5" fill="url(#${p}sk)"/>
          <g class="ch-arm" style="transform-origin:136px 176px">
            <path d="M136 174 Q156 188 160 214 L146 218 Q142 198 128 186Z" fill="#f1e7cf"/>
            <circle cx="154" cy="220" r="8.5" fill="url(#${p}sk)"/>
            <path d="M158 214 L170 196" stroke="#6e4a2e" stroke-width="5" stroke-linecap="round"/>
            <circle cx="176" cy="186" r="14" fill="#cfeaf4" opacity=".55" stroke="#8a5c3a" stroke-width="5"/><path d="M168 180 q4 -6 10 -4" stroke="#fff" stroke-width="2.5" fill="none"/></g>
          <rect x="91" y="140" width="18" height="18" fill="#b07548"/>
          <g class="ch-head" style="transform-origin:100px 150px">
            <ellipse cx="69" cy="114" rx="6" ry="9" fill="#c4875a"/><ellipse cx="131" cy="114" rx="6" ry="9" fill="#c4875a"/>
            <ellipse cx="100" cy="112" rx="32" ry="35" fill="url(#${p}sk)"/>
            <path d="M72 100 Q86 108 100 100 Q114 108 128 100 L128 92 L72 92Z" fill="#1f1610"/>
            <path d="M82 102 q7 -4 13 0 M105 102 q7 -4 13 0" stroke="#1f1610" stroke-width="3" fill="none" stroke-linecap="round"/>
            ${eyes(89, 111, 113, 7, 8)}
            <path d="M100 118 q4 6 -1 9" stroke="#8a5434" stroke-width="2" fill="none" stroke-linecap="round"/>
            <ellipse cx="80" cy="126" rx="6" ry="3.5" fill="#e07a62" opacity=".4"/><ellipse cx="120" cy="126" rx="6" ry="3.5" fill="#e07a62" opacity=".4"/>
            <g class="ch-mouth"><path d="M89 132 Q100 142 111 132 Q100 136 89 132Z" fill="#7a3324"/></g>
            <path d="M66 110 Q64 64 100 62 Q136 64 134 110 Q126 100 124 94 L76 94 Q74 100 66 110Z" fill="url(#${p}ch)"/>
            <path d="M70 84 Q100 76 130 84" stroke="#e2b54a" stroke-width="6" fill="none"/>
            ${zigzag(72, 128, 94, 5, '#2f4a2b', 3)}
            <path d="M68 102 L64 134 L78 122Z M132 102 L136 134 L122 122Z" fill="url(#${p}ch)"/>
            <path d="M64 134 v10 M136 134 v10" stroke="#e2b54a" stroke-width="2.5"/><circle cx="64" cy="146" r="3.5" fill="#e2b54a"/><circle cx="136" cy="146" r="3.5" fill="#e2b54a"/>
            <circle cx="100" cy="58" r="9" fill="#e2b54a"/><circle cx="97" cy="55" r="3" fill="#fff3c4"/>
          </g>
        </g>`;
    },
    sisa(p) {
      return `<defs>${skinDefs(p, '#d39b6c', '#9c6440')}
          <linearGradient id="${p}po" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46668a"/><stop offset="1" stop-color="#1f3348"/></linearGradient>
          <linearGradient id="${p}pa" x1="0" x2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset="1" stop-color="#262626"/></linearGradient></defs>
        <ellipse class="ch-shadow" cx="100" cy="326" rx="60" ry="9" fill="#1d1408" opacity=".3"/>
        <g class="ch-body">
          <path d="M80 252 L77 314 L95 314 L97 254Z" fill="url(#${p}pa)"/><path d="M120 252 L123 314 L105 314 L103 254Z" fill="url(#${p}pa)"/>
          <ellipse cx="86" cy="320" rx="16" ry="6.5" fill="#1a1a1a"/><ellipse cx="114" cy="320" rx="16" ry="6.5" fill="#1a1a1a"/>
          <path d="M40 322 L48 112" stroke="#4a3020" stroke-width="7" stroke-linecap="round"/>
          <rect x="43" y="104" width="10" height="12" rx="2" fill="#cfd3d6"/><rect x="43" y="132" width="10" height="5" fill="#cfd3d6"/>
          <path d="M53 118 q14 6 10 22 M53 120 q20 2 18 18" stroke="#c9604a" stroke-width="3" fill="none"/><path d="M53 119 q8 10 2 24" stroke="#e2b54a" stroke-width="3" fill="none"/>
          <path d="M46 166 Q100 140 154 166 L174 264 Q100 284 26 264 Z" fill="url(#${p}po)" stroke="#16263a" stroke-width="2"/>
          <path d="M80 150 L72 274 M92 148 L88 276 M108 148 L112 276 M120 150 L128 274" stroke="#dfe8ee" stroke-width="2.4" opacity=".85"/>
          <path d="M28 246 Q100 262 172 246" stroke="#9bb36b" stroke-width="5" fill="none"/>
          <path d="M122 158 L174 264 Q150 274 128 276Z" fill="#000" opacity=".18"/>
          <path d="M84 144 Q100 156 116 144 L112 154 Q100 162 88 154Z" fill="#f3ead5"/>
          <circle cx="47" cy="234" r="9.5" fill="url(#${p}sk)"/>
          <g class="ch-arm" style="transform-origin:148px 170px">
            <path d="M146 168 Q170 188 170 220 L154 224 Q148 200 136 184Z" fill="url(#${p}po)" stroke="#16263a" stroke-width="2"/>
            <g transform="rotate(-12 160 222)"><rect x="146" y="204" width="34" height="42" rx="3" fill="#7c5434"/><rect x="149" y="207" width="28" height="36" fill="#f3ead5"/><path d="M152 214 h22 M152 221 h22 M152 228 h16" stroke="#a89878" stroke-width="2"/></g>
            <circle cx="160" cy="230" r="9.5" fill="url(#${p}sk)"/></g>
          <rect x="90" y="128" width="20" height="20" fill="#9c6440"/>
          <g class="ch-head" style="transform-origin:100px 138px">
            <ellipse cx="66" cy="102" rx="7" ry="10" fill="#b0754c"/><ellipse cx="134" cy="102" rx="7" ry="10" fill="#b0754c"/>
            <ellipse cx="100" cy="98" rx="33" ry="38" fill="url(#${p}sk)"/>
            <path d="M67 82 Q65 102 70 112 L75 90Z M133 82 Q135 102 130 112 L125 90Z" fill="#b8b4ac"/>
            <path d="M80 86 q8 -4 16 0 M104 86 q8 -4 16 0" stroke="#8e8a82" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            <path d="M84 76 q16 -3 32 0" stroke="#8a5434" stroke-width="1.5" fill="none" opacity=".6"/>
            ${eyes(88, 112, 98, 6, 6.5)}
            <path d="M80 106 q4 3 8 0 M112 106 q4 3 8 0" stroke="#8a5434" stroke-width="1.4" fill="none" opacity=".7"/>
            <path d="M100 102 q5 8 -2 12" stroke="#7a4a2c" stroke-width="2.2" fill="none" stroke-linecap="round"/>
            <g class="ch-mouth"><path d="M89 122 Q100 131 111 122 Q100 126 89 122Z" fill="#6a2a1c"/></g>
            <path d="M92 132 Q100 138 108 132" stroke="#b8b4ac" stroke-width="3" fill="none" stroke-linecap="round"/>
            <ellipse cx="100" cy="78" rx="32" ry="5" fill="#000" opacity=".18"/>
            <ellipse cx="100" cy="72" rx="52" ry="10" fill="#1e1e1e"/>
            <path d="M72 72 Q72 40 88 38 Q100 46 112 38 Q128 40 128 72Z" fill="#2c2c2c"/>
            <rect x="72" y="60" width="56" height="7" fill="#e2b54a"/>
            <path d="M122 60 q10 -14 6 -28" stroke="#c9604a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            <path d="M78 58 Q80 46 88 41" stroke="#5a5a5a" stroke-width="3" fill="none" stroke-linecap="round"/>
          </g>
        </g>`;
    },
    yaku(p) {
      return `<defs><radialGradient id="${p}dr" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#e2f5fc"/><stop offset=".5" stop-color="#7fc2de"/><stop offset="1" stop-color="#2f6f92"/></radialGradient></defs>
        <ellipse class="ch-shadow" cx="100" cy="320" rx="50" ry="8" fill="#1d1408" opacity=".28"/>
        <g class="ch-body">
          <ellipse cx="84" cy="306" rx="11" ry="7" fill="#2f6f92"/><ellipse cx="116" cy="306" rx="11" ry="7" fill="#2f6f92"/>
          <path d="M46 248 Q30 256 26 272" stroke="#4f97b8" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="25" cy="276" r="7.5" fill="#7fc2de"/>
          <g class="ch-arm" style="transform-origin:154px 248px"><path d="M154 248 Q172 240 178 222" stroke="#4f97b8" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="179" cy="217" r="7.5" fill="#7fc2de"/></g>
          <g class="ch-head" style="transform-origin:100px 300px">
            <path d="M100 116 C100 116 162 192 162 242 A62 62 0 0 1 38 242 C38 192 100 116 100 116Z" fill="url(#${p}dr)" stroke="#2a6a8c" stroke-width="2.5"/>
            <path d="M74 176 Q62 200 62 226" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/>
            <circle cx="70" cy="240" r="4" fill="#fff" opacity=".5"/>
            <path d="M74 214 q8 -6 16 0 M110 214 q8 -6 16 0" stroke="#1b4a62" stroke-width="3" fill="none" stroke-linecap="round"/>
            ${eyes(82, 118, 232, 12, 15, '#173a4c')}
            <ellipse cx="66" cy="256" rx="8" ry="4.5" fill="#f2a0a0" opacity=".6"/><ellipse cx="134" cy="256" rx="8" ry="4.5" fill="#f2a0a0" opacity=".6"/>
            <g class="ch-mouth"><path d="M86 258 Q100 274 114 258 Q100 264 86 258Z" fill="#1b4a62"/><path d="M93 264 Q100 270 107 264" fill="#e77d7d"/></g>
          </g>
          <g class="sparkles"><path d="M160 150 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" fill="#fff6c4"/><path d="M40 170 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" fill="#fff"/></g>
        </g>`;
    }
  };
  const HEADBOX = { killa: '30 26 140 132', inti: '32 40 136 128', sisa: '30 22 140 134', yaku: '28 112 144 160' };

  function character(key, cls = '') {
    return `<svg class="char char-${key} ${cls}" viewBox="0 0 200 340" aria-hidden="true" focusable="false">${(CHARS[key] || CHARS.yaku)(nid('c'))}</svg>`;
  }
  function portrait(key) {
    if (!CHARS[key]) return ICONS.book;
    return `<svg class="char portrait char-${key}" viewBox="${HEADBOX[key]}" aria-hidden="true" focusable="false">${CHARS[key](nid('c'))}</svg>`;
  }

  /* ------------------------------------------------------------ iconos */
  const ICONS = {
    agua: '<path d="M24 6C24 6 38 22 38 31a14 14 0 0 1-28 0C10 22 24 6 24 6z" fill="#6fa9c4" stroke="#2f6a88" stroke-width="2.5"/><path d="M17 28a7 7 0 0 0 4 8" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    luz: '<circle cx="24" cy="24" r="9" fill="#f2c14e" stroke="#b88a1c" stroke-width="2"/><g stroke="#d9a93a" stroke-width="3" stroke-linecap="round"><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4"/></g>',
    nut: '<path d="M24 42V22" stroke="#5f6e32" stroke-width="3"/><path d="M24 26c-10 0-14-8-14-14 8 0 14 4 14 14zM24 22c0-10 6-14 14-14 0 8-4 14-14 14z" fill="#7d9a48" stroke="#4a5f2a" stroke-width="2"/><circle cx="14" cy="40" r="3" fill="#c9822f"/><circle cx="34" cy="40" r="3" fill="#c9822f"/>',
    suelo: '<path d="M4 26h40v16H4z" fill="#8a6038"/><path d="M4 26h40" stroke="#5f6e32" stroke-width="4"/><circle cx="14" cy="34" r="2.5" fill="#5a3d22"/><circle cx="30" cy="37" r="3" fill="#a8a08c"/><path d="M24 26v10M24 30l-5 5M24 31l5 5" stroke="#e8d6b0" stroke-width="2" stroke-linecap="round"/>',
    book: '<svg class="char portrait" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 12q9-4 18 2 9-6 18-2v26q-9-4-18 2-9-6-18-2z" fill="#f4ecd8" stroke="#7a5235" stroke-width="2.5"/><path d="M24 14v26" stroke="#7a5235" stroke-width="2.5"/></svg>',
    bottle: '<rect x="15" y="12" width="18" height="32" rx="6" fill="#6fa9c4" stroke="#3e7fa0" stroke-width="2"/><rect x="18" y="16" width="4" height="22" rx="2" fill="#d8f1fa" opacity=".8"/><rect x="19" y="5" width="10" height="8" fill="#3f6f86"/>',
    gauge: '<circle cx="24" cy="26" r="17" fill="#f4ecd8" stroke="#2f4a2b" stroke-width="3"/><path d="M24 26l9-9" stroke="#a8423a" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="26" r="3" fill="#2f4a2b"/>',
    coin: '<circle cx="24" cy="24" r="18" fill="#e2b54a" stroke="#a87c1c" stroke-width="3"/><circle cx="24" cy="24" r="11" fill="none" stroke="#fff3c4" stroke-width="2"/>'
  };
  function icon(name) {
    return `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  }

  /* ------------------------------------------------------------ quinua que crece */
  function growPlant() {
    return `<svg class="grow-svg" viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      <defs><linearGradient id="potG" x1="0" x2="1"><stop offset="0" stop-color="#b5653f"/><stop offset="1" stop-color="#7c3f24"/></linearGradient></defs>
      <ellipse cx="100" cy="250" rx="70" ry="8" fill="#1d1408" opacity=".25"/>
      <path d="M50 200 h100 l-12 48 h-76z" fill="url(#potG)"/><rect x="44" y="192" width="112" height="14" rx="4" fill="#c9774d"/>
      <ellipse cx="100" cy="196" rx="50" ry="5" fill="#5a3d22"/>
      <g class="gs gs0"><path d="M100 196 v-14" stroke="#5f6e32" stroke-width="4" stroke-linecap="round"/><path d="M100 184 q-12 -2 -14 -12 q10 0 14 12z M100 184 q12 -2 14 -12 q-10 0 -14 12z" fill="#7d9a48"/></g>
      <g class="gs gs1"><path d="M100 184 v-40" stroke="#5f6e32" stroke-width="5" stroke-linecap="round"/><path d="M100 168 q-26 -4 -32 -22 q22 2 32 22z" fill="#7d9a48"/><path d="M100 160 q26 -4 32 -22 q-22 2 -32 22z" fill="#86a352"/></g>
      <g class="gs gs2"><path d="M100 146 v-40" stroke="#5f6e32" stroke-width="5" stroke-linecap="round"/><path d="M100 130 q-28 -2 -36 -20 q24 0 36 20z" fill="#86a352"/><path d="M100 122 q28 -2 36 -20 q-24 0 -36 20z" fill="#7d9a48"/></g>
      <g class="gs gs3"><path d="M100 108 v-30" stroke="#5f6e32" stroke-width="4" stroke-linecap="round"/><path d="M100 96 q-20 -2 -26 -16 q18 0 26 16z M100 92 q20 -2 26 -16 q-18 0 -26 16z" fill="#93b05d"/></g>
      <g class="gs gs4">${Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, rr = 4 + (i % 4) * 3.5; return `<circle cx="${100 + Math.cos(a) * rr * 0.9}" cy="${62 + i * 1.6 + Math.sin(a) * 3}" r="${7 - (i % 3)}" fill="${['#c9822f', '#a8423a', '#d9b44a'][i % 3]}"/>`; }).join('')}<circle cx="94" cy="56" r="3" fill="#fff6d8" opacity=".6"/></g>
    </svg>`;
  }

  /* ------------------------------------------------------------ plantas para diferencias */
  function spotPlant(v) {
    const B = v === 'b', top = B ? 66 : 112, stem = B ? '#a8423a' : '#6b8a3a', lf = B ? 1.55 : 1, pr = B ? 1.5 : 1;
    let pan = '';
    for (let i = 0; i < 14; i++) { const a = i * 2.3; pan += `<circle cx="${100 + Math.cos(a) * (4 + (i % 4) * 3) * pr}" cy="${top - 26 * pr + i * 2.1 * pr}" r="${(6 - (i % 3)) * pr}" fill="${['#c9822f', '#b86a2c', '#d9b44a'][i % 3]}"/>`; }
    const leaf = (y, s) => `<path d="M100 ${y} q${s * 26 * lf} ${-6 * lf} ${s * 32 * lf} ${-24 * lf} q${-s * 22 * lf} 2 ${-s * 32 * lf} ${24 * lf}z" fill="#7d9a48" stroke="#5a7434" stroke-width="1.5"/>`;
    return `<svg class="spot-svg" viewBox="0 0 200 270" aria-hidden="true" focusable="false">
      <rect width="200" height="270" rx="14" fill="#fbf5e4"/>
      <path d="M178 250 V40" stroke="#8a6a4a" stroke-width="3"/>${Array.from({ length: 11 }, (_, i) => `<path d="M172 ${250 - i * 20} h12" stroke="#8a6a4a" stroke-width="2"/>`).join('')}
      <path d="M168 ${top - 28 * pr} h22" stroke="#a8423a" stroke-width="3"/>
      <ellipse cx="100" cy="252" rx="54" ry="7" fill="#7a5235" opacity=".5"/>
      <path d="M100 250 Q98 ${(250 + top) / 2} 100 ${top}" stroke="${stem}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${leaf(214, 1)}${leaf(196, -1)}${leaf(170, 1)}${leaf(B ? 146 : 150, -1)}
      ${pan}
      ${B ? `<g class="hits">
        <circle class="hit" data-id="altura" cx="179" cy="${top - 28 * pr}" r="22"/>
        <rect class="hit" data-id="tallo" x="84" y="220" width="32" height="32" rx="8"/>
        <circle class="hit" data-id="hojas" cx="130" cy="174" r="28"/>
        <circle class="hit" data-id="panoja" cx="100" cy="${top - 10}" r="32"/></g>` : ''}
    </svg>`;
  }

  /* ------------------------------------------------------------ mapa */
  const MAP_PATH = 'M520 120 C 360 150, 170 210, 230 300 S 640 330, 760 400 S 560 500, 330 520 S 260 640, 520 660 S 840 640, 900 700';
  function map() {
    const r = rng(42);
    let patches = '', trees = '', qf = '';
    const cols = ['#9bb563', '#b4c174', '#d3c08e', '#86a253', '#c2a86c', '#a6b866', '#ad6244', '#d8bb5e'];
    for (let i = 0; i < 46; i++) {
      const x = r() * 980, y = 170 + r() * 560, w = 60 + r() * 90, h = 30 + r() * 40, a = (r() - 0.5) * 30;
      patches += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${cols[i % cols.length]}" opacity=".6" transform="rotate(${a} ${x + w / 2} ${y + h / 2})"/>`;
    }
    for (let i = 0; i < 26; i++) {
      const x = r() * 1000, y = 190 + r() * 540;
      trees += `<ellipse cx="${x + 6}" cy="${y + 12}" rx="10" ry="3" fill="#1d2a10" opacity=".3"/><g class="sway sway-slow" style="animation-delay:${(-r() * 5).toFixed(2)}s"><rect x="${x - 2}" y="${y}" width="4" height="12" fill="#7a5235"/><circle cx="${x}" cy="${y - 6}" r="${9 + r() * 5}" fill="url(#treeG)"/></g>`;
    }
    const qCols = ['#c9822f', '#a8423a', '#d9b44a', '#b86a2c'];
    for (let i = 0; i < 46; i++) qf += quinoa(780 + (i % 12) * 18 + r() * 6, 720 + Math.floor(i / 12) * 9, 22 + r() * 10, qCols[i % 4], r);
    return `<svg class="map-svg" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>${sharedDefs()}
        <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb3cc"/><stop offset="1" stop-color="#f1e2bf"/></linearGradient>
        <linearGradient id="mland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fae5a"/><stop offset="1" stop-color="#4f6d34"/></linearGradient>
        <radialGradient id="mvig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1d1408" stop-opacity=".35"/></radialGradient>
        <mask id="mwmask"><path id="mwmaskpath" d="${MAP_PATH}" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round"/></mask>
      </defs>
      <rect width="1000" height="750" fill="url(#msky)"/>
      ${cloud(0, 60, 0.5, 80, -20)}${cloud(0, 100, 0.4, 100, -70)}
      <path d="M0 170 L120 110 L210 140 L330 70 L420 120 L470 40 Q500 22 530 34 L600 110 L700 80 L800 130 L900 90 L1000 140 L1000 200 L0 200Z" fill="#7f9ea3"/>
      <path d="M500 28 Q515 26 530 34 L600 110 L700 80 L760 110 L760 200 L520 200Z" fill="#000" opacity=".12"/>
      <path d="M445 72 L470 40 Q500 22 530 34 L560 66 L540 74 L518 56 L496 76 L472 60Z" fill="#f6f4ee"/>
      <path d="M0 170 Q250 140 500 160 T1000 160 L1000 750 L0 750Z" fill="url(#mland)"/>
      ${patches}${trees}
      <g transform="translate(140 600) scale(.55)">${house(0, 0, 1, false)}</g>
      <g transform="translate(880 600) scale(.5)">${house(0, 0, 1, false)}</g>
      <g transform="translate(650 250) scale(.45)">${house(0, 0, 1, false)}</g>
      ${qf}
      <text x="560" y="112" class="map-label">Vertiente</text>
      <text x="985" y="738" class="map-label" text-anchor="end">Campos de quinua</text>
      <circle cx="520" cy="120" r="16" fill="#6fa9c4" stroke="#3e7fa0" stroke-width="3"/>
      <path d="${MAP_PATH}" stroke="#1d1408" stroke-width="30" fill="none" stroke-linecap="round" opacity=".25" transform="translate(4 6)"/>
      <path id="mapPath" d="${MAP_PATH}" stroke="#5a3d22" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="${MAP_PATH}" stroke="#a88660" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path id="mapWater" d="${MAP_PATH}" stroke="#4f8eae" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="${MAP_PATH}" class="flow" mask="url(#mwmask)" stroke="#d2eef8" stroke-width="4" fill="none" stroke-dasharray="12 18" stroke-linecap="round"/>
      <rect width="1000" height="750" fill="url(#mvig)" pointer-events="none"/>
    </svg>`;
  }

  return { landscape, character, portrait, map, icon, growPlant, spotPlant };
})();
