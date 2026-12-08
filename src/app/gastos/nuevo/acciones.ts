"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { crearGasto } from "@/lib/repositorio-gastos";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { obtenerUsuarioActual } from "@/lib/supabase/usuario-actual";
import { esquemaNuevoGasto, type CampoNuevoGasto } from "@/lib/validaciones/gasto";

export interface EstadoFormularioGasto {
  errores: Partial<Record<CampoNuevoGasto, string[]>>;
  /** Lo que escribió el usuario, para no perderlo cuando hay errores. */
  valores: Partial<Record<CampoNuevoGasto, string>>;
  /** Cambia en cada envío con errores; el formulario lo usa como `key` para recargar los valores. */
  intento: number;
}

const CAMPOS: CampoNuevoGasto[] = ["fecha", "categoria", "descripcion", "monto"];

export async function registrarGasto(
  estadoAnterior: EstadoFormularioGasto,
  formData: FormData,
): Promise<EstadoFormularioGasto> {
  // El proxy ya protege /gastos, pero cada Server Action vuelve a comprobar la sesión antes de escribir.
  const usuario = await obtenerUsuarioActual();
  if (!usuario) {
    redirect("/iniciar-sesion");
  }

  const valores = Object.fromEntries(
    CAMPOS.map((campo) => {
      const valor = formData.get(campo);
      return [campo, typeof valor === "string" ? valor : ""];
    }),
  ) as Record<CampoNuevoGasto, string>;

  const resultado = esquemaNuevoGasto.safeParse(valores);
  if (!resultado.success) {
    return {
      errores: z.flattenError(resultado.error).fieldErrors,
      valores,
      intento: estadoAnterior.intento + 1,
    };
  }

  const { monto, ...datos } = resultado.data;
  // El dueño del gasto es siempre el usuario de la sesión, nunca un dato del formulario.
  const supabase = await crearClienteServidor();
  await crearGasto(supabase, { ...datos, empleadoId: usuario.id, montoCentavos: monto });

  revalidatePath("/gastos");
  redirect("/gastos");
}
