/* Formulario conversacional tipo Typeform: una pregunta por pantalla, con árbol de decisión. */
(function () {
  var root = document.getElementById('tf'); if (!root) return;
  var IMG = '/img/landing/';
  var d = {}, hist = [], cur = null, busy = false;
  var nm = function () { return (d.nombre || '').trim().split(/\s+/)[0] || ''; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var N = function () { return '<em>' + esc(nm()) + '</em>'; };
  var soñador = function () { return d.sueno === 'si_siempre' || d.sueno === 'si'; };

  // ---------- árbol de preguntas ----------
  var S = {
    nombre: { t: 'text', img: 'playa-grande-v-1200.webp', key: 'nombre', ph: 'Escribe tu nombre aquí',
      q: function () { return '¡Hola! 👋 Antes de empezar, ¿cómo te llamas?'; }, sub: 'Así sabemos cómo hablarte.',
      ok: function (v) { return v.trim().length >= 2 || 'Cuéntanos tu nombre para seguir.'; }, next: 'sueno' },
    sueno: { t: 'choice', img: 'playa-grande-v-1200.webp', key: 'sueno',
      q: function () { return 'Hola ' + N() + ', ¿cómo estás? Cuéntame… ¿alguna vez soñaste con vivir frente al mar?'; },
      o: [['si_siempre', 'Sí, desde siempre'], ['si', 'Sí, alguna vez lo he pensado'], ['no', 'La verdad, no tanto']], next: 'tongoy' },
    tongoy: { t: 'choice', img: 'bahia-sat-1200.webp', key: 'conoce_tongoy',
      q: function () { return soñador() ? '¡Qué bueno, ' + N() + '! Ese sueño puede estar más cerca de lo que crees. ¿Conoces Tongoy?' : 'Te entiendo, ' + N() + '. Igual creo que esto te va a gustar. ¿Conoces Tongoy?'; },
      o: [['seguido', 'Sí, voy seguido'], ['alguna_vez', 'Sí, he ido alguna vez'], ['no', 'No, no lo conozco']],
      next: function () { return d.conoce_tongoy === 'no' ? 'escucho' : 'playa'; } },
    escucho: { t: 'choice', img: 'bahia-sat-1200.webp', key: 'escucho_tongoy',
      q: function () { return '¿Pero has escuchado hablar de Tongoy?'; }, o: [['si', 'Sí, me suena'], ['no', 'No, nunca']], next: 'info_tongoy' },
    info_tongoy: { t: 'info', img: 'bahia-sat-1200.webp',
      q: function () { return d.escucho_tongoy === 'si' ? 'Entonces ya te sonaba por algo 😉' : 'Te lo presento, ' + N() + '.'; },
      info: 'Tongoy es un balneario de la Región de Coquimbo, a menos de una hora de La Serena, con playas extensas, una bahía de mar calmo y un clima amable todo el año. Y su playa más impresionante es Playa Grande.',
      btn: 'Sigamos', next: 'changanal' },
    playa: { t: 'choice', img: 'playa-grande-v-1200.webp', key: 'conoce_playa',
      q: function () { return (d.conoce_tongoy === 'seguido' ? '¡Buenísimo! ' : '') + 'Entonces seguro has visto Playa Grande. ¿Has estado ahí?'; },
      o: [['si', 'Sí, la conozco'], ['no', 'Todavía no']], next: 'changanal' },
    changanal: { t: 'choice', img: 'hexagonos-1600.webp', key: 'conoce_changanal',
      q: function () { return '¿Y conoces <em>Mesetas Changanal</em>, el proyecto de alta plusvalía frente a Playa Grande de Tongoy?'; },
      o: [['visitado', 'Sí, lo he visitado'], ['redes', 'Lo he visto en redes o en la web'], ['no', 'No, cuéntame más']],
      next: function () { return d.conoce_changanal === 'no' ? 'info_changanal' : 'uso'; } },
    info_changanal: { t: 'info', img: 'capsula-dia-1600.webp',
      q: function () { return 'Te cuento en corto, ' + N() + ':'; },
      info: 'Mesetas Changanal son sitios con agua y luz frente a Playa Grande, agrupados en pequeñas comunidades de hasta 6 vecinos y diseñados con GUN Arquitectos. Las etapas anteriores ya se vendieron y quedan los <b>últimos 5 sitios, desde $58 millones</b>.',
      btn: 'Me interesa', next: 'uso' },
    uso: { t: 'choice', img: 'atardecer-casas-1600.webp', key: 'uso',
      q: function () { return N() + ', si tuvieras tu sitio en Changanal, ¿para qué sería?'; },
      o: [['vivir', 'Para vivir frente al mar todo el año'], ['segunda_vivienda', 'Segunda vivienda o casa de descanso'], ['inversion', 'Inversión y plusvalía']], next: 'plazo' },
    plazo: { t: 'choice', img: 'biotopo-1600.webp', key: 'plazo',
      q: function () { return soñador() ? '¿Cuándo te gustaría hacer realidad ese sueño?' : '¿Cuándo te gustaría concretarlo?'; },
      o: [['0-3', 'Ahora, en los próximos 3 meses'], ['3-6', 'En 3 a 6 meses'], ['6-12', 'En 6 a 12 meses'], ['explorando', 'Solo estoy mirando por ahora']], next: 'pago' },
    pago: { t: 'choice', img: 'laguna-1400.webp', key: 'pago',
      q: function () { return '¿Cómo te imaginas pagándolo?'; }, sub: 'Sin compromiso: es para prepararte la mejor alternativa.',
      o: [['contado', 'Contado'], ['credito_hipotecario', 'Crédito hipotecario'], ['financiamiento_directo', 'Pie + cuotas (financiamiento directo)'], ['venta_propiedad', 'Con la venta de otra propiedad'], ['no_se', 'Aún no lo sé, quiero asesoría']], next: 'presupuesto' },
    presupuesto: { t: 'choice', img: 'terraza-1600.webp', key: 'presupuesto',
      q: function () { return '¿Qué presupuesto tienes en mente?'; }, sub: 'Es referencial, nos ayuda a mostrarte los sitios que te calzan.',
      o: [['hasta_60', 'Hasta $60 millones'], ['60_80', 'Entre $60 y $80 millones'], ['mas_80', 'Más de $80 millones'], ['por_definir', 'Por definir']], next: 'whatsapp' },
    whatsapp: { t: 'tel', img: 'capsula-atardecer-1600.webp', key: 'telefono', ph: '9 1234 5678',
      q: function () { return 'Perfecto, ' + N() + '. ¿A qué WhatsApp te enviamos el brochure y la información?'; },
      ok: function (v) { return /^9\d{8}$/.test(v.replace(/\D/g, '').replace(/^56/, '')) || 'Escribe un celular de 9 dígitos que empiece con 9.'; }, next: 'email' },
    email: { t: 'email', img: 'pabellon-1600.webp', key: 'email', ph: 'nombre@correo.cl',
      q: function () { return '¿Y tu email?'; }, sub: 'Por si prefieres recibir la información por correo.',
      ok: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) || 'Revisa tu email, parece incompleto.'; }, next: 'visita' },
    visita: { t: 'choice', img: 'bahia-sat-1200.webp', key: 'visita', last: true,
      q: function () { return 'Última pregunta, ' + N() + ': ¿cuándo te acomoda venir a conocer los 5 sitios?'; },
      o: [['este_fin_de_semana', 'Este fin de semana'], ['proxima_semana', 'La próxima semana'], ['este_mes', 'Durante este mes'], ['videollamada', 'Prefiero una videollamada primero']],
      consent: 'Al continuar aceptas que Mesetas Changanal te contacte por WhatsApp y correo para coordinar tu visita.', next: null },
  };
  var TOTAL = 12;
  Object.keys(S).forEach(function (k) { var i = new Image(); i.src = IMG + S[k].img; });

  // ---------- estructura ----------
  root.innerHTML = '<div class="tf-prog"><i></i></div><div class="tf-top"><img src="/img/general/logo-white.png" alt="Mesetas Changanal" style="filter:invert(1) brightness(.25)"><button class="tf-x" aria-label="Cerrar">×</button></div>' +
    '<div class="tf-body"><div class="tf-stage"></div><div class="tf-side" aria-hidden="true"></div></div>' +
    '<div class="tf-nav"><button class="tf-up" aria-label="Pregunta anterior">↑</button><button class="tf-down" aria-label="Siguiente">↓</button></div>';
  var stage = root.querySelector('.tf-stage'), side = root.querySelector('.tf-side'), bar = root.querySelector('.tf-prog i');
  root.querySelector('.tf-x').onclick = close;
  root.querySelector('.tf-up').onclick = back;
  root.querySelector('.tf-down').onclick = function () { submitCurrent(); };

  function open() {
    if (!root.hidden) return;
    root.hidden = false; document.body.classList.add('tf-open');
    if (!cur) { hist = []; go('nombre'); } else render(false);
    if (window.track) track('form_inicio');
  }
  function close() { root.hidden = true; document.body.classList.remove('tf-open'); if (location.hash === '#agenda') history.replaceState(null, '', location.pathname + location.search); }
  window.openTF = open;
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-open-tf]'); if (a) { e.preventDefault(); open(); } });
  if (location.hash === '#agenda') setTimeout(open, 300);

  function go(id, isBack) { cur = id; render(isBack); }
  function render(isBack) {
    var s = S[cur], step = hist.length + 1;
    bar.style.width = Math.min(100, (hist.length) / TOTAL * 100) + '%';
    side.style.backgroundImage = "url('" + IMG + s.img + "')";
    root.querySelector('.tf-up').disabled = !hist.length;
    var h = '<div class="tf-slide' + (isBack ? ' back' : '') + '"><p class="tf-n">' + step + ' →</p><h2 class="tf-q">' + s.q() + '</h2>' + (s.sub ? '<p class="tf-sub">' + s.sub + '</p>' : '');
    if (s.t === 'info') h += '<p class="tf-info">' + s.info + '</p><div class="tf-ok"><button class="btn big tf-go">' + s.btn + ' →</button><small>presiona <b>Enter ↵</b></small></div>';
    else if (s.t === 'choice') {
      h += '<div class="tf-ch">' + s.o.map(function (o, i) { return '<button type="button" data-v="' + o[0] + '"' + (d[s.key] === o[0] ? ' class="sel"' : '') + '><kbd>' + String.fromCharCode(65 + i) + '</kbd>' + o[1] + '</button>'; }).join('') + '</div>';
      if (s.consent) h += '<p class="tf-consent">' + s.consent + '</p>';
    } else {
      var v = d[s.key] ? esc(s.t === 'tel' ? d[s.key].replace(/^\+56/, '') : d[s.key]) : '';
      var inp = '<input class="tf-input" ' + (s.t === 'tel' ? 'type="tel" inputmode="tel" autocomplete="tel-national"' : s.t === 'email' ? 'type="email" inputmode="email" autocomplete="email"' : 'type="text" autocomplete="given-name" autocapitalize="words"') + ' placeholder="' + s.ph + '" value="' + v + '">';
      h += (s.t === 'tel' ? '<div class="tf-tel"><span>+56</span>' + inp + '</div>' : inp) + '<p class="tf-err"></p><div class="tf-ok"><button class="btn big tf-go">OK ✓</button><small>presiona <b>Enter ↵</b></small></div>';
    }
    stage.innerHTML = h + '</div>';
    var i = stage.querySelector('.tf-input'); if (i) setTimeout(function () { i.focus(); }, 60);
    var g = stage.querySelector('.tf-go'); if (g) g.onclick = submitCurrent;
    stage.querySelectorAll('.tf-ch button').forEach(function (b) { b.onclick = function () { choose(b); }; });
    if (window.track) track('form_paso', { paso: step, pregunta: cur });
  }
  function choose(b) {
    if (busy) return; var s = S[cur];
    stage.querySelectorAll('.tf-ch button').forEach(function (x) { x.classList.toggle('sel', x === b); });
    d[s.key] = b.dataset.v; busy = true;
    setTimeout(function () { busy = false; advance(); }, 380);
  }
  function submitCurrent() {
    var s = S[cur]; if (busy) return;
    if (s.t === 'choice') { if (d[s.key]) advance(); return; }
    if (s.t !== 'info') {
      var inp = stage.querySelector('.tf-input'), v = inp.value, r = s.ok(v);
      if (r !== true) { stage.querySelector('.tf-err').textContent = r; inp.focus(); return; }
      d[s.key] = s.t === 'tel' ? '+56' + v.replace(/\D/g, '').replace(/^56/, '') : v.trim();
    }
    advance();
  }
  function advance() {
    var s = S[cur]; var nx = typeof s.next === 'function' ? s.next() : s.next;
    if (!nx) return send();
    var sl = stage.querySelector('.tf-slide'); if (sl) sl.classList.add('out');
    hist.push(cur); setTimeout(function () { go(nx); }, 220);
  }
  function back() { if (!hist.length) return; go(hist.pop(), true); }

  document.addEventListener('keydown', function (e) {
    if (root.hidden) return;
    if (e.key === 'Escape') return close();
    var s = S[cur];
    if (e.key === 'Enter') { e.preventDefault(); return submitCurrent(); }
    if (s.t === 'choice' && !e.metaKey && !e.ctrlKey && /^[a-e]$/i.test(e.key)) {
      var b = stage.querySelectorAll('.tf-ch button')[e.key.toUpperCase().charCodeAt(0) - 65]; if (b) choose(b);
    }
  });
  stage.addEventListener('input', function (e) { if (e.target.type === 'tel') e.target.value = e.target.value.replace(/[^\d ]/g, '').slice(0, 12); var er = stage.querySelector('.tf-err'); if (er) er.textContent = ''; });

  // ---------- envío ----------
  function send() {
    bar.style.width = '100%';
    stage.innerHTML = '<div class="tf-slide"><p class="tf-sending"><i></i>Agendando tu visita, ' + esc(nm()) + '…</p></div>';
    var src = {}; try { src = JSON.parse(localStorage.getItem('chg_src') || '{}'); } catch (e) {}
    var qs = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach(function (k) { if (qs.get(k)) src[k] = qs.get(k); });
    src.referrer = document.referrer || '';
    var body = Object.assign({}, d, { acepta: true, origen: src, pagina: location.pathname });
    var done = function (res) {
      var lead = Object.assign({}, body, res || {});
      try { sessionStorage.setItem('chg_lead', JSON.stringify(lead)); } catch (e) {}
      if (window.track) track('generate_lead', { temperatura: lead.temperatura || '', uso: d.uso, pago: d.pago });
      if (window.fbq) fbq('track', 'Lead');
      location.href = '/gracias?n=' + encodeURIComponent(nm());
    };
    var ctrl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { ctrl && ctrl.abort(); }, 9000);
    fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl && ctrl.signal })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) { clearTimeout(to); done(j); }).catch(function () { clearTimeout(to); done({ guardado: false }); });
  }
})();
