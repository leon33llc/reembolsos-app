import { z } from "zod";

export const CONTRASENA_MINIMA = 8;
/** Supabase (bcrypt) solo usa los primeros 72 caracteres de la contraseña. */
export const CONTRASENA_MAXIMA = 72;

const correo = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Escribe tu correo.")
  .pipe(z.email("Escribe un correo válido, por ejemplo nombre@empresa.com."));

export const esquemaRegistro = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre completo.")
    .max(80, "El nombre no puede tener más de 80 caracteres."),
  correo,
  contrasena: z
    .string()
    .min(1, "Escribe una contraseña.")
    .min(CONTRASENA_MINIMA, `La contraseña debe tener al menos ${CONTRASENA_MINIMA} caracteres.`)
    .max(CONTRASENA_MAXIMA, `La contraseña no puede tener más de ${CONTRASENA_MAXIMA} caracteres.`),
});

export const esquemaInicioSesion = z.object({
  correo,
  contrasena: z.string().min(1, "Escribe tu contraseña."),
});

export type CampoRegistro = keyof z.input<typeof esquemaRegistro>;
export type CampoInicioSesion = keyof z.input<typeof esquemaInicioSesion>;
