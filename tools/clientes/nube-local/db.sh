#!/bin/bash
# base local limpia: imita Supabase y corre INSTALAR-TODO + 54 y 55
cd /tmp/rig/sql; P="su postgres -c"
$P "psql -q -c 'drop database if exists vbcli with (force)' -c 'create database vbcli'" 2>&1 | grep -v NOTICE
$P "psql -q -v ON_ERROR_STOP=1 -d vbcli -f /tmp/rig/sql/00-shim.sql" 2>&1 | grep -v NOTICE
$P "psql -q -d vbcli" <<'S' 2>&1 | grep -v NOTICE
create schema if not exists storage;
create table if not exists storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table if not exists storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text,owner uuid);
alter table storage.objects enable row level security;
create or replace function storage.foldername(n text) returns text[] language sql as $$select string_to_array(n,'/')$$;
create schema if not exists cron; create table if not exists cron.job(jobid serial,jobname text unique,schedule text,command text,active boolean default true);
create or replace function cron.schedule(n text,s text,c text) returns bigint language sql as $$insert into cron.job(jobname,schedule,command) values(n,s,c) on conflict(jobname) do update set schedule=excluded.schedule returning jobid::bigint$$;
create or replace function cron.unschedule(n int) returns boolean language sql as $$delete from cron.job where jobid=n returning true$$;
create or replace function cron.unschedule(n text) returns boolean language sql as $$delete from cron.job where jobname=n returning true$$;
S
sed 's/^create extension if not exists pg_cron;/-- cron local/; s/^create extension if not exists pg_net.*/-- net local/' INSTALAR-TODO.sql > /tmp/rig/sql/_i.sql; chmod a+r _i.sql
$P "psql -q -v ON_ERROR_STOP=1 -d vbcli -f /tmp/rig/sql/_i.sql" 2>&1 | grep -v NOTICE | tail -5
for f in 54-turnos-whatsapp 55-arca-padron; do $P "psql -q -v ON_ERROR_STOP=1 -d vbcli -f /tmp/rig/sql/$f.sql" 2>&1 | grep -v NOTICE | tail -4; done
$P "psql -d vbcli -Atc \"select 'tablas '||count(*) from pg_tables where schemaname='public'\" -c 'select public.vb_version()' -c \"select 'sin RLS '||count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and relkind='r' and not relrowsecurity\" -c 'select jobname from cron.job'"
