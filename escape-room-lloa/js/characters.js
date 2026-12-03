/* =====================================================================
   PERSONAJES — retratos y cuerpo entero en SVG
   Killa (guía), Lucía (agricultora), Don Óscar (sabio), Nicolás (narrador)
   Gradientes y texturas compartidas viven en un único <svg> de defs
   (ids "ch-…") que se inserta una sola vez en la página.
   ===================================================================== */
(function () {
  /* Tonos de piel: [luz, base, sombra] */
  const SKIN = {
    killa:   ['#e2b089', '#c48a5f', '#9a6440'],
    lucia:   ['#ecbf98', '#cf9a6e', '#a8714a'],
    oscar:   ['#d9a47c', '#b47a52', '#875536'],
    nicolas: ['#e8b892', '#c99168', '#a06a45']
  };

  const lin = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    ${Object.entries(SKIN).map(([k, [l, b, d]]) => `<radialGradient id="ch-skin-${k}" cx=".42" cy=".36" r=".72"><stop offset="0" stop-color="${l}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient>
      ${lin(`ch-limb-${k}`, l, d, 1, 0)}`).join('')}
    ${lin('ch-hair', '#4a362b', '#120b08')}
    ${lin('ch-hair-gray', '#fbf8f2', '#b9b0a2')}
    ${lin('ch-red', '#e5533b', '#9c2618')}
    ${lin('ch-black', '#3a3352', '#15111f')}
    ${lin('ch-fuchsia', '#f0408a', '#a3104d')}
    ${lin('ch-green', '#3fb07a', '#1d6848')}
    ${lin('ch-teal', '#2fa3a8', '#14646c')}
    ${lin('ch-blue', '#4f7fc0', '#26467a')}
    ${lin('ch-white', '#ffffff', '#e4dccb')}
    ${lin('ch-felt', '#5b4437', '#241812')}
    ${lin('ch-felt-light', '#f4ead2', '#c9b58c')}
    ${lin('ch-gold', '#ffe28c', '#c78a1c')}
    ${lin('ch-mustard', '#f2b632', '#c47c12')}
    ${lin('ch-shade', 'rgba(0,0,0,0)', 'rgba(20,10,30,.28)', 1, 0)}
    <radialGradient id="ch-blush" r=".5"><stop offset="0" stop-color="#ff6f61" stop-opacity=".55"/><stop offset="1" stop-color="#ff6f61" stop-opacity="0"/></radialGradient>
    <radialGradient id="ch-iris" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#2a1608"/></radialGradient>
    <pattern id="ch-faja" width="14" height="12" patternUnits="userSpaceOnUse"><rect width="14" height="12" fill="#c62f2a"/><path d="M0 6 L3.5 1.5 L7 6 L10.5 1.5 L14 6 L10.5 10.5 L7 6 L3.5 10.5 Z" fill="#f6c445"/><circle cx="7" cy="6" r="1.4" fill="#1d7ea8"/><path d="M0 0.8 H14 M0 11.2 H14" stroke="#2c8a4f" stroke-width="1.6"/></pattern>
    <pattern id="ch-emb" width="16" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.2" fill="#ef4f8b"/><circle cx="4" cy="4" r=".9" fill="#ffd54a"/><circle cx="12" cy="10" r="2.2" fill="#2fa3a8"/><circle cx="12" cy="10" r=".9" fill="#ffd54a"/><path d="M7 5 q2 2 3 4" stroke="#3f9a4f" stroke-width="1" fill="none"/></pattern>
    <pattern id="ch-poncho" width="30" height="10" patternUnits="userSpaceOnUse"><rect width="30" height="10" fill="#b8302a"/><rect x="11" width="3" height="10" fill="#243a73"/><rect x="15.5" width="1.5" height="10" fill="#f2c14e"/><rect x="18.5" width="3" height="10" fill="#2b7a4b"/></pattern>
    <pattern id="ch-pollera" width="20" height="10" patternUnits="userSpaceOnUse"><path d="M0 5 q5 -5 10 0 t10 0" stroke="#ffd54a" stroke-width="1.6" fill="none"/><circle cx="10" cy="7.5" r="1.2" fill="#4fd1c5"/></pattern>
  </defs></svg>`;
  if (!document.getElementById('ch-defs')) {
    const holder = document.createElement('div'); holder.id = 'ch-defs'; holder.innerHTML = DEFS;
    document.body.prepend(holder);
  }

  /* ---------- Rostro (coordenadas 120×120, centro 60,62) ---------- */
  function face(who, o = {}) {
    const lash = o.female ? `<path d="M41 56.5 l-3 -2.4 M79 56.5 l3 -2.4" stroke="#1a0f0a" stroke-width="1.6" stroke-linecap="round"/>` : '';
    const eye = x => `<path d="M${x - 6.5} 62 Q${x} 55.5 ${x + 6.5} 62 Q${x} 67 ${x - 6.5} 62 Z" fill="#fffdf8"/>
      <circle cx="${x}" cy="62" r="3.9" fill="url(#ch-iris)"/><circle cx="${x}" cy="62" r="1.9" fill="#120a06"/>
      <circle cx="${x + 1.4}" cy="60.6" r="1.25" fill="#fff"/>
      <path d="M${x - 7} 61.6 Q${x} 54.6 ${x + 7} 61.6" stroke="#1a0f0a" stroke-width="${o.female ? 2.1 : 1.6}" fill="none" stroke-linecap="round"/>`;
    return `
      <ellipse cx="38.6" cy="65" rx="4.2" ry="6" fill="${SKIN[who][1]}"/><ellipse cx="81.4" cy="65" rx="4.2" ry="6" fill="${SKIN[who][1]}"/>
      <ellipse cx="38.8" cy="65.5" rx="2" ry="3.4" fill="${SKIN[who][2]}" opacity=".6"/><ellipse cx="81.2" cy="65.5" rx="2" ry="3.4" fill="${SKIN[who][2]}" opacity=".6"/>
      <path d="M39 58 Q39 37 60 37 Q81 37 81 58 Q81 80 70 85.5 Q60 90 50 85.5 Q39 80 39 58 Z" fill="url(#ch-skin-${who})"/>
      <path d="M72 44 Q81 50 80 64 Q78 78 70 85" stroke="${SKIN[who][2]}" stroke-width="3" fill="none" opacity=".25"/>
      <ellipse cx="47" cy="71.5" rx="6.5" ry="4.2" fill="url(#ch-blush)"/><ellipse cx="73" cy="71.5" rx="6.5" ry="4.2" fill="url(#ch-blush)"/>
      <path d="M${o.browA || '43 52.5 Q48.5 49.6 54 51.6'}" stroke="${o.brow || '#24150d'}" stroke-width="${o.browW || 2.4}" fill="none" stroke-linecap="round"/>
      <path d="M${o.browB || '66 51.6 Q71.5 49.6 77 52.5'}" stroke="${o.brow || '#24150d'}" stroke-width="${o.browW || 2.4}" fill="none" stroke-linecap="round"/>
      <g class="eyes">${eye(50)}${eye(70)}${lash}</g>
      <path d="M58.6 66 Q57 70.6 58.4 71.6 Q60.4 72.6 62.4 71.6" stroke="${SKIN[who][2]}" stroke-width="1.7" fill="none" stroke-linecap="round"/>
      <path d="M53.4 75.6 Q60 79.4 66.6 75.6" stroke="#7a3324" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      ${o.lips ? '<path d="M55.4 76.6 Q60 80 64.6 76.6 Q60 78.4 55.4 76.6 Z" fill="#c84a4a" opacity=".55"/>' : ''}`;
  }

  /* Boca que se abre y cierra cuando el personaje habla */
  const MOUTH = '<g class="mouth"><ellipse cx="60" cy="76.6" rx="4.4" ry="3.4" fill="#5a1f18"/><ellipse cx="60" cy="78.4" rx="2.6" ry="1.3" fill="#e06a6a"/><rect x="56.6" y="73.4" width="6.8" height="1.6" rx=".8" fill="#fff"/></g>';

  const ART = {
    killa: () => `
      <path d="M33 54 Q30 92 36 122 L50 122 Q44 94 45 66 Z" fill="url(#ch-hair)"/>
      <path d="M87 54 Q90 92 84 122 L70 122 Q76 94 75 66 Z" fill="url(#ch-hair)"/>
      <path d="M22 122 Q24 94 60 89 Q96 94 98 122 Z" fill="url(#ch-white)"/>
      <path d="M44 92 Q60 102 76 92 L80 104 Q60 114 40 104 Z" fill="url(#ch-emb)" opacity=".95"/>
      <path d="M22 122 Q24 100 40 93 L48 122 Z M98 122 Q96 100 80 93 L72 122 Z" fill="url(#ch-red)"/>
      ${[0, 1, 2].map(i => `<path d="M46 ${95 + i * 4} Q60 ${103 + i * 4} 74 ${95 + i * 4}" stroke="url(#ch-gold)" stroke-width="2.6" fill="none" stroke-dasharray="0.1 3.4" stroke-linecap="round"/>`).join('')}
      ${face('killa', { female: true, lips: true })}
      <path d="M38 60 Q36 35 60 34 Q84 35 82 60 Q78 46 68 43 Q62 46 60 41 Q58 46 52 43 Q42 46 38 60 Z" fill="url(#ch-hair)"/>
      <path d="M52 40 Q56 38 59 41" stroke="#6b5040" stroke-width="1.4" fill="none"/>
      <path d="M36 116 v-30 M84 116 v-30" stroke="url(#ch-faja)" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="60" cy="36" rx="35" ry="6.6" fill="url(#ch-felt)"/>
      <path d="M42 36 Q42 14 60 13 Q78 14 78 36 Z" fill="url(#ch-felt)"/>
      <path d="M45 20 Q60 16 75 20" stroke="#6e5446" stroke-width="1.5" fill="none" opacity=".6"/>
      <rect x="42.6" y="28" width="34.8" height="5.4" fill="url(#ch-faja)"/>
      <path d="M76 30 l8 -7 l2 6 z" fill="#ef4f8b"/>`,
    lucia: () => `
      <path d="M78 44 Q100 56 92 96 Q96 108 88 114 Q84 100 82 84 Q86 66 76 58 Z" fill="url(#ch-hair)"/>
      ${[0, 1, 2, 3].map(i => `<path d="M${86 + (i % 2) * 2} ${70 + i * 10} q4 4 0 8" stroke="#2b1a12" stroke-width="1.4" fill="none"/>`).join('')}
      <path d="M85 108 l-6 8 l8 -2 l4 8 l1 -10 z" fill="#ef4f8b"/>
      <path d="M22 122 Q24 94 60 89 Q96 94 98 122 Z" fill="url(#ch-white)"/>
      <path d="M40 98 Q60 108 80 98 L82 106 Q60 116 38 106 Z" fill="url(#ch-emb)"/>
      <path d="M22 122 Q26 96 44 92 Q60 112 76 92 Q94 96 98 122 Z" fill="url(#ch-green)"/>
      <path d="M34 112 Q60 124 86 112" stroke="#ffd54a" stroke-width="1.6" fill="none" stroke-dasharray="3 3"/>
      ${face('lucia', { female: true, lips: true })}
      <path d="M38 62 Q35 34 60 34 Q85 34 82 62 Q80 48 72 44 Q64 48 52 44 Q44 47 38 62 Z" fill="url(#ch-hair)"/>
      <path d="M48 41 Q58 38 68 42" stroke="#6b5040" stroke-width="1.4" fill="none"/>
      <circle cx="80" cy="44" r="6.4" fill="#ef4f8b"/><circle cx="80" cy="44" r="3" fill="#ffd54a"/>
      <circle cx="74.6" cy="40.4" r="3.4" fill="#ff8a3d"/><path d="M84 48 q5 2 6 7" stroke="#3f9a4f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="38.6" cy="73" r="2.2" fill="url(#ch-gold)"/><circle cx="81.4" cy="73" r="2.2" fill="url(#ch-gold)"/>`,
    oscar: () => `
      <path d="M18 122 Q22 92 60 87 Q98 92 102 122 Z" fill="url(#ch-poncho)"/>
      <path d="M18 122 Q22 92 60 87 Q98 92 102 122 Z" fill="url(#ch-shade)"/>
      <path d="M48 90 Q60 100 72 90 L68 86 Q60 92 52 86 Z" fill="url(#ch-white)"/>
      ${face('oscar', { brow: '#e9e3d8', browW: 3.4, browA: '42 51.6 Q48 48 54.6 51', browB: '65.4 51 Q72 48 78 51.6' })}
      <path d="M44 74 Q42 78 46 81 M76 74 Q78 78 74 81 M46 47 Q52 45.6 56 46.6" stroke="${SKIN.oscar[2]}" stroke-width="1.2" fill="none" opacity=".7"/>
      <path d="M39 64 Q37 46 44 42 L46 58 Z M81 64 Q83 46 76 42 L74 58 Z" fill="url(#ch-hair-gray)"/>
      <path d="M48 74.6 Q54 70 60 72.6 Q66 70 72 74.6 Q70 79.6 64 78 Q60 77 56 78 Q50 79.6 48 74.6 Z" fill="url(#ch-hair-gray)"/>
      <ellipse cx="60" cy="40" rx="42" ry="7.6" fill="url(#ch-felt-light)"/>
      <path d="M40 40 Q40 15 60 14 Q80 15 80 40 Z" fill="url(#ch-felt-light)"/>
      <path d="M52 16 Q60 22 68 16" stroke="#b39c70" stroke-width="1.6" fill="none"/>
      <rect x="40.4" y="31" width="39.2" height="6" fill="#3b2a20"/><rect x="40.4" y="33" width="39.2" height="1.6" fill="#c62f2a"/>
      <path d="M18 40 Q60 50 102 40" stroke="#b39c70" stroke-width="1.2" fill="none" opacity=".7"/>`,
    nicolas: () => `
      <path d="M22 122 Q24 94 60 89 Q96 94 98 122 Z" fill="url(#ch-teal)"/>
      <path d="M48 91 L60 104 L72 91 Q66 89 60 89 Q54 89 48 91 Z" fill="url(#ch-mustard)"/>
      <path d="M60 104 V122" stroke="#0e4a50" stroke-width="2"/>
      <path d="M34 98 L42 122 M86 98 L78 122" stroke="#d1462f" stroke-width="6" stroke-linecap="round"/>
      ${face('nicolas')}
      <path d="M37 60 Q33 32 58 31 Q86 30 83 58 Q80 47 72 44 Q70 49 64 45 Q60 50 54 45 Q48 50 44 46 Q40 50 37 60 Z" fill="url(#ch-hair)"/>
      <path d="M50 33 q-6 -6 -2 -10 q2 6 8 6 M64 31 q2 -8 8 -8 q-2 6 -4 10" fill="#2a1b13"/>
      <path d="M56 36 Q64 34 70 38" stroke="#6b5040" stroke-width="1.4" fill="none"/>`,
    all: () => `
      <g transform="translate(-14 10) scale(.62)">${ART.killa()}</g>
      <g transform="translate(58 10) scale(.62)">${ART.oscar()}</g>
      <g transform="translate(22 30) scale(.7)">${ART.lucia()}</g>`
  };

  const BG = { killa: '#f6d9a8', lucia: '#f9d2dc', oscar: '#d8e8c4', nicolas: '#cfe6ea', all: '#f3e7cc' };
  function portrait(who) {
    const fn = ART[who] || ART.nicolas;
    return `<svg viewBox="0 0 120 120" class="portrait-svg portrait--${who}" aria-hidden="true">
      <circle cx="60" cy="60" r="58" fill="${BG[who] || BG.all}"/>
      <circle cx="60" cy="60" r="54" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>
      <clipPath id="pc-${who}"><circle cx="60" cy="60" r="58"/></clipPath>
      <g clip-path="url(#pc-${who})">${fn()}${who === 'all' ? '' : MOUTH}</g></svg>`;
  }

  /* ---------- Cuerpo entero (escena de diálogo), lienzo 200×330 ---------- */
  const BODY = {
    killa: { // anaco negro con faja tejida, blusa bordada, rebozo rojo, walkas doradas
      back: `<path d="M56 302 L62 196 L138 196 L144 302 Z" fill="url(#ch-black)"/>
        <path d="M100 200 L104 302" stroke="#4b4366" stroke-width="2"/>
        <rect x="60" y="206" width="80" height="14" fill="url(#ch-faja)"/>
        <path d="M58 296 h86" stroke="#c62f2a" stroke-width="5"/><path d="M59 288 h84" stroke="#2fa3a8" stroke-width="2.4"/><path d="M60 282 h82" stroke="#f6c445" stroke-width="2" stroke-dasharray="4 3"/>
        <path d="M56 302 L62 196 L100 196 L98 302 Z" fill="url(#ch-shade)" opacity=".5" transform="scale(-1 1) translate(-200 0)"/>`,
      arm: 'url(#ch-white)', cuff: '#ef4f8b', hand: 'killa', legs: 'killa', shoe: '#2a1f1a',
      front: `<path d="M60 164 Q100 152 140 164 L138 208 L62 208 Z" fill="url(#ch-white)"/>
        <path d="M70 166 Q100 186 130 166 L126 180 Q100 198 74 180 Z" fill="url(#ch-emb)"/>
        <path d="M42 166 Q60 158 72 162 L66 232 Q54 236 46 226 Z" fill="url(#ch-red)"/>
        <path d="M158 166 Q140 158 128 162 L134 232 Q146 236 154 226 Z" fill="url(#ch-red)"/>
        <path d="M48 228 l-2 10 M54 231 l-1 10 M60 232 l0 10 M140 232 l0 10 M146 231 l1 10 M152 228 l2 10" stroke="#9c2618" stroke-width="2" stroke-linecap="round"/>
        ${[0, 1, 2, 3].map(i => `<path d="M78 ${160 + i * 5} Q100 ${172 + i * 5} 122 ${160 + i * 5}" stroke="url(#ch-gold)" stroke-width="3.4" fill="none" stroke-dasharray="0.1 4.4" stroke-linecap="round"/>`).join('')}`
    },
    lucia: { // pollera fucsia bordada, blusa blanca, chalina verde, alpargatas
      back: `<path d="M48 302 Q52 240 66 200 L134 200 Q148 240 152 302 Z" fill="url(#ch-fuchsia)"/>
        <path d="M60 220 Q62 260 58 300 M80 206 Q80 260 78 302 M120 206 Q120 260 122 302 M140 220 Q138 260 142 300" stroke="#8c0d42" stroke-width="2" opacity=".45" fill="none"/>
        <rect x="50" y="272" width="100" height="16" fill="url(#ch-pollera)"/>
        <path d="M50 292 h100" stroke="#ffd54a" stroke-width="4"/><path d="M52 270 h96" stroke="#4fd1c5" stroke-width="2.4"/>
        <rect x="64" y="200" width="72" height="9" fill="url(#ch-faja)"/>`,
      arm: 'url(#ch-white)', cuff: '#2fa3a8', hand: 'lucia', legs: 'lucia', shoe: '#8a3b22',
      front: `<path d="M58 166 Q100 154 142 166 L138 206 L62 206 Z" fill="url(#ch-white)"/>
        <path d="M64 168 Q100 186 136 168 L132 178 Q100 196 68 178 Z" fill="url(#ch-emb)"/>
        <path d="M50 168 Q100 152 150 168 L138 190 Q100 210 62 190 Z" fill="url(#ch-green)"/>
        <path d="M58 182 Q100 204 142 182" stroke="#ffd54a" stroke-width="2" fill="none" stroke-dasharray="4 3"/>
        <path d="M84 192 l-8 34 M116 192 l8 34" stroke="url(#ch-green)" stroke-width="8" stroke-linecap="round"/>
        <path d="M72 226 l-2 8 M78 228 l0 8 M122 228 l0 8 M128 226 l2 8" stroke="#1d6848" stroke-width="2" stroke-linecap="round"/>`
    },
    oscar: { // poncho rojo listado, pantalón blanco, alpargatas, bastón
      back: `<rect x="68" y="210" width="28" height="98" rx="6" fill="url(#ch-white)"/><rect x="104" y="210" width="28" height="98" rx="6" fill="url(#ch-white)"/>
        <path d="M82 230 V304 M118 230 V304" stroke="#cfc5b0" stroke-width="2"/>`,
      arm: 'url(#ch-poncho)', cuff: '#243a73', hand: 'oscar', legs: null, shoe: '#3b2a20', cane: true,
      front: `<path d="M34 166 Q100 144 166 166 L158 244 Q100 260 42 244 Z" fill="url(#ch-poncho)"/>
        <path d="M34 166 Q100 144 166 166 L158 244 Q100 260 42 244 Z" fill="url(#ch-shade)"/>
        <path d="M42 238 Q100 254 158 238" stroke="#f2c14e" stroke-width="3" fill="none"/>
        ${Array.from({ length: 12 }, (_, i) => `<path d="M${46 + i * 10} ${242 + Math.sin(i / 11 * Math.PI) * 10} v9" stroke="#8a221b" stroke-width="2.4" stroke-linecap="round"/>`).join('')}
        <path d="M86 158 Q100 168 114 158 L110 152 Q100 158 90 152 Z" fill="url(#ch-white)"/>`
    },
    nicolas: { // chaqueta turquesa, bufanda mostaza, jean, mochila, cuaderno
      back: `<rect x="70" y="206" width="27" height="102" rx="6" fill="url(#ch-blue)"/><rect x="103" y="206" width="27" height="102" rx="6" fill="url(#ch-blue)"/>
        <path d="M84 226 V300 M116 226 V300" stroke="#1c355e" stroke-width="2" opacity=".6"/>
        <rect x="134" y="170" width="26" height="46" rx="9" fill="#d1462f"/><rect x="138" y="190" width="18" height="16" rx="4" fill="#a83524"/>`,
      arm: 'url(#ch-teal)', cuff: '#f2b632', hand: 'nicolas', legs: null, shoe: '#f4f1ea',
      front: `<path d="M58 164 Q100 152 142 164 L140 218 L60 218 Z" fill="url(#ch-teal)"/>
        <path d="M100 160 V218" stroke="#0e4a50" stroke-width="2.4"/>
        <path d="M96 176 h-6 M96 190 h-6 M96 204 h-6" stroke="#0e4a50" stroke-width="2" stroke-linecap="round"/>
        <path d="M60 210 H140 V218 H60 Z" fill="#14646c"/>
        <path d="M76 158 Q100 174 124 158 L120 150 Q100 162 80 150 Z" fill="url(#ch-mustard)"/>
        <path d="M110 162 l6 30 l8 -2 l-8 -30 z" fill="url(#ch-mustard)"/>
        <path d="M70 168 l10 44 M130 168 l-10 44" stroke="#d1462f" stroke-width="6" stroke-linecap="round"/>`
    }
  };

  function figure(who) {
    if (who === 'all') return `<div class="actor-group">${['lucia', 'killa', 'oscar'].map(w => `<div class="actor-mini">${figure(w)}</div>`).join('')}</div>`;
    const b = BODY[who] || BODY.nicolas, art = (ART[who] || ART.nicolas)();
    const limb = `url(#ch-limb-${b.hand})`, hand = `url(#ch-skin-${b.hand})`;
    const legs = b.legs ? `<rect x="78" y="290" width="14" height="22" rx="5" fill="url(#ch-limb-${b.legs})"/><rect x="108" y="290" width="14" height="22" rx="5" fill="url(#ch-limb-${b.legs})"/>` : '';
    const arm = (d, hx) => `<path d="${d}" stroke="${b.arm}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="rgba(20,10,30,.14)" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(${hx < 100 ? 4 : -4} 0)"/>
      <circle cx="${hx}" cy="249" r="9.5" fill="${b.cuff}"/><circle cx="${hx}" cy="257" r="9" fill="${hand}"/>`;
    return `<svg viewBox="0 0 200 330" class="figure-svg" aria-hidden="true">
      <ellipse cx="100" cy="322" rx="62" ry="8" fill="#1d1430" opacity=".2"/>
      <g class="fig-body">
        ${b.back}${legs}
        <path d="M70 312 q0 -6 8 -6 h12 q8 0 8 6 v4 q0 4 -4 4 h-20 q-4 0 -4 -4 z M102 312 q0 -6 8 -6 h12 q8 0 8 6 v4 q0 4 -4 4 h-20 q-4 0 -4 -4 z" fill="${b.shoe}"/>
        <rect x="91" y="132" width="18" height="34" rx="7" fill="${limb}"/>
        <g class="arm arm--l">${arm('M56 176 Q34 212 44 246', 44)}</g>
        <g class="arm arm--r">${arm('M144 176 Q166 212 156 246', 156)}
          ${b.cane ? '<path d="M160 232 V322" stroke="#6b4a33" stroke-width="6" stroke-linecap="round"/><path d="M160 234 q0 -14 -12 -12" stroke="#6b4a33" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M160 260 v8" stroke="#c62f2a" stroke-width="7"/>' : ''}
          ${who === 'nicolas' ? '<g transform="rotate(10 161 258)"><rect x="146" y="238" width="30" height="40" rx="3" fill="#2f5d9a"/><rect x="149" y="241" width="25" height="34" rx="2" fill="#fbf6ea"/><path d="M153 250 h17 M153 256 h17 M153 262 h12" stroke="#9fb3c8" stroke-width="1.6"/></g>' : ''}</g>
        ${b.front}
        <g class="fig-head"><g transform="translate(16 18) scale(1.4)">${art}${MOUTH}</g></g>
      </g></svg>`;
  }

  window.Characters = { portrait, figure };
})();
