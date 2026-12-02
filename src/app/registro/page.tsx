import type { Metadata } from "next";
import { FormularioRegistro } from "@/components/formulario-registro";

export const metadata: Metadata = { title: "Crear cuenta · Reembolsos" };

export default function PaginaRegistro() {
  return (
    <section className="mx-auto max-w-md space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Crear cuenta</h1>
        <p className="text-sm text-slate-600">Crea tu cuenta para registrar tus gastos y seguir su estado.</p>
      </div>
      <FormularioRegistro />
    </section>
  );
}
