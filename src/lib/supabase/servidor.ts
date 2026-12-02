import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { obtenerConfiguracionSupabase } from "./configuracion";

/**
 * Cliente de Supabase para Server Components y Server Actions.
 * Se crea uno nuevo en cada solicitud: nunca lo guardes en una variable global.
 */
export async function crearClienteServidor() {
  const { url, clavePublica } = obtenerConfiguracionSupabase();
  const almacenCookies = await cookies();

  return createServerClient(url, clavePublica, {
    cookies: {
      getAll() {
        return almacenCookies.getAll();
      },
      setAll(cookiesPorGuardar) {
        try {
          cookiesPorGuardar.forEach(({ name, value, options }) =>
            almacenCookies.set(name, value, options),
          );
        } catch {
          // Un Server Component no puede escribir cookies. No pasa nada:
          // el proxy (src/proxy.ts) ya refresca la sesión en cada solicitud.
        }
      },
    },
  });
}
