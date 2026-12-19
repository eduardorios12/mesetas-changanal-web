/* Landing Mesetas Changanal: formulario de calificación por pasos, captura UTM, envío a /api/lead y redirección a /gracias. */
(function () {
  // ---- Medición: pega aquí los IDs cuando los tengas (vacío = desactivado) ----
  // WA: número que recibe los WhatsApp de la landing. PRUEBA: celular de Eduardo; volver a 56923768485 (ventas) al publicar.
  var CFG = { GA4: '', META_PIXEL: '4582547838681556', META_PIXEL_2: '3724160254424580', WA: '56923768485' };
  window.CHG = CFG;
  if (CFG.GA4) {
    var s = document.createElement('script'); s.async = 1; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CFG.GA4; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', CFG.GA4);
  }
  if (CFG.META_PIXEL) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', CFG.META_PIXEL); if (CFG.META_PIXEL_2) fbq('init', CFG.META_PIXEL_2); fbq('track', 'PageView');
  }
  window.track = function (name, data) {
    try { if (window.gtag) gtag('event', name, data || {}); } catch (e) {}
    try { if (window.fbq) fbq('trackCustom', name, data || {}); } catch (e) {}
    try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, data || {})); } catch (e) {}
  };
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-ev]'); if (a) track(a.dataset.ev); });

  // ---- UTM y origen (se guardan para el lead) ----
  var qs = new URLSearchParams(location.search), src = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach(function (k) { if (qs.get(k)) src[k] = qs.get(k); });
  try {
    var prev = JSON.parse(localStorage.getItem('chg_src') || '{}');
    if (Object.keys(src).length) { src.landing_at = new Date().toISOString(); localStorage.setItem('chg_src', JSON.stringify(src)); } else src = prev;
  } catch (e) {}
  src.referrer = document.referrer || '';

  // ---- WhatsApp con mensaje prellenado ----
  var waMsg = 'Hola, quiero conversar con un ejecutivo de Mesetas Changanal sobre los últimos 5 sitios.';
  document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + CFG.WA + '?text=' + encodeURIComponent(waMsg); });

  // ---- Formulario por pasos ----
  var form = document.getElementById('lead');
  if (form) {
    var steps = [].slice.call(form.querySelectorAll('.step')), bar = document.getElementById('bar'), cur = 0, started = false;
    var need = { 1: ['uso', 'plazo'], 2: ['pago', 'presupuesto'] };
    function show(i) {
      steps[cur].classList.remove('on'); cur = i; steps[cur].classList.add('on');
      bar.style.width = ((cur + 1) / steps.length * 100) + '%';
      var first = steps[cur].querySelector('input:not([type=radio]),select'); if (first && cur === 2 && window.innerWidth > 900) first.focus();
      track('form_paso', { paso: cur + 1 });
    }
    function ok(n) {
      var r = (need[n] || []).every(function (k) { return form.querySelector('input[name=' + k + ']:checked'); });
      form.querySelector('[data-err="' + n + '"]').classList.toggle('on', !r); return r;
    }
    form.addEventListener('change', function (e) {
      if (!started) { started = true; track('form_inicio'); }
      // avance automático cuando ambas preguntas del paso están respondidas
      var n = cur + 1;
      if (e.target.type === 'radio' && need[n] && need[n].every(function (k) { return form.querySelector('input[name=' + k + ']:checked'); })) {
        form.querySelector('[data-err="' + n + '"]').classList.remove('on');
        setTimeout(function () { if (cur === n - 1) show(n); }, 280);
      }
    });
    form.querySelectorAll('[data-next]').forEach(function (b) { b.onclick = function () { if (ok(cur + 1)) show(cur + 1); }; });
    form.querySelectorAll('[data-prev]').forEach(function (b) { b.onclick = function () { show(cur - 1); }; });
    var tel = form.telefono;
    tel.addEventListener('input', function () { tel.value = tel.value.replace(/[^\d ]/g, '').slice(0, 12); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = Object.fromEntries(new FormData(form).entries());
      var digits = (d.telefono || '').replace(/\D/g, '').replace(/^56/, '');
      var good = d.nombre && d.nombre.trim().length > 1 && /^9\d{8}$/.test(digits) && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || '') && form.acepta.checked;
      form.querySelector('[data-err="3"]').classList.toggle('on', !good);
      if (!good) return;
      d.telefono = '+56' + digits; d.acepta = true; d.origen = src; d.pagina = location.pathname;
      var btn = form.querySelector('[type=submit]'); btn.textContent = 'Enviando…'; form.classList.add('sending');
      var done = function (res) {
        var lead = Object.assign({}, d, res || {});
        try { sessionStorage.setItem('chg_lead', JSON.stringify(lead)); } catch (e) {}
        track('generate_lead', { temperatura: lead.temperatura || '', uso: d.uso, pago: d.pago });
        if (window.fbq) fbq('track', 'Lead');
        location.href = '/gracias?n=' + encodeURIComponent(d.nombre.split(' ')[0]);
      };
      var ctrl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { ctrl && ctrl.abort(); }, 9000);
      fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: ctrl && ctrl.signal })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) { clearTimeout(to); done(j); })
        .catch(function () { clearTimeout(to); done({ guardado: false }); });
    });
  }

  // ---- Video en ventana (no ocupa espacio en la página) ----
  var vm = document.getElementById('vm');
  function closeVideo() { if (!vm) return; vm.hidden = true; var v = vm.querySelector('video'); if (v) v.remove(); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-video]'); if (!a || !vm) return; e.preventDefault();
    vm.hidden = false;
    vm.querySelector('.vm-box').insertAdjacentHTML('beforeend', '<video controls autoplay playsinline poster="/img/landing/video/poster.jpg"><source src="/img/landing/video/por-que-changanal.mp4" type="video/mp4"></video>');
    track('video_play');
  });
  if (vm) vm.addEventListener('click', function (e) { if (e.target === vm || e.target.closest('.xm-x')) closeVideo(); });

  // ---- Galería ----
  var lb = document.getElementById('lb');
  if (lb) {
    var li = lb.querySelector('img');
    document.querySelectorAll('.gal img,.gal4 img').forEach(function (im) { im.addEventListener('click', function () { li.src = im.dataset.full || im.src; li.alt = im.alt; lb.classList.add('on'); }); });
    lb.addEventListener('click', function (e) { if (e.target !== li) lb.classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { lb.classList.remove('on'); closeVideo(); hideExit(); } });
  }

  // ---- CTA que acompaña: barra fija (escritorio) y barra inferior (móvil) al pasar el bloque principal ----
  var mbar = document.getElementById('mbar'), sbar = document.getElementById('sbar'), cta = document.querySelector('.hero2 .h2-cta');
  if (cta && 'IntersectionObserver' in window) {
    document.body.classList.add('has-mbar');
    new IntersectionObserver(function (es) { es.forEach(function (x) { var on = !x.isIntersecting && x.boundingClientRect.top < 0; mbar && mbar.classList.toggle('on', on); sbar && sbar.classList.toggle('on', on); }); }, { threshold: 0 }).observe(cta);
  }

  // ---- Intención de salida: una vez por sesión, nunca con el formulario abierto ----
  var xm = document.getElementById('xm'), armed = false, t0 = Date.now();
  function seen() { try { return sessionStorage.getItem('chg_exit') === '1'; } catch (e) { return armed; } }
  function showExit(why) {
    if (!xm || seen() || document.body.classList.contains('tf-open') || Date.now() - t0 < 5000) return;
    armed = true; try { sessionStorage.setItem('chg_exit', '1'); } catch (e) {}
    xm.hidden = false; track('salida_popup', { motivo: why });
  }
  function hideExit() { if (xm) xm.hidden = true; }
  window.hideExit = hideExit;
  if (xm) {
    xm.addEventListener('click', function (e) { if (e.target === xm || e.target.closest('.xm-x') || e.target.closest('[data-open-tf]') || e.target.closest('[data-wa]')) hideExit(); });
    // escritorio: el mouse sale por arriba (hacia las pestañas o el botón de cerrar)
    document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0) showExit('mouse'); });
    // móvil: subida rápida después de haber recorrido la página (gesto típico antes de salir)
    var lastY = scrollY, lastT = Date.now(), maxY = 0;
    addEventListener('scroll', function () {
      var y = scrollY, t = Date.now(); maxY = Math.max(maxY, y);
      if (innerWidth <= 900 && maxY > innerHeight * 1.5 && lastY - y > 160 && t - lastT < 300) showExit('scroll');
      lastY = y; lastT = t;
    }, { passive: true });
    // al volver a la pestaña después de irse un rato
    var hid = 0; document.addEventListener('visibilitychange', function () { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid > 15000) showExit('volvio'); });
  }
})();
