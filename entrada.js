// Entrada de dos segundos: el luchador cae al ring y aparece el nombre. Un toque la saltea.
const Entrada = (() => {
  const calma = matchMedia('(prefers-reduced-motion:reduce)').matches, TAU = Math.PI * 2;
  let t = 0, viva = false, fin = null, cv, g, polvo = null;
  function mostrar(alTerminar) {
    const c = document.getElementById('entrada'); cv = c.querySelector('canvas'); g = cv.getContext('2d'); fin = alTerminar; viva = true; t = 0; polvo = null; c.classList.add('si');
    c.onpointerdown = e => { e.preventDefault(); terminar(); }; setTimeout(terminar, 4000); // por si el teléfono no dibuja
  }
  function terminar() { if (!viva) return; viva = false; const c = document.getElementById('entrada'); c.classList.add('chau'); setTimeout(() => c.remove(), 260); fin(); }
  function pintar(dt, yo) {
    if (!viva) return; t += dt; const W = innerWidth, H = innerHeight, e = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * e) || cv.height !== Math.round(H * e)) { cv.width = Math.round(W * e); cv.height = Math.round(H * e); }
    g.setTransform(e, 0, 0, e, 0, 0); g.fillStyle = '#0d5f66'; g.fillRect(0, 0, W, H); const cx = W / 2, piso = H * .74, r = Math.min(W * .2, H * .115, 96), c = calma ? 1 : Math.min(1, t / .38), golpe = t - .38;
    g.save(); g.translate(cx, piso - r * 2); g.rotate(calma ? 0 : t * .2); g.fillStyle = '#17938f'; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, W + H, k * TAU / 14, (k + .5) * TAU / 14); g.fill(); } g.restore();
    if (!calma && golpe > 0 && golpe < .3) g.translate((Math.random() - .5) * 22 * (1 - golpe / .3), (Math.random() - .5) * 22 * (1 - golpe / .3));
    g.fillStyle = '#1c082899'; g.beginPath(); g.ellipse(cx, piso, r * 2.1 * c, r * .4 * c, 0, 0, TAU); g.fill();
    if (!calma && golpe > 0 && golpe < .6) { polvo = polvo || Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * TAU), 12 + Math.random() * 16]); g.fillStyle = '#e6fff9'; g.globalAlpha = 1 - golpe / .6; for (const [x, q] of polvo) { g.beginPath(); g.arc(cx + x * r * (1 + golpe * 4), piso - q * golpe * 2, q * (1 + golpe), 0, TAU); g.fill(); } g.globalAlpha = 1; }
    const ap = !calma && golpe > 0 && golpe < .25 ? Math.sin(golpe / .25 * Math.PI) * .22 : 0; Luchadores.poner(g, yo, 'carga', cx, piso - (1 - c * c) * H * .85, r, { sx: 1 + ap, sy: 1 - ap, tinte: 'borde' });
    if (t > 1.9) terminar();
  }
  return { mostrar, pintar, terminar, get viva() { return viva; } };
})();
