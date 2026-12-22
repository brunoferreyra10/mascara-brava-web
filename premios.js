// Lo que queda entre partidas: máscaras, desafíos y monedas guardadas. Sin pantalla.
(function (raiz, crearModulo) { if (typeof module === 'object') module.exports = crearModulo(); else raiz.Premios = crearModulo(); })(this, () => {
  const MASCARAS = [
    { id: 'heroe', nombre: 'Brava', precio: 0, texto: 'Empieza con una Bomba.', op: { bolsa: ['bomba'] } },
    { id: 'relampago', nombre: 'Relámpago', precio: 150, texto: 'Un salto más de reserva.', op: { bolsa: ['bomba'], poder: { aire: 1 } } },
    { id: 'cobra', nombre: 'Cobra', precio: 500, texto: 'Los rebotes en las cuerdas pegan más.', op: { bolsa: ['bomba'], poder: { cuerdas: 1 } } },
    { id: 'tigre', nombre: 'Tigre', precio: 800, texto: 'Sus lanzamientos llegan más lejos.', op: { bolsa: ['bomba'], poder: { largo: 1 } } },
    { id: 'quetzal', nombre: 'Quetzal', precio: 1800, texto: 'Guarda tres bonus y empieza con dos.', op: { bolsa: ['bomba', 'doble'], poder: { bolsillo: 1 } } },
    { id: 'diablo', nombre: 'Diablo', precio: 3200, texto: 'Su capa deja fuego desde el inicio.', op: { bolsa: ['bomba'], poder: { capa: 1 } } },
    { id: 'calavera', nombre: 'Calavera', precio: 5200, texto: 'Vuelve a la vida una vez por partida.', op: { bolsa: ['bomba'], revive: 1 } },
    { id: 'dorada', nombre: 'Dorada', precio: 8000, texto: 'Bonus más seguidos y el doble de monedas del piso.', op: { bolsa: ['gigante'], poder: { generoso: 1 }, avaro: 2 } },
    { id: 'eterna', nombre: 'Eterna', album: true, precio: 0, texto: 'Empieza con Bomba y Dobles, y un salto más.', op: { bolsa: ['bomba', 'doble'], poder: { aire: 1 } } }, // no se vende: la da la página de Oro
  ];
  // jefe: ring cuyo jefe la entrega. Los guantes se compran. precios: lo que cuesta llegar a cada nivel.
  const ARMAS = [
    { id: 'guantes', nombre: 'Guantes de hierro', precios: [200, 600, 1800, 4500, 10000], textos: ['El primer golpe de cada lanzamiento pega más.', 'Todos tus golpes pegan más.', 'Todos tus golpes pegan mucho más.', 'Golpes de campeón: cuatro veces más fuertes.', 'Golpes de leyenda: cinco veces más fuertes.'] },
    { id: 'silla', nombre: 'Silla de acero', jefe: 0, precios: [0, 600, 1800, 4500, 10000], textos: ['Cada 3 lanzamientos tiras una silla al más cercano.', 'Tiras una silla cada 2 lanzamientos.', 'Tiras una silla en cada lanzamiento y pega doble.', 'Tu silla pega triple.', 'Tiras dos sillas que pegan triple.'] },
    { id: 'cadena', nombre: 'Cadena', jefe: 1, precios: [0, 600, 1800, 4500, 10000], textos: ['Al frenar, golpea a los que tienes cerca.', 'La cadena llega más lejos.', 'Llega todavía más lejos y pega doble.', 'Más alcance y pega triple.', 'Barre medio ring y pega cuádruple.'] },
    { id: 'cinturon', nombre: 'Cinturón eléctrico', jefe: 2, precios: [0, 600, 1800, 4500, 10000], textos: ['Cada 5 golpes salen dos rayos.', 'Cada 4 golpes salen tres rayos dobles.', 'Cada 3 golpes salen cuatro rayos dobles.', 'Cinco rayos triples.', 'Cada 2 golpes salen seis rayos cuádruples.'] },
  ];
  // Nivel de arma que conviene: por ring y por dificultad.
  const RECOMENDADO = [[0, 2, 4], [1, 3, 4], [2, 3, 5]], NIVELES = 5, PREMIO_ESTRELLA = [100, 300, 700];
  // Dificultad más alta disponible en un ring: una más que las estrellas ganadas.
  const difMax = (d, ring) => Math.min(2, d.estrellas[ring]);
  // Tras vencer a un jefe: el ring siguiente si esa dificultad ya está abierta; si no, el reto pendiente más accesible. null: no queda ninguno.
  function destino(d, ring, vuelta) {
    if (ring < 2 && ring < d.abierto && d.estrellas[ring + 1] >= vuelta) return { anillo: ring + 1, vuelta };
    let m = -1; for (let i = 0; i <= d.abierto; i++) if (d.estrellas[i] < 3 && (m < 0 || d.estrellas[i] < d.estrellas[m])) m = i;
    return m < 0 ? null : { anillo: m, vuelta: d.estrellas[m] };
  }
  // La estrella se gana venciendo al jefe en esa dificultad. Devuelve las monedas, solo la primera vez.
  function ganarEstrella(d, ring, vuelta) { const n = Math.min(3, vuelta + 1), a = d.estrellas[ring]; if (n <= a) return 0; let m = 0; for (let i = a; i < n; i++) m += PREMIO_ESTRELLA[i]; d.estrellas[ring] = n; d.monedas += m; return m; }
  // Reto diario. La fecha decide todo: mismo ring, rivales, cartas, regla y arma para todos, sin ventajas de máscara.
  const REGLAS = [
    { id: 'veloz', nombre: 'Sin respiro', texto: 'Los rivales se mueven y atacan más rápido.', arma: 3 },
    { id: 'lluvia', nombre: 'Lluvia de bonus', texto: 'El público tira bonus a cada rato.', arma: 1 },
    { id: 'duros', nombre: 'Huesos duros', texto: 'Cada rival aguanta un golpe más.', arma: 4 },
    { id: 'pareja', nombre: 'Lucha en pareja', texto: 'Tu compañero pelea contigo toda la noche.', arma: 1, poder: { sombra: 1 } },
    { id: 'lava', nombre: 'Piso caliente', texto: 'El piso estalla en cualquier ring.', arma: 2 },
    { id: 'cristal', nombre: 'Vida de cristal', texto: 'Solo dos vidas, con un arma de nivel 5.', arma: 5, vidas: 2 },
    { id: 'fuego', nombre: 'Capa en llamas', texto: 'Dejas fuego por donde pasas.', arma: 1, poder: { capa: 1 } },
  ];
  const numeroDia = (f = new Date()) => Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 864e5);
  function retoDe(n) {
    const suerte = k => { let x = Math.imul(k ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ x >>> 16) >>> 0) / 4294967296; }, az = k => suerte(n * 16 + k);
    // Las siete reglas salen una vez por semana, en distinto orden.
    const sem = Math.floor(n / 7), semana = w => REGLAS.map((r, i) => [suerte(w * 512 + i + 7), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]), orden = semana(sem);
    if (orden[0] === semana(sem - 1)[6]) orden.splice(1, 0, orden.shift()); // que no se repita dos días seguidos
    const r = orden[n % 7];
    const jefe = ['jefe', 'catrin', 'volcan'][n % 3], anillo = (n + Math.floor(n / 3)) % 3, arma0 = ARMAS[(n + Math.floor(n / 4)) % 4].id, arma = r.vidas && jefe === 'volcan' && arma0 === 'cinturon' ? 'guantes' : arma0;
    // El Volcán y el cinturón piden un nivel más para que el día sea parejo.
    const nivel = Math.min(NIVELES, r.arma + (jefe === 'volcan') + (arma === 'cinturon'));
    const l = ['silla', 'toro', 'bomba', 'escudo', 'fantasma', 'lazo', 'curandero'], saca = k => l.splice(Math.floor(az(k) * l.length), 1)[0], a = saca(1), b = saca(2), c = saca(3);
    return { n, regla: r, jefe, anillo, rivales: [a, b, c], op: { bolsa: ['bomba'], anillo, vidas: r.vidas, poder: r.poder, arma: { id: arma, nivel }, dia: { semilla: n, regla: r.id, rondas: [
      { nombre: 'Calentamiento', juntos: 9, rudo: 12, [a]: a === 'curandero' ? 3 : 6 },
      { nombre: r.nombre, juntos: 12, rudo: 14, [a]: 4, [b]: b === 'curandero' ? 3 : 5, [c]: 4 },
      { nombre: { jefe: 'El Coloso', catrin: 'El Catrín', volcan: 'El Volcán' }[jefe], juntos: 1, [jefe]: 1, nuevo: jefe },
    ] } } };
  }
  const PREMIO_RETO = racha => 100 + 50 * Math.min(7, racha);
  // Racha vigente: sigue viva si ganaste ayer u hoy.
  const racha = (d, n) => d.reto.ultimo >= n - 1 ? d.reto.racha : 0;
  const mejorHoy = (d, n) => d.reto.dia === n ? d.reto.puntos : 0, retoGanado = (d, n) => d.reto.ultimo >= n;
  // Anota un intento. Paga una sola vez por día; atrasar el reloj del celular no vuelve a pagar.
  function anotarReto(d, n, gano, puntos) {
    const r = d.reto, antes = mejorHoy(d, n), nuevo = puntos > antes; if (nuevo) Object.assign(r, { dia: n, puntos });
    if (!gano || retoGanado(d, n)) return { nuevo, premio: 0 };
    r.racha = racha(d, n) + 1; r.ultimo = n; r.total++; const premio = PREMIO_RETO(r.racha); d.monedas += premio; return { nuevo, premio };
  }
  const nivelArma = (d, id = d.arma) => (d.armas && d.armas[id]) || 0, armaLista = d => nivelArma(d) ? { id: d.arma, nivel: nivelArma(d) } : null;
  // Entrega las armas de los jefes ya vencidos. Devuelve las nuevas.
  function ganarArmas(d, vencidos) { const l = ARMAS.filter(a => a.jefe < vencidos && !nivelArma(d, a.id)); for (const a of l) { d.armas[a.id] = 1; if (!d.arma) d.arma = a.id; } return l; }
  function mejorar(d, id) { const a = ARMAS.find(x => x.id === id), n = nivelArma(d, id); if (!a || n >= NIVELES || (!n && a.jefe !== undefined) || d.monedas < a.precios[n]) return false; d.monedas -= a.precios[n]; d.armas[id] = n + 1; if (!d.arma || !n) d.arma = id; return true; }
  // suma: se acumula entre partidas. max: hay que lograrlo en una sola. Cada nivel es [cantidad, premio].
  const DESAFIOS = [
    { id: 'derrotas', modo: 'suma', texto: n => `Derrota a ${n} rivales`, niveles: [[60, 40], [250, 80], [600, 150], [1500, 300]] },
    { id: 'bomba', modo: 'max', texto: n => `Derrota a ${n} rivales con una Bomba`, niveles: [[4, 40], [7, 80], [10, 150], [13, 300]] },
    { id: 'ronda', modo: 'max', texto: n => `Supera ${n} rondas en una partida`, niveles: [[3, 40], [5, 80], [8, 150], [15, 300]] },
    { id: 'combo', modo: 'max', texto: n => `Llega a ${n} golpes seguidos`, niveles: [[25, 40], [60, 80], [120, 150], [250, 300]] },
    { id: 'limpias', modo: 'suma', texto: n => `Supera ${n} rondas sin que te peguen`, niveles: [[2, 40], [8, 80], [20, 150], [50, 300]] },
    { id: 'rebotes', modo: 'suma', texto: n => `Golpea ${n} veces después de rebotar`, niveles: [[25, 40], [120, 80], [350, 150], [900, 300]] },
    { id: 'bonus', modo: 'suma', texto: n => `Usa ${n} bonus`, niveles: [[5, 40], [25, 80], [70, 150], [180, 300]] },
    { id: 'monedas', modo: 'suma', texto: n => `Junta ${n} monedas del piso`, niveles: [[40, 40], [200, 80], [600, 150], [1500, 300]] },
    { id: 'toros', modo: 'suma', texto: n => `Derrota a ${n} toros`, niveles: [[6, 40], [30, 80], [80, 150], [200, 300]] },
    { id: 'coloso', modo: 'suma', texto: n => n === 1 ? 'Derrota a El Coloso' : `Derrota a El Coloso ${n} veces`, niveles: [[1, 120], [3, 200], [8, 350], [20, 600]] },
    { id: 'perfecto', modo: 'suma', texto: n => `Esquiva ${n} golpes justo a tiempo`, niveles: [[5, 40], [40, 80], [150, 150], [400, 300]] },
  ];
  // Frenos diarios: las primeras LLENAS peleas del día pagan completo y las demás un tercio; un video de duplicar suma TOPE como mucho.
  const PRIMERA = 40, LLENAS = 5, TOPE = 300, RESTO = 1 / 3;
  const hoy = (d, dia) => d.hoy && d.hoy.dia === dia ? d.hoy.n : 0, llenas = (d, dia) => Math.max(0, LLENAS - hoy(d, dia)), contar = (d, dia) => { d.hoy = { dia, n: hoy(d, dia) + 1 }; };
  // Lo que valen las monedas de una pelea. s.paga: 1 completo, RESTO reducido.
  const pago = s => Math.round(s.monedas * (s.paga || 1));
  const nuevo = () => ({ monedas: 0, mascaras: ['heroe'], usa: 'heroe', des: {}, dia: '', armas: {}, arma: '', vencidos: 0, estrellas: [0, 0, 0], dif: 0, reto: { dia: 0, puntos: 0, racha: 0, ultimo: 0, total: 0 } });
  const est = (d, id) => d.des[id] || { nivel: 0, av: 0 };
  // Siempre hay tres a la vista: los de menor nivel, en orden de lista.
  const activos = d => DESAFIOS.map((x, i) => ({ x, i, e: est(d, x.id) })).filter(o => o.e.nivel < o.x.niveles.length).sort((a, b) => a.e.nivel - b.e.nivel || a.i - b.i).slice(0, 3)
    .map(({ x, e }) => ({ id: x.id, modo: x.modo, meta: x.niveles[e.nivel][0], premio: x.niveles[e.nivel][1], av: Math.min(e.av, x.niveles[e.nivel][0]), texto: x.texto(x.niveles[e.nivel][0]) }));
  // Pasa a lo guardado lo ganado desde la última vez. Se puede llamar cuantas veces haga falta.
  function cobrar(d, s) {
    const g = s.cobro || (s.cobro = { monedas: 0, st: {} }), nuevas = pago(s) - g.monedas, listos = []; d.monedas += nuevas; g.monedas = pago(s);
    for (const a of activos(d)) {
      const v = s.st[a.id] || 0, e = est(d, a.id), av = a.modo === 'max' ? Math.max(e.av, v) : e.av + v - (g.st[a.id] || 0);
      if (av >= a.meta) { d.des[a.id] = { nivel: e.nivel + 1, av: a.modo === 'max' ? av : av - a.meta }; d.monedas += a.premio; listos.push(a); } else d.des[a.id] = { nivel: e.nivel, av };
    }
    g.st = { ...s.st }; return listos;
  }
  // Álbum: una figurita por rival en cada página. Cuenta todo lo derrotado; las tres páginas avanzan a la vez.
  const PAGINAS = [{ nombre: 'Bronce', premio: 500 }, { nombre: 'Plata', premio: 1500 }, { nombre: 'Oro', mascara: 'eterna' }];
  const FIGUS = { rudo: [100, 1000, 5000], silla: [25, 200, 1000], toro: [25, 250, 1200], bomba: [25, 250, 1200], fantasma: [40, 300, 1500], escudo: [20, 200, 1000], curandero: [15, 120, 600], lazo: [25, 200, 1000], jefe: [1, 10, 50], catrin: [1, 10, 50], volcan: [1, 10, 50] };
  const vistos = (d, t) => (d.album && d.album[t]) || 0, tiene = (d, t, k) => vistos(d, t) >= FIGUS[t][k], pegadas = (d, k) => Object.keys(FIGUS).filter(t => tiene(d, t, k)).length;
  // Suma lo derrotado desde la última vez y paga las páginas llenas, una sola vez cada una.
  function pegar(d, s) {
    const g = s.pegado || (s.pegado = {}), figus = [], paginas = []; d.album = d.album || {}; d.paginas = d.paginas || [0, 0, 0];
    for (const t in FIGUS) { const v = s.st['v_' + t] || 0, a = vistos(d, t), n = v - (g[t] || 0); if (!n) continue; g[t] = v; d.album[t] = a + n; FIGUS[t].forEach((m, k) => { if (a < m && a + n >= m) figus.push({ tipo: t, k }); }); }
    PAGINAS.forEach((p, k) => { if (d.paginas[k] || pegadas(d, k) < Object.keys(FIGUS).length) return; d.paginas[k] = 1; if (p.premio) d.monedas += p.premio; if (p.mascara && !d.mascaras.includes(p.mascara)) d.mascaras.push(p.mascara); paginas.push(p); });
    return { figus, paginas };
  }
  function comprar(d, id) { const m = MASCARAS.find(x => x.id === id); if (!m || m.album || d.mascaras.includes(id) || d.monedas < m.precio) return false; d.monedas -= m.precio; d.mascaras.push(id); d.usa = id; return true; }
  const proxima = d => MASCARAS.find(m => !m.album && !d.mascaras.includes(m.id));
  const mascara = d => MASCARAS.find(m => m.id === d.usa) || MASCARAS[0];
  return { PAGINAS, FIGUS, vistos, tiene, pegadas, pegar, REGLAS, numeroDia, retoDe, PREMIO_RETO, racha, mejorHoy, retoGanado, anotarReto, ARMAS, RECOMENDADO, NIVELES, ganarEstrella, difMax, destino, nivelArma, armaLista, ganarArmas, mejorar, MASCARAS, DESAFIOS, PRIMERA, LLENAS, TOPE, RESTO, llenas, contar, pago, nuevo, activos, cobrar, comprar, proxima, mascara };
});
