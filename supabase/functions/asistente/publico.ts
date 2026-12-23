// Modo PÚBLICO (clientes): sólo productos publicados, precio, si hay o no hay, y los datos públicos del comercio. Lo usan «asistente», «telegram» y «canales».
import ASN from "./nucleo.js";
import { hayIA, modelo, type EntIA } from "./ia.ts";
type F = typeof fetch; type J = any; type Rpc = (n: string, a: Record<string, unknown>) => Promise<J>;
export async function responderPublico(env: EntIA, f: F, rpc: Rpc, comercio: string, cfg: J, texto: string, canal: string, voz = false): Promise<{ msg: string; ok: boolean; ia?: boolean }> {
  const t = ASN.limpio(texto, 600), d = { ...(cfg?.datos ?? {}), productos: [] as J[] };
  if (!t || ASN.sensible(t)) return ASN.publico(t, d);
  d.productos = (await rpc("asis_srv_catalogo", { p_comercio: comercio })) ?? [];
  const r = ASN.publico(t, d); if (r.ok || cfg?.ia === false || !hayIA(env)) return r;
  if (!await rpc("asis_srv_ia", { p_comercio: comercio })) return r;
  const L = ASN.buscar(d.productos, t).slice(0, 12), prods = (L.length ? L : d.productos.slice(0, 60)).map((p: J) => ({ producto: p.n, precio: ASN.plata(p.p), disponible: p.d ? "sí" : "no" }));
  const sis = ASN.prompt({ modo: "PUBLICO", canal, voz_activa: voz, nombre_comercio: d.nombre, rubro: d.rubro, direccion: d.direccion, horarios: d.horarios, medios_pago: d.medios });
  try { const m = await modelo(env, f, sis, `<datos>\n${JSON.stringify({ productos: prods, envios: d.envios || "sin cargar", promociones: d.promos || "sin cargar", turnos: d.turnos || "sin cargar" })}\n</datos>\n<mensaje>\n${t}\n</mensaje>`, 300);
    return m ? { msg: ASN.partir(m).texto.slice(0, 900), ok: true, ia: true } : r; } catch { return r; }
}
