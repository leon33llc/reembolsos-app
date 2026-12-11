import { z } from "zod";

export const MOTIVO_RECHAZO_MINIMO = 10;
export const MOTIVO_RECHAZO_MAXIMO = 500;

export const esquemaIdGasto = z.uuid();

export const esquemaRechazo = z.object({
  id: esquemaIdGasto,
  motivo: z
    .string()
    .trim()
    .min(MOTIVO_RECHAZO_MINIMO, `El motivo debe tener al menos ${MOTIVO_RECHAZO_MINIMO} caracteres.`)
    .max(MOTIVO_RECHAZO_MAXIMO, `El motivo no puede tener más de ${MOTIVO_RECHAZO_MAXIMO} caracteres.`),
});
