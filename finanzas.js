/* ---------- caja, cuentas por cobrar y panel financiero ----------
   - Caja: la abre solo la propietaria con su base; el vendedor registra, cierra y reporta cuánto hay.
   - Cuentas por cobrar: dinero (clientes, colección fiados) y cosas prestadas (colección prestados).
   - Panel financiero (solo propietaria): ganancias, ventas, cuánto tiene, activos fijos y deudas, por fechas.
     Lo privado vive en privado/finanzas y privado/fotos-AAAA-MM: las reglas de la base solo dejan entrar a la propietaria.
     La "foto" guarda cada día cuánto había en mercancía, activos, caja y deudas, para poder comparar fechas. */
window.pmFinanzas=function(PM){
const {S,A,VISTAS,RUTAS,SECC,DEMO,$,$$,esc,num,norm,ico,hoy,mes,fechaC,sum,prod,stock,nm,vacio,nov,toast,abrir,cerrar,dibujar,redibujar,errorDb,calcCaja,porCobrar,deudores,antPend,prestamoSaldo,sueldoMes,cfg,debeTienda,secDe,valServ,NOM_FUENTE,FUENTES}=PM;
document.head.insertAdjacentHTML('beforeend',`<style>
.fi-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}@media(max-width:559px){.fi-g{grid-template-columns:1fr}}
.fi-t td{padding:9px 0}.fi-t td:last-child{white-space:nowrap}.fi-t .st td{font-weight:900;border-top:2px solid var(--line)}
.fi-f{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.fi-x{overflow-x:auto}.fi-x table{width:100%;border-collapse:collapse;font-weight:700}.fi-x th{font-size:13px;color:var(--soft);text-align:right;padding:6px 0 6px 10px;white-space:nowrap}.fi-x th:first-child,.fi-x td:first-child{text-align:left;padding-left:0;white-space:normal}.fi-x td{text-align:right;padding:9px 0 9px 10px;border-top:1px solid var(--line);white-space:nowrap}.fi-x .st td{font-weight:900;border-top:2px solid var(--soft)}
.fi-n{color:var(--soft);font-weight:700;font-size:13.5px;line-height:1.45}
@media(max-width:559px){.fi-x table{font-size:13.5px}.fi-x td,.fi-x th{padding-left:7px}.fi-c table{font-size:12px;letter-spacing:-.02em}.fi-c th{font-size:12px}.fi-c td,.fi-c th{padding-left:5px}}
</style>`);
const cab=t=>`<div class="entre"><h3>${t}</h3><button class="cuad" data-act="cerrar" aria-label="Cerrar">${ico('x')}</button></div>`;
const z=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`,masD=(f,n)=>{const d=new Date(f+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
const corta=f=>new Date(f+'T12:00').toLocaleDateString('es-CO',{day:'numeric',month:'short',year:f.slice(0,4)===hoy().slice(0,4)?undefined:'numeric'});
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const base=()=>({fecha:Date.now(),dia:hoy(),mes:mes()});
const kpi=(t,v,n,c='')=>`<div class="card kpi"><small>${t}</small><b class="${c}">${v}</b>${n?`<small>${n}</small>`:''}</div>`;
const nombra=(r,t)=>{const x=RUTAS.find(x=>x.id===r);if(x)x.t=t};
nombra('fiados','Cuentas por cobrar');nombra('cuentas','Panel financiero');
SECC.unshift([/panel|financ|pyg|activos?\b|vitrina|nevera|enfriador|patrimonio/,'cuentas'],[/por cobrar|prestad|herramienta|envase/,'fiados']);

/* ================= caja: la abre la propietaria ================= */
const caja0=VISTAS.caja;
VISTAS.caja=function(){if(S.owner||S.caja)return caja0.apply(this,arguments);
  return `<h2>Caja de hoy</h2><div class="card" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:19px">La caja todavía no está abierta</b><div style="font-weight:700;line-height:1.5">La abre la administradora con la base del día. Apenas la abra, aparece aquí sola.</div><a class="btn p w" href="#vender">Ir a vender</a><div class="fi-n">Lo que registres mientras tanto queda guardado y se suma a la caja de hoy.</div></div>`};
const abre0=A.abrirCaja;A.abrirCaja=function(){if(!S.owner){toast('La caja la abre la administradora.');return}return abre0.apply(this,arguments)};
const inicio0=VISTAS.inicio;
VISTAS.inicio=function(){const h=inicio0.apply(this,arguments);return S.owner&&!S.caja?'<a class="aviso t-am" href="#caja" style="text-decoration:none;display:block;font-weight:800">La caja de hoy no se ha abierto. Ábrela con la base para que registren ventas ›</a>'+h:h};

/* ================= cuentas por cobrar ================= */
S.prestados=[];S.cxT='dinero';
const vivosP=()=>S.prestados.filter(p=>!p.devuelto).sort((a,b)=>a.fecha-b.fecha);
const dias=ms=>Math.max(0,Math.round((new Date(hoy()+'T12:00')-new Date(iso(new Date(ms))+'T12:00'))/864e5));
const hace=ms=>{const d=dias(ms);return d?d===1?'ayer':`hace ${d} días`:'hoy'};
const fiados0=VISTAS.fiados;
const filaP=p=>`<div class="it" style="flex-wrap:wrap"><div class="tx">${esc(p.cosa)}${p.cant>1?' · '+p.cant:''}<small><b>${esc(p.quien)}</b> · ${p.devuelto?`devuelto ${fechaC(p.devEn)}, recibió ${esc(nm(p.recibio))}`:`se lo llevó ${hace(p.fecha)}, ${fechaC(p.fecha)}`} · lo prestó ${esc(nm(p.presto))}${p.tel?' · '+esc(p.tel):''}${p.nota?' · '+esc(p.nota):''}</small>${!p.devuelto&&dias(p.fecha)>=8?'<span class="tag t-am">lleva muchos días</span>':''}</div>${p.devuelto?'<div class="der ok">✓</div>':`<button class="btn p chico" data-act="prDev" data-id="${esc(p.id)}">Ya lo devolvió</button>`}</div>`;
VISTAS.fiados=function(){
  const P=vivosP(),D=S.prestados.filter(p=>p.devuelto).sort((a,b)=>b.devEn-a.devEn).slice(0,15),din=S.cxT!=='especie';
  const tabs=`<div class="titulo"><h2>Cuentas por cobrar</h2></div><div class="gs"><button type="button" data-act="cxTab" data-k="dinero" style="min-height:0${din?';border:2px solid var(--verde)':''}"><b>Dinero</b><small>Fiados, préstamos y trabajos</small><em>${$$(porCobrar())}</em></button><button type="button" data-act="cxTab" data-k="especie" style="min-height:0${din?'':';border:2px solid var(--verde)'}"><b>Cosas prestadas</b><small>Herramientas, envases, cocas</small><em>${P.length===1?'1 sin devolver':P.length+' sin devolver'}</em></button></div>`;
  if(din)return tabs+`<button class="btn p w" data-act="cxDinero" style="font-size:18px;padding:16px">Anotar lo que nos quedaron debiendo</button>`+fiados0.apply(this,arguments).replace(/^<div class="titulo">.*?<\/div>/s,'').replace('Aún no hay clientes de fiado. Toca “+ Cliente” para pasar la libreta a la app.','Nadie debe todavía.');
  return tabs+`<button class="btn p w" data-act="prNuevo" style="font-size:18px;padding:16px">${ico('mic')}Anotar algo prestado</button>
  <div class="fi-n" style="text-align:center">Toca y habla: “le presté un destornillador a Pedro”</div>
  <div class="card"><h3>Sin devolver</h3><div class="lista">${P.map(filaP).join('')||'<div class="suave" style="font-weight:700;padding:8px 0">No hay nada prestado.</div>'}</div></div>
  ${D.length?`<div class="card"><h3>Ya lo devolvieron</h3><div class="lista">${D.map(filaP).join('')}</div></div>`:''}`};
/* "le presté un destornillador a Pedro", "Pedro se llevó dos envases", "doña María me debe una coca" */
const CANT={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,doce:12};
const mayus=s=>s.replace(/^\p{L}/u,c=>c.toUpperCase()),nombreP=s=>s.trim().split(/\s+/).map(w=>/^(de|del|la|el|los)$/i.test(w)?w.toLowerCase():mayus(w)).join(' ');
function leePrest(t){
  t=t.trim().replace(/[.!]+$/,'');let m,quien='',cosa='';const V='(?:prest(?:é|e|amos|ó|o|ar|arle|ado|ada)|llev[oó])';
  if(m=t.match(/^(.+?)\s+(?:se llev[oó]|(?:me|nos)\s+(?:qued[oó]\s+debiendo|debe|tiene))\s+(.+)$/i))[,quien,cosa]=m;
  else if(m=t.match(new RegExp(V+'\\s+a\\s+(.+?)\\s+((?:un|una|el|la|los|las|dos|tres|cuatro|cinco|seis|\\d+)\\s+.+)$','i')))[,quien,cosa]=m;
  else if(m=t.match(new RegExp(V+'\\s+(.+)\\s+a\\s+(.+)$','i')))[,cosa,quien]=m;
  if(!cosa)return null;let cant=1;cosa=cosa.trim();const p=cosa.split(/\s+/),k=norm(p[0]);
  if(CANT[k]||/^\d+$/.test(k)){cant=CANT[k]||+k;cosa=p.slice(1).join(' ')}else cosa=cosa.replace(/^(el|la|los|las)\s+/i,'');
  return {quien:nombreP(quien.replace(/^(a|que|hoy)\s+/i,'')),cosa:mayus(cosa),cant}}
const clientes=()=>`<datalist id="cxCli">${S.clientes.map(c=>`<option value="${esc(c.nombre)}">`).join('')}</datalist>`;
function hojaPrest(){abrir(`${cab('Anotar algo prestado')}
  <label class="campo">Dilo en una frase<div class="fila"><button class="cuad mic" data-act="dictar" data-t="prTxt" aria-label="Hablar">${ico('mic')}</button><textarea class="in" id="prTxt" rows="2" data-nomic placeholder="Le presté un destornillador a Pedro"></textarea></div></label>
  <label class="campo">¿Quién se lo llevó?<input class="in" id="prQuien" list="cxCli" autocomplete="off" placeholder="Pedro"></label>${clientes()}
  <div class="grid2"><label class="campo">¿Qué se llevó?<input class="in" id="prCosa" autocomplete="off" placeholder="Destornillador"></label><label class="campo">¿Cuántos?<input class="in" id="prCant" inputmode="numeric" value="1"></label></div>
  <div class="grid2"><label class="campo">Celular (opcional)<input class="in" id="prTel" inputmode="tel" autocomplete="off"></label><label class="campo">Nota (opcional)<input class="in" id="prNota" autocomplete="off" placeholder="Lo trae mañana"></label></div>
  <button class="btn p w" data-act="prGuardar" style="font-size:17px;padding:15px">Guardar</button>`)}
function leeCampo(){const r=leePrest($('#prTxt')?.value||'');if(!r)return;$('#prQuien').value=r.quien;$('#prCosa').value=r.cosa;$('#prCant').value=r.cant}
S.alDictar.prTxt=leeCampo;
document.addEventListener('input',e=>{if(e.target.id==='prTxt')leeCampo()});
/* deuda en dinero: queda en la cuenta de la persona, igual que un fiado, y se paga con abonos */
async function anotaDeuda(quien,valor,desc,clase,salida){
  let c=S.clientes.find(c=>norm(c.nombre).trim()===norm(quien).trim()),cid=c&&c.id;
  if(!cid)cid=(await S.db.collection('clientes').add({nombre:quien,tel:'',nota:'',cupo:0,creado:Date.now()})).id;
  await S.db.collection('fiados').add({...base(),cliente:cid,tipo:'fiado',valor,vendedor:S.uid,desc:[clase==='Fiado'?'':clase,desc].filter(Boolean).join(': '),pago:'',venta:'',clase,...(salida?{salida}:{})})}
S.cobraPrest=(quien,valor,desc,sal)=>anotaDeuda(quien,valor,desc,'Plata prestada',sal);
/* si se anula la salida, también se deshace lo que movió en las deudas */
S.trasAnular=async s=>{for(const m of S.fiados.filter(m=>m.salida===s.id))await S.db.doc('fiados/'+m.id).delete();
  if(s.deudaId)await cambiaF(d=>{const c=d.deudas.find(c=>c.id===s.deudaId);if(c)c.ab=Math.max(0,(+c.ab||0)-(+s.valor||0))})};
function hojaDinero(){const T=['Trabajo','Fiado',...(S.owner?['Plata prestada']:[]),'Otra cosa'];abrir(`${cab('Nos quedaron debiendo')}
  <label class="campo">¿Quién debe?<input class="in" id="cdQuien" list="cxCli" autocomplete="off" placeholder="Doña María"></label>${clientes()}
  <div class="campo">¿Por qué debe?<div class="chips">${T.map((t,i)=>`<label class="chip"><input type="radio" name="cdT" value="${t}" ${i?'':'checked'}>${t}</label>`).join('')}</div></div>
  <label class="campo">¿Cuánto debe?<input class="in" id="cdVal" inputmode="numeric" placeholder="50000" style="font-size:20px;font-weight:900"></label>
  <label class="campo">¿De qué es?<input class="in" id="cdDesc" autocomplete="off" placeholder="Arreglo de la moto"></label>
  ${S.owner?`<label class="campo" id="cdFu" style="display:none">¿De dónde salió la plata?<select class="in" id="cdFuente">${FUENTES.map(f=>`<option value="${f}">${esc(NOM_FUENTE[f]||f)}</option>`).join('')}</select></label>`:''}
  <button class="btn p w" data-act="cdGuardar" style="font-size:17px;padding:15px">Guardar</button>`)}
document.addEventListener('change',e=>{if(e.target.name==='cdT'&&$('#cdFu'))$('#cdFu').style.display=e.target.value==='Plata prestada'?'':'none'});
Object.assign(A,{cxTab:b=>{S.cxT=b.dataset.k;dibujar()},prNuevo:hojaPrest,cxDinero:hojaDinero,
  prGuardar:async b=>{const quien=$('#prQuien').value.trim(),cosa=$('#prCosa').value.trim();if(!quien||!cosa){toast(quien?'Escribe qué se llevó.':'Escribe quién se lo llevó.');return}b.disabled=true;
    const cant=Math.max(1,num($('#prCant').value)||1);
    try{await S.db.collection('prestados').add({...base(),quien,cosa,cant,tel:$('#prTel').value.trim(),nota:$('#prNota').value.trim(),presto:S.uid,devuelto:false});await nov(`Prestó a ${quien}: ${cant>1?cant+' ':''}${cosa}`,'prestado');cerrar();toast('Anotado ✓ Queda pendiente hasta que lo devuelva')}catch(e){errorDb(e);b.disabled=false}},
  prDev:async b=>{if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='¿Seguro? Toca otra vez';return}b.disabled=true;const p=S.prestados.find(p=>p.id===b.dataset.id);if(!p)return;
    try{await S.db.doc('prestados/'+p.id).update({devuelto:true,devEn:Date.now(),recibio:S.uid});await nov(`${p.quien} devolvió: ${p.cant>1?p.cant+' ':''}${p.cosa}`,'prestado');toast('Devuelto ✓')}catch(e){errorDb(e);b.disabled=false}},
  cdGuardar:async b=>{const quien=$('#cdQuien').value.trim(),valor=num($('#cdVal').value),desc=$('#cdDesc').value.trim(),t=document.querySelector('input[name=cdT]:checked').value;
    if(!quien||valor<=0){toast(quien?'Pon cuánto debe.':'Escribe quién debe.');return}if(t==='Plata prestada'&&!S.owner)return;b.disabled=true;
    try{let sal='';if(t==='Plata prestada'){const r=await S.db.collection('salidas').add({...base(),tipo:'Préstamo',proveedor:'',servicio:'',aQuien:quien,desc:desc||'Plata prestada',valor,fuente:$('#cdFuente').value,estado:'aprobada',solicita:S.uid,aprueba:S.uid,soporte:''});sal=r&&r.id||''}
      await anotaDeuda(quien,valor,desc,t,sal);
      await nov(`${quien} quedó debiendo ${$$(valor)}${desc?' · '+desc:''}`,'fiado');cerrar();toast('Guardado ✓ '+quien+' quedó en Cuentas por cobrar')}catch(e){errorDb(e);b.disabled=false}}});

/* ================= panel financiero ================= */
S.fin=null;S.fi={tab:'pyg',p:'hoy',a:'',b:''};
const F=()=>S.fin||{},activosF=d=>(F().activos||[]).filter(a=>(!a.f||a.f<=d)&&(!a.baja||a.baja>d)),valA=a=>(+a.v||0)*(+a.cant||1);
const rango=()=>{const h=hoy(),{p,a,b}=S.fi;if(p==='ayer'){const y=masD(h,-1);return [y,y]}if(p==='7')return [masD(h,-6),h];if(p==='mes')return [h.slice(0,8)+'01',h];
  if(p==='ant'){const u=masD(h.slice(0,8)+'01',-1);return [u.slice(0,8)+'01',u]}if(p==='x'&&a&&b)return a<=b?[a,b]:[b,a];return [h,h]};
const textoR=([a,b])=>a===b?a===hoy()?'hoy':'el '+corta(a):`del ${corta(a)} al ${corta(b)}`;
const mesesDe=([a,b])=>{const L=[];let m=a.slice(0,7);while(m<=b.slice(0,7)&&L.length<37){L.push(m);const [y,n]=m.split('-').map(Number);m=n===12?`${y+1}-01`:`${y}-${z(n+1)}`}return L};
/* los meses anteriores se piden una sola vez; el mes de hoy ya está en vivo. Si falla, espera a que la persona toque "Intentar" */
const MES={},FOT={},CAJ={},VEN={},yendo=new Set();let falla=false;
const una=(o,q,k,f)=>{if(k in o)return true;const t=q+k;if(!falla&&!yendo.has(t)){yendo.add(t);f().then(v=>{o[k]=v}).catch(()=>{falla=true}).finally(()=>{yendo.delete(t);redibujar()})}return false};
const pide=async(c,m)=>{const s=await S.db.collection(c).where('mes','==',m).get();if(s.metadata&&s.metadata.fromCache)throw 0;return s.docs.map(d=>({id:d.id,...d.data()}))};
const traeMes=m=>m===mes()||una(MES,'m',m,async()=>{const [ventas,servs,salidas,ingresos]=await Promise.all(['ventas','servicios','salidas','ingresos'].map(c=>pide(c,m)));return {ventas,servs,salidas,ingresos}});
const traeFotos=m=>m===mes()||una(FOT,'f',m,async()=>{const s=await S.db.doc('privado/fotos-'+m).get();return s.exists?s.data().dias||{}:{}});
const traeCaja=d=>d===hoy()||una(CAJ,'c',d,async()=>{const s=await S.db.doc('cajas/'+d).get();return s.exists?s.data():null});
/* ventas de un mes para turnos y comisiones; null = todavía vienen en camino */
S.ventasDe=m=>m===mes()?S.ventas:MES[m]?MES[m].ventas:una(VEN,'v',m,()=>pide('ventas',m))?VEN[m]:null;
S.redFalla=()=>falla;
const datos=R=>{const [a,b]=R,en=x=>x.dia>=a&&x.dia<=b,o={ventas:[],servs:[],salidas:[],ingresos:[]};
  mesesDe(R).forEach(m=>{const D=m===mes()?S:MES[m]||{};Object.keys(o).forEach(k=>o[k].push(...(D[k]||[]).filter(x=>en(x)&&!x.anulada)))});
  o.salidas=o.salidas.filter(s=>s.estado==='aprobada');o.nomina=S.nomina.filter(m=>en(m)&&m.estado!=='rechazada'&&m.estado!=='pendiente');o.abonos=S.fiados.filter(m=>en(m)&&m.tipo==='abono');
  o.corr=S.corrMov.filter(m=>m.tipo==='prestamo'&&m.devuelto&&m.devDia>=a&&m.devDia<=b);return o};
/* parte de los costos fijos y sueldos que le toca a esos días, sin contar días que no han llegado */
const partes=([a,b])=>{let t=0;const fin=b<hoy()?b:hoy();for(let d=a;d<=fin;d=masD(d,1)){const [y,m]=d.split('-').map(Number);t+=1/new Date(y,m,0).getDate()}return t};
function cuentas(R){const o=datos(R),de=(...t)=>sum(o.salidas.filter(s=>t.includes(s.tipo)),'valor'),p=partes(R);
  const r={o,ventas:sum(o.ventas,'total'),costo:sum(o.ventas,'costo'),emp:sum(o.ventas,'costoEmp'),serv:sum(o.servs,'ganancia'),terceros:sum(o.servs,'terceros'),cons:de('Consumo interno'),local:de('Gasto del negocio'),casa:de('Gasto de la casa'),
    compras:de('Pago a proveedor','Compra para vender'),fijos:Math.round(sum(cfg().fijos||[],'v')*p),sueldos:Math.round(sueldoMes()*p),extras:S.extrasEn?S.extrasEn(R[0],R[1],o.ventas):0,otros:sum(o.ingresos,'valor')};
  r.prod=r.ventas-r.costo;r.neta=r.prod+r.serv-r.emp-r.cons-r.local-r.fijos-r.sueldos-r.extras;r.queda=r.neta+r.otros-r.casa;return r}
function plata(o){const E={},X={},pon=(m,k,v)=>{if(+v)m[k]=(m[k]||0)+ +v};
  o.ventas.filter(v=>v.pago!=='Fiado').forEach(v=>pon(E,v.pago,v.total));o.servs.filter(s=>s.pago!=='Fiado').forEach(s=>pon(E,s.pago||'Efectivo',valServ(s)));o.abonos.forEach(m=>pon(E,m.pago||'Efectivo',m.valor));o.ingresos.forEach(i=>pon(E,i.pago||'Efectivo',i.valor));
  const N={'Pago a proveedor':'Proveedores','Compra para vender':'Mercancía','Pago de servicio':'Recibos de servicios','Gasto del negocio':'Gastos del local','Gasto de la casa':'Gastos de la casa','Préstamo':'Plata prestada'};
  o.salidas.filter(s=>!['Inventario','Préstamo del corresponsal'].includes(s.fuente)).forEach(s=>pon(X,N[s.tipo]||s.tipo,s.valor));o.nomina.forEach(m=>pon(X,'Empleados',m.valor));o.corr.forEach(m=>pon(X,'Devuelto al corresponsal',m.valor));
  return {E,X,entro:sum(Object.values(E),x=>x),salio:sum(Object.values(X),x=>x)}}
/* ---- lo que tiene y lo que debe ---- */
const debeEmp=()=>S.empleados.map(e=>({e,v:sum(antPend(e.id),'valor')+Math.max(0,prestamoSaldo(e.id))})).filter(x=>x.v>0);
const comprasD=()=>S.compras.filter(c=>c.estado==='recibida'&&c.pago==='A crédito').map(c=>({c,v:Math.max(0,(+(c.totalRecibido??c.total)||0)-(+c.abonado||0))})).filter(x=>x.v>0);
const pinaD=()=>S.cargas.filter(c=>c.pagoC==='debe'&&!c.anulada&&!c.espera).map(c=>({c,v:Math.max(0,(+c.valor||0)-(+c.abonado||0))})).filter(x=>x.v>0);
const otrasD=()=>(F().deudas||[]).map(c=>({c,v:Math.max(0,(+c.v||0)-(+c.ab||0))})).filter(x=>x.v>0);
const enCaja=c=>c&&c.cerrada?+c.contado||0:null;
function tengo(){const val=t=>sum(S.prods.filter(p=>(p.tipo==='insumo')===t),p=>Math.max(0,stock(p))*(+p.costo||0));
  return {inv:Math.round(val(false)),ins:Math.round(val(true)),act:sum(activosF(hoy()),valA),caja:S.caja?enCaja(S.caja)??calcCaja().debe:0,banco:+(F().banco||{}).v||0,cobrar:porCobrar(),emp:sum(debeEmp(),'v'),
    pagar:sum(comprasD(),'v')+sum(pinaD(),'v')+sum(otrasD(),'v')+debeTienda()}}
const totalT=t=>t.inv+t.ins+t.act+t.caja+t.banco+t.cobrar+t.emp-t.pagar;
/* foto del día: solo desde el equipo de la propietaria, cuando ya cargó todo y si algo cambió */
const DIA0=hoy();let ultF='',FHOY=null;
async function foto(){if(!S.owner||!S.listo||!S.db||!S.prods.length||hoy()!==DIA0||FHOY===null||S.fin===null||document.hidden)return;const t=tengo(),k=JSON.stringify(t);if(k===ultF)return;ultF=k;
  try{const r=S.db.doc('privado/fotos-'+mes()),s=await r.get();if(s.metadata&&s.metadata.fromCache){ultF='';return}const D=s.exists?JSON.parse(JSON.stringify(s.data())):{dias:{}};D.dias=D.dias||{};D.dias[hoy()]={...t,t:Date.now()};await r.set(D)}catch{ultF=''}}
setTimeout(()=>{foto();setInterval(foto,60000)},15000);
/* lo que había al terminar un día: la foto de ese día o la última anterior */
function habia(d){if(d>=hoy())return {d:hoy(),t:tengo()};const L=[d.slice(0,7)];for(let i=0;i<2;i++)L.push(masD(L[i]+'-01',-1).slice(0,7));
  let ok=traeCaja(d);for(const m of L)ok=traeFotos(m)&&ok;if(!ok)return 'carga';
  for(const m of L){const M=m===mes()?FHOY||{}:FOT[m],k=Object.keys(M).filter(x=>x<=d).sort().pop();if(k){const c=k===d?enCaja(CAJ[d]):null;return {d:k,t:{...M[k],...(c!=null?{caja:c}:{})}}}}
  return null}
/* ---- pantallas ---- */
const fila=(t,v,c,g)=>`<tr${g?' class="st"':''}><td>${t}</td><td class="${c||''}">${v}</td></tr>`;
const mas=v=>'+ '+$$(v),men=v=>'− '+$$(v),tabla=(o,n)=>`<table class="tabla fi-t">${Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>fila(esc(k),$$(v))).join('')||fila('<span class="suave">'+n+'</span>','')}</table>`;
const cargando=S.finCarga=()=>falla?`<div class="card" style="display:flex;flex-direction:column;gap:10px"><b>No se pudieron traer esas fechas.</b><div style="font-weight:700">Revisa el internet.</div><button class="btn p" data-act="fiOtra">Intentar otra vez</button></div>`:'<div class="card" style="font-weight:800">Trayendo esas fechas…</div>';
function pyg(R){const r=cuentas(R),m=plata(r.o),sin=new Set();r.o.ventas.forEach(v=>(v.items||[]).forEach(i=>{if(!(+i.costo>0))sin.add(i.nombre)}));const c=v=>v<0?'mal':'ok';
  return `<div class="fi-g">${kpi('Entró de plata',$$(m.entro),textoR(R))}${kpi('Ganancia del negocio',$$(r.neta),'ya con costos y sueldos',c(r.neta))}${kpi('Lo que te queda',$$(r.queda),'después de la casa',c(r.queda))}</div>
  ${!r.o.ventas.length&&!r.o.servs.length?'<div class="aviso t-am">En esas fechas no hay ventas ni servicios registrados en la app. Por eso solo aparecen los costos fijos y los sueldos.</div>':''}${sin.size?`<div class="aviso t-am">${sin.size===1?'1 producto vendido no tiene':sin.size+' productos vendidos no tienen'} precio de compra (${esc([...sin].slice(0,4).join(', '))}${sin.size>4?'…':''}). La ganancia sale más alta de lo real. Ponlo en <a href="#inventario">Inventario</a>.</div>`:''}
  ${!sum(cfg().fijos||[],'v')&&!sueldoMes()?'<div class="aviso t-am">Falta poner los costos fijos y los sueldos en <a href="#ajustes">Ajustes</a>. Sin eso la ganancia sale más alta de lo real.</div>':''}
  <div class="card"><h3>Pérdidas y ganancias (PyG)</h3><table class="tabla fi-t">
    ${fila('Ventas de productos',$$(r.ventas))}${fila('Lo que costó esa mercancía',men(r.costo),'mal')}${fila('Ganancia en productos',$$(r.prod),c(r.prod),1)}
    ${fila('Ganancia en servicios',mas(r.serv),'ok')}${fila('Empaques gastados al vender',men(r.emp),'mal')}${fila('Productos usados en el negocio',men(r.cons),'mal')}${fila('Gastos del local',men(r.local),'mal')}${fila('Costos fijos (la parte de esos días)',men(r.fijos),'mal')}${fila('Sueldos (la parte de esos días)',men(r.sueldos),'mal')}${r.extras?fila('Comisiones y horas extras',men(r.extras),'mal'):''}
    ${fila('Ganancia del negocio',$$(r.neta),c(r.neta),1)}${fila('Arriendos y otros ingresos',mas(r.otros),'ok')}${fila('Gastos de la casa',men(r.casa),'mal')}${fila('Lo que te queda',$$(r.queda),c(r.queda),1)}</table>
    <div class="fi-n" style="margin-top:8px">En esas fechas pagaste ${$$(r.compras)} en mercancía. No se resta aquí porque esa plata quedó en el inventario: se resta cuando el producto se vende. Los recibos de luz, agua y gas ya van en los costos fijos. Lo fiado cuenta como venta aunque no lo hayan pagado.</div></div>
  <div class="grid2"><div class="card"><h3>Plata que entró</h3>${tabla(m.E,'No entró plata')}<table class="tabla fi-t">${fila('Total',$$(m.entro),'ok',1)}</table>${r.terceros?`<div class="fi-n">De esto, ${$$(r.terceros)} son de otros (recibos, SOAT).</div>`:''}</div>
  <div class="card"><h3>Plata que salió</h3>${tabla(m.X,'No salió plata')}<table class="tabla fi-t">${fila('Total',$$(m.salio),'mal',1)}</table></div></div>`}
function ventas(R){const V=datos(R).ventas,g=(f,v=x=>+x.total||0)=>{const o={};V.forEach(x=>{const k=f(x);o[k]=(o[k]||0)+v(x)});return o},T=sum(V,'total'),P={},C={};
  V.forEach(v=>{const k=+v.lista?v.total/v.lista:1;(v.items||[]).forEach(i=>{const x=P[i.nombre]=P[i.nombre]||{c:0,v:0,g:0},t=i.precio*i.cant*k;x.c+=i.cant;x.v+=t;x.g+=t-(+i.costo||0)*i.cant;const s=secDe((prod(i.pid)||{}).categoria).n;C[s]=(C[s]||0)+t})});
  const D=Object.entries(g(v=>v.dia)).sort((a,b)=>b[0].localeCompare(a[0])),N=g(v=>v.dia,()=>1),top=Object.entries(P).sort((a,b)=>b[1].v-a[1].v),todo=S.fi.todo;
  return `<div class="fi-g">${kpi('Vendido',$$(T),textoR(R))}${kpi('Ventas',V.length,V.length?'cada una de '+$$(T/V.length)+' en promedio':'')}${kpi('Ganancia en productos',$$(T-sum(V,'costo')),'antes de gastos','ok')}</div>
  ${D.length>1?`<div class="card"><h3>Por día</h3><div class="fi-x"><table><tr><th>Día</th><th>Ventas</th><th>Vendido</th></tr>${D.map(([d,v])=>`<tr><td>${esc(new Date(d+'T12:00').toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'short'}))}</td><td>${N[d]}</td><td>${$$(v)}</td></tr>`).join('')}</table></div></div>`:''}
  <div class="card"><h3>Por producto</h3>${top.length?`<div class="fi-x"><table><tr><th>Producto</th><th>Cant.</th><th>Vendido</th><th>Ganancia</th></tr>${top.slice(0,todo?999:12).map(([n,x])=>`<tr><td>${esc(n)}</td><td>${x.c}</td><td>${$$(x.v)}</td><td class="${x.g<0?'mal':'ok'}">${$$(x.g)}</td></tr>`).join('')}</table></div>${top.length>12&&!todo?`<button class="btn s w" data-act="fiTodo">Ver los otros ${top.length-12}</button>`:''}`:vacio('No hubo ventas en esas fechas.')}</div>
  <div class="grid2"><div class="card"><h3>Por sección</h3>${tabla(C,'Sin ventas')}</div><div class="card"><h3>Por forma de pago</h3>${tabla(g(v=>v.pago),'Sin ventas')}</div></div>
  <div class="card"><h3>Por vendedor</h3>${tabla(g(v=>nm(v.vendedor)),'Sin ventas')}</div>`}
const REN=[['inv','Mercancía para vender'],['ins','Empaques e insumos'],['act','Activos fijos'],['caja','Plata en caja'],['banco','Plata en bancos'],['cobrar','Me deben (clientes)'],['emp','Me deben (empleados)'],['pagar','Lo que debo']];
function patrimonio(R){const uno=R[0]===R[1],t=tengo(),b=habia(R[1]),a=uno?null:habia(R[0]),B=F().banco||{};
  const sinCosto=S.prods.filter(p=>stock(p)>0&&!(+p.costo>0)).length,carga=a==='carga'||b==='carga',primera=Object.keys(FHOY||{}).sort()[0];
  const val=(x,k)=>x?(k==='tot'?totalT(x.t):k==='pagar'?-x.t.pagar:x.t[k]||0):null,cel=v=>v==null?'—':v<0?'− '+$$(-v):$$(v);
  const ren=(k,n)=>{const u=val(a,k),v=val(b,k),d=u==null||v==null?null:v-u;return `<tr${k==='tot'?' class="st"':''}><td>${n}</td>${uno?'':`<td>${cel(u)}</td>`}<td>${cel(v)}</td>${uno?'':`<td class="${d>0?'ok':d<0?'mal':''}">${d==null?'—':(d>0?'+ ':d<0?'− ':'')+$$(Math.abs(d))}</td>`}</tr>`};
  const nota=(x,d)=>x&&x.d!==(d>hoy()?hoy():d)?`Del ${corta(d)} no hay registro: se muestra el del ${corta(x.d)}. `:'';
  return `<div class="fi-g">${kpi('Mercancía hoy',$$(t.inv),'a precio de compra')}${kpi('Activos fijos',$$(t.act),'vitrinas, neveras, mesas')}${kpi('Todo lo que tengo, menos lo que debo',$$(totalT(t)),'hoy',totalT(t)<0?'mal':'ok')}</div>
  ${sinCosto?`<div class="aviso t-am">${sinCosto===1?'1 producto con existencias no tiene':sinCosto+' productos con existencias no tienen'} precio de compra, y por eso no ${sinCosto===1?'suma':'suman'} en la mercancía. Ponlo en <a href="#inventario">Inventario</a>.</div>`:''}
  ${carga?cargando():`<div class="card"><h3>Cuánto tenía ${textoR(R)}</h3><div class="fi-x fi-c"><table><tr><th></th>${uno?'':`<th>${corta(R[0])}</th>`}<th>${R[1]>=hoy()?'Hoy':corta(R[1])}</th>${uno?'':'<th>Cambio</th>'}</tr>${REN.map(([k,n])=>ren(k,n)).join('')}${ren('tot','Total')}</table></div>
  <div class="fi-n" style="margin-top:8px">${uno?'':nota(a,R[0])}${nota(b,R[1])}${!b||!uno&&!a?`Donde sale una raya, la app todavía no guardaba ese dato${primera?`: el primero de este mes es del ${corta(primera)}`:''}. `:''}La app guarda estos valores cada día que la abres.</div></div>`}
  <div class="card" style="display:flex;flex-direction:column;gap:8px"><h3>Plata en bancos, Nequi y Daviplata</h3><div class="fi-n">La app no ve tus cuentas. Escribe cuánto hay en total${B.f?`. Lo pusiste el ${corta(B.f)}`:''}.</div><div class="fila"><input class="in" id="fiBanco" inputmode="numeric" value="${B.v?esc(B.v):''}" placeholder="0" style="flex:1"><button class="btn p" data-act="fiBancoOk">Guardar</button></div></div>`}
const CATS=['Vitrinas','Neveras y enfriadores','Mesas y sillas','Estanterías','Equipos y herramientas','Vehículos','Otros'];
function activosV(){const L=activosF(hoy()),G={};L.forEach(a=>(G[a.cat]=G[a.cat]||[]).push(a));const X=(F().activos||[]).filter(a=>a.baja&&a.baja<=hoy());
  return `<div class="fi-g">${kpi('Valen todos',$$(sum(L,valA)),`${sum(L,'cant')} cosas anotadas`)}</div><button class="btn p w" data-act="fiAct" style="font-size:18px;padding:16px">Agregar activo fijo</button><div class="fi-n" style="text-align:center">Lo que es del negocio y no se vende: vitrinas, neveras, mesas, sillas.</div>
  ${CATS.filter(c=>G[c]).map(c=>`<div class="card"><div class="entre"><h3>${c}</h3><b>${$$(sum(G[c],valA))}</b></div><div class="lista">${G[c].map(a=>`<div class="it clic" data-act="fiAct" data-id="${esc(a.id)}"><div class="tx">${esc(a.n)}<small>${a.cant>1?a.cant+' de '+$$(a.v)+' cada uno':''}${a.cant>1&&a.f?' · ':''}${a.f?'desde el '+corta(a.f):''}</small></div><div class="der">${$$(valA(a))}<small class="suave">cambiar ›</small></div></div>`).join('')}</div></div>`).join('')||vacio('Todavía no hay activos fijos. Agrega el primero.')}
  ${X.length?`<div class="card"><h3>Ya no están</h3><div class="lista">${X.map(a=>`<div class="it clic" data-act="fiAct" data-id="${esc(a.id)}"><div class="tx">${esc(a.n)}<small>salió el ${corta(a.baja)}</small></div><div class="der suave">${$$(valA(a))}</div></div>`).join('')}</div></div>`:''}`}
function deudasV(){const E=debeEmp(),C=comprasD(),P=pinaD(),O=otrasD(),dt=debeTienda(),t=tengo(),DD=deudores();
  const it=(n,s,v,b='',c='mal')=>`<div class="it"><div class="tx">${n}<small>${s}</small></div><div class="der ${c}">${$$(v)}${b}</div></div>`,bt=(a,i,t='Pagar')=>`<br><button class="btn p chico" data-act="${a}" data-id="${esc(i)}">${t}</button>`;
  return `<div class="fi-g">${kpi('Me deben',$$(t.cobrar+t.emp),'cuentas por cobrar','ok')}${kpi('Debo',$$(t.pagar),'cuentas por pagar',t.pagar?'mal':'ok')}</div>
  <div class="card"><div class="entre"><h3>Cuentas por cobrar</h3><a class="btn s chico" href="#fiados">Abrir</a></div><div class="lista">${DD.slice(0,8).map(c=>`<div class="it clic" data-act="verCliente" data-id="${esc(c.id)}"><div class="tx">${esc(c.nombre)}<small>cliente</small></div><div class="der ok">${$$(c.saldo)}</div></div>`).join('')}${DD.length>8?it('Otros '+(DD.length-8)+' clientes','',sum(DD.slice(8),'saldo'),'','ok'):''}${E.map(x=>it(esc(x.e.nombre),'empleado: adelantos y préstamos',x.v,'','ok')).join('')}${!DD.length&&!E.length?'<div class="suave" style="font-weight:700;padding:8px 0">Nadie te debe plata.</div>':''}</div>${vivosP().length?`<div class="fi-n">Además hay ${vivosP().length===1?'1 cosa prestada':vivosP().length+' cosas prestadas'} sin devolver.</div>`:''}</div>
  <div class="card"><div class="entre"><h3>Cuentas por pagar</h3><button class="btn p chico" data-act="fiDeu">+ Anotar deuda</button></div><div class="lista">${C.map(x=>it(esc(x.c.proveedor||'Proveedor'),'pedido a crédito'+(x.c.abonado?' · ya le diste '+$$(x.c.abonado):''),x.v,bt('fiPagC',x.c.id))).join('')}${P.map(x=>it(esc(x.c.prov||'Piña'),'piña que se debe',x.v,bt('deAbrir',x.c.id))).join('')}${O.map(x=>it(esc(x.c.quien),esc(x.c.desc||'deuda')+' · '+corta(x.c.f)+(x.c.ab?' · ya le diste '+$$(x.c.ab):''),x.v,bt('fiPagO',x.c.id))).join('')}${dt?it('Corresponsal','plata que prestó para facturas',dt,'<br><a class="btn p chico" href="#corresponsal">Abrir</a>'):''}${t.pagar?'':'<div class="suave" style="font-weight:700;padding:8px 0">No debes nada.</div>'}</div></div>`}
const TABS=[['pyg','Ganancias'],['ven','Ventas'],['ten','Cuánto tengo'],['act','Activos fijos'],['deu','Deudas']],PER=[['hoy','Hoy'],['ayer','Ayer'],['7','7 días'],['mes','Este mes'],['ant','Mes pasado']];
VISTAS.cuentas=()=>{if(!S.owner)return vacio('Solo la propietaria ve esta sección.');
  const {tab,p}=S.fi,R=rango(),fechas=!['act','deu'].includes(tab),falta=['pyg','ven'].includes(tab)&&mesesDe(R).map(traeMes).includes(false);
  return `<h2>Panel financiero</h2><div class="chips">${TABS.map(([k,t])=>`<button class="chip ${tab===k?'on':''}" data-act="fiTab" data-k="${k}">${t}</button>`).join('')}</div>
  ${fechas?`<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="chips">${PER.map(([k,t])=>`<button class="chip ${p===k?'on':''}" data-act="fiPer" data-k="${k}">${t}</button>`).join('')}</div><div class="fi-f"><label class="campo">Desde<input class="in" type="date" id="fiA" value="${R[0]}" max="${hoy()}"></label><label class="campo">Hasta<input class="in" type="date" id="fiB" value="${R[1]}" max="${hoy()}"></label></div></div>`:''}
  ${falta?cargando():{pyg,ven:ventas,ten:patrimonio,act:activosV,deu:deudasV}[tab](R)}`};
document.addEventListener('change',e=>{const i=e.target.id;if(i!=='fiA'&&i!=='fiB'||!e.target.value)return;const R=rango(),v=e.target.value>hoy()?hoy():e.target.value;if(i==='fiA'){R[0]=v;if(R[1]<v)R[1]=v}else{R[1]=v;if(R[0]>v)R[0]=v}Object.assign(S.fi,{p:'x',a:R[0],b:R[1]});dibujar()});
/* guarda sobre lo último que haya en la base, para no pisar un cambio hecho desde otro equipo */
async function cambiaF(f){if(!S.owner)return;const r=S.db.doc('privado/finanzas'),s=await r.get();if(s.metadata&&s.metadata.fromCache)throw{code:'unavailable'};const d=s.exists?JSON.parse(JSON.stringify(s.data())):{};d.activos=d.activos||[];d.deudas=d.deudas||[];f(d);await r.set(d)}
function hojaAct(i){const a=(F().activos||[]).find(x=>x.id===i)||{n:'',cat:CATS[0],cant:1,v:'',f:hoy()};
  abrir(`${cab(i?'Cambiar activo fijo':'Agregar activo fijo')}<label class="campo">¿Qué es?<input class="in" id="faN" value="${esc(a.n)}" autocomplete="off" placeholder="Vitrina de vidrio"></label>
  <label class="campo">Grupo<select class="in" id="faC">${CATS.map(c=>`<option ${c===a.cat?'selected':''}>${c}</option>`).join('')}</select></label>
  <div class="grid2"><label class="campo">¿Cuántos?<input class="in" id="faQ" inputmode="numeric" value="${esc(a.cant)}"></label><label class="campo">¿Cuánto vale cada uno?<input class="in" id="faV" inputmode="numeric" value="${esc(a.v)}" placeholder="800000"></label></div>
  <label class="campo">¿Desde cuándo lo tienes?<input class="in" type="date" id="faF" value="${esc(a.f||'')}" max="${hoy()}"></label>
  <button class="btn p w" data-act="faOk" data-id="${esc(i||'')}" style="font-size:17px;padding:15px">Guardar</button>${i?a.baja?`<button class="btn s w" data-act="faVuelve" data-id="${esc(i)}">Todavía lo tengo</button>`:`<button class="btn r w" data-act="faBaja" data-id="${esc(i)}">Ya no lo tengo</button>`:''}`)}
function hojaDeu(){abrir(`${cab('Anotar una deuda')}<label class="campo">¿A quién le debes?<input class="in" id="fdQ" autocomplete="off" placeholder="Don Carlos"></label><label class="campo">¿Cuánto?<input class="in" id="fdV" inputmode="numeric" placeholder="500000" style="font-size:20px;font-weight:900"></label><label class="campo">¿De qué?<input class="in" id="fdD" autocomplete="off" placeholder="Préstamo personal"></label><button class="btn p w" data-act="fdOk" style="font-size:17px;padding:15px">Guardar</button>`)}
function hojaPago(t,i){const x=(t==='c'?comprasD():otrasD()).find(x=>x.c.id===i);if(!x)return;const q=x.c.proveedor||x.c.quien||'Proveedor';
  abrir(`${cab('Pagarle a '+esc(q))}<div class="vp-s"><span>Se le debe</span><b>${$$(x.v)}</b></div><label class="campo">¿Cuánto le das?<input class="in" id="fpV" inputmode="numeric" value="${x.v}" style="font-size:20px;font-weight:900"></label>
  <label class="campo">¿De dónde sale la plata?<select class="in" id="fpF">${FUENTES.map(f=>`<option value="${f}">${esc(NOM_FUENTE[f]||f)}</option>`).join('')}</select></label>${t==='o'?`<label class="campo">¿De qué era la deuda?<select class="in" id="fpT"><option value="Pago de deuda">Préstamo que me hicieron</option><option value="Pago a proveedor">Mercancía o proveedor</option><option value="Gasto del negocio">Gasto del local</option><option value="Gasto de la casa">De la casa</option></select></label>`:''}<button class="btn p w" data-act="fpOk" data-t="${t}" data-id="${esc(i)}" style="font-size:17px;padding:15px">Guardar pago</button>`)}
const intenta=async(b,f,ok)=>{b.disabled=true;try{await f();cerrar();toast(ok)}catch(e){errorDb(e)}finally{b.disabled=false}};
Object.assign(A,{fiTab:b=>{S.fi.tab=b.dataset.k;S.fi.todo=0;dibujar();window.scrollTo(0,0)},fiPer:b=>{S.fi.p=b.dataset.k;S.fi.todo=0;dibujar()},fiTodo:()=>{S.fi.todo=1;dibujar()},fiOtra:()=>{falla=false;dibujar()},
  fiAct:b=>hojaAct(b.dataset.id),fiDeu:hojaDeu,fiPagC:b=>hojaPago('c',b.dataset.id),fiPagO:b=>hojaPago('o',b.dataset.id),
  fiBancoOk:b=>{const v=num($('#fiBanco').value);return intenta(b,()=>cambiaF(d=>{d.banco={v,f:hoy()}}),'Guardado ✓')},
  faOk:b=>{const n=$('#faN').value.trim(),v=num($('#faV').value),cant=Math.max(1,num($('#faQ').value)||1),cat=$('#faC').value,f=$('#faF').value;if(!n||v<=0){toast(n?'Pon cuánto vale.':'Escribe qué es.');return}
    return intenta(b,()=>cambiaF(d=>{const a=d.activos.find(a=>a.id===b.dataset.id);if(a)Object.assign(a,{n,v,cant,cat,f});else d.activos.push({id:id(),n,v,cant,cat,f})}),'Activo guardado ✓')},
  faBaja:b=>{if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='¿Seguro? Toca otra vez';return}return intenta(b,()=>cambiaF(d=>{const a=d.activos.find(a=>a.id===b.dataset.id);if(a)a.baja=hoy()}),'Ya no suma en tus activos ✓')},
  faVuelve:b=>intenta(b,()=>cambiaF(d=>{const a=d.activos.find(a=>a.id===b.dataset.id);if(a)delete a.baja}),'Vuelve a sumar ✓'),
  fdOk:b=>{const quien=$('#fdQ').value.trim(),v=num($('#fdV').value),desc=$('#fdD').value.trim();if(!quien||v<=0){toast(quien?'Pon cuánto debes.':'Escribe a quién le debes.');return}return intenta(b,()=>cambiaF(d=>{d.deudas.push({id:id(),quien,v,desc,ab:0,f:hoy()})}),'Deuda anotada ✓')},
  fpOk:b=>{const t=b.dataset.t,x=(t==='c'?comprasD():otrasD()).find(x=>x.c.id===b.dataset.id),v=num($('#fpV').value);if(!x)return;if(v<=0||v>x.v){toast(v<=0?'Pon cuánto le das.':'Es más de lo que se debe ('+$$(x.v)+').');return}
    const q=x.c.proveedor||x.c.quien||'Proveedor',tipo=t==='c'?'Pago a proveedor':$('#fpT').value,fuente=$('#fpF').value,pr=tipo==='Pago a proveedor';
    return intenta(b,async()=>{await S.db.collection('salidas').add({...base(),tipo,proveedor:pr?q:'',servicio:'',aQuien:pr?'':q,desc:'Pago de deuda a '+q+(x.c.desc?': '+x.c.desc:''),valor:v,fuente,estado:'aprobada',solicita:S.uid,aprueba:S.uid,soporte:'',...(t==='c'?{compraId:x.c.id}:{deudaId:x.c.id})});
      if(t==='c')await S.db.doc('compras/'+x.c.id).update({abonado:(+x.c.abonado||0)+v});else await cambiaF(d=>{const c=d.deudas.find(c=>c.id===x.c.id);if(c)c.ab=(+c.ab||0)+v})},v===x.v?'Pagada ✓ Ya no se debe':'Pago guardado ✓ Se le deben '+$$(x.v-v))}});

/* ================= datos ================= */
S.finSuscribir=db=>{const l=s=>s.docs.map(d=>({id:d.id,...d.data()}));
  db.collection('prestados').onSnapshot(s=>{S.prestados=l(s);redibujar()},()=>{});
  db.doc('privado/finanzas').onSnapshot(s=>{S.fin=s.exists?s.data():{};if(DEMO&&!s.exists)ejemplo(db);redibujar()},()=>{});
  db.doc('privado/fotos-'+mes()).onSnapshot(s=>{FHOY=s.exists?s.data().dias||{}:{};redibujar()},()=>{});
  if(S.turSuscribir)S.turSuscribir(db)};
/* solo en la app de práctica: activos, deudas, cosas prestadas, turnos y días anteriores inventados */
let puesto=false;
async function ejemplo(db){if(puesto)return;puesto=true;
  try{for(let i=0;i<40&&!(S.listo&&S.prods.length);i++)await new Promise(r=>setTimeout(r,500));if(!S.prods.length)return;
    const h=hoy(),A0=[['Vitrina de vidrio','Vitrinas',2,900000],['Nevera de gaseosas','Neveras y enfriadores',2,2200000],['Enfriador de cervezas','Neveras y enfriadores',1,1800000],['Mesa plástica','Mesas y sillas',6,70000],['Silla','Mesas y sillas',24,25000],['Estantería metálica','Estanterías',4,280000]];
    const s=await db.doc('privado/finanzas').get();if(s.exists)return;
    const fin={activos:A0.map(([n,cat,cant,v],i)=>({id:'e'+i,n,cat,cant,v,f:masD(h,-200)})),deudas:[{id:'d1',quien:'Don Carlos',desc:'Préstamo personal',v:600000,ab:200000,f:masD(h,-20)}],banco:{v:1500000,f:h}};
    await db.doc('privado/finanzas').set(fin);S.fin=fin;const t=tengo(),M={};
    for(let i=1;i<=40;i++){const d=masD(h,-i),k=1-((i*7)%13)/160;(M[d.slice(0,7)]=M[d.slice(0,7)]||{})[d]={...t,inv:Math.round(t.inv*k),caja:100000+(i*37%11)*21000,banco:Math.max(200000,1500000-i*30000),cobrar:Math.round(t.cobrar*(1+(i%5)/10)),t:Date.now()}}
    for(const m in M){const r=db.doc('privado/fotos-'+m),x=await r.get();await r.set({dias:{...M[m],...(x.exists?x.data().dias||{}:{})}});delete FOT[m]}
    for(const [i,quien,cosa,cant,n] of [['p1','Pedro','Destornillador',1,9],['p2','Doña María','Envase de cerveza',10,1]]){const f=Date.now()-n*864e5,d=iso(new Date(f));await db.doc('prestados/'+i).set({quien,cosa,cant,tel:'',nota:'',presto:'carlos',devuelto:false,fecha:f,dia:d,mes:d.slice(0,7)})}
    if(S.turEjemplo)await S.turEjemplo(db);redibujar()}catch{}finally{puesto=false}}
};
