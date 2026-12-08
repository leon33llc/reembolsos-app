import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { obtenerConfiguracionSupabase } from "./configuracion";

/** Rutas que requieren sesión (incluye sus subrutas). */
const RUTAS_PROTEGIDAS = ["/gastos", "/aprobaciones"];
/** Rutas que no tienen sentido con la sesión iniciada. */
const RUTAS_SOLO_SIN_SESION = ["/iniciar-sesion", "/registro"];

function coincide(ruta: string, prefijos: string[]) {
  return prefijos.some((prefijo) => ruta === prefijo || ruta.startsWith(`${prefijo}/`));
}

/**
 * Refresca la sesión de Supabase en cada solicitud y redirige según haya sesión o no.
 * Es una revisión optimista: las Server Actions vuelven a comprobar la sesión antes de escribir.
 */
export async function actualizarSesion(request: NextRequest) {
  const { url, clavePublica } = obtenerConfiguracionSupabase();
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(url, clavePublica, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesPorGuardar, encabezados) {
        // Las cookies nuevas van a la solicitud (para los Server Components) y a la respuesta (para el navegador).
        cookiesPorGuardar.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        cookiesPorGuardar.forEach(({ name, value, options }) =>
          respuesta.cookies.set(name, value, options),
        );
        // Encabezados para que ningún CDN guarde en caché una respuesta con la sesión de otra persona.
        Object.entries(encabezados).forEach(([clave, valor]) => respuesta.headers.set(clave, valor));
      },
    },
  });

  // No pongas código entre createServerClient y getClaims(): getClaims() es lo que refresca el token.
  const { data } = await supabase.auth.getClaims();
  const haySesion = Boolean(data?.claims);
  const ruta = request.nextUrl.pathname;

  if (!haySesion && coincide(ruta, RUTAS_PROTEGIDAS)) {
    // Recuerda la página pedida para volver a ella después de iniciar sesión.
    const destino = `/iniciar-sesion?siguiente=${encodeURIComponent(ruta + request.nextUrl.search)}`;
    return redirigirConservandoCookies(request, destino, respuesta);
  }
  if (haySesion && coincide(ruta, RUTAS_SOLO_SIN_SESION)) {
    return redirigirConservandoCookies(request, "/gastos", respuesta);
  }

  // Devuelve siempre la misma respuesta que armó setAll; si no, se pierden las cookies refrescadas.
  return respuesta;
}

function redirigirConservandoCookies(request: NextRequest, destino: string, respuesta: NextResponse) {
  const redireccion = NextResponse.redirect(new URL(destino, request.url));
  respuesta.cookies.getAll().forEach((cookie) => redireccion.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((clave) => {
    const valor = respuesta.headers.get(clave);
    if (valor) redireccion.headers.set(clave, valor);
  });
  return redireccion;
}
