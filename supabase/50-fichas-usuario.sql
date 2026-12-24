-- SISTEMA VB · 50 · V27.92 · Ficha del usuario (nombre, apellido, correo y celular). Correr después de 01. Se puede repetir. ADITIVA.
-- La ficha llega CIFRADA desde el navegador con la llave del comercio ({iv, ct}); la base no puede leerla.
-- Cada persona ve y guarda sólo la suya; el administrador ve todas las de su comercio.
create table if not exists public.fichas_usuario (
  comercio_id uuid not null references public.comercios(id) on delete cascade,
  usuario_id  uuid not null references auth.users(id) on delete cascade,
  ficha       jsonb not null check (jsonb_typeof(ficha -> 'iv') = 'string' and jsonb_typeof(ficha -> 'ct') = 'string' and length(ficha::text) < 4000),
  actualizado timestamptz not null default now(),
  primary key (comercio_id, usuario_id)
);
alter table public.fichas_usuario enable row level security;
revoke all on public.fichas_usuario from anon, authenticated;
grant select, insert, update on public.fichas_usuario to authenticated;
drop policy if exists fichas_leer on public.fichas_usuario;
create policy fichas_leer on public.fichas_usuario for select to authenticated
  using ((usuario_id = (select auth.uid()) and public.rol_en(comercio_id) is not null) or public.rol_en(comercio_id) = 'admin');
drop policy if exists fichas_alta on public.fichas_usuario;
create policy fichas_alta on public.fichas_usuario for insert to authenticated
  with check (usuario_id = (select auth.uid()) and public.rol_en(comercio_id) is not null);
drop policy if exists fichas_cambio on public.fichas_usuario;
create policy fichas_cambio on public.fichas_usuario for update to authenticated
  using (usuario_id = (select auth.uid()) and public.rol_en(comercio_id) is not null)
  with check (usuario_id = (select auth.uid()) and public.rol_en(comercio_id) is not null);
