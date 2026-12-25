-- =====================================================================
-- 52-sin-prueba-automatica.sql · Sistema Vincular Business (25/12/2026)
-- Ya no hay prueba gratis: un comercio nuevo queda SIN licencia hasta que
-- Vincular Business le da de alta el plan que pagó. No toca licencias ni datos.
-- Idempotente. Deja sin efecto la parte automática de 35 y 37.
-- =====================================================================
drop trigger if exists vb_lic_prueba_nueva on public.comercios;
