// Viter Medical: menú móvil, animaciones y formulario de cotización
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
  }

  // Aparición suave al hacer scroll y contadores
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = document.querySelectorAll('[data-rv]');
  function count(el) {
    var end = +el.getAttribute('data-count'), t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        var c = e.target.querySelector('[data-count]');
        if (c) count(c);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }


  // ===== Interacción y movimiento =====
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;

  // Barra de progreso y encabezado al hacer scroll
  var head = document.querySelector('.site-header'), bar = document.querySelector('.sprog'), ticking = false;
  function onScroll() {
    ticking = false;
    var h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    if (head) head.classList.toggle('scrolled', scrollY > 10);
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Paralaje suave en el hero
  var art = document.querySelector('.hero-art');
  if (art && fine && !reduce) {
    document.querySelector('.hero').addEventListener('mousemove', function (e) {
      art.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3));
      art.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3));
    });
  }

  // Inclinación 3D en tarjetas
  if (fine && !reduce) {
    document.querySelectorAll('.dcard, .atile, .bcard').forEach(function (c) {
      c.classList.add('tilt');
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 10 + 'deg');
        c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg');
      });
      c.addEventListener('mouseleave', function () { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
    });
  }

  // Ecosistema: líneas animadas entre fabricantes, Viter e instituciones
  var eco = document.querySelector('.eco');
  if (eco) {
    var svg = eco.querySelector('.eco-lines'), core = eco.querySelector('.eco-core'), NS = 'http://www.w3.org/2000/svg';
    var nodes = [].slice.call(eco.querySelectorAll('.eco-n'));
    var drawEco = function () {
      var o = eco.getBoundingClientRect(), c = core.getBoundingClientRect();
      var cx = c.left + c.width / 2 - o.left, cy = c.top + c.height / 2 - o.top, rad = c.width / 2;
      svg.innerHTML = '';
      nodes.forEach(function (n, k) {
        var r = n.getBoundingClientRect(), left = n.closest('.eco-l');
        var nx = r.left + r.width / 2 - o.left, ny = r.top + r.height / 2 - o.top, d;
        var horiz = Math.abs(nx - cx) > Math.abs(ny - cy) * 1.2;
        if (horiz) {
          var x1 = left ? r.right - o.left : cx + rad, y1 = left ? ny : cy, x2 = left ? cx - rad : r.left - o.left, y2 = left ? cy : ny, m = (x1 + x2) / 2;
          d = 'M' + x1 + ' ' + y1 + 'C' + m + ' ' + y1 + ' ' + m + ' ' + y2 + ' ' + x2 + ' ' + y2;
        } else {
          var a = left ? [nx, r.bottom - o.top, cx, cy - rad] : [cx, eco.querySelector('.eco-hub').getBoundingClientRect().bottom - o.top + 6, nx, r.top - o.top], my = (a[1] + a[3]) / 2;
          d = 'M' + a[0] + ' ' + a[1] + 'C' + a[0] + ' ' + my + ' ' + a[2] + ' ' + my + ' ' + a[2] + ' ' + a[3];
        }
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.id = 'ep' + k; svg.appendChild(p);
        if (!reduce) {
          var dot = document.createElementNS(NS, 'circle'), am = document.createElementNS(NS, 'animateMotion'), mp = document.createElementNS(NS, 'mpath');
          dot.setAttribute('r', 3.2);
          am.setAttribute('dur', (2.2 + (k % 3) * .4) + 's'); am.setAttribute('repeatCount', 'indefinite'); am.setAttribute('begin', (-k * .37) + 's');
          mp.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#ep' + k); mp.setAttribute('href', '#ep' + k);
          am.appendChild(mp); dot.appendChild(am); svg.appendChild(dot);
        }
        n._p = [p, p.nextSibling && p.nextSibling.tagName === 'circle' ? p.nextSibling : null];
      });
    };
    var hi = function (n) {
      svg.classList.toggle('dim', !!n);
      nodes.forEach(function (m) { m.classList.toggle('on', m === n); (m._p || []).forEach(function (e) { if (e) e.classList.toggle('on', m === n); }); });
    };
    nodes.forEach(function (n) {
      n.addEventListener('mouseenter', function () { hi(n); });
      n.addEventListener('focus', function () { hi(n); });
      n.addEventListener('mouseleave', function () { hi(null); });
      n.addEventListener('blur', function () { hi(null); });
    });
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawEco, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawEco);
    addEventListener('load', drawEco); drawEco();
    eco.addEventListener('transitionend', function (e) { if (e.target === eco) drawEco(); });
  }

  // Proceso interactivo (avanza solo mientras está a la vista)
  document.querySelectorAll('[data-proc]').forEach(function (pr) {
    var tabs = [].slice.call(pr.querySelectorAll('[role=tab]')), panels = pr.querySelectorAll('[role=tabpanel]'), fill = pr.querySelector('.proc-bar i');
    var cur = 0, timer = null, user = false, vis = false;
    function go(i, focus) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); t.tabIndex = k === cur ? 0 : -1;
        t.parentNode.classList.toggle('done', k < cur);
        panels[k].hidden = k !== cur;
      });
      fill.style.width = ((cur + 1) / tabs.length * 100) + '%';
      if (focus) tabs[cur].focus();
      var nav = pr.querySelector('.proc-nav');
      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: tabs[cur].parentNode.offsetLeft - 8, behavior: reduce ? 'auto' : 'smooth' });
    }
    function play() { clearInterval(timer); if (!user && vis && !reduce) timer = setInterval(function () { go(cur + 1); }, 4200); }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { user = true; clearInterval(timer); go(k); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); user = true; clearInterval(timer); go(cur + d, true); }
      });
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; vis ? play() : clearInterval(timer); }, { threshold: .4 }).observe(pr);
    go(0);
  });

  // Filtro de productos por área (con animación de reacomodo)
  document.querySelectorAll('.fchips').forEach(function (bar) {
    var grid = bar.nextElementSibling;
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.fchip'); if (!b) return;
      bar.querySelectorAll('.fchip').forEach(function (c) { c.classList.toggle('on', c === b); });
      var f = b.getAttribute('data-f'), items = [].slice.call(grid.querySelectorAll('.gitem'));
      var before = new Map(); items.forEach(function (it) { if (!it.classList.contains('off')) before.set(it, it.getBoundingClientRect()); });
      items.forEach(function (it) { it.classList.toggle('off', !!f && (' ' + it.getAttribute('data-a') + ' ').indexOf(' ' + f + ' ') < 0); it.classList.add('in'); });
      if (reduce || !grid.animate) return;
      items.forEach(function (it) {
        if (it.classList.contains('off')) return;
        var a = before.get(it), r = it.getBoundingClientRect();
        if (a) it.animate([{ transform: 'translate(' + (a.left - r.left) + 'px,' + (a.top - r.top) + 'px)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
        else it.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
      });
    });
  });

  // Vista rápida de producto
  var qv = document.querySelector('.qv');
  if (qv && qv.showModal) {
    var AN = { 'consulta-externa': 'Consulta Externa', urgencias: 'Urgencias', hospitalizacion: 'Hospitalización', ceye: 'CEYE', quirofanos: 'Quirófanos' };
    var chk = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>';
    var waf = document.querySelector('.wa-float'), num = waf && (waf.getAttribute('href').match(/wa\.me\/(\d+)/) || [])[1];
    var qimg = qv.querySelector('.qv-img');
    document.addEventListener('click', function (e) {
      var card = e.target.closest('.gcard'); if (!card || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var it = card.parentNode, im = card.querySelector('img:not(.glogo)'), lg = card.querySelector('.glogo'), name = card.querySelector('.gtag').textContent;
      qimg.classList.remove('zoom');
      qimg.querySelector('img').src = im.currentSrc || im.src; qimg.querySelector('img').alt = im.alt;
      qv.querySelector('.qv-logo').src = lg.src; qv.querySelector('.qv-logo').alt = lg.alt;
      qv.querySelector('h3').textContent = name;
      qv.querySelector('.qv-areas').innerHTML = (it.getAttribute('data-a') || '').split(' ').filter(Boolean).map(function (a) { return '<li>' + chk + AN[a] + '</li>'; }).join('');
      var fi = it.querySelector('.ficha'); qv.querySelector('.qv-ficha').href = fi ? fi.getAttribute('href') : 'contacto.html#cotizar';
      if (num) qv.querySelector('.qv-wa').href = 'https://wa.me/' + num + '?text=' + encodeURIComponent('Hola, me interesa información de: ' + name + ' (' + lg.alt + ')');
      qv.querySelector('.qv-brand').href = card.getAttribute('href');
      qv.showModal();
    });
    qv.addEventListener('click', function (e) { if (e.target === qv || e.target.closest('.qv-x')) qv.close(); });
    qimg.addEventListener('click', function (e) {
      if (reduce) return;
      var r = qimg.getBoundingClientRect(), i = qimg.querySelector('img');
      i.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
      qimg.classList.toggle('zoom');
    });
    qimg.addEventListener('mousemove', function (e) {
      if (!qimg.classList.contains('zoom')) return;
      var r = qimg.getBoundingClientRect();
      qimg.querySelector('img').style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    });
  }

  // Mapa de cobertura
  var info = document.querySelector('.tm-info');
  if (info) {
    var show = function (t) {
      document.querySelectorAll('.tmap .tm').forEach(function (x) { x.classList.toggle('sel', x === t); });
      info.innerHTML = '<b></b><span></span>'; info.firstChild.textContent = t.getAttribute('data-n'); info.lastChild.textContent = t.getAttribute('data-i');
    };
    document.querySelectorAll('.tmap .tm').forEach(function (t) {
      t.addEventListener('mouseenter', function () { show(t); });
      t.addEventListener('focus', function () { show(t); });
      t.addEventListener('click', function () { show(t); });
    });
  }

  var form = document.getElementById('cotizar');
  if (!form) return;

  // Preselecciona la marca si viene de una página de marca (?marca=steris)
  try {
    var m = new URLSearchParams(location.search).get('marca');
    if (m) {
      var sel = form.querySelector('select[name=marca]');
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value.toLowerCase().replace(/\s+/g, '-') === m) sel.selectedIndex = i;
      }
    }
    var a = new URLSearchParams(location.search).get('area');
    var names = { 'consulta-externa': 'Consulta Externa', urgencias: 'Urgencias', hospitalizacion: 'Hospitalización', ceye: 'CEYE', quirofanos: 'Quirófanos' };
    if (a && names[a]) form.querySelector('textarea[name=mensaje]').value = 'Equipo para el área de ' + names[a] + ': ';
    // Solicitud de ficha técnica (?ficha=Nombre) o investigación de mercado (?tipo=mercado)
    var q = new URLSearchParams(location.search), tipo = form.querySelector('select[name=tipo]');
    var fi = q.get('ficha');
    if (fi) { tipo.value = 'Ficha técnica'; form.querySelector('textarea[name=mensaje]').value = 'Solicito la ficha técnica de: ' + fi; }
    if (q.get('tipo') === 'mercado') tipo.value = 'Investigación de mercado';
  } catch (e) {}

  var msg = form.querySelector('.form-msg');
  var submit = form.querySelector('button[type=submit]');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!form.checkValidity()) {
      msg.className = 'form-msg err';
      msg.textContent = 'Por favor complete los campos obligatorios y acepte el aviso de privacidad.';
      var bad = form.querySelector(':invalid'); if (bad) bad.focus();
      return;
    }
    var hp = form.querySelector('[name=botcheck]');
    if (hp && hp.checked) return;
    var d = new FormData(form);
    // Con WEB3FORMS_KEY configurada en build.py, el <form> lleva data-endpoint y se envía por correo.
    var endpoint = form.getAttribute('data-endpoint');
    if (endpoint) {
      d.delete('botcheck');
      submit.disabled = true;
      msg.className = 'form-msg';
      msg.textContent = 'Enviando…';
      fetch(endpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.success === false) throw new Error(); }); })
        .then(function () {
          form.reset();
          msg.className = 'form-msg ok';
          msg.textContent = 'Gracias. Recibimos su solicitud y un asesor le contactará pronto.';
        })
        .catch(function () {
          msg.className = 'form-msg err';
          msg.textContent = 'No se pudo enviar. Escríbanos a ' + form.dataset.email + '.';
        })
        .then(function () { submit.disabled = false; });
      return;
    }
    // Sin servicio configurado: abre el correo del usuario con los datos llenos.
    var body = 'Nombre: ' + d.get('nombre') + '\nInstitución: ' + d.get('institucion') +
      '\nCorreo: ' + d.get('correo') + '\nTeléfono: ' + (d.get('telefono') || '') +
      '\nTipo de solicitud: ' + (d.get('tipo') || '') + '\nMarca de interés: ' + (d.get('marca') || '') + '\n\n' + d.get('mensaje');
    location.href = 'mailto:' + form.dataset.email + '?subject=' +
      encodeURIComponent((d.get('tipo') || 'Solicitud') + ' - ' + d.get('institucion')) +
      '&body=' + encodeURIComponent(body);
    msg.className = 'form-msg ok';
    msg.textContent = 'Abrimos su aplicación de correo con la solicitud lista para enviar.';
  });
})();
