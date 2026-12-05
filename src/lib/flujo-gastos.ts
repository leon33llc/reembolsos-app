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

const TRANSICIONES: Record<
  AccionGasto,
  { desde: EstadoGasto; hacia: EstadoGasto }
> = {
  enviar: { desde: "borrador", hacia: "enviado" },
  aprobar: { desde: "enviado", hacia: "aprobado" },
  rechazar: { desde: "enviado", hacia: "rechazado" },
};

function tienePermiso(
  gasto: GastoEnFlujo,
  accion: AccionGasto,
  actor: Actor,
): boolean {
  const esDueno = actor.id === gasto.empleadoId;
  if (accion === "enviar") return esDueno;
  return actor.rol === "aprobador" && !esDueno;
}

export function aplicarAccion(
  gasto: GastoEnFlujo,
  accion: AccionGasto,
  actor: Actor,
): ResultadoAccion {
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
  const acciones: AccionGasto[] = ["enviar", "aprobar", "rechazar"];
  return acciones.filter((accion) => aplicarAccion(gasto, accion, actor).ok);
}
