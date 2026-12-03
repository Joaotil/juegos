/* =====================================================================
   RETRATOS — personajes del guion dibujados en SVG
   Killa (guía), Lucía (agricultora), Don Óscar (sabio), Nicolás (narrador)
   ===================================================================== */
(function () {
  const SKIN = { killa: '#b9835a', lucia: '#c69068', oscar: '#a8744f', nicolas: '#c08a62' };

  function eyes(y, gap) {
    return `<g class="eyes"><ellipse cx="${60 - gap}" cy="${y}" rx="3" ry="3.6" fill="#2b1d14"/><ellipse cx="${60 + gap}" cy="${y}" rx="3" ry="3.6" fill="#2b1d14"/></g>`;
  }

  const ART = {
    killa: () => `
      <path d="M30 60 Q28 98 38 118 L48 118 Q40 92 42 66 Z" fill="#1f1712"/>
      <path d="M90 60 Q92 98 82 118 L72 118 Q80 92 78 66 Z" fill="#1f1712"/>
      <path d="M22 120 Q26 92 60 88 Q94 92 98 120 Z" fill="#b5462f"/>
      <path d="M26 112 H94" stroke="#d8a93a" stroke-width="4"/><path d="M28 104 H92" stroke="#2f5d3a" stroke-width="3"/>
      <ellipse cx="60" cy="62" rx="22" ry="25" fill="${SKIN.killa}"/>
      <path d="M38 58 Q40 36 60 36 Q80 36 82 58 Q72 46 60 46 Q48 46 38 58 Z" fill="#1f1712"/>
      <ellipse cx="60" cy="34" rx="34" ry="6" fill="#3b2a20"/><path d="M42 34 Q44 14 60 14 Q76 14 78 34 Z" fill="#4a3424"/>
      <path d="M42 30 H78" stroke="#c98a3c" stroke-width="3"/>
      ${eyes(62, 9)}<path d="M53 75 Q60 80 67 75" stroke="#6b3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="47" cy="70" r="4" fill="#d9775e" opacity=".35"/><circle cx="73" cy="70" r="4" fill="#d9775e" opacity=".35"/>`,
    lucia: () => `
      <path d="M22 120 Q26 92 60 88 Q94 92 98 120 Z" fill="#e8d6b4"/>
      <path d="M34 100 Q60 112 86 100 L90 112 Q60 124 30 112 Z" fill="#5f8f3e"/>
      <path d="M80 44 Q100 54 94 84 Q90 70 82 64 Z" fill="#2b1d14"/>
      <ellipse cx="60" cy="62" rx="21" ry="24" fill="${SKIN.lucia}"/>
      <path d="M38 62 Q36 36 60 36 Q84 36 82 62 Q78 46 60 46 Q44 46 38 62 Z" fill="#2b1d14"/>
      <circle cx="82" cy="48" r="5" fill="#d8a93a"/>
      ${eyes(62, 8)}<path d="M54 74 Q60 78 66 74" stroke="#6b3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="48" cy="69" r="4" fill="#d9775e" opacity=".35"/><circle cx="72" cy="69" r="4" fill="#d9775e" opacity=".35"/>`,
    oscar: () => `
      <path d="M18 120 Q24 90 60 86 Q96 90 102 120 Z" fill="#7a5236"/>
      <path d="M60 88 L52 120 M60 88 L68 120" stroke="#c98a3c" stroke-width="3"/>
      <ellipse cx="60" cy="62" rx="22" ry="25" fill="${SKIN.oscar}"/>
      <path d="M40 60 Q38 46 44 44 M80 60 Q82 46 76 44" stroke="#cfc7bb" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="40" rx="40" ry="7" fill="#d9c49a"/><path d="M40 40 Q42 16 60 16 Q78 16 80 40 Z" fill="#e4d2ab"/>
      <path d="M41 34 H79" stroke="#4a3424" stroke-width="4"/>
      ${eyes(62, 9)}<path d="M50 56 h8 M62 56 h8" stroke="#cfc7bb" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M48 74 Q60 68 72 74 Q66 78 60 76 Q54 78 48 74 Z" fill="#d9d2c6"/>
      <path d="M44 70 Q46 72 48 71 M76 70 Q74 72 72 71" stroke="#7d5236" stroke-width="1.5" fill="none"/>`,
    nicolas: () => `
      <path d="M22 120 Q26 92 60 88 Q94 92 98 120 Z" fill="#6b7f3a"/>
      <path d="M44 92 Q60 102 76 92 L78 100 Q60 110 42 100 Z" fill="#4f9cc0"/>
      <ellipse cx="60" cy="62" rx="21" ry="24" fill="${SKIN.nicolas}"/>
      <path d="M38 56 Q38 34 60 34 Q84 34 82 56 Q76 44 66 46 Q54 40 44 50 Z" fill="#3b2a20"/>
      ${eyes(62, 8)}<path d="M53 74 Q60 79 67 74" stroke="#6b3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <rect x="70" y="96" width="22" height="16" rx="2" fill="#fbf6ea" transform="rotate(-12 81 104)"/>`,
    all: () => `
      <g transform="translate(-14 10) scale(.62)">${ART.killa()}</g>
      <g transform="translate(58 10) scale(.62)">${ART.oscar()}</g>
      <g transform="translate(22 30) scale(.7)">${ART.lucia()}</g>`
  };

  function portrait(who) {
    const fn = ART[who] || ART.nicolas;
    return `<svg viewBox="0 0 120 120" class="portrait-svg portrait--${who}" aria-hidden="true">
      <circle cx="60" cy="60" r="58" fill="var(--portrait-bg, #f3e7cc)"/>
      <clipPath id="pc-${who}"><circle cx="60" cy="60" r="58"/></clipPath>
      <g clip-path="url(#pc-${who})">${fn()}</g></svg>`;
  }

  window.Characters = { portrait };
})();
