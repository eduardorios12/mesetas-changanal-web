# Landing, leads y CRM de Mesetas Changanal

## Rutas
| Ruta | Qué es |
|---|---|
| `/agenda-tu-visita` | Landing de conversión con formulario de calificación en 3 pasos |
| `/gracias` | Página de gracias: descarga del brochure y botón de WhatsApp con mensaje listo |
| `/crm` | CRM de ventas (con clave): panel, pipeline, contactos y agenda de visitas |
| `/brochure/mesetas-changanal-brochure.pdf` | Brochure de 8 páginas |
| `POST /api/lead` | Recibe el formulario, califica (puntaje y temperatura), guarda y avisa |
| `/api/crm?a=…` | API del CRM (login, leads, update, create, csv, wa_send) |

## Dónde se guardan los leads
En **Vercel Blob privado** (`changanal-leads`, región São Paulo), conectado al proyecto `mesetas-changanal-web`.
Cada lead es un archivo `leads/<id>.json`. Se ven y se trabajan en `/crm`, y se bajan a Excel con "Exportar (CSV)".

## Variables de entorno (Vercel > Project > Settings > Environment Variables)
| Variable | Para qué | Estado |
|---|---|---|
| `BLOB_READ_WRITE_TOKEN` | Guardar leads | Creada al conectar el Blob |
| `CRM_PASSWORD` | Clave de entrada al CRM | Creada |
| `CRM_SECRET` | Firma de la sesión del CRM | Creada |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Copiar cada lead a una planilla | Falta (ver abajo) |
| `GOOGLE_CHAT_WEBHOOK_URL` | Avisar cada lead en un espacio de Google Chat | Falta (ver abajo) |
| `RESEND_API_KEY`, `NOTIFY_EMAIL`, `EMAIL_FROM` | Correo a ventas por cada lead (opcional) | Falta |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE`, `WHATSAPP_TEMPLATE_LANG` | Envío automático del brochure al WhatsApp del cliente | Falta |
| `ZERNIO_API_KEY`, `ZERNIO_WA_ACCOUNT_ID`, `ZERNIO_WEBHOOK_SECRET` | Enviar y recibir WhatsApp con el mismo número de ventas | Falta |
| `PUBLIC_URL` | Dominio público (cuando se conecte changanal.cl) | Opcional |

Después de agregar o cambiar una variable hay que volver a desplegar (Deployments > ⋯ > Redeploy).

## Google Sheets (copia de cada lead)
Planilla: "Leads Changanal (landing)" en el Drive del proyecto.
1. En la planilla: **Extensiones > Apps Script**. Borra lo que haya y pega el contenido de `docs/apps-script-sheets.js` (con la clave real en `CLAVE`). Guarda.
2. **Implementar > Nueva implementación**. Tipo: **Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**. Implementar y autorizar.
3. Copia la URL de la aplicación web (termina en `/exec`) y pégala en Vercel como `GOOGLE_SHEETS_WEBHOOK_URL`.
4. `GOOGLE_SHEETS_SECRET` en Vercel debe ser igual a `CLAVE` del script (evita que otros escriban en la planilla).

## Google Chat (aviso inmediato al equipo)
1. En Google Chat crea un espacio, por ejemplo "Ventas Changanal".
2. Nombre del espacio > **Apps e integraciones > Webhooks > Agregar webhook**, nombre "Leads web".
3. Copia la URL y pégala en Vercel como `GOOGLE_CHAT_WEBHOOK_URL`.
Cada lead llega con su temperatura (🔥 caliente, 🌤️ tibio, ❄️ frío), sus respuestas, un link directo a su WhatsApp y el link a su ficha en el CRM.

## WhatsApp automático al cliente
Hoy funciona así: en `/gracias` el cliente toca "Recibir el brochure en mi WhatsApp" y se abre el chat con Changanal con un mensaje ya escrito (su nombre, uso, forma de pago y una referencia). Desde el CRM, ventas responde con plantillas en un clic.

Hay dos caminos para que los mensajes salgan **solos**. Los dos usan plantillas aprobadas por Meta y Meta cobra cada mensaje de plantilla entregado.

### Camino elegido: Zernio, mismo número en el celular y en la API (coexistencia)
El número de ventas sigue en la app **WhatsApp Business** y además queda conectado a la API. Meta solo permite esto a través de un proveedor; aquí, Zernio.
1. App WhatsApp Business (no la normal) 2.24.17 o superior, con el número activo. Hay que abrirla al menos cada 14 días.
2. En la cuenta de Zernio **de Changanal**: WhatsApp > «I chat from the WhatsApp Business app», autorizar en Meta y escanear el QR con el celular. Zernio pide un medio de pago, y la cuenta de WhatsApp en Meta Business otro.
3. En Vercel: `ZERNIO_API_KEY`, `ZERNIO_WA_ACCOUNT_ID` (id de la cuenta de WhatsApp en Zernio) y `ZERNIO_WEBHOOK_SECRET` (una clave inventada). Volver a desplegar.
4. Webhook en Zernio: `https://agenda-changanal.vercel.app/api/hook?a=zernio`, evento `message.received`, con esa misma clave.
5. Crear las plantillas de `docs/plantillas-whatsapp.md` y esperar la aprobación.
6. CRM › Automatización › plantilla: escribir el nombre aprobado. En la ficha aparece «⚡ Enviar ahora». Solo si se marca «Enviar sola en las automatizaciones» sale sin que nadie la toque.

Al conectar se desvinculan los computadores del WhatsApp (se vuelven a vincular), las listas de difusión quedan de solo lectura y no funciona WhatsApp para Windows. **Cada persona que escriba al número entra al CRM como lead**, también los contactos personales.

### Alternativa: Meta directo (Cloud API)
Cuenta de Meta Business, app con el producto WhatsApp y un número dedicado que no esté en la app del celular. En Vercel: `WHATSAPP_TOKEN` y `WHATSAPP_PHONE_NUMBER_ID`. Con este camino `/api/lead` envía además la plantilla `brochure_changanal` con el PDF como encabezado apenas llega el lead (`WHATSAPP_TEMPLATE` y `WHATSAPP_TEMPLATE_LANG` cambian nombre e idioma). Si están las llaves de Zernio, se usa Zernio.

## Medición de campañas
En `dist/landing/landing.js`, al inicio, pega los IDs de `GA4` y `META_PIXEL`. Eventos que ya se disparan: `form_inicio`, `form_paso`, `generate_lead` (y `Lead` en Meta), `gracias_vista`, `brochure_descarga`, `whatsapp_*`, `video_play`, `cta_*`.
Los UTM (`utm_source`, `utm_campaign`, `utm_content`…), `gclid` y `fbclid` se guardan en cada lead y se ven en el CRM.

## Calificación (puntaje 0–100)
- Plazo: ahora 35 · 3–6 meses 25 · 6–12 meses 12 · solo mirando 0
- Pago: contado 30 · crédito hipotecario 20 · pie + cuotas 18 · venta de otra propiedad 12 · no sabe 4
- Presupuesto: más de $80 M 25 · $60–80 M 22 · hasta $60 M 10 · por definir 6
- Cuándo visitar: este fin de semana 10 · próxima semana 8 · este mes 5 · videollamada 3

Caliente ≥ 70 · Tibio 45–69 · Frío < 45. Se ajusta en `api/_lib.js` (`PTS`).
