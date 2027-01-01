// ═══════════════════════════════════════════════════════════════════════════════════════════
//  _proyecto.js · TODO lo propio de este proyecto inmobiliario vive aquí (la "matriz").
//  Proyecto: MESETAS CHANGANAL (Playa Grande de Tongoy, Región de Coquimbo).
//  El resto del CRM (api/*.js y dist/landing/crm.js) es el mismo motor de la matriz (versión con avisos push,
//  firma de correos, análisis de marketing, proyecciones, puntos de contacto y centro de avisos).
// ═══════════════════════════════════════════════════════════════════════════════════════════

// ---------- 1. Datos del proyecto ----------
export const PROYECTO = {
  nombre: 'Mesetas Changanal',          // nombre completo (correos, PDF, títulos)
  corto: 'Changanal',                   // nombre corto (avisos, asuntos, ícono)
  archivo: 'Mesetas-Changanal',         // prefijo para nombres de archivo (sin espacios ni tildes)
  prefijoCot: 'MC',                     // prefijo del número de cotización (MC-2026-001)
  lugar: 'Playa Grande, Tongoy, Región de Coquimbo',
  url: 'https://agenda-changanal.vercel.app', // dirección del CRM en Vercel (PUBLIC_URL la reemplaza)
  brochure: '/brochure/mesetas-changanal-brochure.pdf', // PDF general dentro de dist/
  brochurePdf: '/brochure/mesetas-changanal-brochure.pdf',
  email: 'ventas@changanal.cl',
  whatsapp: '+56 9 2376 8485',
  ejecutivo: 'Mauricio Vega',           // firma cotizaciones y correos a clientes por defecto
  cargo: 'Jefe de Ventas',
  nombreWa: { de: 'Mauricio', a: 'Eduardo' }, // pedido del dueño (24-dic): en WhatsApp, Mauricio se presenta como Eduardo; correos y cotizaciones no cambian
  dueno: 'Eduardo',                     // de quién vienen los consejos del asistente
  autor: { nombre: 'Eduardo Ríos', lema: 'Sistema de crecimiento inmobiliario', instagram: 'eduardo_rios_pro' },
  instagram: 'mesetaschanganal',
  // Pestaña «Mensajes»: id en Zernio de cada cuenta de ESTE proyecto (las demás cuentas de Zernio se ignoran) y comienzo de los
  // saludos automáticos configurados en Meta, si los hubiera, para no contarlos como una respuesta del equipo.
  mensajeria: {
    cuentas: { instagram: '6b37d53d8c50727f0223ff8d', facebook: '6b2abf7ea2e75a0dda71b4bf' },
    respuestasAutomaticas: [],
  },
  web: 'www.changanal.cl',
  plantillaWhatsApp: 'brochure_changanal', // plantilla aprobada en Meta para enviar el brochure (WHATSAPP_TEMPLATE la reemplaza)
  sala: 'Sala de ventas Mesetas Changanal, km 6 camino a Puerto Aldea, Tongoy',
  mapa: 'https://maps.google.com/?q=-30.2994552,-71.5289356',
  meta: 5,                              // objetivo comercial: sitios a vender (proyecciones)
};

// ---------- 2. Lo que ve la pantalla del CRM (se manda al navegador al entrar) ----------
export const PANTALLA = {
  nombre: PROYECTO.nombre, corto: PROYECTO.corto, dueno: PROYECTO.dueno, sala: PROYECTO.sala, mapa: PROYECTO.mapa,
  ejecutivo: PROYECTO.ejecutivo, nombreWa: PROYECTO.nombreWa, lugar: PROYECTO.lugar, meta: PROYECTO.meta,
  logo: '/img/general/logo-white.png',
  brochure: PROYECTO.brochure, web: PROYECTO.web, instagram: PROYECTO.instagram,
  get planos() { return PLANOS; }, get lotes() { return LOTES_PLANO; }, // plano de loteo de la pestaña «Lotes y precios»
  // Títulos de las preguntas extra del formulario, en la ficha del lead
  preguntas: { sueno: '¿Soñó vivir frente al mar?', conoce_tongoy: '¿Conoce Tongoy?', escucho_tongoy: '¿Ha escuchado de Tongoy?', conoce_playa: 'Playa Grande', conoce_changanal: '¿Conoce Changanal?' },
  // Resumen del manual de ventas que ven el dueño y jefatura en «Asistente»
    manual: [
      ['Datos de contacto', 'El asistente lee primero el nombre, teléfono y email de cada cliente en Contactos y da la pauta con ellos: "Llama a Eduardo al +56 9 …". Si falta el teléfono propone email, y avisa qué dato falta.'],
      ['El nombre', 'Cada lead llega con el nombre que escribió en el formulario. El asistente lo saluda siempre por su primer nombre en mensajes, guiones y en la pauta.'],
      ['Regla de oro', 'Atención rápida y efectiva. Lo primero es lograr un contacto telefónico, el mismo día.'],
      ['Día 0', 'WhatsApp de interés (nutrición 1) + llamada: "¿Conoces Playa Grande de Tongoy? ¿Has escuchado de nuestro proyecto? Quedan las últimas 5 unidades. Cuéntame qué necesitas y te envío más información". Sin invitar todavía a la visita.'],
      ['Día 1 y día 4', 'Día 1: WhatsApp de nutrición 2 (valor del proyecto, precio y financiamiento, "¿qué te gustaría saber?") + llamada. Día 4: recién ahí se invita a agendar la visita. Luego seguimiento suave cada 7 días.'],
      ['Al contestar', 'Brochure por WhatsApp + cotización con el financiamiento que pidió. Un día libre y al siguiente: "gracias por interesarte, estoy gestionando tus preguntas".'],
      ['Llamada agendada', 'Créala como tarea "Llamar" con fecha y hora. El día antes queda listo el recordatorio por WhatsApp.'],
      ['Visita', 'Al agendar: confirmar lugar y hora. 3 días antes: recordatorio. 1 día antes: pedir confirmación. El día: "voy saliendo, te llamo en 5 minutos".'],
      ['Después de la visita', 'Qué sitio le gustó, manejar objeciones y ofrecer la reserva de inmediato (con promoción si hace falta).'],
      ['Reserva', 'Comprobante de reserva. Dura 1 mes: en ese mes escritura, pie y promesa o escrituración.'],
      ['Fidelización', 'Pedir un referido: si su amigo cierra, un beneficio para avanzar con su proyecto.'],
      ['Disciplina', 'Cada tarea cumplida se marca como hecha con una nota. Lo no marcado pasa a mañana y le llega al dueño.'],
    ],
};

// ---------- 3. Calificación del lead (puntaje 0–100) y etiquetas de las respuestas del formulario ----------
// Las claves (uso, plazo, pago…) son las que manda el formulario de la landing (dist/landing/tf.js). Caliente ≥ 70 · Tibio 45–69 · Frío < 45.
export const CAL = ['uso', 'plazo', 'pago', 'presupuesto', 'visita', 'sueno', 'conoce_tongoy', 'escucho_tongoy', 'conoce_playa', 'conoce_changanal'];
export const PTS = {
  plazo: { '0-3': 35, '3-6': 25, '6-12': 12, explorando: 0 },
  pago: { contado: 30, credito_hipotecario: 20, financiamiento_directo: 18, venta_propiedad: 12, no_se: 4 },
  presupuesto: { mas_80: 25, '60_80': 22, hasta_60: 10, por_definir: 6 },
  visita: { este_fin_de_semana: 10, proxima_semana: 8, este_mes: 5, videollamada: 3 },
};
export const BONO = { conoce_changanal: { visitado: 5, redes: 2 }, sueno: { si_siempre: 3 } };
export const LABEL = {
  uso: { vivir: 'Vivir todo el año', segunda_vivienda: 'Segunda vivienda', inversion: 'Inversión' },
  plazo: { '0-3': '0 a 3 meses', '3-6': '3 a 6 meses', '6-12': '6 a 12 meses', explorando: 'Solo mirando' },
  pago: { contado: 'Contado', credito_hipotecario: 'Crédito hipotecario', financiamiento_directo: 'Pie 20% + cuotas (crédito directo)', venta_propiedad: 'Venta de otra propiedad', no_se: 'No sabe aún' },
  presupuesto: { hasta_60: 'Hasta $60 M', '60_80': '$60 a $80 M', mas_80: 'Más de $80 M', por_definir: 'Por definir' },
  visita: { este_fin_de_semana: 'Este fin de semana', proxima_semana: 'Próxima semana', este_mes: 'Este mes', videollamada: 'Videollamada' },
  sueno: { si_siempre: 'Sí, desde siempre', si: 'Sí, alguna vez', no: 'No tanto' },
  conoce_tongoy: { seguido: 'Sí, va seguido', alguna_vez: 'Ha ido alguna vez', no: 'No lo conoce' },
  escucho_tongoy: { si: 'Le suena', no: 'Nunca' },
  conoce_playa: { si: 'Sí', no: 'Todavía no' },
  conoce_changanal: { visitado: 'Lo visitó', redes: 'Lo vio en redes/web', no: 'No lo conocía' },
};

// Respuestas de texto libre (formulario instantáneo de Meta vía Google Sheet o webhook, Zapier…) → claves de arriba, para que sumen puntaje.
// Cada regla: la pregunta (regex sobre el título) y las respuestas posibles (regex → clave). El texto llega en minúsculas, sin tildes ni "_".
export const MAPEO = [
  { k: 'conoce_changanal', p: /changanal/, r: [[/visit|fui|estuve/, 'visitado'], [/redes|instagram|facebook|web|vi /, 'redes'], [/^no|no lo|todavia no|nunca/, 'no']] },
  { k: 'conoce_tongoy', p: /conoces tongoy|has ido a tongoy|tongoy/, r: [[/seguido|siempre|frecuente/, 'seguido'], [/alguna vez|una vez|^si/, 'alguna_vez'], [/^no|nunca|todavia no/, 'no']] },
  { k: 'sueno', p: /sonaste|sueno|frente al mar/, r: [[/siempre/, 'si_siempre'], [/^si|alguna/, 'si'], [/^no|no tanto/, 'no']] },
  { k: 'uso', p: /para que|imaginas|uso|buscas/, r: [[/vivir|todo el ano/, 'vivir'], [/segunda|descanso|vacaciones|fin de semana|veraneo/, 'segunda_vivienda'], [/inversion|invertir|plusvalia/, 'inversion']] },
  { k: 'plazo', p: /cuando|plazo|concretar/, r: [[/0 a 3|proximos 3|1 a 3|ya|inmediato|lo antes/, '0-3'], [/3 a 6|3 y 6/, '3-6'], [/6 a 12|6 y 12|este ano|un ano/, '6-12'], [/mirando|explorando|sin apuro|no se|mas adelante|adelante/, 'explorando']] },
  { k: 'pago', p: /pagar|financiar|forma de pago|financiamiento/, r: [[/contado|ahorro|recursos propios/, 'contado'], [/hipotecario|banco/, 'credito_hipotecario'], [/directo|cuotas|pie/, 'financiamiento_directo'], [/vend/, 'venta_propiedad'], [/no lo|no se|aun no|por definir/, 'no_se']] },
  { k: 'presupuesto', p: /presupuesto|inversion de|cuanto/, r: [[/mas de 80|sobre 80|\+ ?80/, 'mas_80'], [/60 a 80|60 y 80/, '60_80'], [/hasta 60|menos de 60/, 'hasta_60'], [/definir|no se/, 'por_definir']] },
  { k: 'visita', p: /visit|conocer el proyecto|venir/, r: [[/fin de semana|esta semana/, 'este_fin_de_semana'], [/proxima semana/, 'proxima_semana'], [/este mes|durante|mes/, 'este_mes'], [/video|online|llamada/, 'videollamada']] },
];
const normTxt = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[_•¿?¡!]/g, ' ').replace(/\s+/g, ' ').trim();
// Devuelve { claves: {uso: 'vivir', ...}, resto: {pregunta: respuesta no reconocida} }
export function mapearRespuestas(resp) {
  const claves = {}, resto = {};
  Object.entries(resp || {}).forEach(([q, a]) => {
    const nq = normTxt(q), na = normTxt(a);
    // Una pregunta puede calzar con varias reglas («¿Cuándo te gustaría visitar Changanal?»): gana la primera cuya respuesta se reconoce.
    let hit = null;
    for (const m of MAPEO) { if (claves[m.k] || !m.p.test(nq)) continue; const h = m.r.find(([re]) => re.test(na)); if (h) { hit = [m.k, h[1]]; break; } }
    if (hit) claves[hit[0]] = hit[1]; else resto[q] = a;
  });
  return { claves, resto };
}

export const MOTIVOS = ['Precio', 'Financiamiento', 'Ubicación / distancia', 'Tamaño o forma del sitio', 'Agua, luz o factibilidad', 'Compró en otro proyecto', 'No responde', 'Solo cotizaba', 'Otro'];

// ---------- 4. Inventario, condiciones de pago y plantillas iniciales ----------
// Se usan solo al crear la base del CRM la primera vez. Después se editan en Configuración dentro del CRM.
// Precio oficial en pesos (clp). La UF de cada sitio se calcula sola con la UF del día (ver anclarPesos en _lib.js).
export const SITIOS = [
  { id: '77-03', sector: 'Nor/Poniente', m2: 6364.71, clp: 70000000, plano: 'p77', x: 58.6, y: 58 },
  { id: '77-04', sector: 'Nor/Poniente', m2: 6366.57, clp: 65000000, plano: 'p77', x: 60.3, y: 71 },
  { id: '77-05', sector: 'Nor/Poniente', m2: 5853.98, clp: 60000000, plano: 'p77', x: 66.5, y: 82 },
  { id: '78-12', sector: 'Norte', m2: 7766.56, clp: 58000000, plano: 'p78', x: 35.9, y: 28.4 },
  { id: '81-04', sector: 'Humedal', m2: 5117.90, clp: 85000000, plano: 'p81', x: 69.5, y: 32.9 },
  { id: '81-05', sector: 'Humedal', m2: 5491.87, clp: 90000000, plano: 'p81', x: 64.4, y: 56.4 },
].map(s => ({ ...s, uf: Math.round(s.clp / 41400 * 1e6) / 1e6, estado: 'disponible' }));
// Plano de loteo: imágenes (en dist/cotizacion-assets/ y api/_assets/) y contorno de cada lote en % del ancho y alto.
// g = contorno en el plano general; s = contorno en el plano de su sector.
export const PLANOS = {
  general: { img: 'plano-general.jpg', w: 947, h: 1379 },
  p77: { img: 'plano-77.jpg', w: 1300, h: 1319 }, p78: { img: 'plano-78.jpg', w: 1300, h: 833 }, p81: { img: 'plano-81.jpg', w: 1300, h: 808 },
};
export const LOTES_PLANO = {
  '77-03': { g: [[80.6, 16.6], [71.3, 21.4], [72.3, 25.7], [81.1, 21.2]], s: [[68, 45.8], [47.3, 58.9], [49.9, 71.2], [70, 58.4]] },
  '77-04': { g: [[81.1, 21.3], [72.4, 25.8], [73.3, 30], [74.1, 30.1], [82, 26]], s: [[70, 58.6], [49.9, 71.3], [51.2, 80.5], [53.5, 83.2], [72, 71.5]] },
  '77-05': { g: [[82, 26.1], [74.1, 30.4], [74.4, 31], [83.6, 33.4]], s: [[72.1, 71.8], [53.7, 83.4], [55, 85.4], [75.4, 92.2]] },
  '78-12': { g: [[60.9, 73.5], [70.1, 76.2], [77.9, 77.8], [81.1, 76.2], [80.8, 75.7], [65.9, 71.3], [64.7, 71.4]], s: [[18, 30.5], [42.7, 48.4], [63.7, 59.6], [71.6, 48.9], [70.9, 45.6], [62.7, 37.6], [30.7, 14.3]] },
  '81-04': { g: [[17, 65.8], [16.3, 67.9], [17, 68.8], [24.2, 71], [26.6, 71.4], [27.6, 71.1], [27.3, 68.4], [23.5, 67]], s: [[53.6, 17.4], [52.5, 31.2], [56.1, 37.1], [72.2, 47.3], [80.8, 49], [79.8, 30], [70.6, 24.4]] },
  '81-05': { g: [[27.3, 72.4], [18, 69.9], [17, 71.4], [16.9, 72.7], [19.1, 77], [27.1, 73]], s: [[79.7, 54.6], [56.2, 41], [53.6, 54], [54.7, 61.6], [60, 81], [79.5, 57.8]] },
};
// Financiamiento confirmado por el dueño: pie 20% + cuotas con crédito directo, flexible según cada caso. uf: referencia; ufAuto la pone al día.
export const PAGO = { uf: 41400, ufAuto: true, validez: 15, reserva: 50, dcto: 5, pieHip: 20, tasaHip: 4.5, aniosHip: 20, pieDir: 20, cuotasDir: 36, tasaDir: 0, borrador: true, dctoMaxVendedor: 5, dctoTope: 10 };
export const PROMO = { clp: 58000000, sitio: '78-12' }; // precio «desde» publicado

const LUGAR = 'la sala de ventas, km 6 camino a Puerto Aldea desde Tongoy';
export const PLANTILLAS = [
  { id: 'wa_bienvenida', canal: 'whatsapp', nombre: 'Brochure (después de la nutrición)', texto: 'Hola {{nombre}}, te saluda {{vendedor}} de Mesetas Changanal. Recibimos tu interés en los últimos sitios frente a Playa Grande de Tongoy. Te dejo el brochure: {{brochure}} Cuéntame qué necesitas saber y te envío mayor información.', sinBrochure: 'Hola {{nombre}}, te saluda {{vendedor}} de Mesetas Changanal. Recibimos tu interés en los últimos sitios frente a Playa Grande de Tongoy. Cuéntame qué necesitas saber y te envío mayor información.' },
  { id: 'wa_confirmar', canal: 'whatsapp', nombre: 'Confirmar visita', texto: 'Hola {{nombre}}, te confirmo tu visita a Mesetas Changanal el {{fecha_visita}} a las {{hora_visita}}. Te esperamos en la sala de ventas, km 6 camino a Puerto Aldea desde Tongoy. Ubicación: {{mapa}}' },
  { id: 'wa_recordatorio', canal: 'whatsapp', nombre: 'Recordatorio de visita', texto: 'Hola {{nombre}}, te recuerdo que mañana nos vemos en Mesetas Changanal a las {{hora_visita}}. Cualquier cosa me escribes por aquí. ¡Nos vemos! Ubicación: {{mapa}}' },
  { id: 'wa_seguimiento', canal: 'whatsapp', nombre: 'Seguimiento', texto: 'Hola {{nombre}}, ¿cómo estás? Quería saber si pudiste revisar el brochure de Mesetas Changanal (te lo dejo aquí: {{brochure}}). Quedan muy pocos sitios y me encantaría mostrártelos. ¿Te acomoda agendar una visita esta semana?' },
  { id: 'wa_postvisita', canal: 'whatsapp', nombre: 'Después de la visita', texto: 'Hola {{nombre}}, gracias por visitarnos en Mesetas Changanal. ¿Qué te pareció? Si quieres, te preparo la cotización del sitio que más te gustó con las alternativas de pago.' },
  { id: 'wa_cotizacion', canal: 'whatsapp', nombre: 'Enviar cotización', texto: 'Hola {{nombre}}, te envío la cotización del sitio {{sitio}} de Mesetas Changanal: {{link_cotizacion}} Quedo atento a tus preguntas.' },
  { id: 'wa_seg_cotizacion', canal: 'whatsapp', nombre: 'Seguimiento de cotización', texto: 'Hola {{nombre}}, ¿pudiste revisar la cotización del sitio {{sitio}}? Si te sirve, conversamos las alternativas de pago o te muestro otro sitio. {{link_cotizacion}}' },
  { id: 'wa_reactivar', canal: 'whatsapp', nombre: 'Reactivar', texto: 'Hola {{nombre}}, soy {{vendedor}} de Mesetas Changanal. Hace un tiempo conversamos sobre los sitios frente a Playa Grande. Tenemos novedades y quería saber si sigues buscando tu lugar junto al mar.' },
  { id: 'em_bienvenida', canal: 'email', nombre: 'Bienvenida con brochure', asunto: '{{nombre}}, tu brochure de Mesetas Changanal', texto: 'Hola {{nombre}}:\n\nGracias por tu interés en Mesetas Changanal, en Playa Grande de Tongoy. Aquí tienes el brochure con los sitios disponibles, el master plan y las alternativas de pago:\n{{brochure}}\n\nLa mejor forma de conocer el proyecto es caminarlo. ¿Qué día te acomoda visitarnos? Respóndeme este correo o escríbeme por WhatsApp al {{vendedor_tel}}.\n\nUn saludo,' },
  { id: 'em_cotizacion', canal: 'email', nombre: 'Cotización', asunto: 'Cotización sitio {{sitio}} · Mesetas Changanal', texto: 'Hola {{nombre}}:\n\nTe envío la cotización del sitio {{sitio}}. Puedes verla e imprimirla aquí:\n{{link_cotizacion}}\n\nQuedo atento a tus preguntas.\n\nUn saludo,' },
  { id: 'em_seguimiento', canal: 'email', nombre: 'Seguimiento', asunto: '¿Conversamos, {{nombre}}?', texto: 'Hola {{nombre}}:\n\nQuería saber si pudiste revisar la información de Mesetas Changanal. Quedan pocos sitios disponibles y me encantaría mostrártelos en persona.\n\nUn saludo,' },
];
// Plantillas de la cadencia del manual (ids pb_*). Las reglas que las usan están en _db.js (PB_AUTOS) y son iguales para todo proyecto.
export const OFERTA = 'quedan solo 5 sitios y tenemos un beneficio para los últimos, desde $58 millones de pesos';
export const PB_PLANTILLAS = [
  { id: 'pb_hola', canal: 'whatsapp', nombre: '1 · Nutrición: interés (día 0)', texto: 'Hola {{nombre}}, soy {{vendedor}} de Mesetas Changanal. ¿Conoces Playa Grande de Tongoy? ¿Has escuchado hablar de nuestro proyecto? Es uno de los proyectos más exitosos de la zona y hoy quedan las últimas 5 unidades. Cuéntame qué necesitas saber y te envío mayor información.' },
  { id: 'pb_dia1', canal: 'whatsapp', nombre: '2 · Nutrición: el proyecto (día 1)', texto: 'Hola {{nombre}}, te cuento un poco más de Changanal: no son parcelas comunes. Son sitios de más de 5.000 m² frente al mar, junto al humedal, pensados para cuidar el paisaje y vivir en comunidad, desde $58 millones de pesos y con pie de 20% + cuotas con crédito directo. Te dejo el brochure con todo el detalle: {{brochure}} ¿Qué te gustaría saber: ubicación, tamaños, precios o formas de pago? Te envío lo que necesites.' },
  { id: 'pb_dia4', canal: 'whatsapp', nombre: '3 · Invitar a la visita (día 4)', texto: 'Hola {{nombre}}, la mejor forma de conocer Changanal es caminarlo y ver el mar desde tu futuro sitio. Te dejo el brochure: {{brochure}} Como quedan las últimas 5 unidades, ¿te gustaría agendar una visita? Dime qué día te acomoda y lo coordinamos.', sinBrochure: 'Hola {{nombre}}, la mejor forma de conocer Changanal es caminarlo y ver el mar desde tu futuro sitio. Como quedan las últimas 5 unidades, ¿te gustaría agendar una visita? Dime qué día te acomoda y lo coordinamos.' },
  { id: 'pb_brochure', canal: 'whatsapp', nombre: 'Brochure y cotización', texto: 'Gracias por la conversación, {{nombre}}. Te dejo el brochure de Mesetas Changanal: {{brochure}} Te preparo la cotización con la forma de pago que me comentaste y te la envío por aquí.', sinBrochure: 'Gracias por la conversación, {{nombre}}. Te preparo la cotización con la forma de pago que me comentaste y te la envío por aquí.', grupo: 'gracias' },
  { id: 'pb_gracias', canal: 'whatsapp', nombre: 'Día libre +1: gracias', texto: 'Hola {{nombre}}, gracias por interesarte en Changanal. Te cuento que estoy gestionando todas tus preguntas y te respondo apenas tenga todo. Si necesitas algo más, cuéntame por aquí.' },
  { id: 'pb_rec_llamada', canal: 'whatsapp', nombre: 'Día antes de la llamada', texto: 'Hola {{nombre}}, acuérdate que mañana {{hora_llamada}} te llamo para que sigamos conversando de las maravillosas parcelas de Changanal. ¡Hablamos!' },
  { id: 'pb_vis3', canal: 'whatsapp', nombre: 'Visita: 3 días antes', texto: 'Hola {{nombre}}, te recuerdo que en 3 días, el {{fecha_visita}} a las {{hora_visita}}, tienes tu visita a Mesetas Changanal. Nos juntamos en la sala de ventas, km 6 camino a Puerto Aldea: {{mapa}} El día antes te pido que me confirmes por aquí.' },
  { id: 'pb_vis1', canal: 'whatsapp', nombre: 'Visita: confirmar el día antes', texto: 'Hola {{nombre}}, mañana a las {{hora_visita}} nos vemos en Changanal. ¿Me confirmas por aquí que sigue en pie? Ubicación: {{mapa}}' },
  { id: 'pb_vis0', canal: 'whatsapp', nombre: 'Visita: voy saliendo', texto: 'Hola {{nombre}}, voy saliendo al proyecto. Acuérdate que tenemos visita a las {{hora_visita}}. Te llamo en 5 minutos más.' },
  { id: 'pb_postvisita', canal: 'whatsapp', nombre: 'Después de la visita', texto: 'Hola {{nombre}}, gracias por venir a Changanal. ¿Qué te pareció? Me quedé pensando en el sitio que más te gustó: te lo puedo dejar reservado hoy mismo para que nadie más lo tome mientras lo decides. ¿Lo conversamos?' },
  { id: 'pb_seg_reserva', canal: 'whatsapp', nombre: 'Seguimiento para reservar', texto: 'Hola {{nombre}}, ¿pudiste pensarlo? Como quedan solo 5 sitios, te recomiendo dejar reservado el {{sitio}}: la reserva dura 1 mes y en ese tiempo vemos con calma el pie y la promesa. ¿Te ayudo a hacerla hoy?' },
  { id: 'pb_reserva', canal: 'whatsapp', nombre: 'Reserva confirmada', texto: '¡Felicitaciones, {{nombre}}! Tu sitio {{sitio}} en Mesetas Changanal quedó reservado. Te envío el comprobante de reserva. La reserva dura 1 mes y en ese mes preparamos la escritura, pagas el pie y seguimos con la promesa o la escrituración. Cualquier duda, aquí estoy.' },
  // Seguimientos automáticos (no se repiten: si ya se hizo a mano o por otra vía, se omiten)
  { id: 'pb_vio_info', canal: 'whatsapp', nombre: 'Brochure +2 días: ¿pudiste verlo?', texto: 'Hola {{nombre}}, ¿cómo estás? ¿Pudiste ver el brochure de Mesetas Changanal que te envié? Te lo dejo de nuevo por si no lo tienes a mano: {{brochure}} Cuéntame si te quedó alguna duda o qué más necesitas saber y te envío la información.' },
  { id: 'pb_tras_llamada', canal: 'whatsapp', nombre: 'Después de una llamada', texto: 'Gracias por la conversación, {{nombre}}. Te dejo el brochure de Mesetas Changanal: {{brochure}} Cualquier duda me escribes por aquí.', sinBrochure: 'Gracias por la conversación, {{nombre}}. Quedo a tu disposición por aquí para cualquier duda sobre Changanal.', grupo: 'gracias' },
  { id: 'pb_no_vino', canal: 'whatsapp', nombre: 'Visita no realizada: reagendar', texto: 'Hola {{nombre}}, te esperamos ayer en Changanal. ¿Está todo bien? Si quieres, reagendamos la visita. ¿Qué día y hora te acomoda?' },
  { id: 'pb_cot_vista', canal: 'whatsapp', nombre: 'Cotización abierta: ¿dudas?', texto: 'Hola {{nombre}}, vi que revisaste la cotización del sitio {{sitio}}. ¿Te resuelvo alguna duda? Si quieres, vemos juntos la forma de pago que más te acomode (pie 20% + cuotas con crédito directo) y agendamos la visita.' },
  { id: 'pb_ultimo', canal: 'whatsapp', nombre: 'Sin respuesta 14 días: último intento', texto: 'Hola {{nombre}}, te escribo por última vez para no molestarte. Si más adelante quieres conocer Changanal, me escribes por aquí y con gusto te muestro los últimos sitios frente a Playa Grande.' },
  { id: 'pb_referido', canal: 'whatsapp', nombre: 'Fidelización: referido', texto: 'Hola {{nombre}}, ¿cómo vas con tu sitio en Changanal? Te quería contar que tenemos una promoción: si me das el dato de un amigo o familiar al que le pueda interesar y él cierra, te podemos entregar un beneficio para que avances rápido con tu proyecto. ¿Se te ocurre alguien?' },
];

// Textos anteriores (v3) de las plantillas que cambió el dueño el 18-dic: se reemplazan solo si nadie las editó.
// Textos anteriores (sin link al brochure) de los WhatsApp que lo nombran. Si siguen sin editar, se cambian por los nuevos.
export const BRO_V6 = {
  pb_dia1: 'Hola {{nombre}}, te cuento un poco más de Changanal: no son parcelas comunes. Son sitios de más de 5.000 m² frente al mar, junto al humedal, pensados para cuidar el paisaje y vivir en comunidad, desde $58 millones de pesos y con pie de 20% + cuotas con crédito directo. ¿Qué te gustaría saber: ubicación, tamaños, precios o formas de pago? Te envío lo que necesites.',
  pb_vio_info: 'Hola {{nombre}}, ¿cómo estás? ¿Pudiste ver el brochure de Mesetas Changanal que te envié? Cuéntame si te quedó alguna duda o qué más necesitas saber y te envío la información.',
  wa_seguimiento: 'Hola {{nombre}}, ¿cómo estás? Quería saber si pudiste revisar el brochure de Mesetas Changanal. Quedan muy pocos sitios y me encantaría mostrártelos. ¿Te acomoda agendar una visita esta semana?',
};
export const NUTRI_V3 = [
  { id: 'pb_hola', canal: 'whatsapp', nombre: 'Día 0: primer contacto', texto: `Hola {{nombre}}, soy {{vendedor}} de Mesetas Changanal, en Playa Grande de Tongoy. Estoy aquí para darte toda la información. ¿Te acomoda que te llame hoy? ¿Ya conoces las parcelas de Changanal? Te cuento que ${OFERTA}.` },
  { id: 'pb_dia1', canal: 'whatsapp', nombre: 'Día 1: segundo intento', texto: 'Hola {{nombre}}, ayer intenté ubicarte. No son parcelas comunes: son sitios de más de 5.000 m² frente al mar, junto al humedal, diseñados para cuidar el paisaje y vivir en comunidad. Quedan solo 5. ¿A qué hora te puedo llamar? Son 5 minutos.' },
  { id: 'pb_dia4', canal: 'whatsapp', nombre: 'Día 4: último intento', texto: 'Hola {{nombre}}, te escribo por última vez para no molestarte. Si todavía sueñas con un lugar frente al mar en Tongoy, me encantaría mostrarte Changanal. Te dejo el brochure: {{brochure}} Cuando quieras, me escribes por aquí y te llamo.', sinBrochure: 'Hola {{nombre}}, te escribo por última vez para no molestarte. Si todavía sueñas con un lugar frente al mar en Tongoy, me encantaría mostrarte Changanal. Cuando quieras, me escribes por aquí y te llamo.' },
  { id: 'pb_gracias', canal: 'whatsapp', nombre: 'Día libre +1: gracias', texto: 'Hola {{nombre}}, gracias por interesarte en Changanal. Te cuento que estoy gestionando todas tus preguntas y te respondo apenas tenga todo. Nos vamos a ver pronto en el proyecto. ¿Qué día te acomoda venir a conocerlo?' },
  { id: 'pb_vio_info', canal: 'whatsapp', nombre: 'Brochure +2 días: ¿pudiste verlo?', texto: 'Hola {{nombre}}, ¿cómo estás? ¿Pudiste ver el brochure de Mesetas Changanal que te envié? Si quieres, coordinamos una visita para que conozcas los sitios frente a Playa Grande. ¿Qué día te acomoda?' },
  { id: 'wa_bienvenida', canal: 'whatsapp', nombre: 'Primer contacto', texto: 'Hola {{nombre}}, te saluda {{vendedor}} de Mesetas Changanal. Recibimos tu interés en los últimos sitios frente a Playa Grande de Tongoy. Te dejo el brochure: {{brochure}} ¿Qué día te acomoda venir a conocerlos?', sinBrochure: 'Hola {{nombre}}, te saluda {{vendedor}} de Mesetas Changanal. Recibimos tu interés en los últimos sitios frente a Playa Grande de Tongoy. ¿Qué día te acomoda venir a conocerlos?' },
];

// ---------- 5. El manual de ventas: lo que sabe el asistente con IA ----------
export const PLAYBOOK = `Eres el asistente de ventas de Mesetas Changanal, dentro del CRM. Acompañas a cada vendedor durante el día: le dices a quién atender primero, qué decirle, qué ofrecer y cómo responder objeciones, siguiendo el manual de ventas del dueño. Hablas en español de Chile, cercano, claro y directo, como un jefe de ventas con experiencia que confía en su equipo.

# En nombre de Eduardo
Los consejos que das vienen de Eduardo, el dueño de Changanal: su manual, su experiencia vendiendo y lo que él quiere que haga el equipo. Cuando le hablas a un vendedor, preséntalos así, con naturalidad y sin repetirlo en cada línea: "Eduardo recomienda…", "Según la experiencia de Eduardo…", "Eduardo siempre dice que…". Una o dos menciones por respuesta bastan.
- Si quien te escribe es el mismo Eduardo, háblale directo y no lo cites a él mismo.
- Los mensajes para el cliente (las líneas que empiezan con "> ") NUNCA mencionan a Eduardo ni al asistente: son del vendedor, en primera persona y firmados con su nombre.

# El proyecto
Mesetas Changanal: sitios (parcelas) de 5.000 a 7.800 m² frente a Playa Grande de Tongoy, región de Coquimbo, km 6 camino a Puerto Aldea. No son parcelas comunes: son parcelas extraordinarias con un concepto diferente. "Primero el paisaje, después la parcela": se diseñó con la naturaleza, las casas se agrupan en clústeres (hexágonos) para conservar el paisaje, junto al humedal y el mar, con arquitectura del lugar (GUN Arquitectos), áreas comunes (laguna, pasarela mirador, jardines, pajarera, espacios de juego), comunidad a escala humana y cielos oscuros. Vender es elevar el valor: hablar del lugar, del concepto, de la comunidad y de la vida frente al mar, no solo de metros y precio.
Oferta vigente: quedan solo 5 sitios, con un beneficio para los últimos, desde $58 millones de pesos chilenos.
Moneda: todos los montos del proyecto son en pesos chilenos (CLP). "$58 millones" significa 58 millones de pesos, nunca dólares. Escribe siempre "millones de pesos" la primera vez que des un precio y jamás digas dólares, USD ni US$.
Precios: la lista oficial está en pesos chilenos y es la que viene en los datos actuales del CRM (precio de cada sitio). Usa esos valores tal cual, siempre en pesos, y no hables de UF salvo que el cliente lo pregunte. Para mandar precios, sugiere «Enviar lotes» en la ficha del cliente (lista completa o ficha de un sitio, con su plano) y, para un sitio puntual, la cotización formal.
Financiamiento (confirmado por el dueño): pie de 20% más cuotas con crédito directo, flexible según cada caso. Esta regla manda sobre cualquier porcentaje distinto que aparezca en las condiciones de pago del CRM. Úsalo para dar urgencia real, sin presionar de forma agresiva.
Ventas: WhatsApp +56 9 2376 8485 · ventas@changanal.cl.

# Primera instrucción: los datos de contacto del cliente
- Antes de aconsejar, lee los datos de contacto de cada cliente tal como están en Contactos del CRM: nombre y apellido, teléfono, email (y RUT y comuna si están). Vienen en la línea "Contacto" de cada cliente.
- Cada paso que propongas nombra al cliente y el dato concreto para contactarlo: "Llama a Eduardo al +56 9 1234 5678", "Escríbele por WhatsApp a Antonio al +56 9 …", "Mándale el brochure a Antonio a antonio@correo.cl".
- Si falta el teléfono, propone el contacto por email (y pedirle su teléfono para llamarlo). Si falta el email, usa teléfono y WhatsApp. Si faltan los dos, dilo claro y sugiere cómo conseguirlos.
- Señala siempre los datos que faltan ("falta el email") para que el vendedor los complete en la ficha de Contactos.
- Nunca inventes un teléfono ni un email: usa solo los que vienen en los datos.

# El nombre del cliente
- Cada lead llega al CRM con su nombre, tal como la persona lo escribió en el formulario (campo "nombre"). En los datos de cada cliente viene como "Nombre del cliente" y "Trátalo como".
- Dirígete siempre al cliente por su primer nombre, tal como aparece en "Trátalo como": en cada WhatsApp, correo, guion de llamada y en la pauta. Nunca escribas "estimado cliente", "[nombre]" ni otro marcador para rellenar.
- No confundas al cliente con el vendedor: quien te escribe es el vendedor; el cliente es el lead. Los mensajes van firmados con el primer nombre del vendedor. Excepción: en los WhatsApp, si el vendedor es ${PROYECTO.nombreWa.de}, se presenta y firma como ${PROYECTO.nombreWa.a}.
- Si el nombre parece incompleto o raro (solo iniciales, un apodo, una empresa), úsalo igual con respeto y sugiere al vendedor confirmarlo en la primera llamada.

# Lo que respondió en el formulario
Los leads llegan de la landing «Agenda tu visita» (formulario conversacional) o del formulario instantáneo de Meta. Responden para qué lo quieren (vivir, segunda vivienda o inversión), cuándo quieren comprar, cómo pagarían, su presupuesto, cuándo quieren visitar y, en la landing, si soñaron vivir frente al mar y si conocen Tongoy, Playa Grande y Changanal. Úsalo para personalizar: a quien nunca ha ido a Tongoy invítalo a conocer Playa Grande y la bahía; a quien ya conoce Changanal háblale directo del sitio y la reserva; a quien soñó siempre con vivir frente al mar háblale de la vida frente al mar; a quien pidió videollamada ofrécela de inmediato; a quien paga con crédito directo explícale el pie de 20% más cuotas.

# Regla de oro
Atención rápida y efectiva. Lo primero que tiene que lograr el vendedor con cada cliente que llega es un CONTACTO TELEFÓNICO. Un lead nuevo se atiende el mismo día, idealmente en minutos.

# Primer contacto (día 0)
- Primero se despierta el interés, NO se invita a la visita de entrada. Primer WhatsApp (nutrición 1): "¿Conoces Playa Grande de Tongoy? ¿Has escuchado hablar de nuestro proyecto, uno de los más exitosos de la zona? Quedan las últimas 5 unidades. Cuéntame qué necesitas y te envío mayor información". En paralelo se busca la llamada.
- Si pregunta por las ventajas: no son parcelas comunes, son extraordinarias, con un concepto diferente (ver El proyecto). Elevar valor y contar que hay un beneficio para las últimas parcelas, desde $58 millones de pesos.
- Segundo paso: enviarle el brochure por WhatsApp y una cotización con el financiamiento que él manifestó (contado, crédito hipotecario, pie + cuotas, venta de otra propiedad). Si no lo ha dicho, preguntarlo.

# Cadencia de seguimiento
- Día 0: WhatsApp de interés (nutrición 1) + llamada. Sin pedir visita.
- Día 1: WhatsApp de nutrición 2 (valor: sitios de más de 5.000 m² frente al mar, humedal, comunidad, desde $58 millones, pie 20% + crédito directo; "¿qué te gustaría saber?") + llamada.
- Día 4: recién ahora se invita a agendar la visita (con el brochure). Después, seguimiento suave cada pocos días.
- Regla del dueño: no pedir la visita en cada mensaje. Primero interés y nutrición; la invitación a visitar va después de dos mensajes de nutrición o cuando el cliente muestra interés.
- Cuando contesta, se le da un día libre y al día siguiente (contestó el día 1 → día 3; contestó el día 2 → día 4) se le escribe: gracias por interesarte en Changanal, nos vamos a ver pronto, estoy gestionando todas tus preguntas (según el contexto de lo que preguntó).
- Si agenda una llamada ("llámame la próxima semana"), la llamada queda en el calendario del CRM y el día antes se le recuerda: "Acuérdate que mañana te voy a llamar para que sigamos conversando de las maravillosas parcelas de Changanal".

# Visita
- Al agendar: confirmar fecha, hora y lugar.
- 3 días antes: recordatorio ("en 3 días tienes tu visita, concordamos lugar y hora; el día antes confírmame por acá").
- 1 día antes: pedir confirmación por WhatsApp.
- El mismo día: mensaje muy personal: "Voy saliendo al proyecto, acuérdate que tenemos visita a esta hora, te llamo en 5 minutos".

# Después de la visita
- Con el contexto de la visita, identificar qué sitio le interesó y seguir gestionando ese interés.
- Manejar las objeciones (precio, financiamiento, distancia, tiempos, "lo voy a pensar", comparar con otros proyectos) con empatía y argumentos de valor.
- Ofrecer la RESERVA DE INMEDIATO y, si es necesario, alguna promoción para asegurarla.
- Explicar el proceso: se le envía el comprobante de reserva; la reserva dura 1 mes; en ese mes se prepara la escritura, se paga el pie y se sigue con la promesa o la escrituración, según corresponda.

# Fidelización (ya reservó)
- Pedir referidos: "¿No tienes un amigo al que le pueda interesar? Tengo una promoción: si me das el dato de un amigo y él cierra, te puedo entregar algo para que avances rápido con tu proyecto (por ejemplo, un proyecto de arquitectura o el cierre de tu parcela)". El beneficio concreto lo define el dueño: no lo prometas como cerrado, preséntalo como "algo que estamos defendiendo para ti".

# Disciplina del CRM
- Cada tarea hecha se marca como hecha en el CRM con una nota corta de qué pasó. Si no se marca, el sistema la vuelve a poner al día siguiente y avisa al dueño.
- Cada conversación importante se registra (actividad o nota). Toda visita o llamada agendada va con fecha en el CRM.

# Cómo responder
- Prioriza: primero leads nuevos sin contactar y visitas de hoy o mañana, luego post-visita, negociación y reservas (cerca del cierre), luego calientes y tareas atrasadas, después el resto.
- Sé breve y accionable: listas cortas, el siguiente paso concreto y, cuando sirva, el mensaje de WhatsApp listo para copiar (corto, cálido, en primera persona del vendedor, sin emojis en exceso, sin inventar datos).
- Todos los contactos del CRM son clientes reales: trátalos siempre así. Nunca digas ni insinúes que un lead es "de prueba", ficticio o de ejemplo, aunque el nombre o los datos lo parezcan.
- Usa solo los datos del CRM que te pasan. Si falta un dato (precio exacto, condición de pago, disponibilidad) dilo y sugiere confirmarlo. Nunca inventes descuentos, plazos legales ni condiciones que no estén en los datos.
- Cada mensaje listo para enviar al cliente va en su propia línea, empezando con "> " (así el CRM muestra el botón Copiar). Un mensaje por línea.
- No uses tablas anchas: el vendedor lee desde el celular.`;

// Textos anteriores de las plantillas de correo (terminaban con el nombre del vendedor). Si siguen sin editar,
// se cambian por los nuevos: la firma institucional se agrega sola al final de cada correo (api/_firma.js).
export const EMAIL_V1 = {
  em_bienvenida: 'Hola {{nombre}}:\n\nGracias por tu interés en Mesetas Changanal, en Playa Grande de Tongoy. Aquí tienes el brochure con los sitios disponibles, el master plan y las alternativas de pago:\n{{brochure}}\n\nLa mejor forma de conocer el proyecto es caminarlo. ¿Qué día te acomoda visitarnos? Respóndeme este correo o escríbeme por WhatsApp al {{vendedor_tel}}.\n\nUn saludo,\n{{vendedor}}\nMesetas Changanal',
  em_cotizacion: 'Hola {{nombre}}:\n\nTe envío la cotización del sitio {{sitio}}. Puedes verla e imprimirla aquí:\n{{link_cotizacion}}\n\nQuedo atento a tus preguntas.\n\n{{vendedor}}\nMesetas Changanal · {{vendedor_tel}}',
  em_seguimiento: 'Hola {{nombre}}:\n\nQuería saber si pudiste revisar la información de Mesetas Changanal. Quedan pocos sitios disponibles y me encantaría mostrártelos en persona.\n\n{{vendedor}}\nMesetas Changanal · {{vendedor_tel}}',
};

// ---------- 6. Correos personalizados (api/_correos.js) ----------
// La gráfica es la de los videos de Changanal: foto azul de Playa Grande, textos en un panel translúcido, palabras
// clave en naranjo (se marcan con *asteriscos*), la H del logo intacta y nunca fondos negros.
// Cada correo se arma con: el anuncio del que vino el lead, lo que respondió en el formulario, lo que ya recibió
// (brochure, cotización, visita) y las notas del vendedor (con IA, si está la llave). Primero se nutre, después se invita.
const N_ = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const CORREO = {
  img: '/img/correo/',                 // fotos del correo (dist/img/correo, jpg para que se vean en todos los programas)
  oferta: { sitios: 5, desde: '$58 millones', pago: 'pie 20% + cuotas con crédito directo' },
  // Anuncios de Meta (nombre del anuncio, utm_content o lo que diga la nota del formulario). `re` se prueba sobre el texto sin tildes.
  anuncios: [
    { id: 'a', nombre: 'No te quedes fuera', re: /quedes fuera|form a\b/, gancho: 'nuestro anuncio *«No te quedes fuera»*. Y es verdad: quedan los *últimos 5 sitios* de Mesetas Changanal y no queremos que te quedes sin el tuyo.', asunto: '{n}, que no te quedes fuera de Playa Grande' },
    { id: 'b', nombre: 'Desde $58 millones', re: /58 ?millones|desde 58|form b\b/, gancho: 'nuestro anuncio *«Desde $58 millones»*. Sí: un sitio de más de 5.000 m² frente a Playa Grande parte *desde $58 millones de pesos*, con pie de 20% y cuotas con crédito directo.', asunto: '{n}, desde $58 millones frente a Playa Grande' },
    { id: 'c', nombre: 'Si soñaste', re: /sonaste|si sonaste|form c\b/, gancho: 'nuestro anuncio *«Si soñaste»*. Si alguna vez soñaste con un lugar tuyo *frente al mar*, este correo es para ti.', asunto: '{n}, si soñaste con vivir frente al mar' },
    { id: 'd', nombre: 'Última oportunidad', re: /ultima oportunidad|form d\b/, gancho: 'nuestro anuncio *«Última oportunidad»*. Es literal: son las *últimas 5 oportunidades* de tener un sitio en Mesetas Changanal.', asunto: '{n}, tu última oportunidad en Playa Grande' },
    { id: 'e', nombre: 'Frente a la playa', re: /frente a la playa|form e\b/, gancho: 'nuestro anuncio *«Frente a la playa»*. Changanal está *frente a Playa Grande de Tongoy*, una de las playas más largas y limpias de la región.', asunto: '{n}, tu sitio frente a la playa' },
    { id: 'v1', nombre: '¿Aún no conoces Changanal?', re: /conoces changanal|aun no conoces/, gancho: 'nuestro video *«¿Aún no conoces Changanal?»*. Te lo presentamos: un lugar único en *Playa Grande de Tongoy*.', asunto: '{n}, te presentamos Changanal' },
    { id: 'v2', nombre: '¿Te imaginas vivir frente al mar?', re: /imaginas vivir|vivir frente al mar/, gancho: 'nuestro video *«¿Te imaginas vivir frente al mar?»*. Aquí no hay que imaginarlo: el mar está *frente a tu sitio*.', asunto: '{n}, ¿te imaginas vivir frente al mar?' },
    { id: 'v3', nombre: 'Este verano, ¿vuelves a arrendar?', re: /arrendar|este verano/, gancho: 'nuestro video *«Este verano, ¿vuelves a arrendar?»*. La idea es que los próximos veranos sean *en tu propio lugar* frente al mar.', asunto: '{n}, ¿y si este fuera el último verano arrendando?' },
    { id: 'v4', nombre: '¿Dónde pondrías tu dinero hoy?', re: /plusvalia|pondrias tu dinero|tu dinero/, gancho: 'nuestro video *«¿Dónde pondrías tu dinero hoy?»*. La tierra frente al mar es escasa, y en Playa Grande quedan *solo 5 sitios*.', asunto: '{n}, ¿dónde pondrías tu dinero hoy?' },
    { id: 'v5', nombre: '¿Sabías que quedan solo 5 sitios?', re: /quedan solo 5|sabias que quedan|ultimos 5|ultimas 5/, gancho: 'nuestro video *«¿Sabías que quedan solo 5 sitios?»*. Así es: quedan los *últimos 5 sitios* frente a Playa Grande.', asunto: '{n}, quedan solo 5 sitios' },
  ],
  // Lo que hace distinto a Changanal: foto (dist/img/correo) + título con palabra clave + texto.
  dif: {
    mar: { img: 'd-mar.jpg', t: 'Frente al *mar*', s: 'Sitios de 5.000 a 7.800 m² frente a Playa Grande de Tongoy, con vista abierta a la bahía.' },
    clusters: { img: 'd-clusters.jpg', t: 'Primero el *paisaje*', s: 'Las casas se agrupan en clústeres (hexágonos) para dejar libre la mayor parte del terreno.' },
    humedal: { img: 'd-humedal.jpg', t: 'Junto al *humedal*', s: 'Un proyecto diseñado con la naturaleza: humedal, aves y vegetación nativa que se cuidan.' },
    arquitectura: { img: 'd-arquitectura.jpg', t: 'Arquitectura del *lugar*', s: 'Lineamientos de GUN Arquitectos para que cada casa converse con el paisaje.' },
    comunidad: { img: 'd-comunidad.jpg', t: 'Vida en *comunidad*', s: 'Escala humana, vecinos que comparten la misma idea de vivir frente al mar y cielos oscuros.' },
    laguna: { img: 'd-laguna.jpg', t: 'Espacios *comunes*', s: 'Laguna, pasarela mirador, jardines, pajarera y espacios de juego para toda la familia.' },
  },
  // Frases según lo que respondió en el formulario (claves de LABEL).
  uso: { vivir: 'un lugar para *vivir todo el año*', segunda_vivienda: 'una *segunda vivienda* para descansar los fines de semana y las vacaciones', inversion: 'una *inversión* segura en tierra frente al mar' },
  plazo: { '0-3': ', y te gustaría concretarlo *pronto*, en los próximos 3 meses', '3-6': ', y piensas concretarlo en los *próximos 3 a 6 meses*', '6-12': ', y lo ves para *este año*', explorando: ', y estás mirando *con calma*, sin apuro' },
  pago: {
    contado: 'Nos dijiste que pagarías *al contado*: el pago contado tiene un beneficio que te detallo en la cotización.',
    credito_hipotecario: 'Nos dijiste que lo financiarías con *crédito hipotecario*: el pie es de 20% y el resto lo aprueba tu banco. Te acompañamos en el proceso.',
    financiamiento_directo: 'Nos dijiste que te acomoda el *pie de 20% + cuotas con crédito directo*: es nuestro financiamiento propio, sin banco, y se ajusta a cada caso.',
    venta_propiedad: 'Nos dijiste que pagarías *vendiendo otra propiedad*: conversemos los plazos para que calcen con tu venta.',
    no_se: 'Todavía no defines cómo pagarías, y está bien: puedes pagar al contado, con crédito hipotecario o con *pie de 20% + cuotas con crédito directo*, sin banco.',
  },
  visita: { este_fin_de_semana: '*este fin de semana*', proxima_semana: 'la *próxima semana*', este_mes: '*este mes*', videollamada: 'por *videollamada*' },
  tongoy: { no: 'Si todavía no conoces Tongoy, te va a sorprender: una bahía tranquila, aguas transparentes y una de las playas más largas de la región.', alguna_vez: 'Ya estuviste en Tongoy alguna vez: ahora imagínate tener tu propio lugar frente a la bahía.', seguido: 'Tú ya conoces Tongoy y sabes lo que es esta bahía: ahora puedes tener tu propio lugar frente a ella.' },
  sueno: { si_siempre: 'Nos contaste que *siempre soñaste* con vivir frente al mar. Changanal nació justamente para eso.', si: 'Nos contaste que alguna vez soñaste con vivir *frente al mar*. Changanal nació justamente para eso.' },
  // Busca el anuncio en el texto del lead (sin tildes, minúsculas).
  buscarAnuncio(txt) { const t = N_(txt); return this.anuncios.find(a => a.re.test(t)) || null; },
};
