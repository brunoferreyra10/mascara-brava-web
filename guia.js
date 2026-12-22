// Primera pelea guiada: cuatro lecciones cortas sobre el mismo motor del juego. Sin pantalla, para poder probarla.
// Nadie queda trabado: después de varios intentos, la lección se da por aprendida.
(function (raiz, f) { if (typeof module === 'object') module.exports = f(require('./combate.js')); else raiz.Guia = f(raiz.Combate); })(this, C => {
  const PASOS = ['lanzar', 'fila', 'esquiva', 'bomba'], lim = (v, a, b) => Math.max(a, Math.min(b, v));
  function crear() {
    const s = C.crear(1, {}); s.ev.length = 0;
    Object.assign(s, { cola: [], es: [], tSale: 1e9 }); s.j.bolsa = [];
    s.guia = { paso: 0, falta: .5, fallos: 0, usados: 0, muertes: 0, resto: 0, esq: false, ya: false, fin: false, t: 0 };
    return s;
  }
  const centro = s => { const x = C.W / 2 - s.j.x, y = 260 - s.j.y; return Math.hypot(x, y) < 45 ? { x: 0, y: -1 } : C.uni(x, y); };
  function traer(s, l) { s.es = []; s.avisos = l.map(([x, y], k) => ({ tipo: 'rudo', x: lim(x, 24, C.W - 24), y: lim(y, 24, C.H - 24), t: .6 + k * .05 })); }
  function poner(s) {
    const G = s.guia, j = s.j, u = centro(s), a = d => [j.x + u.x * d, j.y + u.y * d], q = PASOS[G.paso]; G.muertes = 0; G.esq = G.ataca = false; G.t = 0; G.resto = 0;
    if (q === 'lanzar') traer(s, [a(150)]);
    if (q === 'fila') traer(s, [a(85), a(150)]);
    if (q === 'esquiva') traer(s, [a(95)]);
    if (q === 'bomba') { traer(s, [0, 1, 2, 3, 4, 5].map(i => [j.x + Math.cos(i * 1.047 + .5) * 60, j.y + Math.sin(i * 1.047 + .5) * 60])); j.bolsa = ['bomba']; }
  }
  // Se llama después de cada Combate.paso, con los sucesos de ese paso. Devuelve true al completar una lección.
  function paso(s, dt, evs) {
    const G = s.guia, j = s.j; if (G.fin) return false;
    s.tFin = .01; j.aire = 3; j.hp = j.max; G.t += dt; // la guía no se pierde ni se termina sola
    if (G.falta > 0) { G.resto = 0; if (j.resto <= 0) { const k = 1 - Math.exp(-6 * dt); j.x += (C.W / 2 - j.x) * k; j.y += (340 - j.y) * k; } /* vuelve al centro, lejos del cartel */ if ((G.falta -= dt) <= 0) { if (G.paso >= PASOS.length) G.fin = true; else poner(s); } return false; }
    const q = PASOS[G.paso], hay = k => evs.some(e => e.t === k), freno = G.resto > 0 && j.resto <= 0; G.resto = j.resto;
    G.muertes += evs.filter(e => e.t === 'cae').length;
    for (const e of s.es) {
      if (e.fx === undefined) { Object.assign(e, { fx: e.x, fy: e.y, hp: 1, max: 1 }); G.t = 0; }
      e.espera = 99; if (q !== 'esquiva') { e.x = e.fx; e.y = e.fy; }
    }
    const vacio = !s.es.length && !s.avisos.length, listo = () => { G.paso++; G.falta = G.paso === PASOS.length ? 1.5 : 1; G.fallos = 0; s.es = []; s.avisos = []; j.bolsa = []; return true; };
    const otra = () => { G.fallos++; for (const e of s.es) s.ev.push({ t: 'esfuma', x: e.x, y: e.y }); poner(s); return false; };
    if (q === 'lanzar') { if (freno && !vacio) G.fallos++; return vacio && listo(); }
    if (q === 'fila') { if (vacio) return listo(); return freno && G.fallos < 5 ? otra() : false; }
    if (q === 'esquiva') {
      const e = s.es[0], ataca = e && (e.est === 'prepara' || e.est === 'embiste');
      if (hay('lanza') && G.ataca) { G.esq = true; if (e) { e.est = 'mareado'; e.te = 1e9; } }
      else if (hay('herido')) { G.fallos++; G.t = 0; if (e) { e.est = 'mareado'; e.te = .8; } }
      else if (e && e.est === 'anda' && G.t > .8 && Math.hypot(e.x - j.x, e.y - j.y) < 95) { e.est = 'prepara'; e.te = 1.6 + Math.min(2, G.fallos * .5); s.ev.push({ t: 'avisa', x: e.x, y: e.y, tipo: e.tipo }); }
      G.ataca = !!(s.es[0] && ['prepara', 'embiste'].includes(s.es[0].est));
      if (vacio) return G.esq || G.fallos >= 4 ? listo() : otra();
      return false;
    }
    if (evs.some(e => e.t === 'bombazo')) G.usados++;
    if (G.usados && !s.pausa) { const bien = G.muertes >= 3 || G.usados > 2; G.usados = bien ? 0 : G.usados; return bien ? listo() : otra(); }
    return freno || vacio ? otra() : false;
  }
  const blanco = s => s.es[0] || s.avisos[0], alto = s => (s.es.length ? s.es : s.avisos).reduce((a, b) => b.y < a.y ? b : a);
  // Hacia dónde debería apuntar, para dibujar la mano y la flecha.
  function pista(s) { const G = s.guia, q = PASOS[G.paso], b = blanco(s); if (!b || G.falta > 0 || !(q === 'lanzar' || q === 'fila' || (q === 'esquiva' && (G.ataca || G.esq)))) return null; const u = C.uni(b.x - s.j.x, b.y - s.j.y); return q === 'esquiva' && !G.esq ? { x: -u.y, y: u.x } : { ...u, ...(f => Math.hypot(f.x - s.j.x, f.y - 50 - s.j.y) < 48 ? {} : { bx: f.x, by: f.y })(alto(s)) }; }
  function texto(s, apunta) {
    const G = s.guia, q = PASOS[G.paso], p = pista(s); if (G.paso >= PASOS.length) return '¡Ya sabes pelear!'; if (G.falta > 0) return G.paso ? '¡Muy bien!' : 'Así se pelea';
    if (q === 'lanzar') return apunta && p && apunta.x * p.x + apunta.y * p.y > .93 ? '¡Ahora <b>suelta</b>!' : G.fallos ? 'Arrastra <b>hacia el rival</b> y suelta' : '<b>Arrastra</b> el dedo hacia el rival';
    if (q === 'fila') return G.fallos ? 'Casi. Apunta a <b>los dos</b>' : 'Atraviesa a <b>los dos</b> de una vez';
    if (q === 'esquiva') return G.esq ? 'Quedó mareado. <b>¡Pégale!</b>' : G.ataca ? '<b>¡Lánzate</b> para esquivar!' : G.fallos ? 'Espera el <b>«!»</b> y lánzate' : 'Cuidado, va a atacar…';
    return 'Te rodearon. <b>¡Toca</b> la pantalla!';
  }
  return { PASOS, crear, paso, pista, texto };
});
