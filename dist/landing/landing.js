/* Landing Mesetas Changanal: formulario de calificación por pasos, captura UTM, envío a /api/lead y redirección a /gracias. */
(function () {
  // ---- Medición: pega aquí los IDs cuando los tengas (vacío = desactivado) ----
  var CFG = { GA4: '', META_PIXEL: '', WA: '56923768485' };
  window.CHG = CFG;
  if (CFG.GA4) {
    var s = document.createElement('script'); s.async = 1; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CFG.GA4; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', CFG.GA4);
  }
  if (CFG.META_PIXEL) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', CFG.META_PIXEL); fbq('track', 'PageView');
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
  var waMsg = 'Hola, vi la página de Mesetas Changanal y quiero información de los últimos 5 sitios.';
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

  // ---- Video bajo demanda ----
  var vb = document.getElementById('vbox');
  if (vb) vb.addEventListener('click', function () {
    if (vb.querySelector('video')) return;
    vb.innerHTML = '<video controls autoplay playsinline poster="/img/landing/video/poster.jpg"><source src="/img/landing/video/por-que-changanal.mp4" type="video/mp4"></video>';
    track('video_play');
  });

  // ---- Galería ----
  var lb = document.getElementById('lb');
  if (lb) {
    var li = lb.querySelector('img');
    document.querySelectorAll('.gal img').forEach(function (im) { im.addEventListener('click', function () { li.src = im.dataset.full || im.src; li.alt = im.alt; lb.classList.add('on'); }); });
    lb.addEventListener('click', function (e) { if (e.target !== li) lb.classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });
  }

  // ---- Barra fija en móvil: aparece cuando el formulario sale de la vista ----
  var mbar = document.getElementById('mbar'), card = document.getElementById('agenda');
  if (mbar && card && 'IntersectionObserver' in window) {
    document.body.classList.add('has-mbar');
    var hero = document.querySelector('.hero');
    var vis = { hero: true, card: false };
    var upd = function () { mbar.classList.toggle('on', !vis.hero && !vis.card); };
    new IntersectionObserver(function (es) { es.forEach(function (x) { vis[x.target === card ? 'card' : 'hero'] = x.isIntersecting; }); upd(); }).observe(card);
    new IntersectionObserver(function (es) { es.forEach(function (x) { vis.hero = x.isIntersecting; }); upd(); }, { threshold: .15 }).observe(hero.querySelector('h1'));
  }
})();
