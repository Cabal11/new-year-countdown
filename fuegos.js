// Espectáculo de fuegos en pixel art (Canvas 2D). Uso: Fuegos.iniciar(enBucle); Fuegos.dibujar(ctx, ms, ancho)
window.Fuegos = (() => {
  const MAX = 3200, DUR = 26;
  const COLORES = ['#ff5d8f', '#ff6b6b', '#ffd166', '#64dfdf', '#7fb8ff', '#c99bff', '#9dff8a'];
  let chispas = [], brillos = [], activo = false, bucle = false, inicio = null, antes = 0, proxima = 0;
  const r = (a, b) => a + Math.random() * (b - a);
  const uno = l => l[Math.floor(Math.random() * l.length)];

  function estallar(x, y, color, n, vel, vida, peso) {
    for (let i = 0; i < n && chispas.length < MAX; i++) {
      const a = i / n * Math.PI * 2 + r(-.1, .1), v = vel * (i % 3 ? r(.85, 1) : r(.4, .7));
      chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, peso, edad: 0, vida: vida * r(.7, 1.15), cola: [] });
    }
    brillos.push({ x, y, color, edad: 0, radio: vel * .5 });
  }

  // Coreografía: oleadas multicolor, sauces dorados y final rosado
  function lanzar(s, w) {
    const x = r(w * .08, w * .92);
    if (s < 9) { estallar(x, r(28, 95), uno(COLORES), 52, r(24, 44), 1.8, 9); estallar(r(w * .3, w * .7), r(35, 85), uno(COLORES), 36, r(16, 32), 1.6, 9); return .12; }
    if (s < 16) { estallar(x, r(25, 60), uno(['#ffb000', '#ffd166', '#ff9a2e']), 80, r(32, 52), 3.2, 15); return .2; }
    if (s < 23) {
      estallar(x, r(25, 100), uno(['#ff5d8f', '#ff9ecb', '#ffd1e3']), 70, r(30, 52), 2.2, 10);
      estallar(r(w * .1, w * .9), r(30, 90), '#fff0c2', 16, r(8, 14), 1, 8);
      return .16;
    }
    return .5;
  }

  function dibujar(ctx, ms, w) {
    if (!activo && !chispas.length) return;
    if (inicio === null) inicio = antes = ms;
    const dt = Math.min(.1, (ms - antes) / 1000); antes = ms;
    let s = (ms - inicio) / 1000;
    if (activo && s > DUR) { if (bucle) { inicio = ms; proxima = s = 0; } else activo = false; }
    if (activo && s < 23 && s >= proxima) proxima = s + lanzar(s, w);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';          // donde se cruzan, brillan más
    brillos = brillos.filter(b => (b.edad += dt) < 1);
    for (const b of brillos) {
      ctx.fillStyle = b.color;
      ctx.globalAlpha = .06 * (1 - b.edad);            // resplandor
      for (const k of [1, .65]) {
        ctx.beginPath(); ctx.arc(Math.round(b.x), Math.round(b.y), b.radio * k, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = .4 * (1 - b.edad);             // reflejo en el mar
      for (let y = 125; y < 162; y += 4) ctx.fillRect(Math.round(b.x + Math.sin(ms / 250 + y) * 3 - 3), y, 6, 1);
    }
    chispas = chispas.filter(p => (p.edad += dt) < p.vida);
    for (const p of chispas) {
      p.cola.unshift(p.x, p.y); p.cola.length = Math.min(p.cola.length, p.peso > 12 ? 14 : 6);
      const freno = Math.pow(.25, dt);
      p.vx *= freno; p.vy = p.vy * freno + p.peso * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const luz = Math.min(1, (p.vida - p.edad) / p.vida * 2);
      ctx.fillStyle = p.color;
      for (let i = 0; i < p.cola.length; i += 2) {      // estela
        ctx.globalAlpha = luz * .45 * (1 - i / p.cola.length);
        ctx.fillRect(Math.round(p.cola[i]), Math.round(p.cola[i + 1]), 1, 1);
      }
      ctx.globalAlpha = Math.random() < .12 ? luz * .3 : luz;   // titileo
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
    ctx.restore();
  }

  return {
    iniciar(enBucle = false) { activo = true; bucle = enBucle; inicio = null; proxima = 0; },
    dibujar
  };
})();
