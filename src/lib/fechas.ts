/** Días máximos de antigüedad que puede tener un gasto al registrarse. */
export const DIAS_MAXIMOS_ANTIGUEDAD = 60;

/** Convierte una fecha a formato ISO `AAAA-MM-DD` usando la zona horaria local. */
export function aFechaIso(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

/** Rango de fechas aceptado para un gasto: desde hace 60 días hasta hoy, ambos inclusive. */
export function rangoFechasPermitido(ahora: Date = new Date()): {
  minima: string;
  maxima: string;
} {
  const minima = new Date(ahora);
  minima.setDate(minima.getDate() - DIAS_MAXIMOS_ANTIGUEDAD);
  return { minima: aFechaIso(minima), maxima: aFechaIso(ahora) };
}

/** Indica si el texto es una fecha `AAAA-MM-DD` que existe en el calendario (rechaza 2026-02-30). */
export function esFechaIsoValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [anio, mes, dia] = texto.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}
