(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('escena'), ctx = canvas.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const COL = ['#ff6b6b', '#ffd166', '#64dfdf'];
  const GRUPOS = [[3.1, 0], [4.7, 1.3], [6.3, 2.2]];
  let w, cfg, base, palmas, frente, ancho, dx = 0, epoca = 0, estrellas = [];
  const completa = matchMedia('(min-width:900px) and (orientation:landscape)');

  const img = src => Object.assign(new Image(), { src, onload: () => pintar(performance.now()) });
  function elegir() {
    const turno = ++epoca, ancha = completa.matches;
    const n = ancha ? 'ancho' : matchMedia('(min-width:600px)').matches ? 240 : 160;
    cfg = window.ESCENAS[n];
    ancho = n === 'ancho' ? 520 : n;
    estrellas = [];
    frente = cfg.frente ? img(cfg.frente) : null;
    base = img(cfg.base);
    cfg.luces.forEach((src, capa) => {
      const im = new Image();
      im.onload = () => {
        if (turno !== epoca) return;
        leerLuces(im, capa);
        pintar(performance.now());
      };
      im.src = src;
    });
    palmas = cfg.palmas ? { izq: img(cfg.palmas.izq), der: img(cfg.palmas.der) } : null;
    ajustar();
  }
  // Convierte cada capa de luces en píxeles con período y fase propios
  function leerLuces(im, capa) {
    const c = document.createElement('canvas');
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    for (let p = 0; p < d.length; p += 4) {
      if (!d[p + 3]) continue;
      const i = p / 4;
      estrellas.push({
        x: i % c.width, y: Math.floor(i / c.width),
        color: `rgb(${d[p]},${d[p + 1]},${d[p + 2]})`,
        estrella: d[p + 1] > 200, capa,
        periodo: 1.8 + azar(i * 1.37 + capa * 11.1) * 3,
        fase: azar(i * 2.11 + capa * 7.7) * Math.PI * 2
      });
    }
  }
  // En pantallas horizontales el lienzo toma la proporción del hueco disponible
  function ajustar() {
    const caja = canvas.parentElement;
    w = palmas ? Math.min(520, Math.max(240, Math.round(200 * caja.clientWidth / caja.clientHeight)))
      : cfg === window.ESCENAS[240] ? 240 : 160;
    dx = palmas ? Math.round((w - 520) / 2) : 0;
    canvas.width = w; canvas.height = 200;
    pintar(performance.now());
  }

  const px = (x, y, c, a = 1, s = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(Math.floor(x), Math.floor(y), s, s); ctx.globalAlpha = 1; };
  const azar = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

  // Radial, explosión (crys), anillo y cascada (willow); p = avance 0..1
  function fuego(cx, cy, r, color, tipo, p, alfa) {
    const n = { radial: 22, willow: 18, ring: 30, crys: 34 }[tipo];
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n + (azar(i + cx) - .5) * .16, L = r * (.85 + azar(i * 3 + cy) * .23) * p;
      let x = cx, y = cy;
      for (let k = 0; k < L; k++) {
        const t = k / L;
        x = cx + Math.cos(a) * k;
        y = cy + Math.sin(a) * k + t * t * r * p * (tipo === 'willow' ? .8 : .18);
        if (tipo === 'ring' && t < .82) continue;
        if (t < .25 || (t < .55 && k % 2)) continue;
        px(x, y, color, Math.min(1, .25 + t) * alfa);
      }
      px(x, y, '#fff3d6', alfa);
      if (tipo === 'willow') for (let d = 2; d < 9; d += 2) px(x, y + d, color, (1 - d / 11) * alfa * p);
      if (tipo === 'crys') px(cx + Math.cos(a + .1) * r * p * .45, cy + Math.sin(a + .1) * r * p * .45, '#fff3d6', .7 * alfa);
    }
    px(cx - 1, cy - 1, '#fffdf0', alfa, 2);
  }

  function estela(x, desde, hasta, color) {
    for (let y = Math.floor(hasta); y < desde; y++) px(x + Math.sin(y / 7) * 1.2, y, color, 1 - (y - hasta) / (desde - hasta) * .9);
    px(x, hasta, '#fffdf0', 1, 2);
  }

  // Ciclo de 3,6 s: sube la estela (0,9 s), estalla por pasos y se desvanece
  function ciclo(f, t, desfase) {
    const [x, y, r, i, tipo] = f, s = (t / 1000 + desfase) % 3.6;
    if (s < .9) return estela(x, 121, 121 - (121 - y) * s / .9, COL[i]);
    const p = Math.min(1, Math.ceil((s - .9) / 1.3 * 9) / 9);
    const alfa = s < 2.5 ? 1 : Math.max(0, 1 - (s - 2.5) / 1.1);
    fuego(x, y + (s > 2.5 ? (s - 2.5) * 5 : 0), r, COL[i], tipo, Math.max(.15, p), alfa);
  }

  // Mar en movimiento: reflejos que ondulan, olas que avanzan y espuma que sube por la orilla
  function agua(s) {
    const [mx, , mr] = cfg.moon;
    for (let y = 123; y < 166; y++) {
      const d = y - 122, medio = mr * .35 + d * .55;
      if (!(y % 2 || d < 8)) continue;
      for (let i = 0; i < 2 + medio / 5; i++) {
        const q = azar(y * 31 + i), x = mx + (q - .5) * medio * 2 + Math.sin(s * (1.2 + q) + y * .7 + i) * (1 + d / 14);
        const largo = 1 + azar(i * 7 + y) * (2 + d / 8) * (.75 + .25 * Math.sin(s * 3 + i + y));
        ctx.globalAlpha = 1 - Math.min(.75, Math.abs(x - mx) / (medio * 1.4));
        ctx.fillStyle = '#fff0c2'; ctx.fillRect(Math.round(x - largo / 2), y, Math.ceil(largo), 1);
      }
    }
    cfg.fw.forEach(([fx, , , c]) => {
      for (let y = 124; y < 158; y += 3) {
        ctx.globalAlpha = .55 - (y - 124) / 100; ctx.fillStyle = COL[c];
        ctx.fillRect(Math.round(fx - 4 + Math.sin(s * 2.2 + y * .9) * 3), y, 2 + Math.round(azar(y + fx) * 4), 1);
      }
    });
    ctx.globalAlpha = 1;
    [134, 145, 155, 164].forEach((y0, n) => {
      for (let x = 0; x < ancho; x++) {
        if (Math.sin(x / 23 + n * 1.7 - s * .5) <= -.45) continue;
        const y = Math.round(y0 + 2.2 * Math.sin(x / (13 + n * 3) + n * 2 - s * (1.1 + n * .25)) + Math.sin(x / 5 + n + s * 1.4) + 1.8 * Math.sin(s * .9 - n));
        px(x, y, n > 1 ? '#cfe9ee' : '#728aa2'); px(x, y + 1, '#071024');
        if (n === 3) px(x, y - 1, x % 3 ? '#cfe9ee' : '#142a55');
      }
    });
    for (let x = 0; x < ancho; x++) {
      const orilla = 169 + 3 * Math.sin(x / 41 + 1) + Math.sin(x / 9);
      px(x, orilla - 2 + 2 * Math.sin(s * 1.3 + x / 34), '#cfe9ee', .75);
    }
  }

  let fiesta = false;
  function pintar(t) {
    if (!base || !w || !base.complete) return;
    const mov = !quieto.matches;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, 200);
    ctx.translate(dx, 0);
    ctx.drawImage(base, 0, 0);
    agua(mov ? t / 1000 : 0);
    // Cada estrella parpadea con su propio período y fase; las chispas de la fogata, por grupos
    const ts = t / 1000;
    estrellas.forEach(e => {
      if (e.estrella) {
        const pulso = .5 + .5 * Math.sin(ts * 2 * Math.PI / e.periodo + e.fase);
        ctx.globalAlpha = mov ? .12 + .88 * pulso * pulso : 1;
      } else {
        const [d, r] = GRUPOS[e.capa];
        const f = ((ts - r + d * 9) % d) / d;
        ctx.globalAlpha = mov && f >= .55 ? .15 : 1;
      }
      ctx.fillStyle = e.color;
      ctx.fillRect(e.x, e.y, 1, 1);
    });
    ctx.globalAlpha = 1;
    if (mov) {
      const c300 = Math.floor(t / 300) % 3;                             // fogata: 3 cuadros
      for (let i = 0; i < 6; i++) px(cfg.fire - 5 + azar(i + c300 * 17) * 11, 171 - azar(i * 5 + c300) * 14, i % 2 ? '#ffe58a' : '#ff9a2e');
    }
    cfg.fw.forEach((f, n) => mov ? ciclo(f, t, n * 1.25) : fuego(f[0], f[1], f[2], COL[f[3]], f[4], 1, 1));
    cfg.tr.forEach(([x, i]) => mov ? estela(x, 121, 121 - ((t / 1000) % 1.8) / 1.8 * 51, COL[i]) : estela(x, 121, 70, COL[i]));
    const [a, b] = [w * .39 - dx, w * .61 - dx];                                  // radial coral y anillo turquesa
    mov ? (ciclo([a, 25, w * .055, 0, 'radial'], t, .4), ciclo([b, 40, w * .04, 2, 'ring'], t, 1.8))
        : (fuego(a, 25, w * .055, COL[0], 'radial', 1, 1), fuego(b, 40, w * .04, COL[2], 'ring', 1, 1));
    if (fiesta && mov) for (let i = 0; i < 4; i++)
      ciclo([w * (.15 + .23 * i) - dx, 30 + (i % 2) * 30, w * .09, i % 3, ['crys', 'willow', 'radial', 'ring'][i]], t, i * .9);
    if (frente && frente.complete) ctx.drawImage(frente, 0, 0);
    if (palmas) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(palmas.izq, 0, 0); ctx.drawImage(palmas.der, w - 80, 0);
    }
  }

  // ---- Hora de Costa Rica y cuenta atrás ----
  const demo = Number(new URLSearchParams(location.search).get('demo'));
  const meta = demo > 0 ? Date.now() + demo * 1000 : Date.parse('2027-01-01T00:00:00-06:00');
  const reloj = new Intl.DateTimeFormat('es-CR', { timeZone: 'America/Costa_Rica', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const dos = n => String(n).padStart(2, '0');
  function actualizar() {
    $('hora').textContent = reloj.format(new Date());
    const s = Math.max(0, Math.ceil((meta - Date.now()) / 1000)), dias = Math.floor(s / 86400);
    $('d').textContent = dos(dias);
    $('h').textContent = dos(Math.floor(s / 3600) % 24);
    $('m').textContent = dos(Math.floor(s / 60) % 60);
    $('s').textContent = dos(s % 60);
    $('dias').hidden = dias === 0;
    $('contador').classList.toggle('con-dias', dias > 0);
    $('contador').classList.toggle('contador--final', s <= 10);
    if (s === 0 && !fiesta) {
      fiesta = true;
      $('contador').hidden = $('titulo').hidden = true;
      $('feliz').textContent = '¡Feliz 2027!';
    }
  }

  elegir(); actualizar(); setInterval(actualizar, 250);
  [completa, matchMedia('(min-width:600px)')].forEach(q => q.addEventListener('change', elegir));
  new ResizeObserver(() => cfg && ajustar()).observe(canvas.parentElement);
  const boton = $('pantalla');
  boton.hidden = !document.fullscreenEnabled;
  boton.addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  document.addEventListener('fullscreenchange', () => boton.textContent = document.fullscreenElement ? 'Salir' : 'Pantalla completa');
  quieto.addEventListener('change', () => pintar(performance.now()));
  let ultimo = 0;
  requestAnimationFrame(function bucle(t) {
    if (t - ultimo > 80 && !quieto.matches) { ultimo = t; pintar(t); }   // unos 12 cuadros por segundo
    requestAnimationFrame(bucle);
  });
})();
