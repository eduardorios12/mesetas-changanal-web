import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { put } from '@vercel/blob';
import { tx, hashPw } from './_db.js';

// Temporary owner recovery. Remove this file after use.
const UNTIL = Date.parse('2026-12-15T21:10:00Z');
const MARK = 'recuperacion_20261215';
const validToken = value => {
  const token = process.env.CRM_RECOVERY_TOKEN || '';
  if (token.length < 32 || typeof value !== 'string' || value.length > 256) return false;
  const digest = s => createHash('sha256').update(s).digest();
  return timingSafeEqual(digest(token), digest(value));
};
const PAGE = "<!doctype html>\n<html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Recuperar acceso al CRM</title></head>\n<body><main><h1>Recuperar acceso al CRM</h1><p>Recuperación temporal del administrador de Mesetas Changanal.</p>\n<form id=\"f\"><p><label>Clave temporal de recuperación <input name=\"master\" type=\"password\" required autocomplete=\"off\"></label></p>\n<p><label>Nombre <input name=\"nombre\" required maxlength=\"60\"></label></p>\n<p><label>Correo del administrador <input name=\"email\" type=\"email\" required autocomplete=\"username\"></label></p>\n<p><label>Nueva contraseña <input name=\"password\" type=\"password\" required minlength=\"12\" maxlength=\"256\" autocomplete=\"new-password\"></label></p>\n<p><label>Repetir contraseña <input name=\"confirm\" type=\"password\" required autocomplete=\"new-password\"></label></p>\n<button>Recuperar acceso</button></form><p id=\"msg\" role=\"status\"></p><a href=\"/crm\">Volver al ingreso</a></main>\n<script>\nconst f=document.getElementById('f'), m=document.getElementById('msg');\nf.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));if(d.password!==d.confirm){m.textContent='Las contraseñas no coinciden.';return;}delete d.confirm;const b=f.querySelector('button');b.disabled=true;try{const r=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});const j=await r.json();m.textContent=j.ok?'Acceso recuperado. Ya puedes ingresar al CRM.':(j.error||'No se pudo recuperar el acceso.');if(j.ok)f.reset();}catch{m.textContent='No se pudo completar la recuperación.';}finally{b.disabled=false;}});\n</script></body></html>";
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (Date.now() >= UNTIL || !process.env.CRM_RECOVERY_TOKEN || process.env.CRM_RECOVERY_TOKEN.length < 32) {
    return res.status(404).end();
  }
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    return res.status(200).end(PAGE);
  }
  const reply = (status, error) => res.status(status).json({ ok: false, error });
  if (req.method !== 'POST') return reply(405, 'Método no permitido');
  try {
    const origin = new URL(req.headers.origin || '');
    if (origin.host !== req.headers.host || !String(req.headers['content-type'] || '').startsWith('application/json')) {
      return reply(403, 'Solicitud no válida');
    }
    const d = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!d || !validToken(d.master)) {
      await new Promise(resolve => setTimeout(resolve, 1200));
      return reply(401, 'Clave temporal incorrecta');
    }
    const email = String(d.email || '').trim().toLowerCase();
    const nombre = String(d.nombre || '').trim().slice(0, 60);
    if (!nombre || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || typeof d.password !== 'string' || d.password.length < 12 || d.password.length > 256) {
      return reply(400, 'Completa los datos y usa una contraseña de al menos 12 caracteres');
    }
    await tx(async db => {
      if (db.meta[MARK]) throw new Error('USED');
      await put('crm/respaldos/recuperacion-' + Date.now() + '-' + randomBytes(4).toString('hex') + '.json', JSON.stringify(db), {
        access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json'
      });
      let u = db.users.find(x => String(x.email).trim().toLowerCase() === email);
      if (!u) {
        u = { id: 'u' + randomBytes(8).toString('hex'), email, creado: new Date().toISOString() };
        db.users.push(u);
      }
      Object.assign(u, { nombre, rol: 'admin', activo: true, sv: (Number(u.sv) || 0) + 1 }, hashPw(d.password));
      db.meta[MARK] = new Date().toISOString();
      return true;
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return reply(e.message === 'USED' ? 409 : 500, e.message === 'USED' ? 'La recuperación ya fue utilizada' : 'No se pudo completar la recuperación');
  }
}
