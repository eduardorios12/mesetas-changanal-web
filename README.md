# Sitio nuevo Mesetas Changanal

- `python3 build.py` genera `dist/` con el diseño visado (Avada: Lato/Open Sans, #ff9966, header #2b2e35).
- `python3 localize.py` copia las fotos rescatadas a `dist/img/` y reemplaza las rutas `/u/...` del sitio viejo.
- `LIGHT=1 python3 build.py` genera la versión liviana (header y footer por JS) solo para desplegar a mano por el conector.
- Textos con clase `.sup` (resaltado amarillo) son propuestos y faltan confirmar.

## Publicación
Vercel publica la carpeta `dist/` tal cual (sin build). Para cambiar el sitio: editar `build.py`/`assets/`, correr
`python3 build.py && python3 localize.py` (con `imagenes-rescatadas/` a mano) y hacer commit de `dist/`.

## Landing, leads y CRM
- `/agenda-tu-visita` (landing), `/gracias`, `/crm` y `/brochure/mesetas-changanal-brochure.pdf` viven en `dist/` como archivos a mano (build.py no los toca).
- `api/` son funciones de Vercel (Node) que guardan los leads en Vercel Blob privado y avisan a Google Sheets, Google Chat, correo y WhatsApp si sus variables existen.
- Detalle de variables y pasos en `docs/integraciones.md`.
- CRM completo (usuarios y roles, canales, automatizaciones, cotizaciones, reportes): `docs/crm.md`. La cotización pública para el cliente es `/cotizacion?n=…&k=…`.

## Matriz para otros proyectos
Todo lo propio de Changanal en el CRM vive en `api/_proyecto.js`. Para copiar el CRM a otro proyecto (ej. Miradores de Polcura) ver `docs/matriz.md`.
