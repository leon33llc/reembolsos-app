import Link from "next/link";

export default function Inicio() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Reembolsos de gastos</h1>
      <p className="max-w-prose text-slate-600">
        Registra los gastos que hiciste por trabajo y sigue su estado hasta que se
        aprueben y se paguen.
      </p>
      <Link
        href="/gastos"
        className="inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        Ver mis gastos
      </Link>
    </section>
  );
}
