import type { Metadata } from "next";
import { FormularioInicioSesion } from "@/components/formulario-inicio-sesion";

export const metadata: Metadata = { title: "Iniciar sesión · Reembolsos" };

export default function PaginaIniciarSesion() {
  return (
    <section className="mx-auto max-w-md space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
        <p className="text-sm text-slate-600">Ingresa con tu correo y contraseña para ver tus gastos.</p>
      </div>
      <FormularioInicioSesion />
    </section>
  );
}
