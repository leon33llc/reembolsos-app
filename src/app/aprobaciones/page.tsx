import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { formatearFecha, formatearMonto } from "@/lib/formato";
import { listarGastosEnviados } from "@/lib/repositorio-gastos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { obtenerRol, obtenerUsuarioActual } from "@/lib/supabase/usuario-actual";
import { ETIQUETAS_CATEGORIA, type Gasto } from "@/lib/tipos";
import { MOTIVO_RECHAZO_MAXIMO, MOTIVO_RECHAZO_MINIMO } from "@/lib/validaciones/rechazo";
import { aprobarGasto, rechazarGasto } from "./acciones";

export default function PaginaAprobaciones() {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Aprobaciones</h1>
        <p className="text-sm text-slate-600">
          Gastos enviados por el equipo que esperan tu revisión, del más antiguo al más reciente.
        </p>
      </div>

      <Suspense fallback={<p className="text-slate-500">Cargando gastos enviados…</p>}>
        <ListaPendientes />
      </Suspense>
    </section>
  );
}

async function ListaPendientes() {
  await connection();
  // Ocultar el enlace del menú no protege la página: el rol se comprueba aquí, en el servidor.
  const usuario = await obtenerUsuarioActual();
  if (!usuario || (await obtenerRol(usuario.id)) !== "aprobador") notFound();

  const supabase = await crearClienteServidor();
  const gastos = await listarGastosEnviados(supabase);

  if (gastos.length === 0) {
    return (
      <p className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">
        No hay gastos pendientes de aprobación.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {gastos.map((gasto) => (
        <TarjetaPendiente key={gasto.id} gasto={gasto} />
      ))}
    </ul>
  );
}

function TarjetaPendiente({ gasto }: { gasto: Gasto }) {
  return (
    <li className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium">{gasto.empleado}</p>
          <p className="text-sm text-slate-600">
            {formatearFecha(gasto.fecha)} · {ETIQUETAS_CATEGORIA[gasto.categoria]}
          </p>
        </div>
        <p className="text-lg font-semibold tabular-nums">{formatearMonto(gasto.montoCentavos)}</p>
      </div>
      <p className="text-sm text-slate-700">{gasto.descripcion}</p>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-start">
        <form action={aprobarGasto}>
          <input type="hidden" name="id" value={gasto.id} />
          <button
            type="submit"
            className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-600"
          >
            Aprobar
          </button>
        </form>

        <form action={rechazarGasto} className="flex flex-1 flex-col gap-2 sm:flex-row">
          <input type="hidden" name="id" value={gasto.id} />
          <label htmlFor={`motivo-${gasto.id}`} className="sr-only">
            Motivo del rechazo
          </label>
          <textarea
            id={`motivo-${gasto.id}`}
            name="motivo"
            rows={2}
            required
            minLength={MOTIVO_RECHAZO_MINIMO}
            maxLength={MOTIVO_RECHAZO_MAXIMO}
            placeholder={`Motivo del rechazo (entre ${MOTIVO_RECHAZO_MINIMO} y ${MOTIVO_RECHAZO_MAXIMO} caracteres)`}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 focus:ring-slate-400"
          />
          <button
            type="submit"
            className="whitespace-nowrap rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Rechazar
          </button>
        </form>
      </div>
    </li>
  );
}
