const formatoMoneda = new Intl.NumberFormat("es-US", {
  style: "currency",
  currency: "USD",
});

const formatoFecha = new Intl.DateTimeFormat("es-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatearMonto(centavos: number): string {
  return formatoMoneda.format(centavos / 100);
}

export function formatearFecha(fechaIso: string): string {
  return formatoFecha.format(new Date(`${fechaIso}T00:00:00Z`));
}
