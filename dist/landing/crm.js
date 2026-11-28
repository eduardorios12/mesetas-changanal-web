/* CRM Changanal: pipeline, contactos y agenda de visitas sobre /api/crm. */
(function () {
  var ET = ['nuevo', 'contactado', 'visita_agendada', 'visito', 'negociacion', 'reserva', 'vendido', 'perdido'];
  var EN = { nuevo: 'Nuevo', contactado: 'Contactado', visita_agendada: 'Visita agendada', visito: 'Visitó', negociacion: 'Negociación', reserva: 'Reserva / promesa', vendido: 'Vendido', perdido: 'Perdido' };
  var TEMP = { caliente: '🔥 Caliente', tibio: '🌤️ Tibio', frio: '❄️ Frío' };
  var L = {}, leads = [], integ = {}, view = 'panel', calM = new Date(); calM.setDate(1);
  var BROCHURE = location.origin + '/brochure/mesetas-changanal-brochure.pdf';
  var MAPS = 'https://maps.google.com/?q=-30.2994552,-71.5289356';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var lb = function (k, v) { return (L[k] && L[k][v]) || v || '—'; };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var fdate = function (iso) { if (!iso) return '—'; var d = new Date(iso.length === 10 ? iso + 'T12:00' : iso); return d.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }) + (iso.length > 10 ? ' ' + d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : ''); };
  var ago = function (iso) { var m = (Date.now() - new Date(iso)) / 6e4; return m < 60 ? Math.max(1, m | 0) + ' min' : m < 1440 ? (m / 60 | 0) + ' h' : (m / 1440 | 0) + ' d'; };
  function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2600); }
  function api(a, data) {
    return fetch('/api/crm?a=' + a, data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), credentials: 'same-origin' } : { credentials: 'same-origin' })
      .then(function (r) { if (r.status === 401 && a !== 'login') { showLogin(); throw new Error('sesion'); } return r.json(); });
  }

  // ---------- sesión ----------
  function showLogin() { $('#app').hidden = true; $('#login').hidden = false; }
  $('#lf').onsubmit = function (e) {
    e.preventDefault(); $('#lerr').textContent = '';
    api('login', { password: e.target.password.value }).then(function (r) { if (r.ok) boot(); else $('#lerr').textContent = 'Clave incorrecta'; });
  };
  $('#out').onclick = function () { api('logout', {}).then(showLogin); };
  function boot() {
    api('me').then(function (r) {
      if (!r.ok) return showLogin();
      L = r.labels; integ = r.integraciones || {}; $('#login').hidden = true; $('#app').hidden = false;
      fillFilters(); load();
    }).catch(function () {});
  }
  function load() { return api('leads').then(function (r) { leads = r.leads || []; render(); if (location.hash.length > 2) openLead(location.hash.slice(1)); }); }
  setInterval(function () { if (!$('#app').hidden && !$('#drawer').classList.contains('on')) api('leads').then(function (r) { leads = r.leads || []; render(); }).catch(function () {}); }, 60000);

  // ---------- navegación ----------
  document.querySelectorAll('#tabs button').forEach(function (b) {
    b.onclick = function () { view = b.dataset.v; document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('on', v.id === 'v-' + view); }); render(); };
  });
  ['q1', 'ft1', 'q2', 'ft2', 'fe2', 'fp2'].forEach(function (id) { $('#' + id).addEventListener('input', render); });
  function fillFilters() {
    $('#fe2').innerHTML = '<option value="">Todas las etapas</option>' + ET.map(function (e) { return '<option value="' + e + '">' + EN[e] + '</option>'; }).join('');
    $('#fp2').innerHTML = '<option value="">Todas las formas de pago</option>' + Object.keys(L.pago).map(function (k) { return '<option value="' + k + '">' + L.pago[k] + '</option>'; }).join('');
  }
  function filt(q, t, e, p) {
    q = (q || '').toLowerCase();
    return leads.filter(function (l) {
      return (!q || [l.nombre, l.telefono, l.email].join(' ').toLowerCase().indexOf(q) > -1) && (!t || l.temperatura === t) && (!e || l.etapa === e) && (!p || l.pago === p);
    });
  }
  function render() { ({ panel: panel, pipeline: pipeline, contactos: contactos, agenda: agenda })[view](); }

  // ---------- panel ----------
  function panel() {
    var t = today(), wk = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    var act = leads.filter(function (l) { return l.etapa !== 'perdido' && l.etapa !== 'vendido'; });
    var nuevos = leads.filter(function (l) { return l.etapa === 'nuevo'; });
    var vis = leads.filter(function (l) { return l.visita_fecha && l.visita_fecha >= t && l.visita_fecha <= wk; });
    var due = act.filter(function (l) { return l.proxima_fecha && l.proxima_fecha <= t; });
    var hot = act.filter(function (l) { return l.temperatura === 'caliente'; });
    var max = Math.max.apply(null, ET.map(function (e) { return leads.filter(function (l) { return l.etapa === e; }).length; }).concat(1));
    var src = {}; leads.forEach(function (l) { var s = (l.origen && (l.origen.utm_source || (l.origen.fbclid ? 'facebook' : l.origen.gclid ? 'google' : ''))) || 'directo'; src[s] = (src[s] || 0) + 1; });
    var li = function (arr, f) { return arr.length ? arr.slice(0, 8).map(function (l) { return '<li data-id="' + l.id + '"><span>' + esc(l.nombre) + ' <span class="tag ' + l.temperatura + '">' + (TEMP[l.temperatura] || '') + '</span></span><small>' + f(l) + '</small></li>'; }).join('') : '<li class="empty">Nada por ahora</li>'; };
    $('#v-panel').innerHTML =
      '<div class="kpis">' +
      k(leads.length, 'Leads totales') + k(nuevos.length, 'Sin contactar') + k(hot.length, 'Calientes activos') + k(vis.length, 'Visitas próximos 7 días') + k(leads.filter(function (l) { return l.etapa === 'vendido'; }).length, 'Vendidos') + '</div>' +
      '<div class="grid2"><div class="card"><h3>Embudo por etapa</h3><div class="funnel">' + ET.map(function (e) { var n = leads.filter(function (l) { return l.etapa === e; }).length; return '<div class="frow"><span>' + EN[e] + '</span><div class="ftrack"><i style="width:' + (n / max * 100) + '%"></i></div><b>' + n + '</b></div>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>Para hoy: acciones vencidas</h3><ul class="mini">' + li(due, function (l) { return esc(l.proxima_accion || '') + ' · ' + fdate(l.proxima_fecha); }) + '</ul></div>' +
      '<div class="card"><h3>Nuevos sin contactar</h3><ul class="mini">' + li(nuevos, function (l) { return 'hace ' + ago(l.creado) + ' · ' + lb('pago', l.pago); }) + '</ul></div>' +
      '<div class="card"><h3>Próximas visitas</h3><ul class="mini">' + li(vis.sort(function (a, b) { return (a.visita_fecha + a.visita_hora).localeCompare(b.visita_fecha + b.visita_hora); }), function (l) { return fdate(l.visita_fecha) + ' ' + esc(l.visita_hora || ''); }) + '</ul></div>' +
      '<div class="card"><h3>Origen de los leads</h3><ul class="mini">' + (Object.keys(src).sort(function (a, b) { return src[b] - src[a]; }).map(function (s) { return '<li style="cursor:default"><span>' + esc(s) + '</span><small>' + src[s] + '</small></li>'; }).join('') || '<li class="empty">Sin datos</li>') + '</ul></div>' +
      '<div class="card"><h3>Integraciones</h3><div class="integ">' + [['almacenamiento', 'Leads en Vercel'], ['sheets', 'Google Sheets'], ['chat', 'Google Chat'], ['email', 'Correo a ventas'], ['whatsapp', 'WhatsApp automático']].map(function (x) { return '<span class="' + (integ[x[0]] ? 'on' : '') + '">' + (integ[x[0]] ? '✓ ' : '○ ') + x[1] + '</span>'; }).join('') + '</div><p style="font-size:12px;color:#8d8d8d;margin:12px 0 0">Las que están en gris se activan agregando su llave en Vercel (ver docs/integraciones.md).</p></div></div>';
    function k(n, t) { return '<div class="kpi"><b>' + n + '</b><span>' + t + '</span></div>'; }
  }

  // ---------- pipeline ----------
  function card(l) {
    var t = today(), due = l.proxima_fecha && l.proxima_fecha <= t && l.etapa !== 'vendido' && l.etapa !== 'perdido';
    return '<div class="lc ' + l.temperatura + '" draggable="true" data-id="' + l.id + '"><b>' + esc(l.nombre) + '</b><small>' + esc(l.telefono) + '</small>' +
      '<small>' + lb('uso', l.uso) + ' · ' + lb('pago', l.pago) + '</small>' +
      '<div class="tags"><span class="tag ' + l.temperatura + '">' + (TEMP[l.temperatura] || '') + ' ' + (l.puntaje || 0) + '</span>' +
      (l.visita_fecha ? '<span class="tag">📅 ' + fdate(l.visita_fecha) + ' ' + esc(l.visita_hora || '') + '</span>' : '') +
      (due ? '<span class="tag due">⏰ ' + esc(l.proxima_accion || 'Seguimiento') + '</span>' : '') + '</div></div>';
  }
  function pipeline() {
    var ls = filt($('#q1').value, $('#ft1').value);
    $('#kanban').innerHTML = ET.map(function (e) {
      var c = ls.filter(function (l) { return l.etapa === e; });
      return '<div class="col" data-e="' + e + '"><h4>' + EN[e] + '<span>' + c.length + '</span></h4><div class="cards">' + c.map(card).join('') + '</div></div>';
    }).join('');
    var drag = null;
    document.querySelectorAll('.lc').forEach(function (c) { c.ondragstart = function (ev) { drag = c.dataset.id; ev.dataTransfer.setData('text', drag); }; });
    document.querySelectorAll('.col').forEach(function (col) {
      col.ondragover = function (ev) { ev.preventDefault(); col.classList.add('over'); };
      col.ondragleave = function () { col.classList.remove('over'); };
      col.ondrop = function (ev) { ev.preventDefault(); col.classList.remove('over'); var id = ev.dataTransfer.getData('text') || drag; var l = byId(id); if (l && l.etapa !== col.dataset.e) setStage(l, col.dataset.e); };
    });
  }

  // ---------- contactos ----------
  var sortK = 'creado', sortD = -1;
  function contactos() {
    var ls = filt($('#q2').value, $('#ft2').value, $('#fe2').value, $('#fp2').value).slice().sort(function (a, b) { return String(a[sortK] || '').localeCompare(String(b[sortK] || ''), 'es', { numeric: true }) * sortD; });
    var cols = [['creado', 'Fecha'], ['nombre', 'Nombre'], ['telefono', 'WhatsApp'], ['temperatura', 'Temp.'], ['puntaje', 'Pts'], ['etapa', 'Etapa'], ['uso', 'Uso'], ['plazo', 'Plazo'], ['pago', 'Pago'], ['presupuesto', 'Presupuesto'], ['visita_fecha', 'Visita'], ['responsable', 'Responsable']];
    $('#tbl').innerHTML = '<thead><tr>' + cols.map(function (c) { return '<th data-k="' + c[0] + '">' + c[1] + (sortK === c[0] ? (sortD > 0 ? ' ▲' : ' ▼') : '') + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (ls.map(function (l) {
        return '<tr data-id="' + l.id + '"><td>' + fdate(l.creado) + '</td><td><b>' + esc(l.nombre) + '</b><br><small>' + esc(l.email) + '</small></td><td>' + esc(l.telefono) + '</td><td><span class="tag ' + l.temperatura + '">' + (TEMP[l.temperatura] || '') + '</span></td><td>' + (l.puntaje || 0) + '</td><td>' + EN[l.etapa] + '</td><td>' + lb('uso', l.uso) + '</td><td>' + lb('plazo', l.plazo) + '</td><td>' + lb('pago', l.pago) + '</td><td>' + lb('presupuesto', l.presupuesto) + '</td><td>' + (l.visita_fecha ? fdate(l.visita_fecha) + ' ' + esc(l.visita_hora || '') : '—') + '</td><td>' + esc(l.responsable || '—') + '</td></tr>';
      }).join('') || '<tr><td colspan="12" class="empty">Sin leads con estos filtros</td></tr>') + '</tbody>';
    document.querySelectorAll('#tbl th').forEach(function (th) { th.onclick = function () { if (sortK === th.dataset.k) sortD *= -1; else { sortK = th.dataset.k; sortD = 1; } contactos(); }; });
  }

  // ---------- agenda ----------
  function agenda() {
    var y = calM.getFullYear(), m = calM.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), t = today();
    var key = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    var cells = '';
    for (var i = 0; i < 42; i++) {
      var d = new Date(y, m, i - first + 1), k = key(d);
      var evs = leads.filter(function (l) { return l.visita_fecha === k && l.etapa !== 'perdido'; }).sort(function (a, b) { return (a.visita_hora || '').localeCompare(b.visita_hora || ''); });
      var acts = leads.filter(function (l) { return l.proxima_fecha === k && l.visita_fecha !== k && l.etapa !== 'perdido' && l.etapa !== 'vendido'; });
      cells += '<div class="day' + (d.getMonth() !== m ? ' out' : '') + (k === t ? ' today' : '') + '"><span class="n">' + d.getDate() + '</span>' +
        evs.map(function (l) { return '<span class="ev" data-id="' + l.id + '">' + esc((l.visita_hora || '') + ' ' + l.nombre) + '</span>'; }).join('') +
        acts.slice(0, 2).map(function (l) { return '<span class="ev act" data-id="' + l.id + '">' + esc(l.nombre) + '</span>'; }).join('') + '</div>';
      if (i >= 34 && d.getMonth() !== m) break;
    }
    var up = leads.filter(function (l) { return l.visita_fecha && l.visita_fecha >= t && l.etapa !== 'perdido'; }).sort(function (a, b) { return (a.visita_fecha + a.visita_hora).localeCompare(b.visita_fecha + b.visita_hora); });
    var od = leads.filter(function (l) { return l.proxima_fecha && l.proxima_fecha < t && l.etapa !== 'perdido' && l.etapa !== 'vendido'; });
    var row = function (l, f) { return '<li data-id="' + l.id + '"><span>' + esc(l.nombre) + '</span><small>' + f(l) + '</small></li>'; };
    $('#v-agenda').innerHTML = '<div class="ag"><div class="card"><div class="cal-h"><button class="btn sm line" id="cp">‹</button><b>' + calM.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }) + '</b><button class="btn sm line" id="cn">›</button></div>' +
      '<div class="cal">' + ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(function (x) { return '<div class="dn">' + x + '</div>'; }).join('') + cells + '</div>' +
      '<p style="font-size:12px;color:#8d8d8d;margin:10px 0 0">■ Visita agendada · ┅ Próxima acción de seguimiento</p></div>' +
      '<div class="card alist"><h3>Próximas visitas</h3><ul class="mini">' + (up.map(function (l) { return row(l, function (l) { return fdate(l.visita_fecha) + ' ' + esc(l.visita_hora || ''); }); }).join('') || '<li class="empty">No hay visitas agendadas</li>') + '</ul>' +
      '<h4>Seguimientos atrasados</h4><ul class="mini">' + (od.map(function (l) { return row(l, function (l) { return esc(l.proxima_accion || '') + ' · ' + fdate(l.proxima_fecha); }); }).join('') || '<li class="empty">Todo al día</li>') + '</ul></div></div>';
    $('#cp').onclick = function () { calM.setMonth(calM.getMonth() - 1); agenda(); };
    $('#cn').onclick = function () { calM.setMonth(calM.getMonth() + 1); agenda(); };
  }

  // ---------- ficha del lead ----------
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-id]'); if (el && !e.target.closest('#drawer')) openLead(el.dataset.id);
  });
  $('#shade').onclick = closeLead;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLead(); });
  function byId(id) { return leads.find(function (l) { return l.id === id; }); }
  function closeLead() { $('#drawer').classList.remove('on'); $('#shade').classList.remove('on'); history.replaceState(null, '', location.pathname); }
  function waLink(l, txt) { return 'https://wa.me/' + String(l.telefono || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(txt); }
  function plantillas(l) {
    var n = (l.nombre || '').split(' ')[0], r = l.responsable ? ', ' + l.responsable + ',' : '';
    var f = l.visita_fecha ? new Date(l.visita_fecha + 'T12:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }) : '[día]';
    return [
      ['Primer contacto', 'Hola ' + n + ', te saluda' + r + ' del equipo de Mesetas Changanal. Recibimos tu solicitud para conocer los últimos 5 sitios en Playa Grande de Tongoy. Te dejo el brochure: ' + BROCHURE + ' ¿Qué día te acomoda venir a visitarnos?'],
      ['Confirmar visita', 'Hola ' + n + ', te confirmo tu visita a Mesetas Changanal el ' + f + (l.visita_hora ? ' a las ' + l.visita_hora : '') + '. Te esperamos en la sala de ventas, km 6 camino a Puerto Aldea desde Tongoy. Ubicación: ' + MAPS],
      ['Recordatorio', 'Hola ' + n + ', te recuerdo que mañana nos vemos en Mesetas Changanal' + (l.visita_hora ? ' a las ' + l.visita_hora : '') + '. Cualquier cosa me escribes por aquí. ¡Nos vemos!'],
      ['Seguimiento', 'Hola ' + n + ', ¿cómo estás? Quería saber si pudiste revisar el brochure de Mesetas Changanal. Quedan solo 5 sitios desde $58 millones y me encantaría mostrártelos. ¿Te acomoda agendar una visita?'],
      ['Post visita', 'Hola ' + n + ', gracias por visitarnos en Mesetas Changanal. ¿Qué te pareció? Si quieres, te envío la lista de precios y las alternativas de pago del sitio que más te gustó.'],
    ];
  }
  function gcal(l) {
    if (!l.visita_fecha) return '';
    var h = (l.visita_hora || '11:00').replace(':', ''), d = l.visita_fecha.replace(/-/g, '');
    var end = String(Math.min(2359, +h + 100)).padStart(4, '0');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Visita Changanal · ' + l.nombre) + '&dates=' + d + 'T' + h + '00/' + d + 'T' + end + '00&ctz=America/Santiago&location=' + encodeURIComponent('Sala de ventas Mesetas Changanal, km 6 camino a Puerto Aldea, Tongoy') + '&details=' + encodeURIComponent(l.telefono + ' · ' + l.email + '\n' + lb('uso', l.uso) + ' · ' + lb('pago', l.pago));
  }
  function openLead(id) {
    var l = byId(id); if (!l) return;
    history.replaceState(null, '', '#' + id);
    var idx = ET.indexOf(l.etapa);
    var o = l.origen || {};
    $('#dr').innerHTML =
      '<div class="dh"><button class="x" id="dx" aria-label="Cerrar">×</button><h2>' + esc(l.nombre) + '</h2>' +
      '<div class="meta"><a href="tel:' + esc(l.telefono) + '">' + esc(l.telefono) + '</a> · <a href="mailto:' + esc(l.email) + '">' + esc(l.email) + '</a><br>' + (TEMP[l.temperatura] || '') + ' · ' + (l.puntaje || 0) + ' pts · ingresó ' + fdate(l.creado) + '</div>' +
      '<div class="stagebar">' + ET.map(function (e, i) { return '<button data-st="' + e + '" class="' + (i < idx && l.etapa !== 'perdido' ? 'done' : '') + (e === l.etapa ? ' cur' : '') + '" title="' + EN[e] + '">' + EN[e] + '</button>'; }).join('') + '</div></div>' +
      '<div class="ds"><h3>Contactar</h3><div class="acts">' + plantillas(l).map(function (p, i) { return '<a class="btn sm ' + (i ? 'line' : 'wa') + '" target="_blank" rel="noopener" data-tpl="' + esc(p[0]) + '" href="' + waLink(l, p[1]) + '">' + esc(p[0]) + '</a>'; }).join('') +
      '<a class="btn sm line" href="tel:' + esc(l.telefono) + '" data-tpl="Llamada">Llamar</a>' + (integ.whatsapp ? '<button class="btn sm dark" id="wapi">Enviar brochure (API)</button>' : '') + '</div></div>' +
      '<div class="ds"><h3>Calificación</h3><div class="qual"><div><span>Uso</span><br>' + lb('uso', l.uso) + '</div><div><span>Plazo</span><br>' + lb('plazo', l.plazo) + '</div><div><span>Pago</span><br>' + lb('pago', l.pago) + '</div><div><span>Presupuesto</span><br>' + lb('presupuesto', l.presupuesto) + '</div><div><span>Quiere visitar</span><br>' + lb('visita', l.visita) + '</div>' + (l.sueno ? '<div><span>¿Soñó vivir frente al mar?</span><br>' + lb('sueno', l.sueno) + '</div>' : '') + (l.conoce_tongoy ? '<div><span>¿Conoce Tongoy?</span><br>' + lb('conoce_tongoy', l.conoce_tongoy) + (l.escucho_tongoy ? ' · ha escuchado: ' + lb('escucho_tongoy', l.escucho_tongoy) : '') + (l.conoce_playa ? ' · Playa Grande: ' + lb('conoce_playa', l.conoce_playa) : '') + '</div>' : '') + (l.conoce_changanal ? '<div><span>¿Conoce Changanal?</span><br>' + lb('conoce_changanal', l.conoce_changanal) + '</div>' : '') + '<div><span>Origen</span><br>' + esc(o.utm_source || (o.fbclid ? 'facebook' : o.gclid ? 'google' : 'directo')) + (o.utm_campaign ? ' · ' + esc(o.utm_campaign) : '') + '</div></div></div>' +
      '<div class="ds"><h3>Visita y seguimiento</h3><form id="fu" class="f2">' +
      '<label>Fecha de visita<input type="date" name="visita_fecha" value="' + esc(l.visita_fecha) + '"></label><label>Hora<input type="time" name="visita_hora" value="' + esc(l.visita_hora) + '"></label>' +
      '<label>Próxima acción<input name="proxima_accion" value="' + esc(l.proxima_accion) + '"></label><label>Fecha próxima acción<input type="date" name="proxima_fecha" value="' + esc(l.proxima_fecha) + '"></label>' +
      '<label>Responsable<input name="responsable" value="' + esc(l.responsable) + '"></label><label>Sitio de interés<input name="sitio" value="' + esc(l.sitio) + '" placeholder="Ej: Sitio 3, clúster B"></label>' +
      '<label>Valor ofertado ($)<input name="valor" inputmode="numeric" value="' + esc(l.valor) + '"></label>' + (l.etapa === 'perdido' ? '<label>Motivo de pérdida<input name="motivo_perdida" value="' + esc(l.motivo_perdida) + '"></label>' : '<span></span>') +
      '<span></span><div style="display:flex;gap:8px;justify-content:flex-end;align-items:end">' + (l.visita_fecha ? '<a class="btn sm line" target="_blank" rel="noopener" href="' + gcal(l) + '">Añadir a Google Calendar</a>' : '') + '<button class="btn sm">Guardar</button></div></form></div>' +
      '<div class="ds"><h3>Notas</h3><form id="fn" class="f1" style="display:grid;gap:8px"><textarea name="nota" rows="3" placeholder="Qué conversaron, objeciones, próximos pasos…"></textarea><div style="text-align:right"><button class="btn sm dark">Agregar nota</button></div></form></div>' +
      '<div class="ds"><h3>Historial</h3><ul class="hist">' + (l.historial || []).slice().reverse().map(function (h) { return '<li class="' + esc(h.tipo) + '">' + esc(h.txt) + '<small>' + fdate(h.t) + '</small></li>'; }).join('') + '</ul></div>';
    $('#drawer').classList.add('on'); $('#shade').classList.add('on');
    $('#dx').onclick = closeLead;
    document.querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () { setStage(l, b.dataset.st); }; });
    $('#fu').onsubmit = function (e) {
      e.preventDefault(); var p = Object.fromEntries(new FormData(e.target).entries());
      if (p.visita_fecha && !l.visita_fecha && ['nuevo', 'contactado'].indexOf(l.etapa) > -1) p.etapa = 'visita_agendada';
      update(l.id, { patch: p }, 'Guardado');
    };
    $('#fn').onsubmit = function (e) { e.preventDefault(); var n = e.target.nota.value.trim(); if (n) update(l.id, { nota: n }, 'Nota agregada'); };
    document.querySelectorAll('[data-tpl]').forEach(function (a) {
      a.addEventListener('click', function () {
        var patch = l.etapa === 'nuevo' ? { etapa: 'contactado' } : {};
        update(l.id, { patch: patch, evento: { tipo: 'whatsapp', txt: (a.dataset.tpl === 'Llamada' ? 'Llamada' : 'WhatsApp: ' + a.dataset.tpl) } }, l.etapa === 'nuevo' ? 'Pasó a Contactado' : '');
      });
    });
    var wb = $('#wapi'); if (wb) wb.onclick = function () { wb.disabled = true; api('wa_send', { id: l.id }).then(function (r) { if (r.ok) { replace(r.lead); toast('Brochure enviado por WhatsApp'); } else toast(r.error || 'No se pudo enviar'); wb.disabled = false; }); };
  }
  function replace(nl) { var i = leads.findIndex(function (x) { return x.id === nl.id; }); if (i > -1) leads[i] = nl; else leads.unshift(nl); render(); if ($('#drawer').classList.contains('on')) openLead(nl.id); }
  function update(id, data, msg) { data.id = id; return api('update', data).then(function (r) { if (r.ok) { replace(r.lead); if (msg) toast(msg); } else toast('No se pudo guardar'); }); }
  function setStage(l, e) {
    var extra = {};
    if (e === 'perdido') { var m = prompt('¿Por qué se perdió? (precio, ubicación, financiamiento, compró otro…)'); if (m === null) return render(); extra.motivo_perdida = m; }
    if (e === 'visita_agendada' && !l.visita_fecha) toast('Recuerda poner la fecha de la visita');
    update(l.id, { patch: Object.assign({ etapa: e }, extra) }, 'Etapa: ' + EN[e]);
  }

  // ---------- nuevo lead manual ----------
  $('#nuevo').onclick = function () { $('#fNew').reset(); $('#dlgNew').showModal(); };
  $('#fNew').addEventListener('submit', function (e) {
    if (e.submitter && e.submitter.value === 'cancel') return;
    var d = Object.fromEntries(new FormData(e.target).entries());
    api('create', d).then(function (r) { if (r.ok) { replace(r.lead); openLead(r.lead.id); toast('Lead creado'); } else toast('Falta el nombre'); });
  });

  boot();
})();
