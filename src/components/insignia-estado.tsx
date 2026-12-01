import { ETIQUETAS_ESTADO, type EstadoGasto } from "@/lib/tipos";

const COLORES: Record<EstadoGasto, string> = {
  borrador: "bg-slate-100 text-slate-700",
  enviado: "bg-blue-100 text-blue-800",
  aprobado: "bg-green-100 text-green-800",
  rechazado: "bg-red-100 text-red-800",
  pagado: "bg-emerald-600 text-white",
};

export function InsigniaEstado({ estado }: { estado: EstadoGasto }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COLORES[estado]}`}>
      {ETIQUETAS_ESTADO[estado]}
    </span>
  );
}
