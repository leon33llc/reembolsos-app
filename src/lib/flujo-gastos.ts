import type { EstadoGasto } from "@/lib/tipos";

export type AccionGasto = "enviar" | "aprobar" | "rechazar";

export interface Actor {
  id: string;
  rol: "empleado" | "aprobador";
}

export interface GastoEnFlujo {
  empleadoId: string;
  estado: EstadoGasto;
}

export type ResultadoAccion =
  | { ok: true; estado: EstadoGasto }
  | { ok: false; error: "sin-permiso" | "estado-invalido" };

// El orden de las claves define el orden de `accionesDisponibles`.
const TRANSICIONES: Record<
  AccionGasto,
  { desde: EstadoGasto; hacia: EstadoGasto }
> = {
  enviar: { desde: "borrador", hacia: "enviado" },
  aprobar: { desde: "enviado", hacia: "aprobado" },
  rechazar: { desde: "enviado", hacia: "rechazado" },
};

const ACCIONES = Object.keys(TRANSICIONES) as AccionGasto[];

function tienePermiso(
  gasto: GastoEnFlujo,
  accion: AccionGasto,
  actor: Actor,
): boolean {
  const esPropietario = actor.id === gasto.empleadoId;
  // Solo el propietario envía; solo un aprobador distinto del propietario
  // aprueba o rechaza.
  if (accion === "enviar") return esPropietario;
  return actor.rol === "aprobador" && !esPropietario;
}

export function aplicarAccion(
  gasto: GastoEnFlujo,
  accion: AccionGasto,
  actor: Actor,
): ResultadoAccion {
  // El permiso se valida antes que el estado: quien no tiene permiso
  // recibe "sin-permiso" aunque el estado tampoco sea válido.
  if (!tienePermiso(gasto, accion, actor)) {
    return { ok: false, error: "sin-permiso" };
  }
  const transicion = TRANSICIONES[accion];
  if (gasto.estado !== transicion.desde) {
    return { ok: false, error: "estado-invalido" };
  }
  return { ok: true, estado: transicion.hacia };
}

export function accionesDisponibles(
  gasto: GastoEnFlujo,
  actor: Actor,
): AccionGasto[] {
  return ACCIONES.filter((accion) => aplicarAccion(gasto, accion, actor).ok);
}
