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
1. Crea una planilla en Google Sheets, por ejemplo "Leads Changanal".
2. Menú **Extensiones > Apps Script**, borra lo que haya y pega:

```js
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  var cols = ['fecha','nombre','telefono','email','uso','plazo','pago','presupuesto','visita','puntaje','temperatura','etapa','utm_source','utm_campaign','utm_content','id'];
  if (sh.getLastRow() === 0) sh.appendRow(cols);
  sh.appendRow(cols.map(function (c) { return d[c] || ''; }));
  return ContentService.createTextOutput('ok');
}
```
3. **Implementar > Nueva implementación > Aplicación web**. Ejecutar como: *yo*. Quién tiene acceso: *cualquier usuario*. Autoriza.
4. Copia la URL que termina en `/exec` y pégala en Vercel como `GOOGLE_SHEETS_WEBHOOK_URL`.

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
