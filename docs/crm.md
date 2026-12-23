# CRM Mesetas Changanal

Entra en `/crm`. La primera vez pide crear la cuenta de administrador con la clave del CRM anterior (`CRM_PASSWORD` en Vercel). Después cada persona entra con su email y contraseña.

## Qué hace
| Módulo | Para qué |
|---|---|
| Inicio | Pauta de hoy (a quién atender primero según el manual, con IA opcional), tareas del día, visitas de la semana, leads sin asignar, calientes sin próxima acción, cotizaciones por aprobar |
| Asistente | Chat con el asistente de ventas (Claude) y el manual de ventas. Ver `asistente-ventas.md` |
| Pipeline | Kanban por etapa (nuevo → contactado → visita agendada → visitó → negociación → reserva → vendido / perdido). Se arrastra |
| Contactos | Tabla con filtros (canal, campaña, temperatura, responsable, etapa), asignación y cambio de etapa en lote, importar CSV, exportar a Excel |
| Tareas | Mis tareas o las del equipo: atrasadas, hoy, próximas. Las de WhatsApp traen el mensaje listo para enviar con un clic |
| Agenda | Calendario de visitas y tareas |
| Cotizaciones | Inventario de los 6 sitios, cotizaciones con número correlativo (MC-AAAA-NNN), estados, aprobación de descuentos, link para el cliente con aviso cuando la abre |
| Reportes | Equipo, campañas y canales, **embudos** (por canal, campaña o temperatura, más el embudo de marketing con costo por paso), **proyecciones** (meta de 5 sitios, pipeline ponderado, ventas esperadas por mes, escenarios, leads e inversión que faltan) y **puntos de contacto** (toques por lead, hasta la visita y hasta reservar, mezcla de canales, qué toque acerca la visita, leads que se enfrían) |
| Análisis de marketing | Métricas de Meta Ads, GA4 y Clarity (a mano, CSV o conectores) cruzadas con lo que pasa en el CRM |
| Simulador | Crédito directo, hipotecario y contado en UF y pesos con la UF del día |
| Automatización | Reglas de seguimiento y plantillas de WhatsApp y correo |
| Configuración | Usuarios y roles, sitios y precios, condiciones de pago, campañas e inversión, asignación por turno, integraciones |

## Roles
| Rol | Ve | Puede |
|---|---|---|
| Administrador / Dueño | Todo | Todo, incluidos usuarios y configuración |
| Jefatura | Todo | Asignar, aprobar descuentos, reportes, automatizaciones, sitios, campañas, importar, eliminar |
| Supervisor de ventas | Todo | Asignar, cotizar, reportes del equipo, importar/exportar |
| Marketing | Todo | Campañas, plantillas, automatizaciones, reportes, importar. En los leads solo agrega notas |
| Vendedor | Solo sus leads | Contactar, agendar, cotizar, registrar actividades. Descuentos sobre el máximo quedan «por aprobar» |

## Canales de entrada
- **Formulario web** (`/agenda-tu-visita` → `POST /api/lead`): activo.
- **Presencial, teléfono, WhatsApp, referido, evento**: botón «+ Lead».
- **Formularios de Meta (Lead Ads)**: webhook `POST /api/hook?a=meta`. Necesita en Vercel `META_VERIFY_TOKEN` (texto que inventas), `META_PAGE_TOKEN` (token de página con permiso `leads_retrieval`) y opcional `META_APP_SECRET` (verifica la firma). En la app de Meta: Webhooks › Page › suscribir `leadgen` con la URL y el verify token. Mientras tanto: descargar el CSV del formulario e importarlo en Contactos.
- **WhatsApp entrante**: webhook `/api/hook?a=wa` (misma app de Meta, producto WhatsApp, campo `messages`). Cada mensaje crea o actualiza el lead y deja una tarea «Responder».
- **Zapier / Make / portales**: `POST /api/lead?fuente=externo` con cabecera `x-api-key: <INGEST_KEY>` y JSON `{ nombre, telefono, email, canal, campana, mensaje }`.
- Si el teléfono o el email ya existe, no se duplica: se suma a la ficha («volvió a contactar») y se avisa al responsable.

## Automatizaciones
Cada regla tiene un disparador (lead nuevo, cambio de etapa, días sin actividad, días antes de la visita, cotización enviada), filtros por canal y temperatura, y pasos con espera en días: asignar por turno, WhatsApp, correo, tarea, avisar al equipo o mover de etapa. Se procesan con el cron diario de Vercel (9:00 Chile, `vercel.json`) y cada vez que alguien abre el CRM (máximo cada 20 min).

- **WhatsApp** sin API: queda como tarea con el texto listo; el vendedor toca «Enviar» y se abre su WhatsApp. Con `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID` y el nombre de la plantilla aprobada por Meta en la plantilla del CRM, se envía solo.
- **Correo**: necesita `RESEND_API_KEY` y `EMAIL_FROM` con el dominio changanal.cl verificado en Resend. Sin eso los pasos de correo se omiten.

## Datos
Todo vive en un documento JSON privado en Vercel Blob (`crm/db.json`), con escritura condicional para que dos personas no se pisen y un respaldo diario en `crm/respaldos/AAAA-MM-DD.json`. Al primer uso se migran los leads del CRM anterior (`leads/*.json`). Aguanta varios miles de leads; si el volumen crece mucho, el paso siguiente es Postgres (Neon) desde el Marketplace de Vercel.

## Variables de entorno nuevas (opcionales)
`ANTHROPIC_API_KEY` (asistente con IA), `INGEST_KEY`, `META_VERIFY_TOKEN`, `META_PAGE_TOKEN`, `META_APP_SECRET`, `CRON_SECRET`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `NOTIFY_EMAIL`, `PUBLIC_URL`. Las anteriores siguen igual (ver `integraciones.md`).

## Desarrollo local
`CRM_LOCAL_DB=/tmp/db.json CRM_PASSWORD=algo` guarda en un archivo en vez de Blob.

## Versión matriz completa (dic 2026, cuenta nueva de Vercel)
El motor del CRM es la matriz compartida (los datos de cada proyecto siguen separados), con lo propio de Changanal en `api/_proyecto.js` y mejoras nuevas:

- **Centro de avisos (🔔 arriba)**: clientes nuevos, WhatsApp entrante, «volvió a contactar», cotización o brochure abiertos, visitas de hoy y mañana, tareas atrasadas, reservas por vencer y cotizaciones por aprobar.
- **Avisos push al celular**: cliente nuevo a todo el equipo que lo puede ver; y al responsable, las **señales de interés** (abrió la cotización, abrió el brochure, volvió a dejar sus datos). Se activan en Configuración › Mi cuenta › Activar avisos (iPhone: con el CRM agregado a inicio).
- **Puntos de contacto**: en cada ficha, el recorrido del cliente (equipo → cliente y cliente → equipo) y su último contacto; en Reportes, el análisis de toques. El brochure personal deja registro cuando el cliente lo abre.
- **Proyecciones** y **embudos** en Reportes (ver tabla). La meta comercial (5 sitios) está en `PROYECTO.meta`.
- **Ningún lead se pierde**: cada envío de la landing, la planilla de Meta o integraciones se guarda antes de procesarse (`api/_entradas.js`) y se reintenta solo si la base estaba ocupada. El estado se ve en Configuración › Integraciones.
- **Firma institucional en los correos** (Configuración › Firma de correos), **recuperación de acceso** (`/api/recuperacion`), **respaldo completo y mudanza** (Configuración, solo admin).
- **Leads de Meta**: por planilla (Configuración › Integraciones › «Copiar script», o `docs/apps-script-meta-a-crm.js`) o directo por webhook `/api/hook?a=meta` con `META_VERIFY_TOKEN` y `META_PAGE_TOKEN`. Las respuestas del formulario instantáneo se traducen a puntaje con `MAPEO` en `api/_proyecto.js`.

## Lotes y precios (en pesos)

- El precio oficial de cada sitio está en pesos (`clp`) y se edita en Configuración › Sitios y precios. El motor calcula en UF: `anclarPesos` (`api/_lib.js`) deriva la UF de cada sitio y negocio con la UF del día, así el valor en pesos no cambia.
- Pestaña «Lotes y precios»: plano de loteo, ficha por sitio y lista completa para enviar por WhatsApp o correo, como imagen o PDF. En la ficha del cliente está «Enviar lotes ▾».
- `/api/lotes?k=<firma>` arma la lista en PDF y `&s=<sitio>` la ficha, siempre con los precios y estados vigentes. Los contornos de los lotes están en `LOTES_PLANO` (`api/_proyecto.js`).
- Las cotizaciones nuevas salen en pesos. Las que se emitieron en UF se siguen viendo en UF.
