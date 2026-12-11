"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { aplicarAccion, type AccionGasto, type Actor } from "@/lib/flujo-gastos";
import { agregarComentario, cambiarEstadoGasto, obtenerGasto } from "@/lib/repositorio-gastos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { obtenerRol, obtenerUsuarioActual } from "@/lib/supabase/usuario-actual";
import { esquemaIdGasto, esquemaRechazo } from "@/lib/validaciones/rechazo";

/** Comprueba la sesión, el rol y la transición antes de escribir. Devuelve null si la acción no procede. */
async function prepararAccion(id: string, accion: AccionGasto) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) redirect("/iniciar-sesion");

  const actor: Actor = { id: usuario.id, rol: await obtenerRol(usuario.id) };
  if (actor.rol !== "aprobador") return null;

  const supabase = await crearClienteServidor();
  const gasto = await obtenerGasto(supabase, id);
  if (!gasto) return null;

  const resultado = aplicarAccion(gasto, accion, actor);
  if (!resultado.ok) return null;

  return { supabase, usuario, gasto, estado: resultado.estado };
}

/** El aprobador aprueba un gasto enviado. */
export async function aprobarGasto(formData: FormData) {
  const id = esquemaIdGasto.safeParse(formData.get("id"));
  if (!id.success) return;

  const preparada = await prepararAccion(id.data, "aprobar");
  if (!preparada) return;

  await cambiarEstadoGasto(preparada.supabase, preparada.gasto.id, preparada.estado);
  revalidatePath("/aprobaciones");
}

/** El aprobador rechaza un gasto enviado y deja el motivo, que el empleado ve en su listado. */
export async function rechazarGasto(formData: FormData) {
  const datos = esquemaRechazo.safeParse({ id: formData.get("id"), motivo: formData.get("motivo") });
  if (!datos.success) return;

  const preparada = await prepararAccion(datos.data.id, "rechazar");
  if (!preparada) return;

  await cambiarEstadoGasto(preparada.supabase, preparada.gasto.id, preparada.estado);
  await agregarComentario(preparada.supabase, preparada.gasto.id, preparada.usuario.id, datos.data.motivo);
  revalidatePath("/aprobaciones");
}
