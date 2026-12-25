/* quien cuenta a ciegas no ve lo esperado: se tapan esos importes en pantalla */
function tapaEsperado(r){if(!r)return;const E=/esperado|deber[ií]a haber|diferencia|^ingresos|^ventas|^aportes/i,X='Al cerrar',set=x=>{if(x&&x.textContent!==X&&/\d/.test(x.textContent))x.textContent=X;};
 r.querySelectorAll('.kpi,.kv>div,.it').forEach(k=>{const l=k.querySelector('.l,small,.tx,.kl')||k.firstElementChild;if(l&&E.test(l.textContent.trim())){const v=k.querySelector('.v,b:last-child');if(v&&!l.contains(v))set(v);}});
 r.querySelectorAll('table').forEach(t=>{const H=[...t.querySelectorAll('thead th')];H.forEach((h,i)=>{if(/esperado|diferencia/i.test(h.textContent))t.querySelectorAll('tbody tr').forEach(f=>set(f.children[i]));});});
 r.querySelectorAll('option').forEach(o=>{const n=o.textContent.replace(/ · esperado .*/,'');if(n!==o.textContent)o.textContent=n;});
 r.querySelectorAll('h2,h3').forEach(h=>{if(!/por medio|por rubro/i.test(h.textContent))return;let n=h.nextElementSibling;if(n&&!n.dataset.tap&&/\$/.test(n.textContent)){n.dataset.tap=1;n.innerHTML='<p class="hint muted">Se ve al cerrar la caja.</p>';}});}
