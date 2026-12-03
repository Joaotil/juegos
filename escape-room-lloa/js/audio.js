/* =====================================================================
   SONIDO — sintetizado con Web Audio (no necesita archivos)
   Ambiente: viento suave + agua + notas pentatónicas andinas ocasionales.
   Si quieres usar archivos propios, colócalos en assets/audio/ y
   reemplaza las funciones de este módulo.
   ===================================================================== */
(function () {
  let ctx = null, master = null, ambientNodes = null, melodyTimer = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, start, dur, { type = 'sine', gain = 0.18, attack = 0.01 } = {}) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime + start);
    g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    o.connect(g); g.connect(master);
    o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
  }

  /* Escala pentatónica (sonoridad andina) */
  const PENTA = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];

  const sfx = {
    click() { tone(660, 0, 0.08, { type: 'triangle', gain: 0.06 }); },
    correct() { [0, 2, 4].forEach((n, i) => tone(PENTA[n] * 2, i * 0.09, 0.4, { type: 'triangle', gain: 0.12 })); },
    wrong() { tone(196, 0, 0.25, { type: 'sine', gain: 0.14 }); tone(174.6, 0.12, 0.3, { type: 'sine', gain: 0.1 }); },
    hint() { tone(880, 0, 0.3, { gain: 0.06 }); tone(1174.7, 0.1, 0.4, { gain: 0.05 }); },
    key() { [0, 2, 4, 6].forEach((n, i) => tone(PENTA[n] * 2, i * 0.12, 0.8, { type: 'triangle', gain: 0.11 })); },
    chest() { [0, 1, 2, 3, 4, 5, 6].forEach((n, i) => tone(PENTA[n], i * 0.08, 1.2, { type: 'triangle', gain: 0.08 })); },
    victory() {
      [0, 2, 4, 2, 4, 6].forEach((n, i) => tone(PENTA[n] * 2, i * 0.18, 0.7, { type: 'triangle', gain: 0.12 }));
      [0, 4].forEach((n, i) => tone(PENTA[n], 1.1 + i * 0.01, 1.6, { gain: 0.1 }));
    },
    type() { tone(1200 + Math.random() * 300, 0, 0.025, { type: 'square', gain: 0.008 }); }
  };

  function startAmbient() {
    if (!ensure() || ambientNodes) return;
    // Ruido filtrado = viento/agua
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = last * 3.5; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 700;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(); lfo.start();
    ambientNodes = { src, lfo };
    // Pequeñas melodías de vez en cuando
    const play = () => {
      const base = Math.floor(Math.random() * 3);
      [0, 1, 2].forEach((k, i) => tone(PENTA[base + k * 2 % 5], i * 0.35, 1.4, { type: 'sine', gain: 0.035, attack: 0.08 }));
      melodyTimer = setTimeout(play, 9000 + Math.random() * 9000);
    };
    melodyTimer = setTimeout(play, 4000);
  }

  function setMuted(m) {
    muted = m;
    if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.1);
  }

  function suspend(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }

  window.Sound = {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); startAmbient(); },
    play(name) { if (!ctx || muted) return; (sfx[name] || sfx.click)(); },
    setMuted, isMuted: () => muted, suspend
  };
})();
