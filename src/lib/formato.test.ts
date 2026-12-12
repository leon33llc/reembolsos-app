import { describe, expect, it } from "vitest";
import { formatearMonto } from "@/lib/formato";

describe("formatearMonto", () => {
  it.each([
    [1250, "$12.50"],
    [0, "$0.00"],
    [5, "$0.05"],
    [10000, "$100.00"],
    [123456, "$1,234.56"],
  ])("formatea %i centavos como %s", (centavos, esperado) => {
    expect(formatearMonto(centavos)).toBe(esperado);
  });
});
