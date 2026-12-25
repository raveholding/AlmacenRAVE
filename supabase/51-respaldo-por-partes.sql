-- =====================================================================
-- 51-respaldo-por-partes.sql · Los respaldos se arman de a tandas
--  Antes se juntaba todo el comercio en un solo texto (~29 MB, y creciendo) y la base se reinició
--  dos veces haciéndolo (20/12 y 24/12/2026). Ahora se guardan partes de hasta 1.500 registros.
--  Las copias anteriores siguen sirviendo. El archivo que se descarga tiene el mismo formato.
-- Aditivo e idempotente. Requiere 35 y 41b.
-- =====================================================================
create table if not exists public.respaldos_partes (
  respaldo_id bigint not null references public.respaldos(id) on delete cascade,
  parte       int not null,
  filas       int not null,
  sha256      text not null,
  datos       text not null,
  primary key (respaldo_id, parte)
);
do $$ begin alter table public.respaldos_partes alter column datos set compression lz4; exception when others then null; end $$;
alter table public.respaldos_partes enable row level security;
revoke all on public.respaldos_partes from public, anon, authenticated;

create or replace function public.vb_respaldo_hacer(p_comercio uuid, p_tipo text default 'manual')
returns jsonb language plpgsql security definer set search_path = public as $$
declare rid bigint; h timestamptz; t text; n int; k int := 0; tot int := 0; tam bigint := 0; hs text := '';
        uc text := ''; ui text := ''; nc text; ni text;
begin
  select max(actualizado) into h from public.registros where comercio_id = p_comercio;
  insert into public.respaldos(comercio_id, tipo, filas, bytes, sha256, hasta, datos)
  values (p_comercio, p_tipo, 0, 0, '', h, '') returning id into rid;
  loop
    with tanda as (
      select coleccion, id, datos, borrado, actualizado from public.registros
       where comercio_id = p_comercio and (coleccion, id) > (uc, ui)
       order by coleccion, id limit 1500)
    select count(*), string_agg(jsonb_build_object('c',coleccion,'i',id,'d',datos,'b',borrado,'u',actualizado)::text, ',' order by coleccion, id),
           (array_agg(coleccion order by coleccion desc, id desc))[1], (array_agg(id order by coleccion desc, id desc))[1]
      into n, t, nc, ni from tanda;
    exit when n = 0;
    k := k + 1;
    insert into public.respaldos_partes(respaldo_id, parte, filas, sha256, datos)
    values (rid, k, n, encode(extensions.digest(t,'sha256'),'hex'), t);
    hs := hs || encode(extensions.digest(t,'sha256'),'hex');
    tot := tot + n; tam := tam + octet_length(t); uc := nc; ui := ni;
  end loop;
  -- la huella de la copia es la huella de las huellas de sus partes, en orden
  update public.respaldos set filas = tot, bytes = tam, sha256 = encode(extensions.digest(hs,'sha256'),'hex') where id = rid;
  return jsonb_build_object('id', rid, 'filas', tot, 'bytes', tam);
end $$;
revoke all on function public.vb_respaldo_hacer(uuid,text) from public, anon, authenticated;

create or replace function public.vb_respaldo_bajar(p_id bigint)
returns text language plpgsql stable security definer set search_path = public as $$
declare r record;
begin
  select id, comercio_id, creado, datos into r from public.respaldos where id = p_id;
  if not found then return null; end if;
  if not public.vb_es_staff() and coalesce(public.rol_en(r.comercio_id),'') <> 'admin' then return null; end if;
  if r.datos <> '' then return r.datos; end if;   -- copias anteriores, en un solo texto
  return '{"formato": "vb-respaldo-1", "comercio": ' || to_jsonb(r.comercio_id)::text || ', "creado": ' || to_jsonb(r.creado)::text || ', "registros": ['
      || coalesce((select string_agg(datos, ',' order by parte) from public.respaldos_partes where respaldo_id = p_id), '') || ']}';
end $$;
revoke all on function public.vb_respaldo_bajar(bigint) from public, anon;
grant execute on function public.vb_respaldo_bajar(bigint) to authenticated;

-- Registros de una copia, vieja o nueva (uso interno)
create or replace function public.vb_respaldo_filas(p_id bigint)
returns setof jsonb language sql stable security definer set search_path = public as $$
  select e from public.respaldos r, jsonb_array_elements(r.datos::jsonb -> 'registros') e where r.id = p_id and r.datos <> ''
  union all
  select e from public.respaldos_partes p, jsonb_array_elements(('[' || p.datos || ']')::jsonb) e where p.respaldo_id = p_id
$$;
revoke all on function public.vb_respaldo_filas(bigint) from public, anon, authenticated;

create or replace function public.vb_recuperar_fotos(p_respaldo bigint)
returns integer language plpgsql security definer set search_path = public as $$
declare v_com uuid; n integer;
begin
  select comercio_id into v_com from public.respaldos where id = p_respaldo;
  if v_com is null then raise exception 'no existe el respaldo %', p_respaldo; end if;
  with bk as (
    select e ->> 'i' pid, e -> 'd' -> 'img' img
    from public.vb_respaldo_filas(p_respaldo) e
    where e ->> 'c' = 'prod' and length(coalesce(e -> 'd' ->> 'img', '')) > 20
  ), up as (
    update public.registros g
       set datos = g.datos || jsonb_build_object('img', bk.img, 'imgTs', (extract(epoch from clock_timestamp()) * 1000)::bigint),
           actualizado = clock_timestamp(), dispositivo = 'srv-recupera-fotos'
      from bk
     where g.comercio_id = v_com and g.coleccion = 'prod' and g.id = bk.pid
       and not coalesce(g.borrado, false)
       and length(coalesce(g.datos ->> 'img', '')) <= 20
       and coalesce(g.datos ->> 'imgOff', 'false') <> 'true'
    returning g.id
  ), lg as (
    insert into public.fotos_recuperadas (comercio_id, prod_id, respaldo_id)
    select v_com, id, p_respaldo from up on conflict do nothing returning 1
  )
  select count(*) into n from up;
  return n;
end $$;
revoke all on function public.vb_recuperar_fotos(bigint) from public, anon, authenticated;
