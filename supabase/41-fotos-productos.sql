-- =====================================================================
-- 41-fotos-productos.sql · V27.75 · Sistema Vincular Business
-- Las fotos de los productos ya no se pierden.
-- Problema (Almacén RAVE, diciembre 2026): un equipo con una copia vieja de los productos (sin las fotos que
-- cargó otro equipo) subió esa copia y pisó las fotos en la nube; los demás equipos la bajaron. 120 de 365 fotos.
-- Regla en la nube (vale aunque algún equipo tenga el sistema viejo):
--  · Si llega un producto SIN foto y nadie la quitó a propósito (imgOff ≠ true), se conserva la foto que ya estaba.
--  · Si los dos traen fecha de foto (imgTs), gana la más nueva (una copia vieja no pisa una foto nueva).
--  · Quitar la foto a propósito (img vacía + imgOff = true) sigue funcionando.
-- Sólo toca las claves img, imgOff e imgTs de la colección 'prod'. Idempotente.
-- =====================================================================
create or replace function public.vb_prod_conserva_foto() returns trigger
language plpgsql set search_path = public as $$
declare
  o_img text := coalesce(old.datos ->> 'img', '');
  n_img text := coalesce(new.datos ->> 'img', '');
  o_ts bigint := case when (old.datos ->> 'imgTs') ~ '^[0-9]+$' then (old.datos ->> 'imgTs')::bigint end;
  n_ts bigint := case when (new.datos ->> 'imgTs') ~ '^[0-9]+$' then (new.datos ->> 'imgTs')::bigint end;
begin
  if new.coleccion <> 'prod' or coalesce(new.borrado, false) or new.datos is null or old.datos is null then
    return new;
  end if;
  -- 1) una copia con fecha de foto más vieja no pisa la foto más nueva
  if o_ts is not null and n_ts is not null and n_ts < o_ts then
    new.datos := new.datos || jsonb_build_object('img', old.datos -> 'img', 'imgTs', old.datos -> 'imgTs')
                 || case when old.datos ? 'imgOff' then jsonb_build_object('imgOff', old.datos -> 'imgOff') else '{}'::jsonb end;
    return new;
  end if;
  -- 2) llega sin foto y nadie la quitó a propósito: se conserva la que estaba
  if length(o_img) > 20 and length(n_img) <= 20 and coalesce(new.datos ->> 'imgOff', 'false') <> 'true'
     and (n_ts is null or o_ts is null or n_ts <= o_ts) then
    new.datos := new.datos || jsonb_build_object('img', old.datos -> 'img')
                 || case when old.datos ? 'imgTs' then jsonb_build_object('imgTs', old.datos -> 'imgTs') else '{}'::jsonb end;
  end if;
  return new;
end $$;

drop trigger if exists registros_prod_conserva_foto on public.registros;
create trigger registros_prod_conserva_foto
  before update on public.registros
  for each row when (new.coleccion = 'prod')
  execute function public.vb_prod_conserva_foto();
