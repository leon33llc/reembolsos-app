"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registrarUsuario, type EstadoFormularioRegistro } from "@/app/registro/acciones";
import { CONTRASENA_MAXIMA, CONTRASENA_MINIMA, type CampoRegistro } from "@/lib/validaciones/autenticacion";

const ESTADO_INICIAL: EstadoFormularioRegistro = { errores: {}, valores: {}, intento: 0 };

const CLASES_CAMPO =
  "w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 focus:ring-slate-400";

export function FormularioRegistro() {
  const [estado, accion, enviando] = useActionState(registrarUsuario, ESTADO_INICIAL);
  const { errores, valores } = estado;

  const claseCampo = (campo: CampoRegistro) =>
    `${CLASES_CAMPO} ${errores[campo] ? "border-red-500" : "border-slate-300"}`;

  const atributosError = (campo: CampoRegistro) =>
    errores[campo] ? { "aria-invalid": true, "aria-describedby": `error-${campo}` } : {};

  if (estado.aviso) {
    return (
      <div role="status" className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-700">{estado.aviso}</p>
        <Link
          href="/iniciar-sesion"
          className="inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    // noValidate: los errores se muestran junto a cada campo (desde el servidor), no en las burbujas del navegador.
    <form key={estado.intento} action={accion} noValidate className="space-y-5 rounded-lg border border-slate-200 bg-white p-6">
      <div className="space-y-1">
        <label htmlFor="nombre" className="block text-sm font-medium">
          Nombre completo
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          defaultValue={valores.nombre}
          className={claseCampo("nombre")}
          {...atributosError("nombre")}
        />
        <ErrorCampo campo="nombre" mensajes={errores.nombre} />
      </div>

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
          minLength={CONTRASENA_MINIMA}
          maxLength={CONTRASENA_MAXIMA}
          autoComplete="new-password"
          className={claseCampo("contrasena")}
          {...atributosError("contrasena")}
        />
        <p className="text-xs text-slate-500">Al menos {CONTRASENA_MINIMA} caracteres.</p>
        <ErrorCampo campo="contrasena" mensajes={errores.contrasena} />
      </div>

      {estado.errorGeneral && <p className="text-sm text-red-600">{estado.errorGeneral}</p>}

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <Link href="/iniciar-sesion" className="text-sm text-slate-600 hover:text-slate-900">
          Ya tengo cuenta
        </Link>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </div>
    </form>
  );
}

function ErrorCampo({ campo, mensajes }: { campo: CampoRegistro; mensajes?: string[] }) {
  if (!mensajes?.length) return null;
  return (
    <p id={`error-${campo}`} className="text-sm text-red-600">
      {mensajes[0]}
    </p>
  );
}
