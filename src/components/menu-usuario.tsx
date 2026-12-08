import Link from "next/link";
import { connection } from "next/server";
import { cerrarSesion } from "@/app/acciones";
import { obtenerRol, obtenerUsuarioActual } from "@/lib/supabase/usuario-actual";

/** Parte del encabezado que depende de la sesión. Lee cookies: va dentro de <Suspense> en el layout. */
export async function MenuUsuario() {
  // La sesión se valida contra la hora actual (vencimiento del token): se lee en cada solicitud, no al prerenderizar.
  await connection();
  const usuario = await obtenerUsuarioActual();

  if (!usuario) {
    return (
      <Link href="/iniciar-sesion" className="text-sm text-slate-600 hover:text-slate-900">
        Iniciar sesión
      </Link>
    );
  }

  const esAprobador = (await obtenerRol(usuario.id)) === "aprobador";

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      {/* En pantallas chicas se oculta este enlace para que el encabezado quepa en una línea. */}
      <Link href="/gastos" className="hidden whitespace-nowrap text-sm text-slate-600 hover:text-slate-900 sm:inline">
        Mis gastos
      </Link>
      {/* Solo el aprobador ve el enlace a la bandeja de aprobaciones. */}
      {esAprobador && (
        <Link href="/aprobaciones" className="whitespace-nowrap text-sm text-slate-600 hover:text-slate-900">
          Aprobaciones
        </Link>
      )}
      <span className="max-w-32 truncate text-sm font-medium text-slate-900 sm:max-w-48">{usuario.nombre}</span>
      <form action={cerrarSesion}>
        <button
          type="submit"
          className="whitespace-nowrap rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-slate-900"
        >
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}
