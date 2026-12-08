import { listarGastosEnviados } from "@/lib/repositorio-gastos";
import { crearClienteAdmin } from "@/lib/supabase/admin";

/** Descarga en CSV los gastos enviados, para que Contabilidad los cargue en su planilla. */
export async function GET() {
  const supabase = await crearClienteAdmin();
  const gastos = await listarGastosEnviados(supabase);

  const filas = gastos.map((gasto) =>
    [gasto.fecha, gasto.empleado, gasto.categoria, `"${gasto.descripcion}"`, gasto.montoCentavos / 100].join(","),
  );
  const csv = ["fecha,empleado,categoria,descripcion,monto", ...filas].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="gastos-enviados.csv"',
    },
  });
}
