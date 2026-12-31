/* ===== nc-a · Capa NC · Movimiento Inteligente: un solo usuario, con cuenta propia (sin nube) =====
   Desde el 31/12/2026 usa el ingreso de Vincular Business (modulos/sistema/p106-acceso-local.js): correo y clave, PIN, huella o rostro.
   La cuenta sigue en S.cfg.ncCuenta {email, rec}. Quien la había creado con Gmail y PIN entra igual, y el sistema le pide elegir su clave. */
(function(){
if(typeof isNC!=='function'||!isNC()||typeof VB_ACCESO!=='function')return;
const cta=()=>(S&&S.cfg&&S.cfg.ncCuenta)||null;
const ACC=VB_ACCESO({nombre:'Movimiento Inteligente',solo:true,marca:'#0f9f8a',listo:()=>!!S,bloq:()=>false,cuenta:cta,restaurar:'ncRest',
 lado:[['⭐','Alumnos y planes','Quién está al día y a quién se le vence'],['📅','Agenda y asistencia','Tus sesiones de hoy, a la vista'],['🏋️','Programas','Los armás y los mandás en minutos']],ladoTxt:'Alumnos, agenda, programas y cobros en un solo lugar.',
 datos:()=>({n:'Nahuel',a:'Cornu',m:''}),ir:()=>{if(location.hash==='#panel/ginicio')route();else location.hash='#panel/ginicio';},
 crearCuenta:(u,rec)=>{S.cfg=S.cfg||{};S.cfg.ncCuenta={email:u.mail,rec,at:Date.now()};try{if(S.puestos&&S.puestos[0])S.puestos[0].holders=u.nombre+' '+u.apellido;}catch(e){}audit('CUENTA_CREADA','Cuenta única creada con '+u.mail);}});
showLogin=function(){const c=cta(),u=S.users[0];if(c&&u&&!u.mail&&c.email)u.mail=c.email;if(!c)S.users=S.users.slice(0,1).map(x=>({id:'u-adm',name:x.name,role:'admin'}));return ACC.login.apply(this,arguments);};
})();
