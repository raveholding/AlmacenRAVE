-- V27.48 · cada minuto, la función «mpago» trae los cobros recientes de Mercado Pago (transferencias a alias/CVU incluidas).
-- Si Mercado Pago no está configurado, la función responde 503 sin hacer nada. (Ya aplicada en el proyecto de Almacén RAVE.)
create or replace function public.mp_tick() returns void language plpgsql security definer set search_path = public
as $$
begin
  begin
    perform net.http_post(url := 'https://rdvwrrroerxikfqvpgnh.supabase.co/functions/v1/mpago', body := '{"accion":"buscar"}'::jsonb, headers := '{"content-type":"application/json"}'::jsonb, timeout_milliseconds := 8000);
  exception when others then null;
  end;
end $$;
revoke all on function public.mp_tick() from public, anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'vb-mpago';
select cron.schedule('vb-mpago', '* * * * *', 'select public.mp_tick()');
