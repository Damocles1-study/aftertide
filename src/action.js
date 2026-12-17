let runSave=read(Flow.slot,null),river=null
const actionKeys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyJ:'attack',KeyK:'dodge',ShiftLeft:'dodge',ShiftRight:'dodge',KeyL:'magic'}
function actionGuide(){
 return '<p>沿着灯火向右渡海。拾起五处高台上的「忆」，就能拼出阿汐的去向。</p>'+
 line('A / D 或 ← →','按住奔跑')+line('空格 / W / ↑','跳跃，空中再按二段跳')+line('J','按住自动三连击，近身自动转向')+line('K / Shift','向前闪身，能穿过攻击')+line('L','潮力满时震散周围敌人和飞镜')+
 '<p>拾取金光、命中敌人或迎着攻击闪身，都能积攒潮力。桥上的红光会刺出，落星要避开整条红柱。击败纸鸢和拾取「泉」能回血。掉进水里会扣一格生命，力竭会在最近的渡口复活。</p><small>Esc 暂停或继续。触屏可同时按住多个键，横屏视野更宽。行动途中自动存档，拾到记忆可让白鹭在新关加训。</small>'
}
function startRiver(){
 const s=runSave&&!runSave.done?runSave:Flow.create(0,{energy:20+8*Math.min(5,completed())})
 s.dead=Math.max(0,s.dead||0)
 runSave=s
 const control=(key,name,k)=>'<button type="button" data-hold="'+key+'"><kbd>'+k+'</kbd><b>'+name+'</b></button>'
 document.body.classList.add('inRiver')
 $('bar').innerHTML=''
 scene.innerHTML='<section class="river stage'+s.stage+'"><div class="vista"></div><canvas></canvas>'+
 '<div class="riverHead"><div class="vitals"><div><b>闻砚</b><span id="mem"></span></div><div id="hearts"></div><div class="pool"><i id="energy"></i></div></div>'+
 '<div class="location"><b id="place"></b><div class="routeLine"><i id="travel"></i></div><div id="bossbar"></div></div>'+
 '<div class="buttons">'+circle('musicNow',opts.sound?'sound':'mute','声音')+circle('pauseRiver','menu','暂停 · Esc')+'</div></div>'+
 '<div id="narrate"></div><div id="cue"></div><div class="pad"><div>'+control('left','左','A')+control('right','右','D')+'</div><div>'+control('jump','跳跃','空格')+control('attack','连击','J')+control('dodge','闪身','K')+control('magic','潮涌','L')+'</div></div></section>'
 const painter=riverPainter(scene.querySelector('canvas'),s)
 const buttons=Object.fromEntries([...scene.querySelectorAll('[data-hold]')].map(el=>[el.dataset.hold,el]))
 const held=new Map(),pressed=new Set()
 let last=0,saveTimer=0,acc=0,frameId,dirty=true
 const step=1/120
 function setButton(id,k){
  if(k){if(!held.has(id))pressed.add(k);held.set(id,k)}
  else held.delete(id)
  const values=new Set(held.values())
  for(const [key,el] of Object.entries(buttons))el.classList.toggle('held',values.has(key))
 }
 function clear(){pressed.clear();held.clear();setButton(0)}
 for(const [key,el] of Object.entries(buttons)){
  el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);setButton(e.pointerId,key)}
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>setButton(e.pointerId)
  el.oncontextmenu=e=>e.preventDefault()
 }
 function persist(){save(Flow.slot,s);saveTimer=0}
 function effect(e){
  if(e.type==='death'||e.type==='revive'){clear();dirty=true}
  painter.burst(e)
  if(['stage','win','arena','trace','death'].includes(e.type))dirty=true
  if(e.type==='stage'||e.type==='arena')syncMusic()
  const fx={hit:[105,.21,.11],jump:[369,.14,.042],dash:[214,.18,.066],evade:[1046,.48,.1],pick:[784,.38,.078],hurt:[77,.4,.15],warn:[196,.45,.11],win:[523,1,.14],trace:[659,1,.15],magic:[131,1,.18],break:[392,.35,.11],cast:[99,.38,.13]}
  if(fx[e.type])tone(...fx[e.type])
  if(e.type==='win'||e.type==='trace'||e.type==='magic'){tone(784,.86,.11,.12);tone(1046,1.3,.07,.27)}
 }
 const setText=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t}
 function hud(){
  const p=s.p,b=s.boss,fight=Flow.arena(s),end=Flow.target(s)
  setText('place','第'+chapters[s.stage]+'章　'+stages[s.stage][0])
  setText('mem','拾忆　'+s.traces.length+' / 5')
  $('hearts').style.setProperty('--life',p.hp*10+'%')
  $('energy').style.width=p.energy+'%'
  $('energy').classList.toggle('full',p.energy>=100)
  $('travel').style.width=(fight?100*b.hp/b.max:100*s.progress/(end+1250))+'%'
  $('travel').classList.toggle('boss',fight)
  setText('bossbar',fight?stages[s.stage][1]+(b.awake?' · 逆潮':''):'')
  setText('narrate',s.textTime>0?s.notice:'')
  let hint=''
  if(!b.hp)hint='向右走，渡过灯门　→'
  else if(!s.stage&&p.x<530)hint='按住 D 或 → 向前跑'
  else if(!s.stage&&p.x<1010)hint='靠近纸鸢，按住连击'
  else if(!s.stage&&p.x<1510)hint='起跳越过断桥 · 空中可再跳一次'
  else if(!s.stage&&p.x<2370&&!s.traces.length)hint='跳上高台，拾取阿汐的记忆'
  else if(fight&&b.mode==='wind')hint=b.move==='star'?'离开红柱':b.move==='wave'?'跳过潮浪':'闪身避开'
  else if(p.energy>=100)hint='潮力已满 · 可释放潮涌'
  else if(!s.stage&&p.x<3250)hint='闪身可以穿过敌人的攻击'
  setText('cue',hint)
  buttons.magic.classList.toggle('ready',p.energy>=100)
  buttons.dodge.style.setProperty('--wait',(p.cool/.77*100)+'%')
 }
 function frame(now){
  const dt=last?Math.min(.09,(now-last)/1000):0;last=now
  if(!modal){
   acc+=dt
   while(acc>=step&&!s.done){
    const down=new Set(held.values())
    const input={left:down.has('left'),right:down.has('right'),attack:down.has('attack')||pressed.has('attack'),jump:pressed.has('jump'),dodge:pressed.has('dodge'),magic:pressed.has('magic')}
    Flow.tick(s,input,step,effect);pressed.clear();acc-=step
   }
   saveTimer+=dt
   if(saveTimer>=1.5||dirty||s.done){dirty=false;persist()}
   painter.paint(dt);hud()
   if(s.done){leaveRiver();showModal('riverEnd');return}
  }
  frameId=requestAnimationFrame(frame)
 }
 function resize(){painter.resize();painter.paint(0)}
 function pause(){
  clear();persist()
  if(!modal)showModal('riverPause')
 }
 function end(){persist();cancelAnimationFrame(frameId);painter.dispose();window.removeEventListener('resize',resize);document.body.classList.remove('inRiver')}
 river={s,setButton,pause,end,persist}
 window.addEventListener('resize',resize)
 syncMusic();frameId=requestAnimationFrame(frame)
}
function leaveRiver(){
 river.end();river=null;closeModal();draw();syncMusic()
}
document.addEventListener('keyup',e=>{if(river)river.setButton(e.code)})
window.addEventListener('blur',()=>river?.pause())
window.addEventListener('pagehide',()=>river?.persist())
document.addEventListener('visibilitychange',()=>{if(document.hidden)river?.pause()})
