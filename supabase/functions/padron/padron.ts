// SISTEMA VB · Datos de un CUIT desde ARCA (servicio «ws_sr_constancia_inscripcion», método getPersona_v2) · V29.36
// Aparte de la función "arca" a propósito: la que emite facturas no se toca. Usa el MISMO certificado ya cargado.
// El certificado tiene que tener autorizado el servicio «Consulta de constancia de inscripción» en ARCA.
import * as core from "../arca/core.ts";
const ErrorArca = core.ErrorArca;

export const SERVICIO = "ws_sr_constancia_inscripcion";
const NS = "http://a5.soap.ws.server.puc.sr/";
export const URLS = {
  homologacion: "https://awshomo.afip.gov.ar/sr-padron/webservices/personaServiceA5",
  produccion: "https://aws.afip.gov.ar/sr-padron/webservices/personaServiceA5",
} as const;
type Amb = keyof typeof URLS;
export interface EntornoP {
  SUPABASE_URL: string; SUPABASE_ANON_KEY: string; SUPABASE_SERVICE_ROLE_KEY: string; ARCA_MASTER_KEY?: string; ALLOWED_ORIGINS?: string;
  ARCA_WSAA_URL_HOMO?: string; ARCA_WSAA_URL_PROD?: string; ARCA_PADRON_URL_HOMO?: string; ARCA_PADRON_URL_PROD?: string;
}
type F = typeof fetch;
const AYUDA = "Falta autorizar en ARCA el servicio «Consulta de constancia de inscripción» para el certificado del sistema.";
const esc = (s: string) => String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
const lista = (v: unknown): Record<string, unknown>[] => v === undefined || v === null || v === "" ? [] : (Array.isArray(v) ? v : [v]) as Record<string, unknown>[];
const t = (v: unknown, n = 120) => typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim().slice(0, n) : "";

export function xmlPersona(a: { token: string; sign: string; cuit: string }, cuit: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:a5="${NS}"><soapenv:Header/><soapenv:Body><a5:getPersona_v2><token>${esc(a.token)}</token><sign>${esc(a.sign)}</sign><cuitRepresentada>${esc(a.cuit)}</cuitRepresentada><idPersona>${esc(cuit)}</idPersona></a5:getPersona_v2></soapenv:Body></soapenv:Envelope>`;
}

export interface Persona {
  cuit: string; tipo: "fisica" | "juridica" | ""; nombre: string; apellido: string; razon: string;
  cond: "" | "1" | "4" | "6" | "13"; categoria: string; activa: boolean;
  domicilio: string; localidad: string; provincia: string; cp: string; avisos: string[];
}
/** Pasa la respuesta de ARCA a lo que usa la ficha. cond: 1 inscripto · 4 exento · 6 monotributo · 13 monotributo social · "" sin definir. */
export function parsePersona(xml: string, cuit: string): Persona {
  const body = core.parseXml(xml)?.Envelope?.Body;
  if (body?.Fault) {
    const m = t(body.Fault.faultstring, 200) || "error";
    if (/no existe|inexistente/i.test(m)) throw new ErrorArca("ARCA no tiene ese CUIT registrado.", "datos");
    throw new ErrorArca("ARCA: " + m, "padron", true);
  }
  const r = body?.getPersona_v2Response?.personaReturn;
  if (!r) throw new ErrorArca("ARCA: respuesta inesperada del padrón", "padron", true);
  const g = (r.datosGenerales || {}) as Record<string, unknown>, d = (g.domicilioFiscal || {}) as Record<string, unknown>;
  const ec = (r.errorConstancia || {}) as Record<string, unknown>, avisos: string[] = [];
  for (const e of lista(ec.error)) { const x = t(e, 200); if (x) avisos.push(x); }
  const nombre = t(g.nombre) || t(ec.nombre), apellido = t(g.apellido) || t(ec.apellido), rs = t(g.razonSocial);
  const razon = rs || [apellido, nombre].filter(Boolean).join(" ");
  if (!razon) throw new ErrorArca(avisos[0] || "ARCA no devolvió datos para ese CUIT.", "datos");
  const mono = r.datosMonotributo as Record<string, unknown> | undefined, cat = t((mono?.categoriaMonotributo as Record<string, unknown> | undefined)?.descripcionCategoria, 60);
  const iva = lista((r.datosRegimenGeneral as Record<string, unknown> | undefined)?.impuesto);
  const tiene = (id: number, est: RegExp) => iva.some((i) => Number(i.idImpuesto) === id && est.test(t(i.estadoImpuesto) || "AC"));
  let cond: Persona["cond"] = "";
  if (mono && (cat || lista(mono.impuesto).length)) cond = /social|promovid/i.test(cat) ? "13" : "6";
  else if (tiene(30, /^AC/i)) cond = "1";
  else if (tiene(32, /^(AC|EX)/i) || tiene(30, /^EX/i)) cond = "4";
  if (!cond) avisos.push("ARCA no informa su condición frente al IVA: elegila a mano.");
  const activa = !t(g.estadoClave) || /^ACTIV/i.test(t(g.estadoClave));
  if (!activa) avisos.unshift("El CUIT figura inactivo en ARCA.");
  return { cuit, tipo: /^FIS/i.test(t(g.tipoPersona)) ? "fisica" : /^JUR/i.test(t(g.tipoPersona)) ? "juridica" : rs ? "juridica" : "fisica", nombre, apellido, razon, cond, categoria: cat, activa,
    domicilio: t(d.direccion), localidad: t(d.localidad, 60), provincia: t(d.descripcionProvincia, 60), cp: t(d.codPostal, 10), avisos: avisos.slice(0, 4) };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function manejarPadron(req: Request, env: EntornoP, f: F = fetch, ahora: () => Date = () => new Date()): Promise<Response> {
  const perm = (env.ALLOWED_ORIGINS ?? "*").split(",").map((s) => s.trim()).filter(Boolean), org = req.headers.get("origin") ?? "";
  const cors = { "Access-Control-Allow-Origin": perm.includes("*") ? "*" : perm.includes(org) ? org : perm[0] ?? "", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const resp = (status: number, o: unknown) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  if (req.method !== "POST") return resp(405, { error: "Método no permitido" });
  const auth = req.headers.get("authorization") ?? "";
  if (!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth)) return resp(401, { error: "Falta iniciar sesión" });
  let b: Record<string, unknown>;
  try { const x = await req.text(); if (x.length > 2000) return resp(413, { error: "Pedido demasiado grande" }); b = JSON.parse(x); } catch (_e) { return resp(400, { error: "Pedido inválido" }); }
  const comercio = String(b.comercio ?? ""), amb = String(b.ambiente ?? "produccion") as Amb;
  if (!UUID.test(comercio) || !(amb in URLS)) return resp(400, { error: "Datos inválidos" });

  const base = env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1", H = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY, "Content-Type": "application/json" };
  const sel = async (q: string) => { const r = await f(`${base}/${q}`, { headers: H }); if (!r.ok) throw new Error("db " + r.status); return await r.json(); };
  const filtro = `comercio_id=eq.${comercio}&ambiente=eq.${amb}`;
  try {
    const q = await f(`${base}/rpc/arca_quien`, { method: "POST", headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: auth, "Content-Type": "application/json" }, body: JSON.stringify({ p_comercio: comercio }) });
    if (!q.ok) return resp(401, { error: "Sesión inválida o vencida: volvé a ingresar" });
    if (!["admin", "supervisor", "mostrador"].includes(String((await q.json())?.rol ?? ""))) return resp(403, { error: "Tu rol no puede hacer esto" });

    const cfg = (await sel(`arca_config?${filtro}&select=cuit`))[0], cred = (await sel(`arca_credenciales?${filtro}&select=key_enc,cert`))[0];
    const listo = !!(cfg && cred?.key_enc && cred?.cert && env.ARCA_MASTER_KEY);
    if (b.accion === "estado") { await sel(`arca_tickets?${filtro}&select=servicio&limit=1`); return resp(200, { ok: true, listo }); }
    if (b.accion !== "buscar") return resp(400, { error: "Acción desconocida" });
    const cuit = String(b.cuit ?? "").replace(/\D/g, "");
    if (!core.cuitOk(cuit)) return resp(422, { error: "El CUIT no es válido: revisá los 11 números.", etapa: "datos" });
    if (!listo) return resp(422, { error: "Primero hay que tener cargado el certificado de ARCA (Facturación electrónica).", etapa: "config" });

    const soap = async (url: string, xml: string) => {
      let r: Response; try { r = await f(url, { method: "POST", headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: '""' }, body: xml, signal: AbortSignal.timeout(20_000) }); }
      catch (_e) { throw new ErrorArca("ARCA no respondió. Probá de nuevo en un momento o completalo a mano.", "red", true); }
      const x = await r.text(); if (!r.ok && !/Fault/.test(x)) throw new ErrorArca(`ARCA respondió con un error (${r.status}). Probá más tarde.`, "red", true); return x;
    };
    const k = await core.importarLlaveMaestra(env.ARCA_MASTER_KEY!), aad = (q: string) => `${q}|${comercio}|${amb}`, aadT = aad("ta-" + SERVICIO);
    const ticket = async (nuevo = false): Promise<core.TA> => {
      for (let i = 0; i < 3; i++) {
        const g = (await sel(`arca_tickets?${filtro}&servicio=eq.${SERVICIO}&select=ta_enc,ta_vence`))[0];
        if (g && !nuevo && new Date(g.ta_vence).getTime() > ahora().getTime() + 300_000) return JSON.parse(await core.abrir(k, g.ta_enc, aadT));
        const key = await core.abrir(k, cred.key_enc, aad("key"));
        try {
          const u = (amb === "homologacion" ? env.ARCA_WSAA_URL_HOMO : env.ARCA_WSAA_URL_PROD) || core.URLS_DEFECTO[amb].wsaa;
          const ta = core.parseWsaa(await soap(u, core.soapWsaa(core.firmarCMS(core.armarTRA(SERVICIO, ahora()), cred.cert, key))));
          const w = await f(`${base}/arca_tickets?on_conflict=comercio_id,ambiente,servicio`, { method: "POST", headers: { ...H, Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ comercio_id: comercio, ambiente: amb, servicio: SERVICIO, ta_enc: await core.sellar(k, JSON.stringify(ta), aadT), ta_vence: ta.vence, actualizado: ahora().toISOString() }) });
          if (!w.ok) throw new Error("db ticket " + w.status);
          return ta;
        } catch (e) {
          if (e instanceof ErrorArca && /no autorizado|notAuthorized/i.test(e.message)) throw new ErrorArca(AYUDA, "autorizar");
          if (e instanceof ErrorArca && /ya posee un TA/i.test(e.message)) { nuevo = false; if (i < 2) { await new Promise((r) => setTimeout(r, 1200)); continue; } throw new ErrorArca("ARCA está preparando el acceso. Probá de nuevo en unos minutos.", "wsaa", true); }
          throw e;
        }
      }
      throw new ErrorArca("No se pudo obtener el acceso de ARCA.", "wsaa", true);
    };
    const url = (amb === "homologacion" ? env.ARCA_PADRON_URL_HOMO : env.ARCA_PADRON_URL_PROD) || URLS[amb], ta = await ticket();
    return resp(200, { ok: true, persona: parsePersona(await soap(url, xmlPersona({ token: ta.token, sign: ta.sign, cuit: String(cfg.cuit) }, cuit)), cuit) });
  } catch (e) {
    if (e instanceof ErrorArca) return resp(e.etapa === "datos" || e.etapa === "autorizar" ? 422 : 502, { error: e.message, etapa: e.etapa, reintentable: e.reintentable });
    console.error("padron: error interno:", e instanceof Error ? e.message.slice(0, 160) : "desconocido");
    return resp(500, { error: "Error interno. Completalo a mano y avisá a Vincular Business." });
  }
}
