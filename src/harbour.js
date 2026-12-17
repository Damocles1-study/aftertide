let harbour=null,portSave=read(Town.slot,null)
const townGuide=()=>'<h3>四港行舟</h3><p>按 G 或点「航图」，可以免费往返四港。雾渡垂钓、沉钟寺听钟、白盐港引水晒盐、无面市竞拍。按 R 可自动走到当地场地。集齐四纹，之后航程减半。</p><p>行囊和银两随身带走，好友和义仓留在各港。各地居民同时生产与交易。选择「捎货」会把两份指定物资送到目的港义仓，抵达时结算酬银。结交本地好友可托付一条互助航线。每 27 秒从余量充足的市集运一份物资，接收港的镇库按原价买入补仓。</p><h3>雾渡往事</h3>'+
 '<p>你是刻版师闻砚。阿汐和小满还在海的另一头。帮镇子备齐物资度过两次潮，再结交三位好友。潮退时芦舟就会去接人。</p>'+
 line('移动','WASD、方向键，或点地面走过去')+line('找人或店铺','点名字自动走近，Tab 切换附近目标')+
 line('随身物品','按 1 米、2 木、3 药，或点上方行囊')+line('就近办事','E、F 对应下方两项，或直接点按')+
 '<h3>人情与生计</h3><p>点居民会一路跟随。每潮可与每人攀谈和赠礼各一次。送对方正缺的货，情谊加二。三点结交后，好友会优先给义仓送货，生产者也会给你折扣。再按 F 可以托付好友改为经商。民心低于 40 时，救急优先。</p>'+
 '<p>粮庄、木坊、药庐可做工换货。店里在等货时可以自己帮工。灯市有买卖差价，存量低时价格上涨。渡口可和外埠通商。义仓接受捐助，备齐后多余物资留到下一潮。</p>'+
 '<small>每潮 120 秒。缺货会降低民心，低于 40 时基础产量减半，商人也会驰援。空格暂停，Esc 打开菜单。切到后台自动暂停，港口印记可为航图增加木料。</small>'
function almanac(s){
 const {goods,price,places,locals}=Town,port=Sea.ports[s.city]
 const find=(id,a,b)=>choice('locate:'+id,a,b)
 return '<p>'+(s.city?port.game+' · '+port.about:s.saved?'阿汐和小满已归来。你仍可以继续经营镇子。':'接回阿汐　·　满仓度潮 '+Math.min(s.protected,2)+'/2　好友 '+Math.min(Town.friends(s),3)+'/3')+'</p>'+
 '<h3>访友</h3>'+s.people.map((n,i)=>find(n.id,n.name+'　'+(n.bond>=3?'好友':'相识')+' '+n.bond+'/5',n.task+' · 去'+(n.dest===3?s.market:places[n.dest].name)+'　需'+goods[n.fav]+'　'+(n.bond>=3?n.trade?'经商优先':'送仓优先':n.given===s.day?'已赠礼':'可赠礼')+'　'+(n.bond>=3?n.story||locals[i][3]:''))).join('')+
 '<h3>物价与去处</h3>'+goods.map((g,k)=>find(k,places[k].name+' · '+g,s.market+'存 '+s.stock[k]+'　买 '+price(s,k)+' 银　卖 '+(price(s,k)-1)+' 银')).join('')+
 find(3,s.market+' · 买卖','镇库 '+s.money+' 银')+find(4,'义仓 · 救济','累计捐助 '+s.delivered+' 份')+find(5,'渡口 · 通商','外埠 '+s.port+' 银')+
 '<h3>近事</h3>'+s.log.slice(0,24).map(e=>line('第 '+e.day+' 潮',e.msg)).join('')
}
function townStart(){
 if(harbour)return
 const s=Sea.init(portSave||Town.create()),p=s.p
 portSave=s
 const {places,get,dist,goods,offer}=Town
 scene.innerHTML='<section class="town"><canvas aria-label="四港行舟"></canvas>'+
 '<div class="tTop"><div class="townTime"><b id="tDay"></b><small id="tMood"></small></div>'+
 '<div class="townBag"><strong id="tMoney"></strong>'+goods.map((g,i)=>btn('itemTown:'+i,'','bagItem')).join('')+'</div>'+
 '<div class="tTools">'+btn('chartTown',icon('boat',17)+'航图','chartKey')+btn('speedTown','1×')+btn('holdTown','Ⅱ','',true,'暂停时间')+btn('ledgerTown',icon('book',18)+'镇志')+circle('pauseTown','menu','菜单')+'</div></div>'+
 '<div class="tStock"><b id="tNeed"></b><span id="tGoal"></span></div>'+
 '<div id="localBar">'+btn('lakeTown','踏浪出港　X','localKey lakeKey')+''+btn('visitTown','','localKey')+'<small id="markCount"></small></div><div id="shoreOverlay" hidden></div>'+
 '<div class="tBottom"><div id="tNews"></div><div id="tActions"></div></div></section>'
 document.body.classList.add('inTown');$('bar').innerHTML=''
 const canvas=scene.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
 let bg
 const people=new Image(),run=new Image()
 const panel=$('shoreOverlay'),game=localPlay(s,panel,persist)
 function setPort(){
  backdrop=null
  bg=new Image()
  bg.src=shoreImages[s.city]
  scene.querySelector('.town').dataset.port=s.city
  scene.querySelector('[data-a=visitTown]').innerHTML=icon('spark',16)+Sea.ports[s.city].game+'　<kbd>R</kbd>'
  syncMusic()
 }
 function overlay(){
  panel.hidden=!s.activity&&!s.sea.trip
  if(s.activity)game.display()
  else panel.innerHTML=s.sea.trip?crossingView(s):''
 }
 function sheet(image,cls){
  const el=document.createElement('div');el.className=cls;scene.append(el)
  image.src=getComputedStyle(el).backgroundImage.slice(5,-2);el.remove()
 }
 sheet(people,'actor');sheet(run,'runner')
 let backdrop, W,H,z,ox,oy,scale,focus=null,near=null,paused=false,last=0,frameId,elapsed=0,clock=0,actions='',targets=[],lag=0
 let visiting=false
 const held=new Set()
 const labels=[[288,511],[301,269],[1302,269],[1333,510],[800,216],[811,737]]
 function resize(){
  backdrop=null;W=canvas.clientWidth;H=canvas.clientHeight;scale=Math.min(2,devicePixelRatio||1,1536/W,1024/H)
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
  z=Math.min(W/1250,H/780)
  ox=(W-1600*z)/2;oy=(H-900*z)/2
  if(W/H<1.1){z=Math.min(W/1060,H/865);ox=(W-1600*z)/2;oy=(H-900*z)/2}
  paint()
 }
 function persist(){save(Town.slot,s);elapsed=0}
 function soundAt(freq){tone(freq,.21,.07)}
 function stoppage(){held.clear();game.clear();p.moving=false;persist()}
 function pause(type='townPause'){stoppage();if(!modal||modal==='townPause')showModal(type)}
 function locate(id){
  visiting=false;focus=id;s.to={id}
  if(modal)closeModal()
  paused=false;held.clear();soundAt(440)
 }
 function nearby(){return [...places,...s.people].filter(n=>dist(n,p)<=116).sort((a,b)=>dist(a,p)-dist(b,p))}
 function updateTarget(){
  const close=nearby()
  if(focus!=null&&dist(get(s,focus),p)<=116)near=focus
  else if(focus!=null&&s.to)near=null
  else{near=close[0]?.id??null;focus=null}
 }
 function action(k,i){
  if(k==='chartTown'){if(s.job)return toast('帮工完成后即可出航');return pause('townChart')}
  if(k==='linkTown'){
   if(Sea.link(s,i)){persist();showModal('townChart');soundAt(660)}
   return
  }
  if(k==='sailTown'||k==='cargoTown'){
   if(!Sea.depart(s,i,k==='cargoTown'))return toast('请先完成手头的工作或检查行囊')
   closeModal();held.clear();visiting=false;focus=near=null;paused=false
   overlay();persist();tone(330,.65,.09);return
  }
  if(k==='visitTown'){if(s.job)return toast('请先完成帮工');locate(Sea.ports[s.city].at);visiting=true;return}
  if(k==='strikeTown')return game.strike(i)
  if(k==='stopTown'||k==='againTown'){
   game.clear();delete s.activity
   if(k==='againTown')Sea.begin(s)
   overlay();persist();return
  }
  if(k==='locate'){locate(i);return}
  if(k==='lakeTown'&&(s.sea.trip||s.activity||s.job))return toast('请先完成当前活动或工作')
  if(k==='leaveTown'||k==='lakeTown'){
   stoppage();cancelAnimationFrame(frameId);window.removeEventListener('resize',resize)
   canvas.width=0;if(backdrop)backdrop.width=0
   for(const image of [bg,people,run])image.removeAttribute('src')
   harbour=null;document.body.classList.remove('inTown');closeModal();if(k==='lakeTown')startLake(true);else{draw();syncMusic()}return
  }
  if(k==='pauseTown')return pause()
  if(k==='ledgerTown')return pause('townLedger')
  if(k==='itemTown')s.selected=i
  if(k==='speedTown'){s.speed=s.speed===1?2:s.speed===2?4:1;persist()}
  if(k==='holdTown'){paused=!paused;stoppage()}
  if(k==='doTown'){
   if(near==null||paused)return
   const op=offer(s,near)[i]
   if(!op||!Town.act(s,near,op.key))return
   if(near>=6)focus=near
   persist();soundAt(740)
  }
  hud()
 }
 const movement={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyS:'down',ArrowDown:'down',KeyW:'up',ArrowUp:'up'}
 function keydown(e){
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const k=e.code
  if(modal==='townChart'&&k==='KeyG'){if(!e.repeat)closeModal();return}
  if(k==='Escape'){e.preventDefault();if(!e.repeat){if(modal)closeModal();else if(s.activity)action('stopTown');else pause()}return}
  if(modal)return
  if(s.sea.trip)return
  if(s.activity)return game.down(e)
  if(k==='KeyX'&&!e.repeat)return action('lakeTown')
  if(k==='KeyG'||k==='KeyR'){if(!e.repeat)action(k==='KeyG'?'chartTown':'visitTown');return}
  if(movement[k]){
   e.preventDefault()
   if(!paused&&!e.repeat){visiting=false;focus=null;delete s.to;held.add(k)}
   return
  }
  if(!['KeyE','KeyF','Digit1','Digit2','Digit3','KeyM','Tab','Space'].includes(k))return
  e.preventDefault();if(e.repeat)return
  if(k==='Space')action('holdTown')
  if(k==='KeyM')pause('townLedger')
  if(k==='KeyE'||k==='KeyF')action('doTown',Number(k==='KeyF'))
  if(k.startsWith('Digit'))action('itemTown',Number(k[5])-1)
  if(k==='Tab'){
   visiting=false;delete s.to
   const arr=nearby().map(n=>n.id)
   if(arr.length)focus=arr[(arr.indexOf(near)+1)%arr.length]
  }
 }
 function paint(){
  if(!W||!H)return
  c.setTransform(scale,0,0,scale,0,0)
  c.fillStyle='#312920';c.fillRect(0,0,W,H)
  const bw=1600*z,bh=900*z
  if(bg.complete&&bg.naturalWidth){
   if(!backdrop){
    backdrop=document.createElement('canvas')
    backdrop.width=canvas.width;backdrop.height=canvas.height
    const ink=backdrop.getContext('2d')
    ink.scale(scale,scale)
    if(ox>0||oy>0){
     const fit=Math.max(W/1600,H/900)*1.14
     ink.save();ink.filter='blur(12px)';ink.drawImage(bg,W/2-800*fit,H/2-450*fit,1600*fit,900*fit);ink.restore()
     ink.fillStyle='#21160bd9';ink.fillRect(0,0,W,H)
    }
    ink.drawImage(bg,ox,oy,bw,bh)
   }
   c.drawImage(backdrop,0,0,W,H)
  }
  c.save();c.translate(ox,oy);c.scale(z,z)
  const dusk=Math.max(0,(s.time-83)/37)
  if(dusk){c.fillStyle='rgba(42,53,93,'+dusk*.35+')';c.fillRect(0,0,1600,900)}
  const flood=Math.max(dusk,s.day>1?1-s.time/7:0)
  if(flood>0){
   const water=794-95*flood
   c.beginPath();c.moveTo(0,900)
   for(let x=0;x<=1600;x+=10)c.lineTo(x,water+5*Math.sin(clock*3+x*.05)+Math.abs(x-800)*.07)
   c.lineTo(1600,900);c.closePath()
   c.fillStyle='rgba(20,78,77,'+flood*.55+')';c.fill()
   c.strokeStyle='rgba(255,246,215,'+flood*.8+')';c.lineWidth=3;c.stroke()
   for(const [x,y] of [[700,674],[988,677],[1243,405],[670,151],[927,154]]){
    const a=c.createRadialGradient(x,y,0,x,y,80)
    a.addColorStop(0,'rgba(255,179,53,'+flood*.85+')');a.addColorStop(1,'rgba(255,148,18,0)')
    c.fillStyle=a;c.fillRect(x-80,y-80,160,160)
   }
  }
  if(opts.motion){
   for(let i=0;i<44;i++){
    const x=(i*281+clock*32)%1600,y=773+Math.sin(i+clock*1.4)*7+i%8*16
    c.fillStyle='#fff6d688';c.fillRect(x,y,12+i%19,1.7)
    if(i%2)continue
    c.fillStyle=['#b3311d96','#ffffffdc','#fbe4b39c','#ffbd61bf'][s.city];c.beginPath();c.ellipse(1600-x,(clock*43+71*i)%860,5,2,Math.cos(clock+i),0,Math.PI*2);c.fill()
   }
  }
  c.restore()
  targets=[]
  const occupied=[]
  function tag(id,x,y,text,col,small=false){
   const size=Math.max(small?11:12,Math.min(20,z*(small?15:20)))
   c.font='bold '+size+'px "Songti SC",serif';c.textAlign='center';c.textBaseline='middle'
   const w=c.measureText(text).width+size*1.25,h=size*1.68
   let a=Math.min(W-w-4,Math.max(4,ox+x*z-w/2)),b=oy+y*z-h/2
   const original=b
   for(let j=0;j<7&&occupied.some(r=>a<r.a+r.w+2&&a+w+2>r.a&&b<r.b+r.h+2&&b+h+2>r.b);j++)b-=h+3
   if(b<Math.max(58,H*.12))b=original+h+3
   if(Math.abs(original-b)>3){
    c.beginPath();c.moveTo(a+w/2,original);c.lineTo(a+w/2,b+h/2);c.strokeStyle='#382310aa';c.stroke()
   }
   occupied.push({a,b,w,h})
   c.beginPath();c.roundRect(a,b,w,h,small?h/2:4)
   c.fillStyle=col;c.fill();c.lineWidth=1;c.strokeStyle='#fadd9bd9';c.stroke()
   c.fillStyle='#fff7dc';c.fillText(text,a+w/2,b+h/2+1)
   if(id!=null)targets.push({id,x:a-3,y:b-4,w:w+6,h:h+8,tag:true})
  }
  const chosen=focus??near
  for(const loc of places){
   const lit=chosen===loc.id
   let [x,y]=labels[loc.id]
   if(loc.id===5){x=953;y=691}
   tag(loc.id,x,y,loc.id===3&&s.city?s.market+' · '+Sea.ports[s.city].short:loc.id===5?'渡口 · 出航':loc.name,lit?'#a63720':'#30271cec')
   const cx=ox+z*loc.x,cy=oy+z*loc.y,r=Math.max(4,z*7)
   c.save();c.translate(cx,cy);c.rotate(Math.PI/4);c.fillStyle=lit?'#c7371f':'#794423';c.strokeStyle='#ffdf99'
   c.fillRect(-r,-r,2*r,2*r);c.lineWidth=2;c.strokeRect(-r,-r,2*r,2*r);c.restore()
  }
  if(s.to||focus!=null){
   const dest=focus==null?s.to:get(s,focus)
   c.beginPath();c.moveTo(ox+z*p.x,oy+z*p.y);c.lineTo(ox+z*dest.x,oy+z*dest.y)
   c.lineWidth=2.5;c.strokeStyle='#a73823ca';c.setLineDash([4,6]);c.stroke();c.setLineDash([])
  }
  const actors=[...s.people,p].sort((a,b)=>a.y-b.y)
  const rows=[]
  for(const n of actors){
   const me=n===p,id=n.id,lit=id===chosen,x=ox+z*n.x,y=oy+z*n.y
   const q=Math.max(42,z*(me?111:98))*(.9+(n.y-300)/2500)
   c.save();c.translate(x,y);c.scale(n.dir,1)
   c.beginPath();c.ellipse(0,0,q*.36,q*.09,0,0,Math.PI*2);c.fillStyle='#371f1959';c.fill()
   if(me||lit){c.lineWidth=2.6;c.strokeStyle=me?'#b43322':'#185549';c.stroke()}
   if(!me&&n.moving&&opts.motion)c.rotate(Math.sin(n.stride/12)*.046)
   const lift=n.moving?Math.abs(Math.sin(n.stride/13))*q*.043:0
   if(people.naturalWidth){
    if(me&&n.moving&&run.naturalWidth){
     const k=Math.floor(n.stride/16)%8,m=run.width/4
     c.drawImage(run,k%4*m+4,Math.floor(k/4)*m+3,m-9,m-6,-q*.6,-q*.94,q,q)
    }else{
     const f=me?0:[2,3,4,5,1][(id-6+s.city)%5],m=people.width/3
     c.drawImage(people,f%3*m+6,Math.floor(f/3)*m+6,m-12,m-14,-q*(me?.67:.55),-q*.99-lift,q,q)
    }
   }
   c.restore()
   if(!me)targets.push({id,x:x-q*.4,y:y-q,w:q*.8,h:q})
   rows.push([id,n.x,n.y-(q*1.14+4)/z,me?'闻砚':n.name+(n.bond>=3?' ✦':'')+(W>760?' · '+n.task:''),me?'#a82f1c':lit?'#195846':'#312721e6',true])
  }
  for(const row of rows)tag(...row)
 }
 const set=(el,str)=>{if(el.textContent!==str)el.textContent=str}
 function hud(){
  updateTarget()
  set($('tDay'),Sea.ports[s.city].name+'　·　第 '+s.day+' 潮')
  set($('markCount'),Sea.goal(s))
  set($('tMood'),'民心 '+s.mood+'　'+(paused?'已暂停':Math.ceil(Town.period-s.time)+' 秒后涨潮'))
  set($('tMoney'),p.cash+' 银')
  scene.querySelectorAll('.bagItem').forEach((el,k)=>{set(el,goods[k]+' '+p.bag[k]);el.classList.toggle('on',s.selected===k)})
  set(scene.querySelector('[data-a=speedTown]'),s.speed+'×')
  set(scene.querySelector('[data-a=holdTown]'),paused?'▶':'Ⅱ')
  set($('tNeed'),'义仓　'+goods.map((g,k)=>g+' '+s.store[k]+'/'+s.need[k]).join('　'))
  set($('tGoal'),s.city?'本港度潮 '+s.protected+'　好友 '+Town.friends(s)+'/5':(s.saved?'阿汐已归':'接回阿汐')+'　度潮 '+s.protected+(s.saved?'':'/2')+'　好友 '+Town.friends(s)+(s.saved?'/5':'/3'))
  set($('tNews'),s.total<s.until?s.message:s.log[0]?.msg||'去义仓送货，或找居民攀谈。')
  let desc='',tools=''
  if(visiting)desc='前往'+Sea.ports[s.city].site+' · '+Sea.ports[s.city].game
  else if(paused)desc='时间暂停　·　按空格继续'
  else if(s.job)desc=nameOf(s.job.k)+'帮工中　'+s.job.left.toFixed(1)+' 秒　·　移动可停工'
  else if(near!=null){
   const n=get(s,near),k=s.selected
   desc=nameOf(near)+'　'+(near<3?'现货 '+s.bins[near]:near===3?'存'+goods[k]+' '+s.stock[k]:near===4?'多余可留存':near===5?'外埠 '+s.port+' 银':'情谊 '+n.bond+'/5 · '+(n.bond>=3?s.mood<40?'救急中':n.trade?'经商':'送仓':'需'+goods[n.fav]))
   tools=offer(s,near).map((a,i)=>btn('doTown:'+i,'<kbd>'+(i?'F':'E')+'</kbd>'+a.label,'',a.ok)).join('')
   if(near===5)tools=btn('chartTown','出航','departKey')+tools
   if(near===Sea.ports[s.city].at)tools+=btn('visitTown',Sea.ports[s.city].short)
  }else desc=focus!=null?'前往 · '+nameOf(focus):'点人或店名走近　·　WASD 自由行走'
  const markup='<span>'+desc+'</span>'+tools
  if(markup!==actions){$('tActions').innerHTML=actions=markup}
 }
 function nameOf(id){return id===3?s.market:id>=6?get(s,id).name:Town.name(id)}
 function frame(now){
  const dt=last?Math.max(0,Math.min(.12,(now-last)/1000)):0;last=now
  if(!modal&&!paused){
   clock+=dt;elapsed+=dt;lag+=dt
   const input={}
   for(const k of held)input[movement[k]]=true
   while(lag>=1/60){
    if(focus>=6&&!s.to&&!s.job&&dist(get(s,focus),p)>97)s.to={id:focus}
    if(s.activity){game.tick(1/60)}
    else if(Sea.tick(s,input,1/60)){
     setPort();overlay();persist();soundAt(628)
    }else if(visiting&&!s.to){
     visiting=false
     if(focus===Sea.ports[s.city].at&&dist(get(s,focus),p)<=116&&Sea.begin(s)){
      held.clear();focus=near=null;overlay();persist()
     }
    }
    lag-=1/60
   }
   if(elapsed>=2)persist()
  }
  if(!modal){
   if(s.sea.trip)panel.style.setProperty('--cross',s.sea.trip.t/s.sea.trip.duration)
   else if(!s.activity){hud();paint()}
  }
  frameId=requestAnimationFrame(frame)
 }
 canvas.onpointerdown=e=>{
  if(modal||paused)return
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
  const hit=targets.slice().reverse().sort((a,b)=>Number(!!b.tag)-Number(!!a.tag)).find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)
  if(hit)return locate(hit.id)
  const pos=Town.bound((x-ox)/z,(y-oy)/z)
  const loc=places.find(n=>dist(n,pos)<45)
  if(loc)return locate(loc.id)
  visiting=false;focus=null;s.to=pos;held.clear()
 }
 harbour={s,pause,action,keydown,keyup:k=>{held.delete(k);if(k==='Space')game.clear()},persist}
 window.addEventListener('resize',resize)
 setPort();resize();hud();overlay();persist();frameId=requestAnimationFrame(frame)
}
document.addEventListener('keyup',e=>harbour?.keyup(e.code))
window.addEventListener('blur',()=>harbour?.pause())
window.addEventListener('pagehide',()=>harbour?.persist())
document.addEventListener('visibilitychange',()=>{if(document.hidden)harbour?.pause()})
