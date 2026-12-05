import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DIAS_MAXIMOS_ANTIGUEDAD,
  aFechaIso,
  esFechaIsoValida,
  rangoFechasPermitido,
} from "@/lib/fechas";

// Todas las fechas de entrada se construyen en hora LOCAL (mesIndice base 0),
// para que las pruebas pasen en cualquier zona horaria.
function local(anio: number, mes: number, dia: number, hora = 12, minuto = 0) {
  return new Date(anio, mes - 1, dia, hora, minuto);
}

afterEach(() => {
  vi.useRealTimers();
});

describe("DIAS_MAXIMOS_ANTIGUEDAD", () => {
  it("vale 60", () => {
    expect(DIAS_MAXIMOS_ANTIGUEDAD).toBe(60);
  });
});

describe("aFechaIso", () => {
  it("rellena con cero el mes y el día (enero, día 5)", () => {
    expect(aFechaIso(local(2026, 1, 5))).toBe("2026-01-05");
  });

  it("no agrega ceros cuando mes y día ya tienen dos dígitos", () => {
    expect(aFechaIso(local(2026, 11, 23))).toBe("2026-11-23");
  });

  it("formatea el último día del año", () => {
    expect(aFechaIso(local(2026, 12, 31))).toBe("2026-12-31");
  });

  it("formatea el 29 de febrero de un año bisiesto", () => {
    expect(aFechaIso(local(2024, 2, 29))).toBe("2024-02-29");
  });

  it("a las 23:59 locales sigue dando el día local", () => {
    expect(aFechaIso(local(2026, 3, 1, 23, 59))).toBe("2026-03-01");
  });

  it("a las 00:00 locales sigue dando el día local", () => {
    expect(aFechaIso(local(2026, 3, 1, 0, 0))).toBe("2026-03-01");
  });
});

describe("rangoFechasPermitido", () => {
  it("la máxima es el día de hoy", () => {
    expect(rangoFechasPermitido(local(2026, 6, 20)).maxima).toBe("2026-06-20");
  });

  it("la mínima es hoy menos 60 días", () => {
    expect(rangoFechasPermitido(local(2026, 12, 5)).minima).toBe("2026-10-06");
  });

  it("cruza el límite de mes hacia atrás", () => {
    expect(rangoFechasPermitido(local(2026, 3, 31)).minima).toBe("2026-01-30");
  });

  it("cruza el límite de año hacia atrás", () => {
    const rango = rangoFechasPermitido(local(2026, 1, 15));
    expect(rango.minima).toBe("2025-11-16");
    expect(rango.maxima).toBe("2026-01-15");
  });

  it("cuenta febrero de 28 días en un año no bisiesto", () => {
    expect(rangoFechasPermitido(local(2026, 3, 1)).minima).toBe("2025-12-31");
  });

  it("cuenta febrero de 29 días en un año bisiesto", () => {
    expect(rangoFechasPermitido(local(2024, 3, 1)).minima).toBe("2024-01-01");
  });

  it("usa el día local aunque la hora sea cercana a la medianoche", () => {
    expect(rangoFechasPermitido(local(2026, 6, 20, 23, 59))).toEqual({
      minima: "2026-04-21",
      maxima: "2026-06-20",
    });
    expect(rangoFechasPermitido(local(2026, 6, 20, 0, 0))).toEqual({
      minima: "2026-04-21",
      maxima: "2026-06-20",
    });
  });

  it("no modifica el Date recibido", () => {
    const ahora = local(2026, 6, 20, 10, 30);
    const copia = ahora.getTime();
    rangoFechasPermitido(ahora);
    expect(ahora.getTime()).toBe(copia);
  });

  it("usa la fecha actual del sistema cuando no recibe argumento", () => {
    vi.useFakeTimers();
    vi.setSystemTime(local(2026, 1, 15));
    expect(rangoFechasPermitido()).toEqual({
      minima: "2025-11-16",
      maxima: "2026-01-15",
    });
  });
});

describe("esFechaIsoValida", () => {
  it.each(["2026-03-01", "2026-12-31", "2026-01-01", "1999-07-15"])(
    "acepta la fecha normal %s",
    (texto) => {
      expect(esFechaIsoValida(texto)).toBe(true);
    },
  );

  it("acepta el 29 de febrero de un año bisiesto (2024)", () => {
    expect(esFechaIsoValida("2024-02-29")).toBe(true);
  });

  it("rechaza el 29 de febrero de un año no bisiesto (2026)", () => {
    expect(esFechaIsoValida("2026-02-29")).toBe(false);
  });

  it("rechaza el 30 de febrero", () => {
    expect(esFechaIsoValida("2026-02-30")).toBe(false);
  });

  it("rechaza el mes 00", () => {
    expect(esFechaIsoValida("2026-00-10")).toBe(false);
  });

  it("rechaza el mes 13", () => {
    expect(esFechaIsoValida("2026-13-10")).toBe(false);
  });

  it("rechaza el día 00", () => {
    expect(esFechaIsoValida("2026-03-00")).toBe(false);
  });

  it("rechaza el día 32", () => {
    expect(esFechaIsoValida("2026-03-32")).toBe(false);
  });

  it("rechaza el 31 de un mes de 30 días (2026-04-31)", () => {
    expect(esFechaIsoValida("2026-04-31")).toBe(false);
  });

  it("acepta el 31 de un mes de 31 días y el 30 de un mes de 30 días", () => {
    expect(esFechaIsoValida("2026-01-31")).toBe(true);
    expect(esFechaIsoValida("2026-04-30")).toBe(true);
  });

  it.each([
    ["mes y día sin cero", "2026-3-1"],
    ["año de dos dígitos", "26-03-01"],
    ["separador con barras", "2026/03/01"],
    ["cadena vacía", ""],
    ["espacio al inicio", " 2026-03-01"],
    ["espacio al final", "2026-03-01 "],
    ["salto de línea al final", "2026-03-01\n"],
    ["fecha con hora", "2026-03-01T00:00"],
    ["fecha con hora y zona", "2026-03-01T00:00:00Z"],
    ["orden día-mes-año", "01-03-2026"],
    ["sin separadores", "20260301"],
    ["texto cualquiera", "mañana"],
    ["dígitos de ancho completo", "２０２６-03-01"],
    ["dígitos arábigo-índicos", "٢٠٢٦-٠٣-٠١"],
  ])("rechaza un formato inválido: %s", (_descripcion, texto) => {
    expect(esFechaIsoValida(texto)).toBe(false);
  });

  // Caracterización de un posible error: Date.UTC interpreta los años 0 a 99
  // como 1900 + año, así que getUTCFullYear() no coincide con el año del texto
  // y estas fechas, que tienen formato válido, hoy se rechazan.
  it("hoy rechaza los años 0000 a 0099 por cómo Date.UTC interpreta años de dos dígitos", () => {
    expect(esFechaIsoValida("0000-01-01")).toBe(false);
    expect(esFechaIsoValida("0050-06-15")).toBe(false);
    expect(esFechaIsoValida("0099-12-31")).toBe(false);
  });

  it("acepta desde el año 0100", () => {
    expect(esFechaIsoValida("0100-01-01")).toBe(true);
  });
});
