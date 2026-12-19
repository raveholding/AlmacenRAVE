-- =====================================================================
-- 41b-recuperar-fotos.sql · V27.75 · se corre UNA vez, con autorización del dueño
-- Devuelve la foto a los productos que la perdieron, tomándola del respaldo diario más nuevo que la tenga.
-- Sólo completa img (y pone imgTs = ahora para que todos los equipos la bajen); no toca precio, stock ni nada más.
-- Cada foto recuperada queda anotada en public.fotos_recuperadas (producto, respaldo, fecha).
-- Uso: select public.vb_recuperar_fotos(<id de respaldo>);  -- del más nuevo al más viejo
-- =====================================================================
create table if not exists public.fotos_recuperadas (
  comercio_id uuid not null,
  prod_id text not null,
  respaldo_id bigint not null,
  recuperado timestamptz not null default now(),
  primary key (comercio_id, prod_id)
);
alter table public.fotos_recuperadas enable row level security;
revoke all on public.fotos_recuperadas from anon, authenticated;

create or replace function public.vb_recuperar_fotos(p_respaldo bigint) returns integer
language plpgsql security definer set search_path = public as $$
declare v_com uuid; n integer;
begin
  select comercio_id into v_com from public.respaldos where id = p_respaldo;
  if v_com is null then raise exception 'no existe el respaldo %', p_respaldo; end if;
  with bk as (
    select e ->> 'i' pid, e -> 'd' -> 'img' img
    from public.respaldos r, jsonb_array_elements(r.datos::jsonb -> 'registros') e
    where r.id = p_respaldo and e ->> 'c' = 'prod' and length(coalesce(e -> 'd' ->> 'img', '')) > 20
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
