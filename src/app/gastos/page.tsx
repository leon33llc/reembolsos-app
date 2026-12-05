import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { InsigniaEstado } from "@/components/insignia-estado";
import { formatearFecha, formatearMonto } from "@/lib/formato";
import { listarGastos } from "@/lib/repositorio-gastos";
import { ETIQUETAS_CATEGORIA } from "@/lib/tipos";

export default function PaginaGastos() {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mis gastos</h1>
        <Link
          href="/gastos/nuevo"
          className="hidden rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 sm:inline-block"
        >
          Nuevo gasto
        </Link>
      </div>

      <Suspense fallback={<p className="text-slate-500">Cargando gastos…</p>}>
        <TablaGastos />
      </Suspense>
    </section>
  );
}

async function TablaGastos() {
  // Los gastos cambian en cada solicitud: se leen al momento de la petición, no al compilar.
  await connection();
  const gastos = listarGastos();
  const totalCentavos = gastos.reduce((suma, gasto) => suma + gasto.montoCentavos, 0);

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Empleado</th>
              <th className="px-4 py-3 font-medium">Categoría</th>
              <th className="px-4 py-3 font-medium">Descripción</th>
              <th className="px-4 py-3 text-right font-medium">Monto</th>
              <th className="px-4 py-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {gastos.map((gasto) => (
              <tr key={gasto.id} className="border-b border-slate-100 last:border-0">
                <td className="whitespace-nowrap px-4 py-3">{formatearFecha(gasto.fecha)}</td>
                <td className="px-4 py-3">{gasto.empleado}</td>
                <td className="px-4 py-3">{ETIQUETAS_CATEGORIA[gasto.categoria]}</td>
                <td className="px-4 py-3 text-slate-600">{gasto.descripcion}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                  {formatearMonto(gasto.montoCentavos)}
                </td>
                <td className="px-4 py-3">
                  <InsigniaEstado estado={gasto.estado} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-right text-sm text-slate-600">
        Total:{" "}
        <span className="font-semibold text-slate-900">{formatearMonto(totalCentavos)}</span>
      </p>
    </>
  );
}
