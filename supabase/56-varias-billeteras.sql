-- 56 · Varias billeteras y bancos en «Transferencias y avisos» (30/12/2026) · sólo agrega, se puede repetir
--  · Hasta 5 cuentas de Mercado Pago: secretos MP_ACCESS_TOKEN, MP_ACCESS_TOKEN_2 … _5 (función «mpago»). mp_pagos.cuenta = 'mp1' … 'mp5'.
--  · Otras billeteras y bancos: el celular del comercio reenvía la notificación de la app a la función «mpago» (?c=aviso) con una clave por cuenta.
--    mp_pagos.cuenta = la cuenta de cobro del sistema, origen = 'aviso'. Se guarda importe, medio y hora: nunca el texto ni quién pagó.
alter table public.mp_pagos add column if not exists cuenta text;
alter table public.mp_pagos add column if not exists origen text not null default 'mp';
do $$ declare c text; begin
  for c in select conname from pg_constraint where conrelid = 'public.mp_pagos'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%[0-9]{1,24}%' loop
    execute format('alter table public.mp_pagos drop constraint %I', c);
  end loop;
  if not exists (select 1 from pg_constraint where conname = 'mp_pagos_id_ok') then
    alter table public.mp_pagos add constraint mp_pagos_id_ok check (id ~ '^([0-9]{1,24}|av[0-9a-f]{30})$');
  end if;
end $$;

create table if not exists public.cobro_avisos (
  comercio_id uuid not null references public.comercios(id) on delete cascade,
  cuenta      text not null check (cuenta ~ '^[A-Za-z0-9_-]{1,60}$'),
  clave_hash  text not null unique,
  creado      timestamptz not null default now(),
  ultimo      timestamptz,
  recibidos   int not null default 0,
  primary key (comercio_id, cuenta)
);
alter table public.cobro_avisos enable row level security;
revoke all on public.cobro_avisos from public, anon, authenticated;

-- la clave se muestra una sola vez; crear otra anula la anterior
create or replace function public.cobro_aviso_crear(p_comercio uuid, p_cuenta text)
returns text language plpgsql security definer set search_path = public, extensions
as $$
declare k text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  if coalesce(public.rol_en(p_comercio), '') <> 'admin' then raise exception 'sin permiso' using errcode = '42501'; end if;
  if (select count(*) from public.cobro_avisos where comercio_id = p_comercio and cuenta <> p_cuenta) >= 20 then raise exception 'demasiadas cuentas'; end if;
  insert into public.cobro_avisos (comercio_id, cuenta, clave_hash) values (p_comercio, p_cuenta, encode(extensions.digest(k, 'sha256'), 'hex'))
  on conflict (comercio_id, cuenta) do update set clave_hash = excluded.clave_hash, creado = now(), ultimo = null, recibidos = 0;
  return k;
end $$;
create or replace function public.cobro_aviso_borrar(p_comercio uuid, p_cuenta text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if coalesce(public.rol_en(p_comercio), '') <> 'admin' then raise exception 'sin permiso' using errcode = '42501'; end if;
  delete from public.cobro_avisos where comercio_id = p_comercio and cuenta = p_cuenta;
end $$;
create or replace function public.cobro_avisos_ver(p_comercio uuid)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
begin
  if coalesce(public.rol_en(p_comercio), '') not in ('admin', 'supervisor', 'contador') then raise exception 'sin permiso' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('cuenta', cuenta, 'creado', creado, 'ultimo', ultimo, 'recibidos', recibidos)) from public.cobro_avisos where comercio_id = p_comercio), '[]'::jsonb);
end $$;
-- lo llama sólo la función «mpago» con la clave del servidor. Tope: 60 avisos por hora y por cuenta
create or replace function public.cobro_aviso_entrar(p_hash text, p_id text, p_monto bigint, p_medio text, p_fecha timestamptz)
returns text language plpgsql security definer set search_path = public
as $$
declare a public.cobro_avisos; n int;
begin
  select * into a from public.cobro_avisos where clave_hash = p_hash for update;
  if a.comercio_id is null then return 'clave'; end if;
  if p_monto is null then update public.cobro_avisos set ultimo = now() where clave_hash = p_hash; return 'prueba'; end if;
  select count(*) into n from public.mp_pagos where comercio_id = a.comercio_id and origen = 'aviso' and cuenta = a.cuenta and recibido > now() - interval '1 hour';
  if n >= 60 then return 'tope'; end if;
  insert into public.mp_pagos (id, comercio_id, monto, estado, medio, fecha, cuenta, origen)
  values (p_id, a.comercio_id, p_monto, 'approved', p_medio, p_fecha, a.cuenta, 'aviso') on conflict (comercio_id, id) do nothing;
  if not found then return 'repetido'; end if;
  update public.cobro_avisos set ultimo = now(), recibidos = recibidos + 1 where clave_hash = p_hash;
  return 'ok';
end $$;
create or replace function public.mp_pagos_leer(p_comercio uuid, p_desde timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
begin
  if coalesce(public.rol_en(p_comercio), '') not in ('admin', 'supervisor', 'contador') then raise exception 'sin permiso' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'monto', monto, 'neto', neto, 'estado', estado, 'medio', medio, 'terminal', terminal, 'referencia', referencia, 'fecha', fecha, 'cuenta', coalesce(cuenta, 'mp1'), 'origen', origen) order by fecha desc)
    from public.mp_pagos where comercio_id = p_comercio and fecha >= coalesce(p_desde, now() - interval '30 days')), '[]'::jsonb);
end $$;
revoke all on function public.cobro_aviso_crear(uuid, text), public.cobro_aviso_borrar(uuid, text), public.cobro_avisos_ver(uuid), public.mp_pagos_leer(uuid, timestamptz) from public, anon;
grant execute on function public.cobro_aviso_crear(uuid, text), public.cobro_aviso_borrar(uuid, text), public.cobro_avisos_ver(uuid), public.mp_pagos_leer(uuid, timestamptz) to authenticated;
revoke all on function public.cobro_aviso_entrar(text, text, bigint, text, timestamptz) from public, anon, authenticated;
grant execute on function public.cobro_aviso_entrar(text, text, bigint, text, timestamptz) to service_role;
