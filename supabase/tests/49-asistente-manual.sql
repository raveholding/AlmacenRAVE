-- 49 · asistente: correr sobre la base de pruebas después de 49-asistente.sql
insert into auth.users(id,email) values('00000000-0000-0000-0000-000000000001','a@a.com'),('00000000-0000-0000-0000-000000000002','v@a.com'),('00000000-0000-0000-0000-000000000003','x@x.com') on conflict do nothing;
insert into comercios(id,slug,nombre) values('10000000-0000-0000-0000-000000000001','as-t','Tienda');
insert into miembros(comercio_id,usuario_id,rol,email,nombre) values('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','admin','a@a.com','A'),('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','mostrador','v@a.com','V');
insert into registros(comercio_id,coleccion,id,datos) values('10000000-0000-0000-0000-000000000001','prod','p1','{"name":"COCA","price":1000,"cost":500,"stock":"3.000","menu":true}'),('10000000-0000-0000-0000-000000000001','prod','p2','{"name":"OCULTO","price":1000,"menu":false}'),('10000000-0000-0000-0000-000000000001','cmsg','m1',jsonb_build_object('conv','w1','dir','out','kind','msg','ts',(extract(epoch from now())*1000)::bigint));
select 'config vacia',asis_srv_config('10000000-0000-0000-0000-000000000001',true);
select 'catalogo',asis_srv_catalogo('10000000-0000-0000-0000-000000000001');
select 'libre f,t',asis_srv_libre('10000000-0000-0000-0000-000000000001','w1'),asis_srv_libre('10000000-0000-0000-0000-000000000001','w2');
set request.jwt.claims='{"sub":"00000000-0000-0000-0000-000000000001","email":"a@a.com","role":"authenticated"}';set request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';set role authenticated;
select 'guardar',asis_guardar('10000000-0000-0000-0000-000000000001','{"publico_wa":true,"ia_max_dia":2,"datos":{"nombre":"T<b>","x":"y"},"numeros":[{"numero":"+54 9 387 555-1234","email":"V@a.com"}]}');
select 'correo ajeno (error)',asis_guardar('10000000-0000-0000-0000-000000000001','{"numeros":[{"numero":"5493875551234","email":"x@x.com"}]}');
select 'srv prohibido (error)',asis_srv_catalogo('10000000-0000-0000-0000-000000000001');
select 'tabla prohibida (error)',* from asis_numeros;
set request.jwt.claims='{"sub":"00000000-0000-0000-0000-000000000002","email":"v@a.com","role":"authenticated"}';set request.jwt.claim.sub='00000000-0000-0000-0000-000000000002';
select 'vendedor guarda (error)',asis_guardar('10000000-0000-0000-0000-000000000001','{}');
reset role;set role service_role;
select 'numero',asis_srv_numero('10000000-0000-0000-0000-000000000001','543875551234'),asis_srv_numero('10000000-0000-0000-0000-000000000001','5493879999999');
select 'tope t,t,f',asis_srv_ia('10000000-0000-0000-0000-000000000001'),asis_srv_ia('10000000-0000-0000-0000-000000000001'),asis_srv_ia('10000000-0000-0000-0000-000000000001');
