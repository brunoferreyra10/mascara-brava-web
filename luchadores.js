// Luchadores de cuerpo entero. Se dibujan con código una vez por pose y quedan guardados como imagen.
// Unidades: 1 = radio de golpe. Los pies están en y = 0 y la figura mide unas 3 unidades.
const Luchadores = (() => {
  const T = '#210a2e', TAU = Math.PI * 2;
  const D = {
    heroe: { an: .92, piel: '#e9a273', mask: '#fffaf0', mask2: '#f0263c', ropa: '#f0263c', ropa2: '#ffd23c', bota: '#fffaf0', guante: '#f0263c' },
    relampago: { an: .92, piel: '#d99566', mask: '#ffd21f', mask2: '#1b1b2e', ropa: '#1b1b2e', ropa2: '#ffd21f', bota: '#ffd21f', guante: '#1b1b2e' },
    cobra: { an: .92, piel: '#c98257', mask: '#3fb950', mask2: '#f6f3b0', ropa: '#14532d', ropa2: '#f6f3b0', bota: '#14532d', guante: '#3fb950' },
    tigre: { an: .92, piel: '#e9a273', mask: '#ff8a1f', mask2: '#1b1220', ropa: '#1b1220', ropa2: '#ff8a1f', bota: '#ff8a1f', guante: '#1b1220' },
    quetzal: { an: .92, piel: '#c98257', mask: '#0fb5a0', mask2: '#e0264b', ropa: '#0b6b5f', ropa2: '#ffd23c', bota: '#ffd23c', guante: '#e0264b' },
    diablo: { an: .92, piel: '#e08a6a', mask: '#d3122e', mask2: '#1a0a12', ropa: '#1a0a12', ropa2: '#ff7a1a', bota: '#1a0a12', guante: '#d3122e' },
    calavera: { an: .92, piel: '#d99566', mask: '#f7f4ff', mask2: '#1a1330', ropa: '#1a1330', ropa2: '#ff4fa0', bota: '#f7f4ff', guante: '#ff4fa0' },
    dorada: { an: .92, piel: '#b9774c', mask: '#ffc928', mask2: '#fff8dc', ropa: '#a8380f', ropa2: '#ffe98a', bota: '#ffc928', guante: '#fff8dc' },
    eterna: { an: .92, piel: '#c98257', mask: '#2a2150', mask2: '#2ee6d6', ropa: '#2a2150', ropa2: '#e8f1ff', bota: '#2ee6d6', guante: '#e8f1ff' },
    rudo: { an: 1.02, piel: '#d98f63', mask: '#7a35d8', mask2: '#ffd23c', ropa: '#4a1c94', ropa2: '#ffd23c', bota: '#2c1158', guante: '#ffd23c' },
    silla: { an: .86, piel: '#f0b98a', mask: '#ffc21f', mask2: '#ff2e74', ropa: '#ff2e74', ropa2: '#fff', bota: '#c4114f', guante: '#fff' },
    toro: { an: 1.2, piel: '#c97850', mask: '#cf3216', mask2: '#fff1d6', ropa: '#6d1507', ropa2: '#ffc21f', bota: '#3d0c05', guante: '#6d1507' },
    bomba: { an: .98, piel: '#3b3350', mask: '#3b3350', mask2: '#ff7a1a', ropa: '#ff7a1a', ropa2: '#ffd23c', bota: '#17121f', guante: '#ff7a1a' },
    escudo: { an: 1.02, piel: '#e6a87c', mask: '#2766e6', mask2: '#fff', ropa: '#123a96', ropa2: '#fff', bota: '#fff', guante: '#123a96' },
    jefe: { an: 1.24, piel: '#a86b48', mask: '#221a30', mask2: '#ffc21f', ropa: '#221a30', ropa2: '#ffc21f', bota: '#ffc21f', guante: '#ffc21f' },
  };
  Object.assign(D, {
    fantasma: { an: .9, piel: '#b7c8e8', mask: '#eef4ff', mask2: '#5b6fd6', ropa: '#5b6fd6', ropa2: '#eef4ff', bota: '#8fa3dc', guante: '#eef4ff' },
    curandero: { an: .92, piel: '#c98257', mask: '#2fae6b', mask2: '#fff6e0', ropa: '#fff6e0', ropa2: '#e0264b', bota: '#7a4a22', guante: '#2fae6b' },
    lazo: { an: .96, piel: '#d99566', mask: '#1f1a2b', mask2: '#ffd23c', ropa: '#1f1a2b', ropa2: '#ffd23c', bota: '#7a4a22', guante: '#7a4a22' },
    catrin: { an: 1.02, piel: '#3a2350', mask: '#fbf8ff', mask2: '#1a1026', ropa: '#1a1026', ropa2: '#ff4fa0', bota: '#1a1026', guante: '#fbf8ff' },
    volcan: { an: 1.3, piel: '#5a3a3f', mask: '#3a2229', mask2: '#ff6a1a', ropa: '#a81f12', ropa2: '#ffd23c', bota: '#2a171c', guante: '#ff6a1a' },
  });
  const HEROES = ['heroe', 'relampago', 'cobra', 'tigre', 'quetzal', 'diablo', 'calavera', 'dorada', 'eterna'], heroe = t => HEROES.includes(t);
  let q; // contexto donde se dibuja la pose
  const P = f => { const p = new Path2D(); f(p); return p; };
  const elip = (x, y, a, b, r = 0) => P(p => p.ellipse(x, y, a, b, r, 0, TAU)), caja = (x, y, w, h, r) => P(p => p.roundRect(x, y, w, h, r)), poli = l => P(p => { l.forEach(([x, y]) => p.lineTo(x, y)); p.closePath(); });
  // Una pieza lleva color, sombra recortada abajo a la derecha, brillo arriba y contorno.
  function pieza(p, c, dentro, borde = .11, som = .15) {
    q.fillStyle = c; q.fill(p); q.save(); q.clip(p); if (dentro) dentro();
    const s = new Path2D(); s.rect(-9, -9, 18, 18); s.addPath(p, new DOMMatrix([1, 0, 0, 1, -som, -som * .8])); q.fillStyle = 'rgba(40,5,60,.3)'; q.fill(s, 'evenodd');
    const b = new Path2D(); b.rect(-9, -9, 18, 18); b.addPath(p, new DOMMatrix([1, 0, 0, 1, .06, .07])); q.fillStyle = 'rgba(255,255,255,.32)'; q.fill(b, 'evenodd'); q.restore();
    q.strokeStyle = T; q.lineWidth = borde; q.lineJoin = 'round'; q.stroke(p);
  }
  function rama(x1, y1, cx, cy, x2, y2, w, c) {
    const l = P(p => { p.moveTo(x1, y1); p.quadraticCurveTo(cx, cy, x2, y2); }); q.lineCap = 'round'; q.strokeStyle = T; q.lineWidth = w + .2; q.stroke(l); q.strokeStyle = c; q.lineWidth = w; q.stroke(l);
    q.save(); q.translate(-w * .14, -w * .16); q.strokeStyle = 'rgba(255,255,255,.28)'; q.lineWidth = w * .3; q.stroke(l); q.restore();
  }
  const guante = (x, y, d, r = .29) => { pieza(elip(x, y, r, r * .95), d.guante); q.strokeStyle = T; q.lineWidth = .06; q.beginPath(); q.moveTo(x + r * .1, y - r * .5); q.lineTo(x + r * .1, y + r * .3); q.stroke(); };

  function cabeza(tipo, d, x, y, pose) {
    q.save(); q.translate(x, y); if (pose === 'mareo') q.rotate(.22); if (pose === 'embiste') q.rotate(.16);
    const mal = pose === 'carga' || pose === 'embiste', R = tipo === 'jefe' || tipo === 'volcan' ? .8 : .86;
    if (tipo === 'volcan') { for (const [x, h, c] of [[-.55, .75, '#f0263c'], [.55, .75, '#f0263c'], [-.25, 1.05, '#ff6a1a'], [.28, 1.0, '#ff6a1a'], [0, .85, '#ffd23c']]) pieza(P(p => { p.moveTo(x - .3, -.5); p.quadraticCurveTo(x - .35, -.6 - h * .5, x + .08, -.6 - h); p.quadraticCurveTo(x + .4, -.6 - h * .4, x + .3, -.5); p.closePath(); }), c); }
    if (tipo === 'fantasma') pieza(P(p => { p.moveTo(-.5, -.5); p.quadraticCurveTo(-1.6, -.2, -1.45, .9); p.lineTo(-1.1, .6); p.lineTo(-.8, 1.0); p.lineTo(-.4, .5); p.closePath(); }), '#c9d6f7');
    if (tipo === 'toro') for (const s of [-1, 1]) pieza(P(p => { p.moveTo(s * .55, -.45); p.quadraticCurveTo(s * 1.5, -.5, s * 1.25, -1.35); p.quadraticCurveTo(s * 1.0, -.95, s * .35, -.8); p.closePath(); }), '#fff1d6');
    if (tipo === 'jefe') pieza(poli([[-.72, -.4], [-.95, -1.25], [-.45, -.95], [0, -1.5], [.45, -.95], [.95, -1.25], [.72, -.4]]), '#ffc21f', () => { q.fillStyle = '#f0263c'; q.beginPath(); q.arc(0, -.98, .13, 0, TAU); q.fill(); });
    if (tipo === 'bomba') { rama(.05, -.8, .3, -1.35, .62, -1.2, .1, '#d9c7a0'); q.fillStyle = '#ff7a1a'; q.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? .13 : .3; q.lineTo(.66 + Math.cos(a) * r, -1.2 + Math.sin(a) * r); } q.fill(); q.fillStyle = '#ffe98a'; q.beginPath(); q.arc(.66, -1.2, .12, 0, TAU); q.fill(); }
    if (tipo === 'diablo') for (const s of [-1, 1]) pieza(P(p => { p.moveTo(s * .3, -.72); p.quadraticCurveTo(s * .5, -1.05, s * .42, -1.5); p.quadraticCurveTo(s * .95, -1.15, s * .72, -.5); p.closePath(); }), '#1a0a12');
    if (tipo === 'tigre') for (const s of [-1, 1]) pieza(elip(s * .6, -.72, .27, .27), d.mask, () => { q.fillStyle = '#ffd9b0'; q.beginPath(); q.arc(s * .6, -.72, .12, 0, TAU); q.fill(); });
    if (tipo === 'quetzal') [['#e0264b', -.62], ['#ffd23c', -.3], ['#1fd6a0', 0], ['#ffd23c', .3], ['#e0264b', .62]].forEach(([c, x], i) => pieza(P(p => { p.moveTo(x * .7 - .13, -.6); p.quadraticCurveTo(x * 1.7 - .22, -1.2, x * 1.5, -1.75 + Math.abs(i - 2) * .2); p.quadraticCurveTo(x * 1.5 + .28, -1.1, x * .7 + .13, -.6); p.closePath(); }), c));
    if (tipo === 'cobra') pieza(P(p => { p.moveTo(-.4, -.85); p.quadraticCurveTo(-1.5, -.7, -1.15, .5); p.quadraticCurveTo(-.6, .85, 0, .8); p.quadraticCurveTo(.6, .85, 1.15, .5); p.quadraticCurveTo(1.5, -.7, .4, -.85); p.closePath(); }), '#14532d', () => { q.fillStyle = '#f6f3b0'; for (const s of [-1, 1]) { q.beginPath(); q.ellipse(s * 1.0, -.05, .13, .3, 0, 0, TAU); q.fill(); } });
    if (tipo === 'dorada') for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; pieza(poli([[Math.cos(a - .17) * .8, Math.sin(a - .17) * .8 - .1], [Math.cos(a) * 1.42, Math.sin(a) * 1.42 - .1], [Math.cos(a + .17) * .8, Math.sin(a + .17) * .8 - .1]]), i % 2 ? '#fff8dc' : '#ff8a1f'); }
    if (tipo === 'eterna') for (const [x, h, c] of [[-.62, 1.2, '#2ee6d6'], [.62, 1.2, '#2ee6d6'], [-.33, 1.5, '#e8f1ff'], [.33, 1.5, '#e8f1ff'], [0, 1.85, '#ffd23c']]) pieza(poli([[x - .2, -.55], [x * 1.45, -h], [x + .2, -.55]]), c);
    if (['heroe', 'relampago', 'tigre', 'calavera'].includes(tipo) || tipo === 'silla') { pieza(P(p => { p.moveTo(-.6, -.05); p.quadraticCurveTo(-1.35, .05, -1.3, .55); p.quadraticCurveTo(-.95, .3, -.6, .3); p.closePath(); }), d.mask2); }
    const f = P(p => { p.moveTo(0, -R); p.bezierCurveTo(R * 1.15, -R, R * 1.1, R * .3, R * .62, R * .72); p.quadraticCurveTo(0, R * 1.12, -R * .62, R * .72); p.bezierCurveTo(-R * 1.1, R * .3, -R * 1.15, -R, 0, -R); });
    pieza(f, d.mask, () => {
      q.fillStyle = d.mask2;
      const m = l => { q.beginPath(); l.forEach(([a, b]) => q.lineTo(a, b)); q.fill(); };
      if (tipo === 'heroe') { m([[0, -1], [.34, -.55], [.12, -.1], [0, .1], [-.12, -.1], [-.34, -.55]]); m([[-1, .05], [-.55, .22], [-.4, .9], [-1, 1]]); m([[1, .05], [.55, .22], [.4, .9], [1, 1]]); }
      if (tipo === 'relampago') m([[.25, -1], [-.3, -.25], [-.02, -.28], [-.25, .3], [.35, -.42], [.08, -.4], [.5, -1]]);
      if (tipo === 'cobra') { m([[-.3, .28], [.4, .28], [.5, 1], [-.5, 1]]); q.fillStyle = '#14532d'; for (const [a, b] of [[0, -.7], [-.25, -.55], [.25, -.55], [0, -.4]]) m([[a, b - .12], [a + .12, b], [a, b + .12], [a - .12, b]]); }
      if (tipo === 'tigre') { for (const l of [[-1, 1], [1, 1]]) { const v = l[0]; m([[v * .95, -.3], [v * .55, -.38], [v * .95, -.1]]); m([[v, .15], [v * .5, .25], [v, .38]]); m([[v, .5], [v * .45, .5], [v * .8, .7]]); } m([[-.1, -1], [.1, -1], [0, -.35]]); m([[-.38, -.95], [-.2, -.95], [-.2, -.5]]); m([[.38, -.95], [.2, -.95], [.2, -.5]]); q.fillStyle = '#ffe9d0'; q.beginPath(); q.ellipse(.05, .55, .42, .3, 0, 0, TAU); q.fill(); }
      if (tipo === 'quetzal') { m([[-1, .1], [-.5, .25], [-.3, 1], [-1, 1]]); m([[1, .1], [.5, .25], [.3, 1], [1, 1]]); q.fillStyle = '#ffd23c'; m([[0, -.85], [.2, -.5], [0, -.2], [-.2, -.5]]); m([[-.13, .08], [.25, .08], [.06, .36]]); }
      if (tipo === 'diablo') { m([[0, -.3], [.3, -.95], [-.3, -.95]]); m([[-.22, .68], [.34, .68], [.06, 1.1]]); q.fillStyle = '#ff7a1a'; for (const v of [-1, 1]) m([[v, 0], [v * .62, .2], [v * .85, .28], [v * .55, .5], [v, .62]]); }
      if (tipo === 'calavera') { for (const v of [-1, 1]) { q.beginPath(); q.ellipse(.06 + v * .4, -.08, .36, .33, 0, 0, TAU); q.fill(); } m([[.06, .1], [.17, .32], [-.05, .32]]); q.fillStyle = '#ff4fa0'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; q.beginPath(); q.arc(Math.cos(a) * .13, -.62 + Math.sin(a) * .13, .09, 0, TAU); q.fill(); } q.fillStyle = '#ffd23c'; q.beginPath(); q.arc(0, -.62, .08, 0, TAU); q.fill(); }
      if (tipo === 'eterna') { m([[0, -.9], [.17, -.5], [0, -.1], [-.17, -.5]]); for (const v of [-1, 1]) { m([[v, -.55], [v * .5, -.35], [v, -.12]]); m([[v, .3], [v * .5, .5], [v, .8]]); } }
      if (tipo === 'dorada') { m([[0, -.8], [.16, -.52], [.45, -.5], [.22, -.3], [0, -.05], [-.22, -.3], [-.45, -.5], [-.16, -.52]]); q.fillStyle = '#ff8a1f'; for (const v of [-1, 1]) m([[v, .1], [v * .55, .3], [v * .35, .95], [v, 1]]); }
      if (tipo === 'fantasma') { for (const v of [-1, 1]) { q.beginPath(); q.ellipse(.06 + v * .4, -.05, .33, .4, 0, 0, TAU); q.fill(); } m([[-.6, .75], [-.3, .5], [0, .75], [.3, .5], [.6, .75], [.6, 1], [-.6, 1]]); }
      if (tipo === 'curandero') { m([[-.12, -.86], [.12, -.86], [.12, -.66], [.32, -.66], [.32, -.44], [.12, -.44], [.12, -.24], [-.12, -.24], [-.12, -.44], [-.32, -.44], [-.32, -.66], [-.12, -.66]]); m([[-1, .35], [-.5, .3], [-.35, 1], [-1, 1]]); m([[1, .35], [.5, .3], [.35, 1], [1, 1]]); }
      if (tipo === 'lazo') { m([[-1, .2], [-.6, .28], [-.45, .85], [-1, 1]]); m([[1, .2], [.6, .28], [.45, .85], [1, 1]]); }
      if (tipo === 'catrin') { for (const v of [-1, 1]) { q.beginPath(); q.ellipse(.06 + v * .4, -.06, .37, .36, 0, 0, TAU); q.fill(); } m([[.06, .12], [.18, .34], [-.06, .34]]); q.fillStyle = '#ff4fa0'; for (const v of [-1, 1]) { q.beginPath(); q.arc(v * .62, .42, .11, 0, TAU); q.fill(); } }
      if (tipo === 'volcan') { q.strokeStyle = '#ff6a1a'; q.lineWidth = .1; q.beginPath(); for (const l of [[[-.8, -.5], [-.45, -.55], [-.3, -.8]], [[.8, -.5], [.4, -.6], [.35, -.85]], [[-.85, .35], [-.5, .45], [-.55, .8]], [[.85, .35], [.55, .45], [.5, .8]]]) l.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.stroke(); m([[0, -.75], [.16, -.45], [0, -.2], [-.16, -.45]]); }
      if (tipo === 'rudo') { m([[-.17, -1], [.17, -1], [.1, .1], [-.1, .1]]); m([[-1, -.3], [-.6, -.42], [-.75, .25], [-1, .3]]); m([[1, -.3], [.6, -.42], [.75, .25], [1, .3]]); }
      if (tipo === 'silla') { m([[0, -.85], [.3, -.52], [0, -.18], [-.3, -.52]]); m([[-1, .3], [0, .75], [1, .3], [1, 1], [-1, 1]]); }
      if (tipo === 'toro') { m([[-.4, .1], [.4, .1], [.52, .9], [-.52, .9]]); m([[-.1, -1], [.1, -1], [.26, -.45], [0, -.6], [-.26, -.45]]); }
      if (tipo === 'bomba') { q.fillRect(-1, -.75, 2, .17); m([[-.5, .9], [-.3, .3], [.3, .3], [.5, .9]]); }
      if (tipo === 'escudo') { m([[-1, -.42], [0, -.78], [1, -.42], [1, -.18], [0, -.54], [-1, -.18]]); m([[-.12, .05], [.12, .05], [.2, 1], [-.2, 1]]); }
      if (tipo === 'jefe') { m([[0, -.62], [.24, -.1], [0, .22], [-.24, -.1]]); m([[-1, .1], [-.5, .3], [-.35, 1], [-1, 1]]); m([[1, .1], [.5, .3], [.35, 1], [1, 1]]); }
    });
    const cx = .06;
    if (pose === 'mareo') { q.strokeStyle = d.mask === '#fffaf0' ? T : '#fff'; q.lineWidth = .13; for (const s of [-1, 1]) { const a = cx + s * .38; q.beginPath(); q.moveTo(a - .16, -.24); q.lineTo(a + .16, .08); q.moveTo(a + .16, -.24); q.lineTo(a - .16, .08); q.stroke(); } }
    else for (const s of [-1, 1]) { const e = P(p => { p.moveTo(cx + s * .1, .02); p.quadraticCurveTo(cx + s * .38, -.42, cx + s * .74, -.32); p.quadraticCurveTo(cx + s * .7, .1, cx + s * .36, .17); p.closePath(); }); q.strokeStyle = T; q.lineWidth = .15; q.stroke(e); q.fillStyle = mal ? '#ff3b3b' : '#fff'; q.fill(e); q.fillStyle = T; q.beginPath(); q.arc(cx + s * .37 + .07, -.06, .1, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(cx + s * .37 + .04, -.1, .035, 0, TAU); q.fill(); }
    // boca
    const ab = mal ? .17 : pose === 'mareo' ? .13 : .08; q.beginPath(); q.ellipse(cx, .47, .3, ab + .05, 0, 0, TAU); q.fillStyle = d.piel === '#3b3350' ? '#e9a273' : d.piel; q.fill(); q.strokeStyle = T; q.lineWidth = .07; q.stroke(); q.fillStyle = mal ? '#fff' : T; q.fillRect(cx - .17, .47 - ab * .4, .34, ab * .8);
    if (tipo === 'lazo') { pieza(P(p => { p.moveTo(-1.55, -.62); p.quadraticCurveTo(-1.3, -.38, 0, -.36); p.quadraticCurveTo(1.3, -.38, 1.55, -.62); p.quadraticCurveTo(1.1, -.9, 0, -.88); p.quadraticCurveTo(-1.1, -.9, -1.55, -.62); }), '#c98a3a', () => { q.fillStyle = '#ffd23c'; for (let i = -4; i < 5; i++) { q.beginPath(); q.arc(i * .33, -.5 - Math.abs(i) * .02, .06, 0, TAU); q.fill(); } }); pieza(P(p => { p.moveTo(-.55, -.7); p.quadraticCurveTo(-.4, -1.65, 0, -1.65); p.quadraticCurveTo(.4, -1.65, .55, -.7); p.quadraticCurveTo(0, -.55, -.55, -.7); }), '#c98a3a', () => { q.fillStyle = '#e0264b'; q.fillRect(-1, -.98, 2, .2); }); q.strokeStyle = T; q.lineWidth = .13; q.beginPath(); q.moveTo(cx - .4, .42); q.quadraticCurveTo(cx - .2, .2, cx, .32); q.quadraticCurveTo(cx + .2, .2, cx + .4, .42); q.stroke(); }
    if (tipo === 'catrin') { pieza(elip(0, -.72, 1.05, .2), d.mask2); pieza(P(p => { p.moveTo(-.62, -.78); p.lineTo(-.7, -1.75); p.quadraticCurveTo(0, -1.92, .7, -1.75); p.lineTo(.62, -.78); p.quadraticCurveTo(0, -.64, -.62, -.78); }), d.mask2, () => { q.fillStyle = '#ff4fa0'; q.fillRect(-1, -1.1, 2, .24); }); [['#ff7a1a', -.42], ['#ffd23c', -.12]].forEach(([c, x]) => { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; q.arc(x + Math.cos(a) * .13, -.92 + Math.sin(a) * .13, .1, 0, TAU); } q.fill(); q.fillStyle = T; q.beginPath(); q.arc(x, -.92, .06, 0, TAU); q.fill(); }); q.strokeStyle = T; q.lineWidth = .05; q.beginPath(); for (let i = -2; i < 3; i++) { q.moveTo(cx + i * .11, .36); q.lineTo(cx + i * .11, .58); } q.stroke(); }
    if (tipo === 'toro') { q.strokeStyle = '#ffc21f'; q.lineWidth = .08; q.beginPath(); q.arc(cx, .27, .13, 0, Math.PI); q.stroke(); }
    q.restore();
  }

  function parado(tipo, pose, fr) {
    const d = D[tipo], a = fr / 6 * TAU, anda = pose === 'anda', w = d.an, bob = anda ? -Math.abs(Math.sin(a)) * .1 : pose === 'carga' ? .12 : 0, inc = pose === 'embiste' ? .5 : 0;
    // piernas
    for (const s of [-1, 1]) {
      const l = anda ? Math.max(0, Math.sin(a + (s > 0 ? 0 : Math.PI))) * .32 : 0, px = s * .4 * w + (pose === 'embiste' ? s * .3 - .15 : 0) + (anda ? Math.cos(a + (s > 0 ? 0 : Math.PI)) * .13 : 0);
      rama(s * .3 * w, -.95 + bob, s * .42 * w, -.6, px, -.3 - l, .36, tipo === 'bomba' ? d.bota : d.piel);
      pieza(P(p => { p.moveTo(px - .23, -.5 - l); p.lineTo(px + .21, -.5 - l); p.lineTo(px + .23, -.2 - l); p.quadraticCurveTo(px + .47, -.18 - l, px + .43, .02 - l); p.lineTo(px - .25, .02 - l); p.closePath(); }), d.bota);
    }
    q.save(); q.translate(inc * .35, bob); if (inc) { q.translate(0, -.9); q.rotate(.34); q.translate(0, .9); }
    const bal = anda ? Math.sin(a) * .16 : 0, manos = pose === 'carga' ? [[-1.3 * w, -2.35], [1.3 * w, -2.35]] : pose === 'embiste' ? [[1.25, -1.05], [1.62, -1.45]] : pose === 'mareo' ? [[-1.05 * w, -.65], [1.05 * w, -.65]] : [[-1.02 * w, -1.12 + bal], [1.02 * w, -1.12 - bal]];
    const brazo = i => { const s = i ? 1 : -1, [x, y] = manos[i]; rama(s * .72 * w, -1.72, s * 1.16 * w + (pose === 'embiste' ? .1 : 0), pose === 'carga' ? -1.6 : -1.42, x, y, .33 * (w > 1.1 ? 1.2 : 1), d.piel); guante(x, y, d, w > 1.1 ? .35 : .3); };
    if (pose !== 'carga') brazo(0);
    // torso
    const to = P(p => { p.moveTo(-.86 * w, -1.78); p.quadraticCurveTo(0, -2.12, .86 * w, -1.78); p.bezierCurveTo(.95 * w, -1.35, .62 * w, -1.1, .56 * w, -.72); p.quadraticCurveTo(0, -.52, -.56 * w, -.72); p.bezierCurveTo(-.62 * w, -1.1, -.95 * w, -1.35, -.86 * w, -1.78); });
    if (tipo === 'bomba') { pieza(elip(0, -1.28, .95, .78), d.piel, () => { q.fillStyle = d.ropa; q.fillRect(-1, -1.42, 2, .3); q.fillStyle = 'rgba(255,255,255,.35)'; q.beginPath(); q.ellipse(-.42, -1.68, .2, .1, -.6, 0, TAU); q.fill(); }); }
    else pieza(to, d.piel, () => {
      q.strokeStyle = 'rgba(80,20,40,.42)'; q.lineWidth = .07; q.beginPath(); q.moveTo(-.6 * w, -1.42); q.quadraticCurveTo(-.25 * w, -1.25, 0, -1.42); q.quadraticCurveTo(.25 * w, -1.25, .6 * w, -1.42); q.moveTo(0, -1.8); q.lineTo(0, -1.05); q.stroke();
      if (tipo === 'rudo' || tipo === 'toro') { q.strokeStyle = d.ropa; q.lineWidth = .2; q.beginPath(); q.moveTo(-.55 * w, -2); q.lineTo(-.3 * w, -.9); q.moveTo(.55 * w, -2); q.lineTo(.3 * w, -.9); q.stroke(); }
      if (tipo === 'silla') { q.fillStyle = d.ropa; q.beginPath(); q.moveTo(-.9, -2.1); q.lineTo(-.35, -2.1); q.lineTo(.62, -.8); q.lineTo(.2, -.7); q.fill(); }
      if (tipo === 'curandero') { q.fillStyle = d.ropa; q.fillRect(-1.2, -2.2, 2.4, 1.7); q.fillStyle = '#e0264b'; q.fillRect(-.1, -1.75, .2, .5); q.fillRect(-.25, -1.6, .5, .2); }
      if (tipo === 'lazo') { q.fillStyle = d.ropa; q.fillRect(-1.3, -2.2, .95, 1.4); q.fillRect(.35, -2.2, .95, 1.4); q.fillStyle = '#ffd23c'; for (const v of [-1, 1]) for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(v * .46, -1.75 + i * .24, .06, 0, TAU); q.fill(); } q.fillStyle = '#e0264b'; q.beginPath(); q.moveTo(-.25, -1.95); q.lineTo(.25, -1.75); q.lineTo(.25, -1.95); q.lineTo(-.25, -1.75); q.fill(); }
      if (tipo === 'fantasma') { q.fillStyle = '#eef4ff'; q.beginPath(); q.moveTo(0, -2); q.lineTo(.35, -1.5); q.lineTo(0, -1.05); q.lineTo(-.35, -1.5); q.fill(); }
      if (tipo === 'catrin') { q.fillStyle = d.ropa; q.fillRect(-1.3, -2.2, 2.6, 1.7); q.fillStyle = '#fbf8ff'; q.beginPath(); q.moveTo(-.36, -2.05); q.lineTo(.36, -2.05); q.lineTo(0, -1.1); q.fill(); q.fillStyle = '#ff4fa0'; q.beginPath(); q.moveTo(-.3, -1.98); q.lineTo(.3, -1.7); q.lineTo(.3, -1.98); q.lineTo(-.3, -1.7); q.fill(); }
      if (tipo === 'volcan') { q.strokeStyle = '#ff6a1a'; q.lineWidth = .1; q.beginPath(); for (const l of [[[-.9, -1.7], [-.5, -1.55], [-.35, -1.2], [-.6, -1.05]], [[.9, -1.75], [.45, -1.6], [.4, -1.25], [.7, -1.1]], [[0, -2], [.1, -1.65], [-.08, -1.35], [.05, -1.1]]]) l.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.stroke(); q.strokeStyle = '#ffd23c'; q.lineWidth = .035; q.stroke(); }
      if (tipo === 'escudo') { q.fillStyle = d.ropa; q.fillRect(-1.1, -1.5, 2.2, 1); }
      q.fillStyle = d.ropa; q.fillRect(-1.2, -1.02, 2.4, .6); q.fillStyle = d.ropa2; q.fillRect(-1.2, -1.1, 2.4, .17);
      if (tipo === 'jefe' || heroe(tipo)) { q.fillStyle = '#ffd23c'; q.beginPath(); q.ellipse(.02, -1.0, tipo === 'jefe' ? .36 : .24, .2, 0, 0, TAU); q.fill(); q.strokeStyle = T; q.lineWidth = .05; q.stroke(); }
    });
    if (tipo === 'jefe') for (const s of [-1, 1]) pieza(P(p => { p.moveTo(s * .5, -2.02); p.quadraticCurveTo(s * 1.35, -2.25, s * 1.3, -1.55); p.quadraticCurveTo(s * .95, -1.5, s * .62, -1.68); p.closePath(); }), '#ffc21f');
    if (tipo === 'volcan') for (const s of [-1, 1]) pieza(poli([[s * .5, -1.95], [s * .75, -2.45], [s * 1.0, -2.1], [s * 1.35, -2.35], [s * 1.42, -1.6], [s * .8, -1.6]]), '#3a2229');
    brazo(1); cabeza(tipo, d, inc * .4, -2.32, pose); if (pose === 'carga') brazo(0);
    if (tipo === 'silla' && pose === 'carga') { q.save(); q.translate(0, -3.25); silla(q, .62); q.restore(); } else if (tipo === 'silla' && pose === 'anda') { q.save(); q.translate(1.15, -1.0); q.rotate(.3); silla(q, .5); q.restore(); }
    q.restore();
  }
  // En vuelo, mirando a la derecha y centrado en el cuerpo.
  function volando(tipo) {
    const d = D[tipo]; rama(-.5, .12, -1.1, .4, -1.75, .3, .32, d.piel); rama(-.5, -.08, -1.2, -.2, -1.9, -.12, .32, d.piel);
    pieza(caja(-2.15, .1, .55, .36, .14), d.bota); pieza(caja(-2.3, -.32, .55, .36, .14), d.bota); rama(.35, .3, .9, .62, 1.5, .42, .3, d.piel);
    pieza(elip(-.15, .02, .95, .53, -.05), d.piel, () => { q.fillStyle = d.ropa; q.fillRect(-1.3, -1, .75, 2); q.fillStyle = d.ropa2; q.fillRect(-.62, -1, .15, 2); });
    guante(1.62, .4, d, .3); q.save(); q.translate(.72, -.14); q.scale(.92, .92); cabeza(tipo, d, 0, 0, 'embiste'); q.restore(); rama(.3, -.32, 1.0, -.95, 1.68, -.5, .3, d.piel); guante(1.86, -.42, d, .34);
  }
  function craneo(c, r) { c.fillStyle = '#fbf8ff'; c.strokeStyle = T; c.lineWidth = r * .22; c.beginPath(); c.arc(0, -r * .15, r, 2.5, Math.PI * 2 + .64); c.lineTo(r * .5, r * 1.05); c.lineTo(-r * .5, r * 1.05); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff4fa0'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * .42, -r * .1, r * .28, 0, TAU); c.fill(); } }
  function silla(c, r) {
    const l = () => { c.beginPath(); c.moveTo(-r * .8, -r); c.lineTo(r * .8, r); c.moveTo(r * .8, -r); c.lineTo(-r * .8, r); c.stroke(); }; c.lineCap = 'round'; c.strokeStyle = T; c.lineWidth = r * .52; l(); c.strokeStyle = '#cfd8e6'; c.lineWidth = r * .24; l();
    for (const [y, h] of [[-r * 1.25, r * .5], [-r * .1, r * .34]]) { c.beginPath(); c.roundRect(-r * .95, y, r * 1.9, h, r * .12); c.fillStyle = '#f4f7fb'; c.fill(); c.strokeStyle = T; c.lineWidth = r * .16; c.stroke(); c.fillStyle = '#9fb0c6'; c.fillRect(-r * .8, y + h * .6, r * 1.6, h * .25); }
  }
  let guardado = new Map(), esc = 1;
  const AN = 7, AL = 6.2, OX = 3.5, OY = 4.9;
  function imagen(tipo, pose, fr, r, tinte) {
    const id = tipo + pose + fr + '|' + r + (tinte || ''); let c = guardado.get(id); if (c) return c;
    c = document.createElement('canvas'); const e = r * esc; c.width = Math.ceil(AN * e); c.height = Math.ceil(AL * e); q = c.getContext('2d'); q.scale(e, e); q.translate(OX, pose === 'vuela' ? 3.1 : OY); pose === 'vuela' ? volando(tipo) : parado(tipo, pose, fr);
    if (tinte === 'borde') { // contorno blanco: se distingue sobre cualquier fondo
      const o = c, b = document.createElement('canvas'), w = Math.max(1.5, r * esc * .15); b.width = c.width; b.height = c.height; let g = b.getContext('2d'); g.drawImage(o, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, b.width, b.height);
      c = document.createElement('canvas'); c.width = b.width; c.height = b.height; g = c.getContext('2d'); for (let i = 0; i < 16; i++) g.drawImage(b, Math.cos(i * TAU / 16) * w, Math.sin(i * TAU / 16) * w); g.drawImage(o, 0, 0);
    } else if (tinte) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = tinte; q.fillRect(0, 0, c.width, c.height); }
    guardado.set(id, c); return c;
  }
  // (x, y) son los pies, salvo en vuelo, que es el centro.
  function poner(g, tipo, pose, x, y, r, o = {}) {
    const c = imagen(tipo, pose, pose === 'anda' ? (o.fr || 0) % 6 : 0, r, o.tinte); g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale((o.izq ? -1 : 1) * (o.sx || 1), (o.volteo ? -1 : 1) * (o.sy || 1)); g.drawImage(c, -OX * r, -(pose === 'vuela' ? 3.1 : OY) * r, AN * r, AL * r); g.restore();
  }
  // Cara sola, para marcadores y menús.
  const caras = {};
  function cara(tipo) { if (!caras[tipo]) { const c = document.createElement('canvas'); c.width = c.height = 120; q = c.getContext('2d'); q.scale(50, 50); q.translate(1.2, 1.42); cabeza(tipo, D[tipo], 0, 0, 'anda'); caras[tipo] = c.toDataURL(); } return caras[tipo]; }
  function retrato(c, tipo, pose = 'anda', alto = 3.7) { const e = c.height / alto; q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.scale(e, e); q.translate(c.width / e / 2, alto - .15); parado(tipo, pose, 0); }
  return { cara, retrato, poner, silla, craneo, D, escala: e => { if (e !== esc) { esc = e; guardado.clear(); } } };
})();
