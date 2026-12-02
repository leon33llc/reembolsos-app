import "server-only";
import { crearClienteServidor } from "./servidor";

export interface UsuarioActual {
  id: string;
  correo: string;
  /** Nombre que el usuario escribió al registrarse (user_metadata.nombre). Solo para mostrar. */
  nombre: string;
}

/**
 * Devuelve el usuario de la sesión o `null` si no hay sesión.
 * Usa `getClaims()`, que verifica la firma del token. Nunca uses `getSession()` en el servidor:
 * lee la cookie sin verificarla.
 */
export async function obtenerUsuarioActual(): Promise<UsuarioActual | null> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;

  const { sub, email, user_metadata } = data.claims;
  const correo = email ?? "";
  const nombre = typeof user_metadata?.nombre === "string" ? user_metadata.nombre : "";

  return { id: sub, correo, nombre: nombre || correo };
}
