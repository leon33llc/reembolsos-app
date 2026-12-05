import { describe, expect, it } from "vitest";
import {
  accionesDisponibles,
  aplicarAccion,
  type AccionGasto,
  type Actor,
  type GastoEnFlujo,
} from "@/lib/flujo-gastos";
import type { EstadoGasto } from "@/lib/tipos";

const ESTADOS: EstadoGasto[] = [
  "borrador",
  "enviado",
  "aprobado",
  "rechazado",
  "pagado",
];
const ACCIONES: AccionGasto[] = ["enviar", "aprobar", "rechazar"];

const ana: Actor = { id: "ana", rol: "empleado" };
const luis: Actor = { id: "luis", rol: "aprobador" };
const pedro: Actor = { id: "pedro", rol: "empleado" };
const marta: Actor = { id: "marta", rol: "aprobador" };

function gasto(empleadoId: string, estado: EstadoGasto): GastoEnFlujo {
  return { empleadoId, estado };
}

describe("aplicarAccion: ejemplos de la especificación", () => {
  it("el dueño empleado envía su borrador", () => {
    expect(aplicarAccion(gasto("ana", "borrador"), "enviar", ana)).toEqual({
      ok: true,
      estado: "enviado",
    });
  });

  it("un aprobador que no es el dueño no puede enviar un borrador ajeno", () => {
    expect(aplicarAccion(gasto("ana", "borrador"), "enviar", luis)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });

  it("el dueño no puede enviar un gasto que ya está enviado", () => {
    expect(aplicarAccion(gasto("ana", "enviado"), "enviar", ana)).toEqual({
      ok: false,
      error: "estado-invalido",
    });
  });

  it("un aprobador aprueba un gasto enviado ajeno", () => {
    expect(aplicarAccion(gasto("ana", "enviado"), "aprobar", luis)).toEqual({
      ok: true,
      estado: "aprobado",
    });
  });

  it("un aprobador rechaza un gasto enviado ajeno", () => {
    expect(aplicarAccion(gasto("ana", "enviado"), "rechazar", luis)).toEqual({
      ok: true,
      estado: "rechazado",
    });
  });

  it("un empleado no puede aprobar", () => {
    expect(aplicarAccion(gasto("ana", "enviado"), "aprobar", pedro)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });

  it("un aprobador no puede aprobar su propio gasto", () => {
    expect(aplicarAccion(gasto("luis", "enviado"), "aprobar", luis)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });

  it("un aprobador con permiso no puede aprobar un borrador", () => {
    expect(aplicarAccion(gasto("ana", "borrador"), "aprobar", luis)).toEqual({
      ok: false,
      error: "estado-invalido",
    });
  });

  it("un aprobador con permiso no puede rechazar un gasto ya aprobado", () => {
    expect(aplicarAccion(gasto("ana", "aprobado"), "rechazar", luis)).toEqual({
      ok: false,
      error: "estado-invalido",
    });
  });

  it("el dueño no puede enviar un gasto pagado", () => {
    expect(aplicarAccion(gasto("ana", "pagado"), "enviar", ana)).toEqual({
      ok: false,
      error: "estado-invalido",
    });
  });
});

describe("aplicarAccion: enviar", () => {
  it("solo se puede enviar desde borrador", () => {
    for (const estado of ESTADOS.filter((e) => e !== "borrador")) {
      expect(aplicarAccion(gasto("ana", estado), "enviar", ana)).toEqual({
        ok: false,
        error: "estado-invalido",
      });
    }
  });

  it("un empleado que no es el dueño no puede enviar", () => {
    expect(aplicarAccion(gasto("ana", "borrador"), "enviar", pedro)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });
});

describe("aplicarAccion: aprobar y rechazar", () => {
  it("solo se aprueba y se rechaza desde enviado", () => {
    for (const estado of ESTADOS.filter((e) => e !== "enviado")) {
      for (const accion of ["aprobar", "rechazar"] as const) {
        expect(aplicarAccion(gasto("ana", estado), accion, luis)).toEqual({
          ok: false,
          error: "estado-invalido",
        });
      }
    }
  });

  it("un empleado no puede rechazar un gasto enviado ajeno", () => {
    expect(aplicarAccion(gasto("ana", "enviado"), "rechazar", pedro)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });

  it("el dueño empleado no puede aprobar ni rechazar su propio gasto", () => {
    for (const accion of ["aprobar", "rechazar"] as const) {
      expect(aplicarAccion(gasto("ana", "enviado"), accion, ana)).toEqual({
        ok: false,
        error: "sin-permiso",
      });
    }
  });

  it("otro aprobador distinto del primero también puede aprobar", () => {
    expect(aplicarAccion(gasto("ana", "enviado"), "aprobar", marta)).toEqual({
      ok: true,
      estado: "aprobado",
    });
  });
});

describe("aplicarAccion: precedencia del permiso sobre el estado", () => {
  it("un empleado no dueño que envía un gasto ajeno en enviado recibe sin-permiso", () => {
    expect(aplicarAccion(gasto("ana", "enviado"), "enviar", pedro)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });

  it("un aprobador dueño que aprueba su propio borrador recibe sin-permiso", () => {
    expect(aplicarAccion(gasto("luis", "borrador"), "aprobar", luis)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });

  it("un empleado que rechaza un gasto aprobado recibe sin-permiso", () => {
    expect(aplicarAccion(gasto("ana", "aprobado"), "rechazar", pedro)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });

  it("un empleado que aprueba un borrador recibe sin-permiso", () => {
    expect(aplicarAccion(gasto("ana", "borrador"), "aprobar", pedro)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });
});

describe("aplicarAccion: un aprobador también es empleado", () => {
  it("un aprobador envía su propio borrador", () => {
    expect(aplicarAccion(gasto("luis", "borrador"), "enviar", luis)).toEqual({
      ok: true,
      estado: "enviado",
    });
  });

  it("un aprobador no puede rechazar su propio gasto enviado", () => {
    expect(aplicarAccion(gasto("luis", "enviado"), "rechazar", luis)).toEqual({
      ok: false,
      error: "sin-permiso",
    });
  });
});

describe("aplicarAccion: no modifica el gasto", () => {
  it("deja el gasto intacto cuando la acción tiene éxito", () => {
    const original = Object.freeze(gasto("ana", "borrador"));
    const copia = { ...original };
    const resultado = aplicarAccion(original, "enviar", ana);
    expect(resultado).toEqual({ ok: true, estado: "enviado" });
    expect(original).toEqual(copia);
  });

  it("deja el gasto intacto cuando la acción falla", () => {
    const original = Object.freeze(gasto("ana", "enviado"));
    const copia = { ...original };
    expect(aplicarAccion(original, "aprobar", pedro).ok).toBe(false);
    expect(aplicarAccion(original, "enviar", ana).ok).toBe(false);
    expect(original).toEqual(copia);
  });

  it("no lanza error con un gasto congelado al aprobar", () => {
    const original = Object.freeze(gasto("ana", "enviado"));
    expect(() => aplicarAccion(original, "aprobar", luis)).not.toThrow();
    expect(original.estado).toBe("enviado");
  });
});

describe("accionesDisponibles: ejemplos de la especificación", () => {
  it("el dueño empleado de un borrador solo puede enviar", () => {
    expect(accionesDisponibles(gasto("ana", "borrador"), ana)).toEqual([
      "enviar",
    ]);
  });

  it("un aprobador ajeno puede aprobar y rechazar un gasto enviado", () => {
    expect(accionesDisponibles(gasto("ana", "enviado"), luis)).toEqual([
      "aprobar",
      "rechazar",
    ]);
  });

  it("un aprobador no tiene acciones sobre su propio gasto enviado", () => {
    expect(accionesDisponibles(gasto("luis", "enviado"), luis)).toEqual([]);
  });

  it("el dueño de un gasto rechazado no tiene acciones", () => {
    expect(accionesDisponibles(gasto("ana", "rechazado"), ana)).toEqual([]);
  });
});

describe("accionesDisponibles: coherencia con aplicarAccion", () => {
  const actores: Record<string, { dueno: string; actor: Actor }> = {
    "dueño empleado": { dueno: "ana", actor: ana },
    "dueño aprobador": { dueno: "luis", actor: luis },
    "otro empleado": { dueno: "ana", actor: pedro },
    "otro aprobador": { dueno: "ana", actor: marta },
  };

  for (const [nombre, { dueno, actor }] of Object.entries(actores)) {
    for (const estado of ESTADOS) {
      it(`devuelve exactamente las acciones aceptadas (${nombre}, estado ${estado})`, () => {
        const g = gasto(dueno, estado);
        const esperadas = ACCIONES.filter(
          (accion) => aplicarAccion(g, accion, actor).ok,
        );
        expect(accionesDisponibles(g, actor)).toEqual(esperadas);
      });
    }
  }

  it("no modifica el gasto", () => {
    const original = Object.freeze(gasto("ana", "enviado"));
    const copia = { ...original };
    accionesDisponibles(original, luis);
    expect(original).toEqual(copia);
  });
});
