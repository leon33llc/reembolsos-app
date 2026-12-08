"use client";

import Link from "next/link";
import { useActionState } from "react";
import { iniciarSesion, type EstadoFormularioInicioSesion } from "@/app/iniciar-sesion/acciones";
import type { CampoInicioSesion } from "@/lib/validaciones/autenticacion";

const ESTADO_INICIAL: EstadoFormularioInicioSesion = { errores: {}, valores: {}, intento: 0 };

const CLASES_CAMPO =
  "w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 focus:ring-slate-400";

/** `siguiente`: a dónde volver después de iniciar sesión (la página que pidió el usuario). */
export function FormularioInicioSesion({ siguiente }: { siguiente?: string }) {
  const [estado, accion, enviando] = useActionState(iniciarSesion, ESTADO_INICIAL);
  const { errores, valores } = estado;

  const claseCampo = (campo: CampoInicioSesion) =>
    `${CLASES_CAMPO} ${errores[campo] ? "border-red-500" : "border-slate-300"}`;

  const atributosError = (campo: CampoInicioSesion) =>
    errores[campo] ? { "aria-invalid": true, "aria-describedby": `error-${campo}` } : {};

  return (
    // noValidate: los errores se muestran junto a cada campo (desde el servidor), no en las burbujas del navegador.
    <form key={estado.intento} action={accion} noValidate className="space-y-5 rounded-lg border border-slate-200 bg-white p-6">
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      <div className="space-y-1">
        <label htmlFor="correo" className="block text-sm font-medium">
          Correo
        </label>
        <input
          id="correo"
          name="correo"
          type="email"
          required
          autoComplete="email"
          defaultValue={valores.correo}
          className={claseCampo("correo")}
          {...atributosError("correo")}
        />
        <ErrorCampo campo="correo" mensajes={errores.correo} />
      </div>

      <div className="space-y-1">
        <label htmlFor="contrasena" className="block text-sm font-medium">
          Contraseña
        </label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          required
          autoComplete="current-password"
          className={claseCampo("contrasena")}
          {...atributosError("contrasena")}
        />
        <ErrorCampo campo="contrasena" mensajes={errores.contrasena} />
      </div>

      {estado.errorGeneral && <p className="text-sm text-red-600">{estado.errorGeneral}</p>}

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <Link href="/registro" className="text-sm text-slate-600 hover:text-slate-900">
          Crear una cuenta
        </Link>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Entrando…" : "Iniciar sesión"}
        </button>
      </div>
    </form>
  );
}

function ErrorCampo({ campo, mensajes }: { campo: CampoInicioSesion; mensajes?: string[] }) {
  if (!mensajes?.length) return null;
  return (
    <p id={`error-${campo}`} className="text-sm text-red-600">
      {mensajes[0]}
    </p>
  );
}
