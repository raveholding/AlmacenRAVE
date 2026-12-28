// Turnos por WhatsApp de punta a punta con Postgres REAL (base rave_t de tests/run.sh + 49 + 54). Como root, con el cluster prendido:
//   node --experimental-transform-types --no-warnings turnos_test.mjs
import * as CAN from "./handler.ts"; import TWN from "./turnos-nucleo.js"; import { spawn, execFileSync } from "node:child_process";
let ok = 0, mal = 0; const chk = (c, m) => { c ? ok++ : mal++; console.log((c ? "OK    " : "FALLA ") + String(m).replace(/\n/g, " / ").slice(0, 170)); };
const sql = (q) => new Promise((si, no) => { const p = spawn("su", ["postgres", "-c", "psql -q -d rave_t -At -v ON_ERROR_STOP=1"]); let o = "", e = ""; p.stdout.on("data", (d) => o += d); p.stderr.on("data", (d) => e += d); p.on("close", (c) => c ? no(new Error(e)) : si(o.trim())); p.stdin.end(q); });
const lit = (v) => v === null || v === undefined ? "null" : "$q$" + (typeof v === "object" ? JSON.stringify(v) : String(v)) + "$q$";
const C = await sql("select id from comercios where slug='comercio-a'"), U = "00000000-0000-0000-0000-00000000000a";
const como = (q, u = U) => sql(`begin; set local role authenticated; select set_config('request.jwt.claims','{"sub":"${u}","email":"a@a.com","role":"authenticated"}',true); ${q}; commit;`);
const rpc = async (n, a) => { if (!/^(tw_srv|asis_srv)/.test(n)) return null; const r = await sql(`set role service_role; select to_jsonb(public.${n}(${Object.entries(a).map(([k, v]) => `${k} => ${lit(v)}`).join(",")}))`); return r ? JSON.parse(r) : null; };
const par = await crypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"]), jwk = await crypto.subtle.exportKey("jwk", par.publicKey);
const ub = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const abrir = async (b) => { const k = await crypto.subtle.decrypt({ name: "RSA-OAEP" }, par.privateKey, ub(b.k)); const a = await crypto.subtle.importKey("raw", k, "AES-GCM", false, ["decrypt"]); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: ub(b.iv) }, a, ub(b.ct)))); };
let sal = [], ent = [], falla = false; const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s });
const f = async (u, o = {}) => { u = String(u); const b = o.body ? JSON.parse(o.body) : {}; const m = /rpc\/(\w+)/.exec(u);
  if (m) { try { return J(await rpc(m[1], b)); } catch (e) { return J({ e: String(e) }, 400); } }
  if (u.includes("graph.facebook.com")) { sal.push({ a: b.to, t: b.text.body }); return J({}); } if (u.includes("/comercios?")) return J([{ id: C }]); if (u.includes("/menus?")) return J([{ clubkey: jwk }]);
  if (u.includes("/crm_entrantes")) { if (falla) return J({}, 500); ent.push(await abrir(b.cifrado)); return J({}, 201); } return J({}, 404); };
const E = { SUPABASE_URL: "https://x.co", SUPABASE_ANON_KEY: "a", SUPABASE_SERVICE_ROLE_KEY: "s", META_APP_SECRET: "m", WA_TOKEN: "w", WA_PHONE_ID: "123456", CANALES_COMERCIO: "comercio-a" }; let mid = 0;
const wa = async (de, text) => { const raw = JSON.stringify({ object: "whatsapp_business_account", entry: [{ changes: [{ value: { contacts: [], messages: [{ from: de, id: "m" + ++mid + de, timestamp: String(Math.floor(Date.now() / 1000)), type: "text", text: { body: text } }] } }] }] });
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("m"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), s = [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(raw)))].map((x) => x.toString(16).padStart(2, "0")).join("");
  await CAN.manejar(new Request("https://x/?c=meta", { method: "POST", headers: { "x-hub-signature-256": "sha256=" + s }, body: raw }), E, f); return sal.filter((x) => x.a === de).at(-1)?.t ?? ""; };
await sql(`delete from tw_agenda; delete from tw_toma; delete from tw_sesion`);
const w = TWN.reloj(Date.now()); const mas = (n) => { const d = new Date(w.day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }; let D = 1; while (["01-01", "12-25"].includes(mas(D).slice(5))) D++; const dia = mas(D), dd = +dia.slice(8) + "/" + +dia.slice(5, 7);
const H = [[540, 1200]], foto = { on: true, v: 1, conf: "conf", ant: 0, dias: 14, max: 2, canc: 0, paso: 30, hor: { 0: H, 1: H, 2: H, 3: H, 4: H, 5: H, 6: H }, sucs: [], svcs: [{ id: "c", n: "Consulta", d: 30 }, { id: "l", n: "Limpieza", d: 30 }], rec: [{ id: "p", n: "Dra. Paz" }], ocu: [["p", dia, 600, 30, "bt1"]], tur: [], hechas: [] };
const pub = (x) => como(`select public.tw_publicar('${C}', ${lit(x)})`);
let m = await wa("5493870000001", "quiero un turno"); chk(m === "" && ent.length === 1, "sin agenda publicada: no contesta y el mensaje queda guardado");
await pub(foto); chk(true, "un usuario del comercio publica la agenda");
let e = ""; try { await como(`select public.tw_publicar('${C}', '{"on":true}')`, "00000000-0000-0000-0000-0000000000ff"); } catch (x) { e = String(x); } chk(/sin permiso/.test(e), "alguien ajeno no puede publicar");
for (const q of [`select * from tw_toma`, `select * from tw_agenda`, `select public.tw_srv_leer('${C}','x')`, `select public.tw_srv_tomar('${C}','{}')`]) { e = ""; try { await como(q); } catch (x) { e = String(x); } chk(/permission denied/.test(e), "cerrado para el navegador: " + q.slice(0, 40)); }
m = await wa("5493870000001", "quiero turno para limpieza"); chk(/1\. /.test(m), m); m = await wa("5493870000001", dd + " a las 10"); chk(/no está libre/.test(m), "10:00 ocupado en el local: " + m);
m = await wa("5493870000001", dd + " a las 11"); chk(/nombre/.test(m), m); m = await wa("5493870000001", "Ana Paz"); chk(/Confirmar/.test(m), m);
m = await wa("5493870000001", "1"); const a1 = ent.at(-1).acc; chk(/confirmado/.test(m) && a1.nom === "Ana Paz" && a1.t === 660 && ent.at(-1).bot === m, "reservó: el turno viaja cifrado con el mensaje");
const t1 = await sql(`select to_jsonb(t) from tw_toma t`); chk(!/Ana|3870000001/.test(t1) && !/Ana Paz/.test(await sql(`select coalesce(jsonb_agg(datos),'[]') from tw_sesion`)), "la tabla de reservas no guarda nombre ni teléfono");
m = await wa("5493870000002", "turno para consulta " + dd + " a las 11"); chk(/no está libre/.test(m), "otro cliente ya no puede tomar ese horario");
m = await wa("5493870000001", "¿cuándo tengo turno?"); chk(/11:00/.test(m), m); m = await wa("5493870000002", "cancelar turno"); chk(/No encuentro/.test(m), "otro número no ve ni cancela turnos ajenos");
await wa("5493870000001", "cambiar turno " + dd + " a las 12"); m = await wa("5493870000001", "si"); chk(/cambié/.test(m) && ent.at(-1).acc.k === "cambio", m);
m = await wa("5493870000003", "turno consulta " + dd + " a las 11"); chk(/nombre/.test(m), "el horario anterior quedó libre");
// la agenda del sistema ya lo incorporó
await pub({ ...foto, ocu: [...foto.ocu, ["p", dia, 720, 30, a1.tid]], tur: [{ id: a1.tid, k: a1.cl, c: a1.c, day: dia, t: 720, dur: 30, svc: "l", rec: "p", st: "conf" }], hechas: [a1.id, ent.at(-2)?.acc?.id, ...ent.filter((x) => x.acc).map((x) => x.acc.id)].filter(Boolean) });
m = await wa("5493870000001", "mis turnos"); chk((m.match(/•/g) ?? []).length === 1 && /12:00/.test(m), "no se duplica cuando el sistema lo pasa a su agenda");
await wa("5493870000001", "cancelar turno"); m = await wa("5493870000001", "1"); chk(/cancelé/.test(m) && ent.at(-1).acc.k === "baja", m); m = await wa("5493870000001", "mis turnos"); chk(/No tengo/.test(m), "cancelado: ya no figura");
// diez clientes a la vez por el mismo lugar
const T = Array.from({ length: 10 }, (_, i) => "54938711100" + String(i).padStart(2, "0")); for (const t of T) { await wa(t, "turno consulta " + dd + " a las 16"); await wa(t, "Cliente Prueba"); }
sal = []; await Promise.all(T.map((t) => wa(t, "1"))); const g = sal.filter((x) => /confirmado/.test(x.t)).length, p = sal.filter((x) => /Justo se ocupó/.test(x.t)).length; chk(g === 1 && p === 9, `10 a la vez por el mismo horario: ${g} lo consigue y a ${p} les ofrece otro`);
chk(await sql(`select count(*) from tw_toma where dia='${dia}' and t=960`) === "1", "una sola reserva en la base");
// si no se puede guardar el mensaje, no confirma y libera el lugar
const z = "5493872220000"; await wa(z, "turno consulta " + dd + " a las 18"); await wa(z, "Zoe Ruiz"); falla = true; m = await wa(z, "1"); falla = false; chk(/No pude registrar/.test(m) && await sql(`select count(*) from tw_toma where t=1080`) === "0", "si falla el guardado no confirma y libera el horario");
// clases con cupo
await sql(`delete from tw_toma; delete from tw_sesion`); const k = (t) => TWN.clave(t, C); const S = ["5493873330001", "5493873330002", "5493873330003"];
await pub({ on: true, conf: "conf", ant: 0, dias: 14, max: 2, canc: 0, hor: {}, sucs: [], svcs: [{ id: "Yoga", n: "Yoga", d: 60 }, { id: "Funcional", n: "Funcional", d: 60 }], rec: [], ocu: [], tur: [], hechas: [], soc: S.map(k), clases: [{ id: "y|" + dia, svc: "Yoga", day: dia, t: 1140, cap: 10, n: 8 }] });
m = await wa("5493879990000", "reservar yoga"); chk(/socios/.test(m), "clases: sólo socios"); const R = []; for (const s of S) { m = await wa(s, "quiero reservar yoga"); R.push(m); if (/1\. /.test(m)) { await wa(s, "1"); m = await wa(s, "Soc Io"); if (!/confirmad/.test(m)) m = await wa(s, "1"); R[R.length - 1] = m; } }
chk(/confirmado/.test(R[0]) && /confirmado/.test(R[1]) && !/confirmado/.test(R[2]), "clase con 2 lugares: entran 2 y el tercero no"); chk((await sql(`select count(*) from tw_toma`)) === "2", "cupo respetado en la base");
await pub({ on: false }); m = (sal = [], await wa("5493870000009", "quiero un turno")); chk(m === "", "apagado: no contesta");
await sql(`delete from tw_agenda; delete from tw_toma; delete from tw_sesion`); console.log(`${ok} OK / ${mal} FALLAN`); process.exit(mal ? 1 : 0);
