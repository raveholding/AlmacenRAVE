// Punto de entrada de la Edge Function "padron" (Supabase / Deno). Usa el secreto ARCA_MASTER_KEY que ya existe para "arca".
import { manejarPadron, type EntornoP } from "./padron.ts";
Deno.serve((req) => {
  const e = (k: string) => Deno.env.get(k) ?? undefined;
  const env: EntornoP = {
    SUPABASE_URL: e("SUPABASE_URL") ?? "", SUPABASE_ANON_KEY: e("SUPABASE_ANON_KEY") ?? "", SUPABASE_SERVICE_ROLE_KEY: e("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    ARCA_MASTER_KEY: e("ARCA_MASTER_KEY"), ALLOWED_ORIGINS: e("ALLOWED_ORIGINS"), ARCA_WSAA_URL_HOMO: e("ARCA_WSAA_URL_HOMO"), ARCA_WSAA_URL_PROD: e("ARCA_WSAA_URL_PROD"),
    ARCA_PADRON_URL_HOMO: e("ARCA_PADRON_URL_HOMO"), ARCA_PADRON_URL_PROD: e("ARCA_PADRON_URL_PROD"),
  };
  return manejarPadron(req, env);
});
