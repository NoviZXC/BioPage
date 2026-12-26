// Datos y cálculos de la maqueta. No hay conexión con cuentas ni clientes MCP.
const params=new URLSearchParams(location.search)
const embedded=params.has('preview')
let complete=params.get('mode')!=='simple'
let monthlyCap=2000,goal=2500,period='past',scope='all'
const monthNet=()=>3699-sum()
const projectedSavings=()=>monthNet()-(balance()-forecast())
const credit=()=>1240+sum(r=>r[2]===2)
const available=()=>monthlyCap-751-sum()
const compact=n=>'S/ '+Math.round(n).toLocaleString('en-US')
const button=(action,label)=>'<button class="hint" data-action="'+action+'">'+label+'<b>›</b></button>'
const pct=(n,max)=>Math.max(0,Math.min(100,n*100/max))
function tile(action,title,n,subtitle,ratio,color){
 return `<button class="tile" data-action="${action}" style="--accent:${color}"><span class="line">${title}<span>›</span></span><strong>${money(n)}</strong>${ratio===null?'<span class="due">27 dic · 28 dic</span>':'<span class="meter"><i style="width:'+ratio+'%"></i></span>'}<small>${subtitle}</small></button>`
}
function coming(){
 return `<h2>Próximos pagos</h2>${row('home','Alquiler','27 dic · Mensual','−S/ 800','projection')}${row('graph','Internet','28 dic · Mensual','−S/ 100','projection')}${row('wallet','Tarjeta','30 dic · Pago total',money(credit()),'credit')}<p class="dim">El pago de la tarjeta reduce la deuda y el efectivo por igual. Las compras ya figuran como gastos.</p>`
}
function creditCard(){
 return `<button class="plastic" data-action="credit"><span class="line">Banco Andino <b>Crédito</b></span><span class="chip"></span><span class="line"><b>•••• 4281</b><span>30 DIC</span></span><span class="line"><span>Deuda actual</span><b>${money(credit())} ›</b></span></button>`
}
function generalBudget(){
 return `<div class="card"><div class="line"><small>Presupuesto general · Diciembre</small><button class="yellow" data-action="cap">Editar</button></div><div class="amount">${money(available())}</div><small>${available()<0?'Por encima del límite':'Disponible para gastar'}</small>${track(751+sum(),monthlyCap)}<div class="line"><small>Usado ${money(751+sum())}</small><small>de ${money(monthlyCap)}</small></div></div>`
}
function savings(){
 return `<section class="card"><div class="line"><b>Meta de diciembre</b><button data-action="goal" class="yellow">Editar</button></div>
 <h2 class="green">${money(projectedSavings())}</h2>${track(Math.max(0,projectedSavings()),goal)}
 <small>Proyección de ahorro sobre ${money(goal)}</small></section>
 <h2>Fondos de ahorro</h2>
 <div class="card">Emergencias${track(1200,3000)}<small>S/ 1,200 de S/ 3,000</small></div>
 <div class="card">Viaje a Cusco${track(600,1500)}<small>S/ 600 de S/ 1,500</small></div>
 <small>Estos S/ 1,800 ya forman parte de tu cuenta de ahorros. La meta mensual mide cuánto de tus ingresos quedaría este mes.</small>`
}
function advancedPage(droid,standard){

 switch(page){

 case 1:return '<div class="sub">'+[['past','Registrados'],['future','Próximos']].map(([key,text])=>'<button class="'+(period===key?'chosen':'')+'" data-period="'+key+'">'+text+'</button>').join('')+'</div>'+(period==='past'?standard():coming()+button('projection','Revisar proyección'))
 case 2:return creditCard()+button('saving','Ahorros · Dos fondos')+'<h2>Patrimonio</h2>'+standard()
 case 3:return '<div class="sub">'+[['all','General'],['cat','Categorías'],['save','Ahorros']].map(([key,text])=>'<button class="'+(scope===key?'chosen':'')+'" data-scope="'+key+'">'+text+'</button>').join('')+'</div>'+(scope==='save'?savings():scope==='cat'?standard():generalBudget()+'<h2>Cómo se reparte</h2><div class="card"><div class="line">Con presupuesto <b>'+money(396+sum())+'</b></div>'+track(396+sum(),830)+'<small>De S/ 830 asignados a cuatro categorías</small><br><div class="line">Servicios <b>S/ 355.00</b></div><small>Incluidos en el límite general</small></div>'+button('categories','Revisar categorías')+button('saving','Ver metas de ahorro')+button('plan','Simular compra'))
 case 4:return button('assistant','Explorar mis gastos con IA · Demo')+button('projection','Cierre estimado · '+compact(forecast()))+'<br>'+standard()
 }
}
function setMode(value){
 complete=value
 if(dialog.open)dialog.close()
 draw()
}
function assistantPanel(choice=0){
 const questions=['¿En qué gasté más?','¿Llegaré a mi meta?','¿Qué pasa si gasto S/ 180?']
 const largest=[...cat,'Servicios'].map((name,i)=>[name,i===4?355:total(i)]).sort((a,b)=>b[1]-a[1])[0]
 const delta=projectedSavings()-goal
 const answers=[
 largest[0]+' suma '+money(largest[1])+', el '+Math.round(largest[1]*100/(751+sum()))+' % de tus gastos de diciembre.',
 'Proyectas ahorrar '+money(projectedSavings())+'. '+(delta>=0?'Superarías la meta por ':'Te faltarían ')+money(Math.abs(delta))+'.',
 'Tu saldo de fin de mes bajaría a '+money(forecast()-180)+'. El ahorro estimado sería '+money(projectedSavings()-180)+'.'
 ]
 openSheet('Consulta de ejemplo',`<small>MCP · En evaluación · Aún no disponible</small><p>Simulación con datos ficticios. No hay ningún asistente conectado.</p>
 <div class="prompts">${questions.map((q,i)=>`<button data-question="${i}" aria-pressed="${i===choice}">${q}</button>`).join('')}</div>
 <p class="reply" aria-live="polite">${answers[choice]}</p>
 <small>Respuesta calculada en esta página. No se envían datos ni se modifican tus movimientos. La conexión con ChatGPT o Claude está por validar.</small>`)
}
function handleExtended(b){
 const {action:a,mode,period:p,scope:s,question:q}=b.dataset
 if(mode)return setMode(mode==='complete')
 if(p){period=p;draw();return}
 if(s){scope=s;draw();return}
 if(q!=null)return assistantPanel(+q)
 if(a==='assistant')return assistantPanel()
 if(['budget','saving','categories','bills'].includes(a)){
  page=a==='bills'?1:3;scope=a==='saving'?'save':a==='categories'?'cat':'all';period=a==='bills'?'future':'past';draw();return
 }
 if(a==='credit')openSheet('Tarjeta de crédito',creditCard().replace('data-action="credit"','disabled')+'<h2>Línea de crédito</h2>'+track(credit(),5000)+'<p>'+money(5000-credit())+' disponibles de S/ 5,000.</p><small>Cierre · 20 dic</small><p>Pago el 30 dic</p><small>Cuota 3 de 6 · Laptop · S/ 180 incluidos en la deuda.</small>')
 if(a==='projection')openSheet('Cierre de diciembre','<p class="line">Saldo actual <b>'+money(balance())+'</b></p><p class="line">Alquiler e internet <b>−S/ 900.00</b></p><p class="line">Gasto estimado <b>−S/ 180.60</b></p><hr><p class="line">A fin de mes <b class="yellow">'+money(forecast())+'</b></p><small>Ejemplo con los pagos pendientes y un gasto variable estimado para los días que quedan.</small>')
 if(a==='cap'||a==='goal'){
 const isCap=a==='cap'
 openSheet(isCap?'Presupuesto general':'Meta de ahorro','<label>Importe mensual en soles<input name="value" type="number" min="1" max="999999" required step="0.01" value="'+(isCap?monthlyCap:goal)+'"></label><button class="primary">Guardar</button>')
 form.onsubmit=e=>{e.preventDefault();const n=+form.elements.namedItem('value').value;if(isCap)monthlyCap=n;else goal=n;dialog.close();draw()}
 }
}
