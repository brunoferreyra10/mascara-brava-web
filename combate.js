// Reglas del combate, sin pantalla: la misma lógica corre en el juego y en probar-lucha.js.
(function (raiz, crearModulo) { if (typeof module === 'object') module.exports = crearModulo(); else raiz.Combate = crearModulo(); })(this, () => {
  const W = 360, H = 540, R = 13, VEL = 1150;
  const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const uni = (x, y) => { const n = Math.hypot(x, y) || 1; return { x: x / n, y: y / n }; };

  // Cartas: se elige una antes de cada ronda y vale solo esa ronda. f: fuerza que suma.
  const PODERES = [
    { id: 'aire', nombre: 'Pulmón de acero', texto: 'Dos saltos más de reserva.', f: 2 },
    { id: 'largo', nombre: 'Vuelo largo', texto: 'Tus lanzamientos llegan mucho más lejos.', f: 2 },
    { id: 'cuerdas', nombre: 'Rey de las cuerdas', texto: 'Cada rebote en las cuerdas suma mucho daño.', f: 2 },
    { id: 'bomba', nombre: 'Salida explosiva', texto: 'Los rivales que derrotas explotan.', f: 2 },
    { id: 'rayo', nombre: 'Golpe eléctrico', texto: 'Cada derrota lanza rayos a los dos rivales más cercanos.', f: 2 },
    { id: 'capa', nombre: 'Capa en llamas', texto: 'Dejas fuego por donde pasas.', f: 1, unica: true },
    { id: 'plancha', nombre: 'Plancha', texto: 'Al frenar golpeas y aturdes a los que están cerca.', f: 1 },
    { id: 'foco', nombre: 'Mirada fría', texto: 'La cámara lenta dura el triple.', f: 2 },
    { id: 'sombra', nombre: 'Lucha en pareja', texto: 'Tu compañero se lanza desde el lado opuesto.', f: 1 },
    { id: 'publico', nombre: 'Favorito del público', texto: 'Cada 15 golpes seguidos recuperas una vida.', f: 1 },
    { id: 'furia', nombre: 'Sangre caliente', texto: 'Con 10 golpes seguidos pegas el doble.', f: 1 },
    { id: 'generoso', nombre: 'Público generoso', texto: 'Los bonus caen más seguido.', f: 1, unica: true },
    { id: 'bolsillo', nombre: 'Bolsillo extra', texto: 'Recibes un bonus ahora y puedes guardar uno más.', f: 1 },
    { id: 'vida', nombre: 'Segundo aliento', texto: 'Recuperas todas tus vidas y sumas una.', f: 1 },
  ];
  // Bonus: los tira el público, se guardan y se usan cuando uno quiere.
  const BONUS = {
    bomba: { nombre: 'Bomba', texto: 'Explota todo lo que tienes cerca.', radio: 125 },
    doble: { nombre: 'Dobles', texto: 'Dos copias se lanzan contigo.', dura: 9 },
    gigante: { nombre: 'Gigante', texto: 'Creces, pegas más y nada te daña.', dura: 6 },
    campana: { nombre: 'Campanazo', texto: 'Todos los rivales quedan mareados.', dura: 3 },
  };
  // Armas: se llevan toda la partida. s.arma = { id, nivel } con nivel de 1 a 5.
  const ARMAS = { guantes: 1, silla: 1, cadena: 1, cinturon: 1 };
  const TIPOS = {
    rudo: { r: 14, hp: 1, vel: 62, pts: 10 }, silla: { r: 14, hp: 1, vel: 42, pts: 15, nombre: 'Tirasillas', aviso: 'Lanza sillas desde lejos. Atraviésalas y se rompen.' }, toro: { r: 17, hp: 2, vel: 30, pts: 25, nombre: 'Toro', aviso: 'Embiste en línea recta. Si choca, queda mareado.' },
    bomba: { r: 13, hp: 1, vel: 66, pts: 15, nombre: 'Mecha', aviso: 'Explota cerca de ti y también daña a los suyos.' }, escudo: { r: 16, hp: 2, vel: 38, pts: 30, nombre: 'Mesero', aviso: 'Se cubre de frente. Pégale por detrás o de rebote.' },
    fantasma: { r: 14, hp: 1, vel: 58, pts: 20, nombre: 'Fantasma', aviso: 'Desaparece y ataca al lado tuyo. Muévete apenas se esfume.' }, curandero: { r: 14, hp: 1, vel: 46, pts: 35, nombre: 'Curandero', aviso: 'Fortalece a los que tiene cerca. Derríbalo primero.' }, lazo: { r: 14, hp: 1, vel: 44, pts: 25, nombre: 'Charro', aviso: 'Te atrapa con el lazo. Sal de la línea roja.' },
    jefe: { r: 34, hp: 32, vel: 40, pts: 400, jefe: true, nombre: 'El Coloso', aviso: 'Salta, embiste y lanza sillas. Cuando se cansa recibe el doble.', ataques: ['salto', 'embiste', 'sillas'] },
    catrin: { r: 28, hp: 106, vel: 60, pts: 600, jefe: true, nombre: 'El Catrín', aviso: 'Se esfuma, aparece a tu lado y llama fantasmas. Cansado recibe el doble.', ataques: ['esfuma', 'rafaga', 'invoca'] },
    volcan: { r: 36, hp: 45, vel: 36, pts: 900, jefe: true, nombre: 'El Volcán', aviso: 'Hace estallar el piso. No te quedes sobre las marcas. Cansado recibe el doble.', ataques: ['geiser', 'salto', 'embiste'] },
  };
  // nuevo: rival que se presenta antes de esa ronda.
  const RINGS = [
    { nombre: 'La Arena', jefe: 'jefe', rondas: [
      { nombre: 'Los rudos', juntos: 6, rudo: 16 },
      { nombre: 'Vuelan sillas', juntos: 8, rudo: 17, silla: 6, nuevo: 'silla' },
      { nombre: 'Suelten al toro', juntos: 10, rudo: 20, toro: 6, nuevo: 'toro' },
      { nombre: 'Mecha corta', juntos: 12, rudo: 19, silla: 6, bomba: 9, nuevo: 'bomba' },
      { nombre: 'El Coloso', juntos: 1, jefe: 1, nuevo: 'jefe' },
    ] },
    { nombre: 'El Panteón', jefe: 'catrin', rondas: [
      { nombre: 'Noche de ánimas', juntos: 9, rudo: 14, fantasma: 9, nuevo: 'fantasma' },
      { nombre: 'Mesa para uno', juntos: 11, rudo: 17, escudo: 7, fantasma: 5, nuevo: 'escudo' },
      { nombre: 'Mano santa', juntos: 12, rudo: 20, curandero: 5, toro: 6, nuevo: 'curandero' },
      { nombre: 'Nadie descansa', juntos: 14, rudo: 18, fantasma: 9, curandero: 4, escudo: 5, bomba: 6 },
      { nombre: 'El Catrín', juntos: 1, catrin: 1, nuevo: 'catrin' },
    ] },
    { nombre: 'El Volcán', jefe: 'volcan', lava: true, rondas: [
      { nombre: 'A puro lazo', juntos: 11, rudo: 18, lazo: 8, nuevo: 'lazo' },
      { nombre: 'Tierra caliente', juntos: 13, rudo: 18, toro: 8, bomba: 9 },
      { nombre: 'Todos contra uno', juntos: 14, rudo: 22, lazo: 5, escudo: 6, silla: 7 },
      { nombre: 'Noche brava', juntos: 16, rudo: 20, lazo: 6, fantasma: 8, curandero: 4, toro: 6, bomba: 7 },
      { nombre: 'El Volcán', juntos: 1, volcan: 1, nuevo: 'volcan' },
    ] },
  ];
  // s.dia: reto diario { semilla, rondas, regla }. Trae sus propias rondas y el mismo azar para todos.
  const rondas = s => s.dia ? s.dia.rondas : RINGS[s.anillo].rondas, regla = (s, id) => !!s.dia && s.dia.regla === id, nv = s => s.dia ? 2 + s.ronda : s.ronda + s.anillo * 2, esJefe = t => !!TIPOS[t].jefe, intocable = e => e.est === 'aire' || e.est === 'humo';
  // La ronda que viene: al terminar un ring sigue el próximo, y después del último todo empieza más bravo.
  function siguiente(s) { let { anillo, ronda, vuelta } = s; if (++ronda >= rondas(s).length) { if (s.destino) return { ...s.destino, ronda: 0 }; ronda = 0; if (++anillo >= RINGS.length) { anillo = 0; vuelta++; } } return { anillo, ronda, vuelta }; }

  function crear(semilla = 1, op = {}) {
    const s = { rnd: azar(semilla), dia: op.dia || null, t: 0, anillo: op.anillo || 0, ronda: 0, vuelta: op.vuelta || 0, geiser: [], tLava: 3, fase: 'pelea', poder: { ...op.poder }, carta: null, arma: op.arma || null, mias: [], revive: op.revive || 0, avaro: op.avaro || 1, monedas: 0, sueltas: [], st: { derrotas: 0, bomba: 0, ronda: 0, combo: 0, limpias: 0, rebotes: 0, bonus: 0, toros: 0, coloso: 0, jefes: 0, monedas: 0, perfecto: 0 }, premioRonda: null, puntos: 0, derrotas: 0, mejorCombo: 0, combo: 0, tCombo: 0, pausa: 0, ev: [],
      j: { x: W / 2, y: H * .68, vx: 0, vy: 0, resto: 0, dx: 0, dy: -1, reb: 0, hp: op.vidas || 3, max: op.vidas || 3, aire: 3, inv: 0, foco: 1, dados: new Set(), bolsa: [...(op.bolsa || ['bomba'])], doble: 0, gigante: 0, cl: [], golpes: 0, carga: 0, lanz: 0, filo: 0, tPerf: 0 }, brillo: 0, sombra: null, cajas: [], cuenta: 0, ultimo: '' };
    s.j.aire = aireMax(s); armar(s); return s;
  }
  const nArma = (s, id) => s.arma && s.arma.id === id ? s.arma.nivel : 0, lv = (s, id) => (s.poder[id] || 0) + (s.carta === id ? PODERES.find(p => p.id === id).f : 0), aireMax = s => 3 + lv(s, 'aire');
  function armar(s) {
    const d = rondas(s)[s.ronda], cola = []; if (s.dia) s.rnd = azar(s.dia.semilla * 31 + s.ronda);
    for (const k in TIPOS) for (let i = 0; i < (d[k] || 0) + (s.vuelta && d[k] && !esJefe(k) ? Math.round(s.vuelta * 1.5) : 0); i++) cola.push(k);
    for (let i = cola.length - 1; i > 0; i--) { const j = Math.floor(s.rnd() * (i + 1)); [cola[i], cola[j]] = [cola[j], cola[i]]; }
    // En dificultad alta, algunos rudos ceden su lugar a rivales de cualquier ring.
    const mezcla = ['silla', 'toro', 'bomba', 'escudo', 'fantasma', 'lazo']; for (let i = 3; i < cola.length; i++) if (cola[i] === 'rudo' && s.rnd() < Math.min(.45, s.vuelta * .18)) cola[i] = mezcla[Math.floor(s.rnd() * mezcla.length)];
    // Los tres primeros en entrar son rudos: da tiempo de acomodarse.
    for (let i = 0; i < 3; i++) { const k = cola.indexOf('rudo', i); if (k > i) [cola[i], cola[k]] = [cola[k], cola[i]]; }
    Object.assign(s, { cola, total: cola.length, es: [], tiros: [], ondas: [], avisos: [], pend: [], fuego: [], cajas: [], sueltas: [], mias: [], geiser: [], tLava: 3, golpeado: false, tSale: .5, fase: 'pelea', tFin: 0 });
    Object.assign(s.j, { aire: aireMax(s), foco: 1, resto: 0, inv: 1 });
    s.ev.push({ t: 'ronda', n: s.ronda, nombre: d.nombre });
  }
  const opciones = s => { const v = siguiente(s), jefe = v.ronda === rondas({ ...s, ...v }).length - 1, rnd = s.dia ? azar(s.dia.semilla * 97 + v.ronda) : s.rnd; // contra un jefe solo, cartas que sirvan
    const l = PODERES.filter(p => (s.dia || p.id !== s.carta) && !(jefe && ['bomba', 'rayo', 'generoso'].includes(p.id)) && !(p.unica && s.poder[p.id])), o = []; while (o.length < 3 && l.length) { const p = l.splice(Math.floor(rnd() * l.length), 1)[0]; if (p.id !== s.carta) o.push(p); } return o; };
  function elegir(s, id) {
    s.carta = id || null;
    if (id === 'vida') s.j.hp = s.j.max + 1;
    if (id === 'bolsillo' && s.j.bolsa.length < cupo(s)) { const l = Object.keys(BONUS); s.j.bolsa.push(l[Math.floor(s.rnd() * l.length)]); }
    Object.assign(s, siguiente(s)); s.destino = null;
    armar(s);
  }

  function nacer(s, tipo, x, y) {
    const T = TIPOS[tipo], dur = esJefe(tipo) ? s.vuelta * 16 + (regla(s, 'duros') ? 5 : 0) : s.vuelta + (regla(s, 'duros') ? 1 : 0) + (tipo !== 'bomba' && s.rnd() < Math.min(.7, nv(s) * .12 - .08) ? 1 : 0);
    s.es.push({ tipo, x, y, r: T.r, hp: T.hp + dur, max: T.hp + dur, est: 'anda', te: 0, espera: .15 + s.rnd() * .5, mx: 0, my: 1, vx: 0, vy: 0, luz: 0, quema: 0, giro: s.rnd() < .5 ? 1 : -1 });
  }
  function avisar(s, tipo, g) {
    let x, y, n = 0; do { x = 34 + s.rnd() * (W - 68); y = 34 + s.rnd() * (H - 68); } while (n++ < 20 && Math.hypot(x - s.j.x, y - s.j.y) < 120);
    if (g) { const a = g.k * 2.4, d = g.k ? 24 + g.k * 9 : 0; x = lim(g.x + Math.cos(a) * d, 28, W - 28); y = lim(g.y + Math.sin(a) * d, 28, H - 28); }
    if (esJefe(tipo)) { x = W / 2; y = 110; }
    s.avisos.push({ tipo, x, y, t: esJefe(tipo) ? 1.4 : .75 + (g ? g.k * .05 : 0) });
  }

  function danar(s, e, d, o = {}) {
    if (e.hp <= 0 || intocable(e)) return;
    const abierto = esJefe(e.tipo) && e.est === 'cansado'; if (abierto) d *= 2; // un jefe cansado recibe el doble
    e.hp -= d; e.luz = .12;
    s.combo++; s.tCombo = 2.6; s.mejorCombo = Math.max(s.mejorCombo, s.combo);
    if (lv(s, 'publico') && s.combo % 15 === 0 && s.j.hp < s.j.max) { s.j.hp++; s.ev.push({ t: 'cura', x: s.j.x, y: s.j.y }); }
    const cae = e.hp <= 0, mult = 1 + Math.floor(s.combo / 5);
    s.puntos += (cae ? TIPOS[e.tipo].pts : 5) * mult;
    s.st.combo = Math.max(s.st.combo, s.combo); if (o.cuerpo && s.j.reb) s.st.rebotes++;
    s.ev.push({ t: cae ? 'cae' : 'golpe', x: e.x, y: e.y, tipo: e.tipo, combo: s.combo, d, abierto, dx: o.dx || 0, dy: o.dy || 0, r: e.r });
    if (o.cuerpo && nArma(s, 'cinturon') && ++s.j.carga >= [5, 4, 3, 3, 2][nArma(s, 'cinturon') - 1]) { s.j.carga = 0; s.pend.push({ t: .05, q: 'rayo', x: e.x, y: e.y, n: 1 + nArma(s, 'cinturon'), d: [1, 2, 2, 3, 4][nArma(s, 'cinturon') - 1] }); }
    if (o.cuerpo) { s.j.aire = Math.min(aireMax(s), s.j.aire + (cae || s.j.reb ? 1 : esJefe(e.tipo) ? .4 : .2)); s.pausa = Math.max(s.pausa, cae ? .045 : .03); }
    if (esJefe(e.tipo) && !cae && ++s.cuenta >= 12 && s.cajas.length < 2) { s.cuenta = 0; soltarCaja(s, 60 + s.rnd() * 240, 120 + s.rnd() * 320); }
    if (!cae) { if (!esJefe(e.tipo)) { e.x = lim(e.x + (o.dx || 0) * 14, e.r, W - e.r); e.y = lim(e.y + (o.dy || 0) * 14, e.r, H - e.r); if (e.est !== 'embiste') { e.est = 'mareado'; e.te = .45; } } return; }
    s.derrotas++; s.st.derrotas++; s.st['v_' + e.tipo] = (s.st['v_' + e.tipo] || 0) + 1; if (e.tipo === 'toro') s.st.toros++; if (e.tipo === 'jefe') s.st.coloso++; if (esJefe(e.tipo)) s.st.jefes++;
    soltar(s, e.x, e.y, esJefe(e.tipo) ? 30 : e.tipo === 'rudo' ? (s.rnd() < .55 ? 1 : 0) : 2);
    if (++s.cuenta >= (regla(s, 'lluvia') ? 6 : lv(s, 'generoso') ? 13 : 20) && !esJefe(e.tipo) && s.cajas.length < 2) { s.cuenta = 0; soltarCaja(s, e.x, e.y); }
    if (esJefe(e.tipo)) { s.pausa = .35; s.geiser = []; for (const f of s.es) if (f !== e) f.hp = 0; s.cola = []; s.avisos = []; s.tiros = []; s.ondas = []; return; }
    if (e.tipo === 'bomba') s.pend.push({ t: .1, q: 'boom', x: e.x, y: e.y, r: 66, d: 2 });
    else if (lv(s, 'bomba')) s.pend.push({ t: .1, q: 'boom', x: e.x, y: e.y, r: 42 + 16 * lv(s, 'bomba'), d: 1 });
    if (lv(s, 'rayo')) s.pend.push({ t: .07, q: 'rayo', x: e.x, y: e.y, n: lv(s, 'rayo') });
  }
  function levantar(s, hp) { const j = s.j; j.hp = hp; j.inv = 2.5; s.tiros = []; for (const e of s.es) if (!esJefe(e.tipo)) { e.est = 'mareado'; e.te = 1.6; } s.ev.push({ t: 'revive', x: j.x, y: j.y }); }
  // Seguir después de perder, una vez por partida y con una sola vida: con dos, casi nadie perdía.
  function revivir(s) { if (s.fase !== 'fin' || s.revivio || s.dia) return false; s.revivio = true; s.fase = 'pelea'; s.ondas = []; s.geiser = []; s.j.aire = aireMax(s); levantar(s, 1); return true; }
  function herir(s, x, y) {
    const j = s.j; if (j.inv > 0 || j.resto > 0 || j.gigante > 0 || s.fase !== 'pelea') return false;
    j.hp--; j.inv = 1.2; s.golpeado = true; s.combo = 0; const u = uni(j.x - x, j.y - y); j.vx = u.x * 260; j.vy = u.y * 260; s.pausa = .12; j.aire = Math.max(1, j.aire);
    s.ev.push({ t: 'herido', x: j.x, y: j.y, hp: j.hp });
    if (j.hp <= 0 && s.revive) { s.revive--; levantar(s, 2); }
    if (j.hp <= 0) { s.fase = 'fin'; s.ev.push({ t: 'fin' }); }
    return true;
  }

  // Esquiva perfecta: lanzarse cuando el golpe está por llegar. Da un salto extra y un momento con el doble de fuerza.
  const JUSTO = .2;
  function porPegar(s) {
    const j = s.j;
    return s.es.some(e => { const d = dist(e, j), b = esJefe(e.tipo), v = b ? 430 : e.tipo === 'toro' ? 400 : 250, t = Math.max(0, d - e.r - R) / v;
      if (e.est === 'embiste') return t < JUSTO && (j.x - e.x) * e.mx + (j.y - e.y) * e.my > 0;
      if (e.est === 'prepara') return !['silla', 'curandero'].includes(e.tipo) && (e.tipo === 'bomba' ? d < 62 + R && e.te < JUSTO : e.tipo === 'lazo' ? d < LAZO && e.te < JUSTO : e.te + t < JUSTO + .1 && d < (b || e.tipo === 'toro' ? 130 : 100));
      return e.est === 'aire' && e.te < JUSTO && d < e.r + 50; })
      || s.tiros.some(b => { const d = dist(b, j), v = Math.hypot(b.vx, b.vy); return (d - R - b.r) / v < JUSTO && (j.x - b.x) * b.vx + (j.y - b.y) * b.vy > d * v * .8; })
      || s.ondas.some(o => { const f = dist(o, j) - o.r; return !o.dio && f > 0 && f < 210 * JUSTO + R; })
      || s.geiser.some(p => p.t < JUSTO && dist(p, j) < p.r + R - 4);
  }
  function lanzar(s, x, y) {
    const j = s.j; if (s.fase !== 'pelea' || j.aire < 1) { s.ev.push({ t: 'sinaire' }); return false; }
    if (!(j.tPerf > 0) && j.inv <= 0 && porPegar(s)) { j.tPerf = 1; j.filo = 1.5; s.brillo = .26; j.aire = Math.min(aireMax(s), j.aire + 1); s.st.perfecto++; s.puntos += 50; s.ev.push({ t: 'perfecto', x: j.x, y: j.y }); }
    const u = uni(x, y); j.aire--; j.dx = u.x; j.dy = u.y; j.resto = 230 * (1 + .3 * lv(s, 'largo')); j.reb = 0; j.golpes = 0; j.dados.clear();
    if (lv(s, 'sombra')) s.sombra = { x: W - j.x, y: H - j.y, dx: -u.x, dy: -u.y, resto: j.resto, dados: new Set() };
    s.ev.push({ t: 'lanza', x: j.x, y: j.y, dx: u.x, dy: u.y }); return true;
  }
  // Ayuda para el dedo: si apuntas casi a un rival, corrige la mayor parte del desvío.
  function ayudar(s, d) {
    let mejor = .26, giro = 0;
    for (const e of s.es) {
      if (e.hp <= 0 || intocable(e) || dist(e, s.j) > 270) continue;
      const u = uni(e.x - s.j.x, e.y - s.j.y), a = Math.atan2(d.x * u.y - d.y * u.x, d.x * u.x + d.y * u.y);
      if (Math.abs(a) < mejor) { mejor = Math.abs(a); giro = a * .75; }
    }
    const c = Math.cos(giro), n = Math.sin(giro); return { x: d.x * c - d.y * n, y: d.x * n + d.y * c };
  }
  // Las monedas quedan en el piso un rato: hay que pasar por encima para llevárselas.
  const DURA = 7;
  const soltar = (s, x, y, n) => { for (let i = 0; i < n; i++) { const a = s.rnd() * 6.28, v = 60 + s.rnd() * 130; s.sueltas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }); } };
  function tomar(s, m) {
    if (dist(m, s.j) > radio(s) + 13 && !s.j.cl.some(c => dist(c, m) < R + 13)) return false;
    s.monedas += s.avaro; s.st.monedas++; s.ev.push({ t: 'moneda', x: m.x, y: m.y }); return true;
  }
  function atraer(s, dt) {
    s.sueltas = s.sueltas.filter(m => {
      m.t += dt; if (m.t < .3) { m.x = lim(m.x + m.vx * dt, 16, W - 16); m.y = lim(m.y + m.vy * dt, 16, H - 16); return true; }
      return !tomar(s, m) && m.t < DURA;
    });
  }
  const cupo = s => 2 + lv(s, 'bolsillo'), radio = s => s.j.gigante > 0 ? 27 : R;
  function soltarCaja(s, x, y) {
    const l = Object.keys(BONUS).filter(k => k !== s.ultimo), id = s.ultimo ? l[Math.floor(s.rnd() * l.length)] : 'doble'; s.ultimo = id;
    const c = { id, x: lim(x, 40, W - 40), y: lim(y, 40, H - 40), t: 11 }; s.cajas.push(c); s.ev.push({ t: 'caja', x: c.x, y: c.y });
  }
  function juntar(s) {
    for (const c of s.cajas) if (!c.ya && s.j.bolsa.length < cupo(s) && dist(c, s.j) < radio(s) + 20) { c.ya = true; s.j.bolsa.push(c.id); s.ev.push({ t: 'junta', x: c.x, y: c.y, id: c.id }); }
  }
  const cerca = s => s.es.filter(e => !intocable(e) && dist(e, s.j) < BONUS.bomba.radio + e.r).length;
  // ¿Es buen momento para ese bonus? Es lo que enciende el aviso «¡Toca!».
  function conviene(s, id) {
    const j = s.j, jefe = s.es.find(e => esJefe(e.tipo) && !intocable(e)), n = cerca(s), dj = jefe ? dist(jefe, j) : 1e9; if (s.fase !== 'pelea') return false;
    if (id === 'bomba') return n >= 3 || (!!jefe && dj < BONUS.bomba.radio + jefe.r);
    if (id === 'doble') return j.doble <= 0 && (s.es.length >= 5 || !!jefe);
    if (id === 'gigante') return j.gigante <= 0 && (n >= 3 || (j.hp === 1 && n >= 2) || dj < 170);
    return s.es.length >= 5 || s.es.filter(e => e.est === 'prepara').length >= 2 || (!!jefe && jefe.est !== 'cansado');
  }
  function usar(s, i) {
    const j = s.j, id = j.bolsa[i]; if (!id || s.fase !== 'pelea') return false;
    j.bolsa.splice(i, 1); s.st.bonus++; s.ev.push({ t: 'usa', id, x: j.x, y: j.y });
    if (id === 'doble') { j.doble = BONUS.doble.dura; j.cl = [{ x: j.x, y: j.y }, { x: j.x, y: j.y }]; }
    if (id === 'gigante') j.gigante = BONUS.gigante.dura;
    if (id === 'bomba') {
      const p = { x: j.x, y: j.y }; s.pausa = .09; j.inv = Math.max(j.inv, .5); s.ev.push({ t: 'bombazo', ...p, r: BONUS.bomba.radio });
      s.tiros = s.tiros.filter(b => dist(b, p) > BONUS.bomba.radio);
      const antes = s.derrotas;
      for (const e of [...s.es]) if (e.hp > 0 && dist(e, p) < BONUS.bomba.radio + e.r) danar(s, e, 3, uni(e.x - p.x, e.y - p.y));
      s.st.bomba = Math.max(s.st.bomba, s.derrotas - antes);
    }
    if (id === 'campana') { s.tiros = []; for (const e of s.es) if (!intocable(e)) { const b = esJefe(e.tipo); e.est = b ? 'cansado' : 'mareado'; e.te = b ? 2 : 3; } }
    return true;
  }
  const hierro = s => { const n = nArma(s, 'guantes'); return n > 1 ? n - 1 : n && !s.j.golpes ? 1 : 0; };
  const fuerza = s => (s.j.filo > 0 ? 2 : 1) * fuerza1(s), fuerza1 = s => hierro(s) + (s.j.gigante > 0 ? 1 : 0) + (1 + Math.min(s.j.reb, 2) * (1 + lv(s, 'cuerdas'))) * (lv(s, 'furia') && s.combo >= 10 ? 2 : 1);

  function volar(s, dt) {
    const j = s.j; let av = Math.min(VEL * dt, j.resto); j.resto -= av;
    while (av > 0 && !s.pausa) {
      const p = Math.min(5, av); av -= p; j.x += j.dx * p; j.y += j.dy * p;
      let r = false;
      if (j.x < R) { j.x = R; j.dx = Math.abs(j.dx); r = 1; } else if (j.x > W - R) { j.x = W - R; j.dx = -Math.abs(j.dx); r = 1; }
      if (j.y < R) { j.y = R; j.dy = Math.abs(j.dy); r = 1; } else if (j.y > H - R) { j.y = H - R; j.dy = -Math.abs(j.dy); r = 1; }
      if (r && j.reb < 6) { j.reb++; j.dados.clear(); if (j.reb < 4) j.resto += 85; s.ev.push({ t: 'cuerda', x: j.x, y: j.y, n: j.reb }); }
      for (const e of s.es) if (e.hp > 0 && !intocable(e) && !j.dados.has(e) && dist(j, e) < radio(s) + e.r + 5) {
        if (e.tipo === 'escudo' && !j.reb && j.gigante <= 0 && e.est !== 'mareado' && j.dx * e.mx + j.dy * e.my < -.35) {
          j.dx = -j.dx; j.dy = -j.dy; j.resto = 70; av = 0; j.dados.add(e); e.est = 'mareado'; e.te = .9; s.ev.push({ t: 'bloqueo', x: e.x, y: e.y }); break;
        }
        j.dados.add(e); const d = fuerza(s); j.golpes++; danar(s, e, d, { cuerpo: true, dx: j.dx, dy: j.dy });
      }
      s.tiros = s.tiros.filter(b => { if (dist(b, j) < radio(s) + b.r + 4) { s.ev.push({ t: 'rompe', x: b.x, y: b.y }); return false; } return true; });
      juntar(s); s.sueltas = s.sueltas.filter(m => m.t < .3 || !tomar(s, m));
    }
    if (s.pausa) j.resto += av;
    for (const c of j.cl) for (const e of s.es) if (e.hp > 0 && !j.dados.has(e) && dist(c, e) < R + e.r + 9) { j.dados.add(e); danar(s, e, fuerza(s), { dx: j.dx, dy: j.dy }); if (e.hp <= 0) j.aire = Math.min(aireMax(s), j.aire + .4); }
    if (lv(s, 'capa') && (!s.fuego.length || dist(s.fuego[s.fuego.length - 1], j) > 16)) s.fuego.push({ x: j.x, y: j.y, t: 1.3 });
    if (j.resto <= 0) {
      j.resto = 0; j.vx = j.dx * 130; j.vy = j.dy * 130; j.inv = Math.max(j.inv, .16); rematar(s);
      if (lv(s, 'plancha')) { s.ev.push({ t: 'plancha', x: j.x, y: j.y, r: 62 }); for (const e of s.es) if (e.hp > 0 && dist(e, j) < 62 + e.r) { danar(s, e, 1); if (e.hp > 0 && !esJefe(e.tipo) && !intocable(e)) { e.est = 'mareado'; e.te = 1; } } }
    }
  }

  // Lo que hacen la cadena y la silla cuando terminas un lanzamiento.
  function rematar(s) {
    const j = s.j, c = nArma(s, 'cadena'), n = nArma(s, 'silla');
    if (c) { const r = [54, 68, 84, 96, 110][c - 1]; s.ev.push({ t: 'cadena', x: j.x, y: j.y, r }); for (const e of [...s.es]) if (e.hp > 0 && dist(e, j) < r + e.r) danar(s, e, [1, 1, 2, 3, 4][c - 1], uni(e.x - j.x, e.y - j.y)); }
    if (n && ++j.lanz >= [3, 2, 1, 1, 1][n - 1]) {
      const o = s.es.filter(e => e.hp > 0 && !intocable(e)).sort((a, b) => dist(a, j) - dist(b, j)).slice(0, n > 4 ? 2 : 1); if (!o.length) return;
      j.lanz = 0; for (const q of o) { const u = uni(q.x - j.x, q.y - j.y); s.mias.push({ x: j.x, y: j.y, vx: u.x * 460, vy: u.y * 460, a: 0, d: [1, 1, 2, 3, 3][n - 1], dados: new Set() }); } s.ev.push({ t: 'tira', x: j.x, y: j.y });
    }
  }
  function boom(s, p) {
    s.ev.push({ t: 'boom', x: p.x, y: p.y, r: p.r });
    for (const e of s.es) if (e.hp > 0 && dist(e, p) < p.r + e.r) danar(s, e, p.d, uni(e.x - p.x, e.y - p.y));
    if (p.mal && dist(s.j, p) < p.r + R) herir(s, p.x, p.y);
  }

  const CURA = 105, LAZO = 250;
  function reaparecer(s, e, d) {
    const j = s.j; let a = s.rnd() * 6.28, n = 0; do { a += 1; e.x = lim(j.x + Math.cos(a) * d, e.r, W - e.r); e.y = lim(j.y + Math.sin(a) * d, e.r, H - e.r); } while (dist(e, j) < d * .85 && n++ < 7);
    const u = uni(j.x - e.x, j.y - e.y); e.mx = u.x; e.my = u.y; s.ev.push({ t: 'aparece', x: e.x, y: e.y });
  }
  const brotar = (s, x, y, t, r = 40) => s.geiser.push({ x: lim(x, 20, W - 20), y: lim(y, 20, H - 20), t, d: t, r });
  function lava(s, dt) {
    if ((RINGS[s.anillo].lava || regla(s, 'lava')) && !esJefe(s.es[0]?.tipo || 'rudo') && (s.es.length || s.cola.length) && (s.tLava -= dt) <= 0) { s.tLava = 2.6 - s.ronda * .25; brotar(s, s.j.x + (s.rnd() - .5) * 90, s.j.y + (s.rnd() - .5) * 90, 1.15); }
    s.geiser = s.geiser.filter(p => { if ((p.t -= dt) > 0) return true; s.ev.push({ t: 'geiser', x: p.x, y: p.y, r: p.r }); if (dist(p, s.j) < p.r + R - 4) herir(s, p.x, p.y); for (const e of s.es) if (e.hp > 0 && !esJefe(e.tipo) && dist(e, p) < p.r + e.r - 4) danar(s, e, 1, uni(e.x - p.x, e.y - p.y)); return false; });
  }

  function pensar(s, e, dt) {
    const j = s.j, u = uni(j.x - e.x, j.y - e.y), d = dist(e, j), T = TIPOS[e.tipo], prisa = 1 + (regla(s, 'veloz') ? .3 : 0) + s.vuelta * .1 + Math.max(0, s.vuelta - 1) * .12 + nv(s) * .07;
    e.luz = Math.max(0, e.luz - dt); e.quema = Math.max(0, e.quema - dt); e.te -= dt; e.espera -= dt * prisa;
    const mover = (x, y, v) => { e.x = lim(e.x + x * v * dt, e.r, W - e.r); e.y = lim(e.y + y * v * dt, e.r, H - e.r); };
    const fijar = (est, te) => { e.est = est; e.te = te; }, avisa = () => s.ev.push({ t: 'avisa', x: e.x, y: e.y, tipo: e.tipo });
    if (e.est === 'mareado') { if (e.te <= 0) { fijar('anda', 0); e.espera = Math.max(e.espera, .3); } return; }
    if (esJefe(e.tipo)) return pensarJefe(s, e, dt, { u, d, mover, fijar, avisa });
    if (e.est === 'humo') { if (e.te <= 0) { reaparecer(s, e, 66); fijar('prepara', .62 / prisa); avisa(); } return; }
    if (e.est === 'anda') {
      if (e.tipo === 'escudo') { const a = Math.atan2(e.my, e.mx); let g = Math.atan2(u.y, u.x) - a; g = Math.atan2(Math.sin(g), Math.cos(g)); const n = a + lim(g, -1.7 * dt, 1.7 * dt); e.mx = Math.cos(n); e.my = Math.sin(n); } else { e.mx = u.x; e.my = u.y; }
      if (e.tipo === 'silla') { const k = d < 130 ? -1 : d > 210 ? 1 : 0; mover(u.x * k - u.y * .7 * e.giro, u.y * k + u.x * .7 * e.giro, T.vel); if (e.espera <= 0) { fijar('prepara', .6 / prisa); avisa(); } }
      else if (e.tipo === 'lazo') { const k = d < 115 ? -1 : d > 180 ? 1 : 0; mover(u.x * k - u.y * .6 * e.giro, u.y * k + u.x * .6 * e.giro, T.vel); if (e.espera <= 0 && d < 230) { fijar('prepara', .8 / prisa); avisa(); } }
      else if (e.tipo === 'curandero') { const solo = !s.cola.length && !s.es.some(o => o.tipo !== 'curandero'), k = solo ? 1 : d < 170 ? -1 : 0; mover(u.x * k - u.y * .5 * e.giro, u.y * k + u.x * .5 * e.giro, T.vel); if (e.espera <= 0 && s.es.some(o => o !== e && !esJefe(o.tipo) && dist(o, e) < CURA)) fijar('prepara', .9); }
      else if (e.tipo === 'fantasma' && e.espera <= 0 && d < 280) { fijar('humo', .55); s.ev.push({ t: 'esfuma', x: e.x, y: e.y }); }
      else if (e.tipo === 'toro') { mover(u.x, u.y, T.vel); if (e.espera <= 0) { fijar('prepara', .7 / prisa); avisa(); } }
      else { mover(u.x, u.y, T.vel * prisa); if (e.tipo !== 'fantasma' && d < (e.tipo === 'bomba' ? 48 : 74) && e.espera <= 0) { fijar('prepara', e.tipo === 'bomba' ? .7 : .46 / prisa); avisa(); } }
    } else if (e.est === 'prepara') {
      if (e.tipo === 'silla' || (e.tipo === 'lazo' && e.te > .3)) { e.mx = u.x; e.my = u.y; }
      if (e.te > 0) return;
      if (e.tipo === 'bomba') { e.hp = 0; boom(s, { x: e.x, y: e.y, r: 62, d: 2, mal: true }); return; }
      if (e.tipo === 'silla') { s.tiros.push({ x: e.x + e.mx * 18, y: e.y + e.my * 18, vx: e.mx * 175 * prisa, vy: e.my * 175 * prisa, r: 8, a: 0 }); s.ev.push({ t: 'tira', x: e.x, y: e.y }); e.espera = 1.5 + s.rnd() * .8; return fijar('anda', 0); }
      if (e.tipo === 'curandero') { for (const o of s.es) if (o !== e && !esJefe(o.tipo) && o.hp > 0 && o.hp < 3 + s.vuelta && dist(o, e) < CURA) { o.hp++; o.max = Math.max(o.max, o.hp); } s.ev.push({ t: 'sana', x: e.x, y: e.y, r: CURA }); e.espera = 3; return fijar('anda', 0); }
      if (e.tipo === 'lazo') {
        const q = lim((j.x - e.x) * e.mx + (j.y - e.y) * e.my, 0, LAZO), x = e.x + e.mx * q, y = e.y + e.my * q; s.ev.push({ t: 'lazo', x: e.x, y: e.y, x2: e.x + e.mx * LAZO, y2: e.y + e.my * LAZO });
        if (Math.hypot(j.x - x, j.y - y) < R + 9 && herir(s, e.x, e.y)) { j.vx = -u.x * 420; j.vy = -u.y * 420; }
        e.espera = 1.6 + s.rnd() * .8; return fijar('anda', 0);
      }
      fijar('embiste', e.tipo === 'toro' ? 1.6 : .3);
    } else if (e.est === 'embiste') {
      const v = e.tipo === 'toro' ? 400 : 250, x = e.x, y = e.y; mover(e.mx, e.my, v);
      if (d < R + e.r) herir(s, e.x, e.y);
      const pared = Math.hypot(e.x - x, e.y - y) < v * dt * .7;
      if (e.tipo === 'toro' && pared) { s.ev.push({ t: 'pared', x: e.x, y: e.y }); fijar('mareado', 1.1); e.espera = 1; }
      else if (e.te <= 0) { fijar('anda', 0); e.espera = e.tipo === 'fantasma' ? 1.7 : .6; }
    }
  }
  function pensarJefe(s, e, dt, { u, d, mover, fijar, avisa }) {
    const j = s.j, T = TIPOS[e.tipo], rabia = e.hp < e.max * Math.min(.9, .5 + s.vuelta * .2), k = rabia ? .78 : 1;
    if (e.est === 'anda') {
      e.mx = u.x; e.my = u.y; mover(u.x, u.y, T.vel); if (e.espera > 0) return;
      e.n = ((e.n ?? -1) + 1) % T.ataques.length; e.at = T.ataques[e.n]; e.veces = ['embiste', 'esfuma', 'rafaga'].includes(e.at) ? (rabia ? 3 : 2) : 1;
      if (e.at === 'salto') fijar('agacha', .7 * k); else if (e.at === 'embiste') fijar('prepara', .75 * k); else if (e.at === 'esfuma') { fijar('humo', .55); s.ev.push({ t: 'esfuma', x: e.x, y: e.y }); } else fijar('junta', .7 * k);
      avisa();
    } else if (e.est === 'agacha') { if (e.te <= 0) { fijar('aire', .85 * k); s.ev.push({ t: 'brinca', x: e.x, y: e.y }); } }
    else if (e.est === 'aire') {
      if (e.te > .28) mover(u.x, u.y, Math.min(330, d * 6));
      if (e.te <= 0) { fijar('cansado', 1.3 * k); e.espera = .9; s.ondas.push({ x: e.x, y: e.y, r: 30, max: 330, dio: false }); s.ev.push({ t: 'cae_jefe', x: e.x, y: e.y }); if (d < e.r + R + 6) herir(s, e.x, e.y); if (rabia && s.es.length < 4) { avisar(s, 'rudo'); avisar(s, 'rudo'); } }
    } else if (e.est === 'humo') { if (e.te <= 0) { reaparecer(s, e, 112); fijar('prepara', .6 * k); avisa(); } }
    else if (e.est === 'prepara') { if (e.te > .25) { e.mx = u.x; e.my = u.y; } if (e.te <= 0) { fijar('embiste', e.at === 'esfuma' ? .42 : .75); e.tr = 0; } }
    else if (e.est === 'embiste') {
      mover(e.mx, e.my, 430); if (d < e.r + R) herir(s, e.x, e.y);
      if (e.tipo === 'volcan' && (e.tr -= dt) <= 0) { e.tr = .13; brotar(s, e.x, e.y, .75, 34); }
      const borde = e.x <= e.r || e.y <= e.r || e.x >= W - e.r || e.y >= H - e.r;
      if (e.te <= 0 || borde) {
        if (borde) s.ev.push({ t: 'pared', x: e.x, y: e.y });
        if (--e.veces > 0) { if (e.at === 'esfuma') { fijar('humo', .4 * k); s.ev.push({ t: 'esfuma', x: e.x, y: e.y }); } else { fijar('prepara', .6 * k); avisa(); } } else { fijar('cansado', 1.3 * k); e.espera = .7; }
      }
    } else if (e.est === 'junta') {
      if (e.te > 0) return;
      const abanico = (n, v, q) => { const a0 = s.rnd() * 6.28; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; s.tiros.push({ x: e.x + Math.cos(a) * 36, y: e.y + Math.sin(a) * 36, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, a, q }); } s.ev.push({ t: 'tira', x: e.x, y: e.y }); };
      if (e.at === 'rafaga') { abanico(rabia ? 11 : 9, 150, 'craneo'); if (--e.veces > 0) return fijar('junta', .5 * k); }
      else if (e.at === 'invoca') { for (let i = 0; i < (rabia ? 3 : 2) && s.es.length + s.avisos.length < 5; i++) avisar(s, 'fantasma'); }
      else if (e.at === 'geiser') { brotar(s, j.x, j.y, .95, 46); for (let i = 0; i < (rabia ? 8 : 6); i++) { const a = i * 1.05 + s.rnd(), q = 80 + s.rnd() * 110; brotar(s, j.x + Math.cos(a) * q, j.y + Math.sin(a) * q, 1.05 + i * .09, 46); } }
      else abanico(rabia ? 14 : 10, 135);
      fijar('cansado', (e.at === 'sillas' ? 1 : 1.4) * k); e.espera = .6;
    } else if (e.est === 'cansado' && e.te <= 0) fijar('anda', 0);
  }

  // dt en segundos reales. ent = { apunta, lanza: {x, y} | null }
  function paso(s, dtReal, ent = {}) {
    if (s.fase !== 'pelea') return;
    const j = s.j;
    if (ent.usa >= 0) usar(s, ent.usa);
    if (ent.lanza) lanzar(s, ent.lanza.x, ent.lanza.y);
    if (s.pausa > 0) { s.pausa = Math.max(0, s.pausa - dtReal); return; }
    s.lento = !!ent.apunta && j.foco > 0 && j.resto <= 0;
    j.foco = lim(j.foco + (s.lento ? -dtReal / (1.1 * (1 + lv(s, 'foco'))) : dtReal / 1.6), 0, 1);
    s.brillo = Math.max(0, s.brillo - dtReal); j.tPerf = Math.max(0, j.tPerf - dtReal);
    const dt = dtReal * (s.lento ? .14 : s.brillo > 0 ? .35 : 1); j.filo = Math.max(0, j.filo - dt);
    s.t += dt; j.inv = Math.max(0, j.inv - dt);
    if (s.tCombo > 0 && (s.tCombo -= dt) <= 0) s.combo = 0;
    if (j.resto > 0) volar(s, dt);
    else { j.x = lim(j.x + j.vx * dt, R, W - R); j.y = lim(j.y + j.vy * dt, R, H - R); const f = Math.exp(-6 * dt); j.vx *= f; j.vy *= f; j.aire = Math.min(aireMax(s), j.aire + dt * .8); }
    j.gigante = Math.max(0, j.gigante - dt); j.doble = Math.max(0, j.doble - dt); if (!j.doble) j.cl = [];
    j.cl.forEach((c, i) => { const q = i ? 1 : -1, v = j.resto > 0, px = v ? -j.dy : 1, py = v ? j.dx : 0, m = 1 - Math.exp(-22 * dt); c.x = lim(c.x + (j.x + px * q * 37 - c.x) * m + (v ? j.dx * VEL * dt * (1 - m) : 0), R, W - R); c.y = lim(c.y + (j.y + py * q * 37 - c.y) * m + (v ? j.dy * VEL * dt * (1 - m) : 0), R, H - R); });
    atraer(s, dt); juntar(s); s.cajas = s.cajas.filter(c => !c.ya && (c.t -= dt) > 0);
    const c = s.sombra;
    if (c) { const p = VEL * dt; c.x += c.dx * p; c.y += c.dy * p; if (c.x < R || c.x > W - R) c.dx = -c.dx; if (c.y < R || c.y > H - R) c.dy = -c.dy; c.x = lim(c.x, R, W - R); c.y = lim(c.y, R, H - R); c.resto -= p; for (const e of s.es) if (!c.dados.has(e) && dist(c, e) < 34 + e.r) { c.dados.add(e); danar(s, e, 1, c); } if (c.resto <= 0) s.sombra = null; }
    // entradas de rivales
    // Caen en grupo alrededor de un punto, con un respiro entre tandas.
    if ((s.tSale -= dt) <= 0 && s.cola.length) {
      const hay = s.es.length + s.avisos.length, tope = rondas(s)[s.ronda].juntos + s.vuelta, n = Math.min(s.cola.length, tope - hay, 3 + Math.min(4, Math.floor(nv(s) * .7)));
      if (n > 0 && (hay < 3 || n >= 3)) { let x, y, v = 0; do { x = 60 + s.rnd() * (W - 120); y = 60 + s.rnd() * (H - 120); } while (v++ < 20 && Math.hypot(x - j.x, y - j.y) < 130); for (let k = 0; k < n; k++) avisar(s, s.cola.shift(), { x, y, k }); s.tSale = Math.max(.55, 1.5 - nv(s) * .12); }
    }
    for (const a of s.avisos) if ((a.t -= dt) <= 0) { nacer(s, a.tipo, a.x, a.y); s.ev.push({ t: 'llega', x: a.x, y: a.y, tipo: a.tipo }); }
    s.avisos = s.avisos.filter(a => a.t > 0);
    for (const e of [...s.es]) if (e.hp > 0) pensar(s, e, dt);
    // que no se encimen
    for (const a of s.es) for (const b of s.es) if (a !== b && !esJefe(a.tipo) && a.est !== 'embiste') { const m = a.r + b.r - dist(a, b); if (m > 0) { const u = uni(a.x - b.x || .1, a.y - b.y); a.x = lim(a.x + u.x * m * .3, a.r, W - a.r); a.y = lim(a.y + u.y * m * .3, a.r, H - a.r); } }
    s.tiros = s.tiros.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 9; if (dist(b, j) < R + b.r - 3 && herir(s, b.x, b.y)) return false; return b.x > -9 && b.y > -9 && b.x < W + 9 && b.y < H + 9; });
    s.mias = s.mias.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 16; for (const e of [...s.es]) if (e.hp > 0 && !intocable(e) && !b.dados.has(e) && dist(b, e) < 13 + e.r) { b.dados.add(e); danar(s, e, b.d, uni(b.vx, b.vy)); } return b.x > -9 && b.y > -9 && b.x < W + 9 && b.y < H + 9; });
    s.ondas = s.ondas.filter(o => { o.r += 210 * dt; if (!o.dio && Math.abs(dist(o, j) - o.r) < R) o.dio = herir(s, o.x, o.y); return o.r < o.max; });
    s.fuego = s.fuego.filter(f => { for (const e of s.es) if (e.hp > 0 && !e.quema && dist(f, e) < e.r + 9) { e.quema = .7; danar(s, e, 1); } return (f.t -= dt) > 0; });
    lava(s, dt);
    const listos = s.pend.filter(p => (p.t -= dt) <= 0); s.pend = s.pend.filter(p => p.t > 0);
    for (const p of listos) if (p.q === 'boom') boom(s, p); else {
      for (const e of s.es.filter(e => e.hp > 0 && dist(e, p) < 170).sort((a, b) => dist(a, p) - dist(b, p)).slice(0, p.n)) { s.ev.push({ t: 'rayo', x: p.x, y: p.y, x2: e.x, y2: e.y }); danar(s, e, p.d || 1); }
    }
    s.es = s.es.filter(e => e.hp > 0);
    if (s.fase === 'pelea' && !s.es.length && !s.cola.length && !s.avisos.length && !s.pend.length) {
      // Ring vacío: unos segundos y aire de sobra para barrer lo que quedó en el piso.
      if (!s.tFin && s.sueltas.length) s.ev.push({ t: 'barrer' });
      s.tFin += dtReal; j.aire = Math.max(j.aire, 2); if (s.tFin > .7 && (!s.sueltas.length || s.tFin > (s.ronda === rondas(s).length - 1 ? 5 : 3.5))) { s.fase = s.ronda === rondas(s).length - 1 ? 'campeon' : 'elegir'; s.puntos += s.j.hp * 50;
      const limpia = !s.golpeado, jefe = s.fase === 'campeon'; s.st.ronda++; if (limpia) s.st.limpias++;
      s.sueltas = [];
      s.premioRonda = { ronda: Math.round((8 + nv(s) * 2 + (jefe ? 50 + s.anillo * 20 : 0)) * (1 + s.vuelta * .4)), limpia: limpia ? Math.round(8 * (1 + s.vuelta * .4)) : 0 }; s.monedas += s.premioRonda.ronda + s.premioRonda.limpia; s.ev.push({ t: 'gana' }); } }
  }
  return { W, H, R, DURA, ARMAS, BONUS, usar, cerca, conviene, cupo, PODERES, TIPOS, RINGS, rondas, siguiente, esJefe, intocable, CURA, LAZO, crear, paso, revivir, ayudar, elegir, opciones, aireMax, lv, uni };
});
