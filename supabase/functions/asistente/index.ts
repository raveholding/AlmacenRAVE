// Punto de entrada de la Edge Function «asistente» · V27.89. Requiere 49-asistente.sql.
// Secretos opcionales (cualquiera de los tres; el costo por uso lo cobra ese proveedor): ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY. IA_MODELO y ALLOWED_ORIGINS también son opcionales.
import { manejar, type Entorno } from "./handler.ts";
Deno.serve((req) => { const e = (k: string) => Deno.env.get(k) ?? undefined; return manejar(req, { SUPABASE_URL: e("SUPABASE_URL") ?? "", SUPABASE_ANON_KEY: e("SUPABASE_ANON_KEY") ?? "", SUPABASE_SERVICE_ROLE_KEY: e("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  ALLOWED_ORIGINS: e("ALLOWED_ORIGINS"), ANTHROPIC_API_KEY: e("ANTHROPIC_API_KEY"), OPENAI_API_KEY: e("OPENAI_API_KEY"), GEMINI_API_KEY: e("GEMINI_API_KEY"), IA_MODELO: e("IA_MODELO") } as Entorno); });
