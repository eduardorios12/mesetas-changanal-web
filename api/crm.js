// /api/crm?a=...: API del CRM (requiere sesión, salvo login).
import { allLeads, getLead, saveLead, newId, score, sendWhatsApp, ETAPAS, LABEL, lbl, authed, checkPassword, sessionCookie, json, body, clean } from './_lib.js';

const CAMPOS = ['etapa', 'visita_fecha', 'visita_hora', 'responsable', 'sitio', 'valor', 'proxima_accion', 'proxima_fecha', 'motivo_perdida',
  'nombre', 'telefono', 'email', 'uso', 'plazo', 'pago', 'presupuesto', 'visita'];
const EN = { nuevo: 'Nuevo', contactado: 'Contactado', visita_agendada: 'Visita agendada', visito: 'Visitó', negociacion: 'Negociación', reserva: 'Reserva / promesa', vendido: 'Vendido', perdido: 'Perdido' };
const ETQ = { etapa: 'Etapa', visita_fecha: 'Fecha de visita', visita_hora: 'Hora de visita', responsable: 'Responsable', sitio: 'Sitio', valor: 'Valor',
  proxima_accion: 'Próxima acción', proxima_fecha: 'Fecha próxima acción', motivo_perdida: 'Motivo de pérdida' };

export default async function handler(req, res) {
  const a = (req.query && req.query.a) || new URL(req.url, 'http://x').searchParams.get('a');
  if (a === 'login' && req.method === 'POST') {
    const d = await body(req);
    if (!checkPassword(d.password)) { await new Promise(r => setTimeout(r, 800)); return json(res, 401, { ok: false }); }
    return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie() });
  }
  if (a === 'logout') return json(res, 200, { ok: true }, { 'Set-Cookie': 'chg_crm=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
  if (!authed(req)) return json(res, 401, { ok: false, error: 'sesion' });

  try {
    if (a === 'me') return json(res, 200, { ok: true, etapas: ETAPAS, labels: LABEL, integraciones: integraciones() });
    if (a === 'leads') return json(res, 200, { ok: true, leads: await allLeads() });

    if (a === 'update' && req.method === 'POST') {
      const d = await body(req); const l = await getLead(d.id); if (!l) return json(res, 404, { ok: false });
      const now = new Date().toISOString(), p = d.patch || {};
      for (const k of CAMPOS) if (k in p) {
        let v = clean(p[k], 300); if (k === 'etapa' && !ETAPAS.includes(v)) continue;
        if (String(l[k] ?? '') === v) continue;
        if (ETQ[k]) l.historial.push({ t: now, tipo: k === 'etapa' ? 'etapa' : 'cambio', txt: k === 'etapa' ? `Etapa: ${EN[l.etapa] || l.etapa} → ${EN[v] || v}` : `${ETQ[k]}: ${v || '—'}` });
        l[k] = v;
      }
      if (['uso', 'plazo', 'pago', 'presupuesto', 'visita'].some(k => k in p)) Object.assign(l, score(l));
      if (d.nota) { const n = { t: now, txt: clean(d.nota, 2000), autor: clean(d.autor, 40) }; l.notas.push(n); l.historial.push({ t: now, tipo: 'nota', txt: n.txt }); }
      if (d.evento) l.historial.push({ t: now, tipo: clean(d.evento.tipo, 20), txt: clean(d.evento.txt, 300) });
      return json(res, 200, { ok: true, lead: await saveLead(l) });
    }

    if (a === 'create' && req.method === 'POST') {
      const d = await body(req); const now = new Date().toISOString();
      const tel = clean(d.telefono, 20).replace(/\D/g, '').replace(/^56/, '');
      const l = { id: newId(), creado: now, etapa: ETAPAS.includes(d.etapa) ? d.etapa : 'nuevo', nombre: clean(d.nombre, 80), telefono: tel ? '+56' + tel : '', email: clean(d.email, 120),
        uso: clean(d.uso, 30), plazo: clean(d.plazo, 30), pago: clean(d.pago, 30), presupuesto: clean(d.presupuesto, 30), visita: clean(d.visita, 30),
        origen: { utm_source: clean(d.fuente, 60) || 'manual' }, notas: [], historial: [{ t: now, tipo: 'creado', txt: 'Lead ingresado a mano en el CRM' }],
        visita_fecha: '', visita_hora: '', responsable: clean(d.responsable, 40), sitio: '', proxima_accion: 'Primer contacto', proxima_fecha: now.slice(0, 10) };
      if (!l.nombre) return json(res, 400, { ok: false, error: 'nombre' });
      Object.assign(l, score(l));
      return json(res, 200, { ok: true, lead: await saveLead(l) });
    }

    if (a === 'wa_send' && req.method === 'POST') {
      const d = await body(req); const l = await getLead(d.id); if (!l) return json(res, 404, { ok: false });
      const r = await sendWhatsApp(l);
      if (r === 'off') return json(res, 200, { ok: false, error: 'WhatsApp Business API no configurada' });
      l.historial.push({ t: new Date().toISOString(), tipo: 'whatsapp', txt: 'Brochure enviado por WhatsApp (API) desde el CRM' });
      return json(res, 200, { ok: true, lead: await saveLead(l) });
    }

    if (a === 'csv') {
      const ls = await allLeads();
      const cols = ['id', 'creado', 'etapa', 'temperatura', 'puntaje', 'nombre', 'telefono', 'email', 'uso', 'plazo', 'pago', 'presupuesto', 'visita', 'visita_fecha', 'visita_hora', 'responsable', 'sitio', 'valor', 'proxima_accion', 'proxima_fecha', 'utm_source', 'utm_campaign', 'utm_content', 'ultima_nota'];
      const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
      const rows = ls.map(l => cols.map(c => esc(
        c.startsWith('utm_') ? l.origen?.[c] : c === 'ultima_nota' ? l.notas?.at(-1)?.txt : LABEL[c] ? lbl(c, l[c]) : l[c])).join(';'));
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="leads-changanal-${new Date().toISOString().slice(0, 10)}.csv"`);
      res.setHeader('Cache-Control', 'no-store');
      return res.end('﻿' + cols.join(';') + '\n' + rows.join('\n'));
    }
    return json(res, 400, { ok: false, error: 'accion' });
  } catch (e) {
    console.error('CRM', a, e);
    return json(res, 500, { ok: false, error: e.message });
  }
}

function integraciones() {
  const e = process.env;
  return { almacenamiento: !!e.BLOB_READ_WRITE_TOKEN, sheets: !!e.GOOGLE_SHEETS_WEBHOOK_URL, chat: !!e.GOOGLE_CHAT_WEBHOOK_URL, email: !!e.RESEND_API_KEY, whatsapp: !!(e.WHATSAPP_TOKEN && e.WHATSAPP_PHONE_NUMBER_ID) };
}
