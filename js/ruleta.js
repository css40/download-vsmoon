/* ==========================================================================
   vmoon · ruleta de navegación
   Lee los enlaces de <nav id="navLinks"> y con ellos arma los gajos.
   Para cambiar el texto o el icono de un gajo, añade al enlace:
     data-rl-label="Texto"   data-rl-icon="🚀"
   ========================================================================== */
(function () {
  'use strict';

  var nav = document.getElementById('navLinks');
  var lanzador = document.getElementById('rlLanzador');
  if (!nav || !lanzador) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ICONOS = {
    '#mrpixel': '🦊',
    '#estudio': '🔥',
    '#funciones': '✨',
    '#instalacion': '💾',
    '#novedades': '🆕',
    '#dev': '🧑‍💻',
    'proyectos.html': '🗂️',
    'index.html': '🏠',
    '#pixelblade': '🗡️',
    '#proyectos': '🛠️',
    '#contacto': '✉️'
  };

  var items = Array.prototype.map.call(nav.querySelectorAll('a'), function (a) {
    var href = a.getAttribute('href') || '';
    var desc = a.hasAttribute('download') || a.classList.contains('btn');
    return {
      el: a,
      href: href,
      descarga: desc,
      label: a.getAttribute('data-rl-label') || a.textContent.trim(),
      icon: a.getAttribute('data-rl-icon') || (desc ? '⬇️' : (ICONOS[href] || '•'))
    };
  });

  var N = items.length;
  if (N < 2) return;
  var S = 360 / N;

  /* ---------- geometría (viewBox 520 x 540) ---------- */
  var C = 260, CY = 280, RI = 64, RO = 222, RL = 180;

  function pt(r, a) {
    var t = a * Math.PI / 180;
    return (C + r * Math.sin(t)).toFixed(2) + ' ' + (CY - r * Math.cos(t)).toFixed(2);
  }
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var defs = '', segs = '';
  items.forEach(function (it, i) {
    var a0 = i * S - S / 2, a1 = i * S + S / 2;
    defs += '<path id="rl-arco-' + i + '" d="M' + pt(RL, a0 + 3) + ' A' + RL + ' ' + RL + ' 0 0 1 ' + pt(RL, a1 - 3) + '"/>';
    segs +=
      '<g class="rl-seg' + (it.descarga ? ' rl-seg--desc' : '') + '">' +
        '<path d="M' + pt(RI, a0) + ' L' + pt(RO, a0) + ' A' + RO + ' ' + RO + ' 0 0 1 ' + pt(RO, a1) +
          ' L' + pt(RI, a1) + ' A' + RI + ' ' + RI + ' 0 0 0 ' + pt(RI, a0) + 'Z"/>' +
        '<g transform="rotate(' + (i * S) + ' ' + C + ' ' + CY + ')">' +
          '<text class="rl-ico" x="' + C + '" y="' + (CY - 122) + '" text-anchor="middle" dominant-baseline="central">' + esc(it.icon) + '</text>' +
        '</g>' +
        '<text class="rl-lbl"><textPath href="#rl-arco-' + i + '" startOffset="50%" text-anchor="middle">' + esc(it.label) + '</textPath></text>' +
      '</g>';
  });

  var circ = 2 * Math.PI * 233;
  var marcas = 72;
  var dash = '2 ' + (circ / marcas - 2).toFixed(2);

  var overlay = document.createElement('div');
  overlay.className = 'rl';
  overlay.id = 'rlOverlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Menú de navegación');
  overlay.innerHTML =
    '<button class="rl__cerrar" type="button" aria-label="Cerrar menú">' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>' +
    '</button>' +
    '<div class="rl__escena" tabindex="-1" aria-label="Ruleta de secciones">' +
      '<div class="rl__giro">' +
        '<svg class="rl__svg" viewBox="0 0 520 540" aria-hidden="true">' +
          '<defs>' + defs + '</defs>' +
          '<g class="rl-rueda">' +
            '<circle class="rl-bisel" cx="' + C + '" cy="' + CY + '" r="244"/>' +
            '<circle class="rl-marcas" cx="' + C + '" cy="' + CY + '" r="233" stroke-dasharray="' + dash + '"/>' +
            segs +
          '</g>' +
          '<g class="rl-hub">' +
            '<circle class="luna" cx="' + C + '" cy="' + CY + '" r="58"/>' +
            '<circle class="crater" cx="' + (C - 24) + '" cy="' + (CY - 20) + '" r="9"/>' +
            '<circle class="crater" cx="' + (C + 20) + '" cy="' + (CY - 28) + '" r="5"/>' +
            '<circle class="crater" cx="' + (C + 28) + '" cy="' + (CY + 14) + '" r="11"/>' +
            '<circle class="crater" cx="' + (C - 16) + '" cy="' + (CY + 30) + '" r="6"/>' +
            '<text x="' + C + '" y="' + (CY + 1) + '" text-anchor="middle" dominant-baseline="central">IR</text>' +
          '</g>' +
          '<polygon class="rl-puntero" points="244,4 276,4 260,52"/>' +
        '</svg>' +
      '</div>' +
    '</div>' +
    '<div class="rl__pie">' +
      '<p class="rl__nombre" aria-live="polite"></p>' +
      '<p class="rl__ayuda">Arrastra la rueda, toca un gajo o usa las flechas</p>' +
      '<button class="rl__girar" type="button">Girar al azar</button>' +
    '</div>';
  document.body.appendChild(overlay);

  var escena = overlay.querySelector('.rl__escena');
  var svg = overlay.querySelector('.rl__svg');
  var rueda = overlay.querySelector('.rl-rueda');
  var puntero = overlay.querySelector('.rl-puntero');
  var nombre = overlay.querySelector('.rl__nombre');
  var btnCerrar = overlay.querySelector('.rl__cerrar');
  var btnGirar = overlay.querySelector('.rl__girar');
  var segEls = overlay.querySelectorAll('.rl-seg');

  /* ---------- estado ---------- */
  var rot = 0, raf = 0, abierto = false, activo = -1, lastK = 0;
  var arrastre = false, ultimo = 0, movido = 0, vel = 0, inicio = null, foco = null;

  function idx() { return ((Math.round(-rot / S) % N) + N) % N; }
  function dur(ms) { return reduce ? 1 : ms; }
  function easeOut3(k) { return 1 - Math.pow(1 - k, 3); }
  function easeOut4(k) { return 1 - Math.pow(1 - k, 4); }

  function tic() {
    if (reduce || !puntero.animate) return;
    puntero.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-22deg)' }, { transform: 'rotate(0deg)' }],
      { duration: 130, easing: 'ease-out' }
    );
  }

  function paint() {
    rueda.setAttribute('transform', 'rotate(' + rot.toFixed(2) + ' ' + C + ' ' + CY + ')');
    var a = idx();
    if (a !== activo) {
      if (activo >= 0) segEls[activo].classList.remove('is-active');
      segEls[a].classList.add('is-active');
      nombre.textContent = items[a].label;
      activo = a;
    }
    var k = Math.floor((-rot + S / 2) / S);
    if (k !== lastK) { lastK = k; tic(); }
  }

  function anim(to, ms, done, ease) {
    cancelAnimationFrame(raf);
    var from = rot, t0 = performance.now();
    ease = ease || easeOut3;
    (function paso(t) {
      var k = Math.min(1, (t - t0) / ms);
      rot = from + (to - from) * ease(k);
      paint();
      if (k < 1) { raf = requestAnimationFrame(paso); }
      else if (done) { done(); }
    })(t0);
  }

  function girarA(i, ms, done) {
    var d = (((-i * S - rot) % 360) + 540) % 360 - 180;
    if (Math.abs(d) < 0.5) { if (done) done(); return; }
    anim(rot + d, ms, done);
  }

  /* ---------- ir a la sección ---------- */
  function irA(it) {
    cerrar();
    setTimeout(function () { it.el.click(); }, reduce ? 0 : 240);
  }
  function elegir(i) {
    girarA(i, dur(520), function () { irA(items[i]); });
  }

  /* ---------- abrir / cerrar ---------- */
  function seccionActual() {
    var mejor = 0;
    items.forEach(function (it, i) {
      if (it.href.charAt(0) !== '#') return;
      var t = document.querySelector(it.href);
      if (t && t.getBoundingClientRect().top <= window.innerHeight * 0.4) mejor = i;
    });
    return mejor;
  }

  function abrir() {
    if (abierto) return;
    abierto = true;
    foco = document.activeElement;
    var i0 = seccionActual();
    rot = -i0 * S - (reduce ? 0 : 360);
    activo = -1;
    paint();
    lastK = Math.floor((-rot + S / 2) / S);
    overlay.classList.add('is-open');
    lanzador.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
    anim(-i0 * S, dur(950), null, easeOut4);
    requestAnimationFrame(function () { escena.focus({ preventScroll: true }); });
  }

  function cerrar() {
    if (!abierto) return;
    abierto = false;
    cancelAnimationFrame(raf);
    overlay.classList.remove('is-open');
    lanzador.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    if (foco && foco.focus) foco.focus({ preventScroll: true });
  }

  /* ---------- arrastrar ---------- */
  function medir(e) {
    var r = svg.getBoundingClientRect(), k = r.width / 520;
    var dx = e.clientX - (r.left + C * k), dy = e.clientY - (r.top + CY * k);
    return { a: Math.atan2(dx, -dy) * 180 / Math.PI, d: Math.hypot(dx, dy) / k };
  }

  svg.addEventListener('pointerdown', function (e) {
    cancelAnimationFrame(raf);
    arrastre = true;
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('is-arrastrando');
    inicio = medir(e);
    ultimo = inicio.a;
    movido = 0;
    vel = 0;
  });

  svg.addEventListener('pointermove', function (e) {
    if (!arrastre) return;
    var c = medir(e);
    var d = c.a - ultimo;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    rot += d;
    vel = d;
    movido += Math.abs(d);
    ultimo = c.a;
    paint();
  });

  function soltar() {
    if (!arrastre) return;
    arrastre = false;
    svg.classList.remove('is-arrastrando');
    if (movido < 4) {
      if (inicio.d < RI) { irA(items[idx()]); return; }
      if (inicio.d > RO + 24) return;
      var a = (((inicio.a - rot) % 360) + 360) % 360;
      elegir(Math.round(a / S) % N);
    } else {
      anim(Math.round((rot + vel * 8) / S) * S, dur(650));
    }
  }
  svg.addEventListener('pointerup', soltar);
  svg.addEventListener('pointercancel', soltar);

  /* ---------- controles ---------- */
  lanzador.addEventListener('click', function () { abierto ? cerrar() : abrir(); });
  btnCerrar.addEventListener('click', cerrar);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) cerrar(); });
  btnGirar.addEventListener('click', function () {
    anim(Math.round((rot - (720 + Math.random() * 720)) / S) * S, dur(2600), null, easeOut4);
  });

  document.addEventListener('keydown', function (e) {
    if (!abierto) return;
    var k = e.key;
    if (k === 'Escape') {
      cerrar();
    } else if (k === 'ArrowRight' || k === 'ArrowDown') {
      e.preventDefault();
      girarA((idx() + 1) % N, dur(420));
    } else if (k === 'ArrowLeft' || k === 'ArrowUp') {
      e.preventDefault();
      girarA((idx() + N - 1) % N, dur(420));
    } else if ((k === 'Enter' || k === ' ') && document.activeElement === escena) {
      e.preventDefault();
      irA(items[idx()]);
    } else if (k === 'Tab') {
      e.preventDefault();
      var f = [escena, btnCerrar, btnGirar];
      var i = f.indexOf(document.activeElement);
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
})();
