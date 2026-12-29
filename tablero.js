/* ---------- inicio del dueño y del vendedor: tablero con todas las secciones ----------
   También los ajustes de la tablet del vendedor.
   Los avisos van como número sobre cada cuadro. Las redes sociales viven dentro de Asesor IA. */
window.pmTablero=function(PM){
const {S,A,VISTAS,RUTAS,ico,esc,diasA,pendientes,alertasVeh,respuestasVend,ventasHoy,filaVenta,sum,$$,toast,VNUM,dibujar,tams}=PM;
document.head.insertAdjacentHTML('beforeend',`<style>
.app{grid-template-rows:auto 1fr}
.chip.on,.chip:has(input:checked){background:var(--verde);border-color:var(--verde);color:#fff}
a.btn{text-decoration:none}a.btn.s{color:var(--ink)}
/* tablet del vendedor: la cuenta siempre a la vista y botones cómodos para el dedo */
@media(min-width:700px){
.ven-grid{grid-template-columns:1.25fr 1fr;align-items:start}.ven-grid .ticket{position:sticky;top:70px;max-height:calc(100vh - 160px);overflow:auto}.barra-total{display:none}
.ticket .it{flex-wrap:wrap;row-gap:4px}.ticket .it .tx{flex:1 0 100%}.ticket .qty button{width:44px;height:42px}.ticket .it .der{margin-left:auto}
.ticket [data-act=guardarVenta]{position:sticky;bottom:0;z-index:2;flex:none;min-height:54px;font-size:16.5px;box-shadow:0 0 0 16px var(--card)}.ticket [data-act=guardarVenta]:disabled{opacity:1;background:var(--line);color:var(--soft)}
.btn.chico{min-height:44px;padding-left:16px;padding-right:16px}.chip{min-height:44px;padding:9px 16px;font-size:14.5px}.mic-mini{width:42px;height:42px}header button{min-height:44px}
nav.abajo a{min-width:84px;min-height:52px;justify-content:center;font-size:13px}nav.abajo .badge{right:18px}}
.tb-r{width:38px;height:38px;border-radius:12px;background:var(--veS);color:var(--verdeO);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;flex:none}
.tb-c{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap}
.tb-c span{color:var(--soft);font-weight:700}
.tablero{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:1fr;gap:12px}
@media(min-width:560px){.tablero{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:760px){.tablero{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}
.tablero a{position:relative;display:flex;flex-direction:column;gap:12px;min-height:124px;padding:18px 16px;border-radius:18px;background:var(--card);border:1px solid var(--line);color:var(--ink);font-weight:800;font-size:16.5px;line-height:1.25;text-decoration:none;transition:border-color .15s}
.tablero a:hover,.tablero a:focus-visible{border-color:var(--verde);outline:none}
.tablero .ic{width:30px;height:30px;color:var(--verdeO)}
@media(max-width:559px){.tablero{gap:10px;grid-auto-rows:auto}.tablero a{min-height:88px;padding:13px 14px;gap:7px;font-size:15.5px}.tablero .ic{width:26px;height:26px}}
#btnAct{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;background:rgba(255,255,255,.2);color:#fff;font:inherit;font-weight:800;font-size:14px;padding:0 14px;min-height:40px;white-space:nowrap}#btnAct .ic{width:19px;height:19px;color:#fff}
header:has(.marca span){flex-wrap:wrap;row-gap:8px}header:has(.marca span) .marca{flex:1 0 auto;white-space:nowrap}
@media(max-width:559px){#btnAct{padding:0 11px}#btnAct span{display:none}}
@media(min-width:560px) and (max-width:759px){header:has(#btnSalir){flex-wrap:nowrap;gap:8px}header:has(#btnSalir) .rol{display:none}}
@media(min-width:560px) and (max-width:639px){header:has(#btnSalir) #btnAct span{display:none}}
.tabla .det td{padding-top:5px;padding-bottom:5px;font-size:14.5px;font-weight:700;color:var(--soft);border-bottom:0}.tabla .det td:first-child{padding-left:20px}
#hayNueva{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:900;display:flex;align-items:center;gap:14px;width:max-content;max-width:calc(100vw - 24px);background:var(--dark);color:#fff;border-radius:16px;padding:10px 10px 10px 18px;font-weight:800;box-shadow:0 8px 28px rgba(0,0,0,.35)}
/* inicio del vendedor: vender arriba y grande, lo demás debajo */
.tb-v a{align-items:center;justify-content:center;text-align:center}.tb-v a:first-child{background:var(--verde);border-color:var(--verde);color:#fff}.tb-v a:first-child .ic{color:#fff}
@media(min-width:560px){.tb-v{grid-template-columns:repeat(6,minmax(0,1fr))}.tb-v a{grid-column:span 2;min-height:150px;font-size:19px}.tb-v a:nth-child(-n+2){grid-column:span 3;font-size:23px}.tb-v .ic{width:40px;height:40px}.tb-v a:last-child{grid-column:1/-1;min-height:96px;flex-direction:row;font-size:21px}}
@media(max-width:559px){.tb-v a:last-child{grid-column:1/-1;min-height:74px;flex-direction:row}}
@media(max-width:559px){.tb-v a{min-height:104px}.tb-p a:first-child{grid-column:1/-1;min-height:84px;flex-direction:row}}
.tb-p a:nth-child(2){background:var(--am);border-color:var(--am);color:#1d1d1b}.tb-p a:nth-child(2) .ic{color:#1d1d1b}@media(min-width:560px){.tb-p a:nth-child(-n+3){grid-column:span 2;font-size:21px}}
.tablero .badge{top:13px;right:14px;font-size:13px;min-width:24px;line-height:24px;padding:0 7px;text-align:center}</style>`);
/* ---- actualizar sin cerrar la app ----
   claude.ai recarga sola la página abierta cuando hay versión nueva; el botón la recarga cuando uno quiera.
   La venta que está a medias y la sección se guardan en la pestaña y vuelven después de recargar. */
const lee=(st,k)=>{try{return JSON.parse(st.getItem(k))}catch{return null}},pone=(st,k,v)=>{try{st.setItem(k,JSON.stringify(v))}catch{}};
const guardaSigue=()=>{if(S.listo)pone(sessionStorage,'pm-sigue',{t:Date.now(),r:S.ruta,q:S.owner,c:S.carrito,k:S.cobro})};
const G=lee(sessionStorage,'pm-sigue');let vuelve=G&&Date.now()-G.t<12*36e5?G:null;
addEventListener('pagehide',guardaSigue);document.addEventListener('visibilitychange',guardaSigue);
document.addEventListener('click',()=>setTimeout(guardaSigue,250));document.addEventListener('input',()=>setTimeout(guardaSigue,250));
const esta=setInterval(()=>{
  if(!S.listo||!S.db||(S.demo&&S.sesion===null))return;clearInterval(esta);
  if(vuelve&&vuelve.q===S.owner){
    if(vuelve.c&&vuelve.c.length&&!S.carrito.length){S.carrito=vuelve.c.filter(x=>S.prods.some(p=>p.id===x.pid));Object.assign(S.cobro,vuelve.k)}
    if(!location.hash.slice(1)&&vuelve.r&&vuelve.r!=='inicio')location.hash=vuelve.r;dibujar()}
  vuelve=null;
  const v=lee(localStorage,'pm-vnum'),pidio=lee(sessionStorage,'pm-pidio');sessionStorage.removeItem('pm-pidio');
  if(v&&VNUM>v)toast('La app se actualizó: ya tienes la versión nueva ✓');else if(pidio)toast('Información actualizada ✓');
  pone(localStorage,'pm-vnum',VNUM);
  /* la primera persona que abre la versión nueva les avisa a los demás equipos */
  const d=S.db.doc('config/version');
  d.onSnapshot(s=>{const n=s.exists?+s.data().n||0:0;
    if(n<VNUM){if(S.owner||S.demo)Promise.resolve(d.set({n:VNUM})).catch(()=>{});return}
    if(n>VNUM&&!document.getElementById('hayNueva'))document.body.insertAdjacentHTML('beforeend',`<div id="hayNueva" role="status">Hay una versión nueva${pidio?`<a class="btn a chico" href="${esc(S.enlace)}" target="_blank" rel="noopener">Abrirla</a>`:'<button class="btn a chico" type="button" data-act="actualizar">Actualizar</button>'}</div>`)},()=>{});
},300);
S.enlace='https://claude.ai/artifact/'+(document.title.includes('Demo')?'QrK8HuDXdSPo3mt1AV3f38':'NLDC4CedMJBdaL4t6xrL5m');
A.actualizar=b=>{b.disabled=true;guardaSigue();pone(sessionStorage,'pm-pidio',1);toast('Actualizando…');setTimeout(()=>location.reload(),150)};
const red=RUTAS.find(r=>r.id==='redes');if(red)red.oculto=1;
const FUERA=['inicio','vender','inventario','caja','mas','redes'];
/* número rojo de cada cuadro: lo que espera al dueño */
function aviso(id){
  if(id==='aprobaciones')return pendientes()||'';
  if(id==='ingresos')return alertasVeh().length||'';
  if(id==='ajustes'&&!S.demo&&S.copias){const I=S.copias;return S.copiaErr||I.menos||!I.bajada||-diasA(I.bajada)>=15?'!':''}
  return ''}
const saludo=()=>{const h=new Date().getHours(),d=new Date().toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'});
  return `<div class="tb-c"><h2>${h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches'}</h2><span>${esc(d[0].toUpperCase()+d.slice(1))}</span></div>`};
const cuadro=(href,ic,t,n,act)=>`<a href="#${href}"${act||''}>${ico(ic)}${t}${n?`<span class="badge">${n}</span>`:''}</a>`;
/* el vendedor: solo lo que hace en el día. Inventario y Caja ya están en el menú */
function inicioVend(){
  return saludo()+respuestasVend()+(!S.caja?'<a class="aviso t-az" href="#caja" style="text-decoration:none;display:block;font-weight:800">Primero abre la caja de hoy ›</a>':'')
  +`<nav class="tablero tb-v${tams().length?' tb-p':''}" aria-label="Secciones">${cuadro('vender','vender','Vender')}${tams().length?cuadro('vender','pina','Vender piña',0,' data-act="vpAbrir"'):''}${cuadro('vender','mic','Vender por voz',0,' data-act="vozVenta"')}${cuadro('inventario','inventario','Cargar mercancía',0,' data-act="lvAbrir" data-m="carga"')}${cuadro('fiados','fiados','Fiados')}${cuadro('gastos','gastos','Pagos y facturas')}${cuadro('consumo','consumo','Consumo interno')}${cuadro('pina','pina','Piña')}${cuadro('servicios','servicios','Servicios')}${cuadro('historial','historial','Historial del día')}</nav>`}
/* las ventas del día del vendedor se ven en Caja */
const caja=VISTAS.caja;
VISTAS.caja=function(){const h=caja.apply(this,arguments);if(S.owner)return h;const vh=ventasHoy();
  return h+`<button class="btn s w" data-act="plegar" data-k="vhAb">Ventas de hoy: ${vh.length} · ${$$(sum(vh,'total'))} <span style="margin-left:auto">${S.vhAb?'Ocultar':'Ver'}</span></button>${S.vhAb?`<div class="card lista" style="padding:4px 12px">${vh.slice().sort((a,b)=>b.fecha-a.fecha).map(filaVenta).join('')||'<div class="vacio" style="padding:14px">Aún no hay ventas hoy.</div>'}</div>`:''}`};
VISTAS.inicio=function(){
  if(!S.owner)return inicioVend();
  return saludo()+`<nav class="tablero" aria-label="Secciones">${RUTAS.filter(r=>!FUERA.includes(r.id)).sort((a,b)=>(b.id==='historial')-(a.id==='historial')).map(r=>cuadro(r.id,r.i,r.t,aviso(r.id))).join('')}</nav>`};
/* la cuenta no salta al principio cuando se vuelve a dibujar */
const vender=VISTAS.vender;
VISTAS.vender=function(){const t=document.getElementById('ticket'),y=t?t.scrollTop:0;if(y)queueMicrotask(()=>{const n=document.getElementById('ticket');if(n)n.scrollTop=y});return vender.apply(this,arguments).replace(/(Guardar venta · [^<]*)</,(_,t)=>S.carrito.length?`${t} · ${esc(S.cobro.pago)}<`:t+'<')};
/* Asesor IA: abre en la medición de las redes; la conversación queda en la última pestaña */
const charla=VISTAS.asesor,redes=VISTAS.redes;
if(redes){
  /* presentación sobria: la inicial de cada red en vez de dibujos */
  const sobrio=h=>h.replace(/<div style="font-size:24px">[^<]*<\/div><div class="tx">(\S)/g,'<span class="tb-r" aria-hidden="true">$1</span><div class="tx">$1').replace(/(🔄|🎬|💡) /gu,'');
  S.asTab='medidor';
  VISTAS.asesor=function(){if(!S.owner)return charla();
    const chat=S.asTab==='chat',k=chat?'chat':S.rd.tab;
    return `<h2>Asesor IA</h2><div class="chips">${[['medidor','Redes sociales'],['subir','Subir video o foto'],['ranking','Ranking'],['chat','Preguntar']].map(([i,t])=>`<button class="chip ${k===i?'on':''}" data-act="asTab" data-k="${i}">${t}</button>`).join('')}</div>`
      +(chat?charla().replace(/^<h2>.*?<\/h2>/,''):sobrio(redes().replace(/^<h2>.*?<\/h2><div class="chips">.*?<\/div>/s,'')))};
  VISTAS.redes=VISTAS.asesor;
  A.asTab=b=>{const k=b.dataset.k;S.asTab=k;if(k!=='chat')S.rd.tab=k;dibujar();window.scrollTo(0,0)};
}
};
