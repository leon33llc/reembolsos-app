import { z } from "zod";
import { esFechaIsoValida, rangoFechasPermitido, DIAS_MAXIMOS_ANTIGUEDAD } from "@/lib/fechas";
import { formatearMonto } from "@/lib/formato";
import { ETIQUETAS_CATEGORIA, type Categoria } from "@/lib/tipos";

export const CATEGORIAS = Object.keys(ETIQUETAS_CATEGORIA) as [Categoria, ...Categoria[]];

/** Monto máximo por categoría, en centavos. */
export const TOPES_CATEGORIA_CENTAVOS: Record<Categoria, number> = {
  transporte: 20000,
  alimentacion: 10000,
  hospedaje: 50000,
  materiales: 30000,
  otros: 15000,
};

export const DESCRIPCION_MINIMA = 10;
export const DESCRIPCION_MAXIMA = 200;

/** Acepta `12`, `12.5`, `12.50` y también la coma decimal (`12,50`). Sin separador de miles. */
const PATRON_MONTO = /^\d{1,7}([.,]\d{1,2})?$/;

/** Convierte el texto que escribe el usuario a centavos sin pasar por punto flotante. */
export function montoACentavos(texto: string): number {
  const [enteros, decimales = ""] = texto.replace(",", ".").split(".");
  return Number(enteros) * 100 + Number(decimales.padEnd(2, "0"));
}

export const esquemaNuevoGasto = z
  .object({
    empleado: z
      .string()
      .trim()
      .min(2, "Escribe el nombre del empleado.")
      .max(80, "El nombre no puede tener más de 80 caracteres."),
    fecha: z
      .string()
      .trim()
      .min(1, "Elige la fecha del gasto.")
      .refine(esFechaIsoValida, "La fecha no es válida.")
      .superRefine((fecha, ctx) => {
        const { minima, maxima } = rangoFechasPermitido();
        if (fecha > maxima) {
          ctx.addIssue({ code: "custom", message: "La fecha no puede ser futura." });
        } else if (fecha < minima) {
          ctx.addIssue({
            code: "custom",
            message: `La fecha no puede tener más de ${DIAS_MAXIMOS_ANTIGUEDAD} días de antigüedad.`,
          });
        }
      }),
    categoria: z.enum(CATEGORIAS, "Elige una categoría."),
    descripcion: z
      .string()
      .trim()
      .min(DESCRIPCION_MINIMA, `La descripción debe tener al menos ${DESCRIPCION_MINIMA} caracteres.`)
      .max(DESCRIPCION_MAXIMA, `La descripción no puede tener más de ${DESCRIPCION_MAXIMA} caracteres.`),
    monto: z
      .string()
      .trim()
      .min(1, "Escribe el monto.")
      .regex(PATRON_MONTO, "Escribe un monto válido, por ejemplo 12.50.")
      .transform(montoACentavos)
      .refine((centavos) => centavos > 0, "El monto debe ser mayor a 0."),
  })
  .superRefine((datos, ctx) => {
    const tope = TOPES_CATEGORIA_CENTAVOS[datos.categoria];
    if (datos.monto > tope) {
      ctx.addIssue({
        code: "custom",
        path: ["monto"],
        message: `El tope para ${ETIQUETAS_CATEGORIA[datos.categoria].toLowerCase()} es ${formatearMonto(tope)}.`,
      });
    }
  }, {
    // Valida el tope aunque otros campos (empleado, fecha, descripción) tengan errores.
    when: (payload) =>
      !payload.issues.some((issue) => issue.path?.[0] === "monto" || issue.path?.[0] === "categoria"),
  });

export type CampoNuevoGasto = keyof z.input<typeof esquemaNuevoGasto>;
