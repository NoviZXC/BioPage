(()=>{
const $ = id => document.getElementById(id)
const guides=JSON.parse($('pasos-datos').textContent)
const context={
 bank:'Para avisos del banco en iOS 27 o posterior. Configura una automatización por cada app en Atajos.',
 pay:'Para compras con tarjetas en Wallet. Crea la automatización en Atajos una sola vez.',
 android:'La versión de Android está en pruebas y todavía no se puede descargar. Android concede acceso a todas las notificaciones. InstantBalance filtra las apps antes de leer el contenido y solo procesa las que elijas.'
}
let route='bank', iphoneRoute='bank'
const progress={bank:0,pay:0,android:0}
function show(){
 const index=progress[route], steps=guides[route], {img:file,x,y,title,text:copy}=steps[index]
 const android=route==='android'
 $('screen').classList.toggle('material',android)
 $('routes').hidden=android
 for(const key of ['ios','android','pay','bank'])$(key).setAttribute('aria-pressed',String(key==='ios'?!android:key===route))
 $('context').textContent=context[route]
 $('platform').textContent=android?'Captura automática':route==='pay'?'Apple Pay':'Notificaciones del banco'
 const phases=android?[[0,'Abrir la configuración'],[3,'Dar acceso'],[7,'Elegir bancos'],[9,'Comprobar la captura']]:route==='bank'?[[0,'Entrar en Atajos'],[2,'Elegir el activador'],[6,'Conectar la acción'],[11,'Probar la conexión']]:[[0,'Entrar en Atajos'],[6,'Elegir el activador'],[9,'Conectar los campos'],[steps.length-1,'Verificar la configuración']]
 const phase=phases.filter(([start])=>start<=index).length-1
 $('phase').textContent='Parte '+(phase+1)+' de 4 · '+phases[phase][1]
 $('counter').textContent=(index+1)+' de '+steps.length
 $('steps').innerHTML=steps.map((_,i)=>i<=index?'<i class="done"></i>':'<i></i>').join('')
 $('title').textContent=title
 $('instructions').textContent=copy
 const img=$('capture')
 img.src='/assets/images/instantbalance/guia/'+file+'.webp'
 img.alt=title+' · '+(android?'Android':file.startsWith('app-')?'InstantBalance en iPhone':'Atajos en iPhone')
 $('pointer').style.left=x/2.3+'%'
 $('pointer').style.top=y/(android?5.11:5)+'%'
 $('jump').innerHTML=steps.map((s,i)=>'<option value="'+i+'">'+(i+1)+'. '+s.title+'</option>').join('')
 $('jump').value=index
 $('source').textContent=android?'Emulador Android · Datos de prueba':file.startsWith('app-')?'InstantBalance en el simulador de iPhone':'Simulador de iPhone · iOS 27.3'
 $('prev').disabled=index===0
 $('next').textContent=index===steps.length-1?'Volver al inicio de la guía':'Siguiente →'
}
function address(){
 const q=new URLSearchParams()
 if(route!=='bank')q.set('os',route)
 if(progress[route])q.set('paso',progress[route]+1)
 history.replaceState(null,'',location.pathname+(q.size?'?'+q:''))
}
function pick(key){
 route=key==='ios'?iphoneRoute:key
 if(route!=='android')iphoneRoute=route
}
for(const key of ['ios','android','bank','pay'])$(key).onclick=()=>{pick(key);show();address()}
$('prev').onclick=()=>{progress[route]--;show();address()}
$('next').onclick=()=>{progress[route]=(progress[route]+1)%guides[route].length;show();address()}
const asked=new URLSearchParams(location.search)
if(['pay','android'].includes(asked.get('os')))pick(asked.get('os'))
const first=Number(asked.get('paso'))
if(Number.isInteger(first)&&first>=1&&first<=guides[route].length)progress[route]=first-1
show()

$('jump').onchange=e=>{progress[route]=Number(e.target.value);show();address()}
$('zoom').onclick=()=>{$('full').src=$('capture').src;$('full').alt=$('capture').alt;$('viewer').showModal()}
$('viewer').onclick=()=>$('viewer').close()
})()
