// Videos con recompensa. HOY ES UN ANUNCIO DE PRUEBA: no cobra ni muestra publicidad. Reemplazar antes de publicar.
// Video.ver(premio, listo): llama a listo(true) solo si se vio completo.
const Video = (() => {
  const DURA = 5; let fin = null, falta = 0, reloj = 0;
  const $ = i => document.getElementById(i);
  function pintar() { const ya = falta <= 0; $('vN').textContent = ya ? '¡Listo!' : Math.ceil(falta); $('vB').style.width = (1 - Math.max(0, falta) / DURA) * 100 + '%'; $('vOk').style.display = ya ? '' : 'none'; $('vNo').style.display = ya ? 'none' : ''; }
  function ver(premio, listo) {
    if (fin) return; fin = listo; falta = DURA; $('vP').textContent = premio; $('video').classList.add('si'); pintar();
    let a = performance.now(); reloj = setInterval(() => { const n = performance.now(); if (!document.hidden) falta -= Math.min(.5, (n - a) / 1000); a = n; pintar(); if (falta <= 0) clearInterval(reloj); }, 100);
  }
  function cerrar() { if (!fin) return; clearInterval(reloj); $('video').classList.remove('si'); const f = fin, ok = falta <= 0; fin = null; f(ok); }
  return { ver, cerrar, disponible: () => true, get abierto() { return !!fin; } };
})();
