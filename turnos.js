/* ---------- turnos, comisiones y nómina ----------
   - Vendedor ("Mi turno"): empieza y termina su turno, ve su horario, horas de la semana, extras, lo que vendió, su comisión y lo que se le debe.
   - Propietaria ("Nómina y turnos"): lo mismo de cada empleado; ahí pone valor del día, hora extra, comisión, horario y corrige horas.
   Los sueldos no los lee el vendedor: la app de la propietaria deja en mipago/<su usuario> solo lo de esa persona,
   y las reglas de la base no dejan que nadie más lo lea. */
window.pmTurnos=function(PM){
const {S,A,VISTAS,RUTAS,SECC,$,$$,esc,num,norm,ico,hoy,mes,hora,fechaC,sum,nm,vacio,nov,toast,abrir,cerrar,redibujar,errorDb,emp,nomDe,antPend,prestamoSaldo,sueldoPer,PERIODOS,FUENTES}=PM;
const z=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`,diaMs=ms=>iso(new Date(ms)),masD=(f,n)=>{const d=new Date(f+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
const cab=t=>`<div class="entre"><h3>${t}</h3><button class="cuad" data-act="cerrar" aria-label="Cerrar">${ico('x')}</button></div>`;
const kpi=(t,v,n,c='')=>`<div class="card kpi"><small>${t}</small><b class="${c}">${v}</b>${n?`<small>${n}</small>`:''}</div>`;
const H=36e5,hm=h=>{const m=Math.round(h*60);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],ORD=[1,2,3,4,5,6,0];
const h12=t=>{const [a,b]=t.split(':').map(Number);return `${a%12||12}:${z(b)} ${a<12?'a. m.':'p. m.'}`};
RUTAS.splice(RUTAS.findIndex(r=>r.id==='empleados'),0,{id:'turno',t:'Mi turno',i:'empleados',oculto:1});
const re=RUTAS.find(r=>r.id==='empleados');if(re)re.t='Nómina y turnos';
SECC.unshift([/mi turno|horario|horas extra|comision|cuanto me deben de sueldo/,'turno']);
S.turnos=[];S.mio=null;

/* ---- cuentas de un empleado ---- */
/* D = {uid,dia,hx,com,jor,hor,periodo,base,ant,pres,desde} : lo que se necesita para sacar la cuenta en cualquiera de los dos perfiles */
const uidDe=e=>e.uid||(S.demo&&!e.uid?norm(e.nombre):'');
const ultPago=id=>Math.max(0,...nomDe(id).filter(m=>m.tipo==='pago'&&m.empleado).map(m=>+m.fecha||0));
const datosDe=e=>({emp:e.id,nombre:e.nombre,uid:uidDe(e),dia:+e.dia||0,hx:+e.hx||0,com:+e.com||0,jor:+e.jor||8,hor:e.hor||{},periodo:e.periodo||'quincenal',mesV:+e.sueldo||0,base:sueldoPer(e),
  ant:sum(antPend(e.id),'valor'),pres:Math.max(0,prestamoSaldo(e.id)),desde:ultPago(e.id),pagos:nomDe(e.id).filter(m=>m.tipo==='pago').sort((a,b)=>b.fecha-a.fecha).slice(0,8).map(m=>({f:m.fecha,v:+m.valor||0,b:+m.bruto||0}))});
const turnosDe=u=>S.turnos.filter(t=>t.uid===u&&!t.anulado).sort((a,b)=>b.ini-a.ini);
const abierto=u=>turnosDe(u).find(t=>!t.fin),dura=t=>((t.fin||Date.now())-t.ini)/H;
const mesesD=(a,b)=>{const L=[];let m=a.slice(0,7);while(m<=b.slice(0,7)&&L.length<25){L.push(m);const [y,n]=m.split('-').map(Number);m=n===12?`${y+1}-01`:`${y}-${z(n+1)}`}return L};
/* ventas de una persona entre dos momentos; null = todavía llegan meses anteriores */
function vendio(u,a,b){let L=[];for(const m of mesesD(diaMs(a),diaMs(b))){const V=S.ventasDe(m);if(!V)return null;L=L.concat(V)}return L.filter(v=>v.vendedor===u&&!v.anulada&&v.fecha>=a&&v.fecha<=b)}
/* horas extras: lo que pasa de la jornada de cada día */
const porDia=L=>{const o={};L.forEach(t=>o[t.dia]=(o[t.dia]||0)+dura(t));return o};
function cuenta(D){const u=D.uid,T=u?turnosDe(u):[],desde=D.desde||new Date(mes()+'-01T00:00').getTime();
  const listos=T.filter(t=>t.fin&&t.fin>desde),ya=porDia(T.filter(t=>t.fin&&t.fin<=desde)),d=porDia(listos);let ext=0,dt=0;
  /* con una hora menos de la jornada todavía es día completo; más corto, paga su parte */
  const parte=h=>h>=D.jor-1?1:h/D.jor;for(const k in d){const p=ya[k]||0;ext+=Math.max(0,p+d[k]-D.jor)-Math.max(0,p-D.jor);dt+=parte(p+d[k])-(p?parte(p):0)}dt=Math.round(dt*100)/100;
  const V=u?vendio(u,desde+1,Date.now()):[],ven=V?sum(V,'total'):null,com=ven==null?null:Math.round(ven*D.com/100),vx=Math.round(ext*D.hx);
  const pasan=Math.max(1,Math.round((new Date(hoy()+'T12:00')-new Date(diaMs(desde)+'T12:00'))/864e5)),base=D.dia?Math.round(dt*D.dia):Math.min(D.base,Math.round(D.mesV/30*pasan));
  const lun=masD(hoy(),-((new Date(hoy()+'T12:00').getDay()+6)%7)),sem=T.filter(t=>t.dia>=lun),pd=porDia(sem);
  return {T,desde,dt,ext,vx,ven,com,base,bruto:base+vx+(com||0),debe:base+vx+(com||0)-D.ant,sem:sum(Object.values(pd),x=>x),semX:sum(Object.values(pd),h=>Math.max(0,h-D.jor)),pd,lun,horas:sum(Object.values(d),x=>x)}}
/* comisiones y extras de todos en unas fechas, para las ganancias del panel financiero */
S.extrasEn=(a,b,V)=>Math.round(sum(S.empleados.filter(e=>e.activo!==false&&uidDe(e)&&(+e.com||+e.hx)),e=>{const u=uidDe(e),d=porDia(turnosDe(u).filter(t=>t.fin&&t.dia>=a&&t.dia<=b));
  return sum(V.filter(v=>v.vendedor===u&&!v.anulada),'total')*(+e.com||0)/100+sum(Object.values(d),h=>Math.max(0,h-(+e.jor||8)))*(+e.hx||0)}));

/* ---- pantalla del vendedor ---- */
const misD=()=>{if(S.demo){const e=S.empleados.find(e=>uidDe(e)===S.uid);return e?datosDe(e):null}return S.mio};
const vacioD=()=>({emp:'',nombre:'',uid:S.uid,dia:0,hx:0,com:0,jor:8,hor:{},periodo:'',mesV:0,base:0,ant:0,pres:0,desde:0,pagos:[]});
const filaT=(t,D,edita)=>{const V=vendio(t.uid,t.ini,t.fin||Date.now()),v=V?sum(V,'total'):null;return `<div class="it${edita?' clic':''}"${edita?` data-act="tuEdita" data-id="${esc(t.id)}"`:''}><div class="tx">${fechaC(t.ini)}<small>${hora(t.ini)} a ${t.fin?hora(t.fin):'ahora'}${t.corrige?' · hora corregida':''} · vendió ${v==null?'…':$$(v)}</small></div><div class="der">${hm(dura(t))}${edita?'<small class="suave">corregir ›</small>':''}</div></div>`};
const semana=(D,c)=>`<div class="fi-x"><table><tr><th>Día</th><th>Horario</th><th>Trabajó</th></tr>${ORD.map((d,i)=>{const f=masD(c.lun,i),h=D.hor[d];return `<tr><td>${DIAS[d][0].toUpperCase()+DIAS[d].slice(1)}${f===hoy()?' (hoy)':''}</td><td style="white-space:normal">${h&&h[0]?h12(h[0])+' a '+h12(h[1]):'<span class="suave">libre</span>'}</td><td>${c.pd[f]?hm(c.pd[f]):'—'}</td></tr>`}).join('')}</table></div>`;
const desglose=(D,c)=>{const f=(t,v,k='')=>`<tr><td>${t}</td><td class="${k}">${v}</td></tr>`;return `<table class="tabla fi-t">
  ${D.dia?f(`${c.dt===1?'1 día trabajado':String(c.dt).replace('.',',')+' días trabajados'} de ${$$(D.dia)}`,$$(c.base)):f('Sueldo, la parte que va corrida',$$(c.base))}
  ${f(`Horas extras: ${hm(c.ext)}${D.hx?' a '+$$(D.hx)+' la hora':''}`,D.hx?'+ '+$$(c.vx):'<span class="suave">sin valor puesto</span>')}
  ${f(`Comisión${D.com?` del ${String(D.com).replace('.',',')} % sobre ${c.ven==null?'…':$$(c.ven)}`:''}`,D.com?'+ '+(c.com==null?'…':$$(c.com)):'<span class="suave">no tiene</span>')}
  ${D.ant?f('Adelantos por descontar','− '+$$(D.ant),'mal'):''}<tr class="st"><td>Se le debe hasta hoy</td><td class="${c.debe<0?'mal':'ok'}">${c.debe<0?'− ':''}${$$(Math.abs(c.debe))}</td></tr></table>`};
VISTAS.turno=()=>{if(S.owner)return VISTAS.empleados();
  const D=misD()||vacioD(),c=cuenta({...D,uid:S.uid}),a=abierto(S.uid),V=a&&vendio(S.uid,a.ini,Date.now()),v=V?sum(V,'total'):0;
  return `<h2>Mi turno</h2>
  ${a?`<div class="card" style="display:flex;flex-direction:column;gap:10px;border:2px solid var(--verde)"><div class="entre"><b style="font-size:20px">Estás en turno</b><span class="tag t-ok">${hm(dura(a))}</span></div><div style="font-weight:700">Empezaste ${a.dia===hoy()?'hoy':fechaC(a.ini)} a las ${hora(a.ini)}</div>
    <div class="grid2">${kpi('Has vendido',$$(v),(V||[]).length===1?'1 venta':(V||[]).length+' ventas','ok')}${kpi('Tu comisión',D.com?$$(v*D.com/100):'—',D.com?String(D.com).replace('.',',')+' % de lo vendido':'no tiene valor puesto')}</div>
    ${dura(a)>14?'<div class="aviso t-am">Llevas más de 14 horas. Si se te olvidó terminar el turno, toca el botón y pon la hora real.</div>':''}<button class="btn r w" data-act="tuFin" style="font-size:18px;padding:16px">Terminar turno</button></div>`
  :`<div class="card" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:20px">No has empezado turno</b><div style="font-weight:700">Tócalo al llegar. Así quedan contadas tus horas.</div><button class="btn p w" data-act="tuIni" style="font-size:20px;padding:18px">Empezar turno</button></div>`}
  ${misD()?`<div class="card"><h3>Lo que se me debe</h3><div class="fi-n">${D.desde?'Desde tu último pago, el '+fechaC(D.desde):'Desde el comienzo del mes'}. Los turnos cuentan cuando los terminas.</div>${desglose(D,c)}${D.pres?`<div class="fi-n">Tienes un préstamo por ${$$(D.pres)}: la cuota se acuerda al pagar.</div>`:''}${D.emp?`<button class="btn s w" data-act="formNom" data-t="anticipo" data-id="${esc(D.emp)}" style="margin-top:8px">Pedir un adelanto</button>`:''}</div>`:'<div class="aviso t-az">Tus pagos aparecen aquí cuando la administradora una tu nombre con tu usuario en Nómina.</div>'}
  <div class="card"><div class="entre"><h3>Mi semana</h3><b>${hm(c.sem)}${c.semX?` · ${hm(c.semX)} extras`:''}</b></div>${semana(D,c)}</div>
  <div class="card"><h3>Mis turnos</h3><div class="lista">${c.T.filter(t=>t.fin).slice(0,15).map(t=>filaT(t,D)).join('')||'<div class="suave" style="font-weight:700;padding:8px 0">Todavía no hay turnos terminados.</div>'}</div></div>
  ${D.pagos.length?`<div class="card"><h3>Mis pagos</h3><div class="lista">${D.pagos.map(p=>`<div class="it"><div class="tx">${fechaC(p.f)}<small>sueldo ${$$(p.b)}</small></div><div class="der ok">${$$(p.v)}</div></div>`).join('')}</div></div>`:''}`};
const inicio0=VISTAS.inicio;
VISTAS.inicio=function(){const h=inicio0.apply(this,arguments);return S.owner||abierto(S.uid)?h:h.replace('<nav class="tablero','<a class="aviso t-az" href="#turno" style="text-decoration:none;display:block;font-weight:800">No has empezado tu turno. Tócalo aquí para contar tus horas ›</a><nav class="tablero')};
/* convierte una hora escrita en un momento: si es menor que la entrada, es del día siguiente */
const momento=(f,t,ini)=>{let x=new Date(f+'T'+t).getTime();if(ini&&x<=ini)x+=864e5;return x};
const aHora=ms=>{const d=new Date(ms);return z(d.getHours())+':'+z(d.getMinutes())};
function hojaFin(){const a=abierto(S.uid);if(!a)return;abrir(`${cab('Terminar turno')}<div style="font-weight:700">Empezaste a las ${hora(a.ini)}, ${fechaC(a.ini)}.</div><label class="campo">¿A qué hora terminaste?<input class="in" type="time" id="tuH" value="${aHora(Date.now())}" style="font-size:20px;font-weight:900"></label><button class="btn p w" data-act="tuFinOk" style="font-size:17px;padding:15px">Terminar turno</button>`)}

/* ---- panel de nómina de la propietaria ---- */
const emp0=VISTAS.empleados;
VISTAS.empleados=function(){const h=emp0.apply(this,arguments);if(!S.owner)return h;
  const E=S.empleados.filter(e=>e.activo!==false).sort((a,b)=>a.nombre.localeCompare(b.nombre)),X=E.map(e=>{const D=datosDe(e);return {e,D,c:cuenta(D),a:D.uid&&abierto(D.uid)}}),enT=X.filter(x=>x.a);
  const card=({e,D,c,a})=>`<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="entre"><b style="font-size:20px">${esc(e.nombre)}</b>${a?`<span class="tag t-ok">en turno, ${hm(dura(a))}</span>`:'<span class="tag t-az">fuera de turno</span>'}</div>
    ${D.uid?'':'<div class="aviso t-am">Falta decir con qué usuario entra a la app. Tócalo en “Valores y horario”; sin eso no se cuentan sus horas ni sus ventas.</div>'}
    <div class="fi-g">${kpi('Esta semana',hm(c.sem),c.semX?hm(c.semX)+' extras':'sin horas extras')}${kpi('Ha vendido',c.ven==null?'…':$$(c.ven),D.desde?'desde el último pago':'este mes')}${kpi('Se le debe',(c.debe<0?'− ':'')+$$(Math.abs(c.debe)),'hasta hoy',c.debe<0?'mal':'ok')}</div>
    ${S.nomV===e.id?desglose(D,c)+semana(D,c)+`<b>Turnos</b><div class="lista">${c.T.slice(0,20).map(t=>filaT(t,D,t.fin)).join('')||'<div class="suave" style="font-weight:700">Sin turnos todavía.</div>'}</div>${D.uid?`<button class="btn s w" data-act="tuNuevo" data-id="${esc(e.id)}">Agregar un turno que faltó</button>`:''}`:''}
    <div class="grid3"><button class="btn s" data-act="tuVer" data-id="${esc(e.id)}">${S.nomV===e.id?'Ocultar':'Ver detalle'}</button><button class="btn s" data-act="formEmp" data-id="${esc(e.id)}">Valores y horario</button><button class="btn p" data-act="formPago" data-id="${esc(e.id)}">Pagar</button></div></div>`;
  return h.replace('<h2>Empleados</h2>','<h2>Nómina y turnos</h2>').replace('<div class="card lista"',`${E.length?`<div class="fi-g">${kpi('En turno ahora',enT.length,enT.map(x=>esc(x.e.nombre)).join(', ')||'nadie')}${kpi('Se les debe a todos',$$(sum(X,x=>Math.max(0,x.c.debe))),'hasta hoy')}</div>`:''}${X.map(card).join('')}${E.length?'<h3>Adelantos, préstamos y pagos</h3>':''}<div class="card lista"`)};
/* personas que han usado la app, para unir cada empleado con su usuario */
const usuarios=()=>{const s=new Set([...S.turnos.map(t=>t.uid),...S.ventas.map(v=>v.vendedor),...S.novs.map(n=>n.autor)].filter(Boolean));S.empleados.forEach(e=>e.uid&&s.add(e.uid));s.delete(S.uid);return [...s]};
/* campos que se agregan a la hoja del empleado */
S.empCampos=e=>{const u=uidDe(e),U=usuarios();if(u&&!U.includes(u))U.push(u);return `<h3 style="margin:6px 0 0">Pago por turnos</h3>
  <div class="grid2"><label class="campo">Valor del día de trabajo<input class="in" id="eDia" inputmode="numeric" value="${esc(e.dia||'')}" placeholder="${+e.sueldo?Math.round(e.sueldo/30):'50000'}"></label><label class="campo">Valor de la hora extra<input class="in" id="eHx" inputmode="numeric" value="${esc(e.hx||'')}" placeholder="8000"></label></div>
  <div class="grid2"><label class="campo">Comisión por ventas (%)<input class="in" id="eCom" inputmode="decimal" value="${esc(e.com?String(e.com).replace('.',','):'')}" placeholder="2"></label><label class="campo">Horas de la jornada<input class="in" id="eJor" inputmode="decimal" value="${esc(String(e.jor||8).replace('.',','))}"></label></div>
  <div class="suave" style="font-weight:700;font-size:13px">Si pones el valor del día, se le paga por días trabajados; un turno corto paga solo su parte. Si lo dejas vacío, se le paga el sueldo fijo. Lo que pase de la jornada cuenta como hora extra.</div>
  <label class="campo">¿Con qué usuario entra a la app?<select class="in" id="eUid"><option value="">Todavía no lo sé</option>${U.map(x=>`<option value="${esc(x)}" ${x===u?'selected':''}>${esc(S.nombres[x]||(x===u&&S.demo?e.nombre:'')||'Usuario sin nombre')}</option>`).join('')}</select></label><div class="suave" style="font-weight:700;font-size:13px">Sale en la lista cuando esa persona empieza un turno o hace una venta.</div>
  <h3 style="margin:6px 0 0">Horario</h3>${ORD.map(d=>{const h=(e.hor||{})[d]||['',''];return `<div class="fila" data-nomic><b style="width:92px">${DIAS[d][0].toUpperCase()+DIAS[d].slice(1)}</b><input class="in" type="time" id="eH${d}a" value="${esc(h[0])}" aria-label="Entrada ${DIAS[d]}" style="flex:1;min-width:0"><input class="in" type="time" id="eH${d}b" value="${esc(h[1])}" aria-label="Salida ${DIAS[d]}" style="flex:1;min-width:0"></div>`}).join('')}<div class="suave" style="font-weight:700;font-size:13px">Deja vacío el día que descansa.</div>`};
const dec=v=>Math.max(0,parseFloat(String(v||'').replace(',','.'))||0);
S.empDatos=()=>{if(!$('#eDia'))return {};const hor={};ORD.forEach(d=>{const a=$(`#eH${d}a`).value,b=$(`#eH${d}b`).value;if(a&&b)hor[d]=[a,b]});
  const dia=num($('#eDia').value);return {dia,hx:num($('#eHx').value),com:Math.min(100,dec($('#eCom').value)),jor:dec($('#eJor').value)||8,uid:$('#eUid').value,hor,...(dia&&!num($('#eSue').value)?{sueldo:dia*26}:{})}};
/* al pagar, el valor ya viene con días, extras y comisión */
S.bruto=e=>{const D=datosDe(e),c=cuenta(D);return (D.dia?c.base:D.base)+c.vx+(c.com||0)};
S.brutoTxt=e=>{const D=datosDe(e),c=cuenta(D);return `<div class="aviso t-az">${D.dia?`${c.dt===1?'1 día':String(c.dt).replace('.',',')+' días'}: ${$$(c.base)}`:'Sueldo: '+$$(D.base)}${c.vx?` · extras: ${$$(c.vx)}`:''}${c.com?` · comisión: ${$$(c.com)}`:''}${c.com==null?' · la comisión todavía está cargando: cierra y abre otra vez':''}. Puedes cambiar el valor.${abierto(D.uid)?' El turno que tiene abierto queda para el próximo pago.':''}</div>`};
function hojaTurno(t,e){const u=t?t.uid:uidDe(e);abrir(`${cab(t?'Corregir turno':'Agregar turno')}<label class="campo">Día en que empezó<input class="in" type="date" id="tuD" value="${t?t.dia:hoy()}" max="${hoy()}"></label><div class="grid2"><label class="campo">Entró<input class="in" type="time" id="tuA" value="${t?aHora(t.ini):'06:00'}"></label><label class="campo">Salió<input class="in" type="time" id="tuB" value="${t&&t.fin?aHora(t.fin):'14:00'}"></label></div>
  <button class="btn p w" data-act="tuGuarda" data-id="${t?esc(t.id):''}" data-u="${esc(u)}" style="font-size:17px;padding:15px">Guardar</button>${t?`<button class="btn r w" data-act="tuQuita" data-id="${esc(t.id)}">Quitar este turno</button>`:''}`)}
let guardando=false;
Object.assign(A,{
  tuIni:async b=>{if(guardando||abierto(S.uid))return;guardando=true;b.disabled=true;try{await S.db.collection('turnos').add({uid:S.uid,ini:Date.now(),fin:0,dia:hoy(),mes:mes()});await nov('Empezó su turno','turno');toast('Turno empezado ✓')}catch(e){errorDb(e);b.disabled=false}finally{guardando=false}},
  tuFin:hojaFin,
  tuFinOk:async b=>{const a=abierto(S.uid),t=$('#tuH').value;if(!a||!t)return;const ya=Date.now();let f=momento(a.dia,t,a.ini);if(f<=a.ini)f+=864e5;
    /* la hora que sale por defecto es la de ahora, sin segundos */
    if(aHora(ya)===t)f=ya;if(f>ya){toast('Esa hora todavía no ha llegado. Revísala.');return}b.disabled=true;
    const V=vendio(S.uid,a.ini,f)||[];try{await S.db.doc('turnos/'+a.id).update({fin:f});await nov(`Terminó su turno: ${hm((f-a.ini)/H)}, vendió ${$$(sum(V,'total'))}`,'turno');cerrar();toast(`Turno terminado ✓ ${hm((f-a.ini)/H)}`)}catch(e){errorDb(e);b.disabled=false}},
  tuVer:b=>{S.nomV=S.nomV===b.dataset.id?'':b.dataset.id;redibujar()},
  tuEdita:b=>{if(!S.owner)return;const t=S.turnos.find(t=>t.id===b.dataset.id);if(t)hojaTurno(t)},tuNuevo:b=>{if(S.owner)hojaTurno(null,emp(b.dataset.id))},
  tuGuarda:async b=>{if(!S.owner)return;const d=$('#tuD').value,x=$('#tuA').value,y=$('#tuB').value;if(!d||!x||!y){toast('Pon el día y las dos horas.');return}const ini=momento(d,x),fin=momento(d,y,ini);if(fin>Date.now()){toast('La salida todavía no ha llegado. Revisa las horas.');return}b.disabled=true;
    const v={ini,fin,dia:d,mes:d.slice(0,7),corrige:S.uid};try{if(b.dataset.id)await S.db.doc('turnos/'+b.dataset.id).update(v);else await S.db.collection('turnos').add({...v,uid:b.dataset.u});cerrar();toast('Turno guardado ✓')}catch(e){errorDb(e);b.disabled=false}},
  tuQuita:async b=>{if(!S.owner)return;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='¿Seguro? Toca otra vez';return}b.disabled=true;try{await S.db.doc('turnos/'+b.dataset.id).update({anulado:true,corrige:S.uid});cerrar();toast('Turno quitado ✓')}catch(e){errorDb(e);b.disabled=false}}});

/* ---- datos ---- */
/* la app de la propietaria le deja a cada empleado su propia hoja de pago */
const puse={};
async function reparte(){if(!S.owner||S.demo||!S.listo||!S.db||document.hidden||!S.empleados.length)return;
  for(const e of S.empleados){if(!e.uid)continue;const D=e.activo===false?{retirado:true}:datosDe(e),k=JSON.stringify(D);if(puse[e.uid]===k)continue;try{await S.db.doc('mipago/'+e.uid).set(JSON.parse(k));puse[e.uid]=k}catch{}}}
setTimeout(()=>{reparte();setInterval(reparte,20000)},12000);
S.turSuscribir=db=>{db.collection('turnos').orderBy('ini','desc').limit(600).onSnapshot(s=>{S.turnos=s.docs.map(d=>({id:d.id,...d.data()}));redibujar()},()=>{});
  if(!S.demo&&!S.owner)db.doc('mipago/'+S.uid).onSnapshot(s=>{const d=s.exists?s.data():null;S.mio=d&&!d.retirado?d:null;redibujar()},()=>{})};
/* el tiempo del turno avanza en pantalla */
setInterval(()=>{if(['turno','empleados'].includes(S.ruta)&&!document.hidden&&$('#hoja').hidden)redibujar()},60000);
/* solo en la app de práctica */
S.turEjemplo=async db=>{const h=hoy();let n=0;for(const [u,a,b] of [['carlos',6,15.5],['andrea',14,22]])for(let i=1;i<=6;i++){const d=masD(h,-i),x=new Date(d+'T00:00').getTime();await db.doc('turnos/t'+(++n)).set({uid:u,ini:x+a*H,fin:x+b*H,dia:d,mes:d.slice(0,7)})}
  const hor=(a,b)=>Object.fromEntries([1,2,3,4,5,6].map(d=>[d,[a,b]]));
  for(const [e,v] of [['e1',{dia:50000,hx:8000,com:2,jor:8,uid:'carlos',hor:hor('06:00','14:00')}],['e2',{dia:0,hx:8000,com:1.5,jor:8,uid:'andrea',hor:hor('14:00','22:00')}]]){const r=db.doc('empleados/'+e),s=await r.get();if(s.exists&&s.data().uid==null)await r.update(v)}};
};
