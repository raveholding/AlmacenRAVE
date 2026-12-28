-- =====================================================================
-- SISTEMA VB · 54 · V29.13 · Turnos por WhatsApp (el servidor contesta con el sistema cerrado)
-- Correr DESPUÉS de 01..53. Se puede repetir. ADITIVA: no borra ni cambia datos ni funciones existentes.
-- Tablas SIN acceso directo del navegador: todo pasa por funciones.
--   tw_agenda  foto de lo que se puede ofrecer (la publica el sistema; sin nombres ni teléfonos)
--   tw_sesion  por dónde va cada conversación; mientras dura puede tener el nombre que escribió el cliente (vence a las 4 horas)
--   tw_toma    lo reservado, cambiado o cancelado que el sistema todavía no pasó a su agenda
-- En tw_toma no hay nombre ni teléfono: viajan cifrados en crm_entrantes, como cualquier mensaje.
-- =====================================================================
create table if not exists public.tw_agenda (comercio_id uuid primary key references public.comercios(id) on delete cascade, foto jsonb not null default '{}'::jsonb, publicado timestamptz not null default now());
create table if not exists public.tw_sesion (comercio_id uuid not null references public.comercios(id) on delete cascade, conv text not null, datos jsonb not null, vence timestamptz not null, primary key (comercio_id, conv));
create table if not exists public.tw_toma (
  seq bigint generated always as identity, comercio_id uuid not null references public.comercios(id) on delete cascade, id text not null, k text not null check (k in ('alta','cambio','baja','conf')),
  tid text not null, rec text not null default '', dia date, t int, dur int, svc text not null default '', c text not null default '', cl text not null default '', creado timestamptz not null default now(), primary key (comercio_id, id));
create index if not exists tw_toma_seq on public.tw_toma (comercio_id, seq);
do $$ declare x text; begin
  foreach x in array array['tw_agenda','tw_sesion','tw_toma'] loop
    execute format('alter table public.%I enable row level security', x);
    execute format('revoke all on public.%I from anon, authenticated', x);
  end loop;
end $$;

-- el sistema publica su agenda (cualquier usuario del comercio)
create or replace function public.tw_publicar(p_comercio uuid, p_foto jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.rol_en(p_comercio) is null then raise exception 'sin permiso' using errcode = '42501'; end if;
  if jsonb_typeof(p_foto) is distinct from 'object' or length(p_foto::text) > 900000 then raise exception 'agenda inválida' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('tw' || p_comercio::text, 0));
  insert into public.tw_agenda as a (comercio_id, foto, publicado) values (p_comercio, p_foto, now())
    on conflict (comercio_id) do update set foto = excluded.foto, publicado = now();
  -- lo que la agenda ya tiene; se guarda una hora por si otro equipo publica una foto más vieja
  delete from public.tw_toma t where t.comercio_id = p_comercio and ((t.creado < now() - interval '1 hour' and coalesce(p_foto->'hechas', '[]'::jsonb) ? t.id) or t.creado < now() - interval '70 days');
  delete from public.tw_sesion where comercio_id = p_comercio and vence < now();
end $$;

create or replace function public.tw_srv_leer(p_comercio uuid, p_conv text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('foto', a.foto,
    'ses', (select s.datos from public.tw_sesion s where s.comercio_id = p_comercio and s.conv = p_conv and s.vence > now()),
    'tomas', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'k', t.k, 'tid', t.tid, 'rec', t.rec, 'day', to_char(t.dia, 'YYYY-MM-DD'), 't', t.t, 'dur', t.dur, 'svc', t.svc, 'c', t.c, 'cl', t.cl) order by t.seq)
      from public.tw_toma t where t.comercio_id = p_comercio), '[]'::jsonb))
  from public.tw_agenda a where a.comercio_id = p_comercio and (a.foto->>'on')::boolean and a.publicado > now() - interval '7 days' $$;

create or replace function public.tw_srv_sesion(p_comercio uuid, p_conv text, p_datos jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_datos is null or jsonb_typeof(p_datos) <> 'object' then delete from public.tw_sesion where comercio_id = p_comercio and conv = p_conv; return; end if;
  insert into public.tw_sesion (comercio_id, conv, datos, vence) values (p_comercio, left(p_conv, 60), p_datos, now() + interval '4 hours')
    on conflict (comercio_id, conv) do update set datos = excluded.datos, vence = excluded.vence;
end $$;

-- toma el lugar si sigue libre. Un solo pedido a la vez por comercio: dos personas no pueden quedarse con el mismo horario.
create or replace function public.tw_srv_tomar(p_comercio uuid, p jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare f jsonb; v_k text := p->>'k'; v_id text := left(p->>'id', 40); v_tid text := left(p->>'tid', 60); v_rec text := left(coalesce(p->>'rec', ''), 80); v_dia text := p->>'day'; v_t int := (p->>'t')::int; v_dur int := (p->>'dur')::int; v_n int; v_cap int; v_cl jsonb; v_buf int := 0;
begin
  if v_k not in ('alta','cambio','baja','conf') or coalesce(v_id, '') = '' or coalesce(v_tid, '') = '' then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended('tw' || p_comercio::text, 0));
  if exists (select 1 from public.tw_toma where comercio_id = p_comercio and id = v_id) then return true; end if;
  select foto into f from public.tw_agenda where comercio_id = p_comercio and (foto->>'on')::boolean; if f is null then return false; end if;
  v_buf := coalesce((f->>'buf')::int, 0);
  if v_k in ('alta','cambio') then
    if v_dia is null or v_t is null or v_t not between 0 and 1439 or v_dur is null or v_dur not between 5 and 600 then return false; end if;
    select e into v_cl from jsonb_array_elements(coalesce(f->'clases', '[]'::jsonb)) e where e->>'id' = v_rec;
    with nuevas as (select distinct on (tid) * from public.tw_toma where comercio_id = p_comercio and not (coalesce(f->'hechas', '[]'::jsonb) ? id) and k <> 'conf' order by tid, seq desc)
    select case when v_cl is not null
      then coalesce((v_cl->>'n')::int, 0) - (select count(*) from jsonb_array_elements(coalesce(f->'tur', '[]'::jsonb)) u where u->>'rec' = v_rec and (u->>'id' = v_tid or u->>'id' in (select tid from nuevas)))
           + (select count(*) from nuevas n where n.k <> 'baja' and n.rec = v_rec and n.tid <> v_tid)
      else (select count(*) from jsonb_array_elements(coalesce(f->'ocu', '[]'::jsonb)) o where o->>0 = v_rec and o->>1 = v_dia and v_t < (o->>2)::int + (o->>3)::int + v_buf and (o->>2)::int < v_t + v_dur + v_buf and o->>4 <> v_tid and o->>4 not in (select tid from nuevas))
           + (select count(*) from nuevas n where n.k <> 'baja' and n.rec = v_rec and n.dia = v_dia::date and v_t < n.t + n.dur + v_buf and n.t < v_t + v_dur + v_buf and n.tid <> v_tid) end into v_n;
    v_cap := coalesce((v_cl->>'cap')::int, (select (r->>'cap')::int from jsonb_array_elements(coalesce(f->'rec', '[]'::jsonb)) r where r->>'id' = v_rec limit 1), 1);
    if v_cl is null and not exists (select 1 from jsonb_array_elements(coalesce(f->'rec', '[]'::jsonb)) r where r->>'id' = v_rec) then return false; end if;
    if v_n >= v_cap then return false; end if;
  end if;
  insert into public.tw_toma (comercio_id, id, k, tid, rec, dia, t, dur, svc, c, cl) values (p_comercio, v_id, v_k, v_tid, v_rec, v_dia::date, v_t, v_dur, left(coalesce(p->>'svc', ''), 80), left(coalesce(p->>'c', ''), 60), left(coalesce(p->>'cl', ''), 40));
  return true;
end $$;
-- si el mensaje no se pudo guardar, el lugar se libera
create or replace function public.tw_srv_soltar(p_comercio uuid, p_id text) returns void
language sql security definer set search_path = public as $$ delete from public.tw_toma where comercio_id = p_comercio and id = p_id $$;

revoke all on function public.tw_publicar(uuid, jsonb), public.tw_srv_leer(uuid, text), public.tw_srv_sesion(uuid, text, jsonb), public.tw_srv_tomar(uuid, jsonb), public.tw_srv_soltar(uuid, text) from public, anon, authenticated;
grant execute on function public.tw_publicar(uuid, jsonb) to authenticated;
grant execute on function public.tw_srv_leer(uuid, text), public.tw_srv_sesion(uuid, text, jsonb), public.tw_srv_tomar(uuid, jsonb), public.tw_srv_soltar(uuid, text) to service_role;
