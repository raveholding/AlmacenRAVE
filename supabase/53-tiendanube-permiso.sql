-- =====================================================================
-- 53-tiendanube-permiso.sql · Sistema Vincular Business (25/12/2026)
-- En 4 funciones de Tienda Nube el control de rol dejaba pasar a quien NO era
-- del comercio (rol nulo). Ahora sólo pasan administrador y supervisor de ese
-- comercio. No toca datos. Idempotente. Requiere 13.
-- =====================================================================
do $mig$
declare f text; d text;
begin
  foreach f in array array['public.tn_orden_liberar(uuid,bigint,text)','public.tn_orden_registrar(uuid,bigint,text,boolean)','public.tn_ordenes_listar(uuid,text,integer)','public.tn_vincular'] loop
    if f = 'public.tn_vincular' then select p.oid::regprocedure::text into f from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'tn_vincular'; end if;
    d := pg_get_functiondef(f::regprocedure);
    if position('if public.rol_en(p_comercio) not in (' in d) > 0 then
      execute replace(d, 'if public.rol_en(p_comercio) not in (', 'if coalesce(public.rol_en(p_comercio), '''') not in (');
    end if;
  end loop;
end
$mig$;
