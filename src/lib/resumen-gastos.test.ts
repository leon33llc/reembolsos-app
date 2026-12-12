import { describe, expect, it } from "vitest";
import { armarBloquesResumen, calcularResumenGastos } from "@/lib/resumen-gastos";
import type { EstadoGasto, Gasto } from "@/lib/tipos";

type GastoMinimo = Pick<Gasto, "estado" | "montoCentavos">;

function gasto(estado: EstadoGasto, montoCentavos: number): GastoMinimo {
  return { estado, montoCentavos };
}

const VACIO = { cantidad: 0, sumaCentavos: 0 };

describe("calcularResumenGastos", () => {
  it("devuelve cantidad 0 y suma 0 en los cuatro estados con una lista vacía", () => {
    expect(calcularResumenGastos([])).toEqual({
      borrador: VACIO,
      enviado: VACIO,
      aprobado: VACIO,
      rechazado: VACIO,
    });
  });

  it("cuenta un solo gasto en borrador y deja los otros tres estados en 0", () => {
    const resumen = calcularResumenGastos([gasto("borrador", 1250)]);
    expect(resumen.borrador).toEqual({ cantidad: 1, sumaCentavos: 1250 });
    expect(resumen.enviado).toEqual(VACIO);
    expect(resumen.aprobado).toEqual(VACIO);
    expect(resumen.rechazado).toEqual(VACIO);
  });

  it("suma varios gastos enviados", () => {
    const resumen = calcularResumenGastos([
      gasto("enviado", 1250),
      gasto("enviado", 10000),
      gasto("enviado", 5),
    ]);
    expect(resumen.enviado).toEqual({ cantidad: 3, sumaCentavos: 11255 });
  });

  it("agrupa un gasto de cada estado con su monto", () => {
    const resumen = calcularResumenGastos([
      gasto("borrador", 100),
      gasto("enviado", 200),
      gasto("aprobado", 300),
      gasto("rechazado", 400),
    ]);
    expect(resumen).toEqual({
      borrador: { cantidad: 1, sumaCentavos: 100 },
      enviado: { cantidad: 1, sumaCentavos: 200 },
      aprobado: { cantidad: 1, sumaCentavos: 300 },
      rechazado: { cantidad: 1, sumaCentavos: 400 },
    });
  });

  it("excluye los gastos pagados del resumen", () => {
    const resumen = calcularResumenGastos([
      gasto("pagado", 500),
      gasto("borrador", 100),
    ]);
    expect(resumen).not.toHaveProperty("pagado");
    expect(Object.keys(resumen).sort()).toEqual([
      "aprobado",
      "borrador",
      "enviado",
      "rechazado",
    ]);
    expect(resumen.borrador).toEqual({ cantidad: 1, sumaCentavos: 100 });
    expect(resumen.enviado).toEqual(VACIO);
    expect(resumen.aprobado).toEqual(VACIO);
    expect(resumen.rechazado).toEqual(VACIO);
  });

  it("suma 1 y 2 centavos como el entero 3, sin errores de punto flotante", () => {
    const resumen = calcularResumenGastos([
      gasto("aprobado", 1),
      gasto("aprobado", 2),
    ]);
    expect(resumen.aprobado.sumaCentavos).toBe(3);
    expect(Number.isInteger(resumen.aprobado.sumaCentavos)).toBe(true);
  });

  it("lanza un error si un gasto tiene un estado no válido", () => {
    const lista = [
      gasto("borrador", 100),
      gasto("archivado" as unknown as EstadoGasto, 999),
    ];
    expect(() => calcularResumenGastos(lista)).toThrow();
  });

  it("no modifica la lista recibida (longitud, orden e identidad de los objetos)", () => {
    const a = gasto("enviado", 300);
    const b = gasto("borrador", 100);
    const c = gasto("pagado", 500);
    const lista = Object.freeze([a, b, c]) as GastoMinimo[];
    Object.freeze(a);
    Object.freeze(b);
    Object.freeze(c);

    calcularResumenGastos(lista);

    expect(lista).toHaveLength(3);
    expect(lista[0]).toBe(a);
    expect(lista[1]).toBe(b);
    expect(lista[2]).toBe(c);
    expect(a).toEqual({ estado: "enviado", montoCentavos: 300 });
  });
});

describe("armarBloquesResumen", () => {
  it("arma los bloques de un usuario con gastos en borrador y enviado", () => {
    const bloques = armarBloquesResumen([
      gasto("borrador", 1250),
      gasto("enviado", 2000),
      gasto("enviado", 3000),
    ]);
    expect(bloques).toEqual([
      { estado: "borrador", titulo: "Borrador", cantidad: 1, monto: "$12.50" },
      { estado: "enviado", titulo: "Enviado", cantidad: 2, monto: "$50.00" },
      { estado: "aprobado", titulo: "Aprobado", cantidad: 0, monto: "$0.00" },
      { estado: "rechazado", titulo: "Rechazado", cantidad: 0, monto: "$0.00" },
    ]);
  });

  it("muestra siempre los cuatro bloques en el orden Borrador, Enviado, Aprobado, Rechazado", () => {
    const bloques = armarBloquesResumen([
      gasto("rechazado", 400),
      gasto("aprobado", 300),
      gasto("enviado", 200),
      gasto("borrador", 100),
    ]);
    expect(bloques.map((b) => b.titulo)).toEqual([
      "Borrador",
      "Enviado",
      "Aprobado",
      "Rechazado",
    ]);
    expect(bloques.map((b) => b.estado)).toEqual([
      "borrador",
      "enviado",
      "aprobado",
      "rechazado",
    ]);
  });

  it("muestra los cuatro bloques en 0 gastos y $0.00 cuando no hay gastos, sin error", () => {
    const bloques = armarBloquesResumen([]);
    expect(bloques).toHaveLength(4);
    for (const bloque of bloques) {
      expect(bloque.cantidad).toBe(0);
      expect(bloque.monto).toBe("$0.00");
    }
    expect(bloques.map((b) => b.titulo)).toEqual([
      "Borrador",
      "Enviado",
      "Aprobado",
      "Rechazado",
    ]);
  });

  it("no muestra un bloque Pagado y no cuenta los gastos pagados", () => {
    const bloques = armarBloquesResumen([
      gasto("pagado", 5000),
      gasto("aprobado", 1000),
    ]);
    expect(bloques).toHaveLength(4);
    expect(bloques.some((b) => b.titulo === "Pagado")).toBe(false);
    expect(bloques.some((b) => b.estado === ("pagado" as EstadoGasto))).toBe(
      false,
    );
    const aprobado = bloques.find((b) => b.estado === "aprobado");
    expect(aprobado).toEqual({
      estado: "aprobado",
      titulo: "Aprobado",
      cantidad: 1,
      monto: "$10.00",
    });
  });
});
