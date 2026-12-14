import type { AuthError, Session } from "@supabase/supabase-js";
import { AppError } from "../application/errors";
import { getSupabase } from "../lib/supabase";
import { getActiveRole } from "./profileService";

export { getConfigurationError } from "../lib/supabase";

export function mapAuthError(error: AuthError): AppError {
  switch (error.code) {
    case "invalid_credentials":
      return new AppError("credenciales_invalidas", undefined, { cause: error });
    case "same_password":
      return new AppError("contrasena_repetida", undefined, { cause: error });
    case "user_banned":
      return new AppError("cuenta_deshabilitada", undefined, { cause: error });
    case "session_expired":
    case "session_not_found":
    case "refresh_token_not_found":
    case "otp_expired":
    case "flow_state_expired":
    case "flow_state_not_found":
      return new AppError("sesion_vencida", undefined, { cause: error });
    default:
      if (error.name === "AuthSessionMissingError") {
        return new AppError("sesion_vencida", undefined, { cause: error });
      }
      return new AppError(
        error.name === "AuthRetryableFetchError" ? "red" : "desconocido",
        undefined,
        { cause: error },
      );
  }
}

export async function startSession(
  email: string,
  password: string,
): Promise<void> {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw mapAuthError(error);

  try {
    await getActiveRole(data.user.id);
  } catch (profileError) {
    // El inicio de sesión de Auth precede a la validación del perfil de la aplicación.
    await closeSession();
    throw profileError;
  }
}

export async function closeSession(): Promise<void> {
  const { error } = await getSupabase().auth.signOut({ scope: "local" });
  if (error) throw mapAuthError(error);
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await getSupabase().auth.getSession();
  if (error) throw mapAuthError(error);
  return data.session;
}
