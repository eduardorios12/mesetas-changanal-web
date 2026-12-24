// GET /api/lotes?k=<firma>            lista de precios con el plano de loteo (PDF, para enviar a clientes)
// GET /api/lotes?k=<firma>&s=77-03    ficha de un solo sitio (PDF de 1 página)
//   &ver=1 lo abre en el navegador en vez de descargarlo.
// Siempre se arma con los precios y la disponibilidad que están en el CRM en ese momento.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { PDFDocument, rgb, PDFName, PDFString } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { clean, qp, lotesKey, pesos } from './_lib.js';
import { PROYECTO, PLANOS, LOTES_PLANO } from './_proyecto.js';

const A = path.join(process.cwd(), 'api', '_assets');
const hex = h => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const C = { dark: hex('#24272d'), c6: hex('#2b2e35'), or: hex('#ff9966'), ord: hex('#c8602f'), grey: hex('#eaeaea'), line: hex('#d9d7d3'), txt: hex('#4a4d54'), mute: hex('#8d8d8d'), white: rgb(1, 1, 1), sand: hex('#f6f3ee') };
const W = 842, H = 595; // A4 apaisado, igual que el brochure
const ESTADO = { disponible: 'Disponible', reservado: 'Reservado', vendido: 'Vendido', bloqueado: 'No disponible' };
const m2 = v => Number(v).toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m²';
const precio = s => +s.clp || 0;

function wrap(text, font, size, maxW) {
  const out = []; let line = '';
  for (const w of String(text).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (font.widthOfTextAtSize(t, size) > maxW && line) { out.push(line); line = w; } else line = t; }
  out.push(line); return out;
}
function T(p, text, x, y, { font, size = 12, color = C.txt, maxW = 400, lh = 1.45, up = false, right = false }) { // devuelve la y siguiente
  const lines = wrap(up ? String(text).toLocaleUpperCase('es') : text, font, size, maxW);
  lines.forEach((l, i) => p.drawText(l, { x: right ? x - font.widthOfTextAtSize(l, size) : x, y: y - size - i * size * lh, size, font, color }));
  return y - size - (lines.length - 1) * size * lh - size * (lh - 1);
}
const sep = (p, x, y) => p.drawRectangle({ x, y, width: 120, height: 3, color: C.or });
function boton(doc, p, F, label, x, y, w, uri) {
  p.drawRectangle({ x, y, width: w, height: 38, color: C.or });
  const t = label.toLocaleUpperCase('es'), tw = F.os.widthOfTextAtSize(t, 10.5);
  p.drawText(t, { x: x + (w - tw) / 2, y: y + 14, size: 10.5, font: F.os, color: C.white });
  const ref = doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, y, x + w, y + 38], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(uri) } }));
  const k = PDFName.of('Annots'), arr = p.node.lookup(k); if (arr) arr.push(ref); else p.node.set(k, doc.context.obj([ref]));
}
// Plano dentro de una caja, con el contorno de los lotes: naranja los disponibles, gris los que ya no están.
function plano(p, F, I, key, sitios, x, y, w, h, o = {}) {
  const im = I[key], s = Math.min(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s, ox = x + (w - iw) / 2, oy = y + (h - ih) / 2;
  p.drawRectangle({ x, y, width: w, height: h, color: C.white });
  p.drawImage(im, { x: ox, y: oy, width: iw, height: ih });
  for (const l of sitios) {
    const pts = (LOTES_PLANO[l.id] || {})[key === 'general' ? 'g' : 's']; if (!pts || (key !== 'general' && l.plano !== key)) continue;
    const d = 'M ' + pts.map(q => `${q[0] / 100 * iw} ${q[1] / 100 * ih}`).join(' L ') + ' Z', off = l.estado !== 'disponible', foco = !o.foco || o.foco === l.id;
    if (off) p.drawSvgPath(d, { x: ox, y: oy + ih, color: hex('#bdbdbd'), opacity: 0.92, borderWidth: 0.5, borderColor: C.mute });
    else if (foco) p.drawSvgPath(d, { x: ox, y: oy + ih, color: C.or, opacity: o.foco ? 0.8 : 0, borderWidth: key === 'general' ? 1.2 : 2, borderColor: C.ord });
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), cx = ox + (Math.min(...xs) + Math.max(...xs)) / 200 * iw, cy = oy + ih - (Math.min(...ys) + Math.max(...ys)) / 200 * ih;
    if (o.mini || (off ? key === 'general' : !foco)) continue;
    const fs = key === 'general' ? 7.5 : 12, t = off ? ESTADO[l.estado] : l.id, tw = F.l4.widthOfTextAtSize(t, fs), ph = fs * 1.7, pw = tw + fs * 1.2;
    p.drawRectangle({ x: cx - pw / 2, y: cy - ph / 2, width: pw, height: ph, color: off ? C.mute : C.c6 });
    p.drawText(t, { x: cx - tw / 2, y: cy - fs * 0.34, size: fs, font: F.l4, color: C.white });
  }
}

// Ubicación en el plano general, bajo el plano del sector.
function donde(p, F, I, L, sector, foco) {
  plano(p, F, I, 'general', L, 30, 44, 100, 142, { foco, mini: true });
  let y = T(p, 'Dónde está', 148, 186, { font: F.l4, size: 9, color: C.ord, up: true, maxW: 320 });
  y = T(p, `Sector ${sector}`, 148, y - 4, { font: F.l3, size: 18, color: C.dark, maxW: 320 });
  T(p, `Ubicación ${L.length > 1 ? 'de las parcelas' : 'de la parcela'} en el plano general del loteo, en Playa Grande de Tongoy, km 6 camino a Puerto Aldea.`, 148, y - 4, { font: F.l3, size: 11, maxW: 310 });
}

export async function buildLotes(db, soloId) {
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
  const rd = f => fs.readFileSync(path.join(A, f));
  const F = { l3: await doc.embedFont(rd('lato-300.ttf'), { subset: true }), l4: await doc.embedFont(rd('lato-400.ttf'), { subset: true }), os: await doc.embedFont(rd('opensans-400.ttf'), { subset: true }) };
  const logo = await doc.embedPng(rd('logo-oscuro.png')), logoW = await doc.embedPng(rd('logo-blanco.png'));
  const sitios = db.config.sitios.filter(s => s.estado !== 'bloqueado'), uno = soloId && sitios.find(s => s.id === soloId);
  const disp = uno ? [uno] : sitios.filter(s => s.estado === 'disponible' && precio(s));
  const keys = [...new Set((uno ? [uno] : disp).map(s => s.plano))].filter(k => PLANOS[k]);
  const I = {}; for (const k of ['general', ...keys]) I[k] = await doc.embedJpg(rd(PLANOS[k].img));
  const E = db.config.empresa || {}, P = db.config.pago || {}, pie = +P.pieDir || 20;
  const hoy = new Date().toLocaleDateString('es-CL', { timeZone: 'America/Santiago', day: '2-digit', month: '2-digit', year: 'numeric' });
  const wa = String(E.wa || PROYECTO.whatsapp), mail = E.email || PROYECTO.email;
  const waUrl = t => `https://wa.me/${wa.replace(/\D/g, '')}?text=${encodeURIComponent(t)}`;
  const legal = `Precios en pesos chilenos vigentes al ${hoy}, sujetos a disponibilidad. Superficies según plano de loteo; planos referenciales.`;
  const footer = (p, n) => { T(p, legal, 40, n || uno ? 28 : 36, { font: F.l4, size: 7.5, color: C.mute, maxW: n || uno ? 440 : 370, lh: 1.3 }); if (n) p.drawText(String(n), { x: W - 40 - F.l4.widthOfTextAtSize(String(n), 8), y: 20, size: 8, font: F.l4, color: C.mute }); };
  doc.setAuthor(PROYECTO.nombre); doc.setTitle(uno ? `${PROYECTO.nombre} · Sitio ${uno.id}` : `${PROYECTO.nombre} · Lotes disponibles y precios`);

  if (uno) { // ---------- ficha de un sitio ----------
    const s = uno, ok = s.estado === 'disponible' && precio(s), p = doc.addPage([W, H]);
    const k = PLANOS[s.plano] ? s.plano : 'general';
    p.drawRectangle({ x: 0, y: 0, width: 500, height: H, color: C.sand });
    plano(p, F, I, k, sitios, 30, 196, 440, H - 226, { foco: s.id });
    if (k !== 'general') donde(p, F, I, [{ ...s, estado: 'disponible' }], s.sector, s.id);
    p.drawImage(logo, { x: 535, y: H - 70, width: 170, height: 170 * 264 / 1344 });
    let y = T(p, `Sector ${s.sector}`, 535, H - 112, { font: F.l4, size: 9.5, color: C.ord, up: true, maxW: 270 });
    y = T(p, `Sitio ${s.id}`, 535, y - 6, { font: F.l3, size: 40, color: C.dark, maxW: 270, lh: 1.1 }); sep(p, 535, y - 14); y -= 34;
    p.drawRectangle({ x: 535, y: y - 82, width: 272, height: 82, color: C.c6 });
    p.drawText(ok ? 'PRECIO' : 'ESTADO', { x: 553, y: y - 26, size: 9, font: F.l4, color: C.or });
    p.drawText(ok ? pesos(precio(s)) : ESTADO[s.estado] || '', { x: 553, y: y - 62, size: 30, font: F.l3, color: C.white }); y -= 102;
    const filas = [['Superficie', m2(s.m2)], ...(ok ? [[`Pie ${pie}%`, pesos(precio(s) * pie / 100)], ['Saldo con crédito directo', pesos(precio(s) * (1 - pie / 100))]] : [])];
    for (const [a, b] of filas) { p.drawText(a, { x: 535, y: y - 12, size: 11, font: F.l3, color: C.txt }); T(p, b, 807, y, { font: F.l4, size: 12.5, color: C.dark, right: true }); p.drawRectangle({ x: 535, y: y - 22, width: 272, height: 0.7, color: C.line }); y -= 32; }
    if (ok) T(p, 'Saldo en cuotas, flexible según cada caso. Descuento por pago al contado: consúltanos.', 535, y - 2, { font: F.l3, size: 11, maxW: 272 });
    boton(doc, p, F, 'Quiero visitarlo', 535, 84, 272, waUrl(`Hola, me interesa el sitio ${s.id} de ${PROYECTO.nombre}. ¿Cuándo puedo visitarlo?`));
    T(p, `${E.ejecutivo || PROYECTO.ejecutivo} · ${wa}`, 535, 74, { font: F.l4, size: 9.5, color: C.dark, maxW: 272 });
    T(p, mail, 535, 60, { font: F.l3, size: 9.5, maxW: 272 });
    footer(p);
    return doc.save({ useObjectStreams: true });
  }

  // ---------- 1. plano general + lista ----------
  let p = doc.addPage([W, H]), n = 1;
  p.drawRectangle({ x: 442, y: 0, width: 400, height: H, color: C.white });
  plano(p, F, I, 'general', sitios, 436, 8, 398, H - 16);
  p.drawRectangle({ x: 0, y: 0, width: 428, height: H, color: C.sand });
  p.drawImage(logo, { x: 40, y: H - 68, width: 170, height: 170 * 264 / 1344 });
  let y = T(p, 'Playa Grande de Tongoy', 40, H - 108, { font: F.l4, size: 9.5, color: C.ord, up: true });
  y = T(p, 'Lotes disponibles', 40, y - 6, { font: F.l3, size: 34, color: C.dark, up: true, maxW: 380, lh: 1.1 }); sep(p, 40, y - 14); y -= 46;
  const col = [40, 100, 278, 388];
  [['Lote', 0], ['Sector', 0], ['Superficie', 1], ['Precio', 1]].forEach(([t, r], i) => T(p, t, col[i], y, { font: F.l4, size: 8.5, color: C.ord, up: true, right: !!r }));
  y -= 20; p.drawRectangle({ x: 40, y, width: 348, height: 1.5, color: C.or });
  const alto = Math.min(38, (y - 110) / Math.max(1, disp.length));
  for (const s of disp) {
    const b = y - alto / 2 - 5;
    p.drawText(s.id, { x: col[0], y: b, size: 14, font: F.l4, color: C.dark });
    p.drawText(s.sector, { x: col[1], y: b, size: 12, font: F.l3, color: C.txt });
    T(p, m2(s.m2), col[2], b + 12, { font: F.l3, size: 12, right: true });
    T(p, pesos(precio(s)), col[3], b + 14, { font: F.l4, size: 14, color: C.dark, right: true });
    y -= alto; p.drawRectangle({ x: 40, y, width: 348, height: 0.7, color: C.line });
  }
  if (!disp.length) y = T(p, 'Por ahora no quedan lotes disponibles.', 40, y - 14, { font: F.l3, size: 14 });
  T(p, `Pie de ${pie}% y saldo en cuotas con crédito directo, flexible según cada caso. Descuento por pago al contado.`, 40, y - 16, { font: F.l3, size: 12, maxW: 348 });
  footer(p);

  // ---------- 2. una página por sector ----------
  for (const k of keys) {
    const L = disp.filter(s => s.plano === k); p = doc.addPage([W, H]); n++;
    p.drawRectangle({ x: 0, y: 0, width: 500, height: H, color: C.sand });
    plano(p, F, I, k, sitios, 30, 196, 440, H - 226); donde(p, F, I, L, L[0].sector);
    y = T(p, L.length > 1 ? 'Parcelas disponibles' : 'Parcela disponible', 535, H - 40, { font: F.l4, size: 9.5, color: C.ord, up: true });
    y = T(p, `Sector ${L[0].sector}`, 535, y - 6, { font: F.l3, size: 28, color: C.dark, up: true, maxW: 272, lh: 1.1 }); sep(p, 535, y - 14); y -= 40;
    for (const s of L) {
      p.drawRectangle({ x: 535, y: y - 96, width: 272, height: 96, color: C.sand }); p.drawRectangle({ x: 535, y: y - 96, width: 4, height: 96, color: C.or });
      p.drawText(`Sitio ${s.id}`, { x: 553, y: y - 26, size: 14, font: F.l4, color: C.dark });
      T(p, m2(s.m2), 793, y - 14, { font: F.l3, size: 12, right: true });
      p.drawText(pesos(precio(s)), { x: 553, y: y - 58, size: 26, font: F.l3, color: C.dark });
      p.drawText(`Pie ${pie}%: ${pesos(precio(s) * pie / 100)}`, { x: 553, y: y - 80, size: 11, font: F.l3, color: C.txt });
      y -= 108;
    }
    p.drawRectangle({ x: 535, y: 48, width: 272, height: 48, color: C.or });
    T(p, 'Descuento con pago al contado', 551, 80, { font: F.l4, size: 13, color: C.white, maxW: 250 });
    footer(p, n);
  }

  // ---------- 3. formas de pago y contacto ----------
  p = doc.addPage([W, H]); n++;
  y = T(p, 'Formas de pago', 40, H - 50, { font: F.l3, size: 28, color: C.dark, up: true }); sep(p, 40, y - 14); y -= 44;
  for (const [t, d] of [['Crédito directo', `Pie de ${pie}% y el saldo en cuotas directamente con el proyecto, flexible según cada caso.`], ['Contado', 'Todas las parcelas tienen descuento con pago al contado. Pídenos el valor del sitio que te interesa.'], ['Crédito hipotecario', 'Cada parcela tiene rol propio. Te orientamos con los antecedentes que pide el banco.']]) { const y2 = T(p, t, 40, y, { font: F.l4, size: 14, color: C.dark }); y = T(p, d, 40, y2 - 3, { font: F.l3, size: 12, maxW: 400 }) - 14; }
  y -= 6; const cc = [40, 190, 315, 440];
  ['Lote', 'Precio', `Pie ${pie}%`, 'Saldo'].forEach((t, i) => T(p, t, cc[i], y, { font: F.l4, size: 8.5, color: C.ord, up: true, right: i > 0 })); y -= 18; p.drawRectangle({ x: 40, y, width: 400, height: 1.5, color: C.or });
  const a2 = Math.min(26, (y - 44) / Math.max(1, disp.length));
  for (const s of disp) { const v = precio(s); T(p, s.id, cc[0], y - a2 / 2 + 6, { font: F.l4, size: 12, color: C.dark }); [v, v * pie / 100, v * (1 - pie / 100)].forEach((q, i) => T(p, pesos(q), cc[i + 1], y - a2 / 2 + 6, { font: i ? F.l3 : F.l4, size: 12, color: C.dark, right: true })); y -= a2; p.drawRectangle({ x: 40, y, width: 400, height: 0.7, color: C.line }); }
  footer(p);
  p.drawRectangle({ x: 480, y: 0, width: 362, height: H, color: C.c6 });
  p.drawImage(logoW, { x: 520, y: H - 80, width: 180, height: 180 * 264 / 1344 });
  y = T(p, 'Tu próximo paso', 520, H - 150, { font: F.l4, size: 9.5, color: C.or, up: true });
  y = T(p, 'Ven a conocer tu sitio', 520, y - 6, { font: F.l3, size: 28, color: C.white, up: true, maxW: 285, lh: 1.1 }); sep(p, 520, y - 14);
  y = T(p, 'La mejor forma de elegir es caminar el terreno y ver el mar desde ahí. Escríbenos y coordinamos el día que te acomode.', 520, y - 32, { font: F.l3, size: 13, color: C.white, maxW: 282 });
  boton(doc, p, F, 'Agendar por WhatsApp', 520, y - 62, 282, waUrl(`Hola, vi la lista de lotes de ${PROYECTO.nombre} y quiero agendar una visita.`));
  y = T(p, E.ejecutivo || PROYECTO.ejecutivo, 520, y - 92, { font: F.l4, size: 14, color: C.white });
  y = T(p, `${E.cargo || PROYECTO.cargo} · ${wa}`, 520, y - 2, { font: F.l3, size: 11.5, color: C.white }); T(p, `${mail} · ${PROYECTO.web}`, 520, y - 2, { font: F.l3, size: 11.5, color: C.white });
  return doc.save({ useObjectStreams: true });
}

export default async function handler(req, res) {
  try {
    const k = String(qp(req, 'k') || ''), want = lotesKey();
    if (k.length !== want.length || !crypto.timingSafeEqual(Buffer.from(k), Buffer.from(want))) { res.statusCode = 404; return res.end('No disponible'); }
    const id = clean(qp(req, 's'), 12);
    const { load } = await import('./_db.js'); const db = await load();
    if (id && !db.config.sitios.some(s => s.id === id && s.estado !== 'bloqueado')) { res.statusCode = 404; return res.end('No disponible'); }
    const pdf = await buildLotes(db, id);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${qp(req, 'ver') ? 'inline' : 'attachment'}; filename="${PROYECTO.archivo}-${id ? 'sitio-' + id.replace(/[^\w-]/g, '') : 'lotes-y-precios'}.pdf"`);
    res.setHeader('Cache-Control', 'private, no-store'); // los precios y la disponibilidad pueden cambiar
    res.end(Buffer.from(pdf));
  } catch (e) { console.error('LOTES_ERROR', e.message); res.statusCode = 500; res.end('No se pudo armar el documento. Intenta de nuevo.'); }
}
