const platforms=['ios','android'].filter(os=>!params.get('os')||params.get('os')===os)
const names=['Inicio','Movimientos','Cuentas','Presupuestos','Estadísticas']
const navIcons=['home','list','wallet','pie','graph']
const money=n=>'S/ '+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const cat=['Comida','Transporte','Ocio','Compras']
const accounts=['Banco Andino','Efectivo','Tarjeta de crédito']
const entries=[
 ['Café Central',12.5,0,0,'Hoy · 09:41'],['Taxi Lima',18.4,2,1,'Hoy · 08:22'],['Mercado',65.9,1,0,'Ayer · 18:40'],['Cine',45,2,2,'Ayer · 15:00'],['Sueldo',-4450,0,0,'23 dic'],['Librería',64,0,3,'22 dic'],['Restaurante',83.6,0,0,'21 dic'],['Taxi',31.6,1,1,'18 dic'],['Panadería',75,1,0,'16 dic'],['Servicios',355,0,4,'12 dic']
]
let extra=[],page=embedded&&/^[0-4]$/.test(params.get('page'))?Number(params.get('page')):0,version='new',filter=0,query=''
const sum=(fn=()=>true)=>extra.filter(fn).reduce((t,r)=>t+r[1],0)
const balance=()=>7775.60-sum(), forecast=()=>6695-sum()
const total=i=>[237,50,45,64][i]+sum(r=>r[3]===i)
const limits=[450,60,120,200]
const track=(n,max)=>'<div class="track"><div style="width:'+Math.min(100,n*100/max)+'%;background:'+(n>max?'#ff7568':'#ffc409')+'"></div></div>'
const row=(ic,label,sub,val,action)=>`<button class="row" data-action="${action}"><span class="disc">${icon(ic)}</span><div>${label}<small>${sub}</small></div><b>${val}</b></button>`
function movements(limit=99){
 return [...extra,...entries].map(([name,n,a,c,time],i)=>{
 if(limit===99&&((filter===1&&n<0)||(filter===2&&n>0)||!name.toLowerCase().includes(query.toLowerCase())))return ''
 return row(n<0?'wallet':['coffee','car','pie','bag','home'][c],name,time,'<span class="'+(n<0?'green':'')+'">'+(n<0?'+':'−')+money(Math.abs(n))+'</span>','detail'+i)
 }).slice(0,limit).join('')||'<p class="empty">Sin movimientos para esta búsqueda.</p>'
}
const chart=`<svg viewBox="0 0 310 88" class="chart" role="img" aria-label="Saldo y proyección ilustrativa"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#ffc409" stop-opacity=".35"/><stop offset="1" stop-color="#ffc409" stop-opacity="0"/></linearGradient></defs><path d="M0 51L23 50 39 56 72 54 88 60 114 61 137 69 159 66 171 14 183 12 195 18 211 16 224 23V87H0" fill="url(#area)"/><path d="M0 51L23 50 39 56 72 54 88 60 114 61 137 69 159 66 171 14 183 12 195 18 211 16 224 23" stroke="#ffc409" stroke-width="3" fill="none"/><path d="M224 23L247 28 270 43 291 45 310 56" stroke="#ffc409" stroke-dasharray="4 4" stroke-width="2" fill="none"/><circle cx="224" cy="23" r="5" fill="#ffc409"/></svg>`
const summary=()=>`<div class="duo"><div><small>Ingresos</small><b class="green">+${money(4450)}</b></div><div><small>Gastos</small><b>−${money(751+sum())}</b></div></div>`
const category=i=>`<div class="card"><div class="line"><b>${cat[i]}</b><small>${money(total(i))} de ${limits[i]}</small></div>${track(total(i),limits[i])}<small>${total(i)>limits[i]?'Exceso de ':'Disponible '}${money(Math.abs(limits[i]-total(i)))}</small></div>`
function content(droid){
 switch(page){
 case 1:return `<input aria-label="Buscar movimientos" placeholder="Buscar movimientos" type="search"><div class="card"><small>Balance de diciembre</small><div class="amount">${money(3699-sum())}</div>${summary()}</div><div class="sub">${['Todos','Gastos','Ingresos'].map((n,i)=>'<button class="'+(i===filter?'chosen':'')+'" data-filter="'+i+'">'+n+'</button>').join('')}</div><div class="items">${movements()}</div>`
 case 2:return `<div class="card"><small>Saldo total</small><div class="amount">${money(balance())}</div>${track(balance(),9015.6)}<div class="duo"><div><small>Activos</small><b class="green">${money(9015.6-sum(r=>r[2]!==2))}</b></div><div><small>Deudas</small><b class="red">${money(1240+sum(r=>r[2]===2))}</b></div></div></div><h2>Dinero disponible</h2>${row('wallet',accounts[0],'Cuenta sueldo',money(6915.6-sum(r=>r[2]===0)),'acc0')}${row('bag','Ahorros','Fondo de reserva',money(1800),'acc3')}${row('wallet','Efectivo','Soles',money(300-sum(r=>r[2]===1)),'acc1')}<h2>Crédito</h2>${row('wallet','Tarjeta de crédito','Pago el 30 dic','−'+money(1240+sum(r=>r[2]===2)),'acc2')}`
 case 3:return `<div class="card"><small>Disponible · Diciembre</small><div class="amount">${money(434-sum())}</div>${track(396+sum(),830)}<small>${money(396+sum())} de S/ 830 usados</small></div><h2>Por categoría</h2>${cat.map((_,i)=>category(i)).join('')}<button data-action="plan" class="primary">Simular compra</button>`
 case 4:return `<div class="card"><small>Diciembre · Ahorro del mes</small><div class="amount">${Math.round((3699-sum())/4450*100)} %</div>${summary()}<div class="bars">${['Jul','Ago','Sep','Oct','Nov','Dic'].map((m,i)=>'<div><i style="height:'+ [78,65,75,84,95,89][i]+'%"></i><i style="height:'+ [48,40,52,53,64,Math.min(100,(751+sum())/50)][i]+'%"></i><small>'+m+'</small></div>').join('')}</div></div>
 <h2>Gastos por categoría</h2><div class="card">${[...cat,'Servicios'].map((n,i)=>[n,i===4?355:total(i)]).sort((a,b)=>b[1]-a[1]).map(([n,v])=>'<div class="line">'+n+'<b>'+money(v)+'</b></div>'+track(v,751+sum())+'<br>').join('')}</div>`
 }
}
if(embedded)document.body.classList.add('embedded')
if(embedded)window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||e.data?.kind!=='ib-preview'||!Number.isInteger(e.data.page)||e.data.page<0||e.data.page>4)return
 page=e.data.page;period='past';scope='all';filter=0;query=''
 setMode(e.data.complete===true)
})
function draw(){
 draft=null
 if(embedded)parent.postMessage({kind:'ib-tab',page,complete},location.origin)
 const old=version==='old'
 document.body.classList.toggle('compare',comparing)
 document.querySelectorAll('[data-version]').forEach(b=>b.classList.toggle('chosen',b.dataset.version===version))
 const tabs=names.map((name,i)=>'<button aria-pressed="'+(i===page)+'" data-tab="'+i+'">'+name+'</button>').join('')
 document.querySelector('main').innerHTML=platforms.map(os=>{
 const d=os==='android',label=d?'Android':'iPhone',mode=homeMode(os)==='simple'?'Simple':'Completa'
 const nav='<nav>'+names.map((name,i)=>'<button class="'+(i===page?'active':'')+'" data-tab="'+i+'">'+icon(navIcons[i])+(i===3?'Presupuesto':name)+'</button>').join('')+'</nav>'
 const reference=''
 const head=page===0?`<button class="edit" data-edit="${os}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 7h5m5 0h10M2 17h10m5 0h5"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg>Personalizar</button><button data-action="settings" aria-label="Ajustes">${icon('settings')}</button>`:'<button data-action="add" aria-label="Agregar gasto"><span class="yellow">＋</span></button>'
 const proposed=`<div class="shell proposed"><div class="status">9:41<i></i><span>▴ ▴ ▰</span></div>
 <div class="content"><div class="line heading"><h1>${names[page]}</h1>${head}</div>${page===0?home(os):advancedPage(d,()=>content(d))}</div>
 ${d&&page===0?'<button class="fab" data-action="add">＋ Agregar</button>':''}${nav}</div>`
 if(!comparing)return `<article class="${os}"><div class="line"><b>${label}</b><span>${old?'Captura del simulador':page===0?'Inicio · '+mode:'Propuesta'}</span></div>${old?reference:proposed}</article>`
 return `<section class="pair"><div class="pairtop"><h2>${label}</h2><div class="tabrow">${tabs}</div></div>
 <div class="pairbody"><article class="${os}"><div class="line"><b>Propuesta</b><span>${page===0?'Inicio · '+mode:'Interactiva'}</span></div>${proposed}</article>
 <article class="${os}"><div class="line"><b>Actual</b><span>Captura real</span></div>${reference}</article></div></section>`
 }).join('')
 document.querySelectorAll('input[type=search]').forEach(i=>i.value=query)
 document.getElementById('note').textContent=comparing?'Las capturas actuales usan otros datos de prueba. Elige una pestaña para comparar la misma pantalla en ambos sistemas.':old?'Captura real. Toca las pestañas inferiores para cambiar de pantalla.':'Los cambios de Inicio se guardan en este navegador. Los importes son de prueba.'
}
const dialog=document.querySelector('dialog'),form=dialog.querySelector('form')
function openSheet(title,html){
 form.onsubmit=null;form.oninput=null
 form.innerHTML='<div class="line"><h2>'+title+'</h2><button type="button" aria-label="Cerrar" data-action="close">×</button></div>'+html
 dialog.showModal()
}
const choices=arr=>arr.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
const escapeHTML=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.edit||b.closest('.editor'))return editEvent(b)
 if(draft){finishEditor(false);return}
 const {version:v,tab,action,filter:f}=b.dataset
 handleExtended(b)
 if(v){version=v;draw()}
 if(tab!=null){page=+tab;scope='all';period='past';filter=0;query='';draw()}
 if(f!=null){filter=+f;draw()}
 if(b.id==='reset'){monthlyCap=2000;goal=2500;scope='all';period='past';extra=[];page=filter=0;query='';version='new';draw()}
 if(!action)return
 if(action==='close')return dialog.close()
 if(action==='monthly')return openSheet('Resumen de diciembre',summary()+'<p>Balance del mes · '+money(monthNet())+'</p><small>Ahorro previsto · '+money(projectedSavings())+'</small>')
 if(action==='settings'){
 const android=b.closest('.android')
 openSheet('Captura automática','<p>Elige una guía para ver cómo configurar el registro en tu teléfono.</p>'+(android?'<a target="_top" href="/apps/instantbalance/activar/?os=android">Notificaciones de Android →</a>':'<a target="_top" href="/apps/instantbalance/activar/">Avisos del banco →</a><a target="_top" href="/apps/instantbalance/activar/?os=pay">Apple Pay →</a>'))
 }else if(action==='plan'||action==='add'){
 const plan=action==='plan'
 openSheet(plan?'¿Y si compro…?':'Agregar gasto','<label>Comercio o compra<input name="shop" maxlength="30" required value="'+(plan?'Audífonos':'Café Central')+'"></label><label>Monto en soles<input required name="amount" type="number" min="0.01" max="99999" step="0.01" value="'+(plan?'180':'12.50')+'"></label><label>Categoría<select name="category">'+choices(cat)+'</select></label>'+(plan?'<p id="impact"></p>':'<label>Cuenta<select name="account">'+choices(accounts)+'</select></label>')+'<button class="primary">'+(plan?'Cerrar simulación':'Guardar gasto')+'</button>')
 form.elements.category.value=plan?3:0
 const impact=()=>{if(plan){const i=+form.elements.category.value,n=+form.elements.amount.value,rest=limits[i]-total(i)-n;document.getElementById('impact').textContent='A fin de mes quedarían '+money(forecast()-n)+'. '+(rest<0?'Superarías el presupuesto por ':'Disponible en la categoría ')+money(Math.abs(rest))+'.'}}
 impact();form.oninput=impact
 form.onsubmit=e=>{e.preventDefault();if(!plan){extra.unshift([escapeHTML(form.elements.shop.value),+form.elements.amount.value,+form.elements.account.value,+form.elements.category.value,'Ahora']);filter=0;query='';draw()}dialog.close()}
 }else if(action.startsWith('detail')){
 const [n,v,a,c,t]=[...extra,...entries][+action.slice(6)]
 openSheet(n,'<div class="amount">'+(v<0?'+':'−')+money(Math.abs(v))+'</div><p>'+t+' · '+accounts[a]+'</p><p>'+(v<0?'Ingreso':cat[c]||'Servicios')+'</p>')
 }else if(action.startsWith('acc')){
 const i=+action.slice(3)
 openSheet(accounts[i]||'Ahorros',[...extra,...entries].filter(r=>r[2]===i).map(r=>'<p class="line">'+r[0]+'<b>'+money(-r[1])+'</b></p>').join('')||'<p>Sin movimientos este mes.</p>')
 }
})
document.addEventListener('input',e=>{
 if(e.target.type!=='search')return
 query=e.target.value
 document.querySelectorAll('.items').forEach(el=>el.innerHTML=movements())
 document.querySelectorAll('input[type=search]').forEach(i=>i.value=query)
})
draw()
