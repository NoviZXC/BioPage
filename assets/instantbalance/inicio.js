const comparing=!params.has('os')
const labels={flow:'Ingresos y gastos',projection:'Proyección a fin de mes',plan:'Simulador de compras',budget:'Presupuesto',saving:'Ahorro previsto',credit:'Tarjeta de crédito',bills:'Pagos fijos',assistant:'Asistente MCP · Demo',recent:'Últimos movimientos',capture:'Captura automática',calendar:'Calendario de pagos',report:'Resumen mensual'}
const presets={simple:['projection','recent','capture'],complete:Object.keys(labels)}
const layoutKey='ib.inicio.v4'
let preferences={}
try{preferences=JSON.parse(localStorage.getItem(layoutKey))||{}}catch{}
const homeMode=os=>embedded?(complete?'complete':'simple'):(preferences[os]?.mode==='simple'?'simple':'complete')
function selection(os,mode){
 const list=preferences[os]?.[mode]
 return Array.isArray(list)?list.filter(id=>Object.hasOwn(labels,id)):[...presets[mode]]
}
function home(os){
 const mode=homeMode(os),items=selection(os,mode)
 const nodes={
 flow:summary(),
 projection:`<button class="projection" data-action="projection"><div><small>Proyección a fin de mes</small><b>≈ ${money(forecast())} ›</b></div>${chart}</button>`,
 plan:'<button class="hint simulate" data-action="plan">¿Y si compro…? <span>→</span></button>',
 budget:tile('budget','Presupuesto',available(),'Disponible del mes',pct(751+sum(),monthlyCap),'#ffca28'),
 saving:tile('saving','Ahorro previsto',projectedSavings(),'Meta de '+compact(goal),pct(projectedSavings(),goal),'#68dcab'),
 credit:tile('credit','Tarjeta',credit(),'Pago · 30 dic',pct(credit(),5000),'#aea1ff'),
 bills:tile('bills','Pagos fijos',900,'2 pendientes',null,'#84c6ff'),
 assistant:button('assistant','Consultar con IA · Demo MCP'),
 capture:button('settings','Captura automática · Activa'),
 recent:'<div class="line"><h2>Últimos movimientos</h2><button class="yellow" data-tab="1">Ver todos</button></div>'+movements(3),
 calendar:'<button class="calendar" data-action="bills"><span class="line">Diciembre <span>Ver pagos ›</span></span><span class="days">'+[25,26,27,28,29,30,31].map(d=>'<i class="'+(d===25?'today':[27,28,30].includes(d)?'dueDay':'')+'">'+d+'</i>').join('')+'</span></button>',
 report:button('monthly','Resumen mensual · Diciembre')
 }
 let html='<section class="card heroCard"><div class="line"><span class="dim">Dinero actual</span><small>25 dic · PEN</small></div><div class="amount">'+money(balance())+'</div>'
 while(['flow','projection'].includes(items[0]))html+=nodes[items.shift()]
 html+='</section>'
 if(os==='ios')html+='<button class="primary quick" data-action="add">＋ Agregar movimiento</button>'
 const isTile=id=>['budget','saving','credit','bills'].includes(id)
 while(items.length){
  const id=items.shift()
  if(isTile(id)){
   html+='<div class="tiles">'+nodes[id]+(isTile(items[0])?nodes[items.shift()]:'')+'</div>'
  }else if(['flow','projection'].includes(id))html+='<section class="card detached">'+nodes[id]+'</section>'
  else html+=nodes[id]
 }
 return html
}

let draft
function openEditor(os){
 const mode=homeMode(os)
 draft={os,mode,simple:selection(os,'simple'),complete:selection(os,'complete')}
 const shell=document.querySelector('.'+os+' .shell')
 shell.insertAdjacentHTML('beforeend','<div class="curtain"><section class="editor" role="dialog" aria-modal="true" aria-label="Personalizar Inicio"></section></div>')
 for(const node of shell.children)node.inert=!node.matches('.curtain')
 paintEditor()
 shell.scrollIntoView({block:'nearest'})
}
function paintEditor(focus){
 const sheet=document.querySelector('.editor')
 const y=sheet.querySelector('.options')?.scrollTop||0
 const {mode,os}=draft,ios=os==='ios',chosen=draft[mode]
 function option(id){
  const i=chosen.indexOf(id)
  const name=labels[id]
  return `<div class="pref"><button role="switch" aria-checked="${i>=0}" data-toggle="${id}"><span class="toggle"></span>${name}</button>${i<0?'':`<button aria-label="Subir ${name}" data-up="${id}" ${i===0?'disabled':''}>↑</button><button aria-label="Bajar ${name}" data-down="${id}" ${i===chosen.length-1?'disabled':''}>↓</button>`}</div>`
 }
 const close='<button data-cancel>Cancelar</button>',save='<button data-save>'+(ios?'Listo':'Guardar')+'</button>'
 sheet.innerHTML=`<div class="grip"></div><div class="line editorTitle">${ios?close:''}<strong>Personalizar Inicio</strong>${ios?save:''}</div>
 <div class="modes"><button data-preset="simple" aria-pressed="${mode==='simple'}">Simple</button><button data-preset="complete" aria-pressed="${mode==='complete'}">Completa</button></div>
 <small>Cada vista recuerda su orden. El saldo y el botón de agregar siempre quedan a mano.</small>
 <div class="options"><h4>En Inicio · ${chosen.length}</h4><div class="group">${chosen.map(option).join('')}</div>
 ${chosen.length<Object.keys(labels).length?'<h4>Para añadir</h4><div class="group">'+Object.keys(labels).filter(id=>!chosen.includes(id)).map(option).join('')+'</div>':''}
 </div>
 <div class="foot"><button data-default>Restablecer ${mode==='simple'?'Simple':'Completa'}</button>${ios?'':close+save}</div>`
 sheet.querySelector('.options').scrollTop=focus?y:0
 const target=sheet.querySelector(focus||'[aria-pressed=true]')
 target?.focus({preventScroll:true})
 if(focus&&target)target.scrollIntoView({block:'nearest'})
}
function finishEditor(save){
 const {os,mode,simple,complete:full}=draft
 if(save){
  preferences[os]={mode,simple,complete:full}
  if(embedded)complete=mode==='complete'
  try{localStorage.setItem(layoutKey,JSON.stringify(preferences))}catch{}
 }
 draft=null
 draw()
 document.querySelector('.'+os+' [data-edit]')?.focus({preventScroll:true})
}
function editEvent(b){
 const {edit,preset,toggle,up,down}=b.dataset
 if(edit){if(draft)finishEditor(false);return openEditor(edit)}
 if(!draft)return
 if(b.hasAttribute('data-cancel'))return finishEditor(false)
 if(b.hasAttribute('data-save'))return finishEditor(true)
 if(preset){draft.mode=preset;return paintEditor()}
 const selected=draft[draft.mode]
 if(b.hasAttribute('data-default')){draft[draft.mode]=[...presets[draft.mode]];return paintEditor()}
 if(toggle){
  const i=selected.indexOf(toggle)
  if(i<0)selected.push(toggle)
  else selected.splice(i,1)
  return paintEditor('[data-toggle="'+toggle+'"]')
 }
 if(up||down){
  const i=selected.indexOf(up||down),j=i+(up?-1:1)
  if(j<0||j>=selected.length)return
  ;[selected[i],selected[j]]=[selected[j],selected[i]]
  paintEditor('[data-toggle="'+selected[j]+'"]')
 }
}
document.addEventListener('keydown',event=>{
 if(!draft)return
 if(event.key==='Escape')finishEditor(false)
 if(event.key==='Tab'){
  const buttons=[...document.querySelectorAll('.editor button:not(:disabled)')]
  if(event.shiftKey&&document.activeElement===buttons[0]){event.preventDefault();buttons.at(-1).focus()}
  else if(!event.shiftKey&&document.activeElement===buttons.at(-1)){event.preventDefault();buttons[0].focus()}
 }
})
if(comparing){
 const resize=()=>{
  const usable=Math.min(854,document.documentElement.clientWidth)-(innerWidth<=740?12:32)
  const scale=Math.min(1,usable/810,Math.max(.8,(innerHeight-143)/836))
  document.documentElement.style.setProperty('--pair-scale',scale)
 }
 resize()
 window.addEventListener('resize',resize)
}
