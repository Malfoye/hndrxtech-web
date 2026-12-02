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
