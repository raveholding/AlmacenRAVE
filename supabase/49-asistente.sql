-- =====================================================================
-- SISTEMA VB · 49 · V27.89 · Asistente inteligente (voz, avisos e IA; atención a clientes por Telegram y WhatsApp)
-- Correr DESPUÉS de 01..41 (18 y 22 incluidos). Se puede repetir. ADITIVA: no borra ni cambia datos ni funciones existentes.
-- Tablas SIN acceso directo del navegador: todo pasa por funciones.
--   asis_config   qué canales contestan a clientes (APAGADOS al instalar), IA y tope diario, y los datos públicos del comercio
--   asis_numeros  WhatsApp del equipo autorizados → usuario del sistema (el rol sale de `miembros`, nunca del mensaje)
--   asis_uso      consultas a la IA por día   ·  asis_listos  avisos marcados como resueltos desde Telegram
-- =====================================================================
create table if not exists public.asis_config (
  comercio_id uuid primary key references public.comercios(id) on delete cascade,
  publico_tg  boolean not null default false,
  publico_wa  boolean not null default false,
  ia          boolean not null default true,
  ia_max_dia  int not null default 60 check (ia_max_dia between 0 and 1000),
  datos       jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now(),
  actualizado_por uuid references auth.users(id) on delete set null
);
create table if not exists public.asis_numeros (
  comercio_id uuid not null references public.comercios(id) on delete cascade,
  numero      text not null check (numero ~ '^\d{8,16}$'),
  usuario_id  uuid not null references auth.users(id) on delete cascade,
  alta        timestamptz not null default now(),
  primary key (comercio_id, numero)
);
create table if not exists public.asis_uso (comercio_id uuid not null, dia date not null, n int not null default 0, primary key (comercio_id, dia));
create table if not exists public.asis_listos (comercio_id uuid not null, id text not null, hasta timestamptz not null, primary key (comercio_id, id));
do $$ declare t text; begin
  foreach t in array array['asis_config','asis_numeros','asis_uso','asis_listos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- número argentino sin 54 / 549, para comparar siempre igual
create or replace function public.asis_num(p text) returns text language sql immutable set search_path = public as $$
  select regexp_replace(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '^549?', '') $$;

create or replace function public.asis_json(p_comercio uuid, p_numeros boolean) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('publico_tg', coalesce(c.publico_tg, false), 'publico_wa', coalesce(c.publico_wa, false), 'ia', coalesce(c.ia, true),
         'ia_max_dia', coalesce(c.ia_max_dia, 60), 'datos', coalesce(c.datos, '{}'::jsonb))
      || case when p_numeros then jsonb_build_object('numeros', coalesce((select jsonb_agg(jsonb_build_object('numero', n.numero, 'email', m.email) order by n.alta)
           from public.asis_numeros n join public.miembros m on m.comercio_id = n.comercio_id and m.usuario_id = n.usuario_id where n.comercio_id = p_comercio), '[]'::jsonb)) else '{}'::jsonb end
    from (select 1) u left join public.asis_config c on c.comercio_id = p_comercio $$;

-- ------------------------------------------------ del sistema (con la sesión del usuario)
create or replace function public.asis_guardar(p_comercio uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare x jsonb; v_u uuid; v_n text; d jsonb := '{}'::jsonb; k text;
begin
  if not public.es_admin(p_comercio) then raise exception 'sólo el administrador' using errcode = '42501'; end if;
  foreach k in array array['nombre','rubro','direccion','horarios','medios','envios','promos','turnos'] loop
    d := d || jsonb_build_object(k, left(regexp_replace(coalesce(p->'datos'->>k, ''), '[<>{}[:cntrl:]]', ' ', 'g'), 240));
  end loop;
  insert into public.asis_config as c (comercio_id, publico_tg, publico_wa, ia, ia_max_dia, datos, actualizado, actualizado_por)
  values (p_comercio, coalesce((p->>'publico_tg')::boolean, false), coalesce((p->>'publico_wa')::boolean, false), coalesce((p->>'ia')::boolean, true),
          greatest(0, least(1000, coalesce((p->>'ia_max_dia')::int, 60))), d, now(), auth.uid())
  on conflict (comercio_id) do update set publico_tg = excluded.publico_tg, publico_wa = excluded.publico_wa, ia = excluded.ia,
    ia_max_dia = excluded.ia_max_dia, datos = excluded.datos, actualizado = now(), actualizado_por = excluded.actualizado_por;
  if p ? 'numeros' then
    delete from public.asis_numeros where comercio_id = p_comercio;
    for x in select * from jsonb_array_elements(p->'numeros') limit 20 loop
      v_n := regexp_replace(coalesce(x->>'numero', ''), '\D', '', 'g');
      select usuario_id into v_u from public.miembros where comercio_id = p_comercio and lower(email) = lower(x->>'email') limit 1;
      if v_u is null then raise exception 'no hay un usuario del sistema con el correo %', left(x->>'email', 80) using errcode = '22023'; end if;
      if v_n !~ '^\d{8,16}$' then raise exception 'número inválido: %', left(x->>'numero', 30) using errcode = '22023'; end if;
      insert into public.asis_numeros (comercio_id, numero, usuario_id) values (p_comercio, v_n, v_u) on conflict (comercio_id, numero) do update set usuario_id = excluded.usuario_id;
    end loop;
  end if;
  return public.asis_json(p_comercio, true);
end $$;

-- ------------------------------------------------ sólo la nube (service_role)
create or replace function public.asis_srv_config(p_comercio uuid, p_admin boolean default false) returns jsonb
language sql stable security definer set search_path = public as $$ select public.asis_json(p_comercio, p_admin) $$;

create or replace function public.asis_srv_ia(p_comercio uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_on boolean; v_max int; v_n int;
begin
  select ia, ia_max_dia into v_on, v_max from public.asis_config where comercio_id = p_comercio;
  v_on := coalesce(v_on, true); v_max := coalesce(v_max, 60);
  if not v_on or v_max < 1 then return false; end if;
  insert into public.asis_uso as u (comercio_id, dia, n) values (p_comercio, (now() at time zone 'America/Argentina/Buenos_Aires')::date, 1)
  on conflict (comercio_id, dia) do update set n = u.n + 1 where u.n < v_max returning u.n into v_n;
  return v_n is not null;
end $$;

-- lo ÚNICO que ve el modo público: productos publicados en el menú, precio y si hay o no hay
create or replace function public.asis_srv_catalogo(p_comercio uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('n', left(trim(coalesce(datos->>'name', '') || ' ' || coalesce(datos->>'sub', '')), 120),
           'p', coalesce((datos->>'price')::numeric, 0)::bigint,
           'd', coalesce(datos->>'noStock', '') = 'true' or jsonb_typeof(datos->'kit') = 'array' or coalesce(nullif(datos->>'stock', ''), '0')::numeric > 0)), '[]'::jsonb)
    from (select datos from public.registros where comercio_id = p_comercio and coleccion = 'prod' and not borrado and datos->>'menu' = 'true'
             and coalesce(datos->>'active', 'true') <> 'false' and coalesce(datos->>'archived', 'false') <> 'true' limit 3000) q $$;

create or replace function public.asis_srv_numero(p_comercio uuid, p_numero text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object('ok', true, 'rol', m.rol, 'nombre', coalesce(m.nombre, m.email))
    from public.asis_numeros n join public.miembros m on m.comercio_id = n.comercio_id and m.usuario_id = n.usuario_id
   where n.comercio_id = p_comercio and public.asis_num(n.numero) = public.asis_num(p_numero) limit 1), jsonb_build_object('ok', false)) $$;

-- ¿hay una persona del equipo atendiendo esa charla? (escribió en las últimas 3 horas) → el asistente no se mete
create or replace function public.asis_srv_libre(p_comercio uuid, p_conv text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.registros where comercio_id = p_comercio and coleccion = 'cmsg' and not borrado and actualizado > now() - interval '4 hours'
    and datos->>'conv' = p_conv and datos->>'dir' = 'out' and coalesce(datos->>'kind', '') <> 'bot'
    and coalesce(nullif(datos->>'ts', ''), '0')::numeric > (extract(epoch from now()) - 10800) * 1000) $$;

create or replace function public.asis_srv_listo(p_comercio uuid, p_id text) returns void
language sql security definer set search_path = public as $$
  insert into public.asis_listos (comercio_id, id, hasta) values (p_comercio, left(p_id, 12), now() + interval '30 days')
  on conflict (comercio_id, id) do update set hasta = excluded.hasta $$;
create or replace function public.asis_srv_listos(p_comercio uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(id), '[]'::jsonb) from public.asis_listos where comercio_id = p_comercio and hasta > now() $$;

revoke all on function public.asis_num(text), public.asis_json(uuid, boolean), public.asis_guardar(uuid, jsonb), public.asis_srv_config(uuid, boolean), public.asis_srv_ia(uuid),
  public.asis_srv_catalogo(uuid), public.asis_srv_numero(uuid, text), public.asis_srv_libre(uuid, text), public.asis_srv_listo(uuid, text), public.asis_srv_listos(uuid) from public, anon, authenticated;
grant execute on function public.asis_guardar(uuid, jsonb) to authenticated;
grant execute on function public.asis_srv_config(uuid, boolean), public.asis_srv_ia(uuid), public.asis_srv_catalogo(uuid), public.asis_srv_numero(uuid, text),
  public.asis_srv_libre(uuid, text), public.asis_srv_listo(uuid, text), public.asis_srv_listos(uuid) to service_role;
