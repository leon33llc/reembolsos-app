import type { AuthError } from "@supabase/supabase-js";

export interface ErrorAuthTraducido {
  /** Campo junto al que se muestra el mensaje, o `general` si no corresponde a uno solo. */
  campo: "correo" | "contrasena" | "general";
  mensaje: string;
}

/** Traduce los errores de Supabase Auth a mensajes claros para el usuario. */
export function traducirErrorAuth(error: AuthError): ErrorAuthTraducido {
  switch (error.code) {
    case "invalid_credentials":
      return { campo: "general", mensaje: "El correo o la contraseña no son correctos. Revísalos e inténtalo de nuevo." };
    case "email_not_confirmed":
      return {
        campo: "general",
        mensaje: "Todavía no confirmas tu correo. Revisa tu bandeja de entrada y abre el enlace de confirmación.",
      };
    case "user_already_exists":
    case "email_exists":
      return { campo: "correo", mensaje: "Ya existe una cuenta con este correo. Inicia sesión." };
    case "weak_password":
      return { campo: "contrasena", mensaje: "La contraseña es muy débil. Usa una más larga o combina letras, números y símbolos." };
    case "email_address_invalid":
      return { campo: "correo", mensaje: "Este correo no se puede usar para registrarse. Prueba con otro." };
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return { campo: "general", mensaje: "Hubo demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo." };
    case "signup_disabled":
    case "email_provider_disabled":
      return { campo: "general", mensaje: "El registro con correo está desactivado en este momento." };
    default:
      return { campo: "general", mensaje: "No pudimos completar la operación. Inténtalo de nuevo en unos minutos." };
  }
}
