import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getPublicKey(): string | undefined {
  return (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
  );
}

export function getConfigurationError(): string | null {
  const url: unknown = import.meta.env.VITE_SUPABASE_URL;
  try {
    if (
      typeof url !== "string" ||
      !["http:", "https:"].includes(new URL(url).protocol)
    )
      return "Set a valid Supabase project URL in the local configuration.";
  } catch {
    return "Set a valid Supabase project URL in the local configuration.";
  }
  if (!getPublicKey())
    return "Set the public Supabase client key in the local configuration.";
  return null;
}
let client: SupabaseClient | undefined;
export function getSupabase(): SupabaseClient {
  const error = getConfigurationError();
  if (error) throw new Error(error);
  client ??= createClient(
    import.meta.env.VITE_SUPABASE_URL,
    getPublicKey() ?? "",
  );
  return client;
}
