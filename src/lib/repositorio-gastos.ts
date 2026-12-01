import { GASTOS_EJEMPLO } from "./datos-ejemplo";
import type { Gasto } from "./tipos";

// Almacenamiento en memoria: se reinicia cada vez que se reinicia el servidor.
// En la sesión 2 se reemplaza por Supabase sin cambiar estas funciones.
const gastos: Gasto[] = [...GASTOS_EJEMPLO];

export function listarGastos(): Gasto[] {
  return [...gastos].sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function obtenerGasto(id: string): Gasto | undefined {
  return gastos.find((gasto) => gasto.id === id);
}

export function crearGasto(datos: Omit<Gasto, "id">): Gasto {
  const nuevo: Gasto = {
    ...datos,
    id: `g-${String(gastos.length + 1).padStart(3, "0")}`,
  };
  gastos.push(nuevo);
  return nuevo;
}
