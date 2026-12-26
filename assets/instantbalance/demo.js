(()=>{
const $ = id => document.getElementById(id)
const icons = {
  settings:'M12 2l3 3 4 .2.2 4L22 12l-3 3-.2 4-4 .2L12 22l-3-3-4-.2-.2-4L2 12l3-3 .2-4 4-.2Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  eye:'M2 12Q12-3 22 12 12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  home:'M3 10L12 2 21 10V21H15V14H9V21H3Z',
  list:'M4 6H20M4 12H20M4 18H20',
  wallet:'M20 7V3L3 6V21H21V7H3M21 12H15V16H21',
  pie:'M10 3A9 9 0 1 0 21 14H10ZM14 2V10H22Q21 3 14 2Z',
  graph:'M5 20V14M12 20V5M19 20V10',
  check:'M4 12l5 5L20 6',
  coffee:'M3 9H17V15Q17 21 11 21H9Q3 21 3 15ZM17 10H19A3 3 0 1 1 17 16M6 2V5M10 2V5M14 2V5',
  bag:'M4 7H20L21 21H3ZM8 10V6A4 4 0 0 1 16 6V10',
  car:'M2 17V11L5 5H19L22 11V17ZM3 11H21M6 14H7M17 14H18M5 17V20M19 17V20'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const purchases = [
 ['Café Central',1250,'coffee'],['Taxi Lima',1840,'car'],['Mercado',6590,'bag'],['Café Norte',900,'coffee']
]
const money = cents => 'S/ '+(cents/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
let count=0, spent=0
function renderPurchase(){
 const [name,amount,pic]=purchases[count%4]
 $('payFrom').textContent=name+' · '+money(amount)
 $('payTo').innerHTML='<span>'+icon(pic)+'</span><b>'+name+'</b><strong>−'+money(amount)+'</strong>'
 $('symbol').innerHTML=icon(pic)
 $('shop').textContent=name
 $('price').textContent=money(amount)
 $('balance').textContent=money(777560-spent)
 $('forecast').textContent='≈ S/ '+Math.round((669500-spent)/100).toLocaleString('en-US')
 $('detail').textContent=name+' · '+money(amount)
 $('list').innerHTML=[0,1,2].map(i=>{
   const [shop,price,image]=purchases[(count+4-i)%4]
   return '<div class="row"><span>'+icon(image)+'</span><div><b>'+shop+'</b><small>'+['Ahora','Hoy','Hoy'][i]+'</small></div><b>−'+money(price)+'</b></div>'
 }).join('')
}
renderPurchase()
$('buy').onclick=()=>{
 count++
 spent+=purchases[count%4][1]
 renderPurchase()
 $('result').textContent='Compra simulada en '+$('detail').textContent+'. Saldo '+$('balance').textContent+'. Proyección '+$('forecast').textContent
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(const [selector,delay] of [['.ticket',0],['#list',150],['.toast',300]]){
   document.querySelector(selector).animate([{opacity:0,translate:'0 -24px'},{opacity:1,translate:'0 0'}],{duration:400,delay,fill:'backwards',easing:'ease-out'})
 }
 $('balance').animate([{color:'#ffc107'},{color:'white'}],900)
}
$('theme').onclick=()=>$('theme').setAttribute('aria-pressed',String(document.body.classList.toggle('night')))
const shots='/assets/images/instantbalance/'
const selectors=document.querySelectorAll('#features button')
const panels=document.querySelectorAll('#panels article')
function showFeature(key){
 for(const item of selectors)item.setAttribute('aria-pressed',String(item.dataset.page===key))
 for(const panel of panels){
  panel.hidden=panel.dataset.page!==key
  if(panel.hidden)continue
  $('featTitle').textContent=panel.dataset.title
  $('shot').src=shots+key+'-es.webp'
  $('shot').alt=panel.dataset.alt
 }
}
for(const button of selectors)button.onclick=()=>showFeature(button.dataset.page)
document.body.classList.add('js')
showFeature('y-si-compro')
let level='simple',section=0
function previewMode(send=true){
 const full=level==='complete'
 $('depthTitle').textContent=full?'Del presupuesto a la próxima cuota.':'Lo que tienes y lo que gastas.'
 $('depthCopy').textContent=full?'Sigue tu presupuesto, tarjeta y ahorro previsto desde Inicio. Toca Personalizar para quitar o mover secciones sin perder tus datos.':'Empieza con tu saldo y tus últimas compras. Toca Personalizar para elegir qué mostrar y en qué orden. Las demás pestañas conservan todas sus funciones.'
 for(const btn of $('levels').children)btn.setAttribute('aria-pressed',String(btn.dataset.level===level))
 for(const btn of $('jumpApp').children)btn.setAttribute('aria-pressed',String(+btn.dataset.section===section))
 if(send)$('interactive').contentWindow.postMessage({kind:'ib-preview',page:section,complete:full},location.origin)
}
for(const btn of $('levels').children)btn.onclick=()=>{level=btn.dataset.level;section=0;previewMode()}
for(const btn of $('jumpApp').children)btn.onclick=()=>{section=+btn.dataset.section;previewMode()}
$('jumpApp').firstElementChild.setAttribute('aria-pressed','true')
if($('ask')){
const replies=[
 ['S/ 355.00','Servicios fue tu mayor gasto. Representa el 47 % de los S/ 751 que gastaste en diciembre.'],
 ['S/ 118.40','Ese sería el margen sobre tu meta de S/ 2,500 si cierras el mes con S/ 2,618.40 de ahorro.'],
 ['S/ 6,515.00','Ese sería tu saldo al cierre del mes. Tu ahorro bajaría a S/ 2,438.40, a S/ 61.60 de la meta.']
]
Array.from($('ask').children).forEach((btn,i)=>btn.onclick=()=>{
 for(const el of $('ask').children)el.setAttribute('aria-pressed',String(el===btn))
 const data=[['Servicios',355,751],['Ahorro previsto',2618.40,2500],['Ahorro tras la compra',2438.40,2500]][i]
 const ratio=data[1]/data[2]
 $('demoAnswer').innerHTML='<strong>'+replies[i][0]+'</strong><p>'+replies[i][1]+'</p><div class="measure"><div><b>'+data[0]+'</b><b>'+Math.round(ratio*100)+' %'+(i?' de la meta':' del gasto')+'</b></div><div class="rail"><i style="width:'+Math.min(100,100*ratio)+'%"></i></div></div>'
})
$('ask').firstElementChild.click()
}

window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==$('interactive').contentWindow||e.data?.kind!=='ib-tab'||!Number.isInteger(e.data.page)||e.data.page<0||e.data.page>4)return
 section=e.data.page
 level=e.data.complete?'complete':'simple'
 previewMode(false)
})
$('interactive').addEventListener('load',previewMode)

function tracePayment(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(const [i,el] of document.querySelectorAll('.payNotice,.payPath,.payEntry').entries()){
  el.getAnimations().forEach(a=>a.cancel())
  el.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*290,fill:'backwards',easing:'ease-out'})
 }
}
$('another').onclick=()=>{$('buy').click();tracePayment()}
if('IntersectionObserver' in window)new IntersectionObserver(([e],observer)=>{
 if(e.isIntersecting){tracePayment();observer.disconnect()}
},{threshold:.45}).observe(document.querySelector('.payDemo'))
if(location.hash==='#activar')location.replace('/apps/instantbalance/activar/'+location.search)
})()
