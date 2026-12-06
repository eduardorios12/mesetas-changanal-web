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

## Juego de hexágonos (rediseño)
- `assets/hex.css` y `assets/hex.js` (se copian a `dist/`): panal de hexágonos que encajan al entrar, se inclinan con capas y sombra al pasar el mouse, empujan a sus vecinos y se dan vuelta al tocarlos (reverso con el dato profundo y el link).
- En `build.py`: `hx()` arma un hexágono, `back()` su reverso, `honey_sec()` la sección con el panal. `HZ` agrega el horizonte animado a los heros.
- Inicio: panal "Explora", clúster interactivo de 6 parcelas (la H del logo al centro, sin deformar) y el horizonte que se abre en hexágono al bajar.
- `/precio`: página aparte con el precio y el financiamiento.
