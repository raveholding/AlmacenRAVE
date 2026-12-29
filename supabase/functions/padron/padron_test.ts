// Pruebas de la función "padron" con base y ARCA SIMULADOS. No prueban contra ARCA real.  deno test --allow-net functions/padron/
import forge from "npm:node-forge@1.3.1";
import * as core from "../arca/core.ts";
import { manejarPadron, parsePersona, type EntornoP } from "./padron.ts";
const ok = (c: unknown, m: string) => { if (!c) throw new Error("FALLA: " + m); };
const COM = "10000000-0000-4000-8000-000000000001", AMB = "produccion";
const env: EntornoP = { SUPABASE_URL: "http://db", SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "svc", ARCA_MASTER_KEY: btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))), ARCA_WSAA_URL_PROD: "http://wsaa", ARCA_PADRON_URL_PROD: "http://padron" };
const par = core.generarCSR({ cuit: "20123456786", razon: "Prueba", alias: "prueba" });
const c = forge.pki.createCertificate(); c.publicKey = forge.pki.setRsaPublicKey(forge.pki.privateKeyFromPem(par.keyPem).n, forge.pki.privateKeyFromPem(par.keyPem).e); c.serialNumber = "01"; c.validity.notBefore = new Date(Date.now() - 864e5); c.validity.notAfter = new Date(Date.now() + 864e7); c.setSubject([{ name: "commonName", value: "x" }]); c.setIssuer([{ name: "commonName", value: "x" }]); c.sign(forge.pki.privateKeyFromPem(par.keyPem), forge.md.sha256.create());
const cert = forge.pki.certificateToPem(c), k = await core.importarLlaveMaestra(env.ARCA_MASTER_KEY!);
const st = { rol: "mostrador" as string | null, tk: [] as any[], logins: 0, noAut: false, yaTA: 0, resp: "", caido: false, tabla: true, cred: { key_enc: await core.sellar(k, par.keyPem, `key|${COM}|${AMB}`), cert }, ultimo: "" };
const sob = (x: string) => `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body>${x}</soap:Body></soap:Envelope>`;
const per = (x: string) => sob(`<ns2:getPersona_v2Response xmlns:ns2="http://a5.soap.ws.server.puc.sr/"><personaReturn>${x}</personaReturn></ns2:getPersona_v2Response>`);
const DOM = "<domicilioFiscal><codPostal>4400</codPostal><descripcionProvincia>SALTA</descripcionProvincia><direccion>CASEROS 123</direccion><localidad>SALTA</localidad></domicilioFiscal>";
const RI = per(`<datosGenerales><tipoPersona>JURIDICA</tipoPersona><razonSocial>LOS ANDES &amp; CIA SRL</razonSocial><estadoClave>ACTIVO</estadoClave>${DOM}</datosGenerales><datosRegimenGeneral><impuesto><idImpuesto>10</idImpuesto><estadoImpuesto>AC</estadoImpuesto></impuesto><impuesto><idImpuesto>30</idImpuesto><estadoImpuesto>AC</estadoImpuesto></impuesto></datosRegimenGeneral>`);
const MO = per(`<datosGenerales><tipoPersona>FISICA</tipoPersona><apellido>PEREZ</apellido><nombre>JUAN</nombre><estadoClave>ACTIVO</estadoClave>${DOM}</datosGenerales><datosMonotributo><categoriaMonotributo><descripcionCategoria>B LOCACIONES DE SERVICIO</descripcionCategoria></categoriaMonotributo></datosMonotributo>`);
const j = (s: number, o: unknown) => new Response(JSON.stringify(o), { status: s });
const f = (async (u: any, i: any) => {
  u = String(u); const b = String(i?.body ?? "");
  if (u.includes("/rpc/arca_quien")) return j(200, { uid: "u", rol: st.rol });
  if (u.includes("/arca_config")) return j(200, [{ cuit: "20123456786" }]);
  if (u.includes("/arca_credenciales")) return j(200, st.cred ? [st.cred] : []);
  if (u.includes("/arca_tickets")) { if (!st.tabla) return j(404, {}); if (i?.method === "POST") { st.tk = [JSON.parse(b)]; return new Response(null, { status: 201 }); } return j(200, st.tk); }
  if (u === "http://wsaa") { if (st.noAut) return new Response(sob("<soap:Fault><faultstring>Computador no autorizado a acceder al servicio</faultstring></soap:Fault>"), { status: 500 }); if (st.yaTA-- > 0) return new Response(sob("<soap:Fault><faultstring>El CEE ya posee un TA valido para el acceso al WSN solicitado</faultstring></soap:Fault>"), { status: 500 });
    st.logins++; const p7 = forge.pkcs7.messageFromAsn1(forge.asn1.fromDer(forge.util.decode64(b.match(/<wsaa:in0>(.*?)<\/wsaa:in0>/)![1]))) as any; const tra = p7.rawCapture.content.value[0].value; ok(JSON.stringify(tra).includes("ws_sr_constancia_inscripcion"), "pide el ticket del padrón");
    const t = `<loginTicketResponse><header><expirationTime>${new Date(Date.now() + 432e5).toISOString()}</expirationTime></header><credentials><token>TOK</token><sign>SIG</sign></credentials></loginTicketResponse>`;
    return new Response(sob(`<loginCmsResponse><loginCmsReturn>${t.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</loginCmsReturn></loginCmsResponse>`)); }
  if (u === "http://padron") { if (st.caido) throw new TypeError("x"); st.ultimo = b; return new Response(st.resp); }
  throw new Error("url " + u);
}) as typeof fetch;
const ll = async (b: any, a = "Bearer a.b.c") => { const r = await manejarPadron(new Request("http://f", { method: "POST", headers: { authorization: a }, body: JSON.stringify({ comercio: COM, ambiente: AMB, ...b }) }), env, f); return { s: r.status, ...(await r.json()) } as any; };

Deno.test("consulta, datos y ticket reutilizado", async () => {
  let r = await ll({ accion: "estado" }); ok(r.listo === true, "estado listo");
  st.resp = RI; r = await ll({ accion: "buscar", cuit: "30-71100001-8" }); const p = r.persona;
  ok(r.s === 200 && p.razon === "LOS ANDES & CIA SRL" && p.cond === "1" && p.tipo === "juridica" && p.domicilio === "CASEROS 123" && p.provincia === "SALTA" && !p.avisos.length, "inscripto " + JSON.stringify(r));
  ok(st.ultimo.includes("<cuitRepresentada>20123456786<") && st.ultimo.includes("<idPersona>30711000018<") && st.ultimo.includes("<token>TOK<"), "pedido correcto");
  st.resp = MO; r = await ll({ accion: "buscar", cuit: "20287654326" }); ok(r.s === 422 || r.persona, "otro"); r = await ll({ accion: "buscar", cuit: "20123456786" });
  ok(r.persona.cond === "6" && r.persona.razon === "PEREZ JUAN" && r.persona.nombre === "JUAN" && r.persona.tipo === "fisica", "monotributo " + JSON.stringify(r)); ok(st.logins === 1, "un solo ingreso a ARCA");
  ok(!JSON.stringify(st.tk).includes("TOK") && !JSON.stringify(r).includes("TOK"), "ticket cifrado y sin secretos en la respuesta");
});
Deno.test("errores claros y permisos", async () => {
  let r = await ll({ accion: "buscar", cuit: "20123456780" }); ok(r.s === 422 && /no es válido/.test(r.error), "cuit malo");
  r = await ll({ accion: "buscar", cuit: "20123456786" }, "x"); ok(r.s === 401, "sin sesión"); st.rol = null; r = await ll({ accion: "buscar", cuit: "20123456786" }); ok(r.s === 403, "ajeno"); st.rol = "repartidor"; r = await ll({ accion: "estado" }); ok(r.s === 403, "rol sin permiso"); st.rol = "admin";
  st.resp = sob("<soap:Fault><faultstring>No existe persona con ese Id</faultstring></soap:Fault>"); r = await ll({ accion: "buscar", cuit: "20123456786" }); ok(r.s === 422 && /no tiene ese CUIT/.test(r.error), "no existe " + r.error);
  st.resp = per("<errorConstancia><apellido>GOMEZ</apellido><nombre>ANA</nombre><error>La clave no registra impuestos activos</error></errorConstancia>"); r = await ll({ accion: "buscar", cuit: "20123456786" }); ok(r.persona.razon === "GOMEZ ANA" && r.persona.cond === "" && r.persona.avisos.length === 2, "constancia con error " + JSON.stringify(r));
  st.caido = true; r = await ll({ accion: "buscar", cuit: "20123456786" }); ok(r.s === 502 && r.reintentable, "ARCA caído"); st.caido = false;
  st.tk = []; st.noAut = true; r = await ll({ accion: "buscar", cuit: "20123456786" }); ok(r.etapa === "autorizar" && /Falta autorizar/.test(r.error), "sin autorizar " + JSON.stringify(r)); st.noAut = false;
  st.yaTA = 1; st.resp = MO; r = await ll({ accion: "buscar", cuit: "20123456786" }); ok(r.s === 200, "espera el ticket en curso " + JSON.stringify(r));
  const cr = st.cred; st.cred = null as any; r = await ll({ accion: "estado" }); ok(r.listo === false, "sin certificado"); st.cred = cr; st.tabla = false; r = await ll({ accion: "estado" }); ok(r.s === 500, "falta el SQL"); st.tabla = true;
});
Deno.test("exento, social e inactivo", () => {
  const g = (x: string, e = "ACTIVO") => per(`<datosGenerales><tipoPersona>JURIDICA</tipoPersona><razonSocial>X</razonSocial><estadoClave>${e}</estadoClave></datosGenerales>${x}`);
  ok(parsePersona(g("<datosRegimenGeneral><impuesto><idImpuesto>32</idImpuesto><estadoImpuesto>AC</estadoImpuesto></impuesto></datosRegimenGeneral>"), "1").cond === "4", "exento 32");
  ok(parsePersona(g("<datosRegimenGeneral><impuesto><idImpuesto>30</idImpuesto><estadoImpuesto>EX</estadoImpuesto></impuesto></datosRegimenGeneral>"), "1").cond === "4", "exento 30");
  ok(parsePersona(g("<datosMonotributo><categoriaMonotributo><descripcionCategoria>MONOTRIBUTO SOCIAL</descripcionCategoria></categoriaMonotributo></datosMonotributo>"), "1").cond === "13", "social");
  ok(/inactivo/.test(parsePersona(g("", "INACTIVO"), "1").avisos[0]), "inactivo");
});
