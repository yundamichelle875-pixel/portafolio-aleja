/* ==========================================================================
   main.js — Navegación, tema, interacciones y formulario de contacto
   Aleja Yunda · Portafolio
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function isReduced() { return reduceMotion.matches; }

  /* ---------------- Año del pie de página ---------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------------- Tema claro / nocturno ---------------- */
  var themeBtn = document.querySelector('.theme-toggle');
  var metaThemes = document.querySelectorAll('meta[name="theme-color"]');

  function applyTheme(theme, save) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo nocturno');
    }
    metaThemes.forEach(function (m) { m.setAttribute('content', theme === 'dark' ? '#1c1317' : '#fbf6f2'); });
    if (save) { try { localStorage.setItem('aleja-theme', theme); } catch (e) { /* almacenamiento no disponible */ } }
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      root.classList.add('theme-anim');
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
      setTimeout(function () { root.classList.remove('theme-anim'); }, 500);
    });
  }

  /* ---------------- Encabezado y menú móvil ---------------- */
  var header = document.querySelector('.site-header');
  var menuBtn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  // Barra flotante: se compacta al bajar y se oculta al hacer scroll hacia abajo;
  // reaparece en cuanto la persona sube.
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 12);
    var menuOpen = header.classList.contains('menu-open');
    if (!menuOpen && y > 480 && y > lastY + 4) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 480) header.classList.remove('is-hidden');
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });

  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('no-scroll', open);
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (mq) { if (mq.matches) setMenu(false); });
  }

  /* ---------------- Indicador de sección activa ---------------- */
  var navLinks = document.querySelectorAll('[data-nav]');
  var sections = Array.prototype.map.call(navLinks, function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var current = null;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) current = en.target.id;
      });
      navLinks.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + current;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- Animaciones de entrada ---------------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !isReduced()) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); revealer.unobserve(en.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { revealer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------- Bienvenida: la dalia florece ---------------- */
  var intro = document.getElementById('intro');
  var enterBtn = document.getElementById('intro-enter');
  var dahliaBox = document.getElementById('intro-dahlia');

  // Dibuja la dalia y la hace florecer
  if (intro && dahliaBox && window.Flora && !root.classList.contains('no-intro')) {
    dahliaBox.insertAdjacentHTML('beforeend', window.Flora.render('daliaReal', { prefix: 'iw' }));
    var flower = dahliaBox.querySelector('.flower');
    if (isReduced()) flower.classList.add('is-open');
    else requestAnimationFrame(function () { setTimeout(function () { flower.classList.add('is-open'); }, 350); });

    // Inclinación 3D de la dalia siguiendo el cursor
    intro.addEventListener('pointermove', function (e) {
      var r = intro.getBoundingClientRect();
      dahliaBox.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      dahliaBox.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
  }

  // El nombre aparece letra por letra
  document.querySelectorAll('.intro .split').forEach(function (el, w) {
    var text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split('').map(function (ch, i) {
      return '<span class="ch" aria-hidden="true" style="--l:' + (i + w * 6) + '">' + ch + '</span>';
    }).join('');
  });

  function finishIntro() {
    document.body.classList.remove('intro-active', 'intro-leaving');
    root.classList.add('no-intro');
    if (intro) intro.setAttribute('hidden', '');
  }

  if (!intro || root.classList.contains('no-intro')) {
    finishIntro();
  } else {
    if (enterBtn) enterBtn.addEventListener('click', enter);
    document.addEventListener('keydown', function (e) {
      if (!document.body.classList.contains('intro-active')) return;
      if (e.key === 'Escape' || (e.key === 'Enter' && document.activeElement !== enterBtn)) { e.preventDefault(); enter(); }
    });
    // El botón recibe el foco cuando ya terminó de aparecer
    setTimeout(function () { if (enterBtn) enterBtn.focus({ preventScroll: true }); }, isReduced() ? 0 : 2400);
  }

  // Al entrar siempre se llega a la portada (tu foto). Se quita cualquier #ancla
  // de la dirección para que el navegador no salte a otra sección.
  function toTop() { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
  if (intro && !root.classList.contains('no-intro')) {
    if (location.hash && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    toTop();
    window.addEventListener('load', toTop);
  }

  function goToTarget() { toTop(); focusHero(); }

  function enter() {
    if (document.body.classList.contains('intro-leaving')) return;
    toTop();
    if (isReduced()) { finishIntro(); goToTarget(); return; }
    document.body.classList.add('intro-leaving');
    // La dalia se abre hacia la pantalla y suelta sus pétalos
    var r = (dahliaBox || enterBtn).getBoundingClientRect();
    if (window.GardenBg) {
      window.GardenBg.burst(r.left + r.width / 2, r.top + r.height / 2, 34, true);
    }
    setTimeout(function () { finishIntro(); goToTarget(); }, 1700);
  }

  function focusHero() {
    var h = document.getElementById('hero-title');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  /* ---------------- Tarjetas con luz que sigue al cursor ---------------- */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.spot');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--x', (e.clientX - r.left) + 'px');
      card.style.setProperty('--y', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------------- Formulario de contacto (FormSubmit AJAX) ----------------
     El correo de destino está en el atributo action del formulario en
     index.html. Aquí se convierte a la URL AJAX de FormSubmit:
       https://formsubmit.co/CORREO  →  https://formsubmit.co/ajax/CORREO
     ------------------------------------------------------------------------ */
  var form = document.getElementById('contact-form');
  if (form) setupForm(form);

  function setupForm(form) {
    var status = document.getElementById('form-status');
    var submit = form.querySelector('.btn-submit');
    var label = submit.querySelector('.btn-label');
    var SUCCESS = 'Gracias por comunicarte conmigo ♡';
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var rules = {
      name: function (v) { return v.trim().length >= 2 ? '' : 'Escribe tu nombre.'; },
      email: function (v) { return EMAIL_RE.test(v.trim()) ? '' : 'Escribe un correo válido.'; },
      message: function (v) { return v.trim().length >= 10 ? '' : 'Tu mensaje debe tener al menos 10 caracteres.'; }
    };

    function check(field) {
      var rule = rules[field.name];
      if (!rule) return true;
      var msg = rule(field.value);
      var err = document.getElementById(field.id + '-err');
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) field.setAttribute('aria-describedby', field.id + '-err'); else field.removeAttribute('aria-describedby');
      if (err) err.textContent = msg;
      return !msg;
    }

    Object.keys(rules).forEach(function (name) {
      var f = form.elements[name];
      f.addEventListener('blur', function () { if (f.value) check(f); });
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    });

    function setStatus(type, text) {
      status.className = 'form-status' + (type ? ' is-' + type : '');
      status.textContent = text;
    }

    function setLoading(on) {
      submit.disabled = on;
      submit.classList.toggle('is-loading', on);
      label.textContent = on ? 'Enviando...' : 'Enviar mensaje';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('', '');

      var ok = true, firstBad = null;
      Object.keys(rules).forEach(function (name) {
        var f = form.elements[name];
        if (!check(f)) { ok = false; firstBad = firstBad || f; }
      });
      if (!ok) { firstBad.focus(); return; }

      // Campo trampa lleno → probablemente un bot: no se envía nada.
      if (form.elements._honey.value) { form.reset(); return; }

      // Abierto como archivo local (doble clic): el servicio de correo no acepta envíos desde ahí
      if (location.protocol === 'file:') {
        setStatus('error', 'Para enviar mensajes abre el portafolio publicado en internet (o con Live Server).');
        return;
      }

      var action = form.getAttribute('action') || '';
      if (/tucorreo@ejemplo\.com/i.test(action)) {
        setStatus('error', 'El formulario aún no está configurado. Escríbeme directamente por correo mientras tanto.');
        return;
      }
      var endpoint = action.replace('formsubmit.co/', 'formsubmit.co/ajax/').replace('/ajax/ajax/', '/ajax/');

      var subject = form.elements.subject.value.trim();
      var payload = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: subject || 'Sin asunto',
        message: form.elements.message.value.trim(),
        _subject: 'Portafolio · ' + (subject || 'Nuevo mensaje de ' + form.elements.name.value.trim()),
        _template: 'table',
        _captcha: 'false'
      };

      setLoading(true);
      var controller = 'AbortController' in window ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (r) {
          // FormSubmit responde { success: "true" } (texto) cuando el envío fue aceptado.
          var success = r.ok && (r.data.success === true || r.data.success === 'true');
          if (success) {
            form.reset();
            form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
            setStatus('success', SUCCESS);
          } else {
            setStatus('error', 'No fue posible enviar tu mensaje. Inténtalo de nuevo en unos minutos.');
          }
        })
        .catch(function () {
          setStatus('error', 'No fue posible enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo.');
        })
        .then(function () {
          if (timer) clearTimeout(timer);
          setLoading(false);
        });
    });
  }
})();
