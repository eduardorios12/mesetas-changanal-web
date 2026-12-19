// GET /api/brochure: brochure PERSONAL en PDF, armado con las respuestas del formulario.
//   ?id=<lead>&k=<firma>  lee el lead del CRM (para links por WhatsApp o correo; la firma evita que otros lo abran).
//   ?n=<nombre>&uso=..&plazo=..&pago=..&presupuesto=..&visita=..&ct=..&cc=..&su=..  sin datos personales guardados (botón de /gracias).
// Pesa menos de 1,5 MB (el límite de respuesta de Vercel es 4,5 MB) y enlaza al brochure completo.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PDFDocument, rgb, PDFName, PDFString, pushGraphicsState, popGraphicsState, rectangle, clip, endPath } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { LABEL, BASE, clean, qp, brochureKey } from './_lib.js';

const A = path.join(process.cwd(), 'api', '_assets');
const WA = '56923768485';
const hex = h => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const C = { dark: hex('#24272d'), c6: hex('#2b2e35'), or: hex('#ff9966'), grey: hex('#eaeaea'), txt: hex('#4a4d54'), mute: hex('#8d8d8d'), white: rgb(1, 1, 1), sand: hex('#f6f3ee') };
const W = 842, H = 595; // A4 apaisado, igual que el brochure general


// ---------- contenido según las respuestas ----------
const pick = (k, v) => (LABEL[k] && Object.prototype.hasOwnProperty.call(LABEL[k], v) ? v : '');
const USO_T = { vivir: 'Para vivir frente al mar todo el año', segunda_vivienda: 'Tu segunda casa frente al mar', inversion: 'Una inversión frente al mar' };
const RAZONES = {
  vivir: [
    ['Listo para construir', 'Urbanización con agua y luz subterráneas y caminos interiores construidos. Tu sitio está listo para proyectar tu casa.'],
    ['Una comunidad real', 'Clústeres de hasta 6 sitios y vecinos que ya viven aquí, organizados para cuidar su entorno.'],
    ['Naturaleza todos los días', 'Humedal, flora nativa, aves y cielo limpio de noche, a pasos de Playa Grande.'],
  ],
  segunda_vivienda: [
    ['Llegar y desconectarte', 'Dos accesos: directo a Playa Grande o por el camino pavimentado a El Tangue.'],
    ['Espacio para tus visitas', 'La Casa de Huéspedes y los espacios comunes, como el Biotopo, la laguna y el Wind Pavillion, son parte del proyecto.'],
    ['Un lugar que mejora cada año', 'El paisaje nativo se regenera y la comunidad cuida su entorno, con caminatas al humedal y limpiezas de playa.'],
  ],
  inversion: [
    ['Plusvalía demostrada', 'Las etapas anteriores ya se vendieron y las primeras casas ya se habitan.'],
    ['Escasez real', 'Son los últimos 5 sitios del proyecto, en su etapa final, desde $58 millones.'],
    ['Un proyecto con firma', '12 años de proyecto y arquitectura de GUN Arquitectos, frente a Playa Grande de Tongoy.'],
  ],
};
const PAGO_T = {
  contado: 'Al contado puedes reservar tu sitio apenas lo elijas. En la visita te mostramos la lista de precios vigente de cada uno de los 5.',
  credito_hipotecario: 'Con crédito hipotecario te orientamos con los antecedentes del sitio que pide el banco y coordinamos contigo los plazos de la compra.',
  financiamiento_directo: 'Con un pie de 20% y el saldo en cuotas con crédito directo del proyecto, flexible según tu caso. En la visita revisamos contigo el plan de cuotas.',
  venta_propiedad: 'Si vas a financiar con la venta de otra propiedad, conversemos los plazos para que calcen con tu venta.',
  no_se: 'Te asesoramos sin compromiso: contado, crédito hipotecario o un pie de 20% más cuotas con crédito directo. Elegimos juntos la alternativa que te acomode.',
};
const PRES_T = {
  hasta_60: 'Los sitios parten desde $58 millones, así que hay una alternativa cerca de tu presupuesto.',
  '60_80': 'Entre $60 y $80 millones tienes más alternativas entre los 5 sitios. El valor de cada uno depende de su tamaño y ubicación.',
  mas_80: 'Con tu presupuesto puedes elegir con libertad entre los 5 sitios disponibles.',
  por_definir: 'Los sitios parten desde $58 millones. En la visita te mostramos el valor de cada uno para que lo definas con calma.',
};
const PLAZO_T = {
  '0-3': 'Quieres concretar en los próximos 3 meses: lo ideal es visitar pronto, mientras están disponibles los 5 sitios.',
  '3-6': 'Piensas concretar en 3 a 6 meses: conocer los sitios ahora te da más alternativas para elegir.',
  '6-12': 'Piensas concretar en 6 a 12 meses: conocer los sitios ahora te da más alternativas para elegir.',
  explorando: 'Estás explorando, y está bien: guarda este documento y ven a conocer el lugar cuando quieras.',
};
const VISITA_T = {
  este_fin_de_semana: 'Te esperamos este fin de semana', proxima_semana: 'Nos vemos la próxima semana', este_mes: 'Te esperamos este mes', videollamada: 'Partimos con una videollamada',
};

function fromQuery(req) {
  return {
    nombre: clean(qp(req, 'n'), 40), uso: pick('uso', qp(req, 'uso')), plazo: pick('plazo', qp(req, 'plazo')), pago: pick('pago', qp(req, 'pago')),
    presupuesto: pick('presupuesto', qp(req, 'presupuesto')), visita: pick('visita', qp(req, 'visita')), sueno: pick('sueno', qp(req, 'su')),
    conoce_tongoy: pick('conoce_tongoy', qp(req, 'ct')), conoce_changanal: pick('conoce_changanal', qp(req, 'cc')), id: '',
  };
}
async function marcarVista(id) {
  const { tx, hist } = await import('./_db.js');
  let lead = null;
  await tx(db => {
    const l = db.leads.find(x => x.id === id); if (!l) return true;
    const last = (l.historial || []).filter(h => h.tipo === 'brochure_vista').at(-1);
    if (last && Date.now() - new Date(last.t) < 6 * 36e5) return true; // una vez cada 6 horas basta
    hist(l, 'brochure_vista', 'El cliente abrió su brochure personal');
    l.brochure_vistas = (l.brochure_vistas || 0) + 1;
    lead = l;
    return true;
  });
  if (lead) { const { pushSenal } = await import('./_push.js'); await pushSenal(lead, '📖 ' + (lead.nombre || 'Un cliente') + ' abrió su brochure', 'Está mirando Changanal ahora: buen momento para escribirle.'); }
}
async function fromCrm(id, k) {
  if (!/^[a-z0-9-]{6,40}$/i.test(id || '') || !k || k.length !== 16 || !crypto.timingSafeEqual(Buffer.from(k), Buffer.from(brochureKey(id)))) return null;
  const { load } = await import('./_db.js');
  const db = await load();
  return db.leads.find(l => l.id === id) || null;
}

// ---------- utilidades de dibujo ----------
function wrap(text, font, size, maxW) {
  const out = []; for (const para of String(text).split('\n')) {
    let line = ''; for (const w of para.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (font.widthOfTextAtSize(t, size) > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  } return out;
}
function T(p, text, x, y, o) { // devuelve la y siguiente
  const { font, size = 12, color = C.txt, maxW = 400, lh = 1.45, up = false } = o;
  const lines = wrap(up ? String(text).toLocaleUpperCase('es') : text, font, size, maxW);
  lines.forEach((l, i) => p.drawText(l, { x, y: y - size - i * size * lh, size, font, color }));
  return y - size - (lines.length - 1) * size * lh - size * (lh - 1) ;
}
function cover(p, img, x, y, w, h) { // imagen recortada para cubrir el rectángulo
  const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
  p.pushOperators(pushGraphicsState(), rectangle(x, y, w, h), clip(), endPath());
  p.drawImage(img, { x: x + (w - iw) / 2, y: y + (h - ih) / 2, width: iw, height: ih });
  p.pushOperators(popGraphicsState());
}
const HEX = 'M 0.5 0 L 1 0.25 L 1 0.75 L 0.5 1 L 0 0.75 L 0 0.25 Z';
const hexa = (p, x, y, s, color) => p.drawSvgPath(HEX, { x, y: y + s, scale: s, color });
function link(doc, p, x, y, w, h, uri) {
  const a = doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, y, x + w, y + h], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(uri) } });
  const ref = doc.context.register(a); const k = PDFName.of('Annots');
  const arr = p.node.lookup(k); if (arr) arr.push(ref); else p.node.set(k, doc.context.obj([ref]));
}
function button(doc, p, F, label, x, y, w, uri, dark) {
  const h = 38; p.drawRectangle({ x, y, width: w, height: h, color: dark ? C.white : C.or });
  const s = 10.5, t = label.toLocaleUpperCase('es'), tw = F.os.widthOfTextAtSize(t, s);
  p.drawText(t, { x: x + (w - tw) / 2, y: y + 14, size: s, font: F.os, color: dark ? C.c6 : C.white });
  link(doc, p, x, y, w, h, uri);
}
function footer(p, F, n, nombre, o = {}) {
  if (!o.noLeft) p.drawText('Mesetas Changanal · Playa Grande, Tongoy · +56 9 2376 8485 · ventas@changanal.cl', { x: o.x || 40, y: 22, size: 8, font: F.l4, color: C.mute });
  const r = (nombre ? 'Preparado para ' + nombre + '  ·  ' : '') + n; p.drawText(r, { x: W - 40 - F.l4.widthOfTextAtSize(r, 8), y: 22, size: 8, font: F.l4, color: o.light ? C.white : C.mute });
}
const sep = (p, x, y) => p.drawRectangle({ x, y, width: 120, height: 3, color: C.or });

// ---------- documento ----------
export async function buildPdf(l) {
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
  const rd = f => fs.readFileSync(path.join(A, f));
  const F = { l3: await doc.embedFont(rd('lato-300.ttf'), { subset: true }), l4: await doc.embedFont(rd('lato-400.ttf'), { subset: true }), os: await doc.embedFont(rd('opensans-400.ttf'), { subset: true }) };
  const I = {}; for (const n of ['playa-grande', 'hero', 'atardecer-casas', 'hexagonos', 'capsula-atardecer', 'terraza', 'laguna', 'humedal', 'pabellon', 'huespedes']) I[n] = await doc.embedJpg(rd(n + '.jpg'));
  const logoD = await doc.embedPng(rd('logo-oscuro.png')), logoW = await doc.embedPng(rd('logo-blanco.png'));
  const nombre = (l.nombre || '').trim().split(/\s+/)[0] || '';
  const Nom = nombre ? nombre.charAt(0).toLocaleUpperCase('es') + nombre.slice(1) : '';
  const ref = l.id ? l.id.slice(-6).toUpperCase() : '';
  const waTxt = `Hola, soy ${Nom || 'yo'}. Revisé mi brochure de Mesetas Changanal y quiero agendar la visita${l.visita && l.visita !== 'videollamada' ? ' ' + (LABEL.visita[l.visita] || '').toLowerCase() : ''}.${ref ? ' Ref: ' + ref : ''}`;
  const waUrl = `https://wa.me/${WA}?text=${encodeURIComponent(waTxt)}`;
  const fullUrl = BASE() + '/brochure/mesetas-changanal-brochure.pdf';
  doc.setTitle(Nom ? `Mesetas Changanal · Brochure para ${Nom}` : 'Mesetas Changanal · Tu brochure'); doc.setAuthor('Mesetas Changanal'); doc.setSubject('Últimos 5 sitios frente a Playa Grande, Tongoy');
  let pn = 0; const page = () => { const p = doc.addPage([W, H]); pn++; return p; };

  // 1. Portada
  let p = page();
  cover(p, I['playa-grande'], 0, 0, 470, H);
  p.drawImage(logoD, { x: 510, y: H - 70, width: 190, height: 190 * 264 / 1344 });
  let y = H - 150;
  y = T(p, 'Brochure personal · Playa Grande, Tongoy', 510, y, { font: F.l4, size: 9.5, color: C.or, up: true, maxW: 300 });
  if (Nom) y = T(p, Nom, 510, y - 14, { font: F.l3, size: 46, color: C.or, maxW: 300, lh: 1.05 });
  y = T(p, USO_T[l.uso] || 'Tu sitio frente al mar', 510, y - (Nom ? 6 : 14), { font: F.l3, size: 25, color: C.dark, up: true, maxW: 295, lh: 1.1 });
  sep(p, 510, y - 18);
  y = T(p, 'Te preparamos este documento con lo que nos contaste: lo que buscas, tus plazos y cómo piensas pagarlo. Así puedes ver cómo calzan los últimos 5 sitios de Mesetas Changanal contigo.', 510, y - 30, { font: F.l3, size: 12, maxW: 290 });
  p.drawRectangle({ x: 510, y: 70, width: 292, height: 74, color: C.grey });
  p.drawRectangle({ x: 510, y: 70, width: 4, height: 74, color: C.or });
  p.drawText('DESDE', { x: 530, y: 112, size: 9, font: F.l4, color: C.txt });
  p.drawText('$58 millones', { x: 575, y: 109, size: 24, font: F.l3, color: C.dark });
  p.drawText('Últimos 5 sitios en la etapa final', { x: 530, y: 86, size: 10.5, font: F.l3, color: C.txt });
  p.drawText('+56 9 2376 8485 · ventas@changanal.cl', { x: 510, y: 22, size: 8, font: F.l4, color: C.mute });

  // 2. Lo que nos contaste + por qué Changanal para ti
  p = page();
  p.drawRectangle({ x: 0, y: 0, width: 300, height: H, color: C.sand });
  y = T(p, 'Lo que nos contaste', 40, H - 50, { font: F.l3, size: 24, color: C.dark, up: true, maxW: 230 }); sep(p, 40, y - 14);
  const filas = [['Buscas', LABEL.uso[l.uso]], ['Plazo', LABEL.plazo[l.plazo]], ['Forma de pago', LABEL.pago[l.pago]], ['Presupuesto', LABEL.presupuesto[l.presupuesto]], ['Visita', LABEL.visita[l.visita]], ['Vivir frente al mar', LABEL.sueno[l.sueno]]].filter(f => f[1]);
  y -= 40;
  for (const [k, v] of filas) { p.drawText(k.toLocaleUpperCase('es'), { x: 40, y, size: 8.5, font: F.l4, color: C.mute }); y = T(p, v, 40, y - 4, { font: F.l3, size: 15, color: C.dark, maxW: 220, lh: 1.25 }) - 16; }
  if (!filas.length) T(p, 'Cuéntanos en la visita qué buscas y te ayudamos a elegir.', 40, y, { font: F.l3, size: 13, maxW: 220 });
  y = T(p, Nom ? `${Nom}, por qué Changanal es para ti` : 'Por qué Changanal es para ti', 340, H - 50, { font: F.l3, size: 24, color: C.dark, up: true, maxW: 460, lh: 1.1 }); sep(p, 340, y - 14);
  y -= 44;
  (RAZONES[l.uso] || RAZONES.vivir).forEach(([t, d], i) => {
    hexa(p, 340, y - 30, 30, C.or); const nn = String(i + 1); p.drawText(nn, { x: 355 - F.l4.widthOfTextAtSize(nn, 13) / 2, y: y - 19, size: 13, font: F.l4, color: C.white });
    const y2 = T(p, t, 386, y + 2, { font: F.l4, size: 14, color: C.dark, maxW: 410 });
    y = T(p, d, 386, y2 - 4, { font: F.l3, size: 12, maxW: 410 }) - 22;
  });
  cover(p, l.uso === 'inversion' ? I.hero : l.uso === 'segunda_vivienda' ? I.terraza : I['atardecer-casas'], 340, 48, 462, Math.max(80, y - 56));
  footer(p, F, pn, Nom);

  // 3. Contexto según lo que conoce
  p = page();
  const noTongoy = !l.conoce_tongoy || l.conoce_tongoy === 'no';
  cover(p, noTongoy ? I.humedal : I.hexagonos, 421, 0, 421, H);
  if (noTongoy) {
    y = T(p, 'Si todavía no conoces Tongoy', 40, H - 50, { font: F.l4, size: 9.5, color: C.or, up: true, maxW: 340 });
    y = T(p, 'Tongoy y Playa Grande', 40, y - 6, { font: F.l3, size: 30, color: C.dark, up: true, maxW: 340, lh: 1.1 }); sep(p, 40, y - 16);
    y = T(p, 'Tongoy es un balneario de la Región de Coquimbo, a menos de una hora de La Serena, con playas extensas, una bahía de mar calmo y un clima amable todo el año.', 40, y - 30, { font: F.l3, size: 13, maxW: 340 });
    y = T(p, 'Su playa más impresionante es Playa Grande. Ahí, junto al humedal, está Mesetas Changanal: en el km 6 del camino a Puerto Aldea, con dos accesos, directo a la playa o por el camino pavimentado a El Tangue.', 40, y - 12, { font: F.l3, size: 13, maxW: 340 });
  } else {
    y = T(p, l.conoce_tongoy === 'seguido' ? 'Para quien ya ama Tongoy' : 'Ya conoces Tongoy', 40, H - 50, { font: F.l4, size: 9.5, color: C.or, up: true, maxW: 340 });
    y = T(p, 'Mesetas Changanal en Playa Grande', 40, y - 6, { font: F.l3, size: 30, color: C.dark, up: true, maxW: 340, lh: 1.1 }); sep(p, 40, y - 16);
    y = T(p, 'Doce años de proyecto frente a Playa Grande: sitios agrupados en clústeres hexagonales de hasta 6 vecinos, cada uno con su centro, jardines y senderos. Agrupar para conservar el paisaje.', 40, y - 30, { font: F.l3, size: 13, maxW: 340 });
    y = T(p, 'Diseñado con GUN Arquitectos, con espacios comunes como la Casa de Huéspedes, el Biotopo, la laguna y el Wind Pavillion.', 40, y - 12, { font: F.l3, size: 13, maxW: 340 });
  }
  if (l.conoce_changanal === 'visitado') y = T(p, 'Desde tu visita se siguieron vendiendo sitios: hoy quedan solo 5.', 40, y - 12, { font: F.l4, size: 13, color: C.dark, maxW: 340 });
  // franja de escasez
  p.drawRectangle({ x: 40, y: 70, width: 340, height: 56, color: C.c6 });
  for (let i = 0; i < 5; i++) hexa(p, 58 + i * 17, 89, 14, C.or);
  p.drawText('QUEDAN 5 SITIOS · DESDE $58 MILLONES', { x: 160, y: 93, size: 10, font: F.l4, color: C.white });
  footer(p, F, pn, Nom, { light: true });

  // 4. Qué incluye tu sitio
  p = page();
  y = T(p, 'Qué incluye tu sitio', 40, H - 50, { font: F.l3, size: 28, color: C.dark, up: true, maxW: 500 }); sep(p, 40, y - 14);
  const inc = [['Sitio en la etapa final', 'Uno de los últimos 5 sitios del proyecto, desde 5.000 m², dentro de un clúster de hasta 6 vecinos.'], ['Agua y luz', 'Redes subterráneas de agua y energía y caminos interiores construidos.'], ['Playa Grande y humedal', 'Acceso directo a la playa, senderos, miradores y pasarelas en el paisaje.'], ['Espacios comunes', 'Biotopo, laguna, Wind Pavillion, jardín vertical y la Casa de Huéspedes.']];
  inc.forEach(([t, d], i) => { const x = 40 + (i % 2) * 390, yy = y - 44 - Math.floor(i / 2) * 84; hexa(p, x, yy - 18, 18, C.or); const y2 = T(p, t, x + 30, yy + 2, { font: F.l4, size: 14, color: C.dark, maxW: 330 }); T(p, d, x + 30, y2 - 3, { font: F.l3, size: 11.5, maxW: 330 }); });
  const gy = 48, gh = y - 44 - 84 - 70 - gy;
  cover(p, I.huespedes, 40, gy, 250, gh); cover(p, I.pabellon, 296, gy, 250, gh); cover(p, I.laguna, 552, gy, 250, gh);
  footer(p, F, pn, Nom);

  // 5. Cómo hacerlo realidad + próximo paso
  p = page();
  y = T(p, 'Cómo hacerlo realidad', 40, H - 50, { font: F.l3, size: 28, color: C.dark, up: true, maxW: 420 }); sep(p, 40, y - 14); y -= 40;
  const bloques = [[l.pago ? 'Tu forma de pago: ' + LABEL.pago[l.pago] : 'Formas de pago', PAGO_T[l.pago] || PAGO_T.no_se], [l.presupuesto ? 'Tu presupuesto: ' + LABEL.presupuesto[l.presupuesto] : 'Precios', PRES_T[l.presupuesto] || PRES_T.por_definir], ['Tus plazos', PLAZO_T[l.plazo] || PLAZO_T['3-6']]];
  for (const [t, d] of bloques) { const y2 = T(p, t, 40, y, { font: F.l4, size: 14, color: C.dark, maxW: 400 }); y = T(p, d, 40, y2 - 4, { font: F.l3, size: 12.5, maxW: 400 }) - 22; }
  if (y - 48 > 90) cover(p, I['capsula-atardecer'], 40, 48, 400, y - 52);
  p.drawRectangle({ x: 480, y: 0, width: 362, height: H, color: C.c6 });
  p.drawImage(logoW, { x: 520, y: H - 70, width: 160, height: 160 * 264 / 1344 });
  y = T(p, 'Tu próximo paso', 520, H - 120, { font: F.l4, size: 9.5, color: C.or, up: true, maxW: 280 });
  y = T(p, VISITA_T[l.visita] || 'Ven a conocer los 5 sitios', 520, y - 6, { font: F.l3, size: 26, color: C.white, up: true, maxW: 285, lh: 1.1 }); sep(p, 520, y - 14);
  y = T(p, l.visita === 'videollamada' ? 'Te mostramos el proyecto y los 5 sitios por videollamada, y cuando puedas, los recorres en persona. Nuestro equipo te escribirá por WhatsApp para coordinar.' : 'Nuestro equipo te escribirá por WhatsApp para coordinar el día y la hora. La sala de ventas está en el km 6 del camino a Puerto Aldea, saliendo desde Tongoy.', 520, y - 28, { font: F.l3, size: 12, color: C.white, maxW: 285 });
  button(doc, p, F, 'Agendar por WhatsApp', 520, y - 62, 282, waUrl);
  button(doc, p, F, 'Ver el brochure completo', 520, y - 110, 282, fullUrl, true);
  p.drawText('+56 9 2376 8485 · ventas@changanal.cl', { x: 520, y: 60, size: 10, font: F.l3, color: C.white });
  if (ref) p.drawText('Ref. ' + ref, { x: 520, y: 44, size: 9, font: F.l4, color: C.mute });
  p.drawText('Mesetas Changanal · Playa Grande, Tongoy', { x: 40, y: 22, size: 8, font: F.l4, color: C.mute });
  return doc.save({ useObjectStreams: true });
}

export default async function handler(req, res) {
  try {
    const id = qp(req, 'id');
    const l = id ? await fromCrm(id, qp(req, 'k')) : fromQuery(req);
    if (!l) { res.statusCode = 302; res.setHeader('Location', '/brochure/mesetas-changanal-brochure.pdf'); return res.end(); }
    const pdf = await buildPdf(l);
    const nom = ((l.nombre || '').trim().split(/\s+/)[0] || '').normalize('NFD').replace(/[^\w-]/g, '');
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${qp(req, 'ver') ? 'inline' : 'attachment'}; filename="Mesetas-Changanal-${nom || 'brochure'}.pdf"`);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.end(Buffer.from(pdf));
    // Punto de contacto: el cliente abrió su brochure personal (no cuenta los robots que arman la vista previa del link).
    if (id && !qp(req, 'crm') && !/bot|crawl|preview|facebookexternalhit|whatsapp|slack|telegram/i.test(req.headers['user-agent'] || '')) await marcarVista(id).catch(e => console.error('BROCHURE_VISTA', e.message));
    console.log('BROCHURE', id ? 'crm ' + id : 'web', l.uso || '-', l.pago || '-');
  } catch (e) {
    console.error('BROCHURE_ERROR', e.message);
    res.statusCode = 302; res.setHeader('Location', '/brochure/mesetas-changanal-brochure.pdf'); res.end();
  }
}
