// El ring, el público, los efectos y el orden en que se pinta todo. Mundo: 360 x 540.
const Dibujo = (() => {
  const C = Combate, L = Luchadores, { W, H, R } = C, cv = document.getElementById('c'), g = cv.getContext('2d'), T = '#210a2e', TAU = Math.PI * 2, V = 1.08; // V: figura algo mayor que su zona de golpe
  let tope = 2, demora = .016, cuadros = 0, k = 1, ox = 0, oy = 0, vw = 0, vh = 0, dpr = 1, fondo, frente, gradas = [], borde, luzCono, t = 0, tiembla = 0, flash = 0, blanco = 0, zoom = 0, part = [], letras = [], aros = [], lineas = [], estela = [], fotos = [], cartel = null, mira0 = 1;
  const COL = { rudo: '#7a35d8', silla: '#ffc21f', toro: '#cf3216', bomba: '#ff7a1a', escudo: '#2766e6', jefe: '#ffc21f', fantasma: '#8fa3ff', curandero: '#2fae6b', lazo: '#c98a3a', catrin: '#ff4fa0', volcan: '#ff6a1a' };
  // Cada ring tiene su lona, su emblema y su faldón.
  const LONAS = [
    { luz: ['#5fe0cc', '#26b8aa', '#0c7f83'], borde: '#0a6f70', linea: '#06545a30', falda: ['#ff2e74', '#8c0c45'], filo: '#ffd23c' },
    { luz: ['#a98bf0', '#6b49c4', '#38227d'], borde: '#2b1a63', linea: '#1c0f4a40', falda: ['#ff7a1a', '#8f2f08'], filo: '#ff4fa0' },
    { luz: ['#f0a05a', '#c4532d', '#6d2018'], borde: '#4a1210', linea: '#3a0c0a40', falda: ['#c41f1f', '#4d0909'], filo: '#ffb300' },
  ];
  let anillo = 0;
  const BON = { bomba: '#ff5a1f', doble: '#ff2e74', gigante: '#7a35d8', campana: '#c76a00' };
  const ICO = {
    bomba: 'M10 8a7 7 0 100 14 7 7 0 000-14zM14 9l3-3M17 6c1-3 4-3 4-1', doble: 'M12 3a4 4 0 010 8 4 4 0 010-8zM6 21c0-8 12-8 12 0M4 6a3 3 0 000 5M1 18c0-3 1-4 3-5M20 6a3 3 0 010 5M23 18c0-3-1-4-3-5',
    gigante: 'M12 21V4M5 11l7-7 7 7M5 21h14', campana: 'M5 17c2-2 1-9 7-10 6 1 5 8 7 10zM12 3v4M10 20c1 2 3 2 4 0',
  };
  const estrella = (c, x, y, a, b, n = 5, r0 = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, q = r0 + i * Math.PI / n; c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } c.closePath(); };
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const mundo = (x, y) => ({ x: (x - ox) / k, y: (y - oy) / k });
  const circ = (x, y, r, c, b) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (b) { g.strokeStyle = T; g.lineWidth = b; g.stroke(); } };

  function medir() {
    dpr = Math.min(tope, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = vw * dpr; cv.height = vh * dpr;
    k = Math.min(vw / (W + 38), (vh - 142) / (H + 72), 1.6); ox = (vw - W * k) / 2; oy = 60 + 42 * k + Math.max(0, (vh - 142 - (H + 72) * k) / 2);
    L.escala(k * dpr); armarRing(); armarPublico();
  }
  function armarRing() {
    const N = LONAS[anillo];
    fondo = lienzo(cv.width, cv.height); const f = fondo.getContext('2d'), e = () => f.setTransform(dpr * k, 0, 0, dpr * k, ox * dpr, oy * dpr); e();
    f.fillStyle = '#12041bcc'; f.beginPath(); f.ellipse(W / 2, H + 52, W * .66, 34, 0, 0, TAU); f.fill();
    // faldón con olanes
    const z = f.createLinearGradient(0, H, 0, H + 52); z.addColorStop(0, N.falda[0]); z.addColorStop(1, N.falda[1]); f.fillStyle = z; f.fillRect(-15, H, W + 30, 50); f.fillStyle = '#00000026'; for (let x = -15; x < W + 15; x += 26) f.fillRect(x, H + 12, 9, 38);
    f.fillStyle = N.filo; f.fillRect(-15, H + 12, W + 30, 4);
    f.font = '21px "Bowlby One",Impact,sans-serif'; f.textAlign = 'center'; f.textBaseline = 'middle'; f.fillStyle = '#fff'; f.fillText(C.RINGS[anillo].nombre.toUpperCase(), W / 2, H + 33);
    // lona con luz al centro
    f.fillStyle = N.borde; f.beginPath(); f.roundRect(-15, -15, W + 30, H + 28, 7); f.fill(); f.save(); f.beginPath(); f.roundRect(-9, -9, W + 18, H + 17, 4); f.clip();
    const l = f.createRadialGradient(W / 2, H * .42, 40, W / 2, H * .48, 380); l.addColorStop(0, N.luz[0]); l.addColorStop(.45, N.luz[1]); l.addColorStop(1, N.luz[2]); f.fillStyle = l; f.fillRect(-12, -12, W + 24, H + 24);
    f.fillStyle = '#ffffff12'; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; f.beginPath(); f.moveTo(W / 2, H / 2); f.arc(W / 2, H / 2, 430, a, a + TAU / 32); f.fill(); }
    f.strokeStyle = '#ffffff5e'; f.lineWidth = 5; f.beginPath(); f.arc(W / 2, H / 2, 104, 0, TAU); f.stroke(); f.lineWidth = 2; f.beginPath(); f.arc(W / 2, H / 2, 94, 0, TAU); f.stroke(); emblema(f);
    f.strokeStyle = N.linea; f.lineWidth = 1.5; for (const y of [H * .25, H * .5, H * .75]) { f.beginPath(); f.moveTo(-9, y); f.lineTo(W + 9, y); f.stroke(); }
    for (let i = 0; i < 46; i++) { const x = (i * 97 + 31) % W, y = (i * 173 + 60) % H, a = i * 1.7; f.strokeStyle = i % 3 ? '#063f4426' : '#ffffff22'; f.lineWidth = 1 + i % 3; f.beginPath(); f.arc(x, y, 9 + i % 13, a, a + .9); f.stroke(); }
    f.strokeStyle = '#063f4455'; f.lineWidth = 12; f.strokeRect(-9, -9, W + 18, H + 17); f.restore();
    // cuerdas y postes del fondo, en frente los de adelante
    frente = lienzo(cv.width, cv.height); const p = frente.getContext('2d'); p.setTransform(dpr * k, 0, 0, dpr * k, ox * dpr, oy * dpr); poste(f, -11, -10); poste(f, W + 11, -10); poste(p, -11, H + 9); poste(p, W + 11, H + 9);
    // papel picado colgado
    f.setTransform(dpr, 0, 0, dpr, 0, 0); const y0 = 58, n = Math.ceil(vw / 34); f.strokeStyle = '#fff8'; f.lineWidth = 1.5; f.beginPath(); for (let i = 0; i <= 40; i++) f.lineTo(vw * i / 40, y0 + Math.sin(i / 40 * Math.PI) * 12); f.stroke();
    for (let i = 0; i < n; i++) { const x = (i + .5) * vw / n, y = y0 + Math.sin((i + .5) / n * Math.PI) * 12, a = 13; f.fillStyle = ['#ff2e74', '#ffd23c', '#26b8aa', '#ff7a1a', '#9b5cf0'][i % 5]; f.beginPath(); f.moveTo(x - a, y); f.lineTo(x + a, y); f.lineTo(x + a, y + 17); for (let j = 0; j < 4; j++) { f.lineTo(x + a - (j + .5) * a / 2, y + 22); f.lineTo(x + a - (j + 1) * a / 2, y + 17); } f.fill(); f.fillStyle = '#2b0f3a99'; estrella(f, x, y + 9, 5, 2.2); f.fill(); }
  }
  function emblema(f) {
    f.save(); f.translate(W / 2, H / 2);
    if (anillo === 0) { f.fillStyle = '#ff2e7466'; estrella(f, 0, 4, 88, 36); f.fill(); f.strokeStyle = '#ffffff59'; f.lineWidth = 3; f.stroke(); }
    if (anillo === 1) {
      f.globalAlpha = .42; f.fillStyle = '#fbf8ff'; f.beginPath(); f.arc(0, -12, 58, 2.5, TAU + .64); f.lineTo(30, 62); f.lineTo(-30, 62); f.closePath(); f.fill();
      f.fillStyle = '#38227d'; for (const s of [-1, 1]) { f.beginPath(); f.ellipse(s * 24, -6, 17, 19, 0, 0, TAU); f.fill(); } f.beginPath(); f.moveTo(0, 14); f.lineTo(9, 30); f.lineTo(-9, 30); f.fill(); for (let i = -2; i < 3; i++) f.fillRect(i * 11 - 1.5, 40, 3, 20);
      f.globalAlpha = .38; for (let i = 0; i < 54; i++) { const a = i * 2.4, d = i < 26 ? 99 + (i % 3) * 5 : 125 + (i * 37) % 150, x = Math.cos(a) * d, y = Math.sin(a) * d * 1.35, r = 3.2 + i % 3; f.fillStyle = i % 2 ? '#ff7ac0' : '#d9c8ff'; f.beginPath(); for (let k = 0; k < 6; k++) f.arc(x + Math.cos(k * 1.05) * r * .7, y + Math.sin(k * 1.05) * r * .7, r * .6, 0, TAU); f.fill(); }
    }
    if (anillo === 2) {
      f.fillStyle = '#4a121066'; f.beginPath(); f.moveTo(-84, 58); f.lineTo(-26, -34); f.lineTo(26, -34); f.lineTo(84, 58); f.closePath(); f.fill(); f.fillStyle = '#ffb30088'; f.beginPath(); f.moveTo(-26, -34); f.quadraticCurveTo(-30, -84, 2, -88); f.quadraticCurveTo(34, -78, 26, -34); f.lineTo(12, -6); f.lineTo(4, -24); f.lineTo(-6, 14); f.lineTo(-14, -20); f.fill();
      // grietas encendidas
      for (let i = 0; i < 9; i++) { let a = i * .7 + .3, x = Math.cos(a) * 285, y = Math.sin(a) * 340; const p = new Path2D(); p.moveTo(x, y); for (let k = 0; k < 6; k++) { x -= Math.cos(a) * 26 + ((i * 7 + k * 13) % 9 - 4) * 4; y -= Math.sin(a) * 26 + ((i * 11 + k * 5) % 9 - 4) * 4; p.lineTo(x, y); } f.lineJoin = 'round'; f.strokeStyle = '#3a0c0a88'; f.lineWidth = 9; f.stroke(p); f.strokeStyle = '#ff7a1acc'; f.lineWidth = 4; f.stroke(p); f.strokeStyle = '#ffe14a'; f.lineWidth = 1.4; f.stroke(p); }
    }
    f.restore();
  }
  function poste(f, x, y) {
    const z = f.createLinearGradient(x - 6, 0, x + 6, 0); z.addColorStop(0, '#f7f9ff'); z.addColorStop(.5, '#b9c3d6'); z.addColorStop(1, '#69738c'); f.fillStyle = z; f.strokeStyle = T; f.lineWidth = 2.4; f.beginPath(); f.roundRect(x - 6, y - 44, 12, 50, 3); f.fill(); f.stroke();
    f.fillStyle = '#f0263c'; f.beginPath(); f.roundRect(x - 9, y - 38, 18, 32, 5); f.fill(); f.stroke(); f.fillStyle = '#ffffff44'; f.fillRect(x - 6, y - 35, 4, 26); f.fillStyle = '#ffd23c'; f.beginPath(); f.arc(x, y - 46, 6, 0, TAU); f.fill(); f.stroke();
  }
  function armarPublico() {
    const pie = [['#5a2a72', '#7d3f8f'], ['#4a2264', '#6a3480'], ['#662f6e', '#8e4a84']]; gradas = [0, 1, 2].map(() => { const l = lienzo(vw * dpr, (vh + 50) * dpr); l.q = l.getContext('2d'); l.q.scale(dpr, dpr); l.carteles = []; return l; });
    let f = 0; for (let y = 34; y < vh + 60; f++) {
      const bajo = y > oy + H * k, tam = bajo ? 36 : 20 + Math.min(1, y / Math.max(1, oy + H * k)) * 12;
      for (let x = (f % 2) * tam * .6 - 6, c = 0; x < vw + tam; x += tam * 1.12, c++) {
        if (x > ox - 14 * k && x < ox + (W + 14) * k && y > oy + 4 * k && y < oy + (H + 34) * k) continue;
        const h = (f * 31 + c * 17 + f * c) % 13, l = gradas[h % 3], q = l.q, Y = y + 25, [ropa, piel] = pie[h % 3], r = tam * .33;
        q.fillStyle = ropa; q.beginPath(); q.roundRect(x - tam * .48, Y + r * .75, tam * .96, tam * 1.5, tam * .34); q.fill();
        if (h % 5 === 1) { q.strokeStyle = piel; q.lineWidth = tam * .17; q.lineCap = 'round'; q.beginPath(); q.moveTo(x - tam * .38, Y + r * 1.6); q.lineTo(x - tam * .46, Y - r * 1.5); q.moveTo(x + tam * .38, Y + r * 1.6); q.lineTo(x + tam * .46, Y - r * 1.5); q.stroke(); }
        q.fillStyle = piel; q.beginPath(); q.arc(x, Y, r, 0, TAU); q.fill(); q.fillStyle = '#2b0f3a'; q.beginPath(); q.arc(x, Y - r * .2, r * 1.02, Math.PI, TAU); q.fill();
        if (h === 3 || h === 9) { q.fillStyle = h === 3 ? '#c98a4a' : '#a8507a'; q.beginPath(); q.ellipse(x, Y - r * .45, r * 1.75, r * .42, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(x, Y - r * .6, r * .72, Math.PI, TAU); q.fill(); }
        if (h === 6 && !bajo) { q.fillStyle = '#d8466f'; q.beginPath(); q.arc(x, Y, r, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.fillRect(x - r * .6, Y - r * .3, r * .45, r * .35); q.fillRect(x + r * .15, Y - r * .3, r * .45, r * .35); }
        if (h === 4) l.carteles.push([x, y - tam, tam]);
      }
      y += tam * .92;
    }
    borde = lienzo(64, 128); let b = borde.getContext('2d'); b.scale(1, 2); let z = b.createRadialGradient(32, 30, 17, 32, 32, 44); z.addColorStop(0, '#1a062600'); z.addColorStop(1, '#1a0626e8'); b.fillStyle = z; b.fillRect(0, 0, 64, 64);
    luzCono = lienzo(64, 256); b = luzCono.getContext('2d'); z = b.createLinearGradient(0, 0, 0, 256); z.addColorStop(0, '#fff6c855'); z.addColorStop(1, '#fff6c800'); b.fillStyle = z; b.beginPath(); b.moveTo(28, 0); b.lineTo(36, 0); b.lineTo(64, 256); b.lineTo(0, 256); b.fill();
  }
  function publico(combo, dt) {
    g.fillStyle = '#2b0f3a'; g.fillRect(0, 0, vw, vh); const salto = 1.5 + Math.min(combo, 30) * .3;
    gradas.forEach((l, n) => { const b = Math.abs(Math.sin(t * (4 + n) + n * 2)) * salto; g.drawImage(l, 0, -25 - b, vw, vh + 50); if (combo > 9) for (const [x, y, a] of l.carteles) { g.fillStyle = n ? '#ffd23c' : '#fff'; g.fillRect(x - a * .6, y - b - 6, a * 1.2, a * .7); g.fillStyle = '#ff2e74'; estrella(g, x, y - b - 6 + a * .36, a * .27, a * .12); g.fill(); } });
    if (Math.random() < dt * (1 + combo * .25)) fotos.push({ x: Math.random() * vw, y: Math.random() < .6 ? 30 + Math.random() * (oy - 30) : vh - Math.random() * 90, t: .13 }); fotos = fotos.filter(f => (f.t -= dt) > 0); g.fillStyle = '#fff'; for (const f of fotos) { estrella(g, f.x, f.y, 90 * f.t + 4, 3, 4); g.fill(); }
  }
  // Cuerdas a tres alturas; se estiran donde rebotas.
  function cuerdas(delante) {
    const d = aros.filter(a => a.q === 'cuerda'), onda = (x, y, vertical) => { let e = 0; for (const a of d) { const cerca = vertical ? Math.abs(a.x - x) < 26 : Math.abs(a.y - y) < 60; if (!cerca) continue; const q = vertical ? Math.abs(a.y - y) : Math.abs(a.x - x); if (q < 95) e += (1 - q / 95) ** 1.5 * 22 * Math.cos((1 - a.t / a.d) * 15) * a.t / a.d; } return e; };
    [['#fff', 12], ['#ffd23c', 24], ['#f0263c', 36]].forEach(([c, h]) => {
      const tramo = () => { g.beginPath(); if (!delante) { for (let i = 0; i <= 24; i++) { const x = -11 + (W + 22) * i / 24; g.lineTo(x, -10 - h - onda(x, 0)); } } else { for (let i = 0; i <= 24; i++) { const x = -11 + (W + 22) * i / 24; g.lineTo(x, H + 9 - h + onda(x, H)); } } for (const s of [-1, 1]) { const x = s < 0 ? -11 : W + 11; for (let i = delante ? 12 : 0; i <= (delante ? 24 : 12); i++) { const y = -10 - h + (H + 19) * i / 24, X = x + s * (h * .13 + onda(s < 0 ? 0 : W, y + h, true)); i === (delante ? 12 : 0) ? g.moveTo(X, y) : g.lineTo(X, y); } } g.stroke(); };
      g.lineJoin = 'round'; g.strokeStyle = T; g.lineWidth = 5; tramo(); g.strokeStyle = c; g.lineWidth = 2.8; tramo();
    });
  }
  const sombra = (x, y, r, a = .34) => { g.fillStyle = `rgba(4,40,50,${a})`; g.beginPath(); g.ellipse(x + r * .12, y, r * 1.1, r * .4, 0, 0, TAU); g.fill(); };

  const TELAS = { heroe: ['#f0263c', '#9c0f2a'], relampago: ['#1b1b2e', '#ffd21f'], cobra: ['#14532d', '#3fb950'], tigre: ['#1b1220', '#ff8a1f'], quetzal: ['#e0264b', '#1fd6a0'], diablo: ['#d3122e', '#1a0a12'], calavera: ['#ff4fa0', '#1a1330'], dorada: ['#fff8dc', '#ffc928'], eterna: ['#2ee6d6', '#2a2150'] };
  let tela = TELAS.heroe, yo = 'heroe';
  function capa(x, y, ang, largo, an, vel) {
    const o = i => Math.sin(t * vel - i * 1.5) * (2 + i * 1.6), c = Math.cos(ang), s = Math.sin(ang), pt = (u, v) => [x + c * u - s * v, y + s * u + c * v], N = 5, A = [], B = []; for (let i = 0; i <= N; i++) { const u = largo * i / N, w = an * (.55 + .6 * i / N); A.push(pt(u, -w + o(i))); B.push(pt(u, w + o(i))); }
    g.beginPath(); [...A, ...B.reverse()].forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = tela[0]; g.fill(); g.strokeStyle = T; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(...pt(largo * i / N * .96, o(i) + an * .25)); g.strokeStyle = tela[1]; g.lineWidth = 3; g.stroke();
  }
  function heroe(s, op, x, y, r, o = {}) {
    const j = s.j, vuela = j.resto > 0, a = Math.atan2(j.dy, j.dx), d = op.apunta || (vuela ? { x: j.dx, y: j.dy } : { x: mira0, y: 0 }); if (Math.abs(d.x) > .1) mira0 = Math.sign(d.x);
    const pies = y + r * .95; sombra(x, pies, r, vuela ? .22 : .34); if (j.inv > .2 && j.gigante <= 0 && Math.sin(t * 30) > .1 && !vuela && !s.portada) o = { tinte: 'rgba(255,240,150,.6)' }; // destella, nunca desaparece
    if (vuela) { capa(x - j.dx * r * .3, y - 5 - j.dy * r * .3, a + Math.PI, r * 2.7, r * .55, 34); L.poner(g, yo, 'vuela', x, y - 5, r, { rot: a, volteo: j.dx < 0, tinte: o.tinte }); }
    else { const b = Math.sin(t * 5) * .025; capa(x - mira0 * r * .2, pies - r * 1.85, op.apunta ? Math.atan2(-d.y, -d.x) * .3 + (d.x > 0 ? Math.PI * .7 : .3) : Math.PI / 2 + mira0 * .35, r * 1.6, r * .62, op.apunta ? 13 : 5); L.poner(g, yo, op.apunta ? 'embiste' : 'anda', x, pies, r, { izq: mira0 < 0, sx: 1 - b, sy: 1 + b, fr: 0, tinte: o.tinte }); }
  }
  function cinta(s) {
    const j = s.j; if (j.resto > 0) { estela.unshift({ x: j.x, y: j.y - 5 }); if (estela.length > 13) estela.pop(); } else { estela.pop(); estela.pop(); } if (estela.length < 3) return;
    const r = (j.gigante > 0 ? 25 : 14); for (const [c, m] of [[s.combo >= 10 ? '#ff7a1a' : '#fff', 1], [s.combo >= 10 ? '#ffe14a' : '#ff9ab8', .5]]) { const A = [], B = []; estela.forEach((p, i) => { const n = estela[i + 1] || estela[i - 1], q = i + 1 < estela.length ? 1 : -1, u = C.uni((n.x - p.x) * q, (n.y - p.y) * q), w = r * m * (1 - i / estela.length); A.push([p.x - u.y * w, p.y + u.x * w]); B.unshift([p.x + u.y * w, p.y - u.x * w]); }); g.globalAlpha = .72; g.fillStyle = c; g.beginPath(); [...A, ...B].forEach(p => g.lineTo(...p)); g.fill(); g.globalAlpha = 1; }
  }
  function jugador(s, op) {
    const j = s.j, gr = j.gigante > 0, r = R * 1.42 * (gr ? 1.6 : 1), n = C.aireMax(s);
    // Luz propia en la lona, para ubicarte de un vistazo.
    if (!gr) { const q = 1 + Math.sin(t * 5) * .05, y = j.y + r * .8; g.fillStyle = '#fff6b84d'; g.beginPath(); g.ellipse(j.x, y, r * 1.75 * q, r * .85 * q, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffe14a'; g.lineWidth = 2.5; g.stroke(); }
    if (j.filo > 0) { const q = Math.min(1, j.filo * 2); g.globalAlpha = q; for (const [c, w] of [[T, 9], ['#fff', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(j.x, j.y - r * .5, r * 1.75, t * 9, t * 9 + 4.4 * Math.min(1, j.filo / 1.5) + .3); g.stroke(); } g.globalAlpha = .28 * q; circ(j.x, j.y - r * .5, r * 1.7, '#ffe14a'); g.globalAlpha = 1; }
    const falta = gr && j.gigante < 1.5 && Math.sin(t * 24) > 0; if (gr) { g.globalAlpha = .3 + .15 * Math.sin(t * 9); circ(j.x, j.y, r * 1.5, '#ffe14a'); g.globalAlpha = 1; }
    for (const c of j.cl) { g.globalAlpha = j.doble < 1.5 && Math.sin(t * 24) > 0 ? .35 : .9; heroe(s, op, c.x, c.y, R * 1.05, { tinte: 'rgba(255,200,40,.42)' }); g.globalAlpha = 1; }
    heroe(s, op, j.x, j.y, r, { tinte: falta ? 'rgba(255,255,255,.55)' : 'borde' });
    if (op.poder) aviso(j, r, op.poder); else if (s.es.length > 6 && j.resto <= 0) { const y = j.y - r * 2.75 + Math.sin(t * 7) * 3; g.fillStyle = '#ffe14a'; g.strokeStyle = T; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(j.x - 9, y - 11); g.lineTo(j.x + 9, y - 11); g.lineTo(j.x, y); g.closePath(); g.stroke(); g.fill(); }
    if (op.apunta) { g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.arc(j.x, j.y, r + 17, -Math.PI / 2, -Math.PI / 2 + TAU * j.foco); g.stroke(); }
    const by = j.y + r + 12; g.fillStyle = '#210a2ecc'; g.beginPath(); g.roundRect(j.x - n * 6 - 3, by - 6, n * 12 + 6, 12, 6); g.fill(); for (let i = 0; i < n; i++) { const v = Math.max(0, Math.min(1, j.aire - i)); circ(j.x + (i - (n - 1) / 2) * 12, by, 4 * v, v >= 1 ? '#ffe14a' : '#fff9'); }
  }
  // Cartel sobre el luchador: tocar la pantalla ahora usa este bonus. En la bomba muestra también hasta dónde llega.
  function aviso(j, r, id) {
    const q = 1 + Math.sin(t * 9) * .05, an = 104, x = Math.max(an / 2 + 6, Math.min(W - an / 2 - 6, j.x)), y = Math.max(24, j.y - r * 2.9 - 12);
    if (id === 'bomba') { g.strokeStyle = '#ffe14a'; g.lineWidth = 3; g.setLineDash([10, 9]); g.lineDashOffset = -t * 30; g.beginPath(); g.arc(j.x, j.y, C.BONUS.bomba.radio, 0, TAU); g.stroke(); g.setLineDash([]); }
    g.save(); g.translate(x, y); g.scale(q, q); g.fillStyle = BON[id]; g.strokeStyle = T; g.lineWidth = 4; g.beginPath(); g.roundRect(-an / 2, -18, an, 36, 13); g.fill(); g.stroke();
    g.save(); g.translate(-an / 2 + 8, -12); g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICO[id])); g.restore(); texto('¡Toca!', 13, 0, 18, '#fff'); g.restore();
  }
  function rival(e) {
    if (e.est === 'humo') { const q = Math.sin(t * 9) * 3; for (let i = 0; i < 5; i++) circ(e.x + Math.cos(i * 1.3 + t * 5) * e.r * .7, e.y - 6 + Math.sin(i * 1.3 + t * 5) * e.r * .5, e.r * .42 + q, i % 2 ? '#c9d6f766' : '#ffffff55'); return; }
    const jefe = C.esJefe(e.tipo), r = e.r * (jefe ? 1 : V), pre = ['prepara', 'agacha', 'junta'].includes(e.est), alto = e.est === 'aire' ? 150 * Math.sin(Math.min(1, e.te / .8) * Math.PI) + 16 : 0, pies = e.y + r * .95, mar = e.est === 'mareado' || e.est === 'cansado';
    if (e.tipo === 'escudo' && !mar && e.my < 0) mesa(e, r); if (!alto) sombra(e.x, pies, r); const pose = mar ? 'mareo' : pre || alto ? 'carga' : e.est === 'embiste' ? 'embiste' : 'anda', vib = pre ? Math.sin(t * 60) * 1.5 : 0, ap = e.luz > 0 ? 1.14 : pre ? 1 + .05 * Math.sin(t * 30) : 1;
    L.poner(g, e.tipo, pose, e.x + vib, pies - alto, r, { izq: e.mx < 0, fr: Math.floor(t * (jefe ? 7 : 11) + e.x * .1), sx: ap, sy: 2 - ap, tinte: e.luz > 0 ? 'rgba(255,255,255,.85)' : undefined });
    if (e.tipo === 'escudo' && !mar && e.my >= 0) mesa(e, r);
    if (mar) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; g.fillStyle = '#ffe14a'; estrella(g, e.x + Math.cos(a) * r * .95, pies - r * 3.3 + Math.sin(a) * r * .3, r * .3, r * .13); g.fill(); g.strokeStyle = T; g.lineWidth = 1.2; g.stroke(); }
    if (pre) texto(e.tipo === 'curandero' ? '+' : '!', e.x, pies - r * 3.75 - (e.tipo === 'silla' || e.tipo === 'lazo' ? 16 : 0), 24, e.tipo === 'curandero' ? '#6dffa8' : '#ff4a5a');
    if (jefe && e.est === 'cansado') { const q = 1 + (Math.sin(t * 12) + 1) * .06; g.strokeStyle = T; g.lineWidth = 9; g.beginPath(); g.arc(e.x, e.y - r * .4, r * 1.75 * q, 0, TAU); g.stroke(); g.strokeStyle = '#ffe14a'; g.lineWidth = 4.5; g.setLineDash([16, 10]); g.lineDashOffset = -t * 50; g.stroke(); g.setLineDash([]); texto('¡Pégale!', Math.max(60, Math.min(W - 60, e.x)), Math.max(26, pies - r * 4), 25, '#ffe14a'); }
    if (e.max > 1 && !jefe) for (let i = 0; i < e.max; i++) circ(e.x + (i - (e.max - 1) / 2) * 8, pies + 7, 3, i < e.hp ? '#fff' : '#0a5a5c', 1.4);
  }
  function mesa(e, r) { g.save(); g.translate(e.x + e.mx * r * .95, e.y - r * .35 + e.my * r * .55); const an = r * (.75 + .5 * Math.abs(e.my)); g.fillStyle = '#c07a35'; g.strokeStyle = T; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-an, -r * .95, an * 2, r * 1.9, 3); g.fill(); g.stroke(); g.fillStyle = '#e3a55c'; g.fillRect(-an + 3, -r * .95 + 3, an * 2 - 6, 4); g.strokeStyle = '#7d4a18'; g.lineWidth = 1.6; g.beginPath(); for (const v of [-.25, .2, .6]) { g.moveTo(-an + 3, r * v); g.lineTo(an - 3, r * v); } g.stroke(); g.restore(); }
  function mira(s, d) {
    let x = s.j.x, y = s.j.y, dx = d.x, dy = d.y, l = 230 * (1 + .3 * C.lv(s, 'largo')), n = 0; const p = [];
    for (let q = 0; l > 0; q += 5, l -= 5) { x += dx * 5; y += dy * 5; let b = 0; if (x < R || x > W - R) { dx = -dx; b = 1; } if (y < R || y > H - R) { dy = -dy; b = 1; } if (b && n++ < 3) l += 85; if (q % 20 === 0 && q > 20) p.push([x, y, n, Math.atan2(dy, dx)]); }
    const ok = s.j.aire >= 1; p.forEach(([a, b, c, r], i) => { g.save(); g.translate(a, b); g.rotate(r); const z = 6 - i / p.length * 2, m = ((t * 3) % 1) * 5; g.beginPath(); g.moveTo(-z + m, -z); g.lineTo(z * .7 + m, 0); g.lineTo(-z + m, z); g.lineTo(-z * .4 + m, 0); g.closePath(); g.fillStyle = !ok ? '#fff5' : c ? '#ffe14a' : '#fff'; g.fill(); if (ok) { g.strokeStyle = T; g.lineWidth = 1.2; g.stroke(); } g.restore(); });
    if (ok) { g.strokeStyle = n ? '#ffe14a' : '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 8, R * 1.2, R * .55, 0, 0, TAU); g.stroke(); }
  }
  function peligros(s) {
    for (const p of s.geiser) { const q = 1 - p.t / p.d; circ(p.x, p.y, p.r, `rgba(60,8,4,${.35 + q * .25})`); circ(p.x, p.y, p.r * q, `rgba(255,${Math.round(150 - q * 90)},20,.72)`); g.strokeStyle = p.t < .3 ? '#fff' : '#ff5a1f'; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.stroke(); }
    for (const a of s.avisos) { const r = C.TIPOS[a.tipo].r; sombra(a.x, a.y + r, r * (1.2 - Math.min(1, a.t) * .8), .5); }
    for (const e of s.es) if (['prepara', 'agacha', 'aire', 'junta'].includes(e.est)) {
      const c = `rgba(255,40,60,${.3 + .16 * Math.sin(t * 26)})`; g.fillStyle = g.strokeStyle = c;
      if (e.tipo === 'toro' || C.esJefe(e.tipo) && e.est === 'prepara') { g.save(); g.beginPath(); g.rect(-9, -9, W + 18, H + 17); g.clip(); g.translate(e.x, e.y); g.rotate(Math.atan2(e.my, e.mx)); const l = e.tipo === 'toro' ? 640 : e.at === 'esfuma' ? 190 : 330; g.fillRect(0, -e.r, l, e.r * 2); g.fillStyle = '#ffffff55'; for (let x = (t * 160) % 44; x < l; x += 44) { g.beginPath(); g.moveTo(x, -e.r * .6); g.lineTo(x + 12, 0); g.lineTo(x, e.r * .6); g.lineTo(x + 7, e.r * .6); g.lineTo(x + 19, 0); g.lineTo(x + 7, -e.r * .6); g.fill(); } g.restore(); }
      else if (e.tipo === 'bomba') { circ(e.x, e.y, 62, c); g.strokeStyle = '#ff3b3b'; g.lineWidth = 3; g.beginPath(); g.arc(e.x, e.y, 62 * (1 - Math.max(0, e.te) / .7), 0, TAU); g.stroke(); }
      else if (e.tipo === 'silla') { g.lineWidth = 5; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.mx * 300, e.y + e.my * 300); g.stroke(); g.setLineDash([]); }
      else if (e.tipo === 'curandero') { g.strokeStyle = '#6dffa8'; g.lineWidth = 3; g.setLineDash([9, 7]); g.lineDashOffset = -t * 30; g.beginPath(); g.arc(e.x, e.y, C.CURA, 0, TAU); g.stroke(); g.setLineDash([]); circ(e.x, e.y, C.CURA * (1 - Math.max(0, e.te) / .9), 'rgba(80,255,150,.2)'); }
      else if (e.tipo === 'lazo') { g.lineCap = 'butt'; g.lineWidth = e.te < .3 ? 24 : 15; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.mx * C.LAZO, e.y + e.my * C.LAZO); g.stroke(); }
      else if (e.est === 'aire') { circ(e.x, e.y, e.r + 14, c); g.strokeStyle = '#ff3b3b'; g.lineWidth = 3; g.stroke(); }
      else if (!C.esJefe(e.tipo)) { g.beginPath(); g.moveTo(e.x, e.y); const a = Math.atan2(e.my, e.mx); g.arc(e.x, e.y, 84, a - .35, a + .35); g.fill(); }
    }
  }
  function premio(c) {
    const f = Math.sin(t * 5 + c.x) * 4, y = c.y - 8 + f; if (c.t < 2.5 && Math.sin(t * 22) > .2) return; sombra(c.x, c.y + 18, 13);
    g.save(); g.translate(c.x, y); g.rotate(t * .9); g.fillStyle = '#ffffff66'; estrella(g, 0, 0, 36, 17, 8); g.fill(); g.restore(); circ(c.x, y, 19, '#fff', 3); circ(c.x, y, 15.5, BON[c.id]); g.save(); g.translate(c.x - 11, y - 11); g.scale(.92, .92); g.strokeStyle = '#fff'; g.lineWidth = 2.8; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICO[c.id])); g.restore();
  }
  function moneda(x, y, r) { const a = Math.abs(Math.cos(t * 9 + x * .1)) * .75 + .25; g.fillStyle = T; g.beginPath(); g.ellipse(x, y, r * a + 1.8, r + 1.8, 0, 0, TAU); g.fill(); g.fillStyle = '#ffc21f'; g.beginPath(); g.ellipse(x, y, r * a, r, 0, 0, TAU); g.fill(); g.fillStyle = '#fff3a8'; g.beginPath(); g.ellipse(x - r * a * .2, y - r * .2, r * a * .45, r * .5, 0, 0, TAU); g.fill(); }
  const texto = (m, x, y, tam, c, a = 'center') => { g.font = `${tam}px "Bowlby One",Impact,sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = T; g.lineWidth = tam * .28; g.strokeText(m, x, y + tam * .06); g.fillStyle = c; g.fillText(m, x, y); };

  function pintar(s, dt, op) {
    // Si el teléfono no llega a dibujar fluido, baja la resolución en vez de trabarse.
    if (dt > 0 && dt < .05) { demora += (dt - demora) * .03; if (++cuadros > 120 && demora > .021 && tope > 1) { tope = tope > 1.5 ? 1.5 : 1; cuadros = 0; demora = .016; medir(); } }
    if (s.anillo !== anillo) { anillo = s.anillo; armarRing(); }
    yo = s.mascara || 'heroe'; tela = TELAS[yo];
    const v = dt * (s.lento && op.apunta ? .3 : s.brillo > 0 && !s.portada ? .4 : 1); t += v; tiembla = Math.max(0, tiembla - dt * 34); flash = Math.max(0, flash - dt * 4); blanco = Math.max(0, blanco - dt * 5); zoom += (((s.lento && op.apunta ? .035 : 0) + (s.pausa > .05 ? .05 : 0)) - zoom) * Math.min(1, dt * 14);
    const pantalla = () => g.setTransform(dpr, 0, 0, dpr, 0, 0); pantalla(); publico(s.combo, dt);
    const m = op.calma ? 0 : tiembla, z = op.calma ? 1 : 1 + zoom, cx = (ox + s.j.x * k), cy = (oy + s.j.y * k), sx = (Math.random() - .5) * m + cx * (1 - z), sy = (Math.random() - .5) * m + cy * (1 - z);
    g.setTransform(z, 0, 0, z, sx * dpr, sy * dpr); g.drawImage(fondo, 0, 0); g.setTransform(dpr * k * z, 0, 0, dpr * k * z, (ox * z + sx) * dpr, (oy * z + sy) * dpr);
    cuerdas(false);
    for (const f of s.fuego) { const a = Math.min(1, f.t * 1.5), h = 15 * a + Math.sin(t * 22 + f.x) * 3; for (const [c, w] of [['#ff5a1f', 1], ['#ffb300', .65], ['#fff3b0', .3]]) { g.fillStyle = c; g.beginPath(); g.moveTo(f.x - 8 * w * a, f.y + 6); g.quadraticCurveTo(f.x - 9 * w, f.y - h * w * .4, f.x + Math.sin(t * 17 + f.y) * 3, f.y - h * w * 1.4); g.quadraticCurveTo(f.x + 9 * w, f.y - h * w * .4, f.x + 8 * w * a, f.y + 6); g.fill(); } }
    peligros(s);
    const nb = s.j.bolsa.includes('bomba') && !s.portada && s.fase === 'pelea' ? C.cerca(s) : 0; if (nb >= 3) { g.strokeStyle = '#ff7a1a'; g.lineWidth = 3; g.setLineDash([12, 9]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(s.j.x, s.j.y, C.BONUS.bomba.radio, 0, TAU); g.stroke(); g.setLineDash([]); }
    if (op.apunta) mira(s, op.apunta);
    for (const o of s.ondas) { g.globalAlpha = 1 - o.r / o.max * .6; for (const [c, w] of [[T, 17], ['#f0263c', 12], ['#ffe14a', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    cinta(s); s.cajas.forEach(premio);
    for (const e of [...s.es, { yo: 1, y: s.portada ? s.j.y : 1e4 }].sort((a, b) => a.y - b.y)) {
      if (!e.yo) rival(e); else if (s.portada) heroe(s, op, s.j.x, s.j.y, 38); else if (s.fase === 'fin') { sombra(s.j.x, s.j.y + 8, 24); L.poner(g, yo, 'mareo', s.j.x + 20, s.j.y + 10, R * 1.12, { rot: -1.5 }); } else jugador(s, op);
    }
    for (const a of s.avisos) { const jf = C.esJefe(a.tipo), d = jf ? 1.4 : .75, q = 1 - a.t / d, r = C.TIPOS[a.tipo].r * (jf ? 1 : V); if (q > .5) L.poner(g, a.tipo, 'carga', a.x, a.y + r * .95 - ((1 - q) / .5) ** 1.3 * 470, r, { sx: .92, sy: 1.1 }); }
    if (s.sombra) { g.globalAlpha = .8; L.poner(g, yo, 'vuela', s.sombra.x, s.sombra.y - 5, R * 1.1, { rot: Math.atan2(s.sombra.dy, s.sombra.dx), volteo: s.sombra.dx < 0, tinte: 'rgba(40,220,255,.5)' }); g.globalAlpha = 1; }
    for (const b of s.mias) { circ(b.x, b.y, 17, '#ffe14a99'); g.save(); g.translate(b.x, b.y); g.rotate(b.a); L.silla(g, 11); g.restore(); }
    for (const b of s.tiros) { sombra(b.x, b.y + 13, 9, .3); circ(b.x, b.y, 15, 'rgba(255,40,60,.38)'); g.save(); g.translate(b.x, b.y); g.rotate(b.a); b.q ? L.craneo(g, 8.5) : L.silla(g, 9.5); g.restore(); }
    for (const m of s.sueltas) if (m.t < C.DURA - 2 || Math.sin(m.t * 22) > -.2) moneda(m.x, m.y - (m.t < .3 ? Math.sin(m.t / .3 * Math.PI) * 24 : 6), 7);
    const vive = l => l.filter(p => (p.t -= v) > 0);
    lineas = vive(lineas); for (const l of lineas) for (const [c, w] of l.soga ? [[T, 8], ['#e3b56a', 5]] : [['#5ad7ff', 11], ['#fff', 5]]) { g.strokeStyle = c; g.lineWidth = l.soga ? w : w * l.t / l.d; g.lineJoin = 'round'; g.beginPath(); l.p.forEach(p => g.lineTo(...p)); g.stroke(); }
    aros = vive(aros); for (const a of aros) { const q = 1 - a.t / a.d; if (a.q === 'cuerda') continue; if (a.q === 'golpe') { const r = a.r * (.5 + q * .7); g.globalAlpha = Math.min(1, 2.2 - q * 2.2); g.fillStyle = T; estrella(g, a.x, a.y, r * 1.18, r * .52, 8, a.x); g.fill(); g.fillStyle = a.c; estrella(g, a.x, a.y, r, r * .42, 8, a.x); g.fill(); g.fillStyle = '#fff'; estrella(g, a.x, a.y, r * .55, r * .24, 8, a.x); g.fill(); g.globalAlpha = 1; } else if (a.q === 'boom') explosion(a, q); else if (a.q === 'cadena') { const r = a.r * Math.min(1, .5 + q); g.globalAlpha = Math.min(1, 2 - q * 2); for (const [c, w] of [[T, 11], ['#dfe7f3', 6]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash([13, 5]); g.lineDashOffset = -q * 160; g.beginPath(); g.arc(a.x, a.y, r, 0, TAU); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; } else { g.strokeStyle = a.c; g.lineWidth = 8 * (1 - q); g.beginPath(); g.arc(a.x, a.y, a.r * (.3 + q * .7), 0, TAU); g.stroke(); } }
    part = vive(part); for (const p of part) { p.x += p.vx * v; p.y += p.vy * v; const fr = 1 - (p.roce || 2.5) * v; p.vx *= fr; p.vy = p.vy * fr + (p.g || 0) * v; p.a += p.va * v; g.globalAlpha = Math.min(1, p.t * 4); if (p.cara) { L.poner(g, p.cara, 'mareo', p.x, p.y, p.r, { rot: p.a, sx: .5 + p.t / p.d * .6, sy: .5 + p.t / p.d * .6 }); } else if (p.humo) circ(p.x, p.y, p.r * (1.6 - p.t / p.d), p.c); else { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; if (p.est) { estrella(g, 0, 0, p.r * 1.8, p.r * .8); g.fill(); g.strokeStyle = T; g.lineWidth = 1; g.stroke(); } else g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); } } g.globalAlpha = 1;
    cuerdas(true); g.setTransform(z, 0, 0, z, sx * dpr, sy * dpr); g.drawImage(frente, 0, 0); g.setTransform(dpr * k * z, 0, 0, dpr * k * z, (ox * z + sx) * dpr, (oy * z + sy) * dpr);
    letras = vive(letras); for (const l of letras) { const q = 1 - l.t / l.d; g.save(); g.translate(Math.max(50, Math.min(W - 50, l.x)), Math.max(24, l.y - q * 28)); g.rotate(l.a); const e = q < .18 ? 1.7 - q * 3.9 : 1; g.scale(e, e); g.globalAlpha = Math.min(1, l.t * 5); texto(l.m, 0, 0, l.s, l.c); g.restore(); } g.globalAlpha = 1;
    // luces, viñeta y marcadores
    pantalla(); g.globalCompositeOperation = 'lighter'; [[.12, .32], [.88, -.32], [.5, 0]].forEach(([x, a], i) => { g.save(); g.translate(vw * x, -10); g.rotate(a * -1 + Math.sin(t * .7 + i * 2) * .14); g.globalAlpha = .3; g.drawImage(luzCono, -vw * .28, 0, vw * .56, vh * .95); g.restore(); }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = s.lento && op.apunta ? .9 : .42; g.drawImage(borde, 0, 0, vw, vh); g.globalAlpha = 1;
    g.setTransform(dpr * k, 0, 0, dpr * k, ox * dpr, oy * dpr);
    const j = s.es.find(e => C.esJefe(e.tipo)); if (j && !s.portada) { g.fillStyle = T; g.beginPath(); g.roundRect(28, H + 22, W - 56, 21, 10); g.fill(); g.fillStyle = '#f0263c'; g.beginPath(); g.roundRect(32, H + 26, (W - 64) * Math.max(0, j.hp / j.max), 13, 6); g.fill(); g.fillStyle = '#ffffff55'; g.fillRect(36, H + 28, (W - 72) * Math.max(0, j.hp / j.max), 3); }
    if (s.combo > 2) { const q = 28 + Math.min(20, s.combo * .5); texto(s.combo + '', W - 6, 24, q, s.combo >= 10 ? '#ffe14a' : '#fff', 'right'); g.fillStyle = T; g.beginPath(); g.roundRect(W - 72, 50, 66, 8, 4); g.fill(); g.fillStyle = s.combo >= 10 ? '#ffe14a' : '#fff'; g.beginPath(); g.roundRect(W - 70, 52, 62 * Math.max(0, s.tCombo / 2.6), 4, 2); g.fill(); }
    if (cartel && (cartel.t -= dt) > 0) { const q = Math.min(1, (1.7 - cartel.t) * 6, cartel.t * 5), y = H * .3; g.save(); g.translate(W / 2, y); g.rotate(-.05); g.fillStyle = T; g.fillRect(-240, -43 * q, 480, 90 * q); g.fillStyle = '#ff2e74'; g.fillRect(-240, -38 * q, 480, 76 * q); g.fillStyle = '#ffd23c'; g.fillRect(-240, -38 * q, 480, 5 * q); g.fillRect(-240, 33 * q, 480, 5 * q); if (q > .8) { texto(cartel.a, 0, -15, 17, '#fff'); texto(cartel.b, 0, 12, Math.min(29, 480 / cartel.b.length), '#ffe14a'); } g.restore(); }
    if (op.tuto && !(cartel && cartel.t > 0)) { texto('Arrastra y suelta', W / 2, H - 76, 22, '#fff'); texto('para lanzarte', W / 2, H - 48, 22, '#fff'); if (!op.apunta) { const q = (t * .8) % 1; circ(W / 2 - 40 + 80 * q, H - 112, 11, '#ffffffdd', 2.5); } }
    if (op.pista) pista(op.pista, s, op);
    pantalla(); if (flash > 0) { g.fillStyle = `rgba(255,30,60,${flash * .45})`; g.fillRect(0, 0, vw, vh); } if (blanco > 0) { g.fillStyle = `rgba(255,250,220,${blanco * (op.calma ? .2 : .75)})`; g.fillRect(0, 0, vw, vh); }
    if (op.dedo) { const d = op.dedo; g.globalAlpha = .55; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(d.x0, d.y0, 46, 0, TAU); g.stroke(); g.fillStyle = op.apunta ? '#ffe14a' : '#fff'; g.beginPath(); g.arc(d.x, d.y, 17, 0, TAU); g.fill(); g.globalAlpha = 1; }
  }
  // Guía: una flecha sobre el rival y una mano que muestra el gesto.
  function pista(p, s, op) {
    if (p.bx !== undefined) { const y = p.by - 62 + (op.calma ? 0 : Math.sin(t * 7) * 6); for (const [c, m] of [[T, 5], ['#ffe14a', 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(p.bx - 15 - m, y - 9 - m * .8); g.lineTo(p.bx + 15 + m, y - 9 - m * .8); g.lineTo(p.bx, y + 13 + m * 1.4); g.closePath(); g.fill(); } }
    if (op.apunta || s.j.resto > 0) return;
    const q = op.calma ? .8 : (t * .75) % 1, a = Math.min(1, q / .6), l = 74 * (1 - (1 - a) ** 2), x0 = W / 2 - p.x * 37, y0 = H - 84 - p.y * 37, x = x0 + p.x * l, y = y0 + p.y * l, suelta = q > .72;
    circ(x0, y0, 15, '#ffffff66', 2); g.lineCap = 'round'; for (const [c, w] of [[T, 11], ['#ffe14a', 6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); }
    if (suelta) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 12 + (q - .72) * 70, 0, TAU); g.stroke(); }
    g.save(); g.translate(x, y + (suelta ? -5 : 0)); g.rotate(-.3); g.fillStyle = '#fff'; g.strokeStyle = T; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, 3); g.arc(0, 0, 6.500, Math.PI, 0); g.lineTo(6.500, 17); g.quadraticCurveTo(22, 17, 22, 27); g.quadraticCurveTo(22, 44, 8, 44); g.lineTo(0, 44); g.quadraticCurveTo(-8, 42, -17, 25); g.quadraticCurveTo(-15, 18, -6.500, 25); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  function explosion(a, q) { g.globalAlpha = Math.min(1, 2 - q * 2); for (const [c, m, n] of [[T, 1.06, 12], ['#f0263c', 1, 12], ['#ff7a1a', .84, 11], ['#ffd23c', .64, 10], ['#fffbe0', .4, 9]]) { const r = a.r * m * (.45 + .6 * Math.sqrt(q)) * (c === '#fffbe0' ? 1 - q : 1); g.fillStyle = c; estrella(g, a.x, a.y, Math.max(0, r), Math.max(0, r * .72), n, a.x + m * 3); g.fill(); } g.globalAlpha = 1; }
  const meter = p => { if (part.length < 190) part.push(p); };
  const chispas = (x, y, n, cs, v = 220, dx = 0, dy = 0, m = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()), d = .3 + Math.random() * .4; meter({ x, y, vx: Math.cos(a) * q + dx * 160, vy: Math.sin(a) * q + dy * 160, a, va: 9, r: 2 + Math.random() * 3, c: cs[i % cs.length], est: i % 4 === 0, t: d, d, ...m }); } };
  const polvo = (x, y, n, v = 70) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random(), d = .3 + Math.random() * .3; meter({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .45, a: 0, va: 0, r: 5 + Math.random() * 5, c: '#e6fff99c', humo: 1, t: d, d }); } };
  const PAL = ['¡Zas!', '¡Toma!', '¡Pum!', '¡Órale!', '¡Crac!', '¡Eso!'];
  const decir = (m, x, y, s, c, d = .6) => { if (letras.length > 6) letras.shift(); letras.push({ m, x, y, s, c, t: d, d, a: (Math.random() - .5) * .35 }); }, aro = (x, y, r, c, d = .3, q = '') => aros.push({ x, y, r, c, t: d, d, q });
  function evento(e, s) {
    const { x, y } = e, sube = n => { tiembla = Math.max(tiembla, n); };
    if (e.t === 'lanza') polvo(x, y + 12, 6, 60);
    if (e.t === 'aun') decir(e.m, x, y - 48, 20, '#fff', .7);
    if (e.t === 'perfecto') { aro(x, y - 8, 74, '#fff', .38); aro(x, y - 8, 46, '#ffe14a', .3); chispas(x, y - 8, 14, ['#fff', '#ffe14a', '#2ee6d6'], 300); decir('¡Justo!', x, y - 44, 30, '#fff', .8); }
    if (e.abierto && e.t === 'golpe') { aro(x, y - 14, 48, '#ff7a1a', .22, 'golpe'); sube(9); if (Math.random() < .4) decir('¡Doble!', x, y - 60, 24, '#ffe14a', .5); }
    if (e.t === 'golpe') { chispas(x, y - 8, 6, ['#fff', '#ffe14a'], 200, e.dx, e.dy); aro(x, y - 10, 27, '#ffe14a', .16, 'golpe'); sube(4); }
    if (e.t === 'cae') { chispas(x, y - 8, 10, [COL[e.tipo], '#fff', '#ffe14a'], 260, e.dx, e.dy); aro(x, y - 10, 38, COL[e.tipo] === '#ffc21f' ? '#ff7a1a' : '#ffc21f', .2, 'golpe'); sube(C.esJefe(e.tipo) ? 28 : 6); if (part.filter(p => p.cara).length < 14) part.push({ x, y, vx: e.dx * 460 + (Math.random() - .5) * 160, vy: e.dy * 400 - 170, g: 500, roce: 1, a: 0, va: (Math.random() < .5 ? -1 : 1) * 13, r: e.r * V, cara: e.tipo, t: .65, d: .65 }); if (C.esJefe(e.tipo)) { blanco = 1; decir('¡Lona!', W / 2, H / 2, 62, '#ffe14a', 1.6); chispas(x, y, 90, ['#ff2e74', '#ffe14a', '#fff', '#26b8aa'], 460); } else if (e.combo % 10 === 0) decir(e.combo + ' seguidos', x, y - 34, 23, '#ffe14a', .8); else if (Math.random() < .25) decir(PAL[Math.floor(Math.random() * PAL.length)], x, y - 32, 20, '#fff'); }
    if (e.t === 'esfuma' || e.t === 'aparece') { polvo(x, y, 9, 90); chispas(x, y - 8, 8, ['#c9d6f7', '#8fa3ff', '#fff'], 150); }
    if (e.t === 'cadena') { aro(x, y, e.r, '', .26, 'cadena'); sube(4); }
    if (e.t === 'sana') { aro(x, y, e.r, '#6dffa8', .45); decir('+ fuerza', x, y - 38, 19, '#6dffa8', .8); }
    if (e.t === 'lazo') { const p = []; for (let i = 0; i <= 16; i++) { const q = i / 16, o = Math.sin(q * 16) * 5 * (1 - q); p.push([x + (e.x2 - x) * q + o * .5, y - 10 + (e.y2 - y) * q + o]); } const a = Math.atan2(e.y2 - y, e.x2 - x) + Math.PI; for (let i = 0; i <= 12; i++) p.push([e.x2 + Math.cos(a + i / 12 * TAU) * 15 - Math.cos(a) * 15, e.y2 - 10 + Math.sin(a + i / 12 * TAU) * 12 - Math.sin(a) * 12]); lineas.push({ p, t: .24, d: .24, soga: 1 }); }
    if (e.t === 'geiser') { aro(x, y, e.r, '', .36, 'boom'); sube(5); chispas(x, y - 10, 10, ['#ff7a1a', '#ffe14a', '#f0263c'], 210, 0, -1); }
    if (e.t === 'cuerda') { aro(x, y, 0, '', .55, 'cuerda'); chispas(x, y, 6, ['#ffe14a', '#fff'], 150); sube(3); }
    if (e.t === 'bloqueo') { decir('¡Tapado!', x, y - 36, 21, '#a9d8ff'); chispas(x, y, 10, ['#c07a35', '#e3a55c'], 200); sube(6); }
    if (e.t === 'herido') { flash = 1; sube(15); chispas(x, y, 16, ['#f0263c', '#fff'], 260); decir('¡Ay!', x, y - 36, 28, '#ff5a66'); }
    if (e.t === 'boom') { aro(x, y, e.r, '', .34, 'boom'); sube(9); polvo(x, y, 6, 110); }
    if (e.t === 'bombazo') { aro(x, y, e.r, '', .5, 'boom'); aro(x, y, e.r * 1.7, '#fff', .45); blanco = 1; sube(24); polvo(x, y, 16, 230); chispas(x, y, 34, ['#ff7a1a', '#ffe14a', '#fff'], 420); decir('¡Bomba!', x, y - 50, 44, '#ffe14a', .9); }
    if (e.t === 'usa' && e.id !== 'bomba') { aro(x, y, 95, BON[e.id], .45); aro(x, y, 60, '#fff', .35); chispas(x, y, 20, [BON[e.id], '#fff', '#ffe14a'], 280); decir(`¡${C.BONUS[e.id].nombre}!`, x, y - 46, 32, '#ffe14a', .9); sube(8); if (e.id === 'campana') aro(W / 2, H / 2, 420, '#ffe14a', .7); }
    if (e.t === 'junta') { chispas(x, y, 14, [BON[e.id], '#fff'], 200); aro(x, y, 46, '#fff', .3); decir(C.BONUS[e.id].nombre, x, y - 26, 22, '#fff', .8); } if (e.t === 'caja') aro(x, y, 50, '#fff', .4);
    if (e.t === 'rayo') { const p = [[x, y]]; for (let i = 1; i < 6; i++) p.push([x + (e.x2 - x) * i / 6 + (Math.random() - .5) * 20, y + (e.y2 - y) * i / 6 + (Math.random() - .5) * 20]); p.push([e.x2, e.y2]); lineas.push({ p, t: .2, d: .2 }); }
    if (e.t === 'llega') { polvo(x, y + 13, C.esJefe(e.tipo) ? 16 : 6, C.esJefe(e.tipo) ? 190 : 70); if (C.esJefe(e.tipo)) sube(18); } if (e.t === 'pared') { sube(9); polvo(x, y, 8, 110); }
    if (e.t === 'cae_jefe') { sube(20); polvo(x, y + 20, 16, 210); } if (e.t === 'plancha') { aro(x, y, e.r, '#ffe14a', .28); polvo(x, y + 8, 10, 130); } if (e.t === 'rompe') chispas(x, y, 9, ['#cfd8e6', '#fff', '#9fb0c6'], 220);
    if (e.t === 'moneda') { chispas(x, y - 6, 4, ['#ffc21f', '#fff3a8'], 120); decir('+' + s.avaro, x, y - 18, 17, '#ffe14a', .45); }
    if (e.t === 'barrer') decir('¡Junta las monedas!', W / 2, H * .3, 25, '#ffe14a', 1.5);
    if (e.t === 'gana' && s.premioRonda) { const p = s.premioRonda, q = s.paga || 1; decir(`+${Math.round(p.ronda * q)} monedas`, W / 2, H * .36, 27, '#ffe14a', 1.1); if (p.limpia) decir(`Sin golpes +${Math.round(p.limpia * q)}`, W / 2, H * .46, 23, '#fff', 1.1); chispas(W / 2, H * .36, 30, ['#ffc21f', '#ffe14a', '#fff'], 330); }
    if (e.t === 'revive') { blanco = 1; aro(x, y, 160, '#ff4fa0', .6); aro(x, y, 90, '#fff', .5); chispas(x, y, 40, ['#ff4fa0', '#ffd23c', '#fff'], 340); decir('¡De vuelta!', x, y - 50, 34, '#ff8fc4', 1.2); sube(18); }
    if (e.t === 'cura') decir('+1 vida', x, y - 38, 25, '#ff9ab8', 1); if (e.t === 'ronda') cartel = { a: s.vuelta ? `Ronda ${e.n + 1}, ${['', 'Difícil', 'Leyenda'][s.vuelta] || 'nivel ' + (s.vuelta + 1)}` : `Ronda ${e.n + 1}`, b: e.nombre, t: 1.7 };
    if (e.t === 'sinaire') decir('Sin aire', s.j.x, s.j.y - 40, 18, '#fff', .4);
  }
  const elenco = (n = 0) => [['jefe', 'toro', 'silla', 'rudo', 'rudo', 'bomba'], ['catrin', 'curandero', 'fantasma', 'fantasma', 'escudo', 'bomba'], ['volcan', 'lazo', 'toro', 'rudo', 'lazo', 'bomba']][n].map((tipo, i) => [tipo, ...[[180, 100, 30], [66, 130, 19], [296, 130, 19], [54, 232, 20], [306, 232, 20], [246, 96, 15]][i]]).map(([tipo, x, y, r]) => ({ tipo, x, y, r, hp: 1, max: 1, est: 'anda', te: 0, luz: 0, mx: x < 180 ? 1 : -1, my: .1 }));
  addEventListener('resize', medir); medir(); if (document.fonts) document.fonts.load('20px "Bowlby One"').then(medir, () => {});
  return { pintar, evento, mundo, elenco, ICO, BON, limpiar: () => { part = []; letras = []; aros = []; lineas = []; estela = []; cartel = null; flash = blanco = tiembla = 0; } };
})();
