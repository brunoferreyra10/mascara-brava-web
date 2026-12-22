// Todo el sonido se genera en el momento: golpes, público y base rítmica.
const Sonido = (() => {
  let ac, sal, ruido, gente, on = true, sig = 0, n = 0, nivel = 0, activo = false;
  function iniciar(v) {
    on = v;
    if (!ac) { try {
      ac = new (window.AudioContext || webkitAudioContext)(); sal = ac.createGain(); const k = ac.createDynamicsCompressor(); sal.connect(k); k.connect(ac.destination);
      ruido = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const f = ac.createBufferSource(), b = ac.createBiquadFilter(); f.buffer = ruido; f.loop = true; b.type = 'bandpass'; b.frequency.value = 700; b.Q.value = .6; gente = ac.createGain(); gente.gain.value = 0; f.connect(b); b.connect(gente); gente.connect(sal); f.start();
    } catch { ac = null; return; } }
    sal.gain.value = on ? .8 : 0; despierta();
  }
  const despierta = () => { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }, dormir = () => { if (ac) ac.suspend().catch(() => {}); };
  function tono(f1, f2, dur, vol, tipo = 'sine', t = ac.currentTime) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(sal); o.start(t); o.stop(t + dur); }
  function soplo(fr, dur, vol, tipo = 'lowpass', t = ac.currentTime) { const f = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); f.buffer = ruido; b.type = tipo; b.frequency.value = fr; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); f.connect(b); b.connect(g); g.connect(sal); f.start(t, Math.random()); f.stop(t + dur); }
  const campana = t => { for (const f of [1180, 1770, 2660]) tono(f, f * .99, .9, .12, 'sine', t); };
  const S = {
    lanza: () => { soplo(1800, .14, .25, 'highpass'); tono(240, 620, .12, .1, 'triangle'); },
    golpe: c => { tono(190, 50, .14, .6); soplo(2400, .08, .4); tono(300 + Math.min(c, 24) * 28, 260 + Math.min(c, 24) * 28, .08, .1, 'square'); },
    cae: c => { tono(150, 36, .24, .8); soplo(3200, .13, .55); const f = 330 * 2 ** ([0, 2, 4, 7, 9][c % 5] / 12 + Math.min(2, Math.floor(c / 5) % 3)); tono(f, f * 1.01, .16, .13, 'square'); },
    cuerda: k => tono(130 + k * 50, 420 + k * 90, .18, .3, 'triangle'), bloqueo: () => { tono(900, 700, .1, .25, 'square'); tono(1300, 900, .16, .14, 'triangle'); },
    herido: () => { tono(320, 60, .4, .5, 'sawtooth'); soplo(900, .3, .6); }, boom: () => { tono(120, 26, .45, .9); soplo(1000, .4, .8); }, rayo: () => { tono(1900, 240, .13, .16, 'sawtooth'); }, sinaire: () => tono(140, 90, .1, .2, 'square'),
    perfecto: () => { const a = ac.currentTime; tono(880, 1320, .1, .22, 'triangle', a); tono(1320, 1980, .22, .2, 'triangle', a + .07); soplo(5000, .2, .2, 'highpass'); },
    avisa: () => tono(660, 740, .07, .09, 'square'), rompe: () => soplo(4000, .07, .3), pared: () => { tono(90, 40, .3, .8); }, brinca: () => tono(110, 420, .4, .3, 'triangle'), cae_jefe: () => { tono(80, 24, .6, 1); soplo(500, .5, .9); }, tira: () => soplo(1300, .12, .2, 'bandpass'), cura: () => { tono(520, 780, .14, .25); tono(780, 1040, .2, .2, 'sine', ac.currentTime + .12); },
    ronda: () => { campana(ac.currentTime); campana(ac.currentTime + .22); }, gana: () => { campana(ac.currentTime); nivel = 1.4; }, fin: () => { for (let i = 0; i < 3; i++) tono(95, 40, .3, .8, 'sine', ac.currentTime + .15 + i * .26); }, poder: () => [392, 523, 659].forEach((f, i) => tono(f, f, .16, .16, 'square', ac.currentTime + i * .07)), plancha: () => tono(130, 40, .2, .6),
  };
  let racha = 0, tMon = 0;
  Object.assign(S, {
    moneda: () => { const a = ac.currentTime; racha = a - tMon < .4 ? Math.min(12, racha + 1) : 0; tMon = a; tono(980 * 2 ** (racha / 12), 1320 * 2 ** (racha / 12), .09, .07, 'square'); }, premio: () => [523, 659, 784, 1046].forEach((f, i) => tono(f, f, .2, .16, 'square', ac.currentTime + i * .09)), revive: () => { tono(200, 1200, .6, .3, 'triangle'); campana(ac.currentTime + .3); },
    cadena: () => { soplo(5200, .12, .22, 'highpass'); tono(1500, 700, .09, .07, 'square'); }, esfuma: () => { tono(700, 180, .25, .12, 'triangle'); soplo(2600, .2, .14, 'highpass'); }, aparece: () => tono(180, 760, .16, .16, 'triangle'), sana: () => [440, 554, 659].forEach((f, i) => tono(f, f, .14, .1, 'triangle', ac.currentTime + i * .06)), lazo: () => { soplo(3200, .12, .4, 'bandpass'); tono(520, 130, .14, .2, 'sawtooth'); }, geiser: () => { tono(100, 30, .3, .6); soplo(800, .3, .5); },
    bombazo: () => { tono(160, 22, .8, 1.2); soplo(700, .8, 1); soplo(4500, .25, .5); }, caja: () => [660, 880].forEach((f, i) => tono(f, f, .1, .14, 'triangle', ac.currentTime + i * .08)),
    junta: () => [523, 784, 1046].forEach((f, i) => tono(f, f, .1, .16, 'square', ac.currentTime + i * .05)), usa: () => { tono(200, 900, .3, .25, 'sawtooth'); campana(ac.currentTime + .05); },
  });
  const toca = (k, v) => { if (ac && on && S[k]) try { S[k](v); } catch {} };
  const evento = e => toca(e.t, e.t === 'cuerda' ? e.n : e.combo || 0);
  // Base: bombo, palmas y un bajo que entra cuando el combo crece.
  function animo(combo, vivo) {
    if (!ac || !on) return;
    nivel += (Math.min(1, combo / 25) - nivel) * .03; gente.gain.setTargetAtTime(.03 + nivel * .16, ac.currentTime, .1);
    if (vivo && !activo) { sig = ac.currentTime + .05; n = 0; } activo = vivo; if (!vivo) return;
    if (sig < ac.currentTime - .3) sig = ac.currentTime;
    while (sig < ac.currentTime + .12) {
      const p = n % 16, comp = Math.floor(n / 16) % 4; if (p % 4 === 0) tono(120, 42, .16, .4, 'sine', sig); if (p === 4 || p === 12) soplo(1900, .1, .16, 'bandpass', sig); if (p % 2) soplo(7500, .03, .05, 'highpass', sig);
      if ([0, 3, 6, 10, 12, 14].includes(p)) { const f = [55, 55, 65.4, 49][comp] * (p === 14 ? 1.5 : 1); tono(f, f, .13, .16, 'sawtooth', sig); }
      if (combo >= 10 && [0, 3, 6].includes(p)) for (const k of [4, 4.76, 6]) { const f = [55, 55, 65.4, 49][comp] * k; tono(f, f, .1, .035, 'square', sig); }
      sig += 60 / 132 / 4; n++;
    }
  }
  return { iniciar, despierta, dormir, toca, evento, animo };
})();
