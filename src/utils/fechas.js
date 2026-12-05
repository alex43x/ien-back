const PROGRAM_TIME_ZONE = process.env.PROGRAM_TIME_ZONE || 'America/Asuncion';
const formatterCache = new Map();

function formatter(timeZone) {
  if (!formatterCache.has(timeZone)) {
    formatterCache.set(timeZone, new Intl.DateTimeFormat('en-US', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    }));
  }
  return formatterCache.get(timeZone);
}

function partesCalendario(fecha, timeZone = PROGRAM_TIME_ZONE) {
  if (!(fecha instanceof Date) || !Number.isFinite(+fecha)) return null;
  return Object.fromEntries(formatter(timeZone).formatToParts(fecha)
    .filter(({ type }) => type !== 'literal').map(({ type, value }) => [type, Number(value)]));
}

function claveCalendario(fecha, timeZone = PROGRAM_TIME_ZONE) {
  const partes = partesCalendario(fecha, timeZone);
  if (!partes) return null;
  return `${partes.year}-${String(partes.month).padStart(2, '0')}-${String(partes.day).padStart(2, '0')}`;
}

function inicioDeDiaCalendario(fecha, diasAtras = 0, timeZone = PROGRAM_TIME_ZONE) {
  const partes = partesCalendario(fecha, timeZone);
  if (!partes) return new Date(NaN);
  const fechaDia = new Date(Date.UTC(partes.year, partes.month - 1, partes.day - diasAtras));
  const year = fechaDia.getUTCFullYear();
  const month = fechaDia.getUTCMonth() + 1;
  const day = fechaDia.getUTCDate();
  const medianocheRepresentadaComoUTC = Date.UTC(year, month - 1, day);
  let resultado = medianocheRepresentadaComoUTC;

  // Ajusta el instante hasta que sus componentes locales sean medianoche.
  for (let intento = 0; intento < 3; intento++) {
    const local = partesCalendario(new Date(resultado), timeZone);
    const representadoComoUTC = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
    const desfase = representadoComoUTC - resultado;
    resultado = medianocheRepresentadaComoUTC - desfase;
  }
  return new Date(resultado);
}

function getInicioDeDiaDeAyer(ahora = new Date()) {
  return inicioDeDiaCalendario(ahora, 1);
}

function getInicioDeDiaDeHoy(ahora = new Date()) {
  return inicioDeDiaCalendario(ahora);
}

function getInicioDeDiaDeAnteayer(ahora = new Date()) {
  return inicioDeDiaCalendario(ahora, 2);
}

/**
 * Compara si dos fechas corresponden al mismo día calendario en UTC.
 * @param {Date} fechaA
 * @param {Date} fechaB
 * @returns {boolean}
 */
function esMismoDiaCalendarioUTC(fechaA, fechaB) {
  if (!fechaA || !fechaB) return false;
  return (
    fechaA.getUTCFullYear() === fechaB.getUTCFullYear() &&
    fechaA.getUTCMonth() === fechaB.getUTCMonth() &&
    fechaA.getUTCDate() === fechaB.getUTCDate()
  );
}

function esMismoDiaCalendario(fechaA, fechaB, timeZone = PROGRAM_TIME_ZONE) {
  const diaA = claveCalendario(fechaA, timeZone);
  return Boolean(diaA && diaA === claveCalendario(fechaB, timeZone));
}

function getFechaHaceDias(dias) {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000);
}

module.exports = {
  PROGRAM_TIME_ZONE,
  getInicioDeDiaDeAyer,
  getInicioDeDiaDeHoy,
  getInicioDeDiaDeAnteayer,
  inicioDeDiaCalendario,
  claveCalendario,
  esMismoDiaCalendario,
  esMismoDiaCalendarioUTC,
  getFechaHaceDias
};
