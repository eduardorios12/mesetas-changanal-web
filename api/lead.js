// POST /api/lead: recibe el formulario de la landing, califica, guarda y avisa.
import { saveLead, newId, score, notifyAll, json, body, clean, LABEL } from './_lib.js';

const pick = (k, v) => (LABEL[k] && Object.prototype.hasOwnProperty.call(LABEL[k], v) ? v : '');

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { ok: false });
  const d = await body(req);
  if (d.empresa) return json(res, 200, { ok: true }); // trampa anti-bots
  const telefono = '+56' + clean(d.telefono, 20).replace(/\D/g, '').replace(/^56/, '');
  const lead = {
    id: newId(), creado: new Date().toISOString(), etapa: 'nuevo',
    nombre: clean(d.nombre, 80), telefono, email: clean(d.email, 120).toLowerCase(),
    uso: pick('uso', d.uso), plazo: pick('plazo', d.plazo), pago: pick('pago', d.pago),
    presupuesto: pick('presupuesto', d.presupuesto), visita: pick('visita', d.visita),
    sueno: pick('sueno', d.sueno), conoce_tongoy: pick('conoce_tongoy', d.conoce_tongoy), escucho_tongoy: pick('escucho_tongoy', d.escucho_tongoy),
    conoce_playa: pick('conoce_playa', d.conoce_playa), conoce_changanal: pick('conoce_changanal', d.conoce_changanal),
    acepta: !!d.acepta, pagina: clean(d.pagina, 80),
    origen: Object.fromEntries(Object.entries(d.origen || {}).slice(0, 12).map(([k, v]) => [clean(k, 30), clean(v, 300)])),
    ip_pais: req.headers['x-vercel-ip-country'] || '', ip_ciudad: decodeURIComponent(req.headers['x-vercel-ip-city'] || ''),
    notas: [], historial: [{ t: new Date().toISOString(), tipo: 'creado', txt: 'Lead desde la landing' }],
    visita_fecha: '', visita_hora: '', responsable: '', sitio: '', proxima_accion: 'Primer contacto por WhatsApp', proxima_fecha: new Date().toISOString().slice(0, 10),
  };
  if (lead.nombre.length < 2 || !/^\+569\d{8}$/.test(lead.telefono) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) {
    return json(res, 400, { ok: false, error: 'datos' });
  }
  Object.assign(lead, score(lead));
  let guardado = false;
  try { await saveLead(lead); guardado = true; } catch (e) { console.error('LEAD_NO_GUARDADO', e.message, JSON.stringify(lead)); }
  const avisos = await notifyAll(lead);
  if (avisos.whatsapp === 'ok') lead.historial.push({ t: new Date().toISOString(), tipo: 'whatsapp', txt: 'Brochure enviado automáticamente por WhatsApp' });
  lead.avisos = avisos;
  if (guardado) await saveLead(lead).catch(() => {});
  console.log('LEAD', lead.id, lead.temperatura, JSON.stringify(avisos));
  return json(res, 200, { ok: true, id: lead.id, guardado, temperatura: lead.temperatura, whatsapp_enviado: avisos.whatsapp === 'ok' });
}
