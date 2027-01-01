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

Para que el brochure le llegue **solo**, sin que el cliente toque nada, se necesita la **API de WhatsApp Business (Meta Cloud API)**:
1. Cuenta de Meta Business verificada y una app en developers.facebook.com con el producto WhatsApp.
2. Un número dedicado para la API (no puede estar usándose en la app normal de WhatsApp ni en WhatsApp Business del celular).
3. Un token permanente (usuario del sistema) y el **Phone number ID**.
4. Una plantilla aprobada por Meta, categoría *Marketing* o *Utility*, llamada `brochure_changanal`, idioma `es`, con:
   - Encabezado: **Documento**.
   - Cuerpo, por ejemplo: `Hola {{1}}, gracias por tu interés en Mesetas Changanal. Te enviamos el brochure con los últimos 5 sitios frente a Playa Grande. ¿Qué día te acomoda visitarnos?`
5. En Vercel: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, y si cambias el nombre o idioma de la plantilla, `WHATSAPP_TEMPLATE` y `WHATSAPP_TEMPLATE_LANG`.

Con eso, `/api/lead` envía la plantilla con el PDF apenas llega el lead, la página de gracias lo confirma, y en el CRM aparece el botón "Enviar brochure (API)". Meta cobra por conversación iniciada (marketing en Chile, unos pocos centavos de dólar).
Alternativas con el mismo código adaptado: Twilio, 360dialog o Wati (todas usan la misma plantilla aprobada de Meta).

## Medición de campañas
En `dist/landing/landing.js`, al inicio, pega los IDs de `GA4` y `META_PIXEL`. Eventos que ya se disparan: `form_inicio`, `form_paso`, `generate_lead` (y `Lead` en Meta), `gracias_vista`, `brochure_descarga`, `whatsapp_*`, `video_play`, `cta_*`.
Los UTM (`utm_source`, `utm_campaign`, `utm_content`…), `gclid` y `fbclid` se guardan en cada lead y se ven en el CRM.

## Calificación (puntaje 0–100)
- Plazo: ahora 35 · 3–6 meses 25 · 6–12 meses 12 · solo mirando 0
- Pago: contado 30 · crédito hipotecario 20 · pie + cuotas 18 · venta de otra propiedad 12 · no sabe 4
- Presupuesto: más de $80 M 25 · $60–80 M 22 · hasta $60 M 10 · por definir 6
- Cuándo visitar: este fin de semana 10 · próxima semana 8 · este mes 5 · videollamada 3

Caliente ≥ 70 · Tibio 45–69 · Frío < 45. Se ajusta en `api/_lib.js` (`PTS`).

## Mensajes de Instagram y Messenger (pestaña «Mensajes»)
Muestra los mensajes directos de las cuentas de Changanal conectadas en Zernio, permite responderlos y unir cada conversación con la ficha del cliente (`api/_mensajes.js`, API v2 de Zernio).

1. zernio.com/dashboard/api-keys › **Create API key** (la clave se muestra una sola vez; empieza con `sk_`).
2. Vercel › proyecto `changanal` › Settings › Environment Variables: `ZERNIO_API_KEY` = la clave, solo en Production. Volver a publicar.

- La cuenta de Zernio también tiene redes de otros proyectos. El CRM solo lee y responde en las cuentas de `PROYECTO.mensajeria.cuentas` (`api/_proyecto.js`). Si una cuenta se desconecta y se vuelve a crear en Zernio, hay que actualizar ahí su id.
- Las conversaciones se leen en vivo y no se copian a la base. En la base quedan el vínculo con el cliente (`lead.dm`), las marcadas como atendidas (`db.dm_ok`) y, en el historial de la ficha, las respuestas enviadas desde el CRM.
- «Por responder»: conversaciones de los últimos 30 días donde el cliente escribió último, o donde solo contestó un saludo automático. Las de los últimos 4 días también salen en la campana.
- Botones «Agregar»: lista de precios, formas de pago, brochure, ubicación y pedir WhatsApp. Ponen el texto en la respuesta, con los sitios y precios vigentes de «Lotes y precios», y se edita antes de enviar.
- Meta deja responder hasta 7 días después del último mensaje del cliente (pasadas 24 h, solo si escribe una persona). Después, el CRM bloquea la respuesta.
- Quien ve todo el equipo ve todas las conversaciones; un vendedor, solo las de sus clientes. Marketing puede leer, no responder.

### Respuestas automáticas
`api/_respuestas.js`. Se revisan, editan, prueban y encienden en Mensajes › **Respuestas automáticas** (permiso de automatizaciones). Parten apagadas.

- Al encender, el CRM registra en Zernio un webhook `message.received` limitado a las cuentas del proyecto, apuntando a `/api/hook?a=dm` en el mismo dominio desde el que se encendió, y comprueba que llegue. La firma usa un secreto derivado de `CRM_SECRET` (si cambia esa variable, hay que apagar y encender). Al apagar, el webhook queda inactivo.
- Responde por palabras clave, sin IA: bienvenida, cotizar, precios, formas de pago, ubicación, visita, agua y luz, construcción, información y WhatsApp. Cada respuesta cierra con la invitación a WhatsApp (`wa.me` al número de Configuración › Empresa).
- Mientras están encendidas, cada mensaje recibido manda también un aviso push al responsable del cliente (o a quienes ven todo).
- Calla si una persona escribió en las últimas 24 h, si el cliente ya pasó de «Contactado», ante cierres («gracias»), rechazos o reclamos, y si ya contestó ese tema en 24 h. Máximo 6 al día por conversación y una sola vez por mensaje.
- Si el cliente escribe su teléfono o correo, crea su ficha (se puede desactivar). Si ya hay un cliente con ese dato, solo sugiere unirla.
- El precio «desde» es el del sitio disponible más barato en «Lotes y precios». En la base quedan `config.dm_auto` (interruptor y textos cambiados) y `dm_bot` (qué se contestó, 60 días).
