-- 55 · Completar el cliente o proveedor con el CUIT (constancia de inscripción de ARCA) · V29.36
-- Guarda, cifrado, el ticket de acceso de cada servicio de ARCA que no sea facturación. No toca ninguna tabla existente.
-- Se puede correr más de una vez.
create table if not exists public.arca_tickets (
  comercio_id uuid not null references public.comercios(id) on delete cascade,
  ambiente    text not null check (ambiente in ('homologacion','produccion')),
  servicio    text not null,
  ta_enc      text not null,          -- ticket cifrado con ARCA_MASTER_KEY (secreto de la función)
  ta_vence    timestamptz not null,
  actualizado timestamptz not null default now(),
  primary key (comercio_id, ambiente, servicio)
);
alter table public.arca_tickets enable row level security;   -- sin políticas: sólo lo lee la función del servidor
revoke all on public.arca_tickets from anon, authenticated;
grant select, insert, update, delete on public.arca_tickets to service_role;
