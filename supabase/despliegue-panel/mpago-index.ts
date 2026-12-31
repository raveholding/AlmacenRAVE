// GENERADO con bundle_mpago.py: no editar a mano.
// Función «mpago» — cobros de Mercado Pago Point (Posnet) que llegan solos para conciliar con las ventas · V26.74
// Se despliega con «Verify JWT» APAGADO. APAGADA hasta que el dueño cree su aplicación en Mercado Pago Developers y cargue:
//   MP_ACCESS_TOKEN (credencial de producción de la aplicación)   MP_WEBHOOK_SECRET (clave secreta de las notificaciones)
//   MP_COMERCIO (código del comercio, p. ej. almacen-rave)
//   POST ?c=webhook        notificación de Mercado Pago (se valida la firma x-signature); trae el pago por la API y lo guarda en mp_pagos
//   Varias cuentas (30/12/2026): MP_ACCESS_TOKEN_2 … _5 y, si se registra el aviso en cada una, MP_WEBHOOK_SECRET_2 … _5
//   POST ?c=aviso&k=<clave> notificación de otra billetera o banco que reenvía el celular del comercio (56-varias-billeteras.sql)
//   POST {accion:'estado'} ¿está configurada? (sin datos)
//   POST {accion:'buscar'} trae los cobros recientes (transferencias a alias/CVU incluidas) · lo llama pg_cron cada minuto
// Sólo guarda importe (en centavos), estado, medio, terminal, referencia y fecha. Nunca datos de la tarjeta ni del pagador.
type Entorno = { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string; MP_ACCESS_TOKEN?: string; MP_WEBHOOK_SECRET?: string; MP_COMERCIO?: string; MP_API?: string; CUENTAS?: { n: number; token: string; secreto?: string }[] };
/* cuentas de Mercado Pago cargadas: la 1 es la de siempre */
const cuentasDe = (env: Entorno) => [...(env.MP_ACCESS_TOKEN ? [{ n: 1, token: env.MP_ACCESS_TOKEN, secreto: env.MP_WEBHOOK_SECRET }] : []), ...(env.CUENTAS ?? []).filter((c) => c.token)];
type F = typeof fetch; type J = any;
const te = new TextEncoder();
async function hmacHex(key: string, msg: string) { const k = await crypto.subtle.importKey("raw", te.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", k, te.encode(msg))), (x) => x.toString(16).padStart(2, "0")).join(""); }
const iguales = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
/* plantilla de Mercado Pago: "id:<data.id>;request-id:<x-request-id>;ts:<ts>;" firmada con la clave secreta */
async function firmaOk(secreto: string, xsig: string, xreq: string, dataId: string, ahora = Date.now()) {
  const p = Object.fromEntries(String(xsig).split(",").map((x) => x.trim().split("=", 2) as [string, string])); const ts = p.ts ?? "", v1 = p.v1 ?? "";
  if (!/^\d{10,13}$/.test(ts) || !/^[0-9a-f]{64}$/.test(v1)) return false;
  const tms = ts.length === 13 ? +ts : +ts * 1000; if (Math.abs(ahora - tms) > 10 * 60_000) return false;
  let man = ""; if (dataId) man += `id:${/^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId};`; if (xreq) man += `request-id:${xreq};`; man += `ts:${ts};`;
  return iguales(v1, await hmacHex(secreto, man));
}
async function manejar(req: Request, env: Entorno, f: F = fetch): Promise<Response> {
  const R = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": "*" } });
  const CT = cuentasDe(env), ok = !!(env.MP_COMERCIO && CT.some((c) => c.secreto));
  if (req.method !== "POST") return R({ error: "método no permitido" }, 405);
  const url = new URL(req.url); let b: J = {}; try { const t = await req.text(); if (t.length > 8000) return R({ error: "demasiado grande" }, 413); b = t ? JSON.parse(t) : {}; } catch { return R({ error: "JSON inválido" }, 400); }
  if (url.searchParams.get("c") === "aviso") return await aviso(url.searchParams.get("k") ?? "", b, env, f, R);
  if (url.searchParams.get("c") !== "webhook") {
    if (b.accion === "estado") return R({ ok: true, configurado: ok, cuentas: CT.map((c) => c.n) });
    if (b.accion === "buscar") return (CT.length && env.MP_COMERCIO) ? R(await buscar(env, f)) : R({ ok: false, error: "Mercado Pago no está configurado" }, 503);
    return R({ error: "acción desconocida" }, 400);
  }
  if (!ok) return R({ ok: false, error: "Mercado Pago no está configurado" }, 503);
  const dataId = String(url.searchParams.get("data.id") ?? b?.data?.id ?? "");
  let cta = null; for (const c of CT) if (!cta && c.secreto && await firmaOk(c.secreto, req.headers.get("x-signature") ?? "", req.headers.get("x-request-id") ?? "", dataId)) cta = c;
  if (!cta) return R({ error: "firma inválida" }, 401);
  const tipo = String(url.searchParams.get("type") ?? b.type ?? b.topic ?? ""); if (tipo !== "payment" || !/^\d{1,24}$/.test(dataId)) return R({ ok: true, ignorado: true });
  const pr = await f(`${env.MP_API ?? "https://api.mercadopago.com"}/v1/payments/${dataId}`, { headers: { authorization: "Bearer " + cta.token } });
  if (!pr.ok) return R({ error: "no se pudo leer el pago (" + pr.status + ")" }, 502);   // Mercado Pago reintenta solo
  const p = await pr.json(); const g = await guardar(env, f, [p], cta.n);
  return g.ok ? R({ ok: true }) : R({ error: g.error }, 500);
}
const cent = (n: unknown) => Math.round((+(n as number) || 0) * 100);
function filaDe(p: J, comercio: string) {
  return { id: String(p.id), comercio_id: comercio, monto: cent(p.transaction_amount), neto: p.transaction_details?.net_received_amount != null ? cent(p.transaction_details.net_received_amount) : null,
    estado: String(p.status ?? "").slice(0, 30), medio: String(p.payment_type_id ?? p.payment_method_id ?? "").slice(0, 30),
    terminal: String(p.point_of_interaction?.device?.serial_number ?? p.point_of_interaction?.type ?? "").slice(0, 60) || null, referencia: p.external_reference ? String(p.external_reference).slice(0, 80) : null,
    fecha: p.date_approved ?? p.date_created ?? new Date().toISOString() };
}
async function guardar(env: Entorno, f: F, pagos: J[], cuenta = 1): Promise<{ ok: boolean; error?: string; n?: number }> {
  const base = env.SUPABASE_URL.replace(/\/$/, ""); const SR = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY, "content-type": "application/json" };
  const cr = await f(`${base}/rest/v1/comercios?select=id&slug=eq.${encodeURIComponent(env.MP_COMERCIO!.toLowerCase())}`, { headers: SR }); const ca = cr.ok ? await cr.json() : []; if (!ca[0]) return { ok: false, error: "comercio no encontrado" };
  const filas = pagos.filter((p) => /^\d{1,24}$/.test(String(p?.id ?? ""))).map((p) => ({ ...filaDe(p, ca[0].id), ...(cuenta > 1 ? { cuenta: "mp" + cuenta } : {}) })); if (!filas.length) return { ok: true, n: 0 };
  const ins = await f(`${base}/rest/v1/mp_pagos?on_conflict=comercio_id,id`, { method: "POST", headers: { ...SR, prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(filas) });
  return ins.ok ? { ok: true, n: filas.length } : { ok: false, error: "no se pudo guardar (" + ins.status + ")" };
}
/* V27.48 · {accion:'buscar'}: lo llama pg_cron cada minuto. Trae los cobros de la cuenta de los últimos 20 minutos (transferencias a alias/CVU,
   QR, Point, links) con la búsqueda de pagos de Mercado Pago, porque las transferencias recibidas no siempre generan aviso (webhook). */
async function buscar(env: Entorno, f: F = fetch, ahora = Date.now()) {
  const desde = new Date(ahora - 20 * 60_000).toISOString(), hasta = new Date(ahora + 60_000).toISOString();
  const q = new URLSearchParams({ sort: "date_created", criteria: "desc", range: "date_created", begin_date: desde, end_date: hasta, limit: "50" });
  let n = 0; const mal: string[] = [];   // si una cuenta falla, las otras siguen
  for (const c of cuentasDe(env)) {
    const r = await f(`${env.MP_API ?? "https://api.mercadopago.com"}/v1/payments/search?${q}`, { headers: { authorization: "Bearer " + c.token } });
    if (!r.ok) { mal.push("cuenta " + c.n + ": Mercado Pago respondió " + r.status); continue; }
    const j = await r.json(); const g = await guardar(env, f, Array.isArray(j?.results) ? j.results : [], c.n);
    if (g.ok) n += g.n ?? 0; else mal.push("cuenta " + c.n + ": " + g.error);
  }
  return mal.length ? { ok: false, n, error: mal.join(" · ") } : { ok: true, n };
}
/* ---------- otras billeteras y bancos: la notificación del celular ---------- */
const ENTRA = /\b(recibiste|recibimos|te (envi|transfiri|pag|deposit)\w*|te lleg\w*|ingres[oó]|acreditamos|se acredit[oó]|acreditad[oa]|cobraste|(transferencia|pago|dinero|dep[oó]sito)s? (recibid|acreditad)[oa]s?|nuev[oa] (cobro|ingreso))/i;
const SALE = /\b(enviaste|transferiste|pagaste|compraste|gastaste|debitamos|se debit[oó]|extra[ií]ste|retiraste|rechazad[oa]|c[oó]digo|token|clave|vence|vencimiento|cuota|pr[eé]stamo|promo\w*|descuento|sorteo|pod[eé]s|solicitud|te piden|pendiente)/i;
/* importe en centavos de un texto que avisa que ENTRÓ plata; null si no es eso o si hay dudas */
function leerAviso(txt: string): number | null {
  const t = String(txt).replace(/\s+/g, " ").slice(0, 600); if (!ENTRA.test(t) || SALE.test(t)) return null;
  const M = [...t.matchAll(/(?:\$|ars|pesos)\s*(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?![\d])/gi)].map((m) => m[1]); if (!M.length) return null;
  const c = M.map((s) => { const d = s.match(/[.,](\d{1,2})$/); const e = d ? s.slice(0, -d[0].length) : s; return +e.replace(/[.,]/g, "") * 100 + (d ? +d[1].padEnd(2, "0") : 0); });
  if (new Set(c).size !== 1) return null;   // dos importes distintos (por ejemplo, el saldo): no se adivina
  return c[0] > 0 && c[0] < 1e13 ? c[0] : null;
}
const sha = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(t))), (x) => x.toString(16).padStart(2, "0")).join("");
async function aviso(k: string, b: J, env: Entorno, f: F, R: (o: unknown, s?: number) => Response) {
  if (!/^[0-9a-f]{48}$/.test(k)) return R({ error: "clave inválida" }, 401);
  const txt = [b.titulo, b.texto].filter((x) => typeof x === "string").join(" · "), prueba = b.prueba === true, monto = prueba ? null : leerAviso(txt);
  if (!prueba && monto === null) return R({ ok: true, ignorado: true });   // no es un ingreso: no se guarda nada
  const ms = Date.now(), id = "av" + (await sha(k + "|" + txt + "|" + Math.floor(ms / 60_000))).slice(0, 30);
  const r = await f(`${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/rpc/cobro_aviso_entrar`, { method: "POST", headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY, "content-type": "application/json" },
    body: JSON.stringify({ p_hash: await sha(k), p_id: id, p_monto: monto, p_medio: /\bqr\b/i.test(txt) ? "qr" : "bank_transfer", p_fecha: new Date(ms).toISOString() }) });
  if (!r.ok) return R({ error: "no se pudo guardar (" + r.status + ")" }, 500);
  const x = await r.json(); return x === "clave" ? R({ error: "clave inválida" }, 401) : x === "tope" ? R({ error: "demasiados avisos" }, 429) : R({ ok: true, r: x });
}

// ===== index.ts =====
// Punto de entrada de la Edge Function «mpago» (cobros de Mercado Pago: Point y transferencias a alias/CVU) · V27.48 · «Verify JWT» APAGADO.
// Secretos: MP_ACCESS_TOKEN, MP_COMERCIO (y MP_WEBHOOK_SECRET para el aviso). En Mercado Pago Developers → Webhooks: URL = https://<proyecto>.supabase.co/functions/v1/mpago?c=webhook, evento «Pagos».
Deno.serve((req) => { const e = (k: string) => Deno.env.get(k) ?? undefined;
  return manejar(req, { SUPABASE_URL: e("SUPABASE_URL") ?? "", SUPABASE_SERVICE_ROLE_KEY: e("SUPABASE_SERVICE_ROLE_KEY") ?? "", MP_ACCESS_TOKEN: e("MP_ACCESS_TOKEN"), MP_WEBHOOK_SECRET: e("MP_WEBHOOK_SECRET"), MP_COMERCIO: e("MP_COMERCIO") ?? "almacen-rave", CUENTAS: [2, 3, 4, 5].map((n) => ({ n, token: e("MP_ACCESS_TOKEN_" + n) ?? "", secreto: e("MP_WEBHOOK_SECRET_" + n) })) } as Entorno); });
