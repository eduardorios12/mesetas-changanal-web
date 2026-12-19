# Correos personalizados

En la ficha de cada contacto: **✉ Correo personalizado**. El CRM arma el correo con la gráfica de los videos de Changanal
(foto azul de Playa Grande, panel translúcido, palabras clave en naranjo, la H del logo sin deformar, nunca fondos negros) y con lo que sabe del cliente:

- **De qué anuncio vino** (nombre del anuncio de Meta, `utm_content`, o la nota «anuncio …» de la importación): el primer correo habla de ese anuncio (Form A–E, videos V1–V5). Lista y textos en `api/_proyecto.js › CORREO.anuncios`.
- **Lo que respondió**: uso, plazo, forma de pago, si soñó vivir frente al mar, si conoce Tongoy, cuándo quiere visitar.
- **Lo que ya recibió**: brochure, cotización (y si la abrió), visita.
- **Lo que anotó el vendedor**: el «párrafo personal» se escribe a mano o con **✦ IA**, que lee las notas y el historial.

## La secuencia (primero se nutre, después se invita)
1. Primer correo: anuncio + respuestas + lo distinto de Changanal + brochure personal en PDF. No invita a visitar.
2. El proyecto (día 1): concepto, comunidad, áreas comunes y la forma de pago que le acomoda.
3. Invitar a la visita (día 4), o videollamada si la pidió; si ya tiene fecha, la confirma.
4. Cotización (necesita una cotización creada).
5. Seguimiento de cotización (cambia si la abrió o no).
6. Después de la visita: reserva (dura 1 mes).
7. Seguimiento / reactivar.

El CRM marca **«toca ahora»** según la etapa y lo ya enviado. Cada envío queda en el historial (`plant: mail_<tipo>`).

## Enviar
- Sin correo conectado: **Copiar correo** → pegar en un correo nuevo de Gmail (sale con fotos y botones) → **Ya lo envié: registrar**.
- Con `RESEND_API_KEY` + dominio verificado (`EMAIL_FROM`, ej. `Mesetas Changanal <ventas@changanal.cl>`): **Enviar desde el CRM**. Además, las automatizaciones que usan las plantillas «Bienvenida con brochure», «Cotización» y «Seguimiento» y el envío de cotizaciones por email salen con este diseño.

Código: `api/_correos.js` (motor), `api/_proyecto.js › CORREO` (textos), fotos en `dist/img/correo/`.
