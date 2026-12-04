/* =====================================================================
   VOCES — los personajes hablan con la síntesis de voz del navegador
   Cada personaje tiene su tono y velocidad. Las líneas en inglés usan
   una voz en inglés. Si el navegador no tiene voces, el juego sigue
   funcionando con texto (la boca se anima igual).
   ===================================================================== */
(function () {
  const synth = window.speechSynthesis;
  const SETTINGS = {           // pitch: tono · rate: velocidad
    nicolas: { pitch: 0.95, rate: 1.0, gender: 'm' },
    killa:   { pitch: 1.25, rate: 1.02, gender: 'f' },
    lucia:   { pitch: 1.5,  rate: 1.08, gender: 'f' },
    oscar:   { pitch: 0.7,  rate: 0.88, gender: 'm' },
    all:     { pitch: 1.2,  rate: 0.95, gender: 'f' }
  };
  const FEMALE = /(female|mujer|paulina|monica|mónica|helena|laura|sabina|lucia|lucía|elvira|dalia|paloma|camila|google español|samantha|zira|susan|karen|victoria|aria|jenny)/i;
  const MALE = /(male|hombre|jorge|diego|pablo|raul|raúl|juan|alvaro|álvaro|jorge|enrique|carlos|david|mark|daniel|alex|guy|tom)/i;
  let voices = [];
  let enabled = true;

  function load() { voices = synth ? synth.getVoices() : []; }
  if (synth) { load(); synth.addEventListener?.('voiceschanged', load); }

  function pick(lang, gender) {
    const pool = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(lang));
    if (!pool.length) return null;
    // preferir variantes latinoamericanas para el español
    const prefer = lang === 'es' ? pool.filter(v => /-(ec|mx|us|419|co|pe)/i.test(v.lang)) : pool;
    const list = prefer.length ? prefer : pool;
    const re = gender === 'f' ? FEMALE : MALE;
    return list.find(v => re.test(v.name)) || list[gender === 'f' ? 0 : list.length - 1];
  }

  /* Dice un texto. Devuelve una promesa que se resuelve al terminar.
     onStart/onEnd sirven para animar la boca del personaje. */
  let clip = null; // audio grabado que suena ahora

  function say(text, who = 'nicolas', { lang = 'es', onStart, onEnd, audio } = {}) {
    stop();
    if (audio && enabled && !window.Sound?.isMuted()) {
      return new Promise(resolve => {
        const a = clip = new Audio(audio);
        let done = false;
        const finish = () => { if (done) return; done = true; if (clip === a) clip = null; onEnd && onEnd(); resolve(); };
        a.addEventListener('playing', () => onStart && onStart());
        a.addEventListener('ended', finish);
        a.addEventListener('pause', () => { if (a.dataset.stopped) finish(); });
        // si el archivo no carga, usa la voz sintetizada
        const fallback = () => { if (done) return; done = true; if (clip === a) clip = null; say(text, who, { lang, onStart, onEnd }).then(resolve); };
        a.addEventListener('error', fallback);
        a.play().catch(fallback);
      });
    }
    return new Promise(resolve => {
      const finish = () => { onEnd && onEnd(); resolve(); };
      if (!synth || !enabled || window.Sound?.isMuted()) { finish(); return; }
      const cfg = SETTINGS[who] || SETTINGS.nicolas;
      const u = new SpeechSynthesisUtterance(text.replace(/m²/g, ' metros cuadrados').replace(/m³/g, ' metros cúbicos').replace(/m\/s²/g, ' metros por segundo al cuadrado'));
      u.lang = lang === 'en' ? 'en-US' : 'es-EC';
      const v = pick(lang === 'en' ? 'en' : 'es', cfg.gender);
      if (v) u.voice = v;
      u.pitch = cfg.pitch; u.rate = cfg.rate; u.volume = 1;
      u.onstart = () => onStart && onStart();
      u.onend = finish; u.onerror = finish;
      // si el navegador nunca arranca la voz, no bloquear el juego
      const guard = setTimeout(() => { if (!synth.speaking) finish(); }, 1500);
      u.onstart = () => { clearTimeout(guard); onStart && onStart(); };
      synth.speak(u);
    });
  }

  function stop() {
    if (clip) { clip.dataset.stopped = '1'; clip.pause(); clip = null; }
    if (synth) synth.cancel();
  }
  function pause(p) {
    if (clip) p ? clip.pause() : clip.play().catch(() => {});
    if (synth) p ? synth.pause() : synth.resume();
  }

  window.Voice = { say, stop, pause, available: () => !!synth, setEnabled: e => { enabled = e; if (!e) stop(); } };
})();
