import Link from "next/link";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { InsigniaEstado } from "@/components/insignia-estado";
import { formatearFecha, formatearMonto } from "@/lib/formato";
import { listarGastosDeEmpleado } from "@/lib/repositorio-gastos";
import { armarBloquesResumen } from "@/lib/resumen-gastos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { obtenerUsuarioActual } from "@/lib/supabase/usuario-actual";
import { ETIQUETAS_CATEGORIA, type Gasto } from "@/lib/tipos";
import { enviarGasto } from "./acciones";

// Lectura sin filtro de los gastos del usuario, una sola vez por solicitud (la comparten resumen y tabla).
// Usuario de la sesión, una sola vez por solicitud.
const usuarioDeLaSolicitud = cache(obtenerUsuarioActual);

const leerGastosPropios = cache(async (usuarioId: string) => {
  const supabase = await crearClienteServidor();
  return listarGastosDeEmpleado(supabase, usuarioId);
});

export default function PaginaGastos({ searchParams }: PageProps<"/gastos">) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Mis gastos</h1>
        <Link
          href="/gastos/nuevo"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Nuevo gasto
        </Link>
      </div>

      <Suspense fallback={<p className="text-slate-500">Cargando resumen…</p>}>
        <ResumenGastosPropios />
      </Suspense>

      <Suspense fallback={<p className="text-slate-500">Cargando gastos…</p>}>
        <TablaGastos searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

// Cuenta todos los gastos propios del usuario, sin el filtro de búsqueda de la tabla.
async function ResumenGastosPropios() {
  await connection();
  const usuario = await usuarioDeLaSolicitud();
  if (!usuario) return null;

  let bloques;
  try {
    const gastos = await leerGastosPropios(usuario.id);
    bloques = armarBloquesResumen(gastos);
  } catch (error) {
    console.error("Resumen de gastos:", error);
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        No pudimos cargar el resumen de tus gastos. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  return (
    <div aria-label="Resumen de mis gastos por estado" className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {bloques.map((bloque) => (
        <div key={bloque.estado} className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-medium text-slate-600">{bloque.titulo}</h2>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">{bloque.monto}</p>
          <p className="text-sm text-slate-500">
            {bloque.cantidad} {bloque.cantidad === 1 ? "gasto" : "gastos"}
          </p>
        </div>
      ))}
    </div>
  );
}

async function TablaGastos({ searchParams }: Pick<PageProps<"/gastos">, "searchParams">) {
  // Los gastos cambian en cada solicitud: se leen al momento de la petición, no al compilar.
  await connection();
  const usuario = await usuarioDeLaSolicitud();
  if (!usuario) return null;

  const { q } = await searchParams;
  const termino = typeof q === "string" ? q.trim() : "";

  // Sin búsqueda se reutiliza la lectura que ya hizo el resumen en esta solicitud.
  const gastos = termino
    ? await listarGastosDeEmpleado(await crearClienteServidor(), usuario.id, termino)
    : await leerGastosPropios(usuario.id);
  const totalCentavos = gastos.reduce((suma, gasto) => suma + gasto.montoCentavos, 0);

  return (
    <>
      <form className="flex gap-2" role="search">
        <input
          type="search"
          name="q"
          defaultValue={termino}
          placeholder="Buscar por descripción"
          aria-label="Buscar por descripción"
          className="w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 focus:ring-slate-400"
        />
        <button
          type="submit"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          Buscar
        </button>
      </form>

      {gastos.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600">
          {termino ? "Ningún gasto coincide con la búsqueda." : "Todavía no registraste gastos."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Categoría</th>
                <th className="px-4 py-3 font-medium">Descripción</th>
                <th className="px-4 py-3 text-right font-medium">Monto</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {gastos.map((gasto) => (
                <FilaGasto key={gasto.id} gasto={gasto} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-right text-sm text-slate-600">
        Total:{" "}
        <span className="font-semibold text-slate-900">{formatearMonto(totalCentavos)}</span>
      </p>
    </>
  );
}

function FilaGasto({ gasto }: { gasto: Gasto }) {
  return (
    <tr className="border-b border-slate-100 align-top last:border-0">
      <td className="whitespace-nowrap px-4 py-3">{formatearFecha(gasto.fecha)}</td>
      <td className="px-4 py-3">{ETIQUETAS_CATEGORIA[gasto.categoria]}</td>
      <td className="px-4 py-3 text-slate-600">
        {gasto.descripcion}
        {gasto.comentarios.map((comentario, indice) => (
          // El comentario del aprobador se muestra como texto y conserva sus saltos de línea.
          <p key={indice} className="mt-2 whitespace-pre-line rounded-md bg-red-50 px-3 py-2 text-xs text-red-800">
            {comentario}
          </p>
        ))}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
        {formatearMonto(gasto.montoCentavos)}
      </td>
      <td className="px-4 py-3">
        <InsigniaEstado estado={gasto.estado} />
      </td>
      <td className="px-4 py-3 text-right">
        {gasto.estado === "borrador" && (
          <form action={enviarGasto}>
            <input type="hidden" name="id" value={gasto.id} />
            <button
              type="submit"
              className="whitespace-nowrap rounded-md border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
            >
              Enviar
            </button>
          </form>
        )}
      </td>
    </tr>
  );
}
