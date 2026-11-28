// Utilidades compartidas: almacenamiento de leads (Vercel Blob privado), puntaje, sesión del CRM y avisos.
import { put, get, list } from '@vercel/blob';
import crypto from 'node:crypto';

export const ETAPAS = ['nuevo', 'contactado', 'visita_agendada', 'visito', 'negociacion', 'reserva', 'vendido', 'perdido'];
const PREFIX = 'leads/';

// ---------- almacenamiento ----------
export async function saveLead(lead) {
  lead.actualizado = new Date().toISOString();
  await put(PREFIX + lead.id + '.json', JSON.stringify(lead), {
    access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60,
  });
  return lead;
}
export async function getLead(id) {
  if (!/^[a-z0-9-]{6,40}$/i.test(id || '')) return null;
  const r = await get(PREFIX + id + '.json', { access: 'private', useCache: false });
  if (!r) return null;
  return await new Response(r.stream).json();
}
export async function allLeads() {
  const blobs = []; let cursor;
  do { const r = await list({ prefix: PREFIX, limit: 1000, cursor }); blobs.push(...r.blobs); cursor = r.hasMore ? r.cursor : null; } while (cursor);
  const out = []; const ids = blobs.map(b => b.pathname.slice(PREFIX.length, -5));
  for (let i = 0; i < ids.length; i += 20) {
    const chunk = await Promise.all(ids.slice(i, i + 20).map(id => getLead(id).catch(() => null)));
    out.push(...chunk.filter(Boolean));
  }
  return out.sort((a, b) => (b.creado || '').localeCompare(a.creado || ''));
}
export function newId() {
  const d = new Date(); const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${crypto.randomBytes(4).toString('hex')}`;
}

// ---------- calificación ----------
const PTS = {
  plazo: { '0-3': 35, '3-6': 25, '6-12': 12, explorando: 0 },
  pago: { contado: 30, credito_hipotecario: 20, financiamiento_directo: 18, venta_propiedad: 12, no_se: 4 },
  presupuesto: { mas_80: 25, '60_80': 22, hasta_60: 10, por_definir: 6 },
  visita: { este_fin_de_semana: 10, proxima_semana: 8, este_mes: 5, videollamada: 3 },
};
const BONO = { conoce_changanal: { visitado: 5, redes: 2 }, sueno: { si_siempre: 3 } };
export function score(l) {
  const s = Math.min(100, Object.keys(PTS).reduce((t, k) => t + (PTS[k][l[k]] || 0), 0) + Object.keys(BONO).reduce((t, k) => t + (BONO[k][l[k]] || 0), 0));
  return { puntaje: s, temperatura: s >= 70 ? 'caliente' : s >= 45 ? 'tibio' : 'frio' };
}
export const LABEL = {
  uso: { vivir: 'Vivir todo el año', segunda_vivienda: 'Segunda vivienda', inversion: 'Inversión' },
  plazo: { '0-3': '0 a 3 meses', '3-6': '3 a 6 meses', '6-12': '6 a 12 meses', explorando: 'Solo mirando' },
  pago: { contado: 'Contado', credito_hipotecario: 'Crédito hipotecario', financiamiento_directo: 'Pie + cuotas', venta_propiedad: 'Venta de otra propiedad', no_se: 'No sabe aún' },
  presupuesto: { hasta_60: 'Hasta $60 M', '60_80': '$60 a $80 M', mas_80: 'Más de $80 M', por_definir: 'Por definir' },
  visita: { este_fin_de_semana: 'Este fin de semana', proxima_semana: 'Próxima semana', este_mes: 'Este mes', videollamada: 'Videollamada' },
  sueno: { si_siempre: 'Sí, desde siempre', si: 'Sí, alguna vez', no: 'No tanto' },
  conoce_tongoy: { seguido: 'Sí, va seguido', alguna_vez: 'Ha ido alguna vez', no: 'No lo conoce' },
  escucho_tongoy: { si: 'Le suena', no: 'Nunca' },
  conoce_playa: { si: 'Sí', no: 'Todavía no' },
  conoce_changanal: { visitado: 'Lo visitó', redes: 'Lo vio en redes/web', no: 'No lo conocía' },
};
export const lbl = (k, v) => (LABEL[k] && LABEL[k][v]) || v || '';

// ---------- sesión del CRM ----------
const SECRET = () => process.env.CRM_SECRET || process.env.CRM_PASSWORD || '';
const sign = v => crypto.createHmac('sha256', SECRET()).update(v).digest('hex');
export function sessionCookie() {
  const exp = String(Date.now() + 30 * 864e5); const v = exp + '.' + sign(exp);
  return `chg_crm=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 86400}`;
}
export function authed(req) {
  if (!SECRET()) return false;
  const m = /(?:^|;\s*)chg_crm=(\d+)\.([a-f0-9]{64})/.exec(req.headers.cookie || '');
  if (!m || Number(m[1]) < Date.now()) return false;
  const a = Buffer.from(sign(m[1])), b = Buffer.from(m[2]);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function checkPassword(p) {
  const want = process.env.CRM_PASSWORD || ''; if (!want || typeof p !== 'string') return false;
  const a = crypto.createHash('sha256').update(p).digest(), b = crypto.createHash('sha256').update(want).digest();
  return crypto.timingSafeEqual(a, b);
}

// ---------- avisos (cada uno se activa solo si su variable de entorno existe) ----------
const withTimeout = (p, ms = 6000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
const post = (url, body, headers = {}) => withTimeout(fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }));

export function resumen(l) {
  return `${l.nombre} · ${l.telefono} · ${l.email}\nUso: ${lbl('uso', l.uso)} · Plazo: ${lbl('plazo', l.plazo)}\nPago: ${lbl('pago', l.pago)} · Presupuesto: ${lbl('presupuesto', l.presupuesto)}\nVisita: ${lbl('visita', l.visita)} · Puntaje ${l.puntaje} (${l.temperatura})\nSueño mar: ${lbl('sueno', l.sueno)} · Tongoy: ${lbl('conoce_tongoy', l.conoce_tongoy)} · Changanal: ${lbl('conoce_changanal', l.conoce_changanal)}`;
}

// Google Sheets: Apps Script publicado como aplicación web (ver docs/integraciones.md)
async function toSheets(l) {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL; if (!url) return 'off';
  await post(url, {
    id: l.id, fecha: l.creado, nombre: l.nombre, telefono: l.telefono, email: l.email,
    uso: lbl('uso', l.uso), plazo: lbl('plazo', l.plazo), pago: lbl('pago', l.pago), presupuesto: lbl('presupuesto', l.presupuesto),
    visita: lbl('visita', l.visita), puntaje: l.puntaje, temperatura: l.temperatura, etapa: l.etapa,
    sueno: lbl('sueno', l.sueno), conoce_tongoy: lbl('conoce_tongoy', l.conoce_tongoy), conoce_changanal: lbl('conoce_changanal', l.conoce_changanal),
    secret: process.env.GOOGLE_SHEETS_SECRET || '',
    utm_source: l.origen?.utm_source || '', utm_campaign: l.origen?.utm_campaign || '', utm_content: l.origen?.utm_content || '',
  });
  return 'ok';
}
// Google Chat: webhook entrante de un espacio (Apps e integraciones > Webhooks)
async function toChat(l) {
  const url = process.env.GOOGLE_CHAT_WEBHOOK_URL; if (!url) return 'off';
  const ico = { caliente: '🔥', tibio: '🌤️', frio: '❄️' }[l.temperatura] || '';
  const base = process.env.PUBLIC_URL || 'https://mesetas-changanal-web.vercel.app';
  await post(url, { text: `${ico} *Nuevo lead Changanal* (${l.temperatura})\n${resumen(l)}\nWhatsApp: https://wa.me/${l.telefono.replace(/\D/g, '')}\nCRM: ${base}/crm#${l.id}` });
  return 'ok';
}
// Correo a ventas con Resend (opcional)
async function toEmail(l) {
  const key = process.env.RESEND_API_KEY; if (!key) return 'off';
  await post('https://api.resend.com/emails', {
    from: process.env.EMAIL_FROM || 'Changanal Leads <onboarding@resend.dev>', to: (process.env.NOTIFY_EMAIL || 'ventas@changanal.cl').split(','),
    subject: `Nuevo lead (${l.temperatura}) · ${l.nombre}`, text: resumen(l),
  }, { Authorization: 'Bearer ' + key });
  return 'ok';
}
// WhatsApp Business (Meta Cloud API): envía al cliente una plantilla aprobada con el brochure en PDF
export async function sendWhatsApp(l) {
  const token = process.env.WHATSAPP_TOKEN, phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID; if (!token || !phoneId) return 'off';
  const base = process.env.PUBLIC_URL || 'https://mesetas-changanal-web.vercel.app';
  const r = await post(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    messaging_product: 'whatsapp', to: l.telefono.replace(/\D/g, ''), type: 'template',
    template: {
      name: process.env.WHATSAPP_TEMPLATE || 'brochure_changanal', language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'es' },
      components: [
        { type: 'header', parameters: [{ type: 'document', document: { link: process.env.BROCHURE_URL || base + '/brochure/mesetas-changanal-brochure.pdf', filename: 'Mesetas-Changanal-brochure.pdf' } }] },
        { type: 'body', parameters: [{ type: 'text', text: (l.nombre || '').split(' ')[0] || 'hola' }] },
      ],
    },
  }, { Authorization: 'Bearer ' + token });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('WhatsApp API: ' + JSON.stringify(j.error || j).slice(0, 300));
  return 'ok';
}
export async function notifyAll(l) {
  const names = ['sheets', 'chat', 'email', 'whatsapp'];
  const res = await Promise.allSettled([toSheets(l), toChat(l), toEmail(l), sendWhatsApp(l)]);
  const out = {}; res.forEach((r, i) => { out[names[i]] = r.status === 'fulfilled' ? r.value : 'error: ' + r.reason?.message; });
  return out;
}

export function json(res, code, body, headers = {}) {
  res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store');
  Object.entries(headers).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(body));
}
export async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = []; for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return {}; }
}
export const clean = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
