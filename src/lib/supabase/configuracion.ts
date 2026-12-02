/**
 * Lee la URL y la clave pública (publishable) del proyecto de Supabase.
 * Las dos son públicas por diseño: viajan al navegador. La clave `service_role` nunca se usa aquí.
 */
export function obtenerConfiguracionSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !clavePublica) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copia .env.example como .env.local y completa los valores.",
    );
  }

  return { url, clavePublica };
}
