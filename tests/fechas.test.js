const {
  esMismoDiaCalendarioUTC,
  esMismoDiaCalendario,
  getInicioDeDiaDeAyer,
  getInicioDeDiaDeHoy,
  getInicioDeDiaDeAnteayer
} = require('../src/utils/fechas');

describe('esMismoDiaCalendarioUTC', () => {
  test('mismo día exacto (misma hora) devuelve true', () => {
    const a = new Date('2025-06-15T10:30:00.000Z');
    const b = new Date('2025-06-15T10:30:00.000Z');
    expect(esMismoDiaCalendarioUTC(a, b)).toBe(true);
  });

  test('mismo día distinta hora devuelve true', () => {
    const a = new Date('2025-06-15T00:00:00.000Z');
    const b = new Date('2025-06-15T23:59:59.999Z');
    expect(esMismoDiaCalendarioUTC(a, b)).toBe(true);
  });

  test('un día de diferencia devuelve false', () => {
    const a = new Date('2025-06-15T12:00:00.000Z');
    const b = new Date('2025-06-16T12:00:00.000Z');
    expect(esMismoDiaCalendarioUTC(a, b)).toBe(false);
  });

  test('un mes de diferencia devuelve false', () => {
    const a = new Date('2025-06-15T12:00:00.000Z');
    const b = new Date('2025-07-15T12:00:00.000Z');
    expect(esMismoDiaCalendarioUTC(a, b)).toBe(false);
  });

  test('un año de diferencia devuelve false', () => {
    const a = new Date('2025-06-15T12:00:00.000Z');
    const b = new Date('2026-06-15T12:00:00.000Z');
    expect(esMismoDiaCalendarioUTC(a, b)).toBe(false);
  });

  test('medianoche exacta UTC del mismo día devuelve true', () => {
    const a = new Date('2025-06-15T00:00:00.000Z');
    const b = new Date('2025-06-15T00:00:00.000Z');
    expect(esMismoDiaCalendarioUTC(a, b)).toBe(true);
  });

  test('null en fechaA devuelve false', () => {
    const b = new Date('2025-06-15T12:00:00.000Z');
    expect(esMismoDiaCalendarioUTC(null, b)).toBe(false);
  });

  test('undefined en fechaB devuelve false', () => {
    const a = new Date('2025-06-15T12:00:00.000Z');
    expect(esMismoDiaCalendarioUTC(a, undefined)).toBe(false);
  });

  test('cambio de mes con distinto día (31 Ene -> 1 Feb) devuelve false', () => {
    const a = new Date('2025-01-31T23:00:00.000Z');
    const b = new Date('2025-02-01T01:00:00.000Z');
    expect(esMismoDiaCalendarioUTC(a, b)).toBe(false);
  });
});

describe('calendario del programa en Paraguay', () => {
  const fecha = iso => new Date(iso);

  test('no cambia el día local cuando cambia la fecha UTC a las 21:00 PY', () => {
    expect(esMismoDiaCalendario(fecha('2026-11-13T23:59:59.999Z'), fecha('2026-11-14T00:00:00.001Z'))).toBe(true);
  });

  test('cambia el día local exactamente a las 00:00 PY (03:00 UTC)', () => {
    expect(esMismoDiaCalendario(fecha('2026-11-14T02:59:59.999Z'), fecha('2026-11-14T03:00:00.000Z'))).toBe(false);
  });

  test('calcula medianoche local hoy, ayer y anteayer como instantes UTC', () => {
    const ahora = fecha('2026-11-14T18:30:00.000Z');
    expect(getInicioDeDiaDeHoy(ahora)).toEqual(fecha('2026-11-14T03:00:00.000Z'));
    expect(getInicioDeDiaDeAyer(ahora)).toEqual(fecha('2026-11-13T03:00:00.000Z'));
    expect(getInicioDeDiaDeAnteayer(ahora)).toEqual(fecha('2026-11-12T03:00:00.000Z'));
  });

  test('cruza correctamente fin de mes, año y día bisiesto', () => {
    expect(getInicioDeDiaDeAyer(fecha('2026-03-01T15:00:00Z'))).toEqual(fecha('2026-02-28T03:00:00Z'));
    expect(getInicioDeDiaDeAyer(fecha('2028-03-01T15:00:00Z'))).toEqual(fecha('2028-02-29T03:00:00Z'));
    expect(getInicioDeDiaDeAyer(fecha('2027-01-01T15:00:00Z'))).toEqual(fecha('2026-12-31T03:00:00Z'));
  });

  test('permite evaluar otra zona sin cambiar la configuración global', () => {
    const antesDeMedianochePY = fecha('2026-11-14T02:00:00Z');
    const despuesDeMedianochePY = fecha('2026-11-14T04:00:00Z');
    expect(esMismoDiaCalendario(antesDeMedianochePY, despuesDeMedianochePY, 'America/Asuncion')).toBe(false);
    expect(esMismoDiaCalendario(antesDeMedianochePY, despuesDeMedianochePY, 'UTC')).toBe(true);
  });
});
