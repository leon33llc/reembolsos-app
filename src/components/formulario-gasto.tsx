"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registrarGasto, type EstadoFormularioGasto } from "@/app/gastos/nuevo/acciones";
import { formatearMonto } from "@/lib/formato";
import { ETIQUETAS_CATEGORIA } from "@/lib/tipos";
import {
  CATEGORIAS,
  DESCRIPCION_MAXIMA,
  DESCRIPCION_MINIMA,
  TOPES_CATEGORIA_CENTAVOS,
  type CampoNuevoGasto,
} from "@/lib/validaciones/gasto";

const ESTADO_INICIAL: EstadoFormularioGasto = { errores: {}, valores: {}, intento: 0 };

const CLASES_CAMPO =
  "w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 focus:ring-slate-400";

interface PropiedadesFormularioGasto {
  /** Fecha mínima permitida (AAAA-MM-DD). */
  fechaMinima: string;
  /** Fecha máxima permitida: hoy (AAAA-MM-DD). */
  fechaMaxima: string;
}

export function FormularioGasto({ fechaMinima, fechaMaxima }: PropiedadesFormularioGasto) {
  const [estado, accion, enviando] = useActionState(registrarGasto, ESTADO_INICIAL);
  const { errores, valores } = estado;

  const claseCampo = (campo: CampoNuevoGasto) =>
    `${CLASES_CAMPO} ${errores[campo] ? "border-red-500" : "border-slate-300"}`;

  const atributosError = (campo: CampoNuevoGasto) =>
    errores[campo]
      ? { "aria-invalid": true, "aria-describedby": `error-${campo}` }
      : {};

  return (
    // noValidate: los errores se muestran junto a cada campo (desde el servidor), no en las burbujas del navegador.
    // key: React reinicia el formulario tras la acción y el <select> no recupera su defaultValue;
    // remontarlo en cada intento garantiza que se vean los valores devueltos.
    <form key={estado.intento} action={accion} noValidate className="space-y-5 rounded-lg border border-slate-200 bg-white p-6">
      <div className="space-y-1">
        <label htmlFor="empleado" className="block text-sm font-medium">
          Empleado
        </label>
        <input
          id="empleado"
          name="empleado"
          type="text"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          defaultValue={valores.empleado}
          className={claseCampo("empleado")}
          {...atributosError("empleado")}
        />
        <ErrorCampo campo="empleado" mensajes={errores.empleado} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="fecha" className="block text-sm font-medium">
            Fecha del gasto
          </label>
          <input
            id="fecha"
            name="fecha"
            type="date"
            required
            min={fechaMinima}
            max={fechaMaxima}
            defaultValue={valores.fecha}
            className={claseCampo("fecha")}
            {...atributosError("fecha")}
          />
          <ErrorCampo campo="fecha" mensajes={errores.fecha} />
        </div>

        <div className="space-y-1">
          <label htmlFor="categoria" className="block text-sm font-medium">
            Categoría
          </label>
          <select
            id="categoria"
            name="categoria"
            required
            defaultValue={valores.categoria ?? ""}
            className={claseCampo("categoria")}
            {...atributosError("categoria")}
          >
            <option value="" disabled>
              Elige una categoría
            </option>
            {CATEGORIAS.map((categoria) => (
              <option key={categoria} value={categoria}>
                {ETIQUETAS_CATEGORIA[categoria]} (tope {formatearMonto(TOPES_CATEGORIA_CENTAVOS[categoria])})
              </option>
            ))}
          </select>
          <ErrorCampo campo="categoria" mensajes={errores.categoria} />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="monto" className="block text-sm font-medium">
          Monto (USD)
        </label>
        <input
          id="monto"
          name="monto"
          type="text"
          inputMode="decimal"
          required
          placeholder="12.50"
          pattern="\d{1,7}([.,]\d{1,2})?"
          defaultValue={valores.monto}
          className={`${claseCampo("monto")} sm:max-w-48`}
          {...atributosError("monto")}
        />
        <ErrorCampo campo="monto" mensajes={errores.monto} />
      </div>

      <div className="space-y-1">
        <label htmlFor="descripcion" className="block text-sm font-medium">
          Descripción
        </label>
        <textarea
          id="descripcion"
          name="descripcion"
          rows={3}
          required
          minLength={DESCRIPCION_MINIMA}
          maxLength={DESCRIPCION_MAXIMA}
          defaultValue={valores.descripcion}
          className={claseCampo("descripcion")}
          {...atributosError("descripcion")}
        />
        <p className="text-xs text-slate-500">
          Entre {DESCRIPCION_MINIMA} y {DESCRIPCION_MAXIMA} caracteres.
        </p>
        <ErrorCampo campo="descripcion" mensajes={errores.descripcion} />
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <Link href="/gastos" className="px-4 py-2 text-sm text-slate-600 hover:text-slate-900">
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={enviando}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Guardando…" : "Guardar borrador"}
        </button>
      </div>
    </form>
  );
}

function ErrorCampo({ campo, mensajes }: { campo: CampoNuevoGasto; mensajes?: string[] }) {
  if (!mensajes?.length) return null;
  return (
    <p id={`error-${campo}`} className="text-sm text-red-600">
      {mensajes[0]}
    </p>
  );
}
