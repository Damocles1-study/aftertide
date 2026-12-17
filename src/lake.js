let lake=null
function lakeGuide(){
 return '<p>四位同行者被潮影困住了。击破各处的守卫，解开湖心天衡台的封印。金色箭头指向最近的救援点，红色区域是敌人即将出手的位置。</p>'+
 line('WASD / 方向键','八向移动，或按住水面拖动。点敌人会追击。')+
 line('J · 叠浪','按住三连击，第三击发出气浪。近身命中缩短大招冷却。')+
 line('K / 空格 · 掠影','沿移动方向闪身穿敌。瞬避攻击可立即重置大招。')+
 line('L · 归潮','卷入周围潮影，震退并消除飞来的潮火。开局即可使用。')+
 line('Q · 唤援','同伴自动出手。归潮期间及爆发后 1.5 秒内按 Q 可合击，Tab 换人。')+
 line('M · 全图','点地图可寻路。金点救人，白菱进港，青点拾珠，红点迎战。')+
 line('E · 入港','靠近渡口进镇，镇中按 X 回湖。离开城镇期间，生产与潮汐暂停。')+
 '<p>芦舟点灯恢复生命，净尘定身群敌，石匠闪至目标重击，绛衣放出环形花阵。获救后每人增加两点本港情谊，灵珠每颗提升 6% 伤害。力竭会在上个救援点或渡口醒来。</p>'
}
function startLake(fromPort=false){
 const root=portSave=Sea.init(portSave||Town.create())
 const {docks,sites,dist,closest,goal}=Reach
 const s=root.sea.reach??=Reach.create(),p=s.p
 if(fromPort)Reach.dock(s,root.city)
 s.beacons=Math.min(5,completed())
 const skills=['attack','dash','burst','assist']
 const glyphs=['M3 7Q13 1 21 6Q12 5 3 13Q12 8 21 10Q12 11 5 19Q12 14 20 15','M3 16 15 4l-3 7h9L8 21l4-7ZM2 9h4M1 12h3','M2 16C13 20 8 1 22 5Q13 7 18 14Q14 10 12 15T2 16ZM5 20Q17 22 22 15','M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z']
 const controls=skills.map((k,i)=>'<button data-skill="'+k+'"><svg viewBox="0 0 24 24"><path d="'+glyphs[i]+'"/></svg><b>'+['叠浪','掠影','归潮','唤援'][i]+'</b><kbd>'+'JKLQ'[i]+'</kbd><em></em></button>').join('')
 document.body.classList.add('onLake');$('bar').innerHTML=''
 scene.innerHTML='<section class="lake"><canvas id="water"></canvas><div class="lStatus"><div class="profile"></div><div><b>闻砚</b><span id="lHealth"></span><div class="lTrack"><i id="lLife"></i></div><small id="lRescue"></small></div></div>'+
 '<div class="lRight">'+circle('pauseLake','menu','暂停 · Esc')+'<button data-a="mapLake"><canvas id="lMini" width="360" height="240"></canvas><span>全图　M</span></button></div>'+
 '<div id="lTask"></div><div id="lChain"></div><div id="lNotice"></div><div id="lHint"></div><div id="lStick"><i></i></div>'+
 '<div class="lSkill">'+controls+'</div>'+btn('allyLake','','lAlly')+btn('dockLake','','lDock')+
 '<div id="lMap" hidden><div><header><b>四港水域</b>'+circle('mapLake','close','收起全图')+'</header><canvas width="1536" height="1024"></canvas><div>点选目的地自动前往　·　金点救援　白菱入港　青点灵珠</div></div></div></section>'
 const water=$('water'),painter=lakePainter(water,s),map=$('lMap'),chart=map.querySelector('canvas')
 scene.querySelector('.profile').style.setProperty('--lake-hero',painter.hero)
 const buttons=[...scene.querySelectorAll('[data-skill]')],dockButton=scene.querySelector('.lDock'),allyButton=scene.querySelector('.lAlly')
 const held=new Map(),pressed=new Set()
 let path=[],target=null,stick=null,frameId,last=0,lag=0,saveTime=0,mini=0,message='',until=0,dirty=false,queued={},track=0
 const put=(el,t)=>{if(el.textContent!==t)el.textContent=t}
 function tell(str,d=2.6){message=str;until=s.t+d}
 function persist(){save(Town.slot,root);saveTime=0;dirty=false}
 function reset(){path=[];target=null}
 function clear(){held.clear();pressed.clear();stick=null;$('lStick').style.display='none';queued={}}
 function pause(){
  clear();persist()
  if(!modal){map.hidden=true;showModal('lakePause')}
 }
 function end(){
  cancelAnimationFrame(frameId);window.removeEventListener('resize',resize)
  painter.dispose()
  scene.querySelectorAll('canvas').forEach(surface=>surface.width=0)
  clear();persist();lake=null;document.body.classList.remove('onLake');closeModal()
 }
 function action(k){
  if(k==='pauseLake')return pause()
  if(k==='helpLake')return showModal('lakeHelp')
  if(k==='leaveLake'){end();draw();syncMusic();return}
  if(k==='againLake'&&s.won){
   end();root.sea.reach=Reach.create(s.round+1);startLake();return
  }
  if(k==='mapLake'){
   clear();map.hidden=!map.hidden
   if(!map.hidden){painter.map(chart,true);persist()}
   return
  }
  if(modal||!map.hidden||s.down)return
  if(k==='allyLake'&&s.ally){
   const i=s.cleared[(s.cleared.indexOf(s.ally.i)+1)%s.cleared.length]
   Reach.switchAlly(s,i);tell(sites[i].name+' · '+sites[i].call);dirty=true
  }
  if(k==='dockLake'){
   const a=closest(p,docks,160)
   if(!a)return tell('靠近地图上的白色渡口即可进镇')
   if(root.activity||root.sea.trip||root.job){
    end();townStart();toast('先继续上次的航程或工作，完成后按 X 回湖');return
   }
   const i=docks.indexOf(a)
   if(i!==root.city&&Sea.depart(root,i))Sea.arrive(root)
   delete root.to;Object.assign(root.p,{x:813,y:635,moving:false})
   end();townStart()
  }
 }
 const keys={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyJ:'attack',KeyK:'dash',Space:'dash',ShiftLeft:'dash',ShiftRight:'dash',KeyL:'burst',KeyQ:'assist'}
 function down(id,k){
  if(modal||!map.hidden||s.down)return
  if(!skills.includes(k))reset()
  if(k==='assist'&&!s.ally)return tell('击败潮影，先救出一位同伴')
  if(k==='assist'&&s.ally.i===2&&!closest(p,s.enemies.filter(n=>Reach.awake(s,n)),555))return tell('靠近潮影再召唤石匠')
  s.ready=true;held.set(id,k);pressed.add(k)
  if(skills.includes(k))queued[k]=s.t+.26
 }
 function keydown(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.code
  if(k==='Escape'){e.preventDefault();if(!e.repeat){if(modal)closeModal();else if(!map.hidden)action('mapLake');else pause()}return}
  if(modal)return
  const fn={Tab:'allyLake',KeyM:'mapLake',KeyE:'dockLake'}[k]
  if(!fn&&!keys[k])return
  e.preventDefault();if(!e.repeat){if(fn)action(fn);else down(k,keys[k])}
 }
 buttons.forEach(b=>{
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId,b.dataset.skill)}
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>held.delete(e.pointerId)
  b.oncontextmenu=e=>e.preventDefault()
 })
 function go(a){reset();path=Reach.route(p,a);s.ready=true}
 chart.onclick=e=>{
  const r=chart.getBoundingClientRect()
  go({x:(e.clientX-r.left)/r.width*Reach.W,y:(e.clientY-r.top)/r.height*Reach.H});action('mapLake')
 }
 map.onclick=e=>{if(e.target===map)action('mapLake')}
 water.onpointerdown=e=>{
  if(modal||s.down||stick)return
  water.setPointerCapture(e.pointerId)
  stick={id:e.pointerId,x:e.clientX,y:e.clientY,u:0,v:0}
  const a=painter.world(e.clientX,e.clientY)
  const n=closest({x:a.x,y:a.y+58},s.enemies.filter(n=>Reach.awake(s,n)),80)
  if(n){target=n;path=[];s.ready=true}
  else go(a)
 }
 water.onpointermove=e=>{
  if(stick?.id!==e.pointerId)return
  const dx=e.clientX-stick.x,dy=e.clientY-stick.y,d=Math.hypot(dx,dy)
  if(d<7&&!stick.active)return
  reset();stick.active=true;stick.u=d<7?0:dx;stick.v=d<7?0:dy
  const el=$('lStick'),scale=Math.min(1,38/(d||1))
  Object.assign(el.style,{display:'block',left:stick.x+'px',top:stick.y+'px'})
  el.firstChild.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
 }
 water.onpointerup=water.onpointercancel=water.onlostpointercapture=e=>{
  if(stick?.id===e.pointerId){stick=null;$('lStick').style.display='none'}
 }
 function effect(k,a,v){
  painter.fx(k,a,v)
  const fx={swing:[256+p.combo*88,.12,.065],hit:[127,.17,.09],boom:[81,1,.23],gather:[447,.55,.09],hurt:[69,.39,.18],dash:[294,.19,.07],evade:[988,.5,.13],assist:[784,.48,.11],rescue:[660,.8,.15],win:[494,1.3,.19],warn:[175,.23,.055],pearl:[1175,.38,.1]}
  if(fx[k])tone(...fx[k])
  if(opts.sound&&ac&&['swing','dash','boom','gather','strike'].includes(k)){
   const up=k==='gather'
   oscillator(fxBus,up?95:490,ac.currentTime,up?.46:k==='boom'?.72:.23,.1,.012,up?890:54,'triangle')
  }
  if(k==='rescue'){
   const city=Sea.city(root,v),n=city.people[a.resident]
   n.bond=Math.min(5,n.bond+2);root.p.bag[v%3]+=2
   Town.report(city,'你在湖上救出了'+n.name+'，带回两份'+Town.goods[v%3]+'。')
   tell(a.name+'加入战斗　·　Q '+a.skill,3.6)
  }
  if(k==='assist'){tell(sites[v].name+'　「'+sites[v].call+'」',1.7);dirty=true}
  if(k==='link'){tone(1318,.48,.094);tone(988,.39,.09,.16)}
  if(k==='pearl')tell('灵珠入体　·　伤害 +'+s.pearls*6+'%')
  if(k==='win'){
   tell('四港潮平　·　天衡台已解封',6)
   for(let i=0;i<4;i++){
    const city=Sea.city(root,i)
    city.store=city.store.map((m,j)=>Math.max(m,city.need[j]))
    Town.report(city,'司潮使退去，四港义仓已补齐。',true)
   }
  }
  if(['win','rescue','boom','pearl','revive','down'].includes(k))dirty=true
  if(k==='down'){clear();reset()}
  if(['win','rescue','boom'].includes(k)){tone(659,.66,.09,.1);tone(988,.8,.07,.21)}
 }
 function step(dt){
  const on=new Set([...held.values(),...pressed])
  const input={x:+on.has('right')-on.has('left'),y:+on.has('down')-on.has('up')}
  if(stick?.active){input.x=stick.u;input.y=stick.v}
  if(target&&!target.hp)target=null
  while(path.length&&dist(p,path[0])<11)path.shift()
  const next=target||path[0]
  if(next){
   if(!target||dist(p,target)>129){input.x=next.x-p.x;input.y=next.y-p.y}
   if(target&&dist(p,target)<220)input.attack=true
  }
  skills.forEach((k,i)=>{
   if(queued[k]>s.t||!i&&on.has(k))input[k]=true
  })
  const prev=p.cd
  Reach.tick(s,input,dt,effect)
  skills.forEach((k,i)=>{if(p.cd[i]>prev[i])delete queued[k]})
  pressed.clear()
 }
 function hud(){
  put($('lHealth'),p.hp+' / 100')
  $('lLife').style.width=p.hp+'%'
  put($('lRescue'),'救援 '+s.cleared.length+'/4　·　灵珠 '+s.pearls+'/6')
  const a=goal(s),boss=s.enemies.find(n=>n.type===3)
  const region=sites.indexOf(closest(p,sites))
  if(region!==track){track=region;lake.track=track;syncMusic()}
  const title=region===4?'天衡台':Sea.ports[region].name+'外湖'
  put($('lTask'),s.won?'四港潮平　·　第 '+s.round+' 轮':s.cleared.length===4?'司潮使　'+(boss.hp<boss.max*.5?'逆潮　':'')+Math.ceil(boss.hp)+' / '+Math.ceil(boss.max):title+'　/　救出'+a.name)
  put($('lChain'),s.streak>=2?s.streak+' 连击':'')
  put($('lNotice'),s.down?'力竭　·　归灯重生':s.t<until?message:'')
  const at=closest(p,docks,160)
  dockButton.hidden=!at
  if(at)put(dockButton,'E　进入'+Sea.ports[docks.indexOf(at)].name)
  allyButton.hidden=!s.ally
  if(s.ally)put(allyButton,sites[s.ally.i].name+(s.cleared.length>1?'　⇥ 换人':'　同行'))
  put($('lHint'),!s.ready?'WASD 移动　·　L 卷起潮影　·　按住 J 连击':s.won?'靠近白色渡口入港　·　菜单可再战':path.length?'寻路中　·　移动可取消':s.t<until?'':s.cleared.length?'M 全图寻路　·　L 接 Q 合击':'WASD 踏水　·　点敌人追击　·　K 闪身')
  buttons.forEach((b,i)=>{
   const t=p.cd[i]
   b.classList.toggle('cool',!!t&&i>0)
   b.classList.toggle('lit',i===2&&!t)
   b.classList.toggle('locked',i===3&&!s.ally)
   put(b.lastChild,t&&i?t.toFixed(1):'')
   if(i===3&&s.ally){
    const link=!!(s.link||p.burst)&&!t
    b.classList.toggle('lit',link);put(b.querySelector('b'),link?'合击':sites[s.ally.i].skill)
   }
  })
 }
 function frame(now){
  const dt=last?Math.min(.1,Math.max(0,(now-last)/1000)):0;last=now
  if(!modal&&map.hidden){
   lag+=dt;saveTime+=dt;mini-=dt
   while(lag>=1/60){step(1/60);lag-=1/60}
   painter.paint(dt,path);hud()
   if(mini<=0){painter.map($('lMini'),false);mini=.11}
   if(dirty||saveTime>1.5)persist()
  }
  frameId=requestAnimationFrame(frame)
 }
 function resize(){painter.resize();painter.paint(0,path)}
 lake={s,track,action,keydown,keyup:k=>held.delete(k),persist,pause}
 window.addEventListener('resize',resize)
 syncMusic();persist();hud();frameId=requestAnimationFrame(frame)
}
document.addEventListener('keyup',e=>lake?.keyup(e.code))
window.addEventListener('blur',()=>lake?.pause())
window.addEventListener('pagehide',()=>lake?.persist())
document.addEventListener('visibilitychange',()=>{if(document.hidden)lake?.pause()})
