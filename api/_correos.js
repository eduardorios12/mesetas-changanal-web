// Correos personalizados a clientes, con la gráfica de los videos de Changanal.
// Cada correo se arma con lo que sabemos del lead: de qué anuncio vino, qué respondió en el formulario, qué ya recibió
// (brochure, cotización, visita) y lo que el vendedor anotó. La secuencia sigue el manual: primero se nutre y después
// se invita a visitar. Los textos propios del proyecto están en _proyecto.js › CORREO.
//
// tipos(): la secuencia y el estado de cada correo para un lead (enviado, recomendado, disponible).
// armar(): { asunto, html, text } listo para enviar por Resend o copiar en Gmail.
import { BASE, brochureUrl, lbl, today } from './_lib.js';
import { PROYECTO, CORREO } from './_proyecto.js';
import { firmaHtml, firmaTexto, datosFirma } from './_firma.js';
import { yaTieneBrochure } from './_auto.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const WA_EJECUTIVO = 'Conversar con un ejecutivo';
const COL = { naranjo: '#ff9966', grafito: '#2b2e35', txt: '#3d3f45', mute: '#8d8d8d', fondo: '#eef2f4', arena: '#f7f4ef', azul: '#2f7fb3' };
const FONT = "Lato,'Helvetica Neue',Helvetica,Arial,sans-serif";
const cap = w => w ? w.charAt(0).toLocaleUpperCase('es-CL') + w.slice(1).toLocaleLowerCase('es-CL') : '';
const primer = n => cap(String(n || '').trim().split(/\s+/)[0] || '');
const dias = (a, b = new Date().toISOString()) => (new Date(b) - new Date(a)) / 864e5;
const fLarga = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Santiago' }) : '';

// ---------- la secuencia ----------
export const TIPOS = [
  { id: 'primero', nombre: '1 · Primer correo', desc: 'Bienvenida según el anuncio y sus respuestas, lo que hace distinto a Changanal y su brochure personal.' },
  { id: 'nutricion', nombre: '2 · El proyecto', desc: 'Nutrición (día 1): el concepto, la comunidad, las áreas comunes y la forma de pago que le acomoda.' },
  { id: 'visita', nombre: '3 · Invitar a la visita', desc: 'Recién después de nutrir (día 4): caminar el proyecto (o videollamada si la pidió).' },
  { id: 'cotizacion', nombre: '4 · Cotización', desc: 'El sitio cotizado, con el link a la cotización formal.', requiere: 'cotizacion' },
  { id: 'seg_cotizacion', nombre: '5 · Seguimiento de cotización', desc: 'Según si abrió o no la cotización.', requiere: 'cotizacion' },
  { id: 'postvisita', nombre: '6 · Después de la visita', desc: 'Gracias por venir, el sitio que le gustó y la reserva.' },
  { id: 'seguimiento', nombre: '7 · Seguimiento', desc: 'Suave, cuando no hay respuesta o para reactivar.' },
];
const enviados = l => {
  const m = {};
  (l.historial || []).forEach(h => { if (h.tipo === 'email' && /^mail_/.test(h.plant || '')) m[h.plant.slice(5)] = h.t; });
  // la cotización enviada por correo con la plantilla antigua cuenta como correo de cotización
  (l.historial || []).forEach(h => { if (!m.cotizacion && h.tipo === 'cotizacion' && /enviada por email/i.test(h.txt || '')) m.cotizacion = h.t; });
  return m;
};
const ultCot = (db, l) => db.quotes.filter(q => q.lead_id === l.id && q.estado !== 'anulada').sort((a, b) => String(a.creado).localeCompare(String(b.creado))).at(-1) || null;
const visito = l => ['visito', 'negociacion', 'reserva', 'vendido'].includes(l.etapa) || (l.historial || []).some(h => h.tipo === 'visita' || (h.tipo === 'actividad' && /visita/i.test(h.txt || '')));

// El correo que toca ahora, según la etapa, lo que ya recibió y lo que hizo el vendedor.
export function recomendado(db, l) {
  const e = enviados(l), q = ultCot(db, l);
  if (l.etapa === 'vendido') return null;
  if (l.etapa === 'perdido') return 'seguimiento';
  if (q && !e.cotizacion && ['enviada', 'vista', 'borrador'].includes(q.estado)) return 'cotizacion';
  if (q && e.cotizacion && !e.seg_cotizacion && dias(e.cotizacion) >= 2) return 'seg_cotizacion';
  if (visito(l) && !e.postvisita) return 'postvisita';
  if (!e.primero) return 'primero';
  if (!e.nutricion) return 'nutricion';
  if (!e.visita && !visito(l)) return 'visita';
  return 'seguimiento';
}
export function tipos(db, l) {
  const e = enviados(l), q = ultCot(db, l), rec = recomendado(db, l);
  return TIPOS.map(t => ({ id: t.id, nombre: t.nombre, desc: t.desc, enviado: e[t.id] || null, recomendado: t.id === rec, ok: !(t.requiere === 'cotizacion' && !q), motivo: t.requiere === 'cotizacion' && !q ? 'Primero crea una cotización' : '' }));
}

// ---------- de dónde viene ----------
export function fuente(l) {
  const o = l.origen || {};
  const notas = [l.mensaje, ...(l.notas || []).slice(0, 3).map(n => n.txt)].join(' ');
  const enNota = (notas.match(/anuncio ([^).;\n]+)/i) || [])[1] || '';
  const ad = o.utm_content || o.ad_name || enNota;
  const anuncio = CORREO.buscarAnuncio([ad, o.utm_term, o.adset_name].join(' | '));
  const p = N([o.platform, o.utm_source, notas].join(' '));
  const red = /\big\b|instagram|\(ig,/.test(p) ? 'Instagram' : /\bfb\b|facebook|\(fb,/.test(p) ? 'Facebook' : '';
  const meta = l.canal === 'meta' || /meta|facebook|instagram|\big\b|\bfb\b/.test(N(o.utm_source));
  return { anuncio, red, meta, web: l.canal === 'web', adNombre: ad, campana: l.campana || o.utm_campaign || '' };
}

// ---------- piezas de texto ----------
function respuestas(l) {
  const out = [];
  if (l.uso && CORREO.uso[l.uso]) out.push(`Nos contaste que buscas ${CORREO.uso[l.uso]}${(l.plazo && CORREO.plazo[l.plazo]) || ''}.`);
  else if (l.plazo && CORREO.plazo[l.plazo]) out.push(`Nos contaste que estás buscando tu lugar frente al mar${CORREO.plazo[l.plazo]}.`);
  if (l.sueno && CORREO.sueno[l.sueno]) out.push(CORREO.sueno[l.sueno]);
  if (l.conoce_tongoy && CORREO.tongoy[l.conoce_tongoy]) out.push(CORREO.tongoy[l.conoce_tongoy]);
  return out.join(' ');
}
const pagoTxt = l => CORREO.pago[l.pago] || CORREO.pago.no_se;

function ctx(db, l, extra = {}) {
  const v = db.users.find(u => u.id === l.responsable_id);
  const f = datosFirma(db.config.empresa);
  const tel = (v && v.telefono) || f.tel;
  const q = ultCot(db, l), s = q ? (db.config.sitios || []).find(x => x.id === q.sitio_id) || q.sitio : null;
  return {
    n: primer(l.nombre) || 'Hola', l, f, q, s, src: fuente(l),
    vendedor: (v && v.nombre) || f.nombre, wa: 'https://wa.me/' + String(tel).replace(/\D/g, ''), tel,
    brochure: brochureUrl(l), yaBrochure: yaTieneBrochure(db, l), cot: q ? `${BASE()}/cotizacion?n=${q.id}&k=${q.token}` : '',
    nota: String(extra.nota || '').trim(),
  };
}
const waTxt = (c, t) => c.wa + '?text=' + encodeURIComponent(t);

// Contenido de cada correo: bloques que se dibujan igual en HTML y en texto.
//   p (párrafo) · difs (fotos con lo distinto) · banda (oferta) · btn · info (filas) · firma
function contenido(tipo, c) {
  const { n, l, src } = c, B = [];
  const nota = c.nota ? [{ k: 'p', s: c.nota }] : [];
  const banda = { k: 'banda' };
  if (tipo === 'primero') {
    const vino = src.anuncio ? `Gracias por dejarnos tus datos${src.red ? ' en ' + src.red : ''} después de ver ${src.anuncio.gancho}`
      : src.web ? 'Gracias por responder nuestro formulario *«Agenda tu visita»*. Te escribo para que conozcas con calma lo que hace distinto a Mesetas Changanal.'
      : src.meta ? `Gracias por dejarnos tus datos${src.red ? ' en ' + src.red : ''} en nuestro anuncio de los *últimos 5 sitios* frente a Playa Grande.`
      : 'Gracias por tu interés en *Mesetas Changanal*, en Playa Grande de Tongoy.';
    return {
      asunto: src.anuncio ? src.anuncio.asunto.replace('{n}', n) : `${n}, tu lugar frente al mar en Playa Grande`,
      pre: 'Lo que hace distinto a Changanal y tu brochure personal.',
      hero: 'hero-playa.jpg', kicker: 'Mesetas Changanal · Playa Grande, Tongoy', titulo: 'Primero el *paisaje*, después la parcela.',
      B: [{ k: 'p', s: `Hola ${n}:` }, { k: 'p', s: vino }, ...(respuestas(l) ? [{ k: 'p', s: respuestas(l) }] : []), ...nota,
        { k: 'h2', s: 'Lo que hace *distinto* a Changanal' }, { k: 'difs', d: ['mar', 'clusters', 'humedal', 'arquitectura'] }, banda,
        { k: 'p', s: `Te preparamos un *brochure personal* con tus respuestas, los sitios disponibles y las formas de pago${c.yaBrochure ? ' (te lo dejo de nuevo por si no lo tienes a mano)' : ''}:` },
        { k: 'btn', url: c.brochure, label: 'Descargar mi brochure (PDF)' },
        { k: 'p', s: '¿Qué te gustaría saber primero: ubicación, tamaños, precios o formas de pago? Respóndeme este correo o escríbeme por WhatsApp y te envío lo que necesites.' },
        { k: 'wa', url: waTxt(c, `Hola, soy ${n}. Recibí el correo de Mesetas Changanal y quiero conversar con un ejecutivo.`) },
        { k: 'p', s: 'Un saludo,' }],
    };
  }
  if (tipo === 'nutricion') {
    return {
      asunto: `${n}, no son parcelas comunes`, pre: 'El concepto, la comunidad y cómo pagar tu sitio en Changanal.',
      hero: 'hero-clusters.jpg', kicker: 'El proyecto', titulo: 'No son parcelas *comunes*.',
      B: [{ k: 'p', s: `Hola ${n}:` }, ...nota,
        { k: 'p', s: 'Te quiero contar un poco más de Changanal. Antes de dibujar un solo sitio, se estudió el paisaje: dónde corre el agua, dónde están las aves, de dónde viene el viento. Por eso las casas se agrupan en *clústeres* y la mayor parte del terreno queda libre, frente al mar y junto al humedal.' },
        { k: 'difs', d: ['comunidad', 'laguna', 'humedal', 'clusters'] },
        { k: 'h2', s: '¿Y cómo se *paga*?' }, { k: 'p', s: pagoTxt(l) },
        { k: 'info', rows: [['Precio', `desde *${CORREO.oferta.desde}* de pesos`], ['Financiamiento', 'pie 20% + cuotas con *crédito directo*, flexible según cada caso'], ['Disponibles', `quedan *${CORREO.oferta.sitios} sitios*`]] },
        { k: 'p', s: '¿Qué te gustaría saber: ubicación, tamaños, precios o formas de pago? Cuéntame y te envío la información.' },
        { k: 'wa', url: waTxt(c, `Hola, soy ${n}. Quiero conversar con un ejecutivo de Mesetas Changanal.`) },
        { k: 'link', url: c.brochure, label: 'Ver mi brochure personal (PDF)' }, { k: 'p', s: 'Un saludo,' }],
    };
  }
  if (tipo === 'visita') {
    const pidio = l.visita && CORREO.visita[l.visita];
    const agendada = l.visita_fecha && l.visita_fecha >= today();
    const intro = agendada ? `Te confirmo tu visita a Mesetas Changanal el *${fLarga(l.visita_fecha)}*${l.visita_hora ? ' a las *' + l.visita_hora + '*' : ''}. Te espero en la sala de ventas.`
      : l.visita === 'videollamada' ? 'Nos dijiste que te acomoda conocer el proyecto *por videollamada*. Coordinemos una: te muestro los sitios en el plano, las vistas y resolvemos tus preguntas en 20 minutos.'
      : `La mejor forma de conocer Changanal es *caminarlo* y mirar el mar desde tu futuro sitio.${pidio ? ` Nos dijiste que te gustaría venir ${pidio}: ¿qué día y hora te acomoda?` : ' ¿Qué día te acomoda venir?'}`;
    return {
      asunto: agendada ? `${n}, te esperamos en Changanal` : `${n}, ¿cuándo vienes a caminar Changanal?`, pre: 'Ven a ver el mar desde tu futuro sitio.',
      hero: 'hero-atardecer.jpg', kicker: 'Agenda tu visita', titulo: 'La mejor forma de conocerlo es *caminarlo*.',
      B: [{ k: 'p', s: `Hola ${n}:` }, ...nota, { k: 'p', s: intro },
        { k: 'info', rows: [['Dónde', PROYECTO.sala || 'Sala de ventas'], ['Cuánto dura', 'alrededor de 1 hora, recorriendo los sitios disponibles'], ['Qué traer', 'ropa cómoda y ganas de mirar lejos']] },
        { k: 'btn', url: waTxt(c, agendada ? `Hola, soy ${n}. Confirmo mi visita a Changanal.` : `Hola, soy ${n}. Quiero agendar mi visita a Changanal.`), label: agendada ? 'Confirmar por WhatsApp' : 'Agendar mi visita' },
        { k: 'link', url: PROYECTO.mapa, label: 'Ver la ubicación en el mapa' }, banda,
        { k: 'wa', url: waTxt(c, `Hola, soy ${n}. Quiero conversar con un ejecutivo sobre mi visita a Changanal.`) }, { k: 'p', s: 'Un saludo,' }],
    };
  }
  if (tipo === 'cotizacion') {
    const s = c.s || {};
    return {
      asunto: `Tu cotización del sitio ${c.q?.sitio_id || ''} · Mesetas Changanal`, pre: 'El sitio, sus condiciones de pago y el link para verla e imprimirla.',
      hero: 'hero-terraza.jpg', kicker: 'Tu cotización', titulo: `Tu sitio *${c.q?.sitio_id || ''}* frente a Playa Grande.`,
      B: [{ k: 'p', s: `Hola ${n}:` }, ...nota,
        { k: 'p', s: `Te envío la cotización formal del sitio *${c.q?.sitio_id || ''}*${s.sector ? ', sector ' + s.sector : ''}. Ahí están el plano, el precio y las alternativas de pago.` },
        { k: 'info', rows: [['Sitio', `${c.q?.sitio_id || ''}${s.sector ? ' · ' + s.sector : ''}`], ...(s.m2 ? [['Superficie', `*${Number(s.m2).toLocaleString('es-CL', { maximumFractionDigits: 0 })} m²*`]] : []), ['Forma de pago', CORREO.pago[l.pago] ? lbl('pago', l.pago) : 'contado, hipotecario o pie 20% + crédito directo'], ...(c.q?.vence ? [['Válida hasta', fLarga(c.q.vence)]] : [])] },
        { k: 'btn', url: c.cot, label: 'Ver mi cotización' },
        { k: 'p', s: pagoTxt(l) }, { k: 'p', s: '¿Te resuelvo alguna duda? Si quieres, la revisamos juntos por teléfono o en una visita al sitio.' },
        { k: 'wa', url: waTxt(c, `Hola, soy ${n}. Quiero conversar con un ejecutivo sobre mi cotización.`) }, { k: 'p', s: 'Un saludo,' }],
    };
  }
  if (tipo === 'seg_cotizacion') {
    const vista = (c.q?.vistas || []).length > 0;
    return {
      asunto: `${n}, ¿revisamos tu cotización?`, pre: vista ? 'Vi que abriste tu cotización: te ayudo con cualquier duda.' : 'Te dejo de nuevo el link de tu cotización.',
      hero: 'hero-terraza.jpg', kicker: 'Tu cotización', titulo: vista ? '¿Te quedó alguna *duda*?' : '¿Pudiste revisar tu *cotización*?',
      B: [{ k: 'p', s: `Hola ${n}:` }, ...nota,
        { k: 'p', s: vista ? `Vi que revisaste la cotización del sitio *${c.q?.sitio_id || ''}*. ¿Te resuelvo alguna duda? Podemos ver juntos la forma de pago que más te acomode.` : `Te escribo por la cotización del sitio *${c.q?.sitio_id || ''}* que te envié. Te la dejo de nuevo por si se te perdió entre los correos.` },
        { k: 'btn', url: c.cot, label: 'Ver mi cotización' }, banda,
        { k: 'p', s: 'Como quedan pocos sitios, si te gusta este te lo puedo dejar *reservado*: la reserva dura 1 mes y en ese tiempo vemos con calma el pie y la promesa.' },
        { k: 'wa', url: waTxt(c, `Hola, soy ${n}. Quiero conversar con un ejecutivo sobre mi cotización.`) }, { k: 'p', s: 'Un saludo,' }],
    };
  }
  if (tipo === 'postvisita') {
    return {
      asunto: `${n}, gracias por venir a Changanal`, pre: 'El sitio que más te gustó y cómo dejarlo reservado.',
      hero: 'hero-atardecer.jpg', kicker: 'Gracias por tu visita', titulo: 'Ahora ya *caminaste* Changanal.',
      B: [{ k: 'p', s: `Hola ${n}:` }, ...nota,
        { k: 'p', s: `Gracias por venir a conocer Mesetas Changanal. ¿Qué te pareció?${l.sitio ? ` Me quedé pensando en el sitio *${l.sitio}*.` : ' Me encantaría saber qué sitio te gustó más.'}` },
        { k: 'p', s: 'Como quedan los *últimos 5 sitios*, te puedo dejar el tuyo *reservado hoy* para que nadie más lo tome mientras lo decides.' },
        { k: 'info', rows: [['Reserva', 'dura *1 mes*, con comprobante'], ['En ese mes', 'vemos el pie y seguimos con la promesa o la escritura'], ['Financiamiento', 'pie 20% + cuotas con *crédito directo*, flexible según cada caso']] },
        { k: 'btn', url: waTxt(c, `Hola, soy ${n}. Quiero reservar mi sitio en Changanal.`), label: 'Quiero reservar mi sitio' },
        ...(c.cot ? [{ k: 'link', url: c.cot, label: 'Ver mi cotización' }] : []),
        { k: 'wa', url: waTxt(c, `Hola, soy ${n}. Quiero conversar con un ejecutivo.`) }, { k: 'p', s: 'Un saludo,' }],
    };
  }
  // seguimiento
  const perdido = l.etapa === 'perdido';
  return {
    asunto: perdido ? `${n}, ¿sigues buscando tu lugar frente al mar?` : `${n}, sigue habiendo un lugar para ti`, pre: 'Quedan los últimos 5 sitios frente a Playa Grande.',
    hero: 'hero-bahia.jpg', kicker: 'Mesetas Changanal', titulo: 'Sigue habiendo un lugar para ti *frente al mar*.',
    B: [{ k: 'p', s: `Hola ${n}:` }, ...nota,
      { k: 'p', s: perdido ? 'Hace un tiempo conversamos sobre los sitios frente a Playa Grande. Te escribo porque quedan los *últimos 5* y quería saber si sigues buscando tu lugar junto al mar.' : 'Te escribo para saber cómo vas. Sé que una decisión así se toma con calma, así que no quiero apurarte: solo contarte que quedan los *últimos 5 sitios*.' },
      { k: 'difs', d: ['mar', 'comunidad'] }, banda,
      { k: 'p', s: 'Si quieres, te llamo 5 minutos y te cuento lo que necesites. O respóndeme este correo cuando te acomode.' },
      { k: 'wa', url: waTxt(c, `Hola, soy ${n}. Sigo interesado en Changanal y quiero conversar con un ejecutivo.`) },
      { k: 'link', url: c.brochure, label: 'Ver mi brochure personal (PDF)' }, { k: 'p', s: 'Un saludo,' }],
  };
}

// ---------- dibujo (HTML para correo: tablas y estilos en línea) ----------
const resalta = s => esc(s).replace(/\*([^*]+)\*/g, `<span style="color:${COL.naranjo};font-weight:700">$1</span>`);
const plano = s => String(s || '').replace(/\*([^*]+)\*/g, '$1');

function html(p, c) {
  const IMG = BASE() + CORREO.img;
  const boton = (url, txt, sec) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 20px"><tr><td style="border-radius:30px;background:${sec ? '#ffffff' : COL.naranjo};${sec ? `border:2px solid ${COL.naranjo};` : ''}">` +
    `<a href="${esc(url)}" style="display:inline-block;padding:13px 28px;font-family:${FONT};font-size:15px;font-weight:700;letter-spacing:.3px;color:${sec ? COL.naranjo : '#ffffff'};text-decoration:none">${esc(txt)}</a></td></tr></table>`;
  const dif = k => { const d = CORREO.dif[k]; if (!d) return ''; return `<div style="display:inline-block;vertical-align:top;width:100%;max-width:246px;margin:0 6px 18px;text-align:left">` +
    `<img src="${IMG + d.img}" width="246" alt="" style="display:block;width:100%;max-width:246px;height:auto;border:0;border-radius:6px">` +
    `<div style="font-family:${FONT};font-size:18px;line-height:24px;color:${COL.grafito};margin:12px 0 4px;font-weight:300">${resalta(d.t)}</div>` +
    `<div style="font-family:${FONT};font-size:14px;line-height:21px;color:${COL.txt}">${esc(d.s)}</div></div>`; };
  const cuerpo = p.B.map(b => {
    if (b.k === 'p') return `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:26px;color:${COL.txt}">${resalta(b.s).replace(/\n/g, '<br>')}</p>`;
    if (b.k === 'h2') return `<div style="margin:26px 0 14px;font-family:${FONT};font-size:22px;line-height:28px;font-weight:300;color:${COL.grafito}">${resalta(b.s)}</div>`;
    if (b.k === 'difs') return `<div style="text-align:center;font-size:0;margin:4px 0 6px">${b.d.map(dif).join('')}</div>`;
    if (b.k === 'btn') return boton(b.url, b.label);
    if (b.k === 'btn2') return boton(b.url, b.label, true);
    // WhatsApp «Conversar con un ejecutivo» (verde, igual que en la landing y el sitio)
    if (b.k === 'wa') return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 20px"><tr><td style="border-radius:30px;background:#25d366">` +
      `<a href="${esc(b.url)}" style="display:inline-block;padding:12px 26px 12px 18px;font-family:${FONT};font-size:15px;font-weight:700;letter-spacing:.3px;color:#ffffff;text-decoration:none">` +
      `<img src="${IMG}wa-blanco.png" width="20" height="20" alt="" style="display:inline-block;width:20px;height:20px;border:0;vertical-align:middle;margin:-3px 10px 0 0">${esc(WA_EJECUTIVO)}</a></td></tr></table>`;
    if (b.k === 'link') return `<p style="margin:-6px 0 18px;font-family:${FONT};font-size:14px"><a href="${esc(b.url)}" style="color:${COL.naranjo};font-weight:700;text-decoration:none">${esc(b.label)} →</a></p>`;
    if (b.k === 'info') return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px;background:${COL.arena};border-radius:8px">` +
      b.rows.map((r, i) => `<tr><td style="padding:${i ? 8 : 16}px 0 ${i === b.rows.length - 1 ? 16 : 8}px 20px;width:34%;font-family:${FONT};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${COL.mute};vertical-align:top">${esc(r[0])}</td>` +
        `<td style="padding:${i ? 8 : 16}px 20px ${i === b.rows.length - 1 ? 16 : 8}px 8px;font-family:${FONT};font-size:15px;line-height:22px;color:${COL.grafito}">${resalta(r[1])}</td></tr>`).join('') + '</table>';
    if (b.k === 'banda') return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr>` +
      `<td background="${IMG}hero-bahia.jpg" bgcolor="${COL.azul}" style="background:${COL.azul} url('${IMG}hero-bahia.jpg') center/cover no-repeat;border-radius:8px;padding:26px 20px;text-align:center">` +
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr><td style="background:rgba(255,255,255,.9);background-color:#ffffff;background-color:rgba(255,255,255,.9);border-radius:8px;padding:18px 26px;box-shadow:0 6px 24px rgba(20,40,60,.25);text-align:center">` +
      `<div style="font-family:${FONT};font-size:12px;letter-spacing:2.5px;text-transform:uppercase;color:${COL.naranjo};font-weight:700">Últimos ${CORREO.oferta.sitios} sitios</div>` +
      `<div style="font-family:${FONT};font-size:26px;line-height:32px;font-weight:300;color:${COL.grafito};margin:4px 0">desde <span style="color:${COL.naranjo};font-weight:700">${esc(CORREO.oferta.desde)}</span></div>` +
      `<div style="font-family:${FONT};font-size:13px;color:${COL.txt}">${esc(CORREO.oferta.pago)}</div></td></tr></table></td></tr></table>`;
    return '';
  }).join('');
  const hFig = `<img src="${IMG}h-naranja.png" width="10" height="25" alt="" style="display:inline-block;width:10px;height:25px;border:0;vertical-align:middle;margin-right:10px">`;
  const pie = `Recibes este correo porque nos dejaste tus datos para conocer ${esc(PROYECTO.nombre)}. Si prefieres no recibir más correos, respóndenos «no más correos» y no te volveremos a escribir.`;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">` +
    `<title>${esc(plano(p.asunto))}</title><link href="https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700&display=swap" rel="stylesheet">` +
    `<style>@media (max-width:620px){.wrap{padding:0!important}.pad{padding-left:22px!important;padding-right:22px!important}.hero{height:300px!important}.h1{font-size:26px!important;line-height:32px!important}}</style></head>` +
    `<body style="margin:0;padding:0;background:${COL.fondo}">` +
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(p.pre)}</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COL.fondo}"><tr><td align="center" class="wrap" style="padding:28px 12px">` +
    `<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:10px;overflow:hidden">` +
    // logo
    `<tr><td align="center" style="padding:22px 20px 18px"><img src="${BASE()}/img/general/logo-firma.png" width="168" alt="${esc(PROYECTO.nombre)}" style="display:block;width:168px;height:auto;border:0"></td></tr>` +
    // foto azul con el panel translúcido (como los videos)
    `<tr><td class="hero" background="${IMG + p.hero}" bgcolor="${COL.azul}" height="340" valign="bottom" style="height:340px;background:${COL.azul} url('${IMG + p.hero}') center/cover no-repeat;padding:0 24px 26px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:#ffffff;background-color:rgba(255,255,255,.88);border-radius:10px;padding:20px 24px;box-shadow:0 8px 30px rgba(20,40,60,.28)">` +
    `<div style="font-family:${FONT};font-size:12px;line-height:25px;letter-spacing:2.5px;text-transform:uppercase;color:${COL.naranjo};font-weight:700">${hFig}${esc(p.kicker)}</div>` +
    `<div class="h1" style="font-family:${FONT};font-size:30px;line-height:37px;font-weight:300;color:${COL.grafito};margin-top:6px">${resalta(p.titulo)}</div>` +
    `</td></tr></table></td></tr>` +
    `<tr><td class="pad" style="padding:32px 40px 8px">${cuerpo}</td></tr>` +
    `<tr><td class="pad" style="padding:6px 40px 30px"><div style="border-top:1px solid #e6e1d8;padding-top:20px">${firmaHtml(c.empresa)}</div></td></tr>` +
    `</table>` +
    `<div style="max-width:560px;margin:18px auto 0;font-family:${FONT};font-size:11px;line-height:17px;color:${COL.mute};text-align:center">${esc(PROYECTO.nombre)} · ${esc(PROYECTO.lugar)}<br>${pie}</div>` +
    `</td></tr></table></body></html>`;
}

function texto(p, c) {
  const out = [];
  p.B.forEach(b => {
    if (b.k === 'p' || b.k === 'h2') out.push(plano(b.s));
    else if (b.k === 'difs') out.push(b.d.map(k => CORREO.dif[k] && `• ${plano(CORREO.dif[k].t)}: ${CORREO.dif[k].s}`).filter(Boolean).join('\n'));
    else if (b.k === 'btn' || b.k === 'btn2' || b.k === 'link') out.push(`${b.label}:\n${b.url}`);
    else if (b.k === 'wa') out.push(`${WA_EJECUTIVO} por WhatsApp:\n${b.url}`);
    else if (b.k === 'info') out.push(b.rows.map(r => `${r[0]}: ${plano(r[1])}`).join('\n'));
    else if (b.k === 'banda') out.push(`Últimos ${CORREO.oferta.sitios} sitios, desde ${CORREO.oferta.desde} de pesos (${CORREO.oferta.pago}).`);
  });
  out.push(firmaTexto(c.empresa));
  return out.join('\n\n');
}

// Arma el correo. opts: { nota (párrafo personal del vendedor o de la IA), asunto (si el vendedor lo cambió) }.
export function armar(db, l, tipo, opts = {}) {
  if (!TIPOS.some(t => t.id === tipo)) tipo = recomendado(db, l) || 'seguimiento';
  const c = { ...ctx(db, l, opts), empresa: db.config.empresa };
  if (TIPOS.find(t => t.id === tipo).requiere === 'cotizacion' && !c.q) throw Object.assign(new Error('Este correo necesita una cotización: créala primero con «Cotizar».'), { code: 400 });
  const p = contenido(tipo, c);
  if (opts.asunto) p.asunto = String(opts.asunto).slice(0, 150);
  const lleva = p.B.some(b => b.url === c.brochure);
  return { tipo, asunto: plano(p.asunto), html: html(p, c), text: texto(p, c), brochure: lleva, fuente: { anuncio: c.src.anuncio?.nombre || '', red: c.src.red, ad: c.src.adNombre, web: c.src.web } };
}

// Contexto para que la IA escriba el párrafo personal con las notas del vendedor.
export function pedidoIA(db, l, tipo) {
  const c = ctx(db, l), t = TIPOS.find(x => x.id === tipo) || TIPOS[0];
  const notas = (l.notas || []).slice(-8).map(x => `- ${x.txt}`).join('\n');
  const hist = (l.historial || []).filter(h => h.tipo !== 'nota').slice(-12).map(h => `- ${String(h.t).slice(0, 10)}: ${h.txt}`).join('\n');
  return `Escribe el párrafo personal de un correo a ${c.n} (cliente real de Mesetas Changanal). El correo es «${t.nombre}»: ${t.desc}\n` +
    `El resto del correo ya está escrito (saludo, fotos, oferta, botones y firma): tú escribes solo 1 a 3 frases que conecten con lo que el vendedor anotó y con lo que el cliente ya vivió, en primera persona del vendedor, cercano, español de Chile, sin saludo ni despedida, sin inventar datos ni precios. Marca entre *asteriscos* una o dos palabras clave (se ven en naranjo). Si no hay notas útiles, responde con una frase breve basada en sus respuestas del formulario. No menciones herramientas, automatizaciones ni al asistente.\n` +
    `Anuncio del que vino: ${c.src.anuncio ? c.src.anuncio.nombre : c.src.adNombre || (c.src.web ? 'landing «Agenda tu visita»' : 'sin dato')}\n` +
    `Respuestas: uso ${lbl('uso', l.uso) || '—'} · plazo ${lbl('plazo', l.plazo) || '—'} · pago ${lbl('pago', l.pago) || '—'} · presupuesto ${lbl('presupuesto', l.presupuesto) || '—'} · visita ${lbl('visita', l.visita) || '—'}` +
    (l.respuestas ? ' · ' + Object.entries(l.respuestas).map(([q, a]) => `${q}: ${a}`).join(' · ') : '') + '\n' +
    (notas ? `Notas del vendedor:\n${notas}\n` : 'Sin notas del vendedor.\n') + (hist ? `Historial reciente:\n${hist}\n` : '') +
    'Responde SOLO con el párrafo.';
}
