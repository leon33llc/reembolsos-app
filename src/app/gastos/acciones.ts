"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { aplicarAccion } from "@/lib/flujo-gastos";
import { cambiarEstadoGasto, obtenerGasto } from "@/lib/repositorio-gastos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { obtenerRol, obtenerUsuarioActual } from "@/lib/supabase/usuario-actual";

const esquemaIdGasto = z.uuid();

/** El empleado envía uno de sus borradores a aprobación. */
export async function enviarGasto(formData: FormData) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) redirect("/iniciar-sesion");

  const id = esquemaIdGasto.safeParse(formData.get("id"));
  if (!id.success) return;

  const supabase = await crearClienteServidor();
  const gasto = await obtenerGasto(supabase, id.data);
  if (!gasto) return;

  const actor = { id: usuario.id, rol: await obtenerRol(usuario.id) };
  const resultado = aplicarAccion(gasto, "enviar", actor);
  if (!resultado.ok) return;

  await cambiarEstadoGasto(supabase, gasto.id, resultado.estado);
  revalidatePath("/gastos");
}
