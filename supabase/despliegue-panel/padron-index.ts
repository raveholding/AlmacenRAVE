// GENERADO con bundle_padron.py: no editar a mano.
import forge from "npm:node-forge@1.3.1";
import { XMLParser } from "npm:fast-xml-parser@4.5.0";
// ===== core.ts =====
namespace core {
// SISTEMA RAVE · Facturación electrónica ARCA — lógica pura (sin red, sin base de datos).
// La usan index.ts (producción) y los tests. Nada de acá toca secretos: reciben y devuelven valores.
//
// Servicios de ARCA que usa: WSAA (autenticación) y WSFEv1 (factura electrónica, mercado interno).
// Todo lo que depende de documentos de ARCA y no pudo comprobarse acá va marcado [VERIFICAR].

// ---------------------------------------------------------------- URLs
// [VERIFICAR] Direcciones públicas de ARCA (ex AFIP). Se pueden pisar con variables de entorno
// (ARCA_WSAA_URL_HOMO, ARCA_WSAA_URL_PROD, ARCA_WSFE_URL_HOMO, ARCA_WSFE_URL_PROD) si cambian.
export const URLS_DEFECTO = {
  homologacion: {
    wsaa: "https://wsaahomo.afip.gov.ar/ws/services/LoginCms",
    wsfe: "https://wswhomo.afip.gov.ar/wsfev1/service.asmx",
  },
  produccion: {
    wsaa: "https://wsaa.afip.gov.ar/ws/services/LoginCms",
    wsfe: "https://servicios1.afip.gov.ar/wsfev1/service.asmx",
  },
} as const;
// [VERIFICAR] formato y dirección del QR fiscal (RG 4892): se confirma en la documentación de ARCA.
export const QR_BASE_DEFECTO = "https://www.afip.gob.ar/fe/qr/?p=";
export const WSFE_NS = "http://ar.gov.afip.dif.FEV1/";

// ---------------------------------------------------------------- CUIT
export function cuitOk(c: string): boolean {
  const d = String(c ?? "").replace(/\D/g, "");
  if (d.length !== 11 || !/^(20|23|24|25|26|27|30|33|34)/.test(d)) return false;
  const w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let s = 0;
  for (let i = 0; i < 10; i++) s += Number(d[i]) * w[i];
  const r = 11 - (s % 11);
  const v = r === 11 ? 0 : r === 10 ? 9 : r;
  return v === Number(d[10]);
}

// ---------------------------------------------------------------- Cifrado de lo que se guarda (AES-256-GCM)
export async function importarLlaveMaestra(b64: string): Promise<CryptoKey> {
  const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  if (raw.length !== 32) throw new Error("ARCA_MASTER_KEY debe ser de 32 bytes en base64");
  return await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function sellar(k: CryptoKey, texto: string, aad: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(aad) }, k, new TextEncoder().encode(texto)));
  return "v1." + b64(iv) + "." + b64(ct);
}
export async function abrir(k: CryptoKey, sobre: string, aad: string): Promise<string> {
  const [v, iv, ct] = sobre.split(".");
  if (v !== "v1" || !iv || !ct) throw new Error("formato de sobre inválido");
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv), additionalData: new TextEncoder().encode(aad) }, k, unb64(ct));
  return new TextDecoder().decode(pt);
}

// ---------------------------------------------------------------- Clave + CSR
export interface ParCSR { keyPem: string; csrPem: string }
export function generarCSR(o: { cuit: string; razon: string; alias: string }): ParCSR {
  if (!cuitOk(o.cuit)) throw new Error("CUIT inválido");
  if (!/^[A-Za-z0-9_-]{3,30}$/.test(o.alias)) throw new Error("alias inválido (sin espacios)");
  // ASCII simple: sin tildes ni signos que rompan el nombre distinguido del CSR
  const razon = o.razon.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 .&()'-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 64);
  if (razon.length < 2) throw new Error("razón social inválida");
  const keys = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
  const csr = forge.pki.createCertificationRequest();
  csr.publicKey = keys.publicKey;
  csr.setSubject([
    { name: "countryName", value: "AR" },
    { name: "organizationName", value: razon },
    { name: "commonName", value: o.alias },
    { name: "serialNumber", value: "CUIT " + o.cuit.replace(/\D/g, "") },
  ]);
  csr.sign(keys.privateKey, forge.md.sha256.create());
  if (!csr.verify()) throw new Error("no se pudo firmar el CSR");
  return { keyPem: forge.pki.privateKeyToPem(keys.privateKey), csrPem: forge.pki.certificationRequestToPem(csr) };
}

export interface InfoCert { ok: boolean; error?: string; vence?: string; desde?: string; sujeto?: string }
/** El .crt de ARCA tiene que corresponder a LA clave del sistema, estar vigente y no ser otra cosa. */
export function verificarCert(certPem: string, keyPem: string, ahora = new Date()): InfoCert {
  let cert: forge.pki.Certificate;
  try {
    if (!/-----BEGIN CERTIFICATE-----/.test(certPem)) return { ok: false, error: "No parece un certificado .crt (PEM)." };
    cert = forge.pki.certificateFromPem(certPem);
  } catch (_e) {
    return { ok: false, error: "No se pudo leer el certificado." };
  }
  let priv: forge.pki.rsa.PrivateKey;
  try { priv = forge.pki.privateKeyFromPem(keyPem) as forge.pki.rsa.PrivateKey; } catch (_e) { return { ok: false, error: "La clave privada del sistema no se pudo leer." }; }
  const pub = cert.publicKey as forge.pki.rsa.PublicKey;
  if (!pub.n || pub.n.compareTo(priv.n) !== 0 || pub.e.compareTo(priv.e) !== 0) {
    return { ok: false, error: "Este certificado NO corresponde a la clave generada en el sistema (¿lo pediste con otro CSR?)." };
  }
  const vence = cert.validity.notAfter, desde = cert.validity.notBefore;
  if (vence.getTime() < ahora.getTime()) return { ok: false, error: "El certificado está vencido.", vence: vence.toISOString() };
  if (desde.getTime() > ahora.getTime() + 5 * 60_000) return { ok: false, error: "El certificado todavía no es válido.", desde: desde.toISOString() };
  const cn = cert.subject.getField("CN");
  return { ok: true, vence: vence.toISOString(), desde: desde.toISOString(), sujeto: cn ? String(cn.value) : "" };
}

// ---------------------------------------------------------------- WSAA
const fmtAR = (d: Date) => {
  // ISO con offset -03:00 (Argentina no tiene horario de verano)
  const t = new Date(d.getTime() - 3 * 3600_000);
  return t.toISOString().replace("Z", "").replace(/\.\d+$/, "") + "-03:00";
};
export function armarTRA(servicio: string, ahora = new Date(), id = Math.floor(ahora.getTime() / 1000)): string {
  const gen = new Date(ahora.getTime() - 10 * 60_000), exp = new Date(ahora.getTime() + 10 * 60_000);
  return `<?xml version="1.0" encoding="UTF-8"?><loginTicketRequest version="1.0"><header><uniqueId>${id}</uniqueId><generationTime>${fmtAR(gen)}</generationTime><expirationTime>${fmtAR(exp)}</expirationTime></header><service>${servicio}</service></loginTicketRequest>`;
}
/** CMS (PKCS#7 SignedData, SHA-256, contenido incluido) en base64, como pide LoginCms. */
export function firmarCMS(tra: string, certPem: string, keyPem: string): string {
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(tra, "utf8");
  const cert = forge.pki.certificateFromPem(certPem);
  p7.addCertificate(cert);
  p7.addSigner({
    key: forge.pki.privateKeyFromPem(keyPem),
    certificate: cert,
    digestAlgorithm: forge.pki.oids.sha256,
    authenticatedAttributes: [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest },
      { type: forge.pki.oids.signingTime, value: new Date() as unknown as string },
    ],
  });
  p7.sign();
  return forge.util.encode64(forge.asn1.toDer(p7.toAsn1()).getBytes());
}
export function soapWsaa(cmsB64: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wsaa="http://wsaa.view.sua.dvadac.desein.afip.gov"><soapenv:Header/><soapenv:Body><wsaa:loginCms><wsaa:in0>${cmsB64}</wsaa:in0></wsaa:loginCms></soapenv:Body></soapenv:Envelope>`;
}

const parser = new XMLParser({ ignoreAttributes: true, removeNSPrefix: true, parseTagValue: false, trimValues: true });
export const parseXml = (x: string) => parser.parse(x);
const arr = <T>(v: T | T[] | undefined): T[] => v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];

export interface TA { token: string; sign: string; vence: string }
export function parseWsaa(xml: string): TA {
  const j = parseXml(xml);
  const body = j?.Envelope?.Body;
  if (body?.Fault) throw new ErrorArca("WSAA: " + String(body.Fault.faultstring ?? "error").slice(0, 200), "wsaa");
  const inner = body?.loginCmsResponse?.loginCmsReturn;
  if (!inner) throw new ErrorArca("WSAA: respuesta inesperada", "wsaa");
  const t = parseXml(String(inner)); // el ticket viene como XML escapado dentro de la respuesta
  const cred = t?.loginTicketResponse?.credentials;
  const exp = t?.loginTicketResponse?.header?.expirationTime;
  if (!cred?.token || !cred?.sign || !exp) throw new ErrorArca("WSAA: ticket incompleto", "wsaa");
  return { token: String(cred.token), sign: String(cred.sign), vence: new Date(String(exp)).toISOString() };
}

export class ErrorArca extends Error {
  constructor(msg: string, public etapa: string, public reintentable = false, public codigo?: string) { super(msg); }
}

// ---------------------------------------------------------------- Comprobantes
export const TIPOS = { FA: 1, NDA: 2, NCA: 3, FB: 6, NDB: 7, NCB: 8, FC: 11, NDC: 12, NCC: 13 } as const;
export const ALIC_ID: Record<string, number> = { "0": 3, "10.5": 4, "21": 5, "27": 6, "5": 8, "2.5": 9 };
const COND_RECEPTOR_A = new Set([1, 6, 13, 16]); // RI, Monotributo, Monotributo Social, Monotributista Trabajador Independiente Promovido

export type CondEmisor = "RI" | "MONO" | "EXENTO";
export interface Receptor { docTipo: number; docNro: string; condIva: number; nombre?: string }
export function receptorFinal(): Receptor { return { docTipo: 99, docNro: "0", condIva: 5, nombre: "Consumidor final" }; }

export function validarReceptor(r: Receptor): string | null {
  if (![80, 86, 96, 99].includes(r.docTipo)) return "Tipo de documento del receptor no soportado (CUIT 80, CUIL 86, DNI 96, consumidor final 99).";
  const n = String(r.docNro ?? "").replace(/\D/g, "");
  if (r.docTipo === 99) { if (n !== "0" && n !== "") return "Consumidor final sin identificar: documento 0."; return null; }
  if ((r.docTipo === 80 || r.docTipo === 86) && !cuitOk(n)) return "El CUIT/CUIL del receptor no es válido.";
  if (r.docTipo === 96 && !/^\d{6,9}$/.test(n)) return "El DNI del receptor no es válido.";
  if (!Number.isInteger(r.condIva) || r.condIva < 1 || r.condIva > 20) return "Falta la condición frente al IVA del receptor.";
  return null;
}

/** Tipo de comprobante según quién emite y a quién. */
export function elegirTipo(emisor: CondEmisor, r: Receptor, nota: "factura" | "nc" | "nd" = "factura"): number {
  if (emisor === "EXENTO") throw new ErrorArca("Emisor IVA Exento: todavía no soportado en esta versión (consultá con tu contador qué comprobante corresponde) [VERIFICAR].", "datos");
  let base: "A" | "B" | "C";
  if (emisor === "MONO") base = "C";
  else base = COND_RECEPTOR_A.has(r.condIva) ? "A" : "B";
  const m = { A: [1, 2, 3], B: [6, 7, 8], C: [11, 12, 13] }[base];
  return nota === "factura" ? m[0] : nota === "nd" ? m[1] : m[2];
}
export const letraDe = (tipo: number) => ([1, 2, 3].includes(tipo) ? "A" : [6, 7, 8].includes(tipo) ? "B" : "C");
export const esNC = (tipo: number) => [3, 8, 13].includes(tipo);

/** pa = recargo (+) o descuento (−) por medio de pago repartido en el renglón · amt = importe ya calculado (nota de crédito parcial). */
export interface Item { qty: number; price: number; disc?: number; iva?: number; pa?: number; amt?: number }
/** Los renglones de la venta tal como los necesita el cálculo de importes. */
export const itemsDe = (v: { items?: unknown[] }): Item[] => ((v.items ?? []) as Item[]).map((i) => ({ qty: Number(i.qty), price: Number(i.price), disc: Number(i.disc ?? 0), pa: Math.round(Number(i.pa ?? 0)) || 0, iva: i.iva }));
export const importeLinea = (i: Item): number => i.amt ?? Math.round(Number(i.qty) * Number(i.price)) - Math.round(Number(i.disc ?? 0)) + (i.pa ?? 0);
export interface Importes {
  total: number; neto: number; iva: number; opEx: number;
  ivaDet: { id: number; base: number; importe: number; alic: number }[];
}
/** Todo en centavos enteros. Los precios de góndola ya incluyen IVA: se discrimina sin perder un centavo. */
export function calcularImportes(items: Item[], emisor: CondEmisor, alicDefecto: number): Importes {
  if (!items.length) throw new ErrorArca("La venta no tiene ítems.", "datos");
  const grupos = new Map<string, number>();
  let total = 0;
  for (const it of items) {
    const qty = Number(it.qty), price = Number(it.price), disc = Math.round(Number(it.disc ?? 0));
    if (!(qty > 0) || !Number.isFinite(qty) || !Number.isInteger(price) || price <= 0 || disc < 0) throw new ErrorArca("Ítem inválido (cantidad/precio).", "datos");
    const linea = importeLinea(it);
    if (!Number.isInteger(linea)) throw new ErrorArca("Ítem inválido (importe).", "datos");
    if (linea <= 0) throw new ErrorArca("Ítem con importe cero o negativo.", "datos");
    total += linea;
    const a = String(it.iva ?? alicDefecto);
    if (!(a in ALIC_ID)) throw new ErrorArca("Alícuota de IVA no soportada: " + a, "datos");
    grupos.set(a, (grupos.get(a) ?? 0) + linea);
  }
  if (emisor === "MONO" || emisor === "EXENTO") {
    return { total, neto: total, iva: 0, opEx: 0, ivaDet: [] }; // Factura C: no se discrimina IVA
  }
  const ivaDet: Importes["ivaDet"] = [];
  let neto = 0, iva = 0;
  for (const [a, bruto] of [...grupos.entries()].sort((x, y) => Number(x[0]) - Number(y[0]))) {
    const alic = Number(a);
    const n = Math.round(bruto / (1 + alic / 100));
    const i = bruto - n; // el IVA es la diferencia: neto + IVA = bruto exacto
    ivaDet.push({ id: ALIC_ID[a], base: n, importe: i, alic });
    neto += n; iva += i;
  }
  return { total, neto, iva, opEx: 0, ivaDet };
}

const imp = (c: number) => (c / 100).toFixed(2);
const esc = (s: string) => String(s).replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]!));
export const yyyymmdd = (d: Date) => new Date(d.getTime() - 3 * 3600_000).toISOString().slice(0, 10).replace(/-/g, "");
export const fechaAR = (d: Date) => new Date(d.getTime() - 3 * 3600_000).toISOString().slice(0, 10);

export interface Auth { token: string; sign: string; cuit: string }
const authXml = (a: Auth) => `<Auth><Token>${esc(a.token)}</Token><Sign>${esc(a.sign)}</Sign><Cuit>${esc(a.cuit)}</Cuit></Auth>`;
const sobre = (cuerpo: string) => `<?xml version="1.0" encoding="utf-8"?><soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body>${cuerpo}</soap:Body></soap:Envelope>`;
export const soapAction = (op: string) => `"${WSFE_NS}${op}"`;

export const xmlDummy = () => sobre(`<FEDummy xmlns="${WSFE_NS}"/>`);
export const xmlUltimo = (a: Auth, pto: number, tipo: number) =>
  sobre(`<FECompUltimoAutorizado xmlns="${WSFE_NS}">${authXml(a)}<PtoVta>${pto}</PtoVta><CbteTipo>${tipo}</CbteTipo></FECompUltimoAutorizado>`);
export const xmlConsultar = (a: Auth, pto: number, tipo: number, nro: number) =>
  sobre(`<FECompConsultar xmlns="${WSFE_NS}">${authXml(a)}<FeCompConsReq><CbteTipo>${tipo}</CbteTipo><CbteNro>${nro}</CbteNro><PtoVta>${pto}</PtoVta></FeCompConsReq></FECompConsultar>`);
export const xmlCondIvaReceptor = (a: Auth) =>
  sobre(`<FEParamGetCondicionIvaReceptor xmlns="${WSFE_NS}">${authXml(a)}</FEParamGetCondicionIvaReceptor>`);

export interface SolicitudCAE {
  pto: number; tipo: number; numero: number; fecha: string /* yyyymmdd */;
  receptor: Receptor; importes: Importes;
  asociado?: { tipo: number; pto: number; nro: number; cuit?: string; fecha?: string };
}
/** [VERIFICAR contra el WSDL de homologación] el orden de los elementos de FECAEDetRequest. */
export function xmlSolicitar(a: Auth, s: SolicitudCAE): string {
  const r = s.receptor, im = s.importes;
  const docNro = r.docTipo === 99 ? "0" : String(r.docNro).replace(/\D/g, "");
  let det = `<Concepto>1</Concepto><DocTipo>${r.docTipo}</DocTipo><DocNro>${docNro}</DocNro><CbteDesde>${s.numero}</CbteDesde><CbteHasta>${s.numero}</CbteHasta><CbteFch>${s.fecha}</CbteFch>` +
    `<ImpTotal>${imp(im.total)}</ImpTotal><ImpTotConc>0.00</ImpTotConc><ImpNeto>${imp(im.neto)}</ImpNeto><ImpOpEx>${imp(im.opEx)}</ImpOpEx><ImpTrib>0.00</ImpTrib><ImpIVA>${imp(im.iva)}</ImpIVA>` +
    `<MonId>PES</MonId><MonCotiz>1</MonCotiz><CondicionIVAReceptorId>${r.condIva}</CondicionIVAReceptorId>`;
  if (s.asociado) {
    const c = s.asociado;
    det += `<CbtesAsoc><CbteAsoc><Tipo>${c.tipo}</Tipo><PtoVta>${c.pto}</PtoVta><Nro>${c.nro}</Nro>${c.cuit ? `<Cuit>${esc(c.cuit)}</Cuit>` : ""}${c.fecha ? `<CbteFch>${c.fecha}</CbteFch>` : ""}</CbteAsoc></CbtesAsoc>`;
  }
  if (im.ivaDet.length) {
    det += `<Iva>${im.ivaDet.map((x) => `<AlicIva><Id>${x.id}</Id><BaseImp>${imp(x.base)}</BaseImp><Importe>${imp(x.importe)}</Importe></AlicIva>`).join("")}</Iva>`;
  }
  return sobre(`<FECAESolicitar xmlns="${WSFE_NS}">${authXml(a)}<FeCAEReq><FeCabReq><CantReg>1</CantReg><PtoVta>${s.pto}</PtoVta><CbteTipo>${s.tipo}</CbteTipo></FeCabReq><FeDetReq><FECAEDetRequest>${det}</FECAEDetRequest></FeDetReq></FeCAEReq></FECAESolicitar>`);
}

// ---------------------------------------------------------------- Respuestas
export interface Msg { code: string; msg: string }
const msgs = (n: unknown, k: string): Msg[] => arr<Record<string, unknown>>(n as never).map((x) => ({ code: String(x?.Code ?? ""), msg: String(x?.Msg ?? "") }));
function cuerpoWsfe(xml: string, op: string): Record<string, unknown> {
  const j = parseXml(xml);
  const body = j?.Envelope?.Body;
  if (body?.Fault) throw new ErrorArca("WSFE: " + String(body.Fault.faultstring ?? "error").slice(0, 200), "wsfe", true);
  const r = body?.[op + "Response"]?.[op + "Result"];
  if (r === undefined) throw new ErrorArca("WSFE: respuesta inesperada (" + op + ")", "wsfe", true);
  return r as Record<string, unknown>;
}
export function erroresTop(r: Record<string, unknown>): Msg[] { return msgs(arr((r as never as { Errors?: { Err?: unknown } }).Errors?.Err), "Err"); }
export function parseDummy(xml: string) {
  const r = cuerpoWsfe(xml, "FEDummy") as Record<string, string>;
  return { app: r.AppServer, db: r.DbServer, auth: r.AuthServer, ok: r.AppServer === "OK" && r.DbServer === "OK" && r.AuthServer === "OK" };
}
export function parseUltimo(xml: string): number {
  const r = cuerpoWsfe(xml, "FECompUltimoAutorizado") as Record<string, unknown>;
  const e = erroresTop(r);
  if (e.length) throw new ErrorArca("ARCA: " + e.map((x) => `${x.code} ${x.msg}`).join(" · "), "wsfe", false, e[0].code);
  const n = Number(r.CbteNro);
  if (!Number.isInteger(n) || n < 0) throw new ErrorArca("ARCA: número de comprobante inválido", "wsfe", true);
  return n;
}
export interface ResultadoCAE {
  resultado: "A" | "R" | "P" | "";
  cae?: string; caeVto?: string; numero?: number; observaciones: Msg[]; errores: Msg[]; reproceso?: string;
}
export function parseSolicitar(xml: string): ResultadoCAE {
  const r = cuerpoWsfe(xml, "FECAESolicitar") as Record<string, unknown>;
  const errores = erroresTop(r);
  const cab = (r.FeCabResp ?? {}) as Record<string, string>;
  const det = arr<Record<string, unknown>>((r.FeDetResp as { FECAEDetResponse?: unknown } | undefined)?.FECAEDetResponse as never)[0] ?? {};
  const obs = msgs(arr((det as { Observaciones?: { Obs?: unknown } }).Observaciones?.Obs), "Obs");
  const res = String(det.Resultado ?? cab.Resultado ?? "") as ResultadoCAE["resultado"];
  const cae = det.CAE ? String(det.CAE) : undefined;
  const vto = det.CAEFchVto ? String(det.CAEFchVto) : undefined;
  return {
    resultado: res, cae: cae && /^\d{14}$/.test(cae) ? cae : undefined,
    caeVto: vto && /^\d{8}$/.test(vto) ? `${vto.slice(0, 4)}-${vto.slice(4, 6)}-${vto.slice(6, 8)}` : undefined,
    numero: det.CbteDesde ? Number(det.CbteDesde) : undefined, observaciones: obs, errores, reproceso: cab.Reproceso,
  };
}
export interface Consultado { existe: boolean; cae?: string; caeVto?: string; total?: number; docNro?: string; fecha?: string; resultado?: string }
export function parseConsultar(xml: string): Consultado {
  const r = cuerpoWsfe(xml, "FECompConsultar") as Record<string, unknown>;
  const g = (r.ResultGet ?? null) as Record<string, string> | null;
  if (!g) return { existe: false };
  const vto = g.CAEFchVto ?? g.FchVto;
  return {
    existe: true, cae: g.CodAutorizacion, caeVto: vto && /^\d{8}$/.test(vto) ? `${vto.slice(0, 4)}-${vto.slice(4, 6)}-${vto.slice(6, 8)}` : undefined,
    total: g.ImpTotal !== undefined ? Math.round(Number(g.ImpTotal) * 100) : undefined, docNro: g.DocNro, fecha: g.CbteFch, resultado: g.Resultado,
  };
}
export function parseCondIvaReceptor(xml: string): { id: number; desc: string }[] {
  const r = cuerpoWsfe(xml, "FEParamGetCondicionIvaReceptor") as Record<string, unknown>;
  return arr<Record<string, unknown>>((r.ResultGet as { CondicionIvaReceptor?: unknown } | undefined)?.CondicionIvaReceptor as never)
    .map((x) => ({ id: Number(x.Id), desc: String(x.Desc ?? "") }));
}

// ---------------------------------------------------------------- QR fiscal (RG 4892) [VERIFICAR formato]
export function datosQR(o: { fecha: string; cuit: string; pto: number; tipo: number; nro: number; total: number; receptor: Receptor; cae: string }) {
  return {
    ver: 1, fecha: o.fecha, cuit: Number(o.cuit), ptoVta: o.pto, tipoCmp: o.tipo, nroCmp: o.nro,
    importe: Number((o.total / 100).toFixed(2)), moneda: "PES", ctz: 1, tipoDocRec: o.receptor.docTipo,
    nroDocRec: Number(String(o.receptor.docNro).replace(/\D/g, "") || 0), tipoCodAut: "E", codAut: Number(o.cae),
  };
}
export function urlQR(d: ReturnType<typeof datosQR>, base = QR_BASE_DEFECTO): string {
  return base + btoa(JSON.stringify(d));
}

// ---------------------------------------------------------------- Mensajes entendibles para el comerciante
export function mensajeHumano(res: ResultadoCAE): string {
  const todos = [...res.errores, ...res.observaciones];
  if (!todos.length) return res.resultado === "R" ? "ARCA rechazó el comprobante sin dar motivo." : "";
  return todos.map((m) => `${m.code ? m.code + ": " : ""}${m.msg}`).join(" · ").slice(0, 400);
}

}
// ===== padron.ts =====
// SISTEMA VB · Datos de un CUIT desde ARCA (servicio «ws_sr_constancia_inscripcion», método getPersona_v2) · V29.36
// Aparte de la función "arca" a propósito: la que emite facturas no se toca. Usa el MISMO certificado ya cargado.
// El certificado tiene que tener autorizado el servicio «Consulta de constancia de inscripción» en ARCA.
const ErrorArca = core.ErrorArca;

const SERVICIO = "ws_sr_constancia_inscripcion";
const NS = "http://a5.soap.ws.server.puc.sr/";
const URLS = {
  homologacion: "https://awshomo.afip.gov.ar/sr-padron/webservices/personaServiceA5",
  produccion: "https://aws.afip.gov.ar/sr-padron/webservices/personaServiceA5",
} as const;
type Amb = keyof typeof URLS;
interface EntornoP {
  SUPABASE_URL: string; SUPABASE_ANON_KEY: string; SUPABASE_SERVICE_ROLE_KEY: string; ARCA_MASTER_KEY?: string; ALLOWED_ORIGINS?: string;
  ARCA_WSAA_URL_HOMO?: string; ARCA_WSAA_URL_PROD?: string; ARCA_PADRON_URL_HOMO?: string; ARCA_PADRON_URL_PROD?: string;
}
type F = typeof fetch;
const AYUDA = "Falta autorizar en ARCA el servicio «Consulta de constancia de inscripción» para el certificado del sistema.";
const esc = (s: string) => String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
const lista = (v: unknown): Record<string, unknown>[] => v === undefined || v === null || v === "" ? [] : (Array.isArray(v) ? v : [v]) as Record<string, unknown>[];
const t = (v: unknown, n = 120) => typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim().slice(0, n) : "";

function xmlPersona(a: { token: string; sign: string; cuit: string }, cuit: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:a5="${NS}"><soapenv:Header/><soapenv:Body><a5:getPersona_v2><token>${esc(a.token)}</token><sign>${esc(a.sign)}</sign><cuitRepresentada>${esc(a.cuit)}</cuitRepresentada><idPersona>${esc(cuit)}</idPersona></a5:getPersona_v2></soapenv:Body></soapenv:Envelope>`;
}

interface Persona {
  cuit: string; tipo: "fisica" | "juridica" | ""; nombre: string; apellido: string; razon: string;
  cond: "" | "1" | "4" | "6" | "13"; categoria: string; activa: boolean;
  domicilio: string; localidad: string; provincia: string; cp: string; avisos: string[];
}
/** Pasa la respuesta de ARCA a lo que usa la ficha. cond: 1 inscripto · 4 exento · 6 monotributo · 13 monotributo social · "" sin definir. */
function parsePersona(xml: string, cuit: string): Persona {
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
async function manejarPadron(req: Request, env: EntornoP, f: F = fetch, ahora: () => Date = () => new Date()): Promise<Response> {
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

// ===== index.ts =====
// Punto de entrada de la Edge Function "padron" (Supabase / Deno). Usa el secreto ARCA_MASTER_KEY que ya existe para "arca".
Deno.serve((req) => {
  const e = (k: string) => Deno.env.get(k) ?? undefined;
  const env: EntornoP = {
    SUPABASE_URL: e("SUPABASE_URL") ?? "", SUPABASE_ANON_KEY: e("SUPABASE_ANON_KEY") ?? "", SUPABASE_SERVICE_ROLE_KEY: e("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    ARCA_MASTER_KEY: e("ARCA_MASTER_KEY"), ALLOWED_ORIGINS: e("ALLOWED_ORIGINS"), ARCA_WSAA_URL_HOMO: e("ARCA_WSAA_URL_HOMO"), ARCA_WSAA_URL_PROD: e("ARCA_WSAA_URL_PROD"),
    ARCA_PADRON_URL_HOMO: e("ARCA_PADRON_URL_HOMO"), ARCA_PADRON_URL_PROD: e("ARCA_PADRON_URL_PROD"),
  };
  return manejarPadron(req, env);
});
