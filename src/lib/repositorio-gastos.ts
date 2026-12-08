import type { SupabaseClient } from "@supabase/supabase-js";
import type { Categoria, EstadoGasto, Gasto } from "./tipos";

// Todo acceso a los gastos pasa por aquí. Cada función recibe el cliente de Supabase de la solicitud,
// así las políticas de RLS se aplican con la sesión del usuario que la hace.

const COLUMNAS =
  "id, empleado_id, fecha, categoria, descripcion, monto_centavos, estado, perfiles(nombre), comentarios_gasto(texto, creado_en)";

interface FilaGasto {
  id: string;
  empleado_id: string;
  fecha: string;
  categoria: Categoria;
  descripcion: string;
  monto_centavos: number;
  estado: EstadoGasto;
  perfiles: { nombre: string } | null;
  comentarios_gasto: { texto: string; creado_en: string }[] | null;
}

function aGasto(fila: FilaGasto): Gasto {
  const comentarios = [...(fila.comentarios_gasto ?? [])]
    .sort((a, b) => a.creado_en.localeCompare(b.creado_en))
    .map((comentario) => comentario.texto);

  return {
    id: fila.id,
    empleadoId: fila.empleado_id,
    empleado: fila.perfiles?.nombre ?? "",
    fecha: fila.fecha,
    categoria: fila.categoria,
    descripcion: fila.descripcion,
    montoCentavos: fila.monto_centavos,
    estado: fila.estado,
    comentarios,
  };
}

function fallar(operacion: string, error: { message: string }): never {
  console.error(`Supabase (${operacion}):`, error.message);
  throw new Error(`No se pudo ${operacion}.`);
}

/** Gastos del empleado, del más reciente al más antiguo. Con `termino`, solo los que lo tienen en la descripción. */
export async function listarGastosDeEmpleado(
  supabase: SupabaseClient,
  empleadoId: string,
  termino?: string,
): Promise<Gasto[]> {
  let consulta = supabase
    .from("gastos")
    .select(COLUMNAS)
    .eq("empleado_id", empleadoId)
    .order("fecha", { ascending: false });

  if (termino) {
    const { data: encontrados, error } = await supabase.rpc("buscar_gastos", { termino });
    if (error) fallar("buscar los gastos", error);
    const ids = (encontrados as { id: string }[]).map((gasto) => gasto.id);
    consulta = consulta.in("id", ids);
  }

  const { data, error } = await consulta;
  if (error) fallar("leer los gastos", error);
  return (data as unknown as FilaGasto[]).map(aGasto);
}

/** Gastos enviados que esperan aprobación, del más antiguo al más reciente. */
export async function listarGastosEnviados(supabase: SupabaseClient): Promise<Gasto[]> {
  const { data, error } = await supabase
    .from("gastos")
    .select(COLUMNAS)
    .eq("estado", "enviado")
    .order("fecha", { ascending: true });

  if (error) fallar("leer los gastos enviados", error);
  return (data as unknown as FilaGasto[]).map(aGasto);
}

export async function obtenerGasto(supabase: SupabaseClient, id: string): Promise<Gasto | null> {
  const { data, error } = await supabase.from("gastos").select(COLUMNAS).eq("id", id).maybeSingle();
  if (error) fallar("leer el gasto", error);
  return data ? aGasto(data as unknown as FilaGasto) : null;
}

export interface DatosNuevoGasto {
  empleadoId: string;
  fecha: string;
  categoria: Categoria;
  descripcion: string;
  montoCentavos: number;
}

/** Crea el gasto en borrador. */
export async function crearGasto(supabase: SupabaseClient, datos: DatosNuevoGasto): Promise<void> {
  const { error } = await supabase.from("gastos").insert({
    empleado_id: datos.empleadoId,
    fecha: datos.fecha,
    categoria: datos.categoria,
    descripcion: datos.descripcion,
    monto_centavos: datos.montoCentavos,
    estado: "borrador",
  });
  if (error) fallar("guardar el gasto", error);
}

export async function cambiarEstadoGasto(
  supabase: SupabaseClient,
  id: string,
  estado: EstadoGasto,
): Promise<void> {
  const { error } = await supabase.from("gastos").update({ estado }).eq("id", id);
  if (error) fallar("cambiar el estado del gasto", error);
}

export async function agregarComentario(
  supabase: SupabaseClient,
  gastoId: string,
  autorId: string,
  texto: string,
): Promise<void> {
  const { error } = await supabase
    .from("comentarios_gasto")
    .insert({ gasto_id: gastoId, autor_id: autorId, texto });
  if (error) fallar("guardar el comentario", error);
}
