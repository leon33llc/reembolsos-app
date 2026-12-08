"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agregarComentario, cambiarEstadoGasto } from "@/lib/repositorio-gastos";
import { crearClienteAdmin } from "@/lib/supabase/admin";
import { obtenerUsuarioActual } from "@/lib/supabase/usuario-actual";

function leerId(formData: FormData): string {
  const id = formData.get("id");
  return typeof id === "string" ? id : "";
}

/** El aprobador aprueba un gasto enviado. */
export async function aprobarGasto(formData: FormData) {
  if (!(await obtenerUsuarioActual())) redirect("/iniciar-sesion");

  const supabase = await crearClienteAdmin();
  await cambiarEstadoGasto(supabase, leerId(formData), "aprobado");

  revalidatePath("/aprobaciones");
}

/** El aprobador rechaza un gasto enviado y deja el motivo, que el empleado ve en su listado. */
export async function rechazarGasto(formData: FormData) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) redirect("/iniciar-sesion");

  const id = leerId(formData);
  const motivo = String(formData.get("motivo") ?? "");

  const supabase = await crearClienteAdmin();
  await cambiarEstadoGasto(supabase, id, "rechazado");
  await agregarComentario(supabase, id, usuario.id, motivo);

  revalidatePath("/aprobaciones");
}
