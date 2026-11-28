/* ==========================================================================
   vmoon · modo navideño (árbol, nieve, luces…) + contador de visitantes
   (el contador está al final del archivo y funciona todo el año)

   Va en el <head> (sin defer) para que la clase "navidad" se ponga antes de
   pintar la página y no haya parpadeo.

   ► Cambia las fechas aquí:  [mes, día]. Fuera de ese rango la web vuelve sola
     a la normalidad.
   ► Para probar: añade ?navidad=1 (encender) o ?navidad=0 (apagar) a la URL.
   ========================================================================== */
(function () {
  'use strict';

  var DESDE = [11, 15];   // 15 de noviembre
  var HASTA = [1, 7];     // 7 de enero
  var CLAVE = 'vmoon-navidad';

  /* ---------- ¿toca Navidad? ---------- */
  var hoy = new Date();
  var mmdd = (hoy.getMonth() + 1) * 100 + hoy.getDate();
  var desde = DESDE[0] * 100 + DESDE[1];
  var hasta = HASTA[0] * 100 + HASTA[1];
  var enTemporada = desde <= hasta ? (mmdd >= desde && mmdd <= hasta) : (mmdd >= desde || mmdd <= hasta);
  var temporada = hoy.getMonth() >= 5 ? hoy.getFullYear() : hoy.getFullYear() - 1;
  var llave = CLAVE + '-' + temporada;

  function leer() { try { return localStorage.getItem(llave); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(llave, v); } catch (e) {} }

  try {
    var p = new URLSearchParams(location.search).get('navidad');
    if (p === '1') guardar('on');
    else if (p === '0') guardar('off');
  } catch (e) {}

  var pref = leer();
  var activo = pref === 'on' ? true : pref === 'off' ? false : enTemporada;
  if (!activo && !enTemporada) return;

  if (activo) document.documentElement.classList.add('navidad');

  /* ---------- piezas ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORES = ['#e0706d', '#f0c75e', '#7fc08f', '#7fb2e5'];

  var FRASES = [
    '¡Feliz Navidad! 🎄 Hoy compilo con gorro',
    'Santa dejó un commit bajo el árbol 🎁',
    'Nieva en pixeles ❄ ¡Abrígate y a programar!',
    'Mi regalo: cero errores en tu código 🎁',
    'Ho, ho, ho… ¿ya hiciste tu pomodoro? 🍅'
  ];

  /* gorro de Santa en pixel art (cuadrícula 16 x 11) */
  var GORRO =
    '<rect x="9" y="2" width="3" height="1" fill="#d9534f"/>' +
    '<rect x="7" y="3" width="5" height="1" fill="#d9534f"/>' +
    '<rect x="6" y="4" width="7" height="1" fill="#d9534f"/>' +
    '<rect x="5" y="5" width="8" height="1" fill="#d9534f"/>' +
    '<rect x="4" y="6" width="10" height="1" fill="#d9534f"/>' +
    '<rect x="3" y="7" width="11" height="1" fill="#d9534f"/>' +
    '<rect x="11" y="4" width="2" height="1" fill="#a93f3c"/>' +
    '<rect x="11" y="5" width="2" height="1" fill="#a93f3c"/>' +
    '<rect x="12" y="6" width="2" height="2" fill="#a93f3c"/>' +
    '<rect x="11" y="0" width="4" height="3" fill="#f4f7fb"/>' +
    '<rect x="1" y="8" width="14" height="3" fill="#f4f7fb"/>' +
    '<rect x="1" y="10" width="14" height="1" fill="#cdd6e4"/>';


  /* árbol de Navidad en pixel art, con luces que parpadean y regalos debajo (cuadrícula 44 x 44) */
  function arbolSVG() {
    var cx = 22, s = '', n = 0;
    var cols = ['#e0706d', '#f0c75e', '#7fc08f', '#7fb2e5'];
    var pisos = [[6, 7, 2], [11, 8, 6], [17, 9, 10], [24, 9, 14]];

    function rect(x, y, w, h, c, extra) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"' + (extra || '') + '/>';
    }

    /* tronco */
    s += rect(20, 33, 4, 11, '#7a4a2a') + rect(20, 33, 1, 11, '#8f5a35') + rect(23, 33, 1, 11, '#5e3820');

    /* pisos, de abajo hacia arriba para que el de arriba tape al de abajo */
    for (var i = pisos.length - 1; i >= 0; i--) {
      var t = pisos[i];
      for (var r = 0; r < t[1]; r++) {
        var w = t[2] + 2 * r, x = cx - w / 2, y = t[0] + r;
        s += rect(x, y, w, 1, '#2f7d4f') + rect(x, y, 2, 1, '#46a86b') + rect(x + w - 2, y, 2, 1, '#1f5c3a');
      }
    }

    /* estrella */
    s += rect(21, 0, 2, 2, '#f2c14e') + rect(19, 2, 6, 2, '#f2c14e') + rect(20, 4, 4, 1, '#f2c14e') +
         rect(21, 5, 2, 1, '#d9a93a') + rect(21, 2, 2, 1, '#fff6d6');

    /* bolas */
    [[20, 10, 0], [24, 16, 1], [18, 21, 3], [27, 22, 0], [15, 28, 1], [24, 29, 3]].forEach(function (b) {
      s += rect(b[0], b[1], 2, 2, cols[b[2]]) + rect(b[0], b[1], 1, 1, '#ffffff', ' fill-opacity=".55"');
    });

    /* luces: parpadean por turnos */
    pisos.forEach(function (t) {
      for (var r = 1; r < t[1]; r += 2) {
        var w = t[2] + 2 * r, y = t[0] + r;
        [cx - w / 2 + 1, cx + w / 2 - 2].forEach(function (x) {
          s += rect(x, y, 1, 1, cols[n % 4], ' class="nv-luz" style="animation-delay:' + ((n % 4) * 0.4) + 's"');
          n++;
        });
      }
    });

    /* regalos */
    [[5, 36, 8, 8, '#d9534f', '#f0c75e'], [14, 39, 6, 5, '#4f9d69', '#f4f7fb'],
     [25, 37, 7, 7, '#5b8dd6', '#f0c75e'], [33, 40, 7, 4, '#b86fb0', '#f4f7fb']].forEach(function (g) {
      var x = g[0], y = g[1], w = g[2], h = g[3];
      s += rect(x, y, w, h, g[4]) +
           rect(x + Math.floor((w - 2) / 2), y, 2, h, g[5]) +
           rect(x, y + Math.floor((h - 2) / 2), w, 2, g[5]) +
           rect(x + Math.floor(w / 2) - 2, y - 1, 2, 1, g[5]) +
           rect(x + Math.floor(w / 2), y - 1, 2, 1, g[5]);
    });

    return '<svg viewBox="0 0 44 44" shape-rendering="crispEdges" aria-hidden="true">' + s + '</svg>';
  }

  function nieve() {
    if (reduce) return;
    var c = document.createElement('canvas');
    c.className = 'nv-nieve';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var g = c.getContext('2d');
    var W = 0, H = 0, copos = [], ultimo = 0;

    function nuevo(arriba) {
      var t = 2 + Math.floor(Math.random() * 3);
      return {
        x: Math.random() * W,
        y: arriba ? -t * 2 : Math.random() * H,
        t: t,
        v: 25 + t * 10 + Math.random() * 20,
        f: Math.random() * 6.28,
        a: 0.55 + Math.random() * 0.4
      };
    }
    function medir() {
      W = c.width = window.innerWidth;
      H = c.height = window.innerHeight;
      var n = Math.max(30, Math.min(110, Math.round(W / 14)));
      while (copos.length < n) copos.push(nuevo(false));
      copos.length = n;
    }
    function paso(t) {
      var dt = Math.min(0.05, (t - ultimo) / 1000 || 0);
      ultimo = t;
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#f4f7fb';
      for (var i = 0; i < copos.length; i++) {
        var p = copos[i];
        p.y += p.v * dt;
        p.f += dt;
        p.x += Math.sin(p.f) * 12 * dt;
        if (p.y > H + 4) copos[i] = p = nuevo(true);
        g.globalAlpha = p.a;
        g.fillRect(Math.round(p.x), Math.round(p.y), p.t, p.t);
      }
      requestAnimationFrame(paso);
    }
    medir();
    window.addEventListener('resize', medir);
    requestAnimationFrame(paso);
  }

  function boton() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'nv-toggle' + (activo ? ' is-on' : '');
    b.setAttribute('aria-pressed', activo ? 'true' : 'false');
    var txt = activo ? 'Quitar el modo navideño' : 'Poner el modo navideño';
    b.setAttribute('aria-label', txt);
    b.title = txt;
    b.innerHTML = '<span aria-hidden="true">❄️</span>';
    b.addEventListener('click', function () {
      guardar(activo ? 'off' : 'on');
      location.reload();
    });
    var l = document.getElementById('rlLanzador');
    var h = document.getElementById('nav');
    if (l && l.parentNode) l.parentNode.insertBefore(b, l);
    else if (h) h.appendChild(b);
  }

  function decorar() {
    /* guirnalda bajo la barra */
    var nav = document.getElementById('nav');
    if (nav) nav.insertAdjacentHTML('beforeend', '<div class="nv-guirnalda" aria-hidden="true"></div>');

    /* gorro en el logo */
    var logo = document.querySelector('.nav .logo');
    if (logo) {
      logo.insertAdjacentHTML('beforeend',
        '<span class="nv-gorro" aria-hidden="true"><svg viewBox="0 0 16 11" shape-rendering="crispEdges">' + GORRO + '</svg></span>');
    }

    /* gorro en la foto del desarrollador (esquina superior izquierda del marco) */
    var foto = document.querySelector('.dev__foto');
    if (foto) {
      foto.insertAdjacentHTML('beforeend',
        '<span class="nv-gorro nv-gorro--dev" aria-hidden="true"><svg viewBox="0 0 16 11" shape-rendering="crispEdges">' + GORRO + '</svg></span>');
    }

    /* etiqueta junto a la versión */
    var chip = document.querySelector('.hero__texto .chip');
    if (chip) chip.insertAdjacentHTML('afterend', '<p class="chip nv-chip">🎄 Edición navideña</p>');

    /* frases navideñas de Mr. Pixel (se mezclan después de la primera) */
    var base = window.FRASES_PIXEL_PAGINA || (typeof FRASES_PIXEL !== 'undefined' ? FRASES_PIXEL : null);
    if (base && base.length) {
      window.FRASES_PIXEL_PAGINA = [base[0]].concat(FRASES, base.slice(1));
    }

    /* ruleta: luces en el borde y gorro en la luna del centro */
    var rueda = document.querySelector('#rlOverlay .rl-rueda');
    if (rueda) {
      var C = 260, CY = 280, R = 233, luces = '';
      for (var i = 0; i < 48; i++) {
        var a = i * 7.5, t = a * Math.PI / 180;
        var x = C + R * Math.sin(t), y = CY - R * Math.cos(t);
        luces += '<rect class="nv-luz" x="' + (x - 4.5).toFixed(1) + '" y="' + (y - 4.5).toFixed(1) +
          '" width="9" height="9" fill="' + COLORES[i % 4] + '" transform="rotate(' + a + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) +
          ')" style="animation-delay:' + ((i % 4) * 0.4) + 's"/>';
      }
      var marcas = rueda.querySelector('.rl-marcas');
      if (marcas) marcas.insertAdjacentHTML('afterend', '<g class="nv-luces">' + luces + '</g>');
    }
    var hub = document.querySelector('#rlOverlay .rl-hub');
    if (hub) {
      hub.insertAdjacentHTML('beforeend',
        '<g class="nv-gorro-hub" shape-rendering="crispEdges" transform="translate(226 240) rotate(-38) translate(-30 -46) scale(4.2)">' + GORRO + '</g>');
    }

    /* árbol con regalos, de pie sobre la nieve del pie de página */
    var pie = document.querySelector('.pie');
    if (pie) {
      pie.insertAdjacentHTML('beforebegin',
        '<div class="nv-rincon"><button type="button" class="nv-arbol" aria-label="Árbol de Navidad. Púlsalo para un mensaje de Mr. Pixel">' +
        arbolSVG() + '</button></div>');
      var arbol = document.querySelector('.nv-arbol');
      if (arbol) arbol.addEventListener('click', function () {
        var f = FRASES[Math.floor(Math.random() * FRASES.length)];
        if (typeof aviso === 'function') aviso(f);
      });
    }

    if (!reduce) nieve();
  }

  function arrancar() {
    boton();
    if (activo) decorar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();

/* ==========================================================================
   Contador de visitantes (funciona todo el año, también fuera de Navidad)
   Cuenta cada navegador una sola vez y usa el servicio gratuito Abacus
   (https://abacus.jasoncameron.dev). Si el servicio no responde, el contador
   simplemente no se muestra y la página sigue normal.
   ► Para empezar de cero, cambia CLAVE por otro nombre.
   ► En local (file:// o localhost) solo LEE el número, no suma visitas
     (si aún no existe, muestra 0).
   ► Para ver cómo queda sin conexión: añade ?contador=demo a la URL.
   ========================================================================== */
(function () {
  'use strict';

  var BASE = 'https://abacus.jasoncameron.dev';
  var CLAVE = 'css40-vmoon/visitantes';   // espacio/nombre del contador
  var MARCA = 'vmoon-visitante';          // recuerda que este navegador ya fue contado

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var local = location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname);

  function pedir(op) {
    return fetch(BASE + '/' + op + '/' + CLAVE).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
  }

  function mostrar(n) {
    var col = document.querySelector('.pie__grid > div');
    if (!col || !isFinite(n)) return;
    var p = document.createElement('p');
    p.className = 'pie__peq nv-contador';
    var num = document.createElement('b');
    var txt = document.createElement('span');
    p.appendChild(document.createTextNode('👥 '));
    p.appendChild(num);
    p.appendChild(txt);
    col.appendChild(p);

    txt.textContent = n === 1 ? ' visitante' : ' visitantes';
    function poner(v) { num.textContent = Math.round(v).toLocaleString('es'); }
    if (reduce || n < 2) { poner(n); return; }
    var t0 = performance.now(), dur = 900;
    (function paso(t) {
      var k = Math.min(1, (t - t0) / dur);
      poner(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }

  function arrancar() {
    var demo = false;
    try { demo = new URLSearchParams(location.search).get('contador') === 'demo'; } catch (e) {}
    if (demo) { mostrar(1234); return; }

    var visto = false;
    try { visto = !!localStorage.getItem(MARCA); } catch (e) {}

    var p;
    if (local) p = pedir('get').catch(function () { return { value: 0 }; });
    else if (visto) p = pedir('get').catch(function () { return pedir('hit'); });
    else p = pedir('hit');

    p.then(function (d) {
      if (!visto && !local) { try { localStorage.setItem(MARCA, '1'); } catch (e) {} }
      mostrar(Number(d.value));
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
