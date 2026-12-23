import { createClient } from "@supabase/supabase-js";

export const UPLOADS_BUCKET = "uploads";

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY precisam estar configurados no .env.",
    );
  }

  // A service_role key ignora RLS e nunca deve ser exposta ao cliente —
  // este client só é usado em código de servidor (rotas de API).
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
}
