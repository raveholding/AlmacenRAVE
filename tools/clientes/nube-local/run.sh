cd /tmp/rig; for x in $(pgrep -f "node srv.mjs"); do kill $x; done; for x in $(pgrep -f "postgrest pgrst.conf"); do kill $x; done; sleep 1
mkdir -p sql; cp /home/claude/almacenrave/supabase/*.sql /home/claude/almacenrave/supabase/tests/00-shim.sql sql/; chmod -R a+rX /tmp/rig; bash db.sh >/dev/null; (nohup ./postgrest pgrst.conf >pg.log 2>&1 &); (DIR=/tmp/rig/o/membranassalta nohup node srv.mjs >srv.log 2>&1 &); sleep 2
cd /home/claude/almacenrave/fuente && timeout 500 python3 pruebas/nub1.py 2>&1 | cut -c1-700
