"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { traducirErrorAuth } from "@/lib/supabase/errores-auth";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { esquemaRegistro, type CampoRegistro } from "@/lib/validaciones/autenticacion";

export interface EstadoFormularioRegistro {
  errores: Partial<Record<CampoRegistro, string[]>>;
  /** Error que no corresponde a un solo campo (por ejemplo, un límite de intentos). */
  errorGeneral?: string;
  /** Aviso cuando la cuenta se creó pero falta confirmar el correo. */
  aviso?: string;
  /** Lo que escribió el usuario, sin la contraseña. */
  valores: Partial<Record<"nombre" | "correo", string>>;
  /** Cambia en cada envío; el formulario lo usa como `key` para recargar los valores. */
  intento: number;
}

export async function registrarUsuario(
  estadoAnterior: EstadoFormularioRegistro,
  formData: FormData,
): Promise<EstadoFormularioRegistro> {
  const leer = (campo: CampoRegistro) => {
    const valor = formData.get(campo);
    return typeof valor === "string" ? valor : "";
  };
  const entrada = { nombre: leer("nombre"), correo: leer("correo"), contrasena: leer("contrasena") };
  const valores = { nombre: entrada.nombre, correo: entrada.correo };
  const intento = estadoAnterior.intento + 1;

  const resultado = esquemaRegistro.safeParse(entrada);
  if (!resultado.success) {
    return { errores: z.flattenError(resultado.error).fieldErrors, valores, intento };
  }

  const { nombre, correo, contrasena } = resultado.data;
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email: correo,
    password: contrasena,
    options: { data: { nombre } },
  });

  if (error) {
    console.error("Supabase Auth (registro):", error.status, error.code, error.message);
    const { campo, mensaje } = traducirErrorAuth(error);
    return campo === "general"
      ? { errores: {}, errorGeneral: mensaje, valores, intento }
      : { errores: { [campo]: [mensaje] }, valores, intento };
  }

  if (!data.session) {
    // Con la confirmación por correo activa, Supabase no inicia sesión al registrarse.
    // Si el correo ya existía, devuelve un usuario sin identidades en lugar de un error.
    if (data.user?.identities?.length === 0) {
      return {
        errores: { correo: ["Ya existe una cuenta con este correo. Inicia sesión."] },
        valores,
        intento,
      };
    }
    return {
      errores: {},
      aviso: `Creamos tu cuenta. Te enviamos un correo a ${correo}: abre el enlace para confirmarla y después inicia sesión.`,
      valores,
      intento,
    };
  }

  redirect("/gastos");
}
