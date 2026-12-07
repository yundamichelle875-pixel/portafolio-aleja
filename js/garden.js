/* ==========================================================================
   garden.js — Flores botánicas en SVG + jardín interactivo de habilidades
   Aleja Yunda · Portafolio
   --------------------------------------------------------------------------
   Cada flor se construye con capas de pétalos. Cada pétalo es un <path>
   con su propio degradado y nervaduras. El estado "capullo" y el estado
   "abierto" se controlan con variables CSS (ver .flower en styles.css),
   así la animación de florecer es solo una transición de transform.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Paletas (base → medio → punta) ---------- */
  var PAL = {
    blush: ['#e49aae', '#f3c4cf', '#fdeef1'],
    rose:  ['#bf5f7c', '#e39aae', '#f9dbe2'],
    wine:  ['#6e1c37', '#a8405f', '#e59bb0'],
    cream: ['#e5c4a8', '#f6e7d6', '#fffbf5'],
    peach: ['#e2907a', '#f4c0a6', '#fde9dd'],
    mauve: ['#9c6a8a', '#d3aac3', '#f4e6ef'],
    dahlia: ['#b8375e', '#e98aa3', '#fde4e9'],
    dahliaIn: ['#8e1f45', '#d0607f', '#f7c3cf']
  };

  /* ---------- Formas de pétalo (apuntan hacia arriba desde 0,0) ---------- */
  function petalPath(shape, L, W) {
    var f = function (n) { return Math.round(n * 100) / 100; };
    switch (shape) {
      case 'round':
        return 'M0 0C' + f(W) + ' ' + f(-L * .25) + ' ' + f(W * 1.05) + ' ' + f(-L * .85) + ' 0 ' + f(-L) +
               'C' + f(-W * 1.05) + ' ' + f(-L * .85) + ' ' + f(-W) + ' ' + f(-L * .25) + ' 0 0Z';
      case 'ruffle':
        return 'M0 0C' + f(W) + ' ' + f(-L * .3) + ' ' + f(W * 1.12) + ' ' + f(-L * .8) + ' ' + f(W * .5) + ' ' + f(-L) +
               'Q' + f(W * .22) + ' ' + f(-L * .9) + ' 0 ' + f(-L * .97) +
               'Q' + f(-W * .22) + ' ' + f(-L * .9) + ' ' + f(-W * .5) + ' ' + f(-L) +
               'C' + f(-W * 1.12) + ' ' + f(-L * .8) + ' ' + f(-W) + ' ' + f(-L * .3) + ' 0 0Z';
      case 'pointed':
        return 'M0 0C' + f(W) + ' ' + f(-L * .3) + ' ' + f(W * .62) + ' ' + f(-L * .76) + ' 0 ' + f(-L) +
               'C' + f(-W * .62) + ' ' + f(-L * .76) + ' ' + f(-W) + ' ' + f(-L * .3) + ' 0 0Z';
      case 'notched':
        return 'M0 0C' + f(W) + ' ' + f(-L * .2) + ' ' + f(W * 1.1) + ' ' + f(-L * .85) + ' ' + f(W * .45) + ' ' + f(-L) +
               'L0 ' + f(-L * .87) + 'L' + f(-W * .45) + ' ' + f(-L) +
               'C' + f(-W * 1.1) + ' ' + f(-L * .85) + ' ' + f(-W) + ' ' + f(-L * .2) + ' 0 0Z';
      case 'lily':
        return 'M0 0C' + f(W * .95) + ' ' + f(-L * .25) + ' ' + f(W * .75) + ' ' + f(-L * .68) + ' ' + f(W * .12) + ' ' + f(-L) +
               'C' + f(-W * .15) + ' ' + f(-L * .78) + ' ' + f(-W * .9) + ' ' + f(-L * .36) + ' 0 0Z';
      case 'cup':
        return 'M0 0C' + f(W * 1.25) + ' ' + f(-L * .18) + ' ' + f(W * 1.05) + ' ' + f(-L * .9) + ' 0 ' + f(-L) +
               'C' + f(-W * 1.05) + ' ' + f(-L * .9) + ' ' + f(-W * 1.25) + ' ' + f(-L * .18) + ' 0 0Z';
      case 'thin':
        return 'M0 0C' + f(W) + ' ' + f(-L * .12) + ' ' + f(W) + ' ' + f(-L * .9) + ' 0 ' + f(-L) +
               'C' + f(-W) + ' ' + f(-L * .9) + ' ' + f(-W) + ' ' + f(-L * .12) + ' 0 0Z';
      default:
        return petalPath('round', L, W);
    }
  }

  /* ---------- Especies ----------
     layers: n (pétalos), L (largo), W (ancho), s (forma), p (paleta), r (giro) */
  var SPECIES = {
    dalia: {
      name: 'Dalia',
      layers: [
        { n: 16, L: 44, W: 7.5, s: 'pointed', p: 'peach', r: 0 },
        { n: 14, L: 35, W: 7,   s: 'pointed', p: 'peach', r: 12 },
        { n: 12, L: 25, W: 6.5, s: 'pointed', p: 'rose',  r: 5 },
        { n: 9,  L: 15, W: 5.5, s: 'round',   p: 'rose',  r: 20 }
      ],
      center: { type: 'disk', r: 4.5, c: ['#a8405f', '#6e1c37'] }
    },
    /* Dalia de la bienvenida: muchas capas, como la de tu retrato */
    daliaReal: {
      name: 'Dalia',
      layers: [
        { n: 18, L: 48, W: 12.5, s: 'pointed', p: 'dahlia',   r: 0 },
        { n: 16, L: 42, W: 11.5, s: 'pointed', p: 'dahlia',   r: 11 },
        { n: 15, L: 35, W: 10.5, s: 'pointed', p: 'dahlia',   r: 4 },
        { n: 13, L: 28, W: 9.5,  s: 'pointed', p: 'dahliaIn', r: 14 },
        { n: 11, L: 21, W: 8,    s: 'pointed', p: 'dahliaIn', r: 6 },
        { n: 9,  L: 14, W: 6.5,  s: 'round',   p: 'dahliaIn', r: 20 },
        { n: 6,  L: 8,  W: 4.5,  s: 'round',   p: 'wine',     r: 0 }
      ],
      center: { type: 'disk', r: 2.6, c: ['#a8405f', '#5a1630'] }
    },
    tulipan: {
      name: 'Tulipán',
      layers: [
        { n: 3, L: 41, W: 21, s: 'cup', p: 'wine', r: 0 },
        { n: 3, L: 36, W: 18, s: 'cup', p: 'rose', r: 60 }
      ],
      center: { type: 'stamens', n: 6, len: 10, c: '#3d1a24' }
    },
    cerezo: {
      name: 'Flor de cerezo',
      layers: [{ n: 5, L: 38, W: 20, s: 'notched', p: 'blush', r: 0 }],
      center: { type: 'stamens', n: 14, len: 13, c: '#b4496a', base: '#f7d6a8' }
    },
    lirio: {
      name: 'Lirio',
      layers: [
        { n: 3, L: 45, W: 13, s: 'lily', p: 'cream', r: 0 },
        { n: 3, L: 41, W: 12, s: 'lily', p: 'blush', r: 60 }
      ],
      speckles: true,
      center: { type: 'stamens', n: 6, len: 22, c: '#7a2340', base: '#a7b98a' }
    },
    loto: {
      name: 'Flor de loto',
      layers: [
        { n: 8, L: 42, W: 12, s: 'pointed', p: 'blush', r: 22.5 },
        { n: 8, L: 32, W: 11, s: 'pointed', p: 'rose',  r: 0 },
        { n: 6, L: 20, W: 9,  s: 'pointed', p: 'rose',  r: 15 }
      ],
      center: { type: 'disk', r: 6, c: ['#e8d58a', '#b8a254'], dots: 7 }
    },
    margarita: {
      name: 'Margarita',
      layers: [
        { n: 22, L: 41, W: 4.6, s: 'thin', p: 'cream', r: 0 },
        { n: 18, L: 34, W: 4.2, s: 'thin', p: 'cream', r: 9 }
      ],
      center: { type: 'disk', r: 10, c: ['#f0c35c', '#c98a2c'], dots: 16 }
    },
    peonia: {
      name: 'Peonía',
      layers: [
        { n: 8, L: 41, W: 22, s: 'ruffle', p: 'blush', r: 0 },
        { n: 8, L: 33, W: 18, s: 'ruffle', p: 'blush', r: 22 },
        { n: 7, L: 25, W: 14, s: 'ruffle', p: 'rose',  r: 10 },
        { n: 6, L: 16, W: 10, s: 'ruffle', p: 'rose',  r: 30 }
      ],
      center: { type: 'none' }
    },
    anemona: {
      name: 'Anémona',
      layers: [
        { n: 6, L: 41, W: 20, s: 'round', p: 'cream', r: 0 },
        { n: 6, L: 33, W: 16, s: 'round', p: 'cream', r: 30 }
      ],
      center: { type: 'disk', r: 9, c: ['#4a2233', '#1f0c15'], dots: 14, ring: '#3a1a28' }
    },
    amapola: {
      name: 'Amapola',
      layers: [
        { n: 4, L: 42, W: 29, s: 'ruffle', p: 'wine', r: 45 },
        { n: 4, L: 37, W: 25, s: 'ruffle', p: 'rose', r: 0 }
      ],
      center: { type: 'disk', r: 8, c: ['#5b4a3c', '#22171a'], dots: 12, ring: '#1f1013' }
    },
    rosa: {
      name: 'Rosa',
      layers: [
        { n: 5, L: 42, W: 24, s: 'round', p: 'wine', r: 0 },
        { n: 5, L: 34, W: 20, s: 'round', p: 'wine', r: 36 },
        { n: 5, L: 25, W: 15, s: 'round', p: 'rose', r: 12 },
        { n: 4, L: 15, W: 10, s: 'round', p: 'rose', r: 50 }
      ],
      center: { type: 'spiral', c: '#8f2f4e' }
    },
    magnolia: {
      name: 'Magnolia',
      layers: [
        { n: 6, L: 42, W: 15, s: 'round', p: 'mauve', r: 0 },
        { n: 3, L: 34, W: 15, s: 'round', p: 'cream', r: 30 }
      ],
      center: { type: 'disk', r: 6, c: ['#d9b870', '#9a7a3c'], dots: 9 }
    },
    camelia: {
      name: 'Camelia',
      layers: [
        { n: 7, L: 41, W: 20, s: 'round', p: 'mauve', r: 0 },
        { n: 7, L: 31, W: 16, s: 'round', p: 'mauve', r: 25 },
        { n: 6, L: 21, W: 12, s: 'round', p: 'rose',  r: 10 },
        { n: 5, L: 11, W: 8,  s: 'round', p: 'rose',  r: 40 }
      ],
      center: { type: 'stamens', n: 10, len: 7, c: '#e9bf62' }
    },
    cosmos: {
      name: 'Cosmos',
      layers: [{ n: 8, L: 42, W: 14, s: 'notched', p: 'peach', r: 0 }],
      center: { type: 'disk', r: 7, c: ['#f2c55c', '#cc8a2c'], dots: 12 }
    }
  };

  var uid = 0;

  /* ---------- Render de la cabeza de la flor ---------- */
  function renderHead(key, prefix) {
    var sp = SPECIES[key];
    var id = prefix + (uid++);
    var defs = '';
    var body = '';
    var idx = 0;

    sp.layers.forEach(function (ly, li) {
      var gid = id + '-g' + li;
      var c = PAL[ly.p];
      defs += '<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + (-ly.L) + '">' +
              '<stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient>';
      var d = petalPath(ly.s, ly.L, ly.W);
      var vein = 'M0 -2Q' + (ly.W * .12).toFixed(1) + ' ' + (-ly.L * .5).toFixed(1) + ' 0 ' + (-ly.L * .82).toFixed(1);
      var side1 = 'M0 ' + (-ly.L * .12).toFixed(1) + 'Q' + (ly.W * .45).toFixed(1) + ' ' + (-ly.L * .45).toFixed(1) + ' ' + (ly.W * .4).toFixed(1) + ' ' + (-ly.L * .72).toFixed(1);
      var side2 = 'M0 ' + (-ly.L * .12).toFixed(1) + 'Q' + (-ly.W * .45).toFixed(1) + ' ' + (-ly.L * .45).toFixed(1) + ' ' + (-ly.W * .4).toFixed(1) + ' ' + (-ly.L * .72).toFixed(1);
      var depth = sp.layers.length - li; // capas externas primero

      for (var i = 0; i < ly.n; i++) {
        var a = ly.r + i * 360 / ly.n;
        a = ((a + 180) % 360 + 360) % 360 - 180; // normaliza a -180..180
        body += '<g class="petal" style="--a:' + a.toFixed(1) + 'deg;--i:' + (idx++) + ';--d:' + depth + '">' +
                '<path d="' + d + '" fill="url(#' + gid + ')" stroke="' + c[0] + '" stroke-opacity=".35" stroke-width=".6"/>' +
                '<path d="' + vein + '" class="vein" stroke="' + c[0] + '"/>' +
                (ly.W > 9 ? '<path d="' + side1 + '" class="vein vein-soft" stroke="' + c[0] + '"/><path d="' + side2 + '" class="vein vein-soft" stroke="' + c[0] + '"/>' : '') +
                (sp.speckles && ly.W > 9 ? speckles(ly) : '') +
                '<path d="' + vein + '" class="sheen"/>' +
                '</g>';
      }
    });

    body += renderCenter(sp.center, id);
    return { defs: defs, body: body };
  }

  function speckles(ly) {
    var s = '';
    var pts = [[.18, .28], [-.2, .33], [.08, .4], [-.1, .22], [.25, .45], [-.24, .5]];
    pts.forEach(function (p) {
      s += '<circle cx="' + (p[0] * ly.W * 2).toFixed(1) + '" cy="' + (-p[1] * ly.L).toFixed(1) + '" r=".9" fill="#a8405f" opacity=".55"/>';
    });
    return s;
  }

  function renderCenter(c, id) {
    var s = '<g class="flower-center">';
    if (c.type === 'disk') {
      var g = id + '-c';
      s += '<defs><radialGradient id="' + g + '" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="' + c.c[0] + '"/><stop offset="1" stop-color="' + c.c[1] + '"/></radialGradient></defs>';
      if (c.ring) s += '<circle r="' + (c.r + 2.4) + '" fill="none" stroke="' + c.ring + '" stroke-width="1.6" stroke-dasharray="1 1.6" opacity=".8"/>';
      s += '<circle r="' + c.r + '" fill="url(#' + g + ')"/>';
      var n = c.dots || 0;
      for (var i = 0; i < n; i++) {
        var a = i * 137.5 * Math.PI / 180;
        var rr = c.r * .78 * Math.sqrt((i + .5) / n);
        s += '<circle cx="' + (Math.cos(a) * rr).toFixed(2) + '" cy="' + (Math.sin(a) * rr).toFixed(2) + '" r=".7" fill="#fff" opacity=".35"/>';
      }
    } else if (c.type === 'stamens') {
      if (c.base) s += '<circle r="3.2" fill="' + c.base + '"/>';
      for (var j = 0; j < c.n; j++) {
        var an = (j / c.n) * Math.PI * 2 + .3;
        var l = c.len * (j % 2 ? .82 : 1);
        var x = Math.cos(an) * l, y = Math.sin(an) * l;
        s += '<path d="M0 0Q' + (x * .5 + y * .12).toFixed(1) + ' ' + (y * .5 - x * .12).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="' + (c.base || c.c) + '" stroke-width=".7" fill="none" opacity=".9"/>' +
             '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="1.5" ry="1" transform="rotate(' + (an * 180 / Math.PI).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + c.c + '"/>';
      }
    } else if (c.type === 'spiral') {
      s += '<path d="M0 0c2-1 3.5 1 2.5 3s-4.5 2-5.5-.5S-1.5-4 2-4.5 7 -1 6 2.5" fill="none" stroke="' + c.c + '" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>';
    }
    return s + '</g>';
  }

  /* ---------- Flor completa (con o sin tallo) ---------- */
  function renderFlower(key, opts) {
    opts = opts || {};
    var head = renderHead(key, opts.prefix || 'fl');
    if (opts.stem) {
      return '<svg class="flower" viewBox="0 22 140 136" aria-hidden="true" focusable="false">' +
        '<defs>' + head.defs + '</defs>' +
        '<g class="flower-stem">' +
          '<path d="M70 158C67 134 73 108 70 78" stroke="var(--leaf)" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
          '<path class="leaf leaf-l" d="M69 140C55 138 45 128 41 114c14 1 25 10 28 26Z" fill="var(--leaf)"/>' +
          '<path d="M69 140C59 132 51 124 45 117" stroke="var(--leaf-deep)" stroke-width=".7" fill="none" opacity=".6"/>' +
          '<path class="leaf leaf-r" d="M71 122c11-4 22-2 30 6-12 5-23 3-30-6Z" fill="var(--leaf-soft-solid)"/>' +
        '</g>' +
        '<g class="flower-head" transform="translate(70 74)"><g class="head-inner">' + head.body + '</g></g>' +
      '</svg>';
    }
    return '<svg class="flower" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">' +
      '<defs>' + head.defs + '</defs><g class="flower-head"><g class="head-inner">' + head.body + '</g></g></svg>';
  }

  /* ---------- Datos: tecnologías ---------- */
  var ICON = {
    text: function (t, size) {
      return '<text x="12" y="16" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="' + (size || 9) + '" fill="currentColor">' + t + '</text>';
    },
    atom: '<ellipse cx="12" cy="12" rx="9.5" ry="3.6" fill="none" stroke="currentColor" stroke-width="1.3"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(60 12 12)" fill="none" stroke="currentColor" stroke-width="1.3"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(-60 12 12)" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
    phoneAtom: '<rect x="6" y="2" width="12" height="20" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/><ellipse cx="12" cy="12" rx="4.5" ry="1.8" fill="none" stroke="currentColor" stroke-width="1"/><ellipse cx="12" cy="12" rx="4.5" ry="1.8" transform="rotate(60 12 12)" fill="none" stroke="currentColor" stroke-width="1"/><ellipse cx="12" cy="12" rx="4.5" ry="1.8" transform="rotate(-60 12 12)" fill="none" stroke="currentColor" stroke-width="1"/><path d="M10.5 19.5h3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
    hex: '<path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><text x="12" y="15.2" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="7.5" fill="currentColor">JS</text>',
    db: function (t) {
      return '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" fill="none" stroke="currentColor" stroke-width="1.4"/><text x="12" y="16" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="6.2" fill="currentColor">' + t + '</text>';
    },
    branch: '<circle cx="7" cy="5" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="7" cy="19" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="17" cy="9" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M7 7.2v9.6M17 11.2c0 3-3 4-6.5 5.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    github: '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" fill="currentColor"/>',
    flame: '<path d="M12 21.5c-4 0-7-2.8-7-6.6 0-3.5 2.4-5.6 3.6-8.6.6 1.6 1.3 2.6 2.4 3.3.3-2.8 1.6-5.6 4-7.1-.4 3 .8 4.6 2.2 6.4 1.2 1.6 1.8 3.2 1.8 5.4 0 4.2-3 7.2-7 7.2Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 19c-1.6 0-2.8-1.1-2.8-2.6 0-1.6 1.3-2.4 2.2-4 .8 1.4 3.4 2.3 3.4 4 0 1.5-1.2 2.6-2.8 2.6Z" fill="currentColor" opacity=".5"/>'
  };

  var SKILLS = [
    { id: 'javascript', name: 'JavaScript', flower: 'dalia', cat: 'Lenguaje', icon: ICON.text('JS', 10),
      desc: 'El lenguaje con el que doy vida e interactividad a la web. Lo uso para manipular el DOM, validar formularios, consumir servicios con fetch y estructurar la lógica de mis proyectos.',
      used: ['Taller de motos', 'Portafolio personal'] },
    { id: 'html', name: 'HTML', flower: 'tulipan', cat: 'Lenguaje de marcado', icon: ICON.text('&lt;/&gt;', 8.5),
      desc: 'La base de toda página web. Escribo HTML semántico y accesible, pensando en la estructura del contenido, el SEO y la experiencia de quien navega.',
      used: ['Taller de motos', 'Portafolio personal'] },
    { id: 'css', name: 'CSS', flower: 'cerezo', cat: 'Estilos', icon: ICON.text('{ }', 9.5),
      desc: 'Con CSS doy forma a la identidad visual: diseño responsive con Flexbox y Grid, variables, animaciones y modos de color claro y oscuro.',
      used: ['Portafolio personal'] },
    { id: 'react', name: 'React', flower: 'lirio', cat: 'Biblioteca', icon: ICON.atom,
      desc: 'Biblioteca para construir interfaces a partir de componentes reutilizables. Me ayuda a organizar la interfaz en piezas pequeñas, con estado y propiedades claras.',
      used: ['Sistema de inventario', 'Taller de motos'] },
    { id: 'react-native', name: 'React Native', flower: 'loto', cat: 'Desarrollo móvil', icon: ICON.phoneAtom,
      desc: 'Lleva los conceptos de React al desarrollo de aplicaciones móviles. Con React Native construí mi aplicación de inventario.',
      used: ['Aplicación de inventario'] },
    { id: 'node', name: 'Node.js', flower: 'margarita', cat: 'Entorno de ejecución', icon: ICON.hex,
      desc: 'Entorno para ejecutar JavaScript fuera del navegador. Lo utilizo para escribir lógica del lado del servidor y scripts.',
      used: ['Sistema de inventario', 'Taller de motos'] },
    { id: 'python', name: 'Python', flower: 'peonia', cat: 'Lenguaje', icon: ICON.text('Py', 10),
      desc: 'Lenguaje claro y versátil que utilizo para practicar lógica de programación, estructuras de datos y resolución de problemas.',
      used: [] },
    { id: 'cpp', name: 'C++', flower: 'anemona', cat: 'Lenguaje', icon: ICON.text('C++', 8.5),
      desc: 'Lenguaje que me ayudó a fortalecer los fundamentos: tipos de datos, estructuras de control, funciones y pensamiento algorítmico.',
      used: [] },
    { id: 'mysql', name: 'MySQL', flower: 'amapola', cat: 'Base de datos', icon: ICON.db('SQL'),
      desc: 'Sistema de bases de datos relacional. Lo uso para modelar tablas y relaciones, y escribir consultas SQL que guardan y organizan la información.',
      used: [] },
    { id: 'postgresql', name: 'PostgreSQL', flower: 'rosa', cat: 'Base de datos', icon: ICON.db('PG'),
      desc: 'Base de datos relacional robusta y de código abierto. Con ella trabajo el diseño de esquemas, las consultas SQL y la integridad de los datos.',
      used: ['Sistema de inventario', 'Taller de motos'] },
    { id: 'git', name: 'Git', flower: 'magnolia', cat: 'Control de versiones', icon: ICON.branch,
      desc: 'Sistema de control de versiones con el que registro los cambios de mis proyectos, trabajo con ramas y mantengo un historial ordenado de mi código.',
      used: [] },
    { id: 'github', name: 'GitHub', flower: 'camelia', cat: 'Plataforma', icon: ICON.github,
      desc: 'Plataforma donde publico y organizo mis repositorios, documento mis proyectos y colaboro con otras personas.',
      used: [] },
    { id: 'firebase', name: 'Firebase', flower: 'cosmos', cat: 'Backend como servicio', icon: ICON.flame,
      desc: 'Plataforma de Google para el backend de aplicaciones. La utilicé para almacenar los datos de mi aplicación de inventario.',
      used: ['Aplicación de inventario'] }
  ];

  /* ---------- Jardín de habilidades ---------- */
  function buildGarden() {
    var garden = document.getElementById('garden');
    var panel = document.getElementById('skill-panel');
    if (!garden || !panel) return;

    garden.innerHTML = SKILLS.map(function (s, i) {
      return '<li class="garden-item" style="--n:' + i + '">' +
        '<button class="flower-btn" type="button" data-skill="' + s.id + '" aria-pressed="false" aria-controls="skill-panel">' +
          renderFlower(s.flower, { stem: true, prefix: 'g' }) +
          '<span class="flower-name">' + s.name + '</span>' +
          '<span class="flower-species">' + SPECIES[s.flower].name + '</span>' +
        '</button></li>';
    }).join('');

    var buttons = garden.querySelectorAll('.flower-btn');

    function select(id, focusPanel) {
      var s = SKILLS.filter(function (k) { return k.id === id; })[0];
      if (!s) return;
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-skill') === id;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.querySelector('.flower').classList.toggle('is-open', on);
      });
      panel.innerHTML =
        '<div class="skill-detail">' +
          '<div class="skill-detail-head">' +
            '<span class="skill-icon"><svg viewBox="0 0 24 24" aria-hidden="true">' + s.icon + '</svg></span>' +
            '<div><p class="skill-cat">' + s.cat + '</p><h3 class="skill-name">' + s.name + '</h3></div>' +
          '</div>' +
          '<p class="skill-desc">' + s.desc + '</p>' +
          (s.used.length ? '<p class="skill-used"><span>La he usado en</span>' + s.used.map(function (u) { return '<a href="#proyectos">' + u + '</a>'; }).join('') + '</p>' : '') +
          '<p class="skill-flower"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15V8" stroke="var(--leaf)" stroke-width="1.3" stroke-linecap="round"/><circle cx="8" cy="5.5" r="3.5" fill="var(--accent-soft)"/></svg>Representada por: ' + SPECIES[s.flower].name + '</p>' +
        '</div>';
      panel.classList.remove('is-swap');
      void panel.offsetWidth; // reinicia la animación del panel
      panel.classList.add('is-swap');
      if (focusPanel && window.matchMedia('(max-width: 900px)').matches) {
        panel.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    garden.addEventListener('click', function (e) {
      var b = e.target.closest('.flower-btn');
      if (b) select(b.getAttribute('data-skill'), true);
    });

    // Flechas del teclado para recorrer el jardín
    garden.addEventListener('keydown', function (e) {
      var keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
      if (keys.indexOf(e.key) === -1) return;
      var list = Array.prototype.slice.call(buttons);
      var i = list.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = list.length - 1;
      else i = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
      list[i].focus();
    });

    // Muestra la primera tecnología abierta cuando el jardín aparece
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          if (!garden.querySelector('[aria-pressed="true"]')) select(SKILLS[0].id, false);
          io.disconnect();
        }
      }, { threshold: .35 });
      io.observe(garden);
    } else {
      select(SKILLS[0].id, false);
    }
  }

  /* ---------- Flores decorativas de la portada ---------- */
  function buildHeroFlowers() {
    var spots = document.querySelectorAll('[data-flower]');
    spots.forEach(function (el, i) {
      var key = el.getAttribute('data-flower');
      if (!SPECIES[key]) return;
      el.innerHTML = renderFlower(key, { prefix: 'h' });
      var svg = el.querySelector('.flower');
      setTimeout(function () { svg.classList.add('is-open'); }, prefersReduced() ? 0 : 350 + i * 220);
    });
  }

  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  window.Flora = { render: renderFlower, species: SPECIES, skills: SKILLS };

  function init() { buildHeroFlowers(); buildGarden(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
