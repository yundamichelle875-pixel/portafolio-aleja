/* ==========================================================================
   background.js — Fondo interactivo: pétalos que flotan y reaccionan al cursor
   Aleja Yunda · Portafolio
   --------------------------------------------------------------------------
   - Pétalos dibujados en <canvas> (ligero, sin librerías).
   - Se apartan suavemente del cursor o del dedo.
   - Un clic/toque en una zona vacía suelta unos pétalos.
   - Luz suave que sigue al cursor + leve paralaje en la portada.
   - Se pausa con la pestaña oculta y respeta prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('garden-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(pointer: fine)');

  var W = 0, H = 0, DPR = 1;
  var petals = [];
  var pointer = { x: -9999, y: -9999, active: false };
  var palette = [];
  var running = false, raf = 0, last = 0;

  function readPalette() {
    var cs = getComputedStyle(root);
    var dark = root.getAttribute('data-theme') === 'dark';
    var get = function (n) { return cs.getPropertyValue(n).trim(); };
    palette = [
      [get('--tulip-light'), get('--tulip-mid')],
      [get('--accent-soft-solid') || '#f4d6de', get('--rose-dust')],
      ['#fde9dd', '#f4c0a6'],
      [get('--tulip-light'), get('--rose')]
    ];
    palette.alpha = dark ? 0.5 : 0.75;
    palette.line = hexToRgb(get('--accent')) || [122, 35, 64];
    palette.lineAlpha = dark ? 0.32 : 0.2;
  }

  function hexToRgb(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(h || '');
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* ---------- Constelación: puntos de "polen" conectados (detalle tecnológico) ---------- */
  var nodes = [];
  function makeNode() {
    return { x: rand(0, W), y: rand(0, H), vx: rand(-0.18, 0.18), vy: rand(-0.14, 0.14), r: rand(0.9, 2.1) };
  }
  function stepNodes(k) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (pointer.active) {
        var dx = pointer.x - n.x, dy = pointer.y - n.y, d2 = dx * dx + dy * dy;
        if (d2 < 220 * 220 && d2 > 400) { n.vx += dx / Math.sqrt(d2) * 0.004 * k; n.vy += dy / Math.sqrt(d2) * 0.004 * k; }
      }
      n.vx *= 0.995; n.vy *= 0.995;
      if (Math.abs(n.vx) < 0.05) n.vx += rand(-0.02, 0.02);
      if (Math.abs(n.vy) < 0.05) n.vy += rand(-0.02, 0.02);
      n.x += n.vx * k; n.y += n.vy * k;
      if (n.x < -10) n.x = W + 10; else if (n.x > W + 10) n.x = -10;
      if (n.y < -10) n.y = H + 10; else if (n.y > H + 10) n.y = -10;
    }
  }
  function drawNodes() {
    var c = palette.line, A = palette.lineAlpha, R = 130;
    ctx.lineWidth = 0.8;
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (A * (1 - Math.sqrt(d2) / R)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (pointer.active) {
        var px = a.x - pointer.x, py = a.y - pointer.y, pd = px * px + py * py, PR = 190;
        if (pd < PR * PR) {
          ctx.strokeStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (A * 2.2 * (1 - Math.sqrt(pd) / PR)).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (A * 2.6).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var target = Math.round(Math.min(34, Math.max(10, W * H / 42000)));
    while (petals.length < target) petals.push(makePetal(true));
    if (petals.length > target) petals.length = target;
    var nTarget = Math.round(Math.min(70, Math.max(22, W * H / 20000)));
    while (nodes.length < nTarget) nodes.push(makeNode());
    if (nodes.length > nTarget) nodes.length = nTarget;
    if (!running) drawFrame(0);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function makePetal(anywhere, x, y) {
    var size = rand(6, 13);
    return {
      x: x != null ? x : rand(-20, W + 20),
      y: y != null ? y : (anywhere ? rand(-20, H) : rand(-60, -20)),
      vx: rand(-0.15, 0.25), vy: rand(0.18, 0.5),
      size: size,
      rot: rand(0, Math.PI * 2), vr: rand(-0.012, 0.012),
      flip: rand(0, Math.PI * 2), vf: rand(0.008, 0.025),
      sway: rand(0, Math.PI * 2),
      color: Math.floor(Math.random() * 4),
      depth: rand(0.55, 1),
      life: x != null ? 1 : -1 // pétalos de "clic" se desvanecen
    };
  }

  function drawPetal(p) {
    var c = palette[p.color] || palette[0];
    var s = p.size * p.depth;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(Math.max(0.25, Math.abs(Math.cos(p.flip))), 1);
    ctx.globalAlpha = palette.alpha * p.depth * (p.life > 0 ? Math.min(1, p.life) : 1);
    var g = ctx.createLinearGradient(0, -s, 0, s);
    g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.95, -s * 0.55, s * 0.65, s * 0.7, 0, s);
    ctx.bezierCurveTo(-s * 0.65, s * 0.7, -s * 0.95, -s * 0.55, 0, -s);
    ctx.fill();
    // nervadura
    ctx.globalAlpha *= 0.35;
    ctx.strokeStyle = c[1];
    ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.7); ctx.quadraticCurveTo(s * 0.12, 0, 0, s * 0.8); ctx.stroke();
    ctx.restore();
  }

  function step(dt) {
    var k = dt / 16.67;
    for (var i = petals.length - 1; i >= 0; i--) {
      var p = petals[i];
      p.sway += 0.01 * k;
      p.x += (p.vx + Math.sin(p.sway) * 0.25) * k * p.depth;
      p.y += p.vy * k * p.depth;
      p.rot += p.vr * k;
      p.flip += p.vf * k;

      // El cursor aparta los pétalos con suavidad
      if (pointer.active) {
        var dx = p.x - pointer.x, dy = p.y - pointer.y;
        var d2 = dx * dx + dy * dy, R = 130;
        if (d2 < R * R && d2 > 1) {
          var d = Math.sqrt(d2), f = (1 - d / R) * 1.6;
          p.x += (dx / d) * f * k; p.y += (dy / d) * f * k;
          p.vr += (dx > 0 ? 0.0006 : -0.0006) * k;
        }
      }
      p.vr = Math.max(-0.03, Math.min(0.03, p.vr * 0.995));
      // amortigua el impulso de los pétalos lanzados
      p.vx += (0.05 - p.vx) * 0.004 * k;
      p.vy += (0.35 - p.vy) * 0.01 * k;

      if (p.life > 0) {
        p.life -= 0.0045 * k;
        if (p.life <= 0) { petals.splice(i, 1); continue; }
      }
      if (p.y > H + 30 || p.x < -60 || p.x > W + 60) {
        if (p.life > 0) { petals.splice(i, 1); continue; }
        var n = makePetal(false); n.color = p.color; petals[i] = n;
      }
    }
  }

  function drawFrame(dt) {
    ctx.clearRect(0, 0, W, H);
    if (dt) { step(dt); stepNodes(dt / 16.67); }
    drawNodes();
    for (var i = 0; i < petals.length; i++) drawPetal(petals[i]);
  }

  function loop(t) {
    var dt = last ? Math.min(48, t - last) : 16.67;
    last = t;
    drawFrame(dt);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduced.matches || document.hidden) return;
    running = true; last = 0; raf = requestAnimationFrame(loop);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  /* ---------- Interacción ---------- */
  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    if (finePointer.matches && !reduced.matches) {
      root.style.setProperty('--cx', e.clientX + 'px');
      root.style.setProperty('--cy', e.clientY + 'px');
      root.style.setProperty('--mx', (e.clientX / W).toFixed(3));
      root.style.setProperty('--my', (e.clientY / H).toFixed(3));
    }
  }, { passive: true });
  document.addEventListener('pointerleave', function () { pointer.active = false; });
  window.addEventListener('blur', function () { pointer.active = false; });

  // Clic o toque en una zona vacía: suelta unos pétalos
  document.addEventListener('pointerdown', function (e) {
    if (reduced.matches) return;
    if (e.target.closest('a, button, input, textarea, label, select, .project-card, .skill-panel, .contact-form')) return;
    for (var i = 0; i < 6; i++) {
      var p = makePetal(false, e.clientX, e.clientY);
      var ang = rand(0, Math.PI * 2), sp = rand(0.8, 2.2);
      p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp - 0.6;
      p.depth = 1; p.life = 1.6;
      petals.push(p);
    }
  });

  /* Pétalos que se lanzan desde un punto (lo usa el tulipán de entrada) */
  window.GardenBg = {
    burst: function (x, y, n, radial) {
      if (reduced.matches) return;
      for (var i = 0; i < (n || 18); i++) {
        var p = makePetal(false, x + rand(-40, 40), y + rand(-40, 40));
        var ang = radial ? rand(0, Math.PI * 2) : rand(-Math.PI, 0), sp = rand(1.5, radial ? 6 : 4.5);
        p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp;
        p.depth = 1; p.life = 2.2; p.size = rand(8, 15);
        petals.push(p);
      }
    },
    refresh: function () { readPalette(); if (!running) drawFrame(0); }
  };

  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  reduced.addEventListener('change', function () { if (reduced.matches) { stop(); drawFrame(0); } else start(); });
  new MutationObserver(function () { readPalette(); if (!running) drawFrame(0); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  var resizeTimer;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120); });

  readPalette();
  resize();
  start();
})();
