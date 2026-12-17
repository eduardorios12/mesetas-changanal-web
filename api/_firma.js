// Firma institucional y formato de los correos a clientes.
// Todos los correos que el CRM manda a un cliente (automáticos y cotizaciones) salen en HTML con:
//   1) el texto de la plantilla, 2) un botón para descargar el brochure en PDF y 3) la firma de ventas
//   (logo de Mesetas Changanal, nombre, cargo, teléfono/WhatsApp y web). La versión de texto lleva lo mismo.
// Los datos de la firma salen de Configuración › Empresa (config.empresa), y si no, de PROYECTO.
import { BASE } from './_lib.js';
import { PROYECTO } from './_proyecto.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const COL = { bosque: '#2b2e35', verde: '#ff9966', txt: '#3d3f45', mute: '#8d8d8d', arena: '#f3f3f1' };

export function datosFirma(empresa = {}) {
  const tel = empresa.wa || PROYECTO.whatsapp;
  const web = (empresa.web || PROYECTO.web || '').replace(/^https?:\/\//, '');
  return {
    nombre: empresa.ejecutivo || PROYECTO.ejecutivo,
    cargo: empresa.cargo || PROYECTO.cargo || 'Ejecutivo de ventas',
    proyecto: PROYECTO.nombre, lugar: PROYECTO.lugar || '',
    tel, wa: 'https://wa.me/' + String(tel).replace(/\D/g, ''),
    email: empresa.email || PROYECTO.email || '',
    web, webUrl: web ? 'https://' + web : '',
    logo: BASE() + '/img/general/logo-firma.png',
  };
}

// Firma en HTML con tablas y estilos en línea (Gmail, Outlook y Apple Mail).
export function firmaHtml(empresa) {
  const f = datosFirma(empresa);
  const fila = (t) => `<div style="font-size:13px;line-height:20px;color:${COL.txt}">${t}</div>`;
  return `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif"><tr>` +
    `<td style="padding:0 18px 0 0;vertical-align:middle;border-right:2px solid ${COL.verde}"><img src="${esc(f.logo)}" width="110" alt="${esc(f.proyecto)}" style="display:block;width:110px;height:auto;border:0"></td>` +
    `<td style="padding:0 0 0 18px;vertical-align:middle">` +
    `<div style="font-size:16px;line-height:22px;font-weight:bold;color:${COL.bosque}">${esc(f.nombre)}</div>` +
    `<div style="font-size:13px;line-height:20px;color:${COL.verde};margin-bottom:6px">${esc(f.cargo)} · ${esc(f.proyecto)}</div>` +
    fila(`Tel. y WhatsApp: <a href="${esc(f.wa)}" style="color:${COL.txt};text-decoration:none">${esc(f.tel)}</a>`) +
    (f.email ? fila(`<a href="mailto:${esc(f.email)}" style="color:${COL.txt};text-decoration:none">${esc(f.email)}</a>`) : '') +
    (f.web ? fila(`<a href="${esc(f.webUrl)}" style="color:${COL.verde};text-decoration:none">${esc(f.web)}</a>`) : '') +
    `<div style="font-size:12px;line-height:18px;color:${COL.mute}">Lo Ovalle, ${esc(f.lugar)}</div>` +
    `</td></tr></table>`;
}

export function firmaTexto(empresa) {
  const f = datosFirma(empresa);
  return [f.nombre, `${f.cargo} · ${f.proyecto}`, `Tel. y WhatsApp: ${f.tel}`, f.email, f.web, `Lo Ovalle, ${f.lugar}`].filter(Boolean).join('\n');
}

const DESPEDIDA = /^(un saludo|saludos|atentamente|cordialmente|un abrazo|quedo atent)/i;
function conBrochure(t, bloque) {
  const ps = t.split(/\n{2,}/), ult = ps[ps.length - 1] || '';
  if (ps.length > 1 && ult.length < 60 && DESPEDIDA.test(ult.trim())) ps.splice(ps.length - 1, 0, bloque); else ps.push(bloque);
  return ps.join('\n\n');
}
const linkBrochureTexto = url => `Descarga el brochure de ${PROYECTO.nombre} en PDF:\n${url}`;

// Correo a un cliente: devuelve { text, html } con el brochure en PDF y la firma.
// `brochure` es el link del PDF (personal del lead o el general). Si el texto ya lo trae, se convierte en botón.
export function correoCliente(texto, { brochure, empresa } = {}) {
  let t = String(texto || '').trim();
  const trae = brochure && t.includes(brochure);
  // Si el correo no trae el brochure, el link va antes de la despedida («Un saludo,»), o al final.
  if (!trae && brochure) t = conBrochure(t, linkBrochureTexto(brochure));
  const text = [t, firmaTexto(empresa)].join('\n\n');

  const boton = (url, txt) => `<table cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 14px"><tr><td style="background:${COL.verde};border-radius:4px">` +
    `<a href="${esc(url)}" style="display:inline-block;padding:11px 20px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#ffffff;text-decoration:none;font-weight:bold">${esc(txt)}</a></td></tr></table>`;
  // Un link solo en su línea se muestra como botón: brochure, cotización o ubicación.
  const comoBoton = u => (brochure && u === brochure) || /\/api\/brochure/.test(u) ? 'Descargar brochure (PDF)' : /\/cotizacion\?/.test(u) ? 'Ver cotización' : /google\.[a-z.]+\/maps|maps\.app/.test(u) ? 'Ver ubicación' : '';
  const linkify = s => esc(s).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" style="color:${COL.verde}">${u.length > 60 ? u.slice(0, 57) + '…' : u}</a>`);
  const parrafos = t.split(/\n{2,}/).map(p => {
    let html = '', linea = [];
    const cerrar = () => { if (linea.length) html += `<p style="margin:0 0 14px">${linea.join('<br>')}</p>`; linea = []; };
    p.split('\n').forEach(x => { const u = x.trim(), b = /^https?:\/\/\S+$/.test(u) && comoBoton(u); if (b) { cerrar(); html += boton(u, b); } else linea.push(linkify(x)); });
    cerrar(); return html;
  }).join('');
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#ffffff">` +
    `<div style="max-width:600px;padding:8px 4px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:23px;color:${COL.txt}">` +
    parrafos +
    `<div style="margin-top:22px;padding-top:16px;border-top:1px solid #e3ded2">${firmaHtml(empresa)}</div>` +
    `</div></body></html>`;
  return { text, html };
}
