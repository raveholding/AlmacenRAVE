// Llamada al modelo de lenguaje: usa la clave que el dueño haya cargado en Supabase (Anthropic, OpenAI o Gemini). Sin clave, todo sigue con las reglas gratis.
type F = typeof fetch; type J = any;
export type EntIA = { ANTHROPIC_API_KEY?: string; OPENAI_API_KEY?: string; GEMINI_API_KEY?: string; IA_MODELO?: string; AI_API_BASE?: string; OPENAI_BASE?: string; GEMINI_BASE?: string };
export const hayIA = (e: EntIA) => e.ANTHROPIC_API_KEY ? "anthropic" : e.OPENAI_API_KEY ? "openai" : e.GEMINI_API_KEY ? "gemini" : "";
export async function modelo(e: EntIA, f: F, sistema: string, usuario: string, max = 400, foto?: { mime: string; b64: string }): Promise<string> {
  const p = hayIA(e); if (!p) throw new Error("sin clave de IA"); let r: Response, sacar: (j: J) => string;
  const post = (u: string, h: Record<string, string>, b: unknown) => f(u, { method: "POST", headers: { "content-type": "application/json", ...h }, body: JSON.stringify(b), signal: AbortSignal.timeout(20000) });
  if (p === "anthropic") {
    r = await post((e.AI_API_BASE ?? "https://api.anthropic.com") + "/v1/messages", { "x-api-key": e.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01" }, { model: e.IA_MODELO || "claude-haiku-5-5", max_tokens: max, system: sistema, messages: [{ role: "user", content: foto ? [{ type: "image", source: { type: "base64", media_type: foto.mime, data: foto.b64 } }, { type: "text", text: usuario }] : usuario }] });
    sacar = (j) => (j.content ?? []).filter((c: J) => c.type === "text").map((c: J) => c.text).join("\n");
  } else if (p === "openai") {
    r = await post((e.OPENAI_BASE ?? "https://api.openai.com") + "/v1/chat/completions", { authorization: "Bearer " + e.OPENAI_API_KEY }, { model: e.IA_MODELO || "gpt-4o-mini", max_tokens: max, messages: [{ role: "system", content: sistema }, { role: "user", content: foto ? [{ type: "text", text: usuario }, { type: "image_url", image_url: { url: `data:${foto.mime};base64,${foto.b64}` } }] : usuario }] });
    sacar = (j) => j.choices?.[0]?.message?.content ?? "";
  } else {
    r = await post(`${e.GEMINI_BASE ?? "https://generativelanguage.googleapis.com"}/v1beta/models/${encodeURIComponent(e.IA_MODELO || "gemini-flash-latest")}:generateContent`, { "x-goog-api-key": e.GEMINI_API_KEY! }, { systemInstruction: { parts: [{ text: sistema }] }, contents: [{ role: "user", parts: [...(foto ? [{ inlineData: { mimeType: foto.mime, data: foto.b64 } }] : []), { text: usuario }] }], generationConfig: { maxOutputTokens: max * 3 } });
    sacar = (j) => j.candidates?.[0]?.content?.parts?.map((x: J) => x.text ?? "").join("") ?? "";
  }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error("IA " + r.status);
  return String(sacar(j)).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, 3000);
}
