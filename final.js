// Pantallas de cierre: jefe vencido, arma nueva, monedas y derrota. Un premio por vez.
// Final.mostrar(pasos) recibe datos ya calculados; no guarda ni decide nada de la partida.
const Final = (() => {
  const L = Luchadores, TAU = Math.PI * 2, T = '#210a2e', calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let cv, g, W = 0, H = 0, esc = 0, pasos = [], i = 0, t = 0, papel = [], hecho = {}, cuenta = 0, libre = 0, op = {};
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), num = n => Math.round(n).toLocaleString('es');
  const bote = x => (x = lim(x)) === 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.sin((x * 9 - .75) * TAU / 3);
  const una = (k, cuando, f) => { if (t >= cuando && !hecho[k]) { hecho[k] = 1; f(); } };

  // --- Armas en grande, centradas, de radio r ---
  const trazo = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  function pieza(f, c, r) { g.beginPath(); f(); g.fillStyle = c; g.fill(); trazo(T, r * .085); }
  const ARMA = {
    silla: r => L.silla(g, r),
    guantes: r => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.translate(r * .55, 0); g.rotate(.2);
      pieza(() => g.roundRect(-r * .34, r * .42, r * .74, r * .5, r * .12), '#ff2e74', r); g.fillStyle = '#ffd23c'; g.fillRect(-r * .3, r * .62, r * .66, r * .1);
      pieza(() => g.roundRect(-r * .48, -r * .85, r * 1.02, r * 1.32, r * .42), '#cfd8e6', r);
      g.fillStyle = '#fff9'; g.beginPath(); g.ellipse(-r * .16, -r * .55, r * .13, r * .24, .4, 0, TAU); g.fill();
      g.beginPath(); for (const x of [-.2, .06, .3]) { g.moveTo(r * x, -r * .78); g.lineTo(r * x, -r * .42); } g.lineCap = 'round'; trazo('#8b9bb4', r * .06);
      pieza(() => g.roundRect(-r * .66, -r * .32, r * .42, r * .62, r * .2), '#e8eef7', r);
      g.fillStyle = '#7485a0'; for (const x of [-.12, .1, .32]) { g.beginPath(); g.arc(r * x, r * .2, r * .055, 0, TAU); g.fill(); } g.restore(); } },
    cadena: r => { const n = 9, P = k => { const u = k / (n - 1) * 2 - 1; return [u * r * 1.15, Math.sin(u * 3.1) * r * .5]; }, es = k => { const [x, y] = P(k), a = P(Math.max(0, k - 1)), b = P(Math.min(n - 1, k + 1)); g.save(); g.translate(x, y); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); };
      for (const par of [1, 0]) for (let k = 0; k < n; k++) if (k % 2 === par) { es(k); if (par) { pieza(() => g.roundRect(-r * .22, -r * .07, r * .44, r * .14, r * .07), '#9fb0c6', r); } else { g.beginPath(); g.roundRect(-r * .23, -r * .16, r * .46, r * .32, r * .16); trazo(T, r * .23); trazo('#dfe7f3', r * .1); } g.restore(); } },
    cinturon: r => { pieza(() => { g.moveTo(-r * 1.3, -r * .42); g.quadraticCurveTo(0, -r * .02, r * 1.3, -r * .42); g.lineTo(r * 1.3, r * .16); g.quadraticCurveTo(0, r * .62, -r * 1.3, r * .16); g.closePath(); }, '#51205f', r);
      for (const s of [-1, 1]) pieza(() => g.ellipse(s * r * .92, -r * .06, r * .2, r * .24, s * -.2, 0, TAU), '#ffc21f', r);
      pieza(() => g.ellipse(0, r * .14, r * .72, r * .66, 0, 0, TAU), '#ffc21f', r); g.beginPath(); g.ellipse(0, r * .14, r * .56, r * .5, 0, 0, TAU); g.fillStyle = '#ffe88a'; g.fill();
      pieza(() => { [[.12, -.36], [-.3, .22], [-.04, .22], [-.14, .64], [.32, .02], [.05, .02]].forEach(([x, y], k) => k ? g.lineTo(r * x, r * y) : g.moveTo(r * x, r * y)); g.closePath(); }, '#2ee6d6', r); },
  };

  function festejo(n, x, y) { if (calma) return; const c = ['#ffd23c', '#ff4fa0', '#fff', '#2ee6d6', '#ff7a1a']; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 260 + Math.random() * 420; papel.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, va: (Math.random() - .5) * 14, c: c[k % 5], w: 7 + Math.random() * 7 }); } }
  function rayos(cx, cy, c) { g.save(); g.translate(cx, cy); g.rotate(calma ? 0 : t * .16); g.fillStyle = c; const R = Math.hypot(W, H); for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, k * TAU / 14, (k + .5) * TAU / 14); g.fill(); } g.restore(); }
  function estrella(x, y, r, llena, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * .5 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; trazo(T, r * .34); g.fillStyle = llena ? '#ffd23c' : '#0006'; g.fill(); if (llena) { g.fillStyle = '#fff6'; g.beginPath(); g.arc(-r * .24, -r * .24, r * .17, 0, TAU); g.fill(); } g.restore(); }
  function lona(y) { g.fillStyle = '#1c082899'; g.beginPath(); g.ellipse(W / 2, y, Math.min(W * .47, 230), 34, 0, 0, TAU); g.fill(); }

  const ESCENA = {
    jefe(x, a, b, alto, cx) {
      const hay = x.estrellas !== undefined, re = hay ? Math.min(38, W * .1, alto * .12) : 0, ye = a + re * 1.5 + 6, piso = b - 56, r = Math.min((alto - re * 3) * .17, W * .14, 62), cae = calma ? 1 : lim(t / .35), y = piso - 6 - (1 - cae * cae) * 200;
      lona(piso); L.poner(g, x.jefe, 'mareo', cx + r * 2, piso - r * .75, r * 1.05, { rot: -1.5 });
      L.poner(g, x.yo, 'carga', cx - r * .1, y - r * 1.85 - (calma || t < .7 ? 0 : Math.abs(Math.sin((t - .7) * 5)) * r * .35), r * .92, { tinte: 'borde' });
      if (hay) for (let k = 0; k < 3; k++) { const X = cx + (k - 1) * re * 2.5, Y = ye + (k === 1 ? -4 : 6), nueva = k + 1 === x.nueva; estrella(X, Y, re, k < x.estrellas && !nueva);
        if (nueva) { const q = calma ? 1 : lim((t - .6) / .28); if (q > 0) { g.globalAlpha = q; estrella(X, Y, re * (1 + (1 - q) * 3.2) * (t > .88 && !calma ? 1 + .12 * Math.exp(-(t - .88) * 7) * Math.cos((t - .88) * 26) : 1), true, (1 - q) * -1.4); g.globalAlpha = 1; } una('e', .88, () => { festejo(46, X, Y); op.suena('premio'); op.vibra(60); }); } }
      if (!x.nueva) una('e', .5, () => { festejo(34, cx, a + 40); op.suena('premio'); });
    },
    arma(x, a, b, alto, cx) {
      const cy = a + alto / 2, r = Math.min(alto * .27, W * .24, 118), k = calma ? 1 : bote(t / .8), gr = g.createRadialGradient(cx, cy, 0, cx, cy, r * 2.3);
      gr.addColorStop(0, '#fff3a8'); gr.addColorStop(.45, '#ffd23c99'); gr.addColorStop(1, '#ffd23c00'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * 2.3, 0, TAU); g.fill();
      g.save(); g.translate(cx, cy + r * .1 + (calma ? 0 : Math.sin(t * 2.2) * 7)); if (!calma) g.rotate(Math.sin(t * 1.6) * .07 + (1 - lim(t / .5)) * 2.5); g.scale(k, k); ARMA[x.arma](r); g.restore();
      una('p', .3, () => { festejo(70, cx, cy); op.suena('premio'); op.vibra(90); });
    },
    monedas(x, a, b, alto, cx) {
      if (alto > 80) L.poner(g, x.yo, 'carga', cx, b - 8 - (calma ? 0 : Math.abs(Math.sin(t * 4)) * 8), Math.min(alto * .23, 58), { tinte: 'borde' });
      const m = x.filas.reduce((s, [, v], k) => s + v * (calma ? 1 : lim((t - .3 - k * .35) / .35)), 0) + (x.extra ? x.extra.v * lim((t - x.extra.t) / .7) : 0), e = document.getElementById('total'); if (e) e.textContent = num(m); const paso = Math.floor(t * 14); if (m > cuenta && paso !== hecho.k) { hecho.k = paso; op.suena('moneda'); } cuenta = m;
    },
    pierde(x, a, b, alto, cx) {
      const an = Math.min(W - 40, 360), y = a + 16, q = 1 - (1 - x.queda) * (calma ? 1 : lim((t - .3) / .7) ** .6), l = (an - 10) * q;
      g.fillStyle = T; g.beginPath(); g.roundRect(cx - an / 2, y, an, 34, 17); g.fill(); g.fillStyle = '#ffffff30'; g.beginPath(); g.roundRect(cx - an / 2 + 5, y + 5, an - 10, 24, 12); g.fill();
      if (l > 1) { g.fillStyle = '#f0263c'; g.beginPath(); g.roundRect(cx - an / 2 + 5, y + 5, l, 24, 12); g.fill(); g.fillStyle = '#fff5'; g.fillRect(cx - an / 2 + 14, y + 9, Math.max(0, l - 18), 5); }
      const piso = b - 40, r = Math.min((alto - 78) * .2, W * .14, 62), n = x.rivales.length, br = k => calma ? 0 : Math.abs(Math.sin(t * 3 + k)) * 5; lona(piso);
      if (n === 1 && x.jefe) L.poner(g, x.rivales[0], 'carga', cx + r * 1.1, piso - br(0), r); else x.rivales.forEach((k, j) => L.poner(g, k, 'anda', cx + r * (.3 + j * 1.15), piso - (j % 2 ? r * .3 : 0) - br(j), r * .72, { izq: true }));
      L.poner(g, x.yo, 'mareo', cx - r * .7, piso - r * .5, r * .72, { rot: -1.5, tinte: 'borde' });
    },
  };
  const DURA = { jefe: 1.5, arma: 1.2, pierde: 1.3 }, dura = x => calma ? .35 : x.tipo === 'monedas' ? .9 + x.filas.length * .35 : DURA[x.tipo];

  function poner() {
    const x = pasos[i], q = id => document.getElementById(id); t = 0; papel = []; hecho = {}; cuenta = 0; q('fT').textContent = x.titulo; q('fS').textContent = x.sub || ''; q('fA').innerHTML = x.abajo; const e = q('fT'); e.className = ''; void e.offsetWidth; e.className = 'entra';
    if (x.alMostrar) x.alMostrar(); if (x.tipo === 'pierde') op.suena('herido');
  }
  function pintar(dt) {
    const e = Math.min(3, devicePixelRatio || 1); if (innerWidth !== W || innerHeight !== H || e !== esc) { W = innerWidth; H = innerHeight; esc = e; cv.width = W * e; cv.height = H * e; g.setTransform(e, 0, 0, e, 0, 0); }
    const x = pasos[i]; if (!x) return; t += dt; const a = document.getElementById('fT').parentNode.getBoundingClientRect().bottom, b = document.getElementById('fA').getBoundingClientRect().top;
    g.fillStyle = x.fondo[1]; g.fillRect(0, 0, W, H); rayos(W / 2, (a + b) / 2, x.fondo[0]); ESCENA[x.tipo](x, a, b, Math.max(40, b - a), W / 2);
    for (const p of papel) { p.vy = Math.min(p.vy + 620 * dt, 210); p.vx *= Math.exp(-.9 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.a * 1.7)); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 3, p.w, p.w * .66); g.restore(); }
    papel = papel.filter(p => p.y < H + 20);
  }
  // Un toque durante la animación la termina; recién después responden los botones. Así un toque apurado no saltea un premio.
  function tocar(ev) {
    const x = pasos[i]; if (!x) return; if (t < dura(x)) { ev.preventDefault(); ev.stopPropagation(); t = dura(x); libre = performance.now() + 400; document.querySelectorAll('#fin .entra').forEach(k => k.getAnimations().forEach(a => a.finish())); return; }
    if (performance.now() < libre) { ev.preventDefault(); ev.stopPropagation(); return; } // toques seguidos: no pasa de largo
    const b = ev.target.closest('button[data-a]'); if (!b) return; if (b.dataset.usa) op.usar(b.dataset.usa); if (b.dataset.a === 'sigue') { i++; poner(); } else op.accion(b.dataset.a);
  }
  function dibujar(c, id) { const antes = g; g = c.getContext('2d'); const r = c.width * .32; g.setTransform(1, 0, 0, 1, c.width / 2, c.height / 2); g.clearRect(-c.width, -c.height, c.width * 2, c.height * 2); g.save(); ARMA[id](r); g.restore(); g = antes; }
  // Suma monedas a la pantalla de premio ya abierta.
  function sumar(v) { pasos[i].extra = { v, t }; const r = document.getElementById('total').getBoundingClientRect(); festejo(46, r.left + r.width / 2, r.top); op.suena('premio'); }
  return { sumar, dibujar, iniciar(o) { op = o; cv = document.getElementById('cF'); g = cv.getContext('2d'); document.getElementById('fin').addEventListener('click', tocar, true); }, mostrar(l) { pasos = l; i = 0; poner(); }, pintar, get paso() { return pasos[i]; } };
})();
