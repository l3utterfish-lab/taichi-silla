// Música relajante original: el móvil la va tocando sobre la marcha, así que no se repite ni necesita internet.
(function () {
  const nota = m => 440 * Math.pow(2, (m - 69) / 12);
  const ACORDES = [[50, 57, 62, 66, 76], [47, 54, 62, 66, 74], [43, 55, 59, 66, 74], [45, 57, 62, 64, 71]];
  const ESCALA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83];
  const COMPAS = 9;
  let brio = 1; // menos de 1 = notas y acordes más seguidos

  // Monta los instrumentos sobre un contexto de audio.
  window.crearMusica = function (ctx) {
    const salida = ctx.createGain(), tono = ctx.createGain(), limite = ctx.createDynamicsCompressor();
    salida.gain.value = 0; tono.gain.value = 1;
    tono.connect(salida); salida.connect(limite); limite.connect(ctx.destination);

    // Eco de sala, fabricado con ruido que se apaga.
    const eco = ctx.createConvolver(), largo = Math.floor(ctx.sampleRate * 2.6), imp = ctx.createBuffer(2, largo, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < largo; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / largo, 3); }
    eco.buffer = imp;
    const mojado = ctx.createGain(); mojado.gain.value = 0.5; eco.connect(mojado); mojado.connect(tono);

    function voz(tipo, f, t, sube, dura, vol, destino) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + sube);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
      o.connect(g); destino.forEach(d => g.connect(d));
      o.start(t); o.stop(t + dura + 0.05);
    }
    const filtro = ctx.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 1100; filtro.connect(tono); filtro.connect(eco);

    function acorde(n, t) {
      ACORDES[n % ACORDES.length].forEach((m, i) => {
        voz("triangle", nota(m) * 1.0015, t, 3.5, COMPAS + 5, 0.05 - i * 0.004, [filtro]);
        voz("sine", nota(m) * 0.9985, t, 3, COMPAS + 5, 0.045, [filtro]);
      });
    }
    let pos = 5;
    function cuerda(t) {
      pos = Math.max(0, Math.min(ESCALA.length - 1, pos + Math.floor(Math.random() * 5) - 2));
      const f = nota(ESCALA[pos]);
      voz("triangle", f, t, 0.012, 3.2, 0.1, [tono, eco]);
      voz("sine", f * 2, t, 0.008, 1.4, 0.03, [tono, eco]);
    }
    function campana(t) {
      [[1, 0.12, 5], [2.01, 0.05, 3.5], [2.98, 0.03, 2.2]].forEach(([k, v, d]) => voz("sine", 587.3 * k, t, 0.01, d, v, [tono, eco]));
    }

    let proxAcorde = 0, proxCuerda = 0, n = 0;
    // Deja escrito lo que tiene que sonar hasta el instante dado.
    function hasta(t) {
      const ya = ctx.currentTime + 0.05;
      if (proxAcorde < ya - 1) proxAcorde = ya;
      if (proxCuerda < ya - 1) proxCuerda = ya + 3;
      while (proxAcorde < t) { acorde(n++, proxAcorde); proxAcorde += COMPAS * brio; }
      while (proxCuerda < t) { cuerda(proxCuerda); proxCuerda += [0.75, 1.5, 1.5, 2.25, 3][Math.floor(Math.random() * 5)] * brio; }
    }
    return { salida, tono, hasta, campana };
  };

  let ctx, m, reloj = 0, sonando = false, dormir = 0;
  window.Musica = {
    animar(k) { brio = k; },
    tocar() {
      // En iPhone, que suene aunque el interruptor lateral esté en silencio.
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* iPhone antiguo */ }
      try {
        if (!m) { const c = new (window.AudioContext || window.webkitAudioContext)(); m = crearMusica(c); ctx = c; }
      } catch (e) { return; } // sin música, pero la rutina sigue
      clearTimeout(dormir); ctx.resume();
      if (sonando) return;
      sonando = true;
      m.salida.gain.cancelScheduledValues(ctx.currentTime);
      m.salida.gain.setTargetAtTime(0.9, ctx.currentTime, 0.8);
      m.hasta(ctx.currentTime + 2);
      reloj = setInterval(() => m.hasta(ctx.currentTime + 2), 500);
    },
    parar() {
      if (!sonando) return;
      sonando = false; clearInterval(reloj);
      m.salida.gain.cancelScheduledValues(ctx.currentTime);
      m.salida.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      dormir = setTimeout(() => ctx.suspend(), 2500);
    },
    // Baja la música mientras habla la voz.
    bajar(si) { if (m) m.tono.gain.setTargetAtTime(si ? 0.4 : 1, ctx.currentTime, si ? 0.15 : 0.6); },
    campana() { if (sonando) m.campana(ctx.currentTime + 0.05); }
  };
})();
