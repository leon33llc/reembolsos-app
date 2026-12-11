"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { traducirErrorAuth } from "@/lib/supabase/errores-auth";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { esquemaInicioSesion, type CampoInicioSesion } from "@/lib/validaciones/autenticacion";

export interface EstadoFormularioInicioSesion {
  errores: Partial<Record<CampoInicioSesion, string[]>>;
  /** Error que no corresponde a un solo campo (por ejemplo, credenciales incorrectas). */
  errorGeneral?: string;
  /** Lo que escribió el usuario, sin la contraseña. */
  valores: Partial<Record<"correo", string>>;
  /** Cambia en cada envío; el formulario lo usa como `key` para recargar los valores. */
  intento: number;
}

export async function iniciarSesion(
  estadoAnterior: EstadoFormularioInicioSesion,
  formData: FormData,
): Promise<EstadoFormularioInicioSesion> {
  const leer = (campo: CampoInicioSesion) => {
    const valor = formData.get(campo);
    return typeof valor === "string" ? valor : "";
  };
  const entrada = { correo: leer("correo"), contrasena: leer("contrasena") };
  const valores = { correo: entrada.correo };
  const intento = estadoAnterior.intento + 1;

  const resultado = esquemaInicioSesion.safeParse(entrada);
  if (!resultado.success) {
    return { errores: z.flattenError(resultado.error).fieldErrors, valores, intento };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: resultado.data.correo,
    password: resultado.data.contrasena,
  });

  if (error) {
    console.error("Supabase Auth (inicio de sesión):", error.status, error.code, error.message);
    const { campo, mensaje } = traducirErrorAuth(error);
    return campo === "general"
      ? { errores: {}, errorGeneral: mensaje, valores, intento }
      : { errores: { [campo]: [mensaje] }, valores, intento };
  }

  // Vuelve a la página que pidió el usuario antes de iniciar sesión, solo si es una ruta de esta aplicación.
  const siguiente = formData.get("siguiente");
  redirect(typeof siguiente === "string" && esRutaInterna(siguiente) ? siguiente : "/gastos");
}

/** Solo rutas propias: empiezan con "/" pero no con "//" ni "/\", que el navegador lee como otro sitio. */
function esRutaInterna(ruta: string): boolean {
  return ruta.startsWith("/") && !ruta.startsWith("//") && !ruta.startsWith("/\\");
}
