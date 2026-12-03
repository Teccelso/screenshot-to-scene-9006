import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function isSupabaseConfigured() {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL &&
      (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        import.meta.env.VITE_SUPABASE_ANON_KEY),
  );
}

/**
 * Create the browser client lazily. Keeping it out of the server render avoids
 * sharing browser sessions between SSR requests.
 */
export function getSupabase() {
  if (typeof window === "undefined") {
    throw new Error("A autenticação só pode ser iniciada no navegador.");
  }

  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase não configurado. Adicione VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY nos Secrets do Lovable.",
    );
  }

  if (!client) {
    const url = import.meta.env.VITE_SUPABASE_URL as string;
    const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      import.meta.env.VITE_SUPABASE_ANON_KEY) as string;

    client = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    });
  }

  return client;
}
