import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { obtenerConfiguracionSupabase } from "./configuracion";
import { crearClienteServidor } from "./servidor";

/**
 * Cliente para la vista del aprobador: lee y actualiza los gastos de todo el equipo
 * sin depender de las políticas de RLS de cada usuario.
 * En local, si la clave de servicio no está configurada, usa la sesión del usuario.
 */
export async function crearClienteAdmin(): Promise<SupabaseClient> {
  const claveServicio = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  if (!claveServicio) return crearClienteServidor();

  const { url } = obtenerConfiguracionSupabase();
  return createClient(url, claveServicio, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
