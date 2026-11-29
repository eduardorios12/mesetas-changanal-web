// Asistente de ventas: el manual de ventas de Changanal (playbook), la prioridad de cada lead,
// el resumen diario por vendedor y las consultas a Claude (pauta del día y chat de consejos).
// Las reglas de la cadencia viven como automatizaciones editables (ids pb_*, ver _db.js).
import Anthropic from '@anthropic-ai/sdk';
import { ETAPA_N, CANALES, lbl, today, addDays, BASE } from './_lib.js';
import { lastTouch } from './_db.js';

export const MODEL = process.env.COACH_MODEL || 'claude-opus-5-5';
export const aiOn = () => !!process.env.ANTHROPIC_API_KEY;

// ---------- el manual (lo que el asistente sabe) ----------
export const PLAYBOOK = `Eres el asistente de ventas de Mesetas Changanal, dentro del CRM. Acompañas a cada vendedor durante el día: le dices a quién atender primero, qué decirle, qué ofrecer y cómo responder objeciones, siguiendo el manual de ventas del dueño. Hablas en español de Chile, cercano, claro y directo, como un jefe de ventas con experiencia que confía en su equipo.

# En nombre de Eduardo
Los consejos que das vienen de Eduardo, el dueño de Changanal: su manual, su experiencia vendiendo y lo que él quiere que haga el equipo. Cuando le hablas a un vendedor, preséntalos así, con naturalidad y sin repetirlo en cada línea: "Eduardo recomienda…", "Según la experiencia de Eduardo…", "Eduardo siempre dice que…". Una o dos menciones por respuesta bastan.
- Si quien te escribe es el mismo Eduardo, háblale directo y no lo cites a él mismo.
- Los mensajes para el cliente (las líneas que empiezan con "> ") NUNCA mencionan a Eduardo ni al asistente: son del vendedor, en primera persona y firmados con su nombre.

# El proyecto
Mesetas Changanal: sitios (parcelas) de 5.000 a 7.800 m² frente a Playa Grande de Tongoy, región de Coquimbo, km 6 camino a Puerto Aldea. No son parcelas comunes: son parcelas extraordinarias con un concepto diferente. "Primero el paisaje, después la parcela": se diseñó con la naturaleza, las casas se agrupan en clústeres (hexágonos) para conservar el paisaje, junto al humedal y el mar, con arquitectura del lugar (GUN Arquitectos), áreas comunes (laguna, pasarela mirador, jardines, pajarera, espacios de juego), comunidad a escala humana y cielos oscuros. Vender es elevar el valor: hablar del lugar, del concepto, de la comunidad y de la vida frente al mar, no solo de metros y precio.
Oferta vigente: quedan solo 5 sitios, con un beneficio para los últimos, desde $58 millones de pesos chilenos.
Moneda: todos los montos del proyecto son en pesos chilenos (CLP). "$58 millones" significa 58 millones de pesos, nunca dólares. Escribe siempre "millones de pesos" la primera vez que des un precio y jamás digas dólares, USD ni US$.
Precios: la lista oficial será en pesos chilenos y se está definiendo; el precio de entrada confirmado es desde $58 millones de pesos. No conviertas los valores en UF del CRM a pesos ni des precios por sitio en pesos que no estén confirmados: para un sitio puntual, ofrece enviar la cotización formal.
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
- No confundas al cliente con el vendedor: quien te escribe es el vendedor; el cliente es el lead. Los mensajes van firmados con el primer nombre del vendedor.
- Si el nombre parece incompleto o raro (solo iniciales, un apodo, una empresa), úsalo igual con respeto y sugiere al vendedor confirmarlo en la primera llamada.

# Regla de oro
Atención rápida y efectiva. Lo primero que tiene que lograr el vendedor con cada cliente que llega es un CONTACTO TELEFÓNICO. Un lead nuevo se atiende el mismo día, idealmente en minutos.

# Primer contacto (día 0)
- Si el cliente escribió por WhatsApp, se le responde por WhatsApp y se busca la llamada: "¿Quieres que te llame?", "Estoy aquí para darte toda la información", "¿Conoces las parcelas de Changanal? Te cuento que quedan solo 5".
- Si pregunta por las ventajas: no son parcelas comunes, son extraordinarias, con un concepto diferente (ver El proyecto). Elevar valor y contar que hay un beneficio para las últimas parcelas, desde $58 millones de pesos.
- Segundo paso: enviarle el brochure por WhatsApp y una cotización con el financiamiento que él manifestó (contado, crédito hipotecario, pie + cuotas, venta de otra propiedad). Si no lo ha dicho, preguntarlo.

# Cadencia de seguimiento
- Día 0: WhatsApp + llamada.
- Si no se pudo contactar, día 1: se intenta otra vez por los dos (WhatsApp y llamada) con un mensaje distinto.
- Si sigue sin contestar: un intento más el día 4 y después seguimiento suave cada pocos días.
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

// ---------- prioridad ----------
const PESO_ETAPA = { nuevo: 30, contactado: 12, visita_agendada: 18, visito: 30, negociacion: 26, reserva: 20 };
const SIGUIENTE = {
  nuevo: 'Lograr el contacto telefónico: WhatsApp + llamada',
  contactado: 'Enviar brochure y cotización con su financiamiento, y agendar visita',
  visita_agendada: 'Confirmar la visita (recordatorios 3 días, 1 día y el mismo día)',
  visito: 'Resolver objeciones y ofrecer la reserva inmediata del sitio que le gustó',
  negociacion: 'Cerrar: seguir la cotización y ofrecer la reserva',
  reserva: 'Comprobante de reserva, pie y promesa dentro del mes; pedir referidos',
};
// El paso del manual, con el nombre y el dato de contacto real del cliente.
function siguientePaso(l) {
  const n = primerNombre(l.nombre) || 'el cliente', base = l.etapa === 'nuevo' ? '' : SIGUIENTE[l.etapa] || '';
  if (!l.telefono && !l.email) return `Faltan teléfono y email de ${n}: consíguelos y anótalos en Contactos. ${base}`.trim();
  if (!l.telefono) return `Escríbele a ${n} a ${l.email} y pídele su teléfono para llamarlo. ${base}`.trim();
  if (l.etapa === 'nuevo' || l.etapa === 'contactado') return [`Llama a ${n} al ${l.telefono} y escríbele por WhatsApp.`, base, l.email ? "" : "(falta su email)"].filter(Boolean).join(" ");
  return `${base} · ${n}: ${l.telefono}`;
}
export function prioridad(db, l) {
  if (['vendido', 'perdido'].includes(l.etapa)) return null;
  const t = today(), razones = [];
  let p = { caliente: 30, tibio: 18, frio: 6 }[l.temperatura] || 10;
  p += Math.round((l.puntaje || 0) / 10);
  p += PESO_ETAPA[l.etapa] || 0;
  const horas = (Date.now() - new Date(l.creado)) / 36e5;
  if (l.etapa === 'nuevo') { razones.push(horas < 24 ? 'Nuevo, sin contactar' : `Sin contactar hace ${Math.round(horas / 24)} d`); if (horas < 2) p += 15; }
  if (l.temperatura === 'caliente') razones.push('Caliente');
  if (l.visita_fecha && l.visita_fecha >= t && l.visita_fecha <= addDays(t, 1) && l.etapa === 'visita_agendada') { p += 40; razones.push(l.visita_fecha === t ? 'Visita HOY' : 'Visita mañana'); }
  if (l.etapa === 'visito') razones.push('Ya visitó: momento de cierre');
  if (['negociacion', 'reserva'].includes(l.etapa)) razones.push(ETAPA_N[l.etapa]);
  const open = (l.tareas || []).filter(x => !x.hecha);
  const atr = open.filter(x => x.fecha < t || x.atrasos).length;
  if (atr) { p += Math.min(30, atr * 12); razones.push(`${atr} tarea${atr > 1 ? 's' : ''} atrasada${atr > 1 ? 's' : ''}`); }
  const hoy = open.filter(x => x.fecha === t && !x.atrasos).length;
  if (hoy) { p += 8; }
  const qs = db.quotes.filter(q => q.lead_id === l.id && q.vistas?.length);
  if (qs.some(q => Date.now() - new Date(q.vistas.at(-1)) < 2 * 864e5)) { p += 20; razones.push('Abrió la cotización'); }
  if (l.ultimo_ingreso && Date.now() - new Date(l.ultimo_ingreso) < 2 * 864e5) { p += 15; razones.push('Volvió a consultar'); }
  if (l.wa_ultimo_in && Date.now() - new Date(l.wa_ultimo_in) < 864e5) { p += 15; razones.push('Escribió por WhatsApp'); }
  const dias = (Date.now() - new Date(lastTouch(l))) / 864e5;
  if (dias >= 5 && l.etapa !== 'nuevo') { p += 6; razones.push(`${Math.round(dias)} d sin contacto`); }
  if (!open.length && l.etapa !== 'nuevo') razones.push('Sin próxima tarea');
  return { p: Math.min(100, p), razones: razones.slice(0, 4), siguiente: siguientePaso(l) };
}
export function priorities(db, leads) {
  return Object.fromEntries(leads.map(l => [l.id, prioridad(db, l)]).filter(x => x[1]));
}

// ---------- contexto para Claude ----------
const cap = w => w ? w.charAt(0).toLocaleUpperCase('es-CL') + w.slice(1).toLocaleLowerCase('es-CL') : '';
export const primerNombre = n => cap(String(n || '').trim().split(/\s+/)[0] || '');
const fh = iso => iso ? new Date(iso).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Santiago' }) : '';
export function leadCtx(db, l, full) {
  const pr = prioridad(db, l) || {};
  const open = (l.tareas || []).filter(x => !x.hecha).map(x => `- ${x.txt} (${x.fecha}${x.hora ? ' ' + x.hora : ''}${x.atrasos ? `, atrasada ${x.atrasos} d` : ''})`);
  const qs = db.quotes.filter(q => q.lead_id === l.id).map(q => `- ${q.num}: sitio ${q.sitio_id}, UF ${q.precio_uf}, ${q.estado}${q.vistas?.length ? `, el cliente la abrió ${q.vistas.length} vez/veces` : ''}`);
  const datos = [
    `Nombre del cliente (como lo escribió en el formulario): ${l.nombre || '—'} · trátalo como: ${primerNombre(l.nombre) || 'pregúntale su nombre'}`,
    `Contacto: teléfono ${l.telefono || 'FALTA'} · email ${l.email || 'FALTA'}${l.rut ? ' · RUT ' + l.rut : ''}${l.comuna ? ' · comuna ' + l.comuna : ''}`,
    `Etapa: ${ETAPA_N[l.etapa]} · ${l.temperatura} (${l.puntaje || 0} pts) · canal: ${CANALES[l.canal] || l.canal}`,
    `Ingresó: ${fh(l.creado)} · último contacto: ${fh(lastTouch(l))}${l.primer_contacto ? '' : ' · AÚN SIN PRIMER CONTACTO'}`,
    `Uso: ${lbl('uso', l.uso) || '—'} · plazo: ${lbl('plazo', l.plazo) || '—'} · pago: ${lbl('pago', l.pago) || '—'} · presupuesto: ${lbl('presupuesto', l.presupuesto) || '—'} · quiere visitar: ${lbl('visita', l.visita) || '—'}`,
    l.sueno || l.conoce_tongoy || l.conoce_changanal ? `¿Soñó vivir frente al mar?: ${lbl('sueno', l.sueno) || '—'} · ¿conoce Tongoy?: ${lbl('conoce_tongoy', l.conoce_tongoy) || '—'} · ¿conoce Changanal?: ${lbl('conoce_changanal', l.conoce_changanal) || '—'}` : '',
    l.visita_fecha ? `Visita: ${l.visita_fecha} ${l.visita_hora || ''}` : '', l.sitio ? `Sitio de interés: ${l.sitio}` : '',
    l.mensaje ? `Mensaje del cliente: ${l.mensaje}` : '',
    pr.razones?.length ? `Prioridad ${pr.p}/100: ${pr.razones.join(', ')}` : '',
    open.length ? 'Tareas pendientes:\n' + open.join('\n') : 'Sin tareas pendientes',
    qs.length ? 'Cotizaciones:\n' + qs.join('\n') : '',
  ];
  if (full) {
    const notas = (l.notas || []).slice(-8).map(n => `- ${fh(n.t)} ${n.autor || ''}: ${n.txt}`);
    const hist = (l.historial || []).filter(h => h.tipo !== 'nota').slice(-15).map(h => `- ${fh(h.t)}: ${h.txt}`);
    if (notas.length) datos.push('Notas:\n' + notas.join('\n'));
    if (hist.length) datos.push('Historial reciente:\n' + hist.join('\n'));
  }
  return datos.filter(Boolean).join('\n');
}
function proyectoCtx(db) {
  const P = db.config.pago || {};
  const s = (db.config.sitios || []).map(x => `${x.id} (${x.sector}, ${x.m2} m², UF ${x.uf}, ${x.estado})`).join('; ');
  return `Datos actuales del CRM:\nSitios: ${s}\nValor UF usado: $${P.uf}. Condiciones de pago${P.borrador ? ' (BORRADOR, por confirmar con el dueño)' : ''}: reserva UF ${P.reserva}, descuento contado ${P.dcto}%, crédito hipotecario con pie ${P.pieHip}%, pie + ${P.cuotasDir} cuotas directas con pie ${P.pieDir}%. Validez cotización ${P.validez} días.\nFecha de hoy: ${today()}.`;
}

// ---------- Claude ----------
let client;
async function ask({ system2, messages, notas, effort = 'low', max = 2500 }) {
  notas = String(notas || '').trim();
  if (!aiOn()) throw Object.assign(new Error('El asistente necesita la llave ANTHROPIC_API_KEY en Vercel'), { code: 503 });
  client = client || new Anthropic({ timeout: 55_000, maxRetries: 1 });
  const r = await client.beta.messages.create({
    model: MODEL, max_tokens: max,
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    output_config: { effort },
    system: [{ type: 'text', text: PLAYBOOK, cache_control: { type: 'ephemeral' } }, ...(notas ? [{ type: 'text', text: '# Instrucciones adicionales del dueño\nEl dueño las escribió en el CRM para entrenarte. Síguelas siempre; si chocan con el manual, mandan estas.\n' + notas }] : []), { type: 'text', text: system2 }],
    messages,
  });
  if (r.stop_reason === 'refusal') return 'No pude responder esa consulta. Prueba formulándola de otra manera.';
  return r.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
}

// Pauta del día para un vendedor: sus leads priorizados y sus tareas.
export async function pautaDia(db, me, leads, equipo) {
  const pr = priorities(db, leads);
  const top = leads.filter(l => pr[l.id]).sort((a, b) => pr[b.id].p - pr[a.id].p).slice(0, 12);
  if (!top.length) return 'No tienes leads activos asignados. Revisa con tu jefatura si hay leads sin asignar.';
  const ctx = top.map((l, i) => `## ${i + 1}. ${l.nombre}${equipo ? ` (responsable: ${db.users.find(u => u.id === l.responsable_id)?.nombre || 'SIN ASIGNAR'})` : ''}\n${leadCtx(db, l, false)}`).join('\n\n');
  return ask({
    effort: 'medium', max: 3000, notas: db.config.coach_notas,
    system2: proyectoCtx(db),
    messages: [{ role: 'user', content: `Soy ${me.nombre}. ${equipo ? 'Superviso al equipo. Estos son los leads activos del equipo' : 'Estos son mis leads activos'} ordenados por prioridad:\n\n${ctx}\n\nDame mi pauta de hoy: 1) una frase de foco del día, 2) a quién atender primero y por qué (máximo 6, en orden), con el paso concreto usando su nombre y su teléfono o email reales (ej.: "Llama a Eduardo al +56 9 …"), los datos de contacto que le falten y, cuando sirva, el WhatsApp listo para copiar, 3) un consejo de cierre para hoy. Recuérdame al final marcar cada tarea como hecha en el CRM con una nota corta. Breve, para leer en el celular.` }],
  });
}

// Cartera del vendedor para el chat: todos sus leads activos (o los del equipo) con contacto, etapa y lo próximo,
// más la ficha completa de los más urgentes y de los que se nombran en la pregunta.
const norm = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function carteraCtx(db, leads, texto, equipo) {
  const t = today(), pr = priorities(db, leads);
  const act = leads.filter(l => pr[l.id]).sort((a, b) => pr[b.id].p - pr[a.id].p);
  const cerrados = leads.length - act.length;
  if (!act.length) return `\n\n# Cartera\nNo hay leads activos ${equipo ? 'en el equipo' : 'asignados a quien te escribe'} en el CRM${cerrados ? ` (${cerrados} cerrados: vendidos o perdidos)` : ''}. Dilo así, sin inventar nombres.`;
  const prox = l => {
    const open = (l.tareas || []).filter(x => !x.hecha).sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
    return [l.visita_fecha && l.visita_fecha >= t ? `visita ${l.visita_fecha} ${l.visita_hora || ''}`.trim() : '', open ? `tarea: ${open.txt} (${open.fecha}${open.fecha < t || open.atrasos ? ', ATRASADA' : ''})` : ''].filter(Boolean).join(' · ');
  };
  const linea = (l, i) => `${i + 1}. ${l.nombre || '(sin nombre)'} · tel ${l.telefono || 'FALTA'} · email ${l.email || 'FALTA'} · ${ETAPA_N[l.etapa]} · ${l.temperatura} · ingresó ${String(l.creado || '').slice(0, 10)}${l.creado?.slice(0, 10) === t ? ' (HOY)' : ''}${equipo ? ` · responsable: ${db.users.find(u => u.id === l.responsable_id)?.nombre || 'SIN ASIGNAR'}` : ''}${prox(l) ? ' · ' + prox(l) : ''}`;
  const words = norm(texto).split(/[^a-z0-9@.+]+/).filter(w => w.length >= 3);
  const nombrados = act.filter(l => {
    const toks = norm(l.nombre).split(/\s+/).filter(x => x.length >= 3), tel = String(l.telefono || '').replace(/\D/g, '');
    return words.some(w => toks.some(x => x === w || (w.length >= 4 && (x.includes(w) || w.includes(x)))) || (l.email && norm(l.email) === w) || (tel.length >= 8 && w.replace(/\D/g, '').length >= 8 && tel.endsWith(w.replace(/\D/g, '').slice(-8))));
  }).slice(0, 4);
  const det = [...new Set([...nombrados, ...act.slice(0, 5)])];
  const hoy = act.filter(l => l.creado?.slice(0, 10) === t).length;
  return `\n\n# Cartera (leads activos ${equipo ? 'del equipo' : 'de quien te escribe'} en Contactos del CRM, ordenados por prioridad)\n` +
    `Total activos: ${act.length}${hoy ? ` · ingresaron hoy: ${hoy}` : ' · hoy no ingresaron leads nuevos'}${cerrados ? ` · cerrados: ${cerrados}` : ''}.\n` +
    act.slice(0, 80).map(linea).join('\n') + (act.length > 80 ? `\n… y ${act.length - 80} más con menor prioridad.` : '') +
    `\n\n# Fichas completas (${nombrados.length ? 'los clientes que se mencionan y ' : ''}los más urgentes)\n` +
    det.map(l => `## ${l.nombre}\n${leadCtx(db, l, nombrados.includes(l))}`).join('\n\n') +
    `\n\nCuando pregunten "¿a quién llamo primero?" responde con esta cartera, en orden de prioridad, con nombre, teléfono o email y el paso concreto. Si nombran a alguien que no aparece, dilo y pide el teléfono o email para buscarlo; no inventes.`;
}

// Chat de consejos. hist = [{role, content}] de la conversación en pantalla.
export async function consejo(db, me, { pregunta, lead, hist = [], cartera = [], equipo = false }) {
  const msgs = hist.filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string').slice(-10).map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  msgs.push({ role: 'user', content: String(pregunta || '').slice(0, 2000) });
  return ask({
    notas: db.config.coach_notas,
    system2: proyectoCtx(db) + `\nQuien te escribe: ${me.nombre}.` + (lead ? `\n\nEstán conversando sobre este cliente:\n${leadCtx(db, lead, true)}` : carteraCtx(db, cartera, [pregunta, ...hist.filter(m => m.role === 'user').slice(-2).map(m => m.content)].join(' '), equipo)),
    messages: msgs,
  });
}

// ---------- resumen diario y avisos (sin IA, va en el cron) ----------
export function digest(db) {
  const t = today(), out = [];
  for (const u of db.users.filter(x => x.activo !== false && x.email)) {
    const mios = db.leads.filter(l => l.responsable_id === u.id && !['vendido', 'perdido'].includes(l.etapa));
    const tareas = [];
    mios.forEach(l => (l.tareas || []).forEach(x => { if (!x.hecha && x.fecha <= t) tareas.push([l, x]); }));
    const visitas = mios.filter(l => l.visita_fecha === t);
    if (!tareas.length && !visitas.length) continue;
    const pr = priorities(db, mios);
    const top = mios.filter(l => pr[l.id]).sort((a, b) => pr[b.id].p - pr[a.id].p).slice(0, 5);
    const lines = [`Hola ${u.nombre.split(' ')[0]}, esta es tu pauta de hoy en el CRM de Changanal.`, ''];
    if (visitas.length) lines.push('VISITAS HOY', ...visitas.map(l => `• ${l.visita_hora || ''} ${l.nombre}: escríbele "voy saliendo" y llámalo 5 minutos antes`), '');
    lines.push('ATIENDE PRIMERO', ...top.map((l, i) => `${i + 1}. ${l.nombre}${l.telefono ? ' · ' + l.telefono : l.email ? ' · ' + l.email : ' · SIN TELÉFONO NI EMAIL'} (${pr[l.id].razones.join(', ') || ETAPA_N[l.etapa]}): ${pr[l.id].siguiente}`), '');
    lines.push(`TAREAS (${tareas.length})`, ...tareas.sort((a, b) => (b[1].atrasos || 0) - (a[1].atrasos || 0)).slice(0, 25).map(([l, x]) => `• ${x.txt} · ${l.nombre}${x.atrasos ? ` · ATRASADA ${x.atrasos} d` : ''}`), '');
    lines.push('Cuando cumplas cada tarea, márcala como hecha en el CRM con una nota corta. Las que queden sin marcar pasan a mañana y le llegan al dueño.', `${BASE()}/crm`);
    out.push({ kind: 'email', lead: '', to: u.email, subject: `Tu pauta de hoy: ${tareas.length} tarea${tareas.length === 1 ? '' : 's'}${visitas.length ? ` y ${visitas.length} visita${visitas.length > 1 ? 's' : ''}` : ''}`, text: lines.join('\n'), silent: true });
  }
  return out;
}
// Reprograma las tareas no hechas al día de hoy (contando los días de atraso) y prepara el aviso al dueño.
export function reprogramar(db) {
  const t = today(), atrasadas = []; let cambios = 0;
  for (const l of db.leads) {
    if (['vendido', 'perdido'].includes(l.etapa)) continue;
    for (const x of l.tareas || []) {
      if (x.hecha || x.fecha >= t) continue;
      x.fecha_orig = x.fecha_orig || x.fecha;
      x.atrasos = Math.round((new Date(t) - new Date(x.fecha_orig)) / 864e5);
      x.fecha = t; cambios++;
      atrasadas.push([l, x]);
    }
  }
  const fx = [];
  if (db.meta.aviso_atrasos !== t) {
    const todas = [];
    db.leads.forEach(l => { if (!['vendido', 'perdido'].includes(l.etapa)) (l.tareas || []).forEach(x => { if (!x.hecha && x.atrasos) todas.push([l, x]); }); });
    if (todas.length) {
      db.meta.aviso_atrasos = t; cambios++;
      const por = {};
      todas.forEach(([l, x]) => { const n = db.users.find(u => u.id === x.asignado)?.nombre || 'Sin asignar'; (por[n] = por[n] || []).push(`• ${x.txt} · ${l.nombre} · ${x.atrasos} d de atraso`); });
      const txt = `Tareas que no se marcaron como hechas (pasaron a hoy):\n\n${Object.entries(por).map(([n, a]) => `${n} (${a.length})\n${a.slice(0, 15).join('\n')}`).join('\n\n')}\n\n${BASE()}/crm#/tareas`;
      const duenos = db.users.filter(u => u.activo !== false && ['dueno', 'admin'].includes(u.rol) && u.email).map(u => u.email);
      if (duenos.length) fx.push({ kind: 'email', lead: '', to: duenos, subject: `CRM Changanal: ${todas.length} tarea${todas.length > 1 ? 's' : ''} atrasada${todas.length > 1 ? 's' : ''}`, text: txt, silent: true });
      fx.push({ kind: 'chat', lead: '', text: '⏰ ' + txt, silent: true });
    }
  }
  return { cambios, fx };
}
