// Weather has no access to the game's PRNG. A persistent sky survives HUD redraws.
function skyMarkup(stage){
 const particles=Array.from({length:[16,44,27,22,26][stage]},(_,i)=>{
  const a=(i*73+53)%101,b=(i*43+16)%97
  return '<i style="--x:'+a+'%;--y:'+b+'%;--d:'+((i%6)+5)+'s;--delay:-'+(b*.195)+'s;--r:'+(i%4+2)+'px"></i>'
 }).join('')
 return '<div class="sky" aria-hidden="true"><div class="vista"></div><div class="light"></div><div class="weather">'+particles+'</div></div>'
}
let layout
window.addEventListener('resize',()=>{layout=null})
function beforeAction(k,i){
 if(!layout&&opts.motion){
  // Read geometry before painting. A new hand never needs synchronous reflow.
  const field=scene.querySelector('.field')
  layout={cell:field.clientWidth/7,height:field.querySelector('.hero').offsetHeight,top:field.offsetTop,floor:field.clientHeight}
 }
 const b=g.b
 return {k,...layout,id:b.hand[i],link:k==='play'&&combo(b.hand[i]),act:b.ai.act,aim:b.ai.at,
  hp:g.hp,vital:b.hp,p:b.p,e:b.e,shield:b.guard,block:b.block,chest:b.chest,
  danger:b.danger.includes(b.p),awake:b.awake,turn:b.turn,arrows:b.arrows}
}
function pose(el,frames,duration){
 // Step between separately illustrated poses. Do not stretch or morph the character.
 const layer=document.createElement('div')
 layer.className='pose';el.append(layer);el.classList.add('acting')
 const keys=frames.map((n,i)=>({offset:i/frames.length,easing:'step-end',backgroundPosition:(n%4)*100/3+'% '+Math.floor(n/4)*50+'%'}))
 keys.push({...keys.at(-1),offset:1})
 layer.animate(keys,{duration,fill:'both'}).onfinish=()=>{layer.remove();el.classList.remove('acting')}
}
function paintFight(root,state){
 const b=g.b,k=state.k,id=state.id
 const change={hurt:Math.max(0,state.hp-g.hp),heal:Math.max(0,g.hp-state.hp),damage:Math.max(0,state.vital-b.hp),loot:state.chest>=0&&b.chest<0}
 battleSound(state,change)
 if(!opts.motion||!root)return
 const field=root.querySelector('.field'),hero=field.querySelector('.hero'),enemy=field.querySelector('.enemy')
 const cell=state.cell,H=state.height,wrap=document.createElement('div')
 wrap.className='spectacle';wrap.setAttribute('aria-hidden','true');field.append(wrap)
 const X=i=>(i+.5)*cell
 const me=X(b.p),them=X(b.e),h=H*.48
 function fx(cls,x,y,content,frames,ms,delay=0){
  const el=document.createElement('div')
  el.className=cls;el.style.left=x+'px';el.style.bottom=y+'px'
  el.innerHTML=content;wrap.append(el)
  el.animate(frames,{duration:ms,delay,fill:'both',easing:'ease-out'})
  return el
 }
 function number(x,t,style,delay=120,baseline=H*.83){
  if(x<cell||x>cell*6)x=Math.max(38,Math.min(x,7*cell-38))
  fx('popnum '+style,x,baseline,t,[
   {opacity:0,transform:'translate(-50%,12px) scale(.7)'},
   {opacity:1,transform:'translate(-50%,0) scale(1.1)',offset:.22},
   {opacity:1,transform:'translate(-50%,-9px)',offset:.68},
   {opacity:0,transform:'translate(-50%,-30px)'}],740,delay)
 }
 function ring(x,cls,delay=0){
  const el=fx('sigil '+cls,x,h,'<i></i>',[
   {opacity:0,transform:'translate(-50%,50%) scale(.5) rotate(-45deg)'},
   {opacity:.94,transform:'translate(-50%,50%) scale(.86) rotate(5deg)',offset:.32},
   {opacity:0,transform:'translate(-50%,50%) scale(1.2) rotate(28deg)'}],590,delay)
  el.style.width=H*.92+'px'
 }
 function trail(x,x2,cls,delay){
  const length=Math.min(108,Math.abs(x2-x)*.46),side=x2>x?1:-1
  const path=v=>'translateX('+((x2-x)*v)+'px) scaleX('+side+')'
  fx('streak '+cls,x-length/2,h,'',[{opacity:0,transform:path(0)},{opacity:1,transform:path(.25),offset:.22},{opacity:.95,transform:path(.9),offset:.78},{opacity:0,transform:path(1)}],180,delay).style.width=length+'px'
 }
 function burst(x,y,delay,cls){
  for(let j=0;j<13;j++){
   const angle=j*2.4,r=H*(.12+.41*((j*17)%13)/13)
   const d=v=>'translate('+Math.cos(angle)*r*v+'px,'+(Math.sin(angle)*r*v+25*v*v)+'px) rotate('+angle+'rad)'
   fx('fleck '+(j%2?cls:'gold'),x,y,'',[{opacity:1,transform:d(0)},{opacity:.7,transform:d(.6),offset:.4},{opacity:0,transform:d(1)}],270+j*14,delay)
  }
 }
 // Effects are drawn in local scene coordinates, independent of sprite resolution.
 function lightning(x){
  const height=Math.min(H*1.45,Math.max(55,state.top-h-78))
  const w=Math.min(144,cell*1.28)
  const bolt='M62 0 38 25 55 24 28 53 49 51 33 72 49 68 47 100'
  const fork='M42 36 67 45 61 50 89 65M37 61 19 73 23 76 8 91'
  const luminous='<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="'+w+'" height="'+height+'" stroke-linejoin="miter" fill="none"><path d="'+bolt+'" stroke="#526a97" stroke-width="5.5"/><path d="'+fork+'" stroke="#fffdf4" stroke-width="1.1"/><path d="'+bolt+'" stroke="white" stroke-width="2.2"/></svg>'
  fx('lightning',x-w/2,h,luminous,[{opacity:.15,clipPath:'inset(0 0 100% 0)'},{opacity:1,clipPath:'inset(0 0 0 0)',offset:.27},{opacity:.95,offset:.6},{opacity:0}],420,94)
 }
 function petals(x){
  for(let j=0;j<9;j++){
   const a=Math.PI*2*j/9,dx=H*.42*Math.cos(a)
   fx('petal',x,h*.36,'',[{opacity:0,transform:'translate(0,0)'},{opacity:1,offset:.26},{opacity:0,transform:'translate('+dx+'px,'+(-H*(.61+.35*Math.sin(a)))+'px) rotate('+(130+65*j)+'deg)'}],620+j*17,48)
  }
 }
 function crest(x,cls){
  const y=h*.82,w=Math.min(cell*1.55,172)
  const shape='<svg width="'+w+'" height="'+H*.7+'" viewBox="0 0 150 105" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 99Q24 12 121 6Q29 32 4 99ZM42 102Q79 33 149 26Q78 57 42 102Z" fill="currentColor" opacity=".9"/><path d="M18 98Q31 43 114 18M52 101Q90 51 141 43"/></svg>'
  fx('crest '+cls,x-w*.5,y*.35,shape,[{opacity:0,transform:'translate(-24px,31px)'},{opacity:1,offset:.3},{opacity:0,transform:'translate(23px,-28px)'}],380,82)
 }
 function move(el,delta){
  el.animate([{translate:delta*cell+'px 0'},{translate:delta*cell*.47+'px -5px',offset:.45},{translate:'0 0'}],{duration:260,easing:'ease-in-out'})
 }
 function recoil(el,dir){
  el.animate([{translate:'0 0'},{translate:dir*12+'px -2px',offset:.25,filter:'brightness(1.8)'},{translate:'0 0'}],{duration:238,delay:145})
 }
 if(k==='pass'){
  pose(enemy,[g.stage+7],360)
  if(state.e!==b.e)move(enemy,state.e-b.e)
  if(state.act===4)ring(them,'gold',60)
  else if(state.act===0){
   const target=X(state.aim)
   fx('comet',target,h,'',[{opacity:0,transform:'translateY(-180px)'},{opacity:1,transform:'translateY(0)',offset:.6},{opacity:0}],250)
   burst(target,h,150,'ember')
  }else if(state.act===6||state.act===9)ring(me,'ember',45)
  else if(change.hurt||state.shield)trail(them,me,'ember',10)
  if(change.hurt){pose(hero,[4,5,5],355);recoil(hero,-1);burst(me,h,150,'ember')}
  else if(state.shield){pose(hero,[4],360);ring(me,'jade',110)}
  if(g.phase==='fight'){
   root.querySelectorAll('.hand .card').forEach((el,j)=>el.animate([{opacity:.48,translate:'0 13px'},{opacity:1,translate:'0 0'}],{duration:210,delay:j*36,fill:'backwards'}))
  }
 }else if(k==='far'||k==='play'||k==='melee'){
  if(k==='play'&&id===3)lightning(them)
  if(k==='play'&&[4,8,18].includes(id))petals(me)
  if(k==='play'&&[0,11,19].includes(id))crest(them,'jade')
  if(k==='melee'||id===7&&k==='play'){
   pose(hero,[0,1,1,0],335);crest(them,'gold')
   hero.animate([{translate:'0 0'},{translate:Math.min(cell*.52,100)+'px -2px',offset:.42},{translate:'0 0'}],{duration:334,easing:'ease-in-out'})
  }else if(k==='far'||cards[id]?.[5]){
   pose(hero,k==='far'?[3,3]:[2,3,3],326)
   trail(me,them,state.link?'gold':'jade',65)
   if(state.link)ring(them,'gold',112)
  }else{
   pose(hero,b.guard>state.shield?[4,4]:[2,3],365)
   ring(me,change.heal?'jade':'gold')
  }
  if(b.guard>state.shield)number(me,'盾 +'+(b.guard-state.shield),'protection',100,change.heal?H*.42:H*.83)
  if(change.damage||b.block<state.block)burst(them,h,166,'jade')
  if(state.link){
   fx('linked-name',cell*3.5,state.floor+6,'连携　'+cards[id][0],[{opacity:0,translate:'-50% 8px'},{opacity:1,translate:'-50% 0',offset:.24},{opacity:1,offset:.74},{opacity:0,translate:'-50% -8px'}],770)
  }
 }else if(state.p!==b.p){
  pose(hero,[0,6,6,0],264);move(hero,state.p-b.p)
  if(change.loot){burst(me,H*.22,143,'gold');number(me,'拾取','protection',116)}
 }
 if(change.hurt)number(me,'−'+change.hurt,'loss')
 if(change.heal)number(me,'+'+change.heal,'gain',230)
 if(change.damage){recoil(enemy,1);number(them,'−'+change.damage,'loss')}
 else if(state.block>b.block&&k!=='pass')number(them,'格挡','protection')
 if(!state.awake&&b.awake){ring(them,'ember',170);tone(73,2,.18)}
 // Only retain the effects, not all actors of an obsolete turn.
 wrap.animate([{opacity:1},{opacity:1}],1050).onfinish=()=>wrap.remove()
}
function refreshScreen(){
 const fight=!home&&g.phase==='fight'
 if(!fight)layout=null
 const prev=scene.querySelector('.battle')
 if(fight&&prev?.classList.contains('stage'+g.stage)){
  // Retain the panorama and weather timeline across actions.
  const old=prev.querySelector('.spectacle')
  if(old)old.remove()
  const fresh=document.createElement('template')
  fresh.innerHTML=fightView(false)
  for(const part of ['.arena','.board'])prev.querySelector(part).replaceWith(fresh.content.querySelector(part))
 }else scene.innerHTML=home?front():({rune:runeView,fork:forkView,tale:taleView,story:storyView,fight:fightView,reward:rewardView,market:marketView,verdict:lastView,end:lastView})[g.phase]()
 document.body.classList.toggle('fighting',fight)
 if(fight)scene.firstElementChild.classList.toggle('eclipse',!!g.b.awake)
 if(track!==trackId())syncMusic()
}
