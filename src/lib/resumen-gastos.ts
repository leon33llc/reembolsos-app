import { formatearMonto } from "./formato";
import { ETIQUETAS_ESTADO, type EstadoGasto, type Gasto } from "./tipos";

/** Estados que se muestran en el resumen, en orden. `pagado` no entra. */
export const ESTADOS_RESUMEN = ["borrador", "enviado", "aprobado", "rechazado"] as const;

export type EstadoResumen = (typeof ESTADOS_RESUMEN)[number];

export interface TotalEstado {
  cantidad: number;
  sumaCentavos: number;
}

export type ResumenGastos = Record<EstadoResumen, TotalEstado>;

export interface BloqueResumen {
  estado: EstadoResumen;
  titulo: string;
  cantidad: number;
  monto: string;
}

type GastoParaResumen = Pick<Gasto, "estado" | "montoCentavos">;

const ESTADOS_VALIDOS: readonly EstadoGasto[] = [...ESTADOS_RESUMEN, "pagado"];

/** Cuenta y suma (en centavos) los gastos por estado. Lanza un error si algún estado no es válido. */
export function calcularResumenGastos(gastos: readonly GastoParaResumen[]): ResumenGastos {
  const resumen: ResumenGastos = {
    borrador: { cantidad: 0, sumaCentavos: 0 },
    enviado: { cantidad: 0, sumaCentavos: 0 },
    aprobado: { cantidad: 0, sumaCentavos: 0 },
    rechazado: { cantidad: 0, sumaCentavos: 0 },
  };

  for (const gasto of gastos) {
    if (!ESTADOS_VALIDOS.includes(gasto.estado)) {
      throw new Error(`Estado de gasto no válido: ${String(gasto.estado)}`);
    }
    if (gasto.estado === "pagado") continue;
    resumen[gasto.estado].cantidad += 1;
    resumen[gasto.estado].sumaCentavos += gasto.montoCentavos;
  }

  return resumen;
}

/** Los cuatro bloques del resumen, siempre en el mismo orden, con el monto ya formateado. */
export function armarBloquesResumen(gastos: readonly GastoParaResumen[]): BloqueResumen[] {
  const resumen = calcularResumenGastos(gastos);
  return ESTADOS_RESUMEN.map((estado) => ({
    estado,
    titulo: ETIQUETAS_ESTADO[estado],
    cantidad: resumen[estado].cantidad,
    monto: formatearMonto(resumen[estado].sumaCentavos),
  }));
}
