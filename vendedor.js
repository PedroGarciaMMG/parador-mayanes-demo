/* ---------- cargar mercancía, consumo interno y piña ----------
   - Cargar: el vendedor solo SUMA cantidades. Los precios y las correcciones son de la propietaria.
   - Consumo interno: baja del inventario y queda en salidas con su valor de compra (fuente "Inventario", no toca la caja).
   - Piña: entra por kilos y se guarda en unidades; al preparar cajitas se descuentan las piñas y suben las cajitas.
   Registros en la colección cargas (tipo: carga, pinaEntrada, pinaPrep). Productos de la piña en config/pina. */
window.pmVendedor=function(PM){
const {S,A,VISTAS,SECC,$,$$,esc,num,norm,numVoz,NV,ico,hoy,mes,hora,fechaC,sum,prod,stock,nm,vacio,parseSimple,moverStock,nov,toast,abrir,cerrar,dibujar,redibujar,errorDb,agregar,verProd,formProd,tieneCod,limpiaCod,dibProd,cargasRev,precioDe,sumarCarga,juntaP,pagosPend,valServ,cli,tams,lin,saludaVoz}=PM;
SECC.push([/pina|cajita/,'pina'],[/consumo/,'gastos'],[/factura|proveedor|gasto|costo/,'gastos']);
document.head.insertAdjacentHTML('beforeend',`<style>
a.kpi{color:var(--ink)}.lv-n{width:74px!important;text-align:center;font-weight:900;font-size:18px;padding:8px 4px!important}
.lv-f{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 2px;border-bottom:1px solid var(--line)}.lv-f .tx{flex:1 1 170px;font-weight:800}.lv-f small{display:block;color:var(--soft);font-weight:700}
.lv-f .qty button{width:44px;height:44px}.lv-x{border:0;background:none;color:var(--soft);min-width:40px;min-height:44px}
.lv-q{border:2px solid var(--am);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;margin-top:10px;background:var(--card)}.lv-q .entre b{font-size:18px}.lv-q>small{color:var(--soft);font-weight:700;font-size:14px}
.lv-o{display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);padding-top:8px}.lv-p{flex:1;min-width:0;display:flex;align-items:center;gap:10px;border:0;background:none;color:var(--ink);font:inherit;font-weight:800;text-align:left;min-height:48px;cursor:pointer;padding:0}.lv-p small{display:block;color:var(--soft);font-weight:700}
.lv-o label,.lv-k{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:13px;font-weight:800;color:var(--soft)}.lv-o label{flex-direction:row;gap:8px;min-width:170px;font-size:14px}.lv-o .in{width:88px!important;flex:none;min-height:0;height:48px;text-align:center;font-weight:900;font-size:20px;padding:4px;border-radius:12px}.lv-o2{flex-wrap:wrap}.lv-o2 .lv-p{flex:1 1 150px}.lv-o2 label{min-width:0}.lv-o2 label:last-of-type{min-width:170px}.lv-w{flex:1 1 100%;color:var(--soft);font-weight:700;font-size:13.5px}@media(max-width:520px){.lv-o2 .lv-p{flex:1 1 100%}.lv-o2 label,.lv-o2 label:last-of-type{flex:1;min-width:0}.lv-o2 .in{width:100%!important}.lv-o label{flex-direction:column;gap:2px;min-width:88px;font-size:13px}}.lv-n2{font-weight:700;font-size:13.5px;color:var(--soft)}
.vp{display:flex;flex-direction:column;gap:10px}.vp-t{display:grid;grid-template-columns:minmax(84px,.7fr) 1.5fr 1fr;gap:8px;align-items:stretch}.vp-t>b{align-self:center;font-size:19px}.vp-t .btn{flex-direction:column;gap:0;font-size:22px;min-height:72px;padding:8px}.vp-t .btn small{font-size:14px;font-weight:800;opacity:.85}.vp-t .s{font-size:18px}
.vp-z{text-align:center;font-weight:800;font-size:17px;padding:14px}.vp-z small{display:block;color:var(--soft)}.vp-s{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:20px}.vp-s b{font-size:34px}
.vp-v{display:flex;gap:8px;flex-wrap:wrap}.vp-v span{flex:1;min-width:104px;border:1px solid var(--line);border-radius:12px;padding:8px;font-size:13.5px;font-weight:700;color:var(--soft);text-align:center}.vp-v b{display:block;color:var(--ink);font-size:15px}
.vp-g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.vp-g .btn{padding:14px 4px;font-size:15px}.vp-g .btn:first-child{grid-column:1/-1;font-size:21px;padding:18px}@media(max-width:520px){.vp-g{grid-template-columns:1fr 1fr}.vp-t{grid-template-columns:74px 1.4fr 1fr}.vp-t>b{font-size:16px}.vp-t .btn{font-size:19px}.vp-t .s{font-size:16px}}
#vpC{display:flex;flex-direction:column;gap:10px}.tm{border-top:1px solid var(--line);padding:10px 0}.tm small{font-weight:700;color:var(--soft)}
.vp-t .vp-d,.vp .vp-d{flex-direction:column;gap:0;min-height:76px;padding:8px;font-size:17px}.vp-d b{font-size:19px}.vp-d small{color:var(--soft);font-weight:700;font-size:13px}.lv-c{border:1px solid var(--line);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px;margin-top:10px}.lv-c small{display:block;color:var(--soft);font-weight:700}.vp-t>b small{display:block;font-size:13px;color:var(--soft);font-weight:700}
.pn{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}</style>`);
const dec=v=>{const n=parseFloat(String(v??'').trim().replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return isFinite(n)&&n>0?n:0};
const nf=v=>(Math.round((+v||0)*10)/10).toLocaleString('es-CO');
const pl=(n,u,v)=>`${nf(n)} ${n===1?u:v}`;
const cab=t=>`<div class="entre"><h3>${t}</h3><button class="cuad" data-act="cerrar" aria-label="Cerrar">${ico('x')}</button></div>`;
const voz=(id,pista,act,env)=>`<div data-nomic><div class="fila"><button class="cuad mic" data-act="dictar" data-t="${id}" aria-label="Hablar">${ico('mic')}</button><textarea class="in" id="${id}" rows="2" placeholder="${pista}"></textarea></div>
  <div class="grid3" style="margin-top:8px"><button class="btn p" data-act="${act}">${env}</button><button class="btn s" data-act="campoCorregir" data-t="${id}">Corregir</button><button class="btn s" data-act="campoBorrar" data-t="${id}">Borrar</button></div></div>`;

/* ---- números dichos en palabras -> cifras ("cuarenta y ocho bolsas" -> "48 bolsas") ---- */
function aDigitos(t){
  const T=norm(t).replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2').match(/[a-z]+|\d+(?:\.\d+)?|[,;.]/g)||[];
  const out=[];let run=[];const es=w=>/^\d/.test(w||'')||(w in NV)||w==='mil',fin=()=>{if(!run.length)return;out.push(run.length===1&&/^\d/.test(run[0])?run[0]:String(numVoz(run.join(' '))??run.join(' ')));run=[]};
  for(let i=0;i<T.length;i++){const w=T[i],u=run[run.length-1];
    if(w==='y'&&u){const s=T[i+1];if(/^medi[oa]$/.test(s||'')){fin();out.push(String(+out.pop()+.5));i++;continue}
      if(NV[u]>=30&&NV[u]<=90&&NV[u]%10===0&&NV[s]>=1&&NV[s]<=9){run.push('y');continue}}
    if(es(w)){if(u&&/^\d/.test(w)&&u!=='y')fin();run.push(w)}else{fin();out.push(w)}}
  fin();return out.join(' ')}

/* ================= lista por voz: cargar mercancía y consumo interno ================= */
const RUIDO=/\b(llego|llegaron|trajo|trajeron|entro|entraron|cargar|carga|cargue|agregar|agrega|sume|sumar|recibi|recibimos|saque|sacamos|saco|gaste|gastamos|gasto|use|usamos|uso|consumo|consumi|consumimos|interno|registra|registrar|anota|anotar|hoy|negocio|tienda|local|ahi|son|eran|fue|fueron|tambien|ademas|luego|despues)\b/g;
/* medida en que se habla de cada producto: la piña entera por kilos, la cajita por cajitas, la deshidratada por paquetes */
const clasePid=id=>tams().find(t=>t.pid===id);
const esK=(p,modo)=>!!(p&&clasePid(p.id)&&(modo||S.lv&&S.lv.modo)==='carga');
/* nombre de la clase dicho por voz: "primera", "primeras", "pipol" */
const reClase=n=>{const k=norm(n).trim().replace(/s$/,'');return '(?:'+(/^pe?i?o?p/.test(k)&&/^(people|pipol|pipo|piple)/.test(k)?'people|pipol|pipo|piple|pipl|popol':/^pequen/.test(k)?'pequena|chiquita|chica':k.replace(/[^a-z0-9 ]/g,''))+')s?'};
const claseDe=x=>tams().find(t=>new RegExp('\\b'+reClase(t.n)+'\\b').test(x));
/* separa "100 kilos de primera 50 piñas 80 kilos de segunda" aunque no digan "y" */
function corta(T,KG){const W=T.split(' '),o=[];let cur=[];const num=w=>/^\d+(\.\d+)?$/.test(w||''),kg=new RegExp('^'+KG+'$');
  W.forEach((w,i)=>{if(/^unidad(es)?$/.test(w)&&cur[cur.length-1]==='pinas'&&num(W[i-1]))return;
    const cw=claseDe(w),cc=cw&&claseDe(cur.join(' '));if(cc&&cc.pid!==cw.pid){o.push(cur.join(' '));cur=[w];return}
    if(num(w)&&!/^(a|por|en)$/.test(W[i-1]||'')){const nx=W[i+1]||'',has=cur.some(x=>kg.test(x)),hp=/\d pinas?\b/.test(cur.join(' ')),cn=cur.some(num);
      /* "100 kilos de primera, 70 unidades": esas unidades son las piñas contadas */
      if(has&&!hp&&(!nx||num(nx)||/^(unidad(es)?|y)$/.test(nx))&&(claseDe(cur.join(' '))||/\bpinas?\b/.test(cur.join(' ')))){cur.push(w,'pinas');return}
      if(kg.test(nx)?has||cn&&!hp:/^pinas?$/.test(nx)?hp||cn&&!has:nx&&(has||hp)){o.push(cur.join(' '));cur=[]}}
    if(w==='y'&&num(W[i+1])&&(!W[i+2]||/^(unidad(es)?|y)$/.test(W[i+2]))&&cur.some(x=>kg.test(x))&&!/\d pinas?\b/.test(cur.join(' '))&&claseDe(cur.join(' ')))return;
    if(w==='y'){o.push(cur.join(' '));cur=[]}else cur.push(w)});o.push(cur.join(' '));return o.filter(Boolean).join(' y ')}
const medida=p=>esK(p)?['kilo','kilos']:/^cajita/.test(norm(p.nombre))?['cajita','cajitas']:/deshidratad/.test(norm(p.nombre))?['paquete','paquetes']:['unidad','unidades'];
const opsPina=()=>S.prods.filter(p=>p.tipo!=='insumo'&&!/bebida/.test(norm(p.categoria||''))&&/\bpina/.test(norm(p.nombre))).sort((a,b)=>{const X=tams(),o=p=>{const k=X.findIndex(t=>t.pid===p.id);return k>=0?k-20:p===P2()?1:/^pina/.test(norm(p.nombre))?2:3};return o(a)-o(b)||a.nombre.localeCompare(b.nombre)});
const hayDe=re=>S.prods.some(p=>p.tipo!=='insumo'&&re.test(norm(p.nombre)));
/* respuesta a "¿cuál?" dicha por voz: "50 kilos", "5 deshidratadas", "10 cajitas" */
function respuesta(x){
  const m=x.match(/^(?:(\d+(?:\.\d+)?) )?(.*)$/),W=m[2].split(' ').map(w=>w.replace(/s$/,'')).filter(w=>w&&!/^(de|del|la|el|lo|unidade?)$/.test(w));if(!W.length)return null;
  for(const d of S.lv&&S.lv.duda||[]){const L=d.op.map(prod).filter(p=>p&&W.every(w=>norm(p.nombre+' '+medida(p).join(' ')).split(/[^a-z0-9.]+/).some(n=>n.startsWith(w))));if(L.length===1)return {p:L[0],n:+m[1]||d.cant||0}}
  return null}
function leerLista(t,modo){
  const c=modo==='carga',KG='(?:kilos?|kg|kilogramos?|arrobas?)',kg=new RegExp('\\b'+KG+'\\b'),solo=new RegExp('^\\d+(?:\\.\\d+)? '+KG+'$');
  let T=aDigitos(t).replace(/\s[,;.]\s?/g,' y ').replace(RUIDO,' ').replace(/\s+/g,' ').trim();
  if(c){T=T.replace(new RegExp('(\\d+) ('+KG+') y (?:medi[oa]|0?\\.5)\\b','g'),'$1.5 $2').replace(/\bpinas? en caj(?:it)?as?\b/g,'cajitas de pina');T=corta(T,KG);
    if(P2())T=T.replace(/\b(?:icopor(?:es)?|bandejas?) (?:de |con )?pinas?\b|\bpinas? (?:tajadas?|picadas?|frias?|(?:en|por) (?:icopor(?:es)?|bandejas?|cajitas?))\b/g,'cajitas de pina');
    if(hayDe(/cajita.*\bpina/))T=T.replace(/\bcaj(?:it)?as? (?:de )?pinas?\b(?! (?:entera|deshid))/g,'cajitas de pina');
    if(hayDe(/pina deshid/))T=T.replace(/\bpaquetes? (?:de )?pinas?\b(?: deshidratadas?)?/g,'pina deshidratada')}
  const partes=[];T.split(/\sy\s|^y\s/).forEach(x=>{x=x.trim();if(x)partes.push(x)});
  const items=[],faltan=[],duda=[],dudaPina=(cant,kilos,pinas)=>duda.push({dicho:'piña',cant:cant||0,kilos:kilos||0,pinas:pinas||0,pina:true,op:opsPina().map(p=>p.id)});
  for(let k=0;k<partes.length;k++){let x=partes[k];const sig=partes[k+1]||'';
    if(c){
      const cl=!/deshidrat|manjar|almibar|picada|cajita/.test(x)&&(kg.test(x)||/\bpinas?\b/.test(x)||/^\d+(?:\.\d+)? (?:de )?(?:la )?[a-z]+$/.test(x))&&claseDe(x);
      if(cl){const r=leerPina(x),n=+(x.match(/^\d+(?:\.\d+)?/)||[0])[0],pn=r.pinas||(r.kilos?0:n),a=items.find(i=>i.pid===cl.pid&&i.kilos&&!i.pinas);
        if(a&&!r.kilos&&pn)a.pinas=pn;else items.push({pid:cl.pid,kilos:r.kilos,pinas:pn,paq:false,...(S.owner&&r.valor&&r.kilos?{vk:Math.round(r.valor/r.kilos)}:{})});continue}
      const r0=!/\bpina/.test(x)||/\bpinas? (?!enteras?$)[a-z]/.test(x)?respuesta(x):null;
      if(r0&&!solo.test(x)){items.push(esK(r0.p,modo)?{pid:r0.p.id,kilos:kg.test(x)?r0.n:0,pinas:kg.test(x)?0:r0.n,paq:false}:{pid:r0.p.id,cant:r0.n||1,paq:false});continue}
      const NP=/^(\d+(?:\.\d+)?) pinas?(?: enteras?)?$/,u=items[items.length-1];
      if(u&&u.kilos&&!u.pinas&&NP.test(x)){u.pinas=+x.match(NP)[1];continue}
      if(NP.test(x)&&solo.test(sig)){x=x+' '+sig;k++}
      if(solo.test(x)&&(tams().length||hayDe(/\bpina/))||kg.test(x)&&/\bpinas?\b/.test(x)&&!/deshidrat|manjar|almibar|bolsa|bandeja/.test(x)){const r=leerPina(x);
        dudaPina(0,r.kilos,r.pinas);const s2=(sig.match(NP)||[])[1];if(s2&&!r.pinas){duda[duda.length-1].pinas=+s2;k++}continue}
      const s=x.match(/^(?:(\d+(?:\.\d+)?) )?pinas?(?: (\d+(?:\.\d+)?))?$/);if(s){dudaPina(+(s[1]||s[2]));continue}}
    const m=x.match(/^(?:(\d+)\s+)?(?:(?:de|los|las|el|la)\s+)?(paquetes?|pacas?|cajas?|resmas?|bultos?|cubetas?|canastas?)\s+(?:de\s+)?(.+)$/);
    let paq=0,frase=x;
    if(m){paq=+m[1]||1;frase=m[3]}
    const r=parseSimple(m?'1 '+frase:x,{insumo:modo==='consumo',duda:c});
    if(!r.items.length){faltan.push((r.faltan[0]||frase).trim());continue}
    r.items.forEach((i,j)=>{const p=prod(i.id),q=m&&!j;
      if(i.op){if(/^pinas?$/.test(i.dicho))dudaPina(i.dicha?i.cant:0);else duda.push({dicho:i.dicho,cant:q?m[1]?paq:0:i.dicha?i.cant:0,paq:!!q,op:i.op})}
      else if(esK(p,modo))items.push({pid:p.id,kilos:0,pinas:i.dicha?i.cant:0,paq:false});
      else items.push(q?{pid:i.id,cant:paq,paq:+p.paq>1}:{pid:i.id,cant:i.cant,paq:false})});
    r.faltan.forEach(f=>faltan.push(f))}
  return {items,faltan,duda}}
const unid=i=>i.cant*(i.paq?+prod(i.pid)?.paq||1:1);
const textoItem=i=>{const p=prod(i.pid);return i.paq?`${pl(i.cant,'paquete','paquetes')} (${unid(i)}) ${p.nombre}`:`${i.cant} ${p.nombre}`};
function meter(i){const L=S.lv.items,k=esK(prod(i.pid)),y=L.find(x=>x.pid===i.pid&&(k||x.paq===i.paq));
  S.lv.duda=(S.lv.duda||[]).filter(d=>!d.op.includes(i.pid));
  /* piñaleta y cajitas no llegan: se sacan de la piña entera, falta saber cuántas se pelaron */
  const dr=S.lv.modo==='carga'&&DER().find(d=>d.p.id===i.pid);if(dr){const x=S.lv.deriv=S.lv.deriv||{};x[dr.k]=(x[dr.k]||0)+i.cant;return}
  if(!k){if(y)y.cant+=i.cant;else L.push(i);return}
  if(!y){L.push({pid:i.pid,paq:false,kilos:i.kilos||0,pinas:i.pinas||0,...(i.vk?{vk:i.vk}:{})});return}
  if(i.kilos){y.pinas=y.kilos&&(!y.pinas||!i.pinas)?0:(y.pinas||0)+(i.pinas||0);y.kilos=(y.kilos||0)+i.kilos}else if(i.pinas)y.pinas=i.pinas;
  if(i.vk)y.vk=i.vk}
/* piña por kilos: las piñas se cuentan o se calculan con el peso promedio */
const cuentaK=i=>{const w=peso(i.pid);i.cant=i.pinas||(i.kilos&&w?Math.max(1,Math.round(i.kilos/w)):0);return i.cant};
const txI=i=>i.kilos?`${nf(i.kilos)} kilos de ${String(i.nombre||'piña').toLowerCase()} (${i.contadas?'':'más o menos '}${pl(i.cant,'piña','piñas')})`:i.cant+' '+i.nombre;
function hojaLista(modo){
  const c=modo==='carga',m=c&&leeCarga();S.lv=m?{modo,items:m.items,faltan:m.faltan,duda:m.duda||[],deriv:m.deriv,prov:m.prov,pagoC:m.pagoC,flete:m.flete}:{modo,items:[],faltan:[],duda:[]};S.fac=m?m.fac:facNueva();
  abrir(`${cab(c?'Cargar mercancía que llegó':'Registrar productos usados')}
  ${m?'<div class="aviso t-az" id="lvMed">Seguimos con la carga que quedó a medias. <button class="btn s chico" data-act="lvNueva" style="margin-top:6px">Empezar de nuevo</button></div>':''}
  ${voz('lvTxt',c?'Di: llegaron 50 kilos de primera, son 35 piñas, y 12 Chocorramo':'Di: saqué un paquete de bolsas y 20 vasos','lvEnviar','Agregar')}
  <button class="btn a w" data-act="scan" data-for="lista" style="font-size:17px;padding:14px">${ico('barras')}Escanear código de barras</button>
  <label class="campo">O búscalo por el nombre<input class="in" id="lvQ" autocomplete="off" placeholder="${c?'Ej. Coca Cola':'Ej. bolsas, bandejas, vasos'}"></label>
  <div id="lvRes"></div><div id="lvDuda"></div><div id="lvLista"></div><div id="lvProv"></div>${c?facCaja():''}
  <button class="btn p w" data-act="lvGuardar" id="lvOk" style="font-size:17px;padding:15px"></button>
  <div class="suave" style="font-weight:700;font-size:13px;text-align:center">${c?S.owner?'Se suman de una vez al inventario.':'Entra al inventario cuando la propietaria la acepte. Los precios los pone ella.':'Baja del inventario y queda en salidas como consumo interno. No sale plata de la caja.'}</div>`);
  pintaLv();pintaRes()}
function pintaRes(){const q=$('#lvQ'),b=$('#lvRes');if(!b)return;const t=norm(q.value).split(/\s+/).filter(Boolean),con=S.lv.modo==='consumo';
  let L=S.prods.filter(p=>t.length?t.every(w=>norm(p.nombre).includes(w.replace(/s$/,''))):con&&p.tipo==='insumo').sort((a,b)=>(con?(b.tipo==='insumo')-(a.tipo==='insumo'):0)||a.nombre.localeCompare(b.nombre)).slice(0,8);
  b.innerHTML=L.length?`<div class="chips" style="flex-wrap:wrap">${L.map(p=>`<button class="chip" data-act="lvMas" data-id="${esc(p.id)}">+ ${esc(p.nombre)}</button>`).join('')}</div>`:t.length?`<div class="aviso t-am">No está en el inventario.${S.owner?'':' La propietaria tiene que crearlo primero.'}</div>`:con&&!S.prods.some(p=>p.tipo==='insumo')?`<div class="aviso t-am">Todavía no hay bolsas, bandejas ni vasos en el inventario. ${S.owner?'Créalos en Inventario, con el tipo “Empaque / insumo” y su valor de compra.':'La propietaria tiene que crearlos con su valor de compra.'}</div>`:''}
/* varias opciones para lo que se dijo: se muestran todas y la persona pone la cantidad en la que es */
function pintaDuda(){const b=$('#lvDuda');if(!b)return;
  const dv=S.lv.deriv;b.innerHTML=(dv?`<div class="lv-q"><div class="entre"><b>${esc(salio(dv))}</b><button class="lv-x" data-act="lvDerNo" aria-label="Quitar">${ico('x')}</button></div><small>Se sacan de la piña entera. Falta decir cuántas piñas sacaste y de cuál clase.</small><button class="btn p w" data-act="lvDer" style="padding:13px;font-size:16px">Decir cuántas piñas</button></div>`:'')+(S.lv.duda||[]).map((d,k)=>{d.v=d.v||{};const falta=d.pina&&!tams().length;return `<div class="lv-q" data-nomic><div class="entre"><b>${d.pina?'¿Cuál piña llegó?':`¿Cuál ${esc(d.dicho)} llegó?`}</b><button class="lv-x" data-act="lvNo" data-i="${k}" aria-label="Ninguna de estas">${ico('x')}</button></div>
    ${d.op.length?`<small>${d.cant||d.kilos?`Dijiste <b>${nf(d.kilos||d.cant)}${d.kilos?' kilos':''}</b>. Toca la que es, o escribe la cantidad.`:'Pon la cantidad en la que llegó. Pueden ser varias.'}</small>`:''}
    ${falta?`<div class="aviso t-am">La piña de primera, segunda, tercera y people todavía no está en el inventario. ${S.owner?'<button class="btn p chico" data-act="tmAbrir">Activarla</button>':'La propietaria la activa en Piña.'}</div>`:''}
    ${d.op.map(prod).filter(Boolean).map(p=>{const u=medida(p);return `<div class="lv-o${esK(p)?' lv-o2':''}"><button class="lv-p" data-act="lvEsta" data-i="${k}" data-id="${esc(p.id)}"><span class="dib">${dibProd(p)}</span><span>${esc(p.nombre)}<small>${esK(p)?'hay '+pl(stock(p),'piña','piñas'):'hay '+pl(stock(p),u[0],u[1])}</small></span></button>
      <label><input class="in" inputmode="${esK(p)?'decimal':'numeric'}" data-lvd="${k}" data-pid="${esc(p.id)}" value="${esc(d.v[p.id]||'')}" placeholder="0" aria-label="${u[1]} de ${esc(p.nombre)}">${u[1]}</label>${esK(p)?`<label><input class="in" inputmode="numeric" data-lvd="${k}" data-pid="${esc(p.id)}#u" value="${esc(d.v[p.id+'#u']||'')}" placeholder="0" aria-label="Cuántas piñas enteras son">piñas</label><small class="lv-w">${pesoTxt(d,p)}</small>`:''}</div>`}).join('')}
    ${d.pina&&DER().length?`<div class="lv-n2">¿Sacaste piña para tajar o para piñaleta?</div>${botDer()}`:''}
    ${d.op.length?`<button class="btn p w" data-act="lvElige" data-i="${k}" style="padding:13px;font-size:16px">Agregar a la lista</button>`:''}</div>`}).join('')}
/* kilos y unidades juntos: muestra cuánto pesa cada una */
const pesoTxt=(d,p)=>{const k=dec(d.v[p.id]),u=dec(d.v[p.id+'#u']),w=peso(p.id);return k&&u?`Cada piña pesa más o menos <b>${nf(k/u)} kilos</b>.${w&&(k/u>w*2.5||k/u<w/2.5)?' <span class="am">Revisa los números.</span>':''}`:k?w?`Si no las cuentas, son más o menos ${pl(Math.max(1,Math.round(k/w)),'piña','piñas')}.`:'Escribe también cuántas piñas son.':u?'<span class="am">Escribe también los kilos.</span>':''};
/* a quién se le compró la piña y si quedó pagada */
const provs=()=>[...new Set(S.cargas.map(c=>c.prov).filter(Boolean))].slice(0,12);
const provHtml=(x,pre)=>`<label class="campo">¿A quién se le compró la piña?<input class="in" id="${pre}Prov" list="pvL" autocomplete="off" placeholder="Nombre del vendedor de la piña" value="${esc(x.prov||'')}"></label><datalist id="pvL">${provs().map(p=>`<option value="${esc(p)}">`).join('')}</datalist>
  <div class="campo">¿Cómo se pagó?<div class="chips">${[['contado','De contado'],['debe','Se le debe']].map(([k,t])=>`<button class="chip ${x.pagoC===k?'on':''}" data-act="pvPago" data-k="${k}" data-p="${pre}">${t}</button>`).join('')}</div></div>`;
function pintaProv(){const b=$('#lvProv');if(!b)return;const hay=S.lv.modo==='carga'&&S.lv.items.some(i=>esK(prod(i.pid)));if(!hay){b.innerHTML='';return}if($('#lvProvC')){pintaTot();return}
  b.innerHTML=`<div class="lv-c" id="lvProvC">${provHtml(S.lv,'lv')}${S.owner?`<label class="campo">Flete o transporte (si pagaste)<input class="in" id="lvFlete" inputmode="numeric" placeholder="Ej. 60000" value="${S.lv.flete||''}"></label>`:''}<div id="lvTot"></div></div>`;pintaTot()}
function pintaTot(){const b=$('#lvTot');if(!b)return;const K=S.lv.items.filter(i=>esK(prod(i.pid))),kg=sum(K,i=>+i.kilos||0),u=sum(K,i=>i.cant||0),v=sum(K,i=>(i.kilos||0)*(i.vk||0));
  b.innerHTML=`<b>Total: ${pl(kg,'kilo','kilos')}, ${pl(u,'piña','piñas')}${v?' · '+$$(v):''}</b>${v&&S.lv.flete?`<small>Con el flete: ${$$(v+S.lv.flete)}</small>`:''}`}
function oyeProv(t){let r=t;const m=r.match(/(?:se |las? )*(?:compr(?:é|e|amos|ó|o|aron)|comprada|compradas) a (.+?)(?=,|\.| y | \d| \S+ (?:y \S+ )?(?:kilos?|arrobas?|piñas?)\b| la piña| de contado| al contado| se le | se debe| pag|$)/i);if(m){S.lv.prov=m[1].trim().replace(/(^|\s)\S/g,x=>x.toUpperCase());r=r.replace(m[0],' ')}
  const n=norm(r);if(/\b(se (le |les )?debe|quedo debiendo|quedamos debiendo|a credito|fiada)\b/.test(n)){S.lv.pagoC='debe';r=r.replace(/(y )?(se (le |les )?debe|qued[oó] debiendo|quedamos debiendo|a cr[eé]dito|fiada)/ig,' ')}else if(/\b(de|al) contado\b/.test(n)){S.lv.pagoC='contado';r=r.replace(/(y )?(se |la |le )*(pag(u[eé]|[oó]|amos|ada) )?(de|al) contado/ig,' ')}
  if(r!==t){const c=$('#lvProvC');if(c)c.remove()}return r.replace(/\s+/g,' ').replace(/^[\s,.]+|[\s,.]+$/g,'')}
function eligeDuda(k){const d=S.lv.duda[k],I=d.op.map(id=>({p:prod(id),n:dec(d.v[id]),u:dec(d.v[id+'#u'])})).filter(x=>x.p&&(x.n>0||x.u>0));if(!I.length){toast('Pon la cantidad en la que llegó.');return}
  S.lv.duda.splice(k,1);I.forEach(({p,n,u})=>meter(esK(p)?{pid:p.id,kilos:n,pinas:u}:{pid:p.id,cant:Math.max(1,Math.round(n)),paq:!!(d.paq&&+p.paq>1)}));pintaLv();if(sigueDer())return;toast('Agregado ✓ Revisa la lista')}
const filaK=(i,k,p)=>{const w=peso(p.id),q=stock(p),n=cuentaK(i);return `<div class="lv-f" data-nomic><div class="tx">${esc(p.nombre)}<small>${!i.kilos?'<span class="am">Escribe cuántos kilos llegaron</span>':n?`${i.pinas?'son':'más o menos'} <b>${pl(n,'piña','piñas')}</b> · hay ${nf(q)} · ${S.owner?'quedan':'quedarán'} <b>${nf(q+n)}</b>`:'<span class="am">Escribe cuántas piñas son</span>'}</small></div>
  <label class="lv-k">Kilos<input class="in lv-n" inputmode="decimal" data-lvk="${k}" data-c="kilos" value="${i.kilos?nf(i.kilos):''}" placeholder="0"></label><label class="lv-k">Piñas contadas<input class="in lv-n" inputmode="numeric" data-lvk="${k}" data-c="pinas" value="${i.pinas?nf(i.pinas):''}" placeholder="${n&&w?'≈ '+n:'0'}"></label>
  ${S.owner?`<label class="lv-k">Precio del kilo<input class="in lv-n" style="width:100px!important" inputmode="numeric" data-lvk="${k}" data-c="vk" value="${i.vk||''}" placeholder="$"></label>`:''}<button class="lv-x" data-act="lvQuitar" data-i="${k}" aria-label="Quitar de la lista">${ico('x')}</button></div>`};
function pintaLv(){const b=$('#lvLista');if(!b)return;const {items:I,faltan:F,modo}=S.lv,c=modo==='carga';I.forEach(i=>{if(esK(prod(i.pid)))cuentaK(i)});ponCarga();pintaDuda();pintaProv();
  b.innerHTML=(F.length?`<div class="aviso t-am">No está en el inventario: <b>${esc(F.join(', '))}</b>. ${S.owner?'Créalo primero en Inventario.':'<button class="btn s chico" data-act="lvAvisar" style="margin-top:6px">Avisarle a la propietaria</button>'}</div>`:'')
  +I.map((i,k)=>{const p=prod(i.pid),q=stock(p),u=unid(i);if(esK(p))return filaK(i,k,p);return `<div class="lv-f" data-nomic><div class="tx">${esc(p.nombre)}<small>${c?`hay ${nf(q)} · ${S.owner?'quedan':'quedarán'} <b>${nf(q+u)}</b>${porEntrar(i.pid)?` · <span class="am">ya hay ${nf(porEntrar(i.pid))} por aceptar</span>`:''}`:`hay ${nf(q)}${u>q?' · <span class="mal">no alcanza, avisa a la propietaria</span>':` · quedan <b>${nf(q-u)}</b>`}`}${c?'':` · vale ${$$(u*(+p.costo||0))}`}</small></div>
    ${+p.paq>1?`<div class="chips"><button class="chip ${i.paq?'':'on'}" data-act="lvPaq" data-i="${k}" data-v="">Unidades</button><button class="chip ${i.paq?'on':''}" data-act="lvPaq" data-i="${k}" data-v="1">Paquetes de ${+p.paq}</button></div>`:''}
    <div class="qty"><button data-act="lvCant" data-i="${k}" data-d="-1" aria-label="Menos">−</button><input class="in lv-n" inputmode="numeric" data-lv="${k}" value="${i.cant}" aria-label="Cantidad"><button data-act="lvCant" data-i="${k}" data-d="1" aria-label="Más">+</button></div><button class="lv-x" data-act="lvQuitar" data-i="${k}" aria-label="Quitar de la lista">${ico('x')}</button></div>`}).join('');
  const o=$('#lvOk'),kl=sum(I,i=>+i.kilos||0),ot=sum(I,i=>esK(prod(i.pid))?0:unid(i)),n=kl||ot;o.disabled=!n;o.textContent=!n?'Agrega lo que '+(c?'llegó':'se gastó'):c?`${S.owner?'Cargar':'Enviar'} ${[kl?pl(kl,'kilo','kilos')+' de piña':'',ot?pl(ot,'unidad','unidades'):''].filter(Boolean).join(' y ')}${S.owner?'':' a la propietaria'}`:`Guardar consumo · ${$$(sum(I,i=>unid(i)*(+prod(i.pid).costo||0)))}`}
/* si lo único que se dijo fue piñaleta o cajitas, se pasa de una vez a preguntar las piñas */
function sigueDer(){if(!S.lv.deriv||S.lv.items.length||S.lv.duda.length||S.lv.faltan.length)return false;hojaPrep(null,S.lv.deriv);return true}
function enviarLv(){const e=$('#lvTxt'),t=(e?.value||'').trim();if(!t){toast('Di o escribe qué '+(S.lv.modo==='carga'?'llegó.':'se gastó.'));return}
  if(S.lv.modo==='carga'&&DER().length&&/\b(pele|pelamos|pelaron|pelo|pique|picamos|taje|tajamos|saque|sacamos|salieron|prepare|preparamos|a?tajar)\b/.test(norm(t))&&/pinaleta|paleta|cajita|icopor|tajad|tajar|taje|tajamos/.test(norm(t))){e.value='';hojaPrep(null,null,t);return}
  const t1=S.lv.modo==='carga'?oyeProv(t):t;if(!t1){e.value='';pintaLv();toast('Anotado ✓');return}
  const r=leerLista(t1,S.lv.modo);r.items.forEach(meter);S.lv.faltan=r.faltan;if(r.duda.length)S.lv.duda=[...S.lv.duda.filter(d=>!r.duda.some(x=>x.dicho===d.dicho)),...r.duda];
  if(r.items.length||r.duda.length)e.value='';pintaLv();if(sigueDer())return;
  if(r.duda.length){$('#lvDuda').scrollIntoView({behavior:'smooth',block:'start'});toast(r.duda[0].pina?'Hay varias piñas: escoge cuál llegó':'Hay varios: escoge cuál llegó');return}
  toast(r.items.length?'Revisa la lista y toca '+(S.lv.modo==='carga'?'Cargar':'Guardar'):'No lo encontré en el inventario. Corrige o búscalo por el nombre.')}
const agrupa=I=>{const m={};I.forEach(i=>{const p=prod(i.pid);if(!p||!(unid(i)>0))return;(m[i.pid]=m[i.pid]||{pid:i.pid,nombre:p.nombre,cant:0,costo:+p.costo||0,...(i.kilos&&esK(p)?{kilos:i.kilos,contadas:!!i.pinas,vk:+i.vk||0}:{})}).cant+=unid(i)});return Object.values(m)};
const envTxt=()=>S.demo&&!S.db.compartida?'Guardada solo en este equipo. No le llega a otro equipo: falta iniciar sesión':'Enviada ✓ Entra al inventario cuando la propietaria la acepte';
const base=()=>({fecha:Date.now(),dia:hoy(),mes:mes(),quien:S.uid});
async function cargar(items,vence){
  const fac=await facGuardar(),KG=sum(items,i=>i.kilos||0),pv=KG&&S.lv?{prov:(S.lv.prov||'').trim(),pagoC:S.lv.pagoC||'',...(S.owner&&S.lv.flete?{flete:S.lv.flete}:{})}:{},fl=KG?(pv.flete||0)/KG:0;
  if(S.owner)for(const i of items){const p=prod(i.pid);if(vence)await S.db.doc('productos/'+i.pid).update({lotes:[...(p.lotes||[]),{cant:i.cant,vence}]});else{const antes=stock(p);await moverStock({[i.pid]:i.cant});if(i.vk)await ponCosto(p,antes,i.cant,i.kilos*i.vk+fl*i.kilos)}}
  const val=Math.round(sum(items,i=>(i.kilos||0)*(i.vk||0)));
  await S.db.collection('cargas').add({...base(),tipo:'carga',items:items.map(({pid,nombre,cant,kilos,contadas,vk})=>({pid,nombre,cant,...(kilos?{kilos,contadas,...(vk?{vk}:{})}:{})})),...(val?{valor:val}:{}),...pv,...(vence?{vence}:{}),...fac});
  await nov((S.owner?'Cargó mercancía: ':'Envió mercancía para aceptar: ')+items.map(txI).join(', ')+(pv.prov?` · comprada a ${pv.prov}, ${pv.pagoC==='debe'?'se le debe':'de contado'}`:'')+facTexto(fac),'inventario')}
async function guardarLv(b){
  if(S.lv.modo==='carga'){const KK=S.lv.items.filter(i=>esK(prod(i.pid))),K=KK.find(i=>!(i.kilos>0)||!cuentaK(i));
    if(S.lv.deriv){toast('Falta decir cuántas piñas sacaste.');hojaPrep(null,S.lv.deriv);return}
    if(S.lv.duda.length){toast(S.lv.duda[0].pina?'Falta escoger cuál piña llegó.':'Falta escoger cuál '+S.lv.duda[0].dicho+' llegó.');$('#lvDuda').scrollIntoView({behavior:'smooth',block:'center'});return}
    if(K){const x=K.kilos>0?'pinas':'kilos';toast(`${prod(K.pid).nombre}: escribe ${x==='kilos'?'cuántos kilos llegaron':'cuántas piñas son'}.`);$(`[data-lvk="${S.lv.items.indexOf(K)}"][data-c=${x}]`)?.focus();return}
    if(KK.length&&!(S.lv.prov||'').trim()){toast('Escribe a quién se le compró la piña.');$('#lvProv')?.focus();return}if(KK.length&&!S.lv.pagoC){toast('Toca si se pagó de contado o se le debe.');$('#lvProvC').scrollIntoView({behavior:'smooth',block:'center'});return}}
  const I=agrupa(S.lv.items);if(!I.length||(S.lv.modo==='carga'&&facFalta()))return;b.disabled=true;const desc=S.lv.items.filter(i=>unid(i)>0).map(textoItem).join(', ');
  try{
    if(S.lv.modo==='carga'){await cargar(I);borraCarga();cerrar();toast(S.owner?'Mercancía cargada ✓':envTxt());return}
    const c={};I.forEach(i=>c[i.pid]=-i.cant);await moverStock(c);
    const valor=Math.round(sum(I,i=>i.cant*i.costo)),sin=I.filter(i=>!i.costo).map(i=>i.nombre);
    await S.db.collection('salidas').add({...base(),quien:null,tipo:'Consumo interno',desc,valor,fuente:'Inventario',estado:'aprobada',solicita:S.uid,aprueba:S.owner?S.uid:'',soporte:'',items:I});
    await nov(`Consumo interno: ${desc} · ${$$(valor)}${sin.length?' · falta el valor de compra de: '+sin.join(', '):''}`,'consumo');
    cerrar();toast(`Consumo registrado: ${$$(valor)} ✓`)
  }catch(e){errorDb(e);b.disabled=false}}
/* ficha del producto para el vendedor: ver y cargar, nada más */
S.cargaHtml=p=>esK(p,'carga')?`<div class="card" style="display:flex;flex-direction:column;gap:10px;background:var(--bg)"><b style="font-size:16px">Esta piña se carga con kilos y unidades</b><button class="btn p w" data-act="pnEntrada" style="font-size:17px;padding:14px">Llegó piña</button></div>`:(S.fac=facNueva(),'')+`<div class="card" style="display:flex;flex-direction:column;gap:10px;background:var(--bg)"><b style="font-size:16px">¿Cuántas llegaron?</b>
  <div class="grid2"><label class="campo">${+p.paq>1?'Unidades':'Cantidad'}<input class="in" id="cgN" inputmode="numeric" placeholder="Ej. 24" style="font-size:20px;font-weight:900"></label>
  ${+p.paq>1?`<label class="campo">o paquetes de ${+p.paq}<input class="in" id="cgP" inputmode="numeric" placeholder="Ej. 2"></label>`:''}<label class="campo">Vence (si tiene fecha)<input class="in" type="date" id="cgV"></label></div>
  ${facCaja()}
  <button class="btn p w" data-act="cgUno" data-id="${esc(p.id)}">${S.owner?'Cargar al inventario':'Enviar a la propietaria'}</button>
  <div class="suave" style="font-weight:700;font-size:13px">${porEntrar(p.id)?`<b class="am">Ya hay ${nf(porEntrar(p.id))} esperando que la propietaria las acepte.</b> `:''}${S.owner?'Se suma de una vez al inventario.':'Entra al inventario cuando la propietaria lo acepte.'}</div></div>`;

/* ================= consumo interno ================= */
VISTAS.consumo=()=>{
  const L=S.salidas.filter(s=>s.tipo==='Consumo interno'&&s.estado==='aprobada').sort((a,b)=>b.fecha-a.fecha),H=L.filter(s=>s.dia===hoy()),g={};
  L.forEach(s=>(s.items||[]).forEach(i=>{const x=g[i.pid]=g[i.pid]||{n:i.nombre,c:0,v:0};x.c+=i.cant;x.v+=i.cant*(+i.costo||0)}));
  const G=Object.values(g).sort((a,b)=>b.v-a.v||b.c-a.c);
  return `<div class="titulo"><h2>Productos usados</h2></div>
  <button class="btn p w" data-act="lvAbrir" data-m="consumo" style="font-size:18px;padding:16px">${ico('mic')}Registrar lo que se gastó</button>
  <div class="suave" style="font-weight:700;font-size:13.5px;text-align:center">Bolsas, bandejas, vasos y todo lo que el negocio usa y no vende.</div>
  <div class="grid2"><div class="card kpi"><small>Consumo de hoy</small><b>${$$(sum(H,'valor'))}</b><small>${pl(H.length,'registro','registros')}</small></div><div class="card kpi"><small>Consumo del mes</small><b>${$$(sum(L,'valor'))}</b><small>a precio de compra</small></div></div>
  ${G.length?`<div class="card"><h3>En qué se ha ido este mes</h3><div class="lista">${G.map(x=>`<div class="it"><div class="tx">${esc(x.n)}<small>${pl(x.c,'unidad','unidades')}</small></div><div class="der">${x.v?$$(x.v):'<small class="am">sin valor de compra</small>'}</div></div>`).join('')}</div></div>
  <div class="card"><h3>Registros</h3><div class="lista">${L.slice(0,40).map(s=>`<div class="it"><div class="tx">${esc(s.desc)}<small>${fechaC(s.fecha)} · ${hora(s.fecha)} · ${esc(nm(s.solicita))}</small></div><div class="der">${$$(s.valor)}${S.owner?`<br><button class="btn s chico" data-act="anularSalida" data-id="${esc(s.id)}">Anular</button>`:''}</div></div>`).join('')}</div></div>`:vacio('Este mes no se ha registrado consumo interno.')}`};

/* ================= piña ================= */
const vivas=t=>S.cargas.filter(c=>c.tipo===t&&!c.anulada&&!c.espera);
/* lo aprendido: peso por piña (entradas contadas) y cajitas por piña */
/* la piña también llega dentro de una carga con más productos: se lee igual que una entrada sola */
const comoPina=c=>{const i=c.tipo==='carga'&&(c.items||[]).find(x=>x.kilos);return i?{...c,tipo:'pinaEntrada',det:c.items.filter(x=>x.kilos),junto:c.items.some(x=>!x.kilos),kilos:sum(c.items,x=>x.kilos||0),pinas:sum(c.items.filter(x=>x.kilos),'cant'),contadas:c.items.filter(x=>x.kilos).every(x=>x.contadas)}:c};
const peso=pid=>{const V=S.cargas.map(comoPina).filter(c=>c.tipo==='pinaEntrada'&&!c.anulada&&!c.espera),L=V.flatMap(c=>c.det||[{pid:S.pina?.pinaId,kilos:c.kilos,cant:c.pinas,contadas:c.contadas}]).filter(i=>i.contadas&&(!pid||i.pid===pid)).slice(0,20),p=sum(L,'cant');
  if(p)return sum(L,'kilos')/p;const t=pid&&clasePid(pid),b=+S.pina?.kgPorPina||0;return t&&b&&S.demo?b*({Primera:1.45,Segunda:1.05,Tercera:.8,People:.6}[t.n]||1):b};
const P3=()=>S.pina&&(prod(S.pina.pinaletaId)||S.prods.find(p=>p.tipo!=='insumo'&&/^pinaletas?$/.test(norm(p.nombre).trim())));
/* lo que se saca de la piña entera al pelarla: la piñaleta y la piña tajada en cajita de icopor */
const DER=()=>tams().length?[{k:'pinaletas',p:P3(),u:['piñaleta','piñaletas'],t:'Cargar piñaleta'},{k:'cajitas',p:P2(),u:['cajita','cajitas'],t:'Cargar piña en cajitas'}].filter(d=>d.p):[];
const salio=c=>[c.pinaletas?pl(c.pinaletas,'piñaleta','piñaletas'):'',c.cajitas?pl(c.cajitas,'cajita','cajitas'):''].filter(Boolean).join(' y ');
/* rendimiento: solo cuenta cuando de esas piñas salió un solo producto */
const rinde=k=>{const L=vivas('pinaPrep').filter(c=>c[k]>0&&!(c[k==='cajitas'?'pinaletas':'cajitas']>0)).slice(0,20),p=sum(L,'pinas');return p?sum(L,k)/p:0};
const botDer=()=>{const D=DER();return D.length?`<div class="grid2">${D.map(d=>`<button class="btn p" data-act="pnPrep" data-k="${d.k}" style="padding:16px 10px;font-size:16px">${d.t}</button>`).join('')}</div>`:''};
/* en Inventario: los dos botones y, para la propietaria, lo que entró hoy por piña */
/* en Ventas: la piña es un producto más, de primeras y con sus precios de 3 y de 1 */
S.venPina=()=>{const X=tams();if(!X.length)return null;const D=DER(),ll=id=>S.carrito.find(c=>c.pid===id)?.cant||0,q=p=>{const n=ll(p.id);return n?`<small class="ok">llevas ${n}</small>`:`<small>quedan ${nf(Math.max(0,stock(p)))}</small>`},b=(id,c,cl,t)=>`<button type="button" class="btn ${cl}" data-act="venPn" data-n="${esc(id)}" data-c="${c}">${t}</button>`;
  return {ids:new Set([...X.map(t=>t.pid),...D.map(d=>d.p.id)]),h:`<div class="vp ven-pn">${X.map(t=>`<div class="vp-t"><b>${esc(t.n)}${q(prod(t.pid))}</b>${b(t.pid,3,'p',`<small>3 por</small>${$$(t.v3)}`)}${t.v1?b(t.pid,1,'s',`<small>1 por</small>${$$(t.v1)}`):''}</div>`).join('')}${D.length?`<div class="grid2">${D.map(d=>b(d.p.id,1,'s vp-d',`<span>${d.k==='pinaletas'?'Piñaleta':'Piña tajada en cajita'}</span><b>${$$(d.p.precio)}</b>${q(d.p)}`)).join('')}</div>`:''}</div>`}};
S.botDer=()=>{if(!tams().length)return S.owner?'<a class="btn s w" href="#pina">Activar la piña ›</a>':'';const I=new Set([...tams().map(t=>t.pid),...DER().map(d=>d.p.id)]),h=S.owner?sum(S.ventas.filter(v=>!v.anulada&&v.dia===hoy()),v=>{const l=+v.lista||0,k=l?v.total/l:1;return sum(v.items.filter(i=>I.has(i.pid)),i=>i.precio*i.cant*k)}):0;
  return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><h3>🍍 Piña</h3><button class="btn p w" data-act="pnEntrada" style="padding:16px 10px;font-size:17px">Llegó piña entera</button>${botDer()}<a class="btn s w" href="#pina" style="justify-content:space-between"><span>${S.owner?'Precios, ganancia y movimientos':'Cuánta piña hay y movimientos'}</span><b>${S.owner?'vendido hoy '+$$(h)+' ':''}›</b></a></div>`};
const P1=()=>S.pina&&prod(S.pina.pinaId),P2=()=>S.pina&&prod(S.pina.cajitaId);
function leerPina(t){
  const T=aDigitos(t),g=re=>{const m=T.match(re);return m?+m[1]:0},N='(\\d+(?:\\.\\d+)?)';
  const r={kilos:g(new RegExp(N+' (?:kilos?|kg|kilogramos?)\\b'))||g(new RegExp(N+' arrobas?\\b'))*12.5};
  r.pinaletas=g(new RegExp(N+' (?:pinaletas?|paletas?)\\b'));
  r.cajitas=g(new RegExp(N+' (?:cajitas?|cajas?|vasos?|porciones|bandejas?|icopor(?:es)?|tajadas?)\\b'));r.salen=g(new RegExp('(?:salieron|dieron|rindieron|quedaron|salio) '+N));
  r.pinas=g(new RegExp(N+' pinas?\\b'))||g(new RegExp('(?:saque|sacamos|taje|tajamos|pele|pelamos|pique|picamos|use|usamos|gaste|gastamos|con) '+N+'(?! (?:pinaletas?|cajitas?|cajas?|vasos?|kilos?|kg))'));
  const k=T.match(new RegExp(N+' (?:pesos )?(?:el|cada|por) kilo\\b')),v=T.match(new RegExp('(?:por|en|costo|costaron|valio|valieron|total) '+N));
  const M=norm(t);if(r.kilos&&/\b(kilos?|kg) y medio\b/.test(M))r.kilos+=.5;if(r.pinas&&/\bpinas? y media\b/.test(M))r.pinas+=.5;
  if(k&&+k[1]>=100)r.valor=Math.round(+k[1]*r.kilos);else if(v&&+v[1]>=1000)r.valor=+v[1];
  return r}
const nada=()=>`<h2>Piña</h2>${S.owner?`<div class="card" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:17px">Activa la piña una sola vez</b><div style="font-weight:700;line-height:1.5">Pon a cómo vendes 3 de primera, de segunda, de tercera y people. Cada una queda con su inventario y el vendedor solo toca el botón.</div><button class="btn p w" data-act="tmAbrir">Activar la piña</button></div>`:vacio('La propietaria tiene que activar la piña y ponerle los precios.')}`;
/* lo que falta por pagarle al que vendió la piña */
const deuda=c=>c.pagoC==='debe'&&!c.anulada&&!c.espera?Math.max(0,(+c.valor||0)-(+c.abonado||0)):0;
const filaPina=c=>{const e=c.tipo==='pinaEntrada';return `<div class="it" style="flex-wrap:wrap"><div class="tx">${e?(c.det?esc(c.det.map(i=>`${nf(i.kilos)} kg ${i.nombre.replace(/^Piña /,'')} (${nf(i.cant)})`).join(' · ')):`Llegaron ${nf(c.kilos)} kilos`):`Se sacaron ${salio(c)} de ${esc((prod(c.pid)?.nombre||'piña').toLowerCase())}`}<small>${fechaC(c.fecha)} · ${hora(c.fecha)} · ${esc(nm(c.quien))}${c.anulada?` · <b class="mal">${c.devuelta?'devuelta':'anulado'}</b>`:c.espera?' · <b class="am">por aceptar</b>':''}${c.prov?' · '+esc(c.prov):''}${S.owner&&e&&c.valor?' · costó '+$$(c.valor):''}${deuda(c)||c.pagoC==='debe'&&!c.valor?' · <b class="mal">se debe</b>':''}</small></div><div class="der">${e?'+ '+pl(c.pinas,'piña','piñas')+(c.contadas?'':'<small>aproximado</small>'):'− '+pl(c.pinas,'piña','piñas')}</div>
  ${S.owner&&!c.anulada?`<div class="fila" style="width:100%;justify-content:flex-end">${c.espera?`<button class="btn p chico" data-act="rvAbrir" data-id="${esc(c.id)}">Revisar y aceptar</button>`:e&&!c.valor?`<button class="btn p chico" data-act="pnCosto" data-id="${esc(c.id)}">Poner cuánto costó</button>`:''}${c.junto?'':`<button class="btn s chico" data-act="cgAnular" data-id="${esc(c.id)}">Anular</button>`}</div>`:''}</div>`};
VISTAS.pina=()=>{
  const a=P1(),b=P2();if(!a||!tams().length)return nada();
  const L=S.cargas.map(comoPina).filter(c=>/^pina/.test(c.tipo)).slice(0,30);
  return `<div class="titulo"><h2>Piña</h2>${S.owner?'<button class="btn s chico" data-act="pnAjuste">Ajustar</button>':''}</div>
  <button class="btn p w" data-act="pnEntrada" style="padding:18px 12px;font-size:17px">Llegó piña entera</button>
  ${botDer()}${S.owner&&DER().length<2?`<button class="btn s w" data-act="pnAjuste">${DER().length?'Activar la '+(P3()?'piña en cajitas':'piñaleta'):'Activar piñaleta y cajitas'}</button>`:''}
  <div class="pn">${tams().map(t=>{const p=prod(t.pid);return `<div class="card kpi"><small>Piña ${esc(t.n.toLowerCase())}</small><b class="${stock(p)<=(+p.minimo||0)?'am':'ok'}">${nf(stock(p))}</b><small>3 por ${$$(t.v3)}</small></div>`}).join('')}${DER().map(d=>{const r=rinde(d.k);return `<div class="card kpi"><small>${d.k==='pinaletas'?'Piñaletas':'Cajitas'} listas</small><b class="${stock(d.p)<=(+d.p.minimo||0)?'am':'ok'}">${nf(stock(d.p))}</b><small>a ${$$(d.p.precio)}${r?` · salen ${nf(r)} por piña`:''}</small></div>`}).join('')}</div>
  ${S.owner?cuentaPina():''}
  <div class="card"><h3>Movimientos</h3><div class="lista">${L.map(filaPina).join('')||'<div class="vacio" style="padding:14px">Todavía no se ha registrado piña.</div>'}</div></div>`};
/* ================= vender piña: en la vía no se pesa ni se calcula =================
   El vendedor toca el tamaño y cómo le pagaron. Todas salen de las piñas enteras; la ganancia la saca la app con el costo promedio. */
const sumaTam=(pid,c)=>{const y=S.carrito.find(x=>x.pid===pid);if(y)y.cant+=c;else S.carrito.push({pid,cant:c});S.cobro.total=''};
function hojaVp(){if(!tams().length)return;
  abrir(`${cab('Vender piña')}<div class="vp">${tams().map(t=>`<div class="vp-t"><b>${esc(t.n)}<small data-vpq="${esc(t.pid)}"></small></b><button class="btn p" data-act="vpMas" data-n="${esc(t.pid)}" data-c="3"><small>3 por</small>${$$(t.v3)}</button>${t.v1?`<button class="btn s" data-act="vpMas" data-n="${esc(t.pid)}" data-c="1"><small>1 por</small>${$$(t.v1)}</button>`:''}</div>`).join('')}
    ${DER().length?`<div class="grid2">${DER().map(d=>`<button class="btn s vp-d" data-act="vpMas" data-n="${esc(d.p.id)}" data-c="1"><span>${d.k==='pinaletas'?'Piñaleta':'Piña en cajita'}</span><b>${$$(d.p.precio)}</b><small data-vpq="${esc(d.p.id)}"></small></button>`).join('')}</div>`:''}</div>
  <div id="vpC"></div>
  <div class="fila" data-nomic><button class="cuad mic" data-act="dictar" data-t="vpTxt" aria-label="Hablar">${ico('mic')}</button><input class="in" id="vpTxt" autocomplete="off" placeholder="Di: tres de primera y tres de segunda"><button class="btn s" data-act="vpVoz">Agregar</button></div>`);pintaVp()}
function pintaVp(){const b=$('#vpC');if(!b)return;const L=S.carrito.map(c=>({c,l:lin(c)})).filter(x=>x.l),T=sum(L,x=>x.l.v),F=L.filter(x=>(x.l.t||DER().some(d=>d.p===x.l.p))&&x.c.cant>stock(x.l.p));
  document.querySelectorAll('[data-vpq]').forEach(e=>{e.textContent='quedan '+nf(Math.max(0,stock(prod(e.dataset.vpq))))});
  const V=[10000,20000,50000,100000,200000].filter(x=>x>T).slice(0,3);
  b.innerHTML=!L.length?`<div class="vp-z">Toca lo que lleva el cliente</div>`:`<div class="lista">${L.map(({c,l},i)=>`<div class="it"><div class="tx">${c.cant} × ${esc(l.n)}</div><div class="der">${$$(l.v)}</div><button class="lv-x" data-act="vpMenos" data-i="${S.carrito.indexOf(c)}" aria-label="Quitar ${esc(l.n)}">${ico('x')}</button></div>`).join('')}</div>
    ${F.length?`<div class="aviso t-am" style="margin:0">En el inventario solo aparecen ${F.map(x=>nf(Math.max(0,stock(x.l.p)))+' de '+esc(x.l.n.toLowerCase())).join(' y ')}. Puedes vender; después avisa a la propietaria.</div>`:''}
    <div class="vp-s"><span>Cobrar</span><b>${$$(T)}</b></div>${V.length?`<div class="vp-v">${V.map(x=>`<span>Con ${$$(x)}<b>devuelve ${$$(x-T)}</b></span>`).join('')}</div>`:''}
    <div class="vp-g"><button class="btn p" data-act="vpCobra" data-p="Efectivo">Efectivo</button>${['Nequi','Daviplata','Bancolombia','Bold'].map(p=>`<button class="btn a" data-act="vpCobra" data-p="${p}">${p}</button>`).join('')}</div>
    <div class="grid2"><button class="btn s" data-act="vpOtros">Lleva algo más</button><button class="btn s" data-act="vpLimpia">Empezar de nuevo</button></div>`}
/* "tres grandes y tres pequeñas", "3 de 20", "una piña de ocho mil". falta: dijo piña sin decir el tamaño */
function pinaVoz(t,hoja){const X=tams();if(!X.length)return null;let T=' '+aDigitos(t).replace(/\s[,;.]\s?/g,' y ')+' ';const T0=T;if(P2())T=T.replace(/ (?:cajitas?|icopor(?:es)?|bandejas?)(?: (?:de|con))? pinas?(?: (?:picadas?|tajadas?|frias?))*(?= )| pinas? (?:(?:tajadas?|picadas?|frias?)(?: (?:y )?frias?)?|(?:en|por) (?:icopor(?:es)?|bandejas?|cajitas?))(?= )/g,' cajita de pina picada');const cambio=T!==T0;const items=[],pon=(x,n)=>{const y=items.find(i=>i.pid===x.pid);if(y)y.cant+=n;else items.push({pid:x.pid,cant:n});return ' '},mil=v=>+v<1000?+v*1000:+v;
  X.forEach(x=>{T=T.replace(new RegExp(' (?:(\\d+) (?:pinas? )?(?:de (?:las |la )?)?|pinas? (?:de )?)'+reClase(x.n)+'(?= )','g'),(_,n)=>pon(x,+n||1))});
  T=T.replace(/ (\d+) (?:pinas? )?(?:por|de|en|a) (\d+)(?: mil)?(?: pesos)?(?: de pinas?)?(?= )/g,(m,n,v)=>{const x=+n%3===0&&X.find(x=>x.v3*(+n/3)===mil(v)||x.v3===mil(v));return x?pon(x,+n):m});
  T=T.replace(/ (?:(\d+) )?pinas? (?:de|por|a) (\d+)(?: mil)?(?: pesos)?(?= )/g,(m,n,v)=>{const x=X.find(x=>x.v1===mil(v));return x?pon(x,+n||1):m});
  if(hoja)T=T.replace(/ (\d+) (?:de|por|a) (\d+)(?: mil)?(?: pesos)?(?= )/g,(m,n,v)=>{const x=X.find(x=>x.v1===mil(v));return x?pon(x,+n):m});
  let falta=false;T=T.replace(/ (?:(\d+) )?pinas?(?: enteras?)?(?= (?:y |por |en |con |$)|$)/g,(m,n,i)=>{if(/(?:de|jugo|manjar|cajitas?|naranja)$/.test(T.slice(0,i)))return m;falta=true;return ' '});
  if(!items.length&&!falta&&!cambio)return null;
  const resto=T.replace(/\b(vendame|vendeme|vendi|vende|vender|deme|dame|lleva|llevan|llevo|quiere|quieren|papi|combos?|y)\b(?= |$)/g,w=>w==='y'?'y':' ').replace(/\s+/g,' ').replace(/^( ?y )+|( y ?)+$/g,' ').trim();
  return {items,falta:falta&&!items.length||falta,resto}}
S.pinaVoz=pinaVoz;
function vpVoz(){const e=$('#vpTxt'),t=e.value.trim();if(!t){toast('Di o escribe qué lleva el cliente.');return}const r=pinaVoz(t,1)||{items:[],resto:t};let n=0;
  if(r){r.items.forEach(i=>{sumaTam(i.pid,i.cant);n++});const o=r.resto?parseSimple(r.resto):{items:[]};o.items.forEach(i=>{const y=S.carrito.find(c=>c.pid===i.id);if(y)y.cant+=i.cant;else S.carrito.push({pid:i.id,cant:i.cant});n++})}
  if(!n){toast(r&&r.falta?'¿De cuál? Toca el botón.':'No entendí. Di por ejemplo “tres de primera”, o toca el botón.');return}e.value='';pintaVp()}
/* ---- la propietaria pone las clases y los precios ---- */
let TM=[];
function hojaTam(){if(!S.owner)return;TM=tams().map(t=>({...t}));if(!TM.length)TM=['Primera','Segunda','Tercera','People'].map((n,i)=>({n,v3:'',v1:'',pid:!i&&P1()?P1().id:''}));
  abrir(`${cab('Clases y precios de la piña')}<div style="font-weight:700">Cada clase tiene su propio inventario y es un botón para el vendedor. Cambia los precios cuando llegue piña más cara o más barata.</div><div id="tmL"></div>
  <button class="btn s w" data-act="tmMas">Agregar otra clase</button><button class="btn p w" data-act="tmOk" style="font-size:17px;padding:15px">Guardar precios</button>`);pintaTm()}
const milTm=v=>{const n=num(v);return n&&n<1000?n*1000:n};
const consejo=(t,costo)=>{const p=t.pid&&prod(t.pid),c=costo??(+p?.costo||0),v=milTm(t.v3);if(!v)return '';if(!c)return '<span class="am">Falta el precio del kilo para saber si ganas.</span>';const g=v-c*3;
  return g>0?`Cada una cuesta ${$$(c)}. En las 3 <b class="ok">ganas ${$$(g)}</b> (${Math.round(g/v*100)} de cada $ 100).`:`<b class="mal">Pierdes ${$$(-g)} en las 3.</b> Cada una cuesta ${$$(c)}.`};
function pintaTm(){const b=$('#tmL');if(!b)return;b.innerHTML=TM.map((t,i)=>`<div class="tm" data-nomic><div class="fila" style="align-items:flex-end"><label class="campo" style="flex:1.3">Clase<input class="in" data-tm="${i}" data-c="n" value="${esc(t.n)}"></label><label class="campo" style="flex:1">3 por<input class="in" inputmode="numeric" data-tm="${i}" data-c="v3" value="${esc(t.v3||'')}" placeholder="20000"></label><label class="campo" style="flex:1">1 por<input class="in" inputmode="numeric" data-tm="${i}" data-c="v1" value="${esc(t.v1||'')}" placeholder="8000"></label><button class="lv-x" data-act="tmNo" data-i="${i}" aria-label="Quitar esta clase">${ico('x')}</button></div><small data-tmc="${i}">${consejo(t)}</small></div>`).join('')}
async function guardaTm(b){if(!S.owner)return;const L=TM.map(t=>({n:String(t.n||'').trim(),pid:t.pid||'',v3:milTm(t.v3),v1:milTm(t.v1)})).filter(t=>t.v3||t.v1||t.pid);
  if(!L.length||L.some(t=>!t.n||!t.v3)){toast('A cada clase ponle nombre y el precio de 3.');return}if(new Set(L.map(t=>norm(t.n))).size<L.length){toast('Hay dos clases con el mismo nombre.');return}
  b.disabled=true;try{for(const t of L){const nombre='Piña '+t.n.toLowerCase(),precio=t.v1||Math.round(t.v3/3),p=t.pid&&prod(t.pid);
      if(p){if(p.nombre!==nombre||+p.precio!==precio)await S.db.doc('productos/'+p.id).update({nombre,precio,pct:+p.costo?Math.round((precio/p.costo-1)*100):+p.pct||0})}
      else{t.pid=(await S.db.collection('productos').add({nombre,categoria:'Piña y preparados',tipo:'venta',codigo:'',costo:0,pct:0,precio,minimo:3,emp:'',empCant:1,lotes:[],creado:Date.now()})).id;const o=TM.find(x=>String(x.n).trim()===t.n);if(o)o.pid=t.pid}}
    await S.db.doc('config/pina').set({...S.pina,pinaId:L[0].pid,tam:L});await nov('Precios de la piña: '+L.map(t=>`${t.n} 3 por ${$$(t.v3)}`).join(', '),'inventario');cerrar();toast('Precios guardados ✓ Ya los ve el vendedor')}catch(e){errorDb(e);b.disabled=false}}
/* comprado, vendido y ganancia de cada clase en el mes */
let CP='h';
function cuentaPina(){const C=S.cargas.map(comoPina).filter(c=>c.det&&!c.anulada&&!c.espera&&c.mes===mes()),V=S.ventas.filter(v=>!v.anulada),prep=()=>vivas('pinaPrep').filter(c=>CP==='h'?c.dia===hoy():c.mes===mes());
  const f=(pid,L)=>{const I=L.flatMap(v=>{const l=+v.lista||0,k=l?v.total/l:1;return v.items.filter(i=>i.pid===pid).map(i=>({c:i.cant,v:i.precio*i.cant*k,k:(+i.costo||0)*i.cant}))});return {n:sum(I,'c'),v:sum(I,'v'),k:sum(I,'k'),s:I.some(i=>!i.k)}};
  const D=tams().map(t=>{const I=C.flatMap(c=>c.det.filter(i=>i.pid===t.pid));return {t,kg:sum(I,'kilos'),u:sum(I,'cant'),m:f(t.pid,V),h:f(t.pid,V.filter(v=>v.dia===hoy()))}}),E=DER().map(d=>({d,hechas:sum(prep(),c=>c[d.k]||0),m:f(d.p.id,V),h:f(d.p.id,V.filter(v=>v.dia===hoy()))})),TT=[...D,...E],g=k=>sum(TT,d=>d[k].v-d[k].k),n=k=>sum(TT,d=>d[k].n),pel=pid=>sum(prep().filter(c=>(c.pid||S.pina.pinaId)===pid),'pinas');
  const fila=(t,x,L)=>{const z=L.filter(Boolean).join(' · ');return `<div class="it"><div class="tx">${t}<small>${z[0].toUpperCase()+z.slice(1)}</small></div><div class="der">${x.n?`<b>${$$(x.v)}</b><small>${x.s?'<span class="am">falta el costo</span>':gan(x.v-x.k)}</small>`:'<small>sin ventas</small>'}</div></div>`};
  const gan=x=>`<b class="${x>=0?'ok':'mal'}">${x>=0?'Ganas':'Pierdes'} ${$$(Math.abs(x))}</b>`;
  const X=S.cargas.filter(c=>deuda(c)||c.pagoC==='debe'&&!c.valor&&!c.anulada&&!c.espera);
  return `${X.length?`<div class="card" style="border:2px solid var(--am)"><h3>Piña que se debe${sum(X,deuda)?' · '+$$(sum(X,deuda)):''}</h3><div class="lista">${X.map(c=>`<div class="it"><div class="tx">${esc(c.prov||'Sin nombre')}<small>${fechaC(c.fecha)} · ${nf(comoPina(c).kilos)} kilos${c.abonado?' · ya le diste '+$$(c.abonado):''}</small></div><div class="der">${deuda(c)?`${$$(deuda(c))}<br><button class="btn p chico" data-act="deAbrir" data-id="${esc(c.id)}">Pagar</button>`:`<button class="btn p chico" data-act="pnCosto" data-id="${esc(c.id)}">Poner precio</button>`}</div></div>`).join('')}</div></div>`:''}
    <div class="card"><div class="entre"><h3>Ventas de piña</h3><div class="chips">${[['h','Hoy'],['m','Este mes']].map(([k,t])=>`<button class="chip ${CP===k?'on':''}" data-act="ptVer" data-k="${k}">${t}</button>`).join('')}</div></div>
    <div class="lista">${D.map(d=>fila('Piña '+esc(d.t.n.toLowerCase()),d[CP],[CP==='m'&&d.kg?`compraste ${nf(d.kg)} kilos (${nf(d.u)} piñas)`:'',`vendiste ${nf(d[CP].n)}`,pel(d.t.pid)?`sacaste ${nf(pel(d.t.pid))} para tajar o piñaleta`:'',`quedan ${nf(stock(prod(d.t.pid)))}`])).join('')}${E.map(e=>fila(e.d.k==='pinaletas'?'Piñaleta':'Piña en cajitas',e[CP],[e.hechas?`sacaste ${nf(e.hechas)}`:'',`vendiste ${nf(e[CP].n)}`,`quedan ${nf(stock(e.d.p))}`])).join('')}</div>
    <div class="vp-s"><span>Entró por piña</span><b>${$$(sum(TT,d=>d[CP].v))}</b></div>
    <div style="font-weight:700;font-size:14.5px">${n(CP)?`${gan(g(CP))} ${CP==='h'?'hoy':'este mes'}. `:''}${TT.some(d=>d[CP].s)?'Falta el costo de algunas. ':''}Faltan por restar luz, empleados y arriendo.</div></div>
    <div class="card"><div class="entre"><h3>Precios por clase</h3><button class="btn s chico" data-act="tmAbrir">Cambiar precios</button></div><div class="lista">${tams().map(t=>`<div class="it"><div class="tx">${esc(t.n)}<small>${consejo(t)}</small></div><div class="der">3 por ${$$(t.v3)}${t.v1?`<small>1 por ${$$(t.v1)}</small>`:''}</div></div>`).join('')}</div></div>`}
function hojaDeuda(id){const c=S.cargas.find(x=>x.id===id);if(!S.owner||!c||!deuda(c))return;abrir(`${cab('Pagarle a '+esc(c.prov||'quien vendió la piña'))}<div style="font-weight:700">${fechaC(c.fecha)} · ${nf(comoPina(c).kilos)} kilos por ${$$(c.valor)}.${c.abonado?' Ya le diste '+$$(c.abonado)+'.':''}</div><div class="vp-s"><span>Se le debe</span><b>${$$(deuda(c))}</b></div>
  <label class="campo">¿Cuánto le pagas ahora?<input class="in" id="deV" inputmode="numeric" value="${deuda(c)}"></label><button class="btn p w" data-act="deOk" data-id="${esc(id)}" style="padding:15px">Guardar pago</button><div class="suave" style="font-weight:700;font-size:13px;text-align:center">Si la plata sale de la caja, regístrala también en Pagos y gastos.</div>`)}
async function pagaDeuda(b){const c=S.cargas.find(x=>x.id===b.dataset.id),v=num($('#deV').value);if(!S.owner||!c)return;if(!v){toast('Escribe cuánto le pagas.');return}if(v>deuda(c)){toast('Es más de lo que se debe: '+$$(deuda(c))+'.');return}b.disabled=true;
  try{const q=deuda(c)-v;await S.db.doc('cargas/'+c.id).update({abonado:(+c.abonado||0)+v,abonoT:Date.now()});await nov(`Le pagó ${$$(v)} de piña a ${c.prov||'el vendedor de la piña'}${q?'. Se le deben '+$$(q):'. Quedó al día'}`,'inventario');cerrar();toast(q?'Pago guardado ✓ Se le deben '+$$(q):'Pagada ✓ Ya no se debe')}catch(e){errorDb(e);b.disabled=false}}
/* llegó piña: la misma lista de cargar mercancía, con las clases ya abiertas */
function hojaEntrada(){hojaLista('carga');if(!S.lv.duda.some(d=>d.pina)){S.lv.duda.unshift({dicho:'piña',cant:0,kilos:0,pina:true,op:tams().map(t=>t.pid)});pintaLv()}}
/* costo nuevo mezclado con lo que ya había */
async function ponCosto(p,antes,n,total){const q=Math.max(0,antes),co=+p.costo>0?Math.round((q*p.costo+total)/(q+n)):Math.round(total/n);await S.db.doc('productos/'+p.id).update({costo:co,pct:co&&+p.precio?Math.round((p.precio/co-1)*100):+p.pct||0});return co}
let PP='';
const PG=()=>prod(PP);
let PK='';
/* k: lo que se va a cargar primero; pre: cantidades que ya se dijeron; t: frase dictada */
function hojaPrep(k,pre,t){const D=DER();if(!D.length){if(S.owner)hojaAjuste();return}PP='';
  if(!D.some(d=>d.k===k))k=(D.find(d=>pre&&pre[d.k]||t&&(d.k==='pinaletas'?/pinaleta/:/cajita|icopor|taja|taje/).test(norm(t)))||D[0]).k;PK=k;const O=[...D].sort((a,b)=>(b.k===k)-(a.k===k)),m=O[0],o=O[1];
  abrir(`${cab(m.t)}${voz('ppTxt',`Di: saqué 5 piñas de segunda y salieron 12 ${m.u[1]}`,'pnLeerP','Entender')}
  <div class="campo">¿De cuál piña sacaste?<div class="chips" id="ppK" style="flex-wrap:wrap"></div></div>
  <div class="grid2"><label class="campo">Unidades que sacaste ${m.k==='cajitas'?'para tajar':'para piñaleta'}<input class="in" id="ppP" inputmode="decimal" placeholder="Ej. 4" style="font-size:20px;font-weight:900"></label>
  <label class="campo">${m.k==='pinaletas'?'Piñaletas':'Cajitas'} que salieron<input class="in" id="ppN_${m.k}" inputmode="numeric" placeholder="Ej. 10" style="font-size:20px;font-weight:900" value="${pre&&pre[m.k]||''}"></label></div>
  ${o?`<label class="campo">De esas mismas piñas, ¿también salieron ${o.u[1]}?<input class="in" id="ppN_${o.k}" inputmode="numeric" placeholder="Si no, déjalo vacío" value="${pre&&pre[o.k]||''}"></label>`:''}
  <div id="ppInfo"></div><button class="btn p w" data-act="pnGuardarP" style="padding:15px">Guardar</button>
  <div class="suave" style="font-weight:700;font-size:13px;text-align:center">Se descuentan las piñas enteras y queda listo para vender.</div>`);pintaPP();if(t){$('#ppTxt').value=t;leerP()}}
const sacado=()=>DER().map(d=>({...d,c:Math.round(dec($('#ppN_'+d.k)?.value||''))})).filter(d=>d.c>0);
function pintaPP(){const b=$('#ppK');if(b)b.innerHTML=tams().map(t=>`<button class="chip ${t.pid===PP?'on':''}" data-act="ppClase" data-id="${esc(t.pid)}">${esc(t.n)} · hay ${nf(stock(prod(t.pid)))}</button>`).join('');infoP()}
function leerP(){const t=$('#ppTxt').value,r=leerPina(t),cl=claseDe(norm(t));if(!r.pinaletas&&!r.cajitas&&r.salen)r[PK]=r.salen;if(cl){PP=cl.pid;pintaPP()}if(!cl&&!r.pinas&&!r.cajitas&&!r.pinaletas){toast('Dime cuántas piñas sacaste y cuántas salieron.');return}
  if(r.pinas)$('#ppP').value=nf(r.pinas);['pinaletas','cajitas'].forEach(k=>{const e=$('#ppN_'+k);if(e&&r[k])e.value=nf(r[k])});infoP()}
function infoP(){const b=$('#ppInfo');if(!b)return;const n=dec($('#ppP').value),L=sacado(),g=PG(),q=g?stock(g):0,A=[],uno=L.length===1?L[0]:null,r=uno?rinde(uno.k):0;
  if(L.length&&!n)A.push(r?`<div class="aviso t-az">Para ${pl(uno.c,...uno.u)} casi siempre se gastan <b>${pl(Math.max(1,Math.round(uno.c/r)),'piña','piñas')}</b>. Lo mejor es contarlas. <button class="btn s chico" data-act="pnUsar" data-n="${Math.max(1,Math.round(uno.c/r))}" style="margin-top:6px">Usar ${Math.max(1,Math.round(uno.c/r))}</button></div>`:'<div class="aviso t-am">Cuenta cuántas piñas sacaste. La app aprende cuánto rinde cada una y después te ayuda.</div>');
  if(!g&&(n||L.length))A.push('<div class="aviso t-am">Toca arriba de cuál piña sacaste.</div>');
  if(g&&n&&L.length){A.push(`<div class="aviso t-ok">Quedan <b>${pl(Math.max(0,q-n),'piña entera','piñas enteras')}</b>, ${L.map(d=>`<b>${pl(stock(d.p)+d.c,...d.u)}</b>`).join(' y ')}.${uno?` Cada piña rindió ${nf(uno.c/n)}.`:''}</div>`);
    if(r&&(uno.c/n>r*1.6||uno.c/n<r*.6))A.push(`<div class="aviso t-am">Revisa los números: casi siempre salen ${nf(r)} por piña.</div>`)}
  if(g&&n>q)A.push(`<div class="aviso t-am">En el inventario solo aparecen ${pl(Math.max(0,q),'piña','piñas')} de esa clase. Revisa la clase, o guarda y avisa a la propietaria.</div>`);
  b.innerHTML=A.join('')}
async function guardarP(b){
  const n=dec($('#ppP').value),L=sacado(),p=PG();
  if(!p){toast('Toca de cuál piña sacaste.');return}if(!L.length){toast('Escribe cuántas salieron.');return}if(!n){toast('Escribe cuántas piñas sacaste.');$('#ppP').focus();return}
  /* el costo de las piñas peladas se reparte según lo que vale cada producto */
  b.disabled=true;const total=n*(+p.costo||0),w=d=>d.c*(+d.p.precio||1),W=sum(L,w),sale=L.map(d=>({pid:d.p.id,cant:d.c,val:Math.round(total*w(d)/W)})),antes=L.map(d=>stock(d.p)),reg={};L.forEach(d=>reg[d.k]=d.c);
  try{await moverStock({[p.id]:-n,...Object.fromEntries(sale.map(i=>[i.pid,i.cant]))});
    for(const [k,d] of L.entries())if(sale[k].val)await ponCosto(d.p,antes[k],d.c,sale[k].val);
    await S.db.collection('cargas').add({...base(),tipo:'pinaPrep',pid:p.id,pinas:n,...reg,sale});
    await nov(`Sacó ${salio(reg)} de ${pl(n,'piña','piñas')} ${p.nombre.replace(/^Piña /,'')}`,'inventario');
    const sig=S.lv&&S.lv.deriv;if(sig){delete S.lv.deriv;try{const m=JSON.parse(localStorage.getItem(K_CARGA));if(m){delete m.deriv;localStorage.setItem(K_CARGA,JSON.stringify(m))}}catch{}}
    cerrar();toast(`Listo: ${salio(reg)} para vender ✓`);if(sig&&(S.lv.items.length||S.lv.duda.length))hojaLista('carga')}catch(e){errorDb(e);b.disabled=false}}
function hojaAjuste(){
  const c=S.pina||{},V=S.prods.filter(p=>p.tipo!=='insumo'&&!clasePid(p.id)).sort((a,b)=>a.nombre.localeCompare(b.nombre)),b=P2();
  const op=(id,re,x)=>{const s=x?x.id:(V.find(p=>re.test(norm(p.nombre)))||{}).id||'';return `<select class="in" id="${id}"><option value="">Crear el producto nuevo</option>${V.map(p=>`<option value="${esc(p.id)}" ${p.id===s?'selected':''}>${esc(p.nombre)}</option>`).join('')}</select>`};
  abrir(`${cab('Piñaleta y piña en cajitas')}<div style="font-weight:700">Se sacan de la piña entera. Cuando el vendedor las carga, la app descuenta las piñas que sacó.</div>
  <label class="campo">Piñaleta${op('paT',/^pinaletas?$/,P3())}</label><label class="campo">Precio de venta de cada piñaleta<input class="in" id="paTp" inputmode="numeric" value="${esc(P3()?.precio||'')}" placeholder="Ej. 3000"></label>
  <label class="campo">Piña tajada en cajita${op('paB',/cajita.*pina|pina.*picada/,b)}</label><label class="campo">Precio de venta de cada cajita<input class="in" id="paBp" inputmode="numeric" value="${esc(b?.precio||'')}" placeholder="Ej. 3000"></label>
  <label class="campo">Más o menos, ¿cuántos kilos pesa una piña?<input class="in" id="paK" inputmode="decimal" value="${esc(c.kgPorPina?nf(c.kgPorPina):'')}" placeholder="Ej. 1,8"></label>
  <button class="btn p w" data-act="pnGuardarA">Guardar</button>`)}
async function guardarA(b){if(!S.owner)return;
  const B1=$('#paB').value,pb=num($('#paBp').value),k=dec($('#paK').value);
  const T1=$('#paT').value,pt=num($('#paTp').value);if(!pb&&!pt){toast('Pon el precio de la piñaleta o el de la cajita.');return}if(T1&&T1===B1){toast('La piñaleta y la cajita son productos distintos.');return}
  b.disabled=true;const pone=async(id,nombre,precio)=>{if(id){const p=prod(id);await S.db.doc('productos/'+id).update({precio,pct:+p.costo?Math.round((precio/p.costo-1)*100):+p.pct||0});return id}
    return (await S.db.collection('productos').add({nombre,categoria:'Piña y preparados',tipo:'venta',codigo:'',costo:0,pct:0,precio,minimo:3,emp:'',empCant:1,lotes:[],creado:Date.now()})).id};
  try{const y=pb?await pone(B1,'Cajita de piña picada',pb):S.pina?.cajitaId||'',z=pt?await pone(T1,'Piñaleta',pt):S.pina?.pinaletaId||'';await S.db.doc('config/pina').set({...(S.pina||{}),cajitaId:y,pinaletaId:z,kgPorPina:k||0});cerrar();toast('Piña lista ✓')}catch(e){errorDb(e);b.disabled=false}}

Object.assign(A,{
  lvAbrir:b=>hojaLista(b.dataset.m),lvEnviar:enviarLv,lvGuardar:guardarLv,
  lvMas:b=>{meter({pid:b.dataset.id,cant:1,paq:false});$('#lvQ').value='';pintaLv();if(sigueDer())return;pintaRes()},
  lvCant:b=>{const i=S.lv.items[+b.dataset.i];i.cant=Math.max(1,i.cant+ +b.dataset.d);pintaLv()},
  lvPaq:b=>{S.lv.items[+b.dataset.i].paq=!!b.dataset.v;pintaLv()},
  lvQuitar:b=>{S.lv.items.splice(+b.dataset.i,1);pintaLv()},
  ptVer:b=>{CP=b.dataset.k;dibujar()},vpAbrir:hojaVp,venPn:b=>{sumaTam(b.dataset.n,+b.dataset.c);dibujar()},vpVoz,vpMas:b=>{sumaTam(b.dataset.n,+b.dataset.c);pintaVp()},vpMenos:b=>{S.carrito.splice(+b.dataset.i,1);pintaVp()},
  vpLimpia:()=>{A.vaciar();pintaVp()},vpOtros:()=>{cerrar();if(S.ruta!=='vender')location.hash='vender';else dibujar()},
  vpCobra:async b=>{if(S.vpG||!S.carrito.length)return;S.vpG=1;const B=[...document.querySelectorAll('.vp-g .btn')];B.forEach(x=>x.disabled=true);
    Object.assign(S.cobro,{pago:b.dataset.p,total:'',valor:'',soporte:null});try{await A.guardarVenta({})}finally{S.vpG=0;if(S.carrito.length)B.forEach(x=>x.disabled=false);else{pintaVp();setTimeout(pintaVp,400);setTimeout(pintaVp,1800)}}},
  tmAbrir:hojaTam,tmMas:()=>{if(TM.length>=8){toast('Son muchos tamaños para tocar rápido.');return}TM.push({n:'',v3:'',v1:''});pintaTm()},tmNo:b=>{TM.splice(+b.dataset.i,1);pintaTm()},tmOk:guardaTm,
  lvNo:b=>{S.lv.duda.splice(+b.dataset.i,1);pintaLv()},lvElige:b=>eligeDuda(+b.dataset.i),
  /* tocar el nombre: pone ahí lo que se dijo, o abre el teclado para escribir */
  lvEsta:b=>{const k=+b.dataset.i,d=S.lv.duda[k],p=prod(b.dataset.id),n=esK(p)?d.kilos||d.cant:d.kilos?0:d.cant;if(n&&!d.v[p.id]){Object.keys(d.v).forEach(x=>delete d.v[x]);d.v[p.id]=nf(n);pintaDuda();ponCarga();return}document.querySelector(`[data-lvd="${k}"][data-pid="${CSS.escape(p.id)}"]`)?.focus()},
  lvAvisar:async b=>{b.disabled=true;await nov('Falta crear en el inventario: '+S.lv.faltan.join(', '),'inventario');b.textContent='Aviso enviado ✓'},
  cgUno:async b=>{const p=prod(b.dataset.id),n=num($('#cgN').value)+num($('#cgP')?.value)*(+p.paq||0);if(!(n>0)){toast('Escribe cuántas llegaron.');return}if(facFalta())return;b.disabled=true;
    try{await cargar([{pid:p.id,nombre:p.nombre,cant:n}],$('#cgV').value);cerrar();toast(S.owner?`Se cargaron ${n} ✓`:envTxt())}catch(e){errorDb(e);b.disabled=false}},
  cgAnular:async b=>{if(!S.owner)return;const c=S.cargas.find(x=>x.id===b.dataset.id);if(!c||c.anulada)return;if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Toca otra vez para anular';return}b.disabled=true;
    const m={};if(c.tipo==='carga')c.items.forEach(i=>m[i.pid]=(m[i.pid]||0)-i.cant);else if(c.tipo==='pinaEntrada')m[S.pina.pinaId]=-c.pinas;else{m[c.pid||S.pina.pinaId]=c.pinas;(c.sale||[{pid:S.pina.cajitaId,cant:c.cajitas}]).forEach(i=>m[i.pid]=-i.cant)}
    try{await S.db.doc('cargas/'+c.id).update({anulada:true,espera:false});if(c.espera){toast('Anulada: no entró nada al inventario ✓');return}
      /* el costo promedio también vuelve: se le saca lo que había puesto esta compra */
      const KG=sum(c.items||[],i=>i.kilos||0);for(const i of c.items||c.sale||[]){const p=prod(i.pid),q=p?stock(p):0,r=q-i.cant,val=i.vk?i.kilos*i.vk+(+c.flete||0)*i.kilos/KG:+i.val||0;if(p&&val&&r>0){const co=Math.round((q*p.costo-val)/r);if(co>0)await S.db.doc('productos/'+p.id).update({costo:co,pct:+p.precio?Math.round((p.precio/co-1)*100):+p.pct||0})}}
      await moverStock(m);toast('Anulado: el inventario volvió a como estaba ✓')}catch(e){errorDb(e)}},
  pnEntrada:()=>hojaEntrada(),pnPrep:b=>hojaPrep(b.dataset.k),lvDer:()=>hojaPrep(null,S.lv.deriv),lvDerNo:()=>{delete S.lv.deriv;pintaLv()},pnLeerP:leerP,ppClase:b=>{PP=b.dataset.id;pintaPP()},deAbrir:b=>hojaDeuda(b.dataset.id),deOk:pagaDeuda,
  pvPago:b=>{const x=b.dataset.p==='lv'?S.lv:RV;x.pagoC=b.dataset.k;b.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b));if(b.dataset.p==='lv')ponCarga()},pnGuardarP:guardarP,
  pnUsar:b=>{$('#ppP').value=b.dataset.n;infoP()},pnAjuste:()=>{if(S.owner)hojaAjuste()},pnGuardarA:guardarA,
/* precio del kilo puesto después de aceptar */
  pnCosto:b=>{const c=S.cargas.map(comoPina).find(x=>x.id===b.dataset.id);if(!S.owner||!c)return;const D=c.det||itemsDe(c);abrir(`${cab('¿A cómo salió el kilo?')}${c.prov?`<div style="font-weight:700">Comprada a ${esc(c.prov)}.</div>`:''}${D.map((i,k)=>`<label class="campo">${esc(i.nombre)} · ${nf(i.kilos)} kilos<input class="in" data-pck="${k}" inputmode="numeric" placeholder="Precio del kilo, ej. 2000"></label>`).join('')}<button class="btn p w" data-act="pnCostoOk" data-id="${esc(c.id)}">Guardar</button>`)},
  pnCostoOk:async b=>{if(!S.owner)return;const o=S.cargas.find(x=>x.id===b.dataset.id),c=comoPina(o),D=c.det||itemsDe(c),V=D.map((_,k)=>num(document.querySelector(`[data-pck="${k}"]`).value));if(V.some(v=>!v)){toast('Escribe el precio del kilo de cada una.');return}b.disabled=true;
    try{for(const [k,i] of D.entries()){const p=prod(i.pid);if(p)await ponCosto(p,stock(p)-i.cant,i.cant,i.kilos*V[k]+(+c.flete||0)*i.kilos/c.kilos)}
      await S.db.doc('cargas/'+c.id).update({valor:Math.round(sum(D.map((i,k)=>({v:i.kilos*V[k]})),'v')),...(o.items?{items:o.items.map(i=>{const k=D.indexOf(i);return k>=0?{...i,vk:V[k]}:i})}:{})});cerrar();toast('Precio guardado ✓')}catch(e){errorDb(e);b.disabled=false}}
});
Object.assign(S.alDictar,{vpTxt:vpVoz,lvTxt:enviarLv,ppTxt:leerP});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.tm!=null){const i=+t.dataset.tm;TM[i][t.dataset.c]=t.value;const e=document.querySelector(`[data-tmc="${i}"]`);if(e)e.innerHTML=consejo(TM[i])}else if(t.id==='lvQ')pintaRes();else if(t.dataset.lvd!=null){const d=S.lv.duda[+t.dataset.lvd];if(d){d.v[t.dataset.pid]=t.value;ponCarga();const w=t.closest('.lv-o').querySelector('.lv-w');if(w)w.innerHTML=pesoTxt(d,prod(t.dataset.pid.split('#')[0]))}}else if(t.id==='lvProv'&&S.lv){S.lv.prov=t.value;ponCarga()}else if(t.id==='rvProv'&&RV)RV.prov=t.value;else if(t.id==='lvFlete'){S.lv.flete=num(t.value);ponCarga();pintaTot()}else if(t.id==='rvFlete')RV.I.forEach((_,k)=>pintaRv(k));else if(/^pp(P|N_)/.test(t.id))infoP()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.lvk!=null){const i=S.lv.items[+t.dataset.lvk];if(i){i[t.dataset.c]=t.dataset.c==='vk'?num(t.value):dec(t.value);setTimeout(()=>{const a=document.activeElement,k=a&&a.dataset.lvk!=null?`[data-lvk="${a.dataset.lvk}"][data-c=${a.dataset.c}]`:'';pintaLv();if(k)$(k)?.focus()})}return}if(t.dataset.lv!=null){const i=S.lv.items[+t.dataset.lv];if(i){i.cant=Math.max(1,num(t.value));pintaLv()}}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey)return;const f=S.alDictar[e.target.id];if(f){e.preventDefault();f()}});
/* cargas recientes, al final del inventario: la propietaria ve quién cargó qué y puede anular */
const inv=VISTAS.inventario;
VISTAS.inventario=()=>{const L=S.cargas.filter(c=>c.tipo==='carga').slice(0,S.owner?12:5),R=S.owner?cargasRev():[];
  return (R.length?`<div class="card cp-c"><h3><span class="cp">${ico('campana')}</span>Mercancía que llegó, por aceptar</h3><div class="lista">${R.map(filaRev).join('')}</div></div>`:'')+inv()+(L.length?`<div class="card"><h3>Últimas cargas de mercancía</h3><div class="lista">${L.map(c=>`<div class="it"><div class="tx">${esc(c.items.map(txI).join(', '))}<small>${fechaC(c.fecha)} · ${hora(c.fecha)} · ${esc(nm(c.quien))}${c.anulada?' · <b class="mal">'+(c.devuelta?'devuelta':'anulada')+'</b>':c.espera?' · <b class="am">por aceptar</b>':c.revisar?c.revisada?' · <b class="ok">'+(c.items[0]&&c.items[0].habia!=null?'aceptada':'revisada')+'</b>':' · <b class="am">por revisar</b>':''}</small></div>${S.owner&&!c.anulada&&(c.revisar||c.fotos)?`<button class="btn ${c.revisada?'s':'p'} chico" data-act="rvAbrir" data-id="${esc(c.id)}">${c.revisada?'Ver':'Revisar'}</button>`:''}${S.owner&&!c.anulada?`<button class="btn s chico" data-act="cgAnular" data-id="${esc(c.id)}">Anular</button>`:''}</div>`).join('')}</div></div>`:'')};

/* ================= código de barras =================
   Tres formas de leer: cámara en vivo (en página propia), foto del código (en claude.ai, que no presta la cámara en vivo)
   y pistola lectora USB o Bluetooth, que escribe muy rápido y termina en Enter.
   Un código desconocido se enlaza una sola vez con su producto y la app lo recuerda. */
document.head.insertAdjacentHTML('beforeend',`<style>
#cod{position:fixed;inset:0;z-index:950;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}
#cod .cj{background:var(--bg);color:var(--ink);border-radius:20px;width:min(560px,100%);max-height:100%;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px}
#cod .vd{position:relative;border-radius:14px;overflow:hidden;background:#000;aspect-ratio:4/3}#cod video{width:100%;height:100%;object-fit:cover;display:block}
#cod .vd i{position:absolute;left:8%;right:8%;top:30%;height:40%;border:3px solid var(--am);border-radius:12px}
#cod .ok{font-weight:900;font-size:18px;text-align:center;min-height:27px}</style>`);
const capa=h=>{let c=$('#cod');if(!c){document.body.insertAdjacentHTML('beforeend','<div id="cod"></div>');c=$('#cod')}c.innerHTML=`<div class="cj">${h}</div>`};
let cam=null,audio=null;
function apagaCam(){if(cam){cam.fin=true;cam.s.getTracks().forEach(t=>t.stop());cam=null}}
function cierraCod(){apagaCam();const c=$('#cod');if(c)c.remove()}
function pito(){try{navigator.vibrate&&navigator.vibrate(60)}catch{}try{audio=audio||new AudioContext();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=1150;g.gain.value=.15;o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.09)}catch{}}
/* lector del navegador; si no tiene (computador con Windows), se baja uno solo cuando hace falta */
let lector=null;
function elLector(){return lector=lector||(async()=>{
  if('BarcodeDetector' in window)try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes('ean_13')){const d=new BarcodeDetector({formats:f.filter(x=>/ean|upc|code_128|code_39|itf/.test(x))});return async c=>{const r=await d.detect(c);return r[0]?r[0].rawValue:''}}}catch{}
  await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=ok;s.onerror=ko;document.head.append(s)});
  const Z=window.ZXing,H=new Map([[Z.DecodeHintType.TRY_HARDER,true],[Z.DecodeHintType.POSSIBLE_FORMATS,['EAN_13','EAN_8','UPC_A','UPC_E','CODE_128','CODE_39','ITF'].map(k=>Z.BarcodeFormat[k])]]),m=new Z.MultiFormatReader();
  return async c=>{try{return m.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))),H).getText()}catch{return ''}}})().catch(e=>{lector=null;throw e})}
function lienzo(src,w,h,tope,parte){const a=w*parte,b=h*parte,k=Math.min(1,tope/Math.max(a,b)),c=document.createElement('canvas');c.width=Math.round(a*k);c.height=Math.round(b*k);c.getContext('2d',{willReadFrequently:true}).drawImage(src,(w-a)/2,(h-b)/2,a,b,0,0,c.width,c.height);return c}
$('#scanIn').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;toast('Leyendo el código…');
  try{const l=await elLector(),b=await createImageBitmap(f);let c='';
    for(const [t,p] of [[1600,1],[1000,1],[1400,.6],[2400,1],[900,.4]]){c=await l(lienzo(b,b.width,b.height,t,p));if(c)break}
    if(c){pito();usar(c)}else toast('No se alcanzó a leer. Acércate, que las rayas salgan nítidas y sin brillo.')}
  catch{toast('No se pudo leer el código. Revisa el internet e intenta otra vez.')}});
const camLibre=()=>{try{const p=document.permissionsPolicy||document.featurePolicy;return !!(isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&(!p||p.allowsFeature('camera')))}catch{return false}};
async function escanear(para){
  S.scanFor=para;if(!camLibre()){$('#scanIn').click();return}
  capa(`<div class="entre"><h3>${para==='vender'?'Vender con código de barras':para==='lista'?'Pasa los productos uno por uno':'Escanear código'}</h3><button class="cuad" data-act="codCerrar" aria-label="Cerrar">${ico('x')}</button></div>
  <div class="vd"><video playsinline muted autoplay></video><i></i></div><div class="ok" role="status">Abriendo la cámara…</div><button class="btn p w" data-act="codCerrar" style="font-size:17px;padding:14px">Terminar</button>`);
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:960}},audio:false}),v=$('#cod video');
    if(!v){s.getTracks().forEach(t=>t.stop());return}
    const yo=cam={s,fin:false};v.srcObject=s;await v.play();const l=await elLector();di('Pon el código dentro del cuadro');let ult='',cuando=0;
    while(!yo.fin){if(v.videoWidth){const c=await l(lienzo(v,v.videoWidth,v.videoHeight,1100,.9)).catch(()=>'');
        if(c&&!yo.fin){const ya=Date.now();if(c!==ult||ya-cuando>1800){pito();const r=usar(c);if(r)di(r)}ult=c;cuando=ya}}
      await new Promise(r=>setTimeout(r,160))}}
  catch(e){apagaCam();if($('#cod'))capa(`<h3>No se pudo abrir la cámara</h3><div class="aviso t-am">${e&&e.name==='NotAllowedError'?'Está bloqueada. En Chrome toca el dibujo a la izquierda de la dirección, entra a Permisos y pon Cámara en Permitir.':'También puedes tomarle una foto al código.'}</div><button class="btn p w" data-act="codFoto">Tomar foto al código</button><button class="btn s w" data-act="codCerrar">Cerrar</button>`)}}
const di=t=>{const e=$('#cod .ok');if(e)e.textContent=t};
/* qué hacer con un código leído; devuelve el texto para la pantalla de la cámara */
function usar(c){
  c=limpiaCod(c);const t=S.scanFor;
  if(t&&!/^(vender|lista|inv)$/.test(t)){const i=document.getElementById(t);cierraCod();if(i){i.value=c;i.dispatchEvent(new Event('input',{bubbles:true}));toast('Código puesto ✓')}return}
  const p=S.prods.find(p=>tieneCod(p,c));if(!p){preguntaCod(c);return}
  return aplica(p)}
function aplica(p){const t=S.scanFor;
  if(t==='lista'){if(!S.lv||!$('#lvLista'))return;const y=S.lv.items.find(i=>i.pid===p.id);if(y)y.cant++;else S.lv.items.push({pid:p.id,cant:1,paq:false});pintaLv();const m=`✓ ${p.nombre} · van ${(y||{cant:1}).cant}`;if(!cam)toast(m);return m}
  if(t==='inv'){cierraCod();verProd(p.id);return}
  if(p.tipo==='insumo'){const m=p.nombre+' es un empaque, no se vende';toast(m);return m}
  if(S.ruta!=='vender')location.hash='vender';agregar(p.id);const m=`✓ ${p.nombre} · van ${S.carrito.find(i=>i.pid===p.id).cant}`;if(!cam)toast(m);return m}
let cdC='',cdVivo=false;
function preguntaCod(c){cdC=c;cdVivo=!!cam;apagaCam();
  capa(`<div class="entre"><h3>Código nuevo</h3><button class="cuad" data-act="codCerrar" aria-label="Cerrar">${ico('x')}</button></div>
  <div class="aviso t-az"><b>${esc(c)}</b><br>¿De qué producto es? Escógelo una sola vez y la app lo recuerda.</div>
  <div class="fila"><button class="cuad mic" data-act="dictar" data-t="cdQ" aria-label="Hablar">${ico('mic')}</button><input class="in" id="cdQ" placeholder="Di o escribe el nombre" autocomplete="off" style="flex:1"></div>
  <div id="cdL" class="lista"></div>
  ${S.owner?`<button class="btn s w" data-act="codCrear">+ Crear producto nuevo con este código</button>`:`<button class="btn s w" data-act="codAvisar">No está en la lista: avisar a la propietaria</button>`}`);pintaCd()}
function pintaCd(){const b=$('#cdL');if(!b)return;const w=norm($('#cdQ').value).split(/\s+/).filter(Boolean);
  const L=w.length?S.prods.filter(p=>(p.tipo!=='insumo'||S.scanFor!=='vender')&&w.every(x=>norm(p.nombre).includes(x.length>4?x.replace(/s$/,''):x))).sort((a,b)=>a.nombre.localeCompare(b.nombre)).slice(0,12):[];
  b.innerHTML=L.map(p=>`<div class="it"><span class="dib">${dibProd(p)}</span><div class="tx">${esc(p.nombre)}<small>quedan ${nf(stock(p))}</small></div><button class="btn p chico" data-act="codEnlazar" data-id="${esc(p.id)}">Es este</button></div>`).join('')||(w.length?'<div class="suave" style="font-weight:700">No hay productos con ese nombre.</div>':'')}
const sigueCam=()=>{if(cdVivo&&/^(vender|lista)$/.test(S.scanFor))escanear(S.scanFor);else cierraCod()};
Object.assign(A,{
  scan:b=>escanear(b.dataset.for),lvScan:()=>{hojaLista('carga');escanear('lista')},codCerrar:cierraCod,codFoto:()=>{cierraCod();$('#scanIn').click()},
  codEnlazar:async b=>{const p=prod(b.dataset.id),c=cdC;if(!p||!c)return;b.disabled=true;
    try{await S.db.doc('productos/'+p.id).update(p.codigo?{codigos:[...(p.codigos||[]),c]}:{codigo:c});if(!S.owner)await nov(`Guardó el código de barras ${c} en ${p.nombre}`,'inventario');
      const m=aplica(p);if(S.scanFor!=='inv')sigueCam();toast('Código guardado. '+(m||''))}catch(e){errorDb(e);b.disabled=false}},
  codCrear:()=>{if(!S.owner)return;const c=cdC;cierraCod();formProd(null,c)},
  codAvisar:async b=>{b.disabled=true;await nov(`Falta crear un producto con el código de barras ${cdC}`,'inventario');sigueCam();toast('Aviso enviado a la propietaria ✓')},
  codQuitar:async b=>{if(!S.owner)return;const p=prod(b.dataset.id);if(!p)return;try{await S.db.doc('productos/'+p.id).update({codigos:(p.codigos||[]).filter(x=>x!==b.dataset.c)});b.remove();toast('Código quitado ✓')}catch(e){errorDb(e)}}});
document.addEventListener('input',e=>{if(e.target.id==='cdQ')pintaCd()});
addEventListener('hashchange',()=>{if(S.scanFor!=='vender'||S.ruta!=='vender')if($('#cod')&&location.hash!=='#vender')cierraCod()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cam)cierraCod()});
/* pistola lectora: teclas a menos de 60 milésimas una de otra y Enter al final */
let pis='',pisT=0;
document.addEventListener('keydown',e=>{const ya=performance.now();
  if(e.key.length===1&&!e.ctrlKey&&!e.altKey&&!e.metaKey){pis=ya-pisT<60?pis+e.key:e.key;pisT=ya;return}
  if((e.key==='Enter'||e.key==='Tab')&&ya-pisT<120&&/^[\dA-Za-z-]{6,}$/.test(pis)&&/\d{4}/.test(pis)&&S.listo&&!document.body.classList.contains('login')){
    const c=pis,t=e.target;pis='';e.preventDefault();e.stopImmediatePropagation();
    if(t&&'value' in t&&t.value.endsWith(c)){t.value=t.value.slice(0,-c.length);t.dispatchEvent(new Event('input',{bubbles:true}))}
    const h=!$('#hoja').hidden;if($('#cod')&&!cam)return;
    if(!cam){if(h&&$('#fCod'))S.scanFor='fCod';else if(h&&$('#lvLista'))S.scanFor='lista';else if(h){toast('Cierra esta ventana y vuelve a pasar el código.');return}else S.scanFor=S.ruta==='inventario'?'inv':'vender'}
    pito();const m=usar(c);if(m&&cam)di(m);return}
  if(e.key!=='Shift')pis=''},true);

/* ================= factura de la mercancía y revisión de la propietaria =================
   El vendedor carga cantidades y toma la foto de la factura. A la propietaria le queda por revisar:
   compara la factura con lo cargado, corrige costo y precio de venta, y si falta algo se lo dice al vendedor.
   La foto va a los archivos de la app; si ese equipo no puede subirlos, queda reducida en la colección facturas. */
document.head.insertAdjacentHTML('beforeend',`<style>
.fc{border:2px dashed var(--line);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px}.fc.si{border-style:solid;border-color:var(--verde)}
.fc-f{display:flex;flex-wrap:wrap;gap:10px}.fc-f div{position:relative}.fc-f img{width:96px;height:120px;object-fit:cover;border-radius:12px;display:block;background:var(--line);cursor:zoom-in}
.fc-f .lv-x{position:absolute;top:-8px;right:-8px;min-width:34px;min-height:34px;border-radius:50%;background:var(--dark);color:#fff}
.rv-g img{width:100%;height:auto;max-height:340px;object-fit:contain}.rv-g div{flex:1 1 200px}
.rv-q{border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--card)}.rv-c{display:grid;grid-template-columns:1fr auto 1.2fr auto 1fr;align-items:end;gap:8px;text-align:center}.rv-c span,.rv-c label{display:flex;flex-direction:column;gap:4px}.rv-c small{font-weight:700;color:var(--soft)}.rv-c span b,.rv-c i{font-size:23px;font-style:normal;font-weight:900;line-height:50px}.rv-c i{color:var(--soft)}.rv-c .in{font-size:21px;font-weight:900;text-align:center;height:50px;padding:0 6px;width:100%}
.rv-p{border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:8px}</style>`);
const facNueva=()=>({fotos:[],sin:false}),K_CARGA='pm-carga'+(S.enlace&&document.title.includes('Demo')?'-demo':'');
const leeCarga=()=>{try{const m=JSON.parse(localStorage.getItem(K_CARGA));return m&&Date.now()-m.t<12*36e5&&m.u===S.uid&&(m.items.length||m.fac.fotos.length||m.deriv||(m.duda||[]).length)?{...m,duda:(m.duda||[]).map(d=>({...d,op:d.pina?opsPina().map(p=>p.id):d.op.filter(prod)})).filter(d=>d.op.length),items:m.items.filter(i=>prod(i.pid))}:null}catch{return null}};
/* la tablet puede cerrar la página mientras está abierta la cámara: la carga a medias se guarda */
function ponCarga(){if(!S.lv||S.lv.modo!=='carga'||!$('#lvLista'))return;try{localStorage.setItem(K_CARGA,JSON.stringify({t:Date.now(),u:S.uid,items:S.lv.items,faltan:S.lv.faltan,duda:S.lv.duda,deriv:S.lv.deriv,prov:S.lv.prov,pagoC:S.lv.pagoC,flete:S.lv.flete,fac:S.fac}))}catch{}}
function borraCarga(){try{localStorage.removeItem(K_CARGA)}catch{}}
const facCaja=()=>`<div id="facB">${facHtml()}</div>`;
function facHtml(){const f=S.fac,n=f.fotos.length;return `<div class="fc ${n||f.sin?'si':''}" data-nomic><b style="font-size:16px">Factura ${n?'✓':''}</b>
  ${n?`<div class="fc-f">${f.fotos.map((x,i)=>`<div><img src="${esc(x.id?'/_blob/'+x.id:x.d)}" alt="Factura, hoja ${i+1}" data-act="facVer"><button class="lv-x" data-act="facQuitar" data-i="${i}" aria-label="Quitar esta foto">${ico('x')}</button></div>`).join('')}</div>`:''}
  ${f.sin?'<div style="font-weight:700">Se le avisa a la propietaria que llegó sin factura.</div>':n<6?`<button class="btn ${n?'s':'a'} w" data-act="facTomar" style="font-size:17px;padding:14px">${ico('foto')}${n?'Agregar otra hoja':'Tomar foto a la factura'}</button>`:''}
  ${n?'':`<button class="btn s w" data-act="facSin">${f.sin?'Sí tengo la factura':'No trajeron factura'}</button>`}</div>`}
function pintaFac(){const b=$('#facB');if(b)b.innerHTML=facHtml();ponCarga()}
function facFalta(){if(S.owner||S.fac.fotos.length||S.fac.sin)return false;toast('Falta la factura: tómale la foto o toca “No trajeron factura”.');$('#facB')?.scrollIntoView({behavior:'smooth',block:'center'});return true}
const facTexto=f=>f.fotos?' · con factura':f.sinFactura?' · SIN factura':'';
async function facGuardar(){const L=[];
  for(const x of S.fac.fotos){if(x.id){L.push({id:x.id});continue}if(!x.doc){const k='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);await S.db.doc('facturas/'+k).set({d:x.d,fecha:Date.now(),quien:S.uid});x.doc=k}L.push({doc:x.doc})}
  return {...(S.owner?{}:{revisar:true,espera:true}),...(L.length?{fotos:L}:S.fac.sin?{sinFactura:true}:{})}}
async function reducir(f,lado,tope){const b=await createImageBitmap(f);let L=lado;
  for(;;){const k=Math.min(1,L/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
    if(!tope)return await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
    for(const q of [.75,.6,.45]){const d=c.toDataURL('image/jpeg',q);if(d.length<tope)return d}
    if(L<500)throw Error('foto');L=Math.round(L*.8)}}
S.facFoto=async f=>{toast('Guardando la foto…');const a=S.fac;
  try{let x=null;if(S.assets)try{x={id:(await S.assets.upload(await reducir(f,2000))).id}}catch{}
    if(!x)x={d:await reducir(f,1600,S.db&&S.db.compartida||!S.demo?230000:130000)};
    a.fotos.push(x);a.sin=false;pintaFac();toast('Factura lista ✓')}catch{toast('No se pudo leer la foto. Intenta otra vez.')}};
async function ponFotos(caja,L){caja.innerHTML=L.map((x,i)=>`<div><img alt="Factura, hoja ${i+1}" data-act="facVer"${x.id?` src="/_blob/${esc(x.id)}"`:''}></div>`).join('');const G=[...caja.querySelectorAll('img')];
  for(let i=0;i<L.length;i++)if(L[i].doc)try{const s=await S.db.doc('facturas/'+L[i].doc).get();if(s.exists&&/^data:image\/jpeg;base64,/.test(s.data().d))G[i].src=s.data().d;else G[i].alt='No se encontró la foto'}catch{G[i].alt='No se pudo abrir la foto'}}

/* ---- la propietaria revisa ---- */
const itemsDe=c=>c.tipo==='pinaEntrada'?[{pid:S.pina&&S.pina.pinaId,nombre:P1()?.nombre||'Piña',cant:c.pinas,kilos:c.kilos,contadas:c.contadas}]:c.items||[];
const resumenC=c=>c.tipo==='pinaEntrada'?`${nf(c.kilos)} kilos de piña`:itemsDe(c).map(txI).join(', ');
const corto=t=>t.length>70?t.slice(0,70).replace(/,?[^,\s]*$/,'')+'…':t;
const filaRev=c=>`<div class="it clic" data-act="rvAbrir" data-id="${esc(c.id)}"><div class="tx">${esc(resumenC(c))}<small>${esc(nm(c.quien))} · ${fechaC(c.fecha)} ${hora(c.fecha)} · ${c.fotos?'con factura':'<b class="mal">sin factura</b>'}</small></div><div class="der"><small class="am">${c.espera?'aceptar':'revisar'} →</small></div></div>`;
let RV=null;
/* Lo que carga el vendedor queda en espera (c.espera) y no toca el inventario hasta que la propietaria acepta.
   Las cargas de antes de este cambio ya estaban sumadas: esas solo se revisan. */
function hojaRev(id){const c=S.cargas.find(x=>x.id===id);if(!c||!S.owner)return;const E=!!c.espera&&!c.anulada;
  RV={c,E,prov:c.prov||'',pagoC:c.pagoC||'',I:itemsDe(c).filter(i=>prod(i.pid)).map(i=>({...i,total:c.tipo==='pinaEntrada'||!!i.kilos}))};
  const H=c.tipo==='pinaEntrada'?[{...itemsDe(c)[0],habia:c.habia}]:itemsDe(c);
  abrir(`${cab(E?'Mercancía por aceptar':'Mercancía que llegó')}
  <div style="font-weight:700">La cargó <b>${esc(nm(c.quien))}</b> · ${fechaC(c.fecha)} a las ${hora(c.fecha)}</div>
  ${c.fotos?'<div class="fc-f rv-g" id="rvF"></div><div class="suave" style="font-weight:700;font-size:13px;margin-top:-4px">Toca la factura para verla grande.</div>':`<div class="aviso t-ro"><b>Llegó sin factura.</b> Pregúntale al vendedor o al proveedor.</div>`}
  ${E?'<div class="aviso t-am" style="margin:0"><b>Todavía no está en tu inventario.</b> Compara con la factura y toca Aceptar para que entre.</div>':'<div class="aviso t-ok" style="margin:0">Esta mercancía <b>ya está en tu inventario</b>.</div>'}
  <b style="font-size:17px">1. ${E?'¿Las cantidades son las de la factura?':'Cantidades'}</b>
  ${E?RV.I.map((i,k)=>`<div class="rv-q" data-nomic><b>${esc(i.nombre)}${i.kilos?` · ${nf(i.kilos)} kilos`:''}</b>${i.kilos?`<small style="font-weight:700">${i.contadas?`Las piñas están contadas: pesan ${nf(i.kilos/i.cant)} kilos cada una.`:'Las piñas son aproximadas. Si las cuentas, corrige el número.'}</small>`:''}<div class="rv-c"><span><small>Había</small><b>${nf(stock(prod(i.pid)))}</b></span><i>+</i><label><small>Llegaron</small><input class="in" inputmode="numeric" id="rvN${k}" data-rv="${k}" value="${esc(i.cant)}" aria-label="Cuántas llegaron de ${esc(i.nombre)}"></label><i>=</i><span class="ok"><small>Quedan</small><b id="rvS${k}"></b></span></div><small id="rvD${k}" class="am" style="font-weight:800"></small></div>`).join('')
    :`<div class="lista">${H.map(i=>`<div class="it"><div class="tx">${esc(i.nombre)}<small>${i.habia!=null?`Había ${nf(i.habia)} · quedaron ${nf(i.habia+i.cant)}`:prod(i.pid)?`En bodega ahora hay ${nf(stock(prod(i.pid)))}`:''}${i.envio!=null&&i.envio!==i.cant?` · el vendedor había puesto ${nf(i.envio)}`:''}</small></div><div class="der"><b>${nf(i.cant)}</b><small>llegaron</small></div></div>`).join('')}</div>`}
  ${RV.I.some(i=>i.total)?E?`<div class="lv-c">${provHtml(RV,'rv')}<label class="campo">Flete o transporte (si pagaste)<input class="in" id="rvFlete" inputmode="numeric" placeholder="Ej. 60000" value="${c.flete||''}"></label><div id="rvTot"></div></div>`:c.prov?`<div style="font-weight:700">Comprada a <b>${esc(c.prov)}</b> · ${c.pagoC==='debe'?deuda(c)?'se le deben '+$$(deuda(c)):'se le debía':'de contado'}${c.valor?' · '+$$(c.valor):''}</div>`:'':''}
  <label class="campo">Si algo no cuadra, díselo al vendedor<textarea class="in" id="rvTxt" rows="2" placeholder="Ej. En la factura vienen 30 y cargaste 28">${esc(c.reclamo||'')}</textarea></label>
  <b style="font-size:17px">2. ¿Los precios siguen iguales?</b>
  ${RV.I.map((i,k)=>{const p=prod(i.pid),v=p.tipo!=='insumo';return `<div class="rv-p"><div class="fila"><span class="dib">${dibProd(p)}</span><b style="flex:1">${esc(p.nombre)}</b></div>
    ${i.total&&E?`<div class="grid2"><label class="campo">Kilos de la factura<input class="in" inputmode="decimal" id="rvK${k}" data-rv="${k}" value="${nf(i.kilos)}"></label><label class="campo">Precio del kilo<input class="in" inputmode="numeric" id="rvV${k}" data-rv="${k}" value="${esc(i.vk||'')}" placeholder="Ej. 2000"></label></div>`:''}
    ${!i.total&&+p.paq>1?`<label class="campo">Valor del paquete de ${+p.paq} en la factura (opcional)<input class="in" inputmode="numeric" id="rvQ${k}" data-rv="${k}" placeholder="Se divide solo"></label>`:''}
    <div class="${v&&(!i.total||clasePid(p.id))?'grid2':''}">${i.total?'':`<label class="campo">Costo de cada una<input class="in" inputmode="numeric" id="rvC${k}" data-rv="${k}" value="${esc(p.costo||'')}"></label>`}
    ${clasePid(p.id)?`<label class="campo">Vender 3 por<input class="in" inputmode="numeric" id="rvX${k}" data-rv="${k}" value="${clasePid(p.id).v3||''}"></label>`:''}${v?`<label class="campo">${clasePid(p.id)?'Vender 1 por':'Precio de venta'}<input class="in" inputmode="numeric" id="rvP${k}" data-rv="${k}" value="${esc(p.precio||'')}"></label>`:''}</div><div id="rvI${k}"></div></div>`}).join('')}
  <button class="btn p w" data-act="rvGuardar" style="font-size:17px;padding:15px"></button>
  ${E?'<button class="btn s w" data-act="rvDevolver">No aceptar y devolver al vendedor</button>':''}`);
  if(c.fotos)ponFotos($('#rvF'),c.fotos);RV.I.forEach((_,k)=>pintaRv(k))}
const cantRv=k=>{const e=$('#rvN'+k);return e?Math.max(0,Math.round(num(e.value))):RV.I[k].cant};
const kgRv=k=>dec($('#rvK'+k)?.value),vkRv=k=>num($('#rvV'+k)?.value);
/* lo que costó una clase: sus kilos por el precio, más su parte del flete */
const totRv=k=>{const g=kgRv(k),v=vkRv(k);if(!g||!v)return 0;const T=RV.I.reduce((a,i,j)=>a+(i.total?kgRv(j):0),0);return g*v+(T?num($('#rvFlete')?.value)*g/T:0)};
/* costo de cada una: la piña se compra en total y se mezcla con lo que ya había */
function costoRv(k){const i=RV.I[k],p=prod(i.pid),e=$('#rvC'+k);if(!i.total)return num(e?.value);
  if(!RV.E)return +p.costo||0;const t=totRv(k);if(!t)return +p.costo||0;const n=cantRv(k);if(!n)return +p.costo||0;const q=Math.max(0,stock(p)-(RV.E?0:n));return +p.costo>0?Math.round((q*p.costo+t)/(q+n)):Math.round(t/n)}
function cambiosRv(k){const p=prod(RV.I[k].pid),e=$('#rvP'+k),co=costoRv(k),pr=e?num(e.value):+p.precio||0,d={};if(co&&co!==+p.costo)d.costo=co;if(pr&&pr!==+p.precio)d.precio=pr;
  if((d.costo||d.precio)&&co&&pr)d.pct=Math.round((pr/co-1)*100);return d}
function pintaRv(k){const i=RV.I[k],p=prod(i.pid),b=$('#rvI'+k);if(!b)return;if(RV.E){const n=cantRv(k);$('#rvS'+k).textContent=nf(stock(p)+n);$('#rvD'+k).textContent=n!==i.cant?`El vendedor puso ${nf(i.cant)}. Entran ${nf(n)}.`:''}const co=costoRv(k),e=$('#rvP'+k),pr=e?num(e.value):0,an=+p.costo||0,pct=+p.pct||0,su=co&&pct>0?precioDe(co,pct):0,L=[];
  if(co&&an&&co!==an)L.push(`<div class="aviso ${co>an?'t-am':'t-ok'}" style="margin:0">El costo ${co>an?'<b>subió</b>':'<b>bajó</b>'}: antes ${$$(an)}, ahora ${$$(co)}.${e&&su&&su!==pr&&!i.total?` Para ganar lo mismo (${pct}%), véndelo a <b>${$$(su)}</b>. <button class="btn p chico" data-act="rvUsar" data-i="${k}" data-v="${su}" style="margin-top:6px">Poner ${$$(su)}</button>`:''}</div>`);
  const cl=clasePid(p.id);if(cl)L.push(`<div style="font-weight:800">${consejo({...cl,v3:num($('#rvX'+k)?.value)},co)}</div>`);else if(e)L.push(!co?'<div class="am" style="font-weight:800">Falta el costo para saber cuánto ganas.</div>':pr&&pr<=co?`<div class="mal" style="font-weight:900">Ojo: a ese precio no ganas nada.</div>`:pr?`<div class="ok" style="font-weight:800">Ganas ${$$(pr-co)} en cada una (${Math.round((pr/co-1)*100)}%).</div>`:'<div class="am" style="font-weight:800">Falta el precio de venta.</div>');
  b.innerHTML=L.join('');const z=$('#rvTot');if(z){const v=RV.I.reduce((a,i,j)=>a+(i.total?kgRv(j)*vkRv(j):0),0),f=num($('#rvFlete')?.value);z.innerHTML=v?`<b>La piña vale ${$$(v)}${f?', más '+$$(f)+' de flete':''}</b>`:'<span class="am" style="font-weight:800">Pon el precio del kilo abajo para saber cuánto ganas.</span>'}botonRv()}
function botonRv(){const b=$('[data-act=rvGuardar]');if(!b)return;const n=RV.I.filter((_,k)=>{const d=cambiosRv(k);return d.costo||d.precio}).length,t=($('#rvTxt').value||'').trim();
  if(RV.E){const u=RV.I.reduce((a,_,k)=>a+cantRv(k),0);b.disabled=!u;b.textContent=u?`Aceptar · entran ${pl(u,'unidad','unidades')}${n?' y se actualizan costos y precios':''}`:'Escribe cuántas llegaron';return}
  b.textContent=(n?`Guardar ${n===1?'el cambio de 1 producto':'los cambios de '+n+' productos'}`:'Los precios siguen iguales')+(t?' y avisar al vendedor':n?'':' · Revisada ✓')}
async function guardarRv(b){if(!S.owner||!RV)return;if(RV.E&&RV.I.some(i=>i.total)&&!RV.pagoC){toast('Toca si la piña se pagó de contado o se le debe.');$('#rvProv')?.scrollIntoView({behavior:'smooth',block:'center'});return}const {c,I,E}=RV,t=$('#rvTxt').value.trim(),C=[],pina=c.tipo==='pinaEntrada';b.disabled=true;
  try{const D=I.map((i,k)=>({i,n:cantRv(k),d:cambiosRv(k),p:prod(i.pid)})),hayK=E&&I.some(i=>i.total),tot=hayK?Math.round(I.reduce((a,i,k)=>a+(i.total?kgRv(k)*vkRv(k):0),0)):0,flR=hayK?num($('#rvFlete')?.value):0;
    const KV=I.map((i,k)=>({kg:kgRv(k),vk:vkRv(k)})),TX=tams().map(t=>{const k=I.findIndex(i=>i.pid===t.pid),n=k>=0?num($('#rvX'+k)?.value):0,p1=k>=0?num($('#rvP'+k)?.value):0;return {...t,v3:n||t.v3,v1:t.v1?p1||t.v1:0}}),cambioX=TX.some((t,i)=>t.v3!==tams()[i].v3);let act={};
    if(E){const H=await sumarCarga(c.id,D.map(x=>({pid:x.i.pid,cant:x.n,vence:c.vence,cambios:x.d})));
      if(!H){cerrar();toast('Esta carga ya se había aceptado o devuelto.');return}
      const F=D.filter(x=>x.n>0);act={espera:false,...(pina?{pinas:D[0].n,habia:H[I[0].pid]??0,...(D[0].n!==c.pinas?{envio:c.pinas,contadas:true}:{})}:{items:D.map((x,j)=>({pid:x.i.pid,nombre:x.i.nombre,cant:x.n,habia:H[x.i.pid]??0,...(x.i.kilos?{kilos:KV[j].kg||x.i.kilos,contadas:x.i.contadas||x.n!==x.i.cant,...(KV[j].vk?{vk:KV[j].vk}:{})}:{}),...(x.n!==x.i.cant?{envio:x.i.cant}:{})}))})};
      C.push('Aceptó la mercancía: '+F.map(x=>`${nf(x.n)} ${x.i.nombre} (había ${nf(H[x.i.pid]??0)}, quedan ${nf((H[x.i.pid]??0)+x.n)})`).join(', '))}
    else for(const x of D)if(x.d.costo||x.d.precio)await S.db.doc('productos/'+x.p.id).update(x.d);
    if(cambioX)await S.db.doc('config/pina').set({...S.pina,tam:TX});
    const N=D.filter(x=>x.d.precio).map(x=>`${x.p.nombre} ahora se vende a ${$$(x.d.precio)}`);if(N.length)C.push('Precios nuevos: '+N.join(', '));if(t)C.push('Sobre la mercancía que llegó: '+t);
    await S.db.doc('cargas/'+c.id).update({revisar:true,revisada:Date.now(),revisa:S.uid,...act,...(tot?{valor:tot}:{}),...(hayK?{prov:(RV.prov||'').trim(),pagoC:RV.pagoC||'',flete:flR}:{}),...(t!==(c.reclamo||'')?{reclamo:t,reclamoVisto:false}:{})});
    if(C.length)await nov(C.join(' · '),'inventario');
    cerrar();toast((E?'Aceptada: ya está en el inventario ✓':t?'Guardado ✓':'Mercancía revisada ✓')+(t?' Le avisé al vendedor':''))}catch(e){errorDb(e);b.disabled=false}}
/* no acepta: no entra nada y el vendedor recibe el motivo */
async function devolverRv(b){if(!S.owner||!RV||!RV.E)return;const {c}=RV,t=$('#rvTxt').value.trim();
  if(!t){toast('Escribe o di arriba qué está mal, para que el vendedor lo corrija.');const e=$('#rvTxt');e.scrollIntoView({block:'center'});e.focus();return}
  if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Toca otra vez para devolverla';return}b.disabled=true;
  try{const x=await S.db.doc('cargas/'+c.id).get();if(!x.exists||!x.data().espera||x.data().anulada){cerrar();toast('Esta carga ya se había aceptado o devuelto.');return}
    await S.db.doc('cargas/'+c.id).update({espera:false,anulada:true,devuelta:true,revisada:Date.now(),revisa:S.uid,reclamo:t,reclamoVisto:false});
    await nov(`No aceptó la mercancía (${resumenC(c)}): ${t}`,'inventario');cerrar();toast('Devuelta ✓ Le avisé al vendedor')}catch(e){errorDb(e);b.disabled=false}}
const porEntrar=pid=>S.cargas.filter(c=>c.espera&&!c.anulada).reduce((a,c)=>a+itemsDe(c).filter(i=>i.pid===pid).reduce((x,i)=>x+i.cant,0),0);
const reclamos=()=>S.cargas.filter(c=>c.reclamo&&!c.reclamoVisto&&(!c.anulada||c.devuelta)&&c.quien===S.uid);
const inicio=VISTAS.inicio,aprob=VISTAS.aprobaciones;
VISTAS.inicio=function(){const h=inicio.apply(this,arguments),R=S.owner?cargasRev():[],Q=S.owner?[]:reclamos();
  const a=R.length?`<button class="cp-a" data-act="cpVer"><span class="cp">${ico('campana')}</span><span style="flex:1"><b>${R.length>1?`${R.length} cargas de mercancía por aceptar`:'Llegó mercancía por aceptar'}</b><small>${R.length>1?'Toca para revisarlas una por una.':esc(nm(R[0].quien))+' cargó '+esc(corto(resumenC(R[0])))+'. Entra al inventario cuando la aceptes.'}</small></span><b>Revisar ›</b></button>`
    :Q.map(c=>`<div class="aviso t-am"><b>${c.devuelta?'La propietaria no aceptó la mercancía':'La propietaria revisó la mercancía y dice:'}</b>${c.devuelta?`<div style="font-weight:700">${esc(corto(resumenC(c)))}. No entró al inventario.</div>`:''}<div style="font-size:17px;margin:6px 0">“${esc(c.reclamo)}”</div><div class="fila" style="flex-wrap:wrap"><button class="btn p chico" data-act="lvAbrir" data-m="carga">${c.devuelta?'Cargarla otra vez':'Cargar lo que falta'}</button><button class="btn s chico" data-act="rvVisto" data-id="${esc(c.id)}">Entendido</button></div></div>`).join('');
  const z=(S.owner?avisoPagos():esperaV())+a;return z?h.replace('<nav',()=>`<div class="av-p">${z}</div><nav`):h};
VISTAS.aprobaciones=function(){const h0=aprob.apply(this,arguments),R=cargasRev(),P=S.owner?pagosPend():[],h=P.length?h0.replace('</h2>',()=>`</h2><div class="card"><h3>Pagos por confirmar</h3>${P.map(filaPago).join('')}</div>`):h0;return S.owner&&R.length?h.replace('</h2>',()=>`</h2><div class="card"><h3>Mercancía que llegó</h3><div class="lista">${R.map(filaRev).join('')}</div></div>`):h};
/* ---- campanita: titila mientras haya mercancía sin revisar, en todas las pantallas de la propietaria ---- */
document.head.insertAdjacentHTML('beforeend',`<style>
@keyframes cpTimbre{0%,60%,100%{transform:rotate(0)}10%,30%,50%{transform:rotate(16deg)}20%,40%{transform:rotate(-16deg)}}
@keyframes cpLuz{50%{opacity:.35}}
.cp{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:var(--ro);color:#fff;flex:none;animation:cpLuz 1.2s ease-in-out infinite}.cp .ic{width:25px;height:25px;color:#fff;transform-origin:50% 10%;animation:cpTimbre 1.2s infinite}
@media(prefers-reduced-motion:reduce){.cp .ic{animation:none}}
.cp-a{display:flex;align-items:center;gap:14px;width:100%;border:2px solid var(--ro);border-radius:18px;background:var(--card);color:var(--ink);padding:14px;font:inherit;font-size:17px;text-align:left;cursor:pointer}.cp-a small{display:block;font-size:14px;font-weight:700;color:var(--soft);line-height:1.35;margin-top:2px}.cp-a>b{color:var(--ro);white-space:nowrap}
.cp-c{border:2px solid var(--ro)}.cp-c h3{display:flex;align-items:center;gap:10px}
#btnCamp{position:relative;border:0;background:none;padding:0;width:44px;height:44px;flex:none;cursor:pointer}#btnCamp .cp{border:2px solid #fff}#btnCamp i{position:absolute;top:-5px;right:-5px;min-width:21px;line-height:21px;border-radius:11px;background:#fff;color:var(--ro);font-style:normal;font-weight:900;font-size:13px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.35)}
.cp-n{position:absolute;top:1px;right:calc(50% - 30px);width:24px;height:24px}.cp-n .ic{width:15px!important;height:15px!important}aside .cp-n{position:static;margin-left:auto}nav.abajo a,aside a{position:relative}
@media(max-width:559px){header:has(#btnCamp){flex-wrap:wrap;row-gap:8px}header:has(#btnCamp) .marca{flex:1 0 calc(100% - 64px);white-space:nowrap}}
@media(min-width:560px) and (max-width:959px){header:has(#btnCamp){flex-wrap:nowrap}header:has(#btnCamp) .rol{display:none}}</style>`);
S.campana=()=>{const k=S.owner?cargasRev().length:0,n=S.owner?k+pagosPend().length:0;let b=$('#btnCamp');
  if(!n){if(b)b.remove()}else{if(!b){$('header .marca').insertAdjacentHTML('afterend',`<button id="btnCamp" type="button" data-act="cpVer"><span class="cp">${ico('campana')}</span><i></i></button>`);b=$('#btnCamp')}
    b.querySelector('i').textContent=n;b.setAttribute('aria-label',`${n} por revisar: pagos y mercancía`)}
  avisos();if(k)document.querySelectorAll('#abajo a[href="#inventario"],#lado a[href="#inventario"]').forEach(a=>a.insertAdjacentHTML('beforeend',`<span class="cp cp-n" role="img" aria-label="Mercancía por revisar">${ico('campana')}</span>`))};
Object.assign(A,{
  cpVer:()=>{const R=cargasRev();if(R.length===1&&!pagosPend().length)hojaRev(R[0].id);else hojaAvisos()},
  facTomar:()=>{S.fotoFor='factura';$('#fotoIn').click()},facSin:()=>{S.fac.sin=!S.fac.sin;pintaFac()},facQuitar:b=>{S.fac.fotos.splice(+b.dataset.i,1);pintaFac()},
  facVer:b=>{if(!b.src)return;capa(`<div class="entre"><h3>Factura</h3><button class="cuad" data-act="codCerrar" aria-label="Cerrar">${ico('x')}</button></div><div style="overflow:auto;max-height:72vh;border-radius:12px"><img alt="Factura" data-act="facZoom" style="width:100%;display:block;cursor:zoom-in"></div><div class="suave" style="font-weight:700;text-align:center">Toca la foto para acercarla.</div>`);$('#cod .cj').style.width='min(900px,100%)';$('#cod img').src=b.src},
  facZoom:b=>{b.style.width=b.style.width==='100%'?'220%':'100%'},
  lvNueva:()=>{borraCarga();hojaLista('carga')},rvAbrir:b=>hojaRev(b.dataset.id),rvGuardar:guardarRv,rvDevolver:devolverRv,
  rvUsar:b=>{const k=b.dataset.i;$('#rvP'+k).value=b.dataset.v;pintaRv(+k)},
  rvVisto:async b=>{b.disabled=true;try{await S.db.doc('cargas/'+b.dataset.id).update({reclamoVisto:true})}catch(e){errorDb(e);b.disabled=false}}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.rv!=null&&RV){const k=+t.dataset.rv;if(t.id==='rvQ'+k){const p=prod(RV.I[k].pid),v=num(t.value);if(v)$('#rvC'+k).value=Math.round(v/p.paq)}pintaRv(k)}else if(t.id==='rvTxt')botonRv()});

/* ================= pagos por confirmar =================
   El vendedor registra una venta, servicio o abono que no es en efectivo; a la propietaria le suena la alerta,
   mira su cuenta y responde; la respuesta le llega al vendedor al instante. */
document.head.insertAdjacentHTML('beforeend',`<style>
.av-p{display:flex;flex-direction:column;gap:10px}
.pg{border-top:1px solid var(--line);padding:14px 0;display:flex;flex-direction:column;gap:10px}.pg:first-of-type{border-top:0}.pg-m{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:22px;font-weight:900}.pg-m span{font-size:16px}
.pg small{font-weight:700;color:var(--soft);font-size:14px;line-height:1.4}.pg img{width:84px;height:104px;object-fit:cover;border-radius:12px;cursor:zoom-in}
#avV{position:fixed;left:50%;transform:translateX(-50%);top:calc(74px + env(safe-area-inset-top));z-index:940;width:min(560px,calc(100vw - 24px));display:flex;flex-direction:column;gap:10px}
#avV>div{display:flex;align-items:center;gap:14px;border-radius:18px;padding:14px 16px;color:#fff;background:var(--verdeO);font-weight:800;font-size:18px;line-height:1.3;box-shadow:0 10px 30px rgba(0,0,0,.35)}#avV>div.no{background:var(--ro)}#avV small{display:block;font-size:14px;font-weight:700;opacity:.95;margin-top:2px}
#avV button{border:0;border-radius:12px;background:#fff;color:#1F2A24;font:inherit;font-size:16px;font-weight:900;min-height:48px;padding:0 16px;flex:none;cursor:pointer}
body.login #avV,body.login #btnCamp{display:none}
.hi-d{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.hi-d input{width:auto}.hi-i{width:40px;height:40px;border-radius:12px;background:var(--veS);color:var(--verdeO);display:flex;align-items:center;justify-content:center;flex:none}.hi-i .ic{width:22px;height:22px}</style>`);
const valP=x=>x.col==='ventas'?+x.valorTransf||+x.total||0:x.col==='servicios'?valServ(x):+x.valor||0;
const queP=x=>x.col==='ventas'?'Venta: '+x.items.map(i=>i.cant+' '+i.nombre).join(', '):x.col==='servicios'?'Servicio: '+x.tipo:'Abono de '+((cli(x.cliente)||{}).nombre||'un cliente');
const medio=x=>x.pago==='Otro'?'otro medio':x.pago;
S.estPago=x=>x.conf==='si'?' · <b class="ok">pago confirmado ✓</b>':x.conf==='no'?' · <b class="mal">el pago no ha llegado</b>':x.porConf?' · <b class="am">pago por confirmar</b>':'';
let armado='';
const filaPago=x=>{const k=x.col+'/'+x.id;return `<div class="pg"><div class="pg-m"><b>${$$(valP(x))}</b><span>${esc(x.pago==='Otro'?'Otro medio':x.pago)}</span></div><small>${esc(corto(queP(x)))}<br>${esc(nm(x.vendedor))} · ${fechaC(x.fecha)} ${hora(x.fecha)}</small>
  ${x.soporte?`<img src="/_blob/${esc(x.soporte)}" alt="Comprobante" data-act="facVer">`:''}
  <div class="grid2"><button class="btn p" data-act="pgSi" data-k="${esc(k)}" style="min-height:52px">${x.conf==='no'?'Ya llegó':'Sí llegó'}</button>${x.conf==='no'?'':`<button class="btn s" data-act="pgNo" data-k="${esc(k)}" style="min-height:52px">${armado===k?'Toca otra vez':'No ha llegado'}</button>`}</div></div>`};
function pintaAvisos(){const b=$('#avHoja');if(!b)return;const T=juntaP(S.pc),P=T.filter(x=>!x.conf),N=T.filter(x=>x.conf==='no'),R=cargasRev();
  b.innerHTML=(P.length?`<div class="card"><h3>Pagos: mira tu cuenta y confirma</h3>${P.map(filaPago).join('')}</div>`:'')+(R.length?`<div class="card"><h3>Mercancía por aceptar</h3><div class="lista">${R.map(filaRev).join('')}</div></div>`:'')
    +(N.length?`<div class="card"><h3>Dijiste que no habían llegado</h3><div class="suave" style="font-weight:700">Siguen anotados. Si ya llegaron, confírmalos.</div>${N.map(filaPago).join('')}</div>`:'')||'<div class="aviso t-ok" style="font-size:17px"><b>Todo está al día ✓</b><br>No hay pagos ni mercancía por revisar.</div>'}
function hojaAvisos(){if(!S.owner)return;armado='';abrir(`${cab('Por revisar')}<div id="avHoja" class="av-p"></div>`);pintaAvisos()}
const avisoPagos=()=>{const P=pagosPend();return P.length?`<button class="cp-a" data-act="avAbrir"><span class="cp">${ico('campana')}</span><span style="flex:1"><b>${P.length>1?`Entraron ${P.length} pagos por confirmar`:`Entró un pago de ${$$(valP(P[0]))}`}</b><small>${P.length>1?'Suman '+$$(P.reduce((a,x)=>a+valP(x),0))+'. Mira tu cuenta y confirma.':'Por '+esc(medio(P[0]))+' · '+esc(corto(queP(P[0])))+'. Mira tu cuenta y confirma.'}</small></span><b>Confirmar ›</b></button>`:''};
async function confirma(b,si){if(!S.owner)return;const k=b.dataset.k,x=juntaP(S.pc).find(x=>x.col+'/'+x.id===k);if(!x)return;
  if(!si&&armado!==k){armado=k;b.textContent='Toca otra vez';return}armado='';b.disabled=true;
  try{const r=S.db.doc(k),d=await r.get();if(!d.exists||!d.data().porConf){toast('Ese pago ya estaba confirmado.');return}
    await r.update({conf:si?'si':'no',porConf:!si,confT:Date.now(),confPor:S.uid,pagoAviso:true});
    toast(si?'Confirmado ✓ Le avisé al vendedor':'Le avisé al vendedor que no ha llegado');pintaAvisos();
    nov(`${si?'Confirmó':'No ha llegado'} el pago de ${$$(valP(x))} por ${medio(x)} · ${queP(x)}`,'pago')}catch(e){errorDb(e);b.disabled=false}}
/* ---- el vendedor ---- */
const respV=()=>S.owner?[]:juntaP(S.pa).filter(x=>x.vendedor===S.uid&&x.conf);
const esperaV=()=>{const L=juntaP(S.pc).filter(x=>x.vendedor===S.uid);if(!L.length)return '';const E=L.filter(x=>!x.conf),N=L.filter(x=>x.conf==='no'),f=x=>`<div>${$$(valP(x))} por ${esc(medio(x))} · ${hora(x.fecha)}</div>`;
  return (E.length?`<div class="aviso t-az" style="margin:0"><b>Esperando que la propietaria confirme:</b>${E.slice(0,4).map(f).join('')}${E.length>4?`<div>y ${E.length-4} más</div>`:''}</div>`:'')+(N.length?`<div class="aviso t-ro" style="margin:0"><b>Pagos que no han llegado:</b>${N.slice(0,4).map(f).join('')}</div>`:'')};
const venderV=VISTAS.vender;VISTAS.vender=function(){const h=venderV.apply(this,arguments);return S.owner?h:h+`<div class="av-p">${esperaV()}</div>`};
function pintaRespV(){const L=respV();let b=$('#avV');if(!L.length){if(b)b.remove();return}
  if(!b){document.body.insertAdjacentHTML('beforeend','<div id="avV" role="status"></div>');b=$('#avV')}
  b.innerHTML=L.slice(0,3).map(x=>{const si=x.conf==='si';return `<div class="${si?'':'no'}"><span style="flex:1">${si?'Pago confirmado ✓':'El pago no ha llegado'}<br>${$$(valP(x))} por ${esc(medio(x))}<small>${esc(corto(queP(x)))} · ${hora(x.fecha)}</small></span><button type="button" data-act="pgVisto" data-k="${esc(x.col+'/'+x.id)}">Entendido</button></div>`}).join('')}
/* ---- sonido: el navegador solo deja sonar después del primer toque; si llega antes, suena con ese toque ---- */
let ac=null,debe=0;
S.sonar=(t='alerta')=>{try{navigator.vibrate&&navigator.vibrate([180,90,180])}catch{}
  if(!ac||ac.state!=='running'){debe=t;if(ac)ac.resume().catch(()=>{});return}debe=0;
  const N={alerta:[[988,0],[1319,.16],[988,.5],[1319,.66],[988,1],[1319,1.16]],si:[[784,0],[988,.13],[1319,.26]],no:[[440,0],[330,.25]]}[t];
  for(const [f,d] of N){const o=ac.createOscillator(),g=ac.createGain(),i=ac.currentTime+d;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,i);g.gain.exponentialRampToValueAtTime(.5,i+.02);g.gain.exponentialRampToValueAtTime(.0001,i+.3);o.connect(g).connect(ac.destination);o.start(i);o.stop(i+.32)}};
document.addEventListener('pointerdown',()=>{try{ac=ac||new AudioContext();if(ac.state!=='running')ac.resume().then(()=>{if(debe)S.sonar(debe)}).catch(()=>{});else if(debe)S.sonar(debe)}catch{}},true);
/* ---- qué es nuevo desde la última vez que se dibujó ---- */
let quienA='',vistosA=new Set(),desde=0,sono=0;
function avisos(){const q=S.owner+'|'+S.uid;if(q!==quienA){quienA=q;vistosA=new Set();desde=Date.now();sono=0}
  pintaAvisos();pintaRespV();
  const L=S.owner?[...pagosPend().map(x=>({k:x.id,t:'alerta',m:`Entró un pago de ${$$(valP(x))} por ${medio(x)}: confírmalo`,h:`Entró un pago de ${valP(x)} pesos por ${medio(x)}. Mira tu cuenta y confirma.`})),
      ...cargasRev().map(c=>({k:c.id,t:'alerta',m:'Llegó mercancía: revísala y acéptala',h:`${nm(c.quien)} cargó mercancía. Revísala con la factura y acéptala.`}))]
    :[...respV().map(x=>({k:x.id+x.conf,t:x.conf,m:'',h:x.conf==='si'?`Pago confirmado. Llegaron ${valP(x)} pesos por ${medio(x)}.`:`Ojo: no ha llegado el pago de ${valP(x)} pesos por ${medio(x)}.`})),
      ...reclamos().map(c=>({k:c.id+'r',t:'no',m:'La propietaria te escribió sobre la mercancía',h:'La propietaria te escribió sobre la mercancía. Míralo en el inicio.'}))];
  const N=L.filter(x=>!vistosA.has(x.k));N.forEach(x=>vistosA.add(x.k));if(!N.length)return;
  if(Date.now()-desde<4000){if(!sono){sono=1;S.sonar(N[0].t)}return}
  S.sonar(N[0].t);if(N[0].m)toast(N[0].m);if(!S.vz)setTimeout(()=>{if(!S.vz)saludaVoz(N[0].h)},N[0].t==='alerta'?1600:700)}

/* ================= historial del día =================
   Todo lo que se movió en un día, para buscar. El vendedor no ve nómina, arriendos, corresponsal ni gastos que no salieron de su caja. */
SECC.unshift([/historial|movimientos|ventas del dia/,'historial']);
const diaDe=ms=>{const x=new Date(ms),z=n=>String(n).padStart(2,'0');return `${x.getFullYear()}-${z(x.getMonth()+1)}-${z(x.getDate())}`};
const TH=[['','Todo'],['v','Ventas'],['s','Servicios'],['f','Por cobrar'],['g','Gastos y costos'],['m','Mercancía'],['o','Caja y otros']];
S.hisQ='';S.hisF='';S.hisD='';S.hisX=null;
function movs(d){const X=S.hisX&&S.hisX.d===d?S.hisX:null,de=x=>(x.dia||diaDe(x.fecha))===d,M=[],mas=(k,ic,x,t,s,v,g,o={})=>M.push({q:S.nombres[x.vendedor||x.quien||x.solicita]||'',k,ic,f:x.fecha,t,s,v,g,id:x.id,...o});
  (X?X.ventas:S.ventas).filter(x=>de(x)&&!x.anulada).forEach(x=>mas('v','vender',x,x.items.map(i=>i.cant+' '+i.nombre).join(', '),esc(nm(x.vendedor))+' · '+esc(x.pago==='Fiado'?'Fiado a '+((cli(x.cliente)||{}).nombre||'un cliente'):x.pago)+S.estPago(x),+x.total,x.pago==='Fiado'?'':'+',{a:'hiVenta'}));
  (X?X.servicios:S.servs).filter(x=>de(x)&&!x.anulada).forEach(x=>mas('s','servicios',x,(x.cant>1?x.cant+' ':'')+x.tipo,esc(nm(x.vendedor))+' · '+esc(x.pago||'')+(x.nota?' · '+esc(x.nota):'')+S.estPago(x),valServ(x),'+'));
  S.fiados.filter(x=>de(x)&&!x.venta).forEach(x=>{const c=(cli(x.cliente)||{}).nombre||'un cliente',ab=x.tipo==='abono';mas('f','fiados',x,(ab?'Abono de ':'Fiado a ')+c,esc(nm(x.vendedor))+(ab?' · '+esc(x.pago):'')+(x.desc?' · '+esc(x.desc):'')+S.estPago(x),+x.valor,ab?'+':'')});
  (X?X.salidas:S.salidas).filter(x=>de(x)&&x.estado!=='rechazada'&&(S.owner||x.solicita===S.uid||['Efectivo de la caja','Inventario'].includes(x.fuente))).forEach(x=>{const inv=x.fuente==='Inventario';mas('g',x.tipo==='Consumo interno'?'consumo':'gastos',x,x.tipo+(x.proveedor||x.servicio?' · '+(x.proveedor||x.servicio):''),esc(x.desc||'')+' · '+esc(nm(x.solicita))+' · '+(inv?'sale del inventario':esc(x.fuente||''))+(x.estado==='pendiente'?' · <b class="am">por aprobar</b>':''),+x.valor,inv?'':'−')});
  S.cargas.filter(de).forEach(x=>x.tipo==='pinaPrep'?mas('m','pina',x,`Sacó ${salio(x)} de ${pl(x.pinas,'piña','piñas')}${clasePid(x.pid)?' de '+esc(clasePid(x.pid).n.toLowerCase()):''}`,esc(nm(x.quien))+(x.anulada?' · <b class="mal">anulado</b>':'')):mas('m','inventario',x,'Llegó: '+resumenC(x),esc(nm(x.quien))+' · '+(x.anulada?`<b class="mal">${x.devuelta?'devuelta':'anulada'}</b>`:x.espera?'<b class="am">por aceptar</b>':'<b class="ok">en el inventario</b>'),null,'',S.owner&&!x.anulada?{a:'rvAbrir'}:{}));
  S.novs.filter(x=>x.tipo==='ajuste'&&de(x)).forEach(x=>mas('m','inventario',x,x.texto,esc(nm(x.autor))));
  const c=X?X.caja:d===hoy()?S.caja:null;if(c){if(c.abreEn)mas('o','caja',{fecha:c.abreEn},'Abrió la caja',esc(nm(c.abre))+' · base de la mañana',+c.base,'');if(c.cierraEn)mas('o','caja',{fecha:c.cierraEn},'Cerró la caja',esc(nm(c.cierra))+' · efectivo contado',+c.contado,'')}
  if(S.owner){S.nomina.filter(x=>de(x)&&x.estado!=='rechazada').forEach(x=>mas('o','empleados',x,(x.tipo==='pago'?'Pago de sueldo':'Anticipo')+' · '+((S.empleados.find(e=>e.id===x.empleado)||{}).nombre||''),esc(x.fuente||''),+x.valor,'−'));
    S.ingresos.filter(de).forEach(x=>mas('o','ingresos',x,'Ingreso'+(x.desc||x.nota?': '+(x.desc||x.nota):' de arriendo o vehículo'),esc(x.pago||''),+x.valor,'+'));
    S.corrMov.filter(de).forEach(x=>mas('o','corresponsal',x,'Corresponsal: '+({deposito:'depósito',prestamo:'préstamo a la tienda',mePago:'me pagaron',lePague:'les pagué',inicial:'saldo inicial'}[x.tipo]||x.tipo),esc(x.nota||''),+x.valor,''));
    S.compras.filter(x=>de(x)).forEach(x=>mas('o','compras',x,'Pedido a '+(x.proveedor||'proveedor'),esc(x.estado||'')))}
  return M.sort((a,b)=>b.f-a.f)}
const limpio=h=>norm(String(h).replace(/<[^>]*>/g,' '));
function listaHis(){const d=S.hisD||hoy(),W=norm(S.hisQ).split(/\s+/).filter(Boolean),L=movs(d).filter(m=>(!S.hisF||m.k===S.hisF)&&(T=>W.every(w=>T.includes(w)||T.includes(w.replace(/[.,$]/g,'')||w)))(limpio(m.t+' '+m.q+' '+m.s+' '+hora(m.f)+' '+(m.v||''))));
  return (W.length||S.hisF?`<div style="font-weight:800">${L.length===1?'1 movimiento':L.length+' movimientos'}${L.some(m=>m.v)?' · '+$$(L.filter(m=>m.g==='+').reduce((a,m)=>a+m.v,0))+' recibidos':''}</div>`:'')+(L.length?`<div class="card lista" style="padding:4px 12px">${L.map(m=>`<div class="it${m.a?' clic':''}"${m.a?` data-act="${m.a}" data-id="${esc(m.id)}"`:''}><span class="hi-i">${ico(m.ic)}</span><div class="tx">${esc(m.t)}<small>${hora(m.f)} · ${m.s}</small></div><div class="der">${m.v!=null&&m.v===m.v?`<span class="${m.g==='+'?'ok':m.g?'mal':''}">${m.g?m.g+' ':''}${$$(m.v)}</span>`:''}</div></div>`).join('')}</div>`:vacio(W.length||S.hisF?'No encontré movimientos con eso.':'Todavía no hay movimientos este día.'))}
VISTAS.historial=()=>{const d=S.hisD||hoy(),ay=diaDe(Date.now()-864e5),T=movs(d),V=T.filter(m=>m.k==='v'),R=T.filter(m=>m.g==='+'&&(m.k==='s'||m.k==='f')),s=L=>L.reduce((a,m)=>a+(m.v||0),0);
  return `<h2>Historial del día</h2><div class="hi-d"><button class="chip ${d===hoy()?'on':''}" data-act="hiDia" data-d="${hoy()}">Hoy</button><button class="chip ${d===ay?'on':''}" data-act="hiDia" data-d="${ay}">Ayer</button><input class="in" type="date" id="hisDia" value="${d}" max="${hoy()}" aria-label="Escoger el día"></div>
  <div class="grid2"><div class="card kpi"><small>Ventas</small><b>${$$(s(V))}</b><small>${V.length===1?'1 venta':V.length+' ventas'}</small></div><div class="card kpi"><small>Servicios y abonos</small><b>${$$(s(R))}</b><small>${T.length===1?'1 movimiento':T.length+' movimientos'} en total</small></div></div>
  <div class="buscar"><input class="in" id="hisQ" placeholder="Buscar: producto, persona, valor…" value="${esc(S.hisQ)}" autocomplete="off"></div>
  <div class="chips">${TH.map(([k,t])=>`<button class="chip ${S.hisF===k?'on':''}" data-act="hiTipo" data-k="${k}">${t}</button>`).join('')}</div><div id="hisL" class="av-p">${listaHis()}</div>`};
async function irDia(d){if(!d||d>hoy())d=hoy();S.hisD=d===hoy()?'':d;S.hisX=null;redibujar();if(d===hoy())return;
  try{const q=async c=>(await S.db.collection(c).where('dia','==',d).get()).docs.map(x=>({id:x.id,...x.data()})),[v,s,g,c]=await Promise.all([q('ventas'),q('servicios'),q('salidas'),S.db.doc('cajas/'+d).get()]);
    if(S.hisD===d){S.hisX={d,ventas:v,servicios:s,salidas:g,caja:c.exists?c.data():null};redibujar()}}catch{toast('No se pudo traer ese día. Revisa el internet.')}}
function hojaVenta(id){const x=((S.hisX&&S.hisX.ventas)||S.ventas).find(v=>v.id===id);if(!x)return;
  abrir(`${cab('Venta')}<div style="font-weight:700">${fechaC(x.fecha)} a las ${hora(x.fecha)} · ${esc(nm(x.vendedor))}</div>
  <div class="lista">${x.items.map(i=>`<div class="it"><div class="tx">${i.cant} × ${esc(i.nombre)}<small>${$$(i.precio)} cada una</small></div><div class="der">${$$(i.precio*i.cant)}</div></div>`).join('')}</div>
  ${x.descuento>0?`<div class="aviso t-am">Descuento: ${$$(x.descuento)}</div>`:''}<div class="neta"><span style="font-weight:900">${esc(x.pago==='Fiado'?'Fiado a '+((cli(x.cliente)||{}).nombre||'un cliente'):x.pago)}</span><b>${$$(x.total)}</b></div>
  ${x.porConf||x.conf?`<div style="font-weight:800">${S.estPago(x).replace(/^ · /,'')}</div>`:''}${x.soporte?`<div class="fc-f"><div><img src="/_blob/${esc(x.soporte)}" alt="Comprobante" data-act="facVer"></div></div>`:''}`)}
Object.assign(A,{avAbrir:hojaAvisos,pgSi:b=>confirma(b,true),pgNo:b=>confirma(b,false),
  pgVisto:async b=>{b.disabled=true;try{await S.db.doc(b.dataset.k).update({pagoAviso:false})}catch(e){errorDb(e);b.disabled=false}},
  hiDia:b=>irDia(b.dataset.d),hiTipo:b=>{S.hisF=b.dataset.k;dibujar()},hiVenta:b=>hojaVenta(b.dataset.id)});
document.addEventListener('input',e=>{if(e.target.id==='hisQ'){S.hisQ=e.target.value;const b=$('#hisL');if(b)b.innerHTML=listaHis()}});
/* al volver a entrar, empieza en hoy y sin búsqueda */
addEventListener('hashchange',()=>{if(location.hash!=='#historial'){S.hisD=S.hisQ=S.hisF='';S.hisX=null}});
document.addEventListener('change',e=>{if(e.target.id==='hisDia')irDia(e.target.value)});
};
