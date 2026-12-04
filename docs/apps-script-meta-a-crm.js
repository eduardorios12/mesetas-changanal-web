// Planilla de leads de Meta (Facebook / Instagram Lead Ads) → CRM.
// Pegar en la Google Sheet donde llegan los leads de Meta: Extensiones > Apps Script. Ver docs/matriz.md, paso «Leads de Meta».
//
// Qué hace: cada 10 minutos lee las filas nuevas, manda cada lead al CRM (POST /api/lead?fuente=externo, canal Meta)
// y marca la fila en la columna «crm» con la fecha, para no mandarla dos veces. Si el lead ya existe en el CRM
// (mismo teléfono o email), el CRM no lo duplica: lo suma a su ficha.
//
// 1. Cambia CRM_URL y CLAVE (= INGEST_KEY en Vercel). Guarda.
// 2. Elige la función «instalar» arriba y toca Ejecutar. Autoriza con tu cuenta de Google.
//    Eso crea el disparador cada 10 minutos y manda de inmediato las filas que ya están.
// 3. Para probar sin esperar: elige «enviarNuevos» y Ejecutar. Revisa el registro (Ver > Registros).

var CRM_URL = 'https://PEGAR-AQUI.vercel.app';   // la dirección del CRM en Vercel, sin /crm al final
var CLAVE = 'PEGAR_AQUI_INGEST_KEY';              // la misma que INGEST_KEY en Vercel
var HOJA = '';                                    // nombre de la pestaña; vacío = la primera
var DESDE_FILA = 2;                               // primera fila con datos (la 1 son los títulos)

// Columnas que Meta usa para los datos de contacto y de la campaña. Las demás columnas se mandan como «respuestas».
var CONTACTO = ['full_name', 'nombre', 'nombre_completo', 'first_name', 'last_name', 'phone_number', 'phone', 'telefono', 'teléfono', 'email', 'correo', 'correo_electronico'];
var CAMPANA = ['id', 'created_time', 'ad_id', 'ad_name', 'adset_id', 'adset_name', 'campaign_id', 'campaign_name', 'form_id', 'form_name', 'is_organic', 'platform', 'lead_status', 'crm'];

function instalar() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'enviarNuevos') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('enviarNuevos').timeBased().everyMinutes(10).create();
  enviarNuevos();
}

function enviarNuevos() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = HOJA ? ss.getSheetByName(HOJA) : ss.getSheets()[0];
    var last = sh.getLastRow(); if (last < DESDE_FILA) return;
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) { return norm(h); });
    var cCrm = head.indexOf('crm');
    if (cCrm < 0) { cCrm = head.length; sh.getRange(1, cCrm + 1).setValue('crm'); head.push('crm'); }
    var rows = sh.getRange(DESDE_FILA, 1, last - DESDE_FILA + 1, head.length).getValues();
    var enviados = 0, errores = 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i]; if (r[cCrm]) continue;
      var f = {}; head.forEach(function (h, j) { if (h) f[h] = r[j] instanceof Date ? r[j].toISOString() : String(r[j] == null ? '' : r[j]).trim(); });
      var nombre = f.full_name || f.nombre || f.nombre_completo || [f.first_name, f.last_name].filter(String).join(' ');
      var tel = (f.phone_number || f.phone || f.telefono || f['teléfono'] || '').replace(/^p:/, '');
      var email = (f.email || f.correo || f.correo_electronico || '').replace(/^e:/, '');
      if (!nombre && !tel && !email) continue; // fila vacía
      var resp = {}; Object.keys(f).forEach(function (k) { if (f[k] && CONTACTO.indexOf(k) < 0 && CAMPANA.indexOf(k) < 0) resp[k.replace(/_/g, ' ').slice(0, 60)] = f[k].slice(0, 300); });
      var plat = String(f.platform || '').toLowerCase();
      var lead = {
        nombre: nombre || 'Lead Meta', telefono: tel, email: email, canal: 'meta', campana: f.campaign_name || f.form_name || '',
        respuestas: resp, mensaje: f.form_name ? 'Formulario Meta: ' + f.form_name : '',
        origen: { utm_source: plat === 'ig' ? 'instagram' : 'facebook', utm_medium: 'lead_ads', utm_campaign: f.campaign_name || '', utm_content: f.ad_name || '', utm_term: f.adset_name || '', meta_lead_id: f.id || '' },
      };
      var res = UrlFetchApp.fetch(CRM_URL.replace(/\/+$/, '') + '/api/lead?fuente=externo', {
        method: 'post', contentType: 'application/json', payload: JSON.stringify(lead), headers: { 'x-api-key': CLAVE }, muteHttpExceptions: true,
      });
      var ok = res.getResponseCode() === 200;
      sh.getRange(DESDE_FILA + i, cCrm + 1).setValue(ok ? 'enviado ' + Utilities.formatDate(new Date(), 'America/Santiago', 'yyyy-MM-dd HH:mm') : '');
      if (ok) enviados++; else { errores++; Logger.log('Fila ' + (DESDE_FILA + i) + ': ' + res.getResponseCode() + ' ' + res.getContentText().slice(0, 200)); }
      if (errores >= 5) break; // algo está mal (clave o dirección): no insistir
    }
    Logger.log('Enviados al CRM: ' + enviados + (errores ? ' · con error: ' + errores : ''));
  } finally { lock.releaseLock(); }
}

function norm(h) {
  return String(h || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?]/g, '').replace(/\s+/g, '_');
}
