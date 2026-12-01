import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FormularioGasto } from "@/components/formulario-gasto";
import { rangoFechasPermitido } from "@/lib/fechas";

export default function PaginaNuevoGasto() {
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <Link href="/gastos" className="text-sm text-slate-600 hover:text-slate-900">
          ← Mis gastos
        </Link>
        <h1 className="text-2xl font-semibold">Nuevo gasto</h1>
        <p className="text-sm text-slate-600">
          El gasto se guarda como borrador. Podrás enviarlo a aprobación después.
        </p>
      </div>

      <Suspense fallback={<p className="text-slate-500">Cargando formulario…</p>}>
        <FormularioConFechas />
      </Suspense>
    </section>
  );
}

async function FormularioConFechas() {
  // El rango de fechas depende del día actual: se calcula en cada solicitud, no al compilar.
  await connection();
  const { minima, maxima } = rangoFechasPermitido();
  return <FormularioGasto fechaMinima={minima} fechaMaxima={maxima} />;
}
