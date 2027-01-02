/* ===== ctb-a2 · Capa CONTABLE · estilos del motor, sólo dentro de .ctb. Los botones, tarjetas, tablas y campos son los del sistema. ===== */
(function(){if(!isCtbBuild())return;const s=document.createElement("style");s.id="ctb-css";s.textContent=`.ctb .ph{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between;margin-bottom:14px}
.ctb .ph h1{font-size:22px}
.ctb .ph p{margin:2px 0 0;color:var(--mut)}
.ctb .grid{display:grid;gap:14px}
.ctb .g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.ctb .g3{grid-template-columns:repeat(3,minmax(0,1fr))}
.ctb .g4{grid-template-columns:repeat(4,minmax(0,1fr))}
.ctb .g6{grid-template-columns:repeat(6,minmax(0,1fr))}
.ctb .g21{grid-template-columns:2fr 1fr}
.ctb .g12{grid-template-columns:1fr 2fr}
.ctb .kpi small{color:var(--mut);display:block}
.ctb .kpi b{font-size:22px;display:block;margin-top:2px}
.ctb .kpi span{font-size:12px}
.ctb .kpi{position:relative;overflow:hidden}
.ctb .kpi:after{content:"";position:absolute;right:-20px;top:-20px;width:70px;height:70px;border-radius:50%;background:radial-gradient(var(--gold),transparent 70%);opacity:.18}
.ctb .tw{overflow:auto;max-width:100%}
.ctb tr.click{cursor:pointer}
.ctb tr.click:hover td{background:var(--panel2)}
.ctb td.r, .ctb th.r{text-align:right}
.ctb .badge{display:inline-block;padding:2px 9px;border-radius:20px;font-size:11px;font-weight:600;border:1px solid transparent}
.ctb .b-ok{background:rgba(47,191,138,.15);color:var(--ok);border-color:rgba(47,191,138,.35)}
.ctb .b-warn{background:rgba(242,180,65,.15);color:var(--warn);border-color:rgba(242,180,65,.35)}
.ctb .b-bad{background:rgba(239,91,107,.15);color:var(--bad);border-color:rgba(239,91,107,.35)}
.ctb .b-info{background:rgba(79,157,255,.15);color:var(--info);border-color:rgba(79,157,255,.35)}
.ctb .b-gold{background:rgba(37,99,235,.15);color:var(--gold);border-color:rgba(37,99,235,.35)}
.ctb .btn.wa{background:#1f9d57;border:0;color:#fff}
.ctb .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.ctb .tabs button{border:1px solid var(--line);background:var(--panel);padding:7px 14px;border-radius:20px;cursor:pointer}
.ctb .tabs button.on{background:var(--gold);color:#fff;border-color:var(--gold);font-weight:700}
.ctb .fr{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:end}
.ctb .fr+.fr{margin-top:10px}
.ctb .bar{height:8px;border-radius:6px;background:var(--panel2);overflow:hidden;border:1px solid var(--line)}
.ctb .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--ok),var(--warn),var(--bad));background-size:100vw 100%;border-radius:6px}
.ctb .up{color:var(--ok)}
.ctb .dn{color:var(--bad)}
.ctb .mut{color:var(--mut)}
.ctb .list>div{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
.ctb .list>div:last-child{border:0}
.ctb .list .g{flex:1;min-width:0}
.ctb .list .g b{display:block;overflow:hidden;text-overflow:ellipsis}
.ctb .dayc{width:46px;text-align:center;border-radius:10px;background:var(--panel2);border:1px solid var(--line);padding:3px 0;flex:none}
.ctb .dayc b{display:block;font-size:16px;color:var(--gold2)}
.ctb .dayc small{font-size:10px;text-transform:uppercase;color:var(--mut)}
.ctb .cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.ctb .cal .h{font-size:11px;text-align:center;color:var(--mut)}
.ctb .cal .d{min-height:52px;border:1px solid var(--line);border-radius:8px;padding:3px 5px;cursor:pointer;background:var(--panel2);font-size:12px}
.ctb .cal .d.t{border-color:var(--gold)}
.ctb .cal .d.sel{background:rgba(37,99,235,.18)}
.ctb .cal .d.o{opacity:.35}
.ctb .cal .d i{display:inline-block;width:7px;height:7px;border-radius:50%;margin:1px 1px 0 0}
.ctb .kan{display:grid;grid-template-columns:repeat(4,minmax(200px,1fr));gap:12px;overflow:auto}
.ctb .kcol{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px;min-height:120px}
.ctb .kcol h4{margin:0 0 8px;font-size:13px;display:flex;justify-content:space-between}
.ctb .tk{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px;margin-bottom:8px}
.ctb .tk .a{display:flex;gap:4px;margin-top:6px;justify-content:space-between}
.ctb #ctb-modal{position:fixed;inset:0;background:rgba(3,8,18,.65);display:none;align-items:flex-start;justify-content:center;padding:4vh 12px;z-index:100;overflow:auto}
.ctb #ctb-modal.on{display:flex}
.ctb .mbox{background:var(--panel);border:1px solid var(--line);border-radius:16px;width:min(860px,100%);padding:18px;box-shadow:var(--shadow)}
.ctb .mbox .mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.ctb canvas{width:100%;display:block}
.ctb .sp polyline{fill:none;stroke-width:1.6}
.ctb .flash-up{animation:fu .8s}
.ctb .flash-dn{animation:fd .8s}
@keyframes fu{from{background:rgba(47,191,138,.45)}to{background:transparent}}
@keyframes fd{from{background:rgba(239,91,107,.45)}to{background:transparent}}
.ctb .hero{background:linear-gradient(120deg,rgba(37,99,235,.18),rgba(79,157,255,.08));border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:14px}
.ctb .hero h1{font-size:20px}
.ctb .q{padding:10px;border:1px solid var(--line);border-radius:10px;margin-bottom:8px;background:var(--panel2)}
.ctb .q label{color:var(--txt);font-size:13px;display:flex;gap:8px;align-items:center;margin:4px 0}
.ctb .rec{border:1px dashed var(--line);border-radius:12px;padding:14px;background:var(--panel2)}
.ctb .stat{display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed var(--line)}
.ctb .stat:last-child{border:0}
.ctb .disc{font-size:11px;color:var(--mut);margin-top:8px}
@keyframes pulse{from{opacity:.4}to{opacity:1}}
.ctb .pre{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:10px;overflow:auto;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;max-height:260px;white-space:pre;margin:6px 0}
.ctb .tb-mono{background:rgba(167,123,255,.15);color:#b99cff;border-color:rgba(167,123,255,.45)}
.ctb .tb-ri{background:rgba(79,157,255,.15);color:#6fb0ff;border-color:rgba(79,157,255,.45)}
.ctb .tb-soc{background:rgba(37,99,235,.15);color:#e2c25a;border-color:rgba(37,99,235,.45)}
.ctb .tb-ph{background:rgba(47,191,138,.15);color:#3fd39c;border-color:rgba(47,191,138,.45)}
html[data-theme=light] .ctb .tb-mono{color:#6a3fd6}
html[data-theme=light] .ctb .tb-ri{color:#1f6fd1}
html[data-theme=light] .ctb .tb-soc{color:#8a6a0e}
html[data-theme=light] .ctb .tb-ph{color:#16855e}
.ctb .cav{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--tc);color:#fff;font-weight:800;font-size:12px;flex:none;letter-spacing:-.5px}
.ctb .ndot{display:inline-block;width:10px;height:10px;border-radius:50%;margin:0 3px}
.ctb .crumb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:-4px 0 14px;font-size:13px;color:var(--mut)}
.ctb .crumb a{color:var(--mut);cursor:pointer;text-decoration:none}
.ctb .crumb a:hover{color:var(--txt);text-decoration:underline}
.ctb .crumb b{color:var(--txt)}
.ctb .crumb .per{display:flex;align-items:center;gap:6px;margin:0;color:var(--mut);font-size:12px}
.ctb .crumb .per input{width:auto;padding:5px 8px}
.ctb .clihead{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
.ctb .clihead h1{font-size:22px}
.ctb .clihead .qa{display:flex;gap:6px;flex-wrap:wrap}
.ctb .kpi.click{cursor:pointer}
.ctb .kpi.click:hover{border-color:var(--gold)}
.ctb .tcb{display:inline-block;min-width:46px;text-align:center;font-weight:800;font-size:11px;padding:3px 6px;border-radius:6px;border:1px solid var(--line);background:var(--panel2);letter-spacing:.3px}
.ctb .tcb.lA{color:#5aa8ff;border-color:rgba(79,157,255,.5)}
.ctb .tcb.lB{color:#32c792;border-color:rgba(47,191,138,.5)}
.ctb .tcb.lC{color:#b99cff;border-color:rgba(167,123,255,.5)}
.ctb .tcb.lM{color:#f2b441;border-color:rgba(242,180,65,.5)}
.ctb .tcb.nc{background:rgba(239,91,107,.13);color:var(--bad)!important;border-color:rgba(239,91,107,.5)!important}
.ctb .bigl{width:58px;height:58px;display:grid;place-items:center;font-size:32px;font-weight:900;border:2px solid var(--txt);border-radius:8px;margin:0 auto}
.ctb .bigl.nc{border-color:var(--bad);color:var(--bad)}
.ctb .mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px}
.ctb table.cbt td, .ctb table.cbt th{padding:7px 8px;font-size:13px}
.ctb table.mini td, .ctb table.mini th{padding:5px 8px;font-size:12.5px}
.ctb tr.tot td{background:var(--panel2);border-top:2px solid var(--line)}
.ctb fieldset.fs{border:1px solid var(--line);border-radius:10px;padding:8px 12px 12px;margin:0 0 10px;min-width:0}
.ctb fieldset.fs legend{font-weight:700;font-size:12px;padding:0 6px;color:var(--txt)}
.ctb .cbgrid{display:grid;grid-template-columns:1.3fr 1fr;gap:16px;align-items:start}
.ctb .amt{display:grid;grid-template-columns:1fr 150px;gap:6px 10px;align-items:center}
.ctb .amt label{margin:0;color:var(--txt);font-size:13px}
.ctb .amt input, .ctb .amt select{text-align:right;padding:6px 8px}
.ctb .amt input:not(.ro){background:rgba(79,157,255,.10);border-color:rgba(79,157,255,.35)}
.ctb .amt .ro{background:var(--panel);font-weight:700}
.ctb .amt .tot{font-weight:800;font-size:15px}
.ctb .mbox:has(#cbF), .ctb .mbox:has(#cliF){width:min(1020px,100%)}
.ctb details.lq{border:1px solid var(--line);border-radius:10px;margin-bottom:6px;background:var(--panel2)}
.ctb details.lq>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px}
.ctb details.lq>summary::-webkit-details-marker{display:none}
.ctb details.lq>summary>span:before{content:'▸ ';color:var(--mut)}
.ctb details.lq[open]>summary>span:before{content:'▾ '}
.ctb details.lq .inner{padding:0 12px 10px}
.ctb .lqrow{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;margin-bottom:6px;border:1px solid var(--line)}
.ctb .lqrow.sub{border-style:dashed;color:var(--mut)}
.ctb .lqrow.sub b{color:var(--txt)}
.ctb .lqrow.tot{background:rgba(37,99,235,.12);border-color:var(--gold);font-weight:800;font-size:15px}
.ctb .chips{display:flex;gap:6px;flex-wrap:wrap}
.ctb .chips button{border:1px solid var(--line);background:var(--panel2);border-radius:20px;padding:5px 12px;cursor:pointer;font-size:12px;color:var(--txt)}
.ctb .chips button.on{background:var(--gold);color:#fff;border-color:var(--gold);font-weight:700}
.ctb .bx{display:flex;gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--line);cursor:pointer}
.ctb .bx:hover{background:var(--panel2)}
.ctb .bx:not(.unread){opacity:.7}
.ctb .udot{width:9px;height:9px;border-radius:50%;background:var(--info);flex:none}
.ctb .modebar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-radius:12px;border:1px dashed var(--gold);margin-bottom:14px;background:rgba(37,99,235,.08)}
.ctb .agcal .d{min-height:104px;cursor:pointer;overflow:hidden}
.ctb .agv, .ctb .agt{font-size:10.5px;line-height:1.25;padding:2px 5px;border-radius:5px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.ctb .agv{background:rgba(79,157,255,.16);color:#7db8ff}
.ctb .agv b{float:right;margin-left:4px}
.ctb .agv.ok{background:rgba(47,191,138,.14);color:var(--ok)}
.ctb .agt{background:rgba(37,99,235,.16);color:var(--gold2)}
.ctb .agt i{font-style:normal;font-weight:800;margin-right:4px;font-size:10px;background:var(--gold);color:#fff;border-radius:8px;padding:0 5px;display:inline-block;min-width:18px;text-align:center}
.ctb .agt.ok{text-decoration:line-through;opacity:.6}
.ctb .agrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}
.ctb .dfec.unread{border-left:4px solid var(--info)}
.ctb .sw{position:relative;display:inline-block;width:44px;height:24px;flex:none;margin:0}
.ctb .sw input{opacity:0;width:0;height:0}
.ctb .sw span{position:absolute;inset:0;background:var(--panel2);border:1px solid var(--line);border-radius:24px;transition:.2s;cursor:pointer}
.ctb .sw span:before{content:'';position:absolute;width:18px;height:18px;left:2px;top:2px;background:var(--mut);border-radius:50%;transition:.2s}
.ctb .sw input:checked+span{background:var(--ok)}
.ctb .sw input:checked+span:before{transform:translateX(20px);background:#fff}
.ctb #cliF:not([data-t=mono]) .f-mono{display:none}
.ctb #cliF:not([data-t=soc]) .f-soc{display:none}
.ctb .rptwrap{background:#fff;border-radius:10px;padding:6px}
.ctb .rpt{background:#fff;color:#1a2233;font:13px/1.45 system-ui,Arial,sans-serif;padding:22px 26px;max-width:860px;margin:0 auto}
.ctb .rpt h2{margin:14px 0 2px;font-size:20px;color:#0b1220}
.ctb .rpt h3{margin:16px 0 6px;font-size:14px;color:#0b1220;border-bottom:2px solid #e6e9f0;padding-bottom:4px}
.ctb .rpt .rh{display:flex;gap:12px;align-items:center;border-bottom:3px solid #0b1220;padding-bottom:10px;color:#1a2233}
.ctb .rpt .rl{width:46px;height:46px;border-radius:10px;display:grid;place-items:center;color:#0b1220;font-weight:900;font-size:16px}
.ctb .rpt .rs{color:#4b5873;margin:3px 0}
.ctb .rpt .rf{color:#7a869e;font-size:11px;margin-top:22px;border-top:1px solid #e6e9f0;padding-top:8px}
.ctb .rpt table{width:100%;border-collapse:collapse;margin:4px 0}
.ctb .rpt td{padding:4px 6px;border-bottom:1px solid #eef1f6;color:#1a2233;white-space:normal}
.ctb .rpt .r{text-align:right}
.ctb .rpt tr.h td{font-weight:700;background:#f3f5f9}
.ctb .rpt tr.t td{font-weight:800;border-top:2px solid #0b1220}
.ctb .rpt .rbars{display:flex;gap:6px;align-items:flex-end;height:120px;margin:10px 0 22px;border-bottom:1px solid #ccd3e0}
.ctb .rpt .rbars div{flex:1;display:flex;gap:2px;align-items:flex-end;height:100%;position:relative}
.ctb .rpt .rbars span{flex:1;display:block;min-height:1px}
.ctb .rpt .rbars small{position:absolute;bottom:-16px;left:0;right:0;text-align:center;font-size:9px;color:#7a869e}
.ctb #printArea{display:none}
body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=ivacid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=contcid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=suecid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=bkcid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=retcid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=djcid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=pfcid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=portalcid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=iacid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=eccid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=arcacid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=rfcid]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=docf]), body.inctx :is(#ctb-view,#ctb-mbox) div:has(> select[data-cchg=perfsel]), body.inctx :is(#ctb-view,#ctb-mbox) span:has(> select[data-cchg=djf]){display:none!important}
@media(max-width:820px){.ctb .cbgrid{grid-template-columns:1fr}
.ctb .amt{grid-template-columns:1fr 130px}
.ctb .agcal .d{min-height:70px}
.ctb .agv, .ctb .agt{font-size:9px}
}
.ctb .syncb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 12px;border-radius:10px;border:1px solid rgba(47,191,138,.4);background:rgba(47,191,138,.08);margin:0 0 12px;font-size:12.5px;color:var(--txt)}
.ctb .syncb .sdot{width:9px;height:9px;border-radius:50%;background:var(--ok);flex:none;box-shadow:0 0 0 3px rgba(47,191,138,.2)}
.ctb .syncb.bad{border-color:rgba(239,91,107,.45);background:rgba(239,91,107,.08)}
.ctb .syncb.bad .sdot{background:var(--bad);box-shadow:0 0 0 3px rgba(239,91,107,.2)}
.ctb .syncb a{cursor:pointer;color:var(--info);text-decoration:underline}
.ctb .tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.ctb .tile{display:flex;flex-direction:column;gap:2px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel2);cursor:pointer;text-decoration:none;color:var(--txt)}
.ctb .tile:hover{border-color:var(--gold)}
.ctb .tile span{font-size:22px}
.ctb .tile b{font-size:13px}
.ctb .tile small{color:var(--mut);font-size:11.5px}
.ctb #aiDrw{position:fixed;right:18px;bottom:76px;z-index:61;width:min(430px,calc(100vw - 24px));height:min(620px,calc(100vh - 100px));background:var(--panel);border:1px solid var(--line);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.45);display:none;flex-direction:column;overflow:hidden}
.ctb #aiDrw.on{display:flex}
.ctb .aihd{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--line)}
.ctb .aibody{flex:1;min-height:0;display:flex}
.ctb .aichat{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;padding:10px}
.ctb .aichat.full{height:min(640px,calc(100vh - 220px));padding:0}
.ctb .aimsgs{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:8px;padding-right:4px}
.ctb .aim{max-width:92%;padding:9px 12px;border-radius:12px;font-size:13px;line-height:1.45}
.ctb .aim.u{align-self:flex-end;background:var(--gold);color:#fff;font-weight:600}
.ctb .aim.a{align-self:flex-start;background:var(--panel2);border:1px solid var(--line)}
.ctb .aim table.mini{margin-top:6px;width:100%}
.ctb .aical{margin-top:6px;font-size:11px;color:var(--mut)}
.ctb .aical summary{cursor:pointer}
.ctb .aical .mono{font-size:11px;word-break:break-all}
.ctb .aisug{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}
.ctb .aisug button{flex:none;border:1px solid var(--line);background:var(--panel2);color:var(--txt);border-radius:16px;padding:5px 10px;font-size:11.5px;cursor:pointer}
.ctb .aiin{display:flex;gap:6px}
.ctb .aiin input{flex:1}
@media(max-width:820px){.ctb .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
.ctb #aiDrw{right:12px;bottom:70px}
}
@media(max-width:1100px){.ctb .g6{grid-template-columns:repeat(3,1fr)}
.ctb .g4{grid-template-columns:repeat(2,1fr)}
.ctb .g21, .ctb .g12{grid-template-columns:1fr}
}
@media(max-width:820px){.ctb .g2, .ctb .g3{grid-template-columns:1fr}
.ctb .g6, .ctb .g4{grid-template-columns:repeat(2,1fr)}
.ctb .kan{grid-template-columns:repeat(4,80vw)}
}
.ctb .btn.big{width:100%;padding:13px;font-size:15px;margin-top:12px}
.ctb .kpi, .ctb .cfg-card, .ctb .cfg-sec{transition:background .15s,border-color .15s,box-shadow .15s,transform .12s}
.ctb .kpi:hover{transform:translateY(-2px);box-shadow:var(--shadow)}
.ctb tbody tr:hover td{background:color-mix(in srgb,var(--panel2) 70%,transparent)}
.ctb .warn-t{color:var(--warn)}
.ctb .dn{color:var(--bad)}
.ctb .up{color:var(--ok)}
.ctb .chk{display:flex;gap:6px;align-items:center;color:var(--txt);cursor:pointer;margin:0}
.ctb .stat{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px dashed var(--line)}
.ctb .tot{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0 2px;font-size:15px}
.ctb .tot b{font-size:24px;color:var(--gold2)}
.ctb .vuelto{padding:9px 11px;border:1px dashed var(--line);border-radius:9px;color:var(--mut);min-height:38px;display:flex;align-items:center;font-weight:600}
.ctb .chips{display:flex;gap:8px;flex-wrap:wrap}
.ctb .chip2{padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--panel2);color:var(--txt);cursor:pointer}
.ctb .chip2:hover{border-color:var(--gold)}
.ctb .chip2.on{background:linear-gradient(90deg,rgba(37,99,235,.28),rgba(37,99,235,.1));border-color:var(--gold);color:var(--gold2);font-weight:600}
.ctb .benef{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end}
.ctb .benef>div{background:var(--panel2);border:1px solid var(--line);border-radius:11px;padding:10px 12px}
.ctb .benef small{display:block;color:var(--mut)}
.ctb .benef b{font-size:17px;display:block}
.ctb .cbres{position:sticky;top:76px}
.ctb .stepper{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.ctb .stepper .st{display:flex;gap:10px;align-items:center;padding:11px 12px;border:1px solid var(--line);border-radius:12px;background:var(--panel);opacity:.7}
.ctb .stepper .st i{font-style:normal;width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--panel2);border:1px solid var(--line);font-weight:700;font-size:13px}
.ctb .stepper .st b{display:block;font-size:13px}
.ctb .stepper .st small{color:var(--mut)}
.ctb .stepper .st.done{opacity:1;border-color:rgba(47,191,138,.5)}
.ctb .stepper .st.done i{background:var(--ok);color:#06231a;border-color:var(--ok)}
.ctb .stepper .st.now{opacity:1;border-color:var(--gold)}
.ctb .stepper .st.now i{background:var(--gold);color:#241b00;border-color:var(--gold)}
.ctb .mini{padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:var(--panel2);margin-bottom:8px}
.ctb .mini .g{display:flex;justify-content:space-between;gap:8px}
.ctb .cfg-actions{display:flex;justify-content:flex-end;gap:6px;margin:0 0 8px;font-size:12px}
@media(max-width:760px){.ctb .stepper{grid-template-columns:1fr 1fr}
.ctb .benef{grid-template-columns:1fr}
.ctb .cbres{position:static}
}
.ctb .cfg-top{margin:0 0 14px}
.ctb .cfg-search{display:flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:13px;padding:4px 12px;max-width:720px}
.ctb .cfg-search:focus-within{border-color:var(--gold);box-shadow:0 0 0 3px rgba(37,99,235,.15)}
.ctb .cfg-search input{flex:1;border:0;background:transparent;padding:10px 4px;font-size:15px;outline:none}
.ctb .cfg-grid{display:grid;grid-template-columns:270px 1fr;gap:18px;align-items:start}
.ctb .cfg-nav{display:flex;flex-direction:column;gap:6px;position:sticky;top:76px}
.ctb .cfg-sec{display:flex;align-items:center;gap:11px;text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--txt);cursor:pointer}
.ctb .cfg-sec:hover{border-color:var(--gold)}
.ctb .cfg-sec.on{background:linear-gradient(90deg,rgba(37,99,235,.2),var(--panel));border-color:var(--gold)}
.ctb .cfg-sec>span:nth-child(2){flex:1;min-width:0}
.ctb .cfg-sec b{display:block;font-size:13.5px}
.ctb .cfg-sec small{display:block;color:var(--mut);font-size:11.5px;line-height:1.25}
.ctb .cfg-sic{font-size:18px;width:24px;text-align:center}
.ctb .cfg-n{font-size:11px;padding:2px 8px;border-radius:99px;background:var(--panel2);border:1px solid var(--line);color:var(--mut);white-space:nowrap}
.ctb .cfg-n.warn{background:rgba(242,180,65,.18);color:var(--warn);border-color:var(--warn)}
.ctb .cfg-mhead{display:flex;justify-content:space-between;gap:12px;align-items:flex-end;margin-bottom:12px;flex-wrap:wrap}
.ctb .cfg-mhead p{margin:2px 0 0}
.ctb .cfg-card{background:var(--panel);border:1px solid var(--line);border-radius:14px;margin-bottom:10px;overflow:hidden}
.ctb .cfg-card[hidden]{display:none}
.ctb .cfg-card.dirty{border-color:var(--warn)}
.ctb .cfg-card.open{box-shadow:var(--shadow)}
.ctb .cfg-head{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:0;background:transparent;color:var(--txt);text-align:left;cursor:pointer}
.ctb .cfg-head:hover{background:var(--panel2)}
.ctb .cfg-ht{flex:1;min-width:0}
.ctb .cfg-ht b{display:block;font-size:15px}
.ctb .cfg-ht small{display:block;color:var(--mut);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctb .cfg-card.open .cfg-ht small{display:none}
.ctb .cfg-dirty{font-size:11px;padding:2px 9px;border-radius:99px;background:rgba(242,180,65,.18);color:var(--warn);border:1px solid var(--warn)}
.ctb .cfg-chev{font-size:20px;transition:transform .2s;color:var(--mut)}
.ctb .cfg-card.open .cfg-chev{transform:rotate(90deg)}
.ctb .cfg-body{display:none;padding:2px 16px 16px;border-top:1px solid var(--line)}
.ctb .cfg-card.open .cfg-body{display:block}
.ctb .cfg-hit{background:rgba(37,99,235,.2);border-radius:6px;padding:1px 4px;outline:1px solid var(--gold)}
@media(max-width:900px){.ctb .cfg-grid{grid-template-columns:1fr}
.ctb .cfg-nav{position:static;flex-direction:row;overflow-x:auto;padding-bottom:6px}
.ctb .cfg-sec{flex:none;min-width:190px}
.ctb .cfg-sec small{display:none}
}
/* colores del sistema */
.ctb{--panel:var(--card);--panel2:color-mix(in srgb,var(--ink) 4%,var(--card));--txt:var(--ink);--bad:var(--red);--warn:#b45309;--info:#2563eb;--shadow:none}
html[data-theme=dark] .ctb{--warn:#f2b441;--info:#7db8ff}
.ctb{min-width:0;max-width:100%}.ctb .card{min-width:0;margin:0}.ctb .card>h3:first-child{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:0}
.ctb .kpi:after{display:none}.ctb .kpi small{font-size:.82rem}.ctb .kpi b{font-size:1.5rem;letter-spacing:-.01em}.ctb .kpi span{font-size:.8rem}
.ctb .ph h1{margin:0;font-size:1.55rem}.ctb .badge{font-size:.74rem;white-space:nowrap}.ctb .disc{font-size:.8rem}
.ctb .btn.wa,.ctb .btn.gold.pri{font-weight:700}.ctb .btn.bad{background:var(--red);color:#fff;border-color:transparent}.ctb .btn.ok{background:var(--ok);color:#fff;border-color:transparent}html[data-theme=dark] .ctb .btn.ok,html[data-theme=dark] .ctb .btn.bad{color:#10140f}
.ctb th,.ctb td{white-space:nowrap}.ctb .tw table{min-width:max-content;width:100%}
.ctb .chips button,.ctb .tabs button{min-height:38px;font-size:.88rem;font:inherit;color:inherit}.ctb .chips button.on,.ctb .tabs button.on{color:#fff}
.ctb .fr label,.ctb label{margin-top:0}
#ctb-capa #ctb-modal{z-index:190}#ctb-capa .mbox{background:var(--card);color:var(--ink);border-radius:22px;padding:1.3rem 1.4rem}#ctb-capa .mh h2{margin:0;font-size:1.25rem}
#ctb-tabs .ux-tabs{margin-bottom:.7rem}#ctb-tabs .ux-tabs.ctb-sub a{min-height:38px;font-size:.93em;font-weight:500}#ctb-tabs .ctb-n{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;margin-left:.4rem;border-radius:99px;font-size:.72rem;font-weight:700;background:color-mix(in srgb,var(--red) 16%,transparent);color:var(--red)}
.ctb-haz{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.7rem;margin-bottom:1rem}.ctb-haz button{font:inherit;color:inherit;text-align:left;display:flex;align-items:center;gap:.7rem;min-height:62px;padding:.6rem .9rem;border:1px solid var(--line);border-radius:16px;background:var(--card);cursor:pointer}.ctb-haz button:hover,.ctb-haz button:focus-visible{border-color:var(--gold);outline:none}.ctb-haz span{font-size:1.5rem;line-height:1}.ctb-haz b{font-size:.93rem;line-height:1.2}
@media (max-width:1100px){.ctb .g3{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.ctb .g3,.ctb .g2{grid-template-columns:1fr}#ctb-capa #ctb-modal{padding:0;align-items:flex-end}#ctb-capa .mbox{border-radius:22px 22px 0 0;max-height:94vh;overflow:auto}.ctb .cbgrid{grid-template-columns:1fr}.ctb .kpi b{font-size:1.2rem;overflow-wrap:anywhere}.ctb .agcal{overflow-x:auto}.ctb .clihead .qa{width:100%}.ctb-haz{grid-template-columns:1fr 1fr}#ctb-tabs .ux-tabs{flex-wrap:nowrap;overflow-x:auto}}
#printArea{display:none}@media print{body.printing>*:not(#printArea){display:none!important}body.printing{background:#fff}body.printing #printArea{display:block!important}#printArea .btn,#printArea .mh .btn,#printArea .noprint{display:none!important}}

.ctb .card h3{justify-content:flex-start}.ctb .card h3>button,.ctb .card h3>span.mut,.ctb .card h3>small{margin-left:auto}.ctb .ph h1 small,.ctb .ph h1 .mut,.ctb .ph h1 .badge{margin-left:.5rem}
.ctb .g6 .ux-ki{display:none!important}.ctb .kpi[style*="border-left"]::before{display:none!important}
.ctb .vbt-nm:has(.cav)>.vbt-av,.ctb .vbt-nm:has(.avatar)>.vbt-av{display:none!important}
.ctb input[type=checkbox],.ctb input[type=radio]{width:20px;height:20px;min-height:0;flex:none;accent-color:var(--gold)}.ctb label:has(>input[type=checkbox]){display:flex;gap:.5rem;align-items:center}
.ctb .btn.wa{color:#fff!important}
html[data-theme=light] .ctb .agv{color:#1e40af}html[data-theme=light] .ctb .agt{color:#1e3a8a}html[data-theme=light] .ctb .agv.ok{color:#166534}html[data-theme=light] .ctb .tcb.lA{color:#1d4ed8}html[data-theme=light] .ctb .tcb.lB{color:#15803d}html[data-theme=light] .ctb .tcb.lC{color:#6d28d9}html[data-theme=light] .ctb .tcb.lM{color:#92400e}
.ctb .agt i{font-size:10px;line-height:15px}

@media (max-width:760px){.ctb .ux-ki{display:none!important}}
[data-act=repPos],#view:has(#mn-mods) .vbm-card:not(#mn-mods){display:none!important}
`;(document.head||document.documentElement).appendChild(s);})();
