/* ---------- seguridad y copias de la app original de claude.ai ----------
   - Copia diaria completa al abrir (dueño): colección copias, índice en privado/copias.
   - Recuperar lo borrado y descargar un archivo.
   - El vendedor no recibe sueldos, nómina, arriendos ni costos fijos: solo el resumen config/equipo.
   Los permisos de verdad están en las reglas de la base de datos (ver herramientas/SEGURIDAD.md). */
window.pmSeguro=function(PM){
const {S,A,VISTAS,$,esc,ico,hoy,diasA,toast,abrir,cerrar,dibujar,redibujar,errorDb}=PM;
const COLS=['config','privado','productos','ventas','servicios','salidas','cargas','compras','novedades','clientes','fiados','empleados','nomina','anticipos','vehiculos','ingFuentes','ingresos','corrCuentas','corrMov','corrCierres','prestados','turnos','cajas','redes','redVideos'];
const TROZO=110000,NOMBRE={config:'ajustes',cargas:'cargas de mercancía y piña',privado:'panel financiero y ajustes privados',prestados:'cosas prestadas',fiados:'cuentas por cobrar',turnos:'turnos',ingFuentes:'arriendos',corrCuentas:'cuentas del corresponsal',corrMov:'movimientos del corresponsal',corrCierres:'cierres del corresponsal',redes:'medidor de redes',redVideos:'videos revisados',nomina:'nómina',vehiculos:'vehículos'};
const dd=d=>new Date(d+'T12:00').toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'});
const plano=x=>JSON.parse(JSON.stringify(x));
/* lee toda la base; si algo no llega completo, falla en vez de guardar una copia a medias */
async function leerTodo(){const o={};for(const c of COLS){const s=await S.db.collection(c).get();if(s.metadata&&s.metadata.fromCache)throw{code:'unavailable'};s.docs.forEach(d=>{const k=c+'/'+d.id;if(k!=='privado/copias')o[k]=d.data()})}return o}
const indice=async()=>{const s=await S.db.doc('privado/copias').get();if(s.metadata&&s.metadata.fromCache)throw{code:'unavailable'};return s.exists?plano(s.data()):{lista:[]}};
let haciendo=false;
async function copiar(forzar){
  if(haciendo||!S.owner||S.demo||!S.db)return;haciendo=true;
  try{
    const I=await indice(),dia=hoy(),L=I.lista||[];S.copias=I;
    if(!forzar&&L.some(x=>x.dia===dia)){redibujar();return}
    const o=await leerTodo(),n=Object.keys(o).length;if(!n)return;
    const t=JSON.stringify(o),P=[];for(let i=0;i<t.length;i+=TROZO)P.push(t.slice(i,i+TROZO));
    const id=dia+'-'+Date.now();
    for(let i=0;i<P.length;i++)await S.db.doc('copias/'+id+'-'+i).set({dia,p:i,t:P[i]});
    const antes=L[0],menos=!!(antes&&n<antes.docs*.7);
    const todas=[{id,dia,fecha:Date.now(),docs:n,partes:P.length},...L.filter(x=>x.dia!==dia)].sort((a,b)=>a.dia<b.dia?1:-1),meses=new Set();
    /* quedan 10 días seguidos y la primera de cada uno de los últimos 6 meses; si faltan datos no se borra ninguna */
    const primera={};todas.forEach(x=>{primera[x.dia.slice(0,7)]=x.id});Object.keys(primera).sort().reverse().slice(0,6).forEach(m=>meses.add(primera[m]));
    const quedan=menos?todas:todas.filter((x,i)=>i<10||meses.has(x.id));
    I.lista=quedan;I.menos=menos;await S.db.doc('privado/copias').set(I);S.copias=I;
    const viva=new Set(quedan.map(x=>x.id));for(const x of L)if(!viva.has(x.id))for(let i=0;i<x.partes;i++)try{await S.db.doc('copias/'+x.id+'-'+i).delete()}catch{}
    S.copiaErr=false;redibujar();return true;
  }catch(e){S.copiaErr=true;redibujar();if(forzar)errorDb(e)}finally{haciendo=false}
}
async function abrirCopia(x){let t='';for(let i=0;i<x.partes;i++){const s=await S.db.doc('copias/'+x.id+'-'+i).get();if(!s.exists)throw{code:'unavailable'};t+=s.data().t}return JSON.parse(t)}
function tarjeta(){
  const I=S.copias||{lista:[]},L=I.lista||[],u=L[0];
  return `<div class="card" style="display:flex;flex-direction:column;gap:8px" id="sgCopias"><h3>🔒 Copias de seguridad</h3>
    ${S.copiaErr?'<div class="aviso t-ro">Hoy no se pudo hacer la copia. Revisen el internet y toquen “Hacer copia ahora”.</div>':''}
    ${I.menos?'<div class="aviso t-am">Hoy hay muchos menos datos que antes. Si no borraron nada a propósito, abran una copia anterior y toquen “Recuperar lo borrado”.</div>':''}
    <div style="font-weight:700">${u?`Última copia: <b>${dd(u.dia)}</b>, con ${u.docs} registros. Se hace sola cada día al abrir la app como dueño.`:'La primera copia se hace sola en unos segundos.'}</div>
    <div class="grid2"><button class="btn s" data-act="sgCopiar">Hacer copia ahora</button><button class="btn p" data-act="sgBajar">💾 Descargar archivo</button></div>
    <div class="suave" style="font-weight:700;font-size:13.5px">${I.bajada?`Último archivo descargado: ${dd(I.bajada)}.`:'Todavía no han descargado ningún archivo.'} Descárguenlo una vez por semana y guárdenlo fuera de la app. Tiene los datos del negocio: no lo compartan.</div>
    ${L.length?`<details><summary style="font-weight:900;cursor:pointer;min-height:30px">Recuperar información borrada</summary><div class="lista">${L.map(x=>`<div class="it"><div class="tx">${dd(x.dia)}<small>${x.docs} registros</small></div><button class="btn s chico" data-act="sgVer" data-id="${esc(x.id)}">Ver qué falta</button></div>`).join('')}</div></details>`:''}</div>`}
const ajustes=VISTAS.ajustes;
VISTAS.ajustes=function(){const h=ajustes.apply(this,arguments);return S.owner&&!S.demo?h.replace('</h2>','</h2>'+tarjeta()):h};
const inicio=VISTAS.inicio;
VISTAS.inicio=function(){const h=inicio.apply(this,arguments),I=S.copias;if(!S.owner||S.demo||!I)return h;
  const viejo=!I.bajada||-diasA(I.bajada)>=15;return viejo||S.copiaErr||I.menos?`<a class="aviso t-am" href="#ajustes" style="display:block;text-decoration:none;font-weight:800">🔒 ${S.copiaErr?'Hoy no se pudo hacer la copia de seguridad.':I.menos?'Hoy hay muchos menos datos que ayer. Revisen las copias.':'Descarguen el archivo de copia de seguridad.'} Abrir ›</a>`+h:h};
Object.assign(A,{
  sgCopiar:async b=>{b.disabled=true;b.textContent='Guardando…';if(await copiar(true))toast('Copia guardada ✓');else redibujar()},
  sgBajar:async b=>{b.disabled=true;
    try{const d=S.baja||(S.baja=await window.claude.use('downloads'));if(!d){toast('Aquí no se puede descargar. Abran la app en el navegador.');return}
      const o=await leerTodo(),f='parador-copia-'+hoy()+'.json';await d.save({filename:f,data:new Blob([JSON.stringify({app:'Parador Mayanes',dia:hoy(),datos:o})],{type:'application/json'})});
      const I=await indice();I.bajada=hoy();await S.db.doc('privado/copias').set(I);S.copias=I;toast('Archivo descargado ✓ Guárdenlo en un lugar seguro.')
    }catch(e){if(!(e&&e.code==='declined'))toast('No se pudo descargar. Intenten otra vez.')}finally{b.disabled=false;redibujar()}},
  sgVer:async b=>{const x=(S.copias.lista||[]).find(c=>c.id===b.dataset.id);if(!x)return;b.disabled=true;b.textContent='Revisando…';
    try{const v=await abrirCopia(x),a=await leerTodo(),F=Object.keys(v).filter(k=>!(k in a)),n={};F.forEach(k=>{const c=k.split('/')[0];n[c]=(n[c]||0)+1});S.sgFalta={v,F};
      abrir(`<div class="entre"><h3>Copia del ${dd(x.dia)}</h3><button class="cuad" data-act="cerrar" aria-label="Cerrar">${ico('x')}</button></div>
      ${F.length?`<div style="font-weight:700">Esto estaba en la copia y hoy no está:</div><div class="lista">${Object.entries(n).map(([c,q])=>`<div class="it"><div class="tx">${esc(NOMBRE[c]||c)}</div><div class="der">${q}</div></div>`).join('')}</div>
      <div class="aviso t-az">Solo vuelve lo que falta. Lo que tienen hoy no se cambia. También vuelve lo que hayan borrado a propósito.</div><button class="btn p w" data-act="sgRecuperar">Recuperar lo borrado</button>`:'<div class="aviso t-ok">✓ No falta nada: todo lo de esa copia sigue en la app.</div>'}`)
    }catch(e){toast('No se pudo abrir la copia. Intenten otra vez.')}finally{b.disabled=false;b.textContent='Ver qué falta'}},
  sgRecuperar:async b=>{if(!b.dataset.ok){b.dataset.ok='1';b.textContent='¿Seguro? Toquen otra vez';return}const q=S.sgFalta;if(!q)return;b.disabled=true;let n=0;
    try{for(const k of q.F){const s=await S.db.doc(k).get();if(!s.exists){await S.db.doc(k).set(plano(q.v[k]));n++;b.textContent=`Recuperando ${n} de ${q.F.length}…`}}S.sgFalta=null;cerrar();toast(`Se recuperaron ${n} registros ✓`)}catch(e){b.disabled=false;b.textContent='Seguir recuperando';errorDb(e)}}
});
/* resumen para el vendedor: nombres (sin sueldos), solicitudes y total que salió o entró a la caja hoy */
const suma=(L,f)=>L.reduce((a,x)=>a+(+f(x)||0),0);
function equipo(){const h=hoy(),N=S.nomina.filter(m=>m.tipo!=='pago'&&m.solicita!==m.aprueba).sort((a,b)=>b.fecha-a.fecha).slice(0,30);
  return plano({dia:h,lista:S.empleados.filter(e=>e.activo!==false).map(e=>({id:e.id,nombre:e.nombre})).sort((a,b)=>a.id<b.id?-1:1),
    nomina:suma(S.nomina.filter(m=>m.dia===h&&m.estado==='aprobada'&&m.fuente==='Efectivo de la caja'),m=>m.valor),otros:suma(S.ingresos.filter(i=>i.dia===h&&i.aCaja),i=>i.valor),
    sol:N.map(m=>({id:m.id,empleado:m.empleado||'',tipo:m.tipo,valor:+m.valor||0,fecha:m.fecha,dia:m.dia,estado:m.estado,solicita:m.solicita||'',aprueba:m.aprueba||'',desc:m.desc||''}))})}
let tE=null,ultimo='';
S.sgEquipo=()=>{if(!S.owner||S.demo||!S.db)return;if(S.sgBuzon)S.sgBuzon();clearTimeout(tE);tE=setTimeout(async()=>{
  if(!S.sgListo||['empleados','nomina','ingresos'].some(c=>!S.sgListo[c]))return;const d=equipo(),t=JSON.stringify(d);if(t===ultimo||!(d.lista.length||d.sol.length||d.nomina||d.otros||ultimo))return;
  try{const s=await S.db.doc('config/equipo').get();if(!s.exists||JSON.stringify({dia:s.data().dia,lista:s.data().lista,nomina:s.data().nomina,otros:s.data().otros,sol:s.data().sol})!==t)await S.db.doc('config/equipo').set(d);ultimo=t}catch{}},1500)};
/* buzón de anticipos: el vendedor pide en anticipos; la app del dueño lo pasa a nómina, siempre como pendiente */
async function recoger(L){for(const a of L){const d=a.data(),k='nomina/'+a.id;if(!d||!(+d.valor>0)||!S.empleados.some(e=>e.id===d.empleado))continue;
  try{const s=await S.db.doc(k).get();if(!s.exists)await S.db.doc(k).set({empleado:String(d.empleado),tipo:'anticipo',valor:Math.round(+d.valor),fecha:+d.fecha||Date.now(),dia:String(d.dia||hoy()),mes:String(d.mes||hoy().slice(0,7)),estado:'pendiente',solicita:String(d.solicita||''),aprueba:'',fuente:String(d.fuente||''),desc:String(d.desc||'').slice(0,300)});await S.db.doc('anticipos/'+a.id).delete()}catch{}}}
S.sgIniciar=db=>{
  if(S.demo)return;
  if(!S.owner){let eq={},buz=[];const armar=()=>{const d=eq,h=d.dia===hoy(),ya=new Set((d.sol||[]).map(x=>x.id));S.empleados=(d.lista||[]).map(e=>({...e,activo:true}));
    S.nomina=[...buz.filter(x=>!ya.has(x.id)),...(d.sol||[]),...(h&&d.nomina?[{id:'caja',tipo:'pago',empleado:'',dia:d.dia,estado:'aprobada',fuente:'Efectivo de la caja',valor:d.nomina,fecha:0}]:[])];
    S.ingresos=h&&d.otros?[{id:'caja',tipo:'Otro',dia:d.dia,mes:d.dia.slice(0,7),aCaja:true,valor:d.otros,fecha:0}]:[];redibujar()};
    db.doc('config/equipo').onSnapshot(s=>{eq=s.exists?s.data():{};armar()},()=>{});
    db.collection('anticipos').where('solicita','==',S.uid).onSnapshot(s=>{buz=s.docs.map(x=>({...x.data(),id:x.id,estado:'pendiente',aprueba:''}));armar()},()=>{});return}
  let pB=Promise.resolve(),buzon=[];db.collection('anticipos').onSnapshot(s=>{buzon=s.docs;pB=pB.then(()=>recoger(buzon))},()=>{});S.sgBuzon=()=>{if(buzon.length)pB=pB.then(()=>recoger(buzon))};
  db.doc('privado/ajustes').onSnapshot(s=>{S.priv=s.exists?s.data():null;redibujar()},()=>{});
  setTimeout(()=>copiar(),5000);setInterval(()=>{if(!document.hidden)copiar()},30*60e3);
};
};
