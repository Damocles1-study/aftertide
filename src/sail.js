let sail=null
function startSail(seed){
 if(sail)return
 if(modal)closeModal()
 const root=portSave=Sea.init(portSave||Town.create())
 const world=root.sea.world??=seed??crypto.getRandomValues(new Uint32Array(1))[0]
 const s=root.sea.expedition??=Wild.create(1,world),m=root.sea.wing??=Wing.create(world),p=s.p
 const {dist,acts,names,ports}=Wild
 const eye=m.eye??=Retina.create(m.origin)
 const radio=s.round>1?Wing.unlock(m):null
 home=true;atChart=false
 document.body.classList.add('sailing');$('bar').innerHTML=''
 scene.innerHTML=`<section id="expedition">
 <canvas id="bluewater"></canvas>
 <div id="airTop">
 <div class="seaGlass vessel"><div class="medal">${icon('boat',34)}</div><div><b>闻砚　<span id="hull"></span></b><div class="meter"><i id="hpMeter"></i></div><div class="meter charge"><i id="powerMeter"></i></div></div></div>
 <div id="wildQuest"></div>
 <div class="seaGlass voyageKeys">${btn('s_map',icon('eye')+'全图 M')}${btn('s_pause',icon('menu')+'暂停')}</div></div>
 <button class="seaGlass wingButton" data-a="s_wing"><b>白鹭</b><span id="wingNow"></span><small id="wingTrack"></small></button>
 <button class="seaGlass freight9" data-a="s_manifest">商路 B <small id="shipping9"></small></button>
 <button class="seaGlass optic9" data-a="s_eye">视野 V <span id="vision9">开启</span><canvas hidden width="192" height="192" id="feed9"></canvas></button>
 <aside id="shoal" class="seaGlass"></aside><div id="catch10" hidden></div>
 <div id="speak" role="status"></div>
 <div id="captainTips"></div>
 <div id="specials">${btn('s_lock','<kbd>E</kbd><b>修拆闸</b><small id="woodNow"></small>')}${btn('s_patch','<kbd>R</kbd><b>修船</b><small id="repairNow"></small>')}${btn('s_pulse','<kbd>Q</kbd><b>唤潮</b><small>45 潮力</small>')}${btn('s_dash','<kbd>空格</kbd><b>破浪</b><small>20 潮力</small>')}</div>
 <div id="sailDialog" hidden></div></section>`
 const water=$('bluewater'),art=waterArt(water,s),dialog=$('sailDialog'),keys=new Set()
 let mode='',way=null,autosave=0,frameId,last=0,lag=0,msg='',until=-1,turn=0,queue={},tracking=false
 let f,display,replay=[],wait=0,study=0,exam=null,policy,mirror
 const feed=$('feed9'),monitor=feed.getContext('2d')
 function observe(o,amber,carry){
  const pixels=art.snapshot(o),blind=keys.has('KeyC')
  if(blind)pixels.fill(0)
  const top=Retina.scan(eye,pixels)
  if(!feed.hidden){
   monitor.imageSmoothingEnabled=false
   if(blind){monitor.fillStyle='black';monitor.fillRect(0,0,192,192)}
   else monitor.drawImage(art.glass,0,0,192,192)
   for(const k of carry?[1]:[amber?2:0,1]){
    const x=top[k].x*2,y=top[k].y*2
    monitor.lineWidth=2;monitor.strokeStyle=k===1?'#ffad69':'#48fff2'
    monitor.strokeRect(x-10,y-10,21,21)
   }
  }
  return Retina.sight(top,o,amber)
 }
 const persist=()=>{save(Town.slot,root);autosave=0}
 function tell(str,sec=2.4){msg=str;until=s.t+sec}
 const book=pearls(root,art,persist,str=>{if(s.t>=until)tell(str,1.5)})
 function clear(){keys.clear();queue={};tracking=false}
 function hide(){mirror=null;mode='';dialog.hidden=true;dialog.innerHTML='';last=0}
 function overlay(k){
  mirror=null;clear();persist();mode=k
  const button=(a,b)=>btn('s_'+a,b)
  const panel=(title,content,closable=true)=>{
   dialog.hidden=false
   dialog.innerHTML='<article class="sPanel"><header><h2>'+title+'</h2>'+(closable?circle('s_back','close','继续航行'):'')+'</header>'+content+'</article>'
  }
  if(k==='journal')return book.journal(panel)
  if(k==='manifest'){
   manifest(root,s,panel,(l,plan,kind)=>{
    if(!Trade.start(root,s,l,plan,kind))return overlay('manifest')
    hide();s.ready=true;tell('白鹭商船已启航 · 五程走遍四港');persist()
   })
   return
  }
  if(k==='map'&&s.delta){
   panel('分潮汊 · 封航试验','<p>点击横渠或南埠，试着用最少的封锁切断全部航线。青线是可以同时通过的船。试验不影响湖面。</p>'+
    '<div id="cutTrial"></div><div id="cutReport" aria-live="polite"></div>'+
    '<div class="mirrors"><button id="revealCut">看一组最小割</button><button id="undoCut">全部复通</button>'+button('back','返回湖面')+'</div>')
   const d=s.delta,certificate=Delta.cut(d)
   let blocked=0
   function update(){
    const open=Delta.surviving(d,blocked),route=Delta.routes({fixed:open,built:[]})
    const n=route.length,cost=blocked.toString(2).split('1').length-1
    const y=i=>37+70*i
    const edges=[...d.fixed,...d.built].map(i=>{
     const a=y(Math.floor(i/3)),b=y(i%3),on=route.includes(i)
     return '<path d="M108 '+a+' C221 '+a+' 269 '+b+' 382 '+b+'" stroke="'+(on?'#77f4d6':open.includes(i)?'#c2ae76':'#956062')+'" stroke-width="'+(on?5:2)+'" '+(on?'':'stroke-dasharray="7 6"')+'/>'
    })
    $('cutTrial').innerHTML='<svg viewBox="0 0 490 214" fill="none" preserveAspectRatio="none">'+edges.join('')+'</svg>'+
     Array.from({length:6},(_,i)=>'<button aria-pressed="'+!!(blocked&(1<<i))+'" style="top:'+(y(i%3)/214*100)+'%;'+(i<3?'left':'right')+':3%">'+(blocked&(1<<i)?'× ':'')+(i<3?'横渠 ':'南埠 ')+(1+i%3)+'</button>').join('')
    $('cutTrial').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{blocked^=1<<i;update()})
    $('cutReport').innerHTML=line('原图最大流 = 最小割',d.route.length+'　·　当前可过 '+n+' 艘')+
     '<p>'+(n?'已封 '+cost+' 处。只要还能找到一条相连的水道，封锁就没有完成。':cost===d.route.length?'封锁成功！封住 '+cost+' 处就能截断全部航线，恰好等于原图的最大内部点不交路径数。':'全部截断了。现在封了 '+cost+' 处，还可以少封 '+(cost-d.route.length)+' 处。')+'</p>'
   }
   $('revealCut').onclick=()=>{blocked=certificate;update()}
   $('undoCut').onclick=()=>{blocked=0;update()}
   update();return
  }
  if(k==='map'){
   panel('四港海图','<div class="map8"><canvas id="atlas8" width="1024" height="683"></canvas></div><p>点击水面设置航向，船只沿直线航行。金点是目标，红圈是涡流，白点是你的船。</p>')
   const map=$('atlas8'),c=map.getContext('2d')
   function dot(o,r,col,str){
    c.fillStyle=col;c.strokeStyle='#082b32';c.lineWidth=3;c.beginPath();c.arc(o.x/4,o.y/4,r,0,Math.PI*2);c.fill();c.stroke()
    if(str){c.textAlign='center';c.font='bold 21px PingFang SC';c.lineWidth=6;c.strokeText(str,o.x/4,o.y/4-20);c.fillText(str,o.x/4,o.y/4-20)}
   }
   ports.slice(0,5).forEach((o,i)=>dot(o,8,'#b6ffe7',names[i]))
   s.eddies.forEach(o=>{if(!o.ban)dot(o,12,'#e34b35')})
   if(!Wild.full(s)&&!s.scaleOn)s.items.forEach(o=>{if(!o.got)dot(o,10,'#ffcd44')})
   else dot(ports[s.n],14,'#ffcd44')
   if(s.convoy)dot(s.convoy,9,'#78f8ec','商船')
   dot(p,10,'#fff')
   map.onclick=e=>{
    const r=map.getBoundingClientRect()
    way={x:Wild.width*(e.clientX-r.x)/r.width,y:Wild.height*(e.clientY-r.y)/r.height}
    hide();s.ready=true
   }
  }
  if(k==='pause')panel('泊舟',choice('s_back','继续航行','WASD 或点水面操船，空格冲刺，Q 驱散涡流并吸附货物。')+
   choice('s_journal','鹭书 · 漂蚌试验','翻译符号，追查预测和反例')+
   choice('s_wing','白鹭 · 飞行记录','查看实飞、模拟训练和陌生水域测验')+
   choice('s_chart','四港行旅','航线调度、城镇经营、湖上战斗和视觉实验')+
   choice('s_title','返回题页','本轮位置和白鹭策略已保存在本机'))
  if(k==='wing'){
   exam=Wing.exam(m,100,0x8c433900,art.miniature)
   panel('白鹭 · 衔灯归舟','<p>'+(radio?'白鹭每趟只能调到一种灯频。橙灯修复 35% 船体，蓝灯补充 35 潮力。':'白鹭会飞出去寻找蓝灯，带回来能补充 35 潮力和 12 点船体。')+'按住 Shift 收帆接应。撞礁、失联或超时后，它会从船边重试。</p>'+
    line('湖上实飞',m.deliveries+' 次送达 / '+m.live+' 次尝试')+
    line('学习记录',m.n+' 次，含模拟飞行')+
    line('像素定位 · 100 片水域','找到灯 '+exam.found+' 次，找到船 '+exam.dock+' 次')+
    line('冻结测验 · 100 片水域',exam.picked+' 次拾灯，'+exam.returned+' 次送回')+
    '<p>实飞从湖面截取 96 × 96 像素。按 V 看它自己的判断，青框找灯，橙框找船。按住 C 遮住实飞镜头。测验用静止船和模拟画面，实航有遮挡，船也会动。</p>'+
    '<div class="mirrors">'+button('mirror','同场试飞')+(radio?button('radio','双灯试验'):'')+button('back','返回湖面')+'</div>')
  }
  if(k==='radio'&&radio){
   panel('双灯试验 · 白鹭会选哪盏灯？',
    '<p>滑动两只仪表，试试看哪种变化让白鹭改选另一盏灯。这里读取模型，船上的资源不会改变。</p>'+
    '<div class="radio8"><label>船体<input type="range" min="1" max="100" id="testHP"><output></output></label>'+
    '<label>潮力<input type="range" min="0" max="100" id="testCharge"><output></output></label>'+
    '<div class="split8"><i></i></div><div class="legend8"><b></b><b></b></div></div>'+
    line('实飞送达','橙灯 '+radio.live[1]+' 盏　蓝灯 '+radio.live[0]+' 盏')+
    line('选灯策略更新',radio.n+' 次，含模拟')+
    '<p>起初两种灯各有一半概率。送回后按实际补上的资源学习。资源越接近满格，同样的补给收益越小。飞行途中你也可能用掉潮力，或修好船。</p>'+
    button('wing','返回飞行记录'))
   const a=$('testHP'),b=$('testCharge')
   a.value=Math.round(100*p.hp/Wild.maxhp(s));b.value=Math.round(p.energy)
   function inspect(){
    const q=100*Wing.chance(radio,a.value/100,b.value/100)
    for(const input of [a,b])input.nextElementSibling.textContent=input.value+'%'
    dialog.querySelector('.split8 i').style.width=q+'%'
    const labels=dialog.querySelectorAll('.legend8 b')
    labels[0].textContent='橙灯 · 修船 '+q.toFixed(1)+'%'
    labels[1].textContent='蓝灯 · 潮力 '+(100-q).toFixed(1)+'%'
   }
   a.oninput=b.oninput=inspect;inspect()
  }
  if(k==='mirror'){
   panel('初生与现在 · 同场试飞','<canvas id="wingMirror" width="960" height="470"></canvas><p>白色是白鹭，蓝色是灯。左右两边风和礁石相同，按顺序回放 100 片测验水域。试飞冻结策略，切换船速后不计入成绩。</p><div class="mirrors">'+button('drift','让船移动')+button('skip','下一片')+button('wing','飞行记录')+'</div>')
   mirror=wingMirror($('wingMirror'),m,art.miniature)
   mirror.tick(0)
  }
  if(k==='choose'){
   if(s.delta)return panel('分潮汊 · 三路归港',
    '<p>三艘商船从西边驶来。横渠与纵渠分层，只有开闸才能右转向南。同一列只能过一艘船。</p><p>驶近金色闸按 E 架桥，青色闸再按 E 取回木料。用两块木板让三行各有一条通往不同南埠的路。</p><p>三船齐发后，赶到红圈内护航，或在附近按 Q。漏接两次同一艘船会撤退。共三批，每批闸况不同。</p>'+button('begin','接应船队'),false)
   const cards=[['松木龙骨','船体上限提升到 140'],['追风帆','破浪冷却缩短到 0.74 秒'],['回潮珠','每秒恢复 8 点潮力']]
   panel(['芦舟获救','山寺收到了药','盐港修好了栈桥','灯市重燃'][s.n-1],
    '<p>'+['“那只白鸟也在学怎么回家。下次出航，带上它吧。”','“上游的货船断了桅杆，木料正往盐港漂。”','“夜里只看得见灯。点亮三座灯台，给船队指路。”','“看湖心。那不是一座岛，是灵鲲的脊背。每拾一鳞，就把它带回湖心。”'][s.n-1]+'</p>'+
    cards.map(([a,b],i)=>s.perks.includes(i)?'':choice('s_perk:'+i,a,b)).join('')+
    choice('s_trade','不改船 · 储备物资','多带 3 份修船补给，继续驶向'+names[s.n]),false)
  }
  if(k==='end')panel('余潮 · 万舟归港','<p>九艘商船穿过分潮汊，灵鲲从船底穿过。四座港口同时传来一声钟响。芦舟的竹筏已经换了新帆。</p>'+
    line('航程',Math.ceil(s.t)+' 秒 · 落水 '+s.sinks+' 次')+line('白鹭护航',s.lights+' 盏灯')+
    (s.freight?line('白鹭商船','补缺 '+s.freight.delivered+' 份 · 运费 +'+s.freight.earn+' 银'):'')+
    choice('s_chart','去四港看一看','物资已经入仓，航图已获得修闸木料')+choice('s_new','下一潮 · 双灯','雷暴变密，白鹭保留记忆，开始学习在修船和补充潮力之间取舍'),false)
 }
 function exit(){
  art.bg.onload=null;cancelAnimationFrame(frameId);window.removeEventListener('resize',resize);persist()
  water.width=feed.width=0;art.dispose();art.bg.removeAttribute('src');mirror=null
  sail=null;document.body.classList.remove('sailing')
 }
 function action(k,i){
  if(k==='title'||k==='chart'){exit();return act(k==='title'?'titlePage':'chart')}
  if(k==='new'&&s.done){exit();root.sea.expedition=Wild.create(s.round+1,world);save(Town.slot,root);return startSail()}
  if(s.choose){
   if(k==='begin'&&s.delta)s.choose=false
   else if(k==='perk'&&!s.delta)Wild.perk(s,i)
   else if(k==='trade'){s.stock=Math.min(9,s.stock+3);s.choose=false;p.hp=Wild.maxhp(s)}
   else return
   hide();s.ready=false;persist();tone(880,.38);return
  }
  if(s.done)return
  if(k==='back')return hide()
  if(mode==='mirror'&&k==='drift'){
   scene.querySelector('[data-a=s_drift]').textContent=mirror.move()?'让船停下':'让船移动'
   return
  }
  if(mode==='mirror'&&k==='skip')return mirror.next()
  if(['pause','map','wing','mirror','manifest','journal'].includes(k)||k==='radio'&&radio)return mode===k?hide():overlay(k)
  if(mode)return
  if(k==='pick'||k==='shift')return book.action(k,i)
  if(k==='eye'){
   feed.hidden=!feed.hidden;$('vision9').textContent=feed.hidden?'开启':'青灯 · 橙船'
   if(!feed.hidden)observe(f||p,!!f?.choice?.amber,!!f?.carry)
   return
  }
  if(k==='lock'&&s.delta){
   s.ready=true;tell(Delta.use(s.delta,p),2.2);tone(466,.24);persist();return
  }
  if(k==='patch'){
   const b=s.delta?.boats.find(b=>b.hp<100&&dist(b,p)<220)
   if(s.stock&&b){s.stock--;b.hp=100;tell('修复商船 · 消耗 1 份补给');return}
   if(s.stock&&s.convoy&&dist(s.convoy,p)<220&&s.convoy.hp<100){s.stock--;s.convoy.hp=Math.min(100,s.convoy.hp+45);return tell('修复商船 · 消耗 1 份补给')}
   if(!s.stock||p.hp>=Wild.maxhp(s))return tell(!s.stock?'靠近绿色箱子拾取补给':'船体完好')
   s.stock--;p.hp=Math.min(Wild.maxhp(s),p.hp+45);tone(588,.28);tell('修补船体 · 消耗 1 份补给');return
  }
  if(k==='dash'||k==='pulse'){
   if(p.energy<(k==='dash'?20:45))return tell('潮力不足，拾取绿色补给可恢复')
   s.ready=true;queue[k]=true
  }
 }
 function event(k,o,v){
  art.fx(k,o,v)
  if(k==='take'){tone(784,.35);tone(1046,.45,.08,.13);tell(['已系绳！转向左下，拖回雾渡','药箱已装船','浮木已上船 · 载重增加','灯火已亮','光鳞上船！回到湖心石盘'][s.n],1.65)}
  if(k==='seal'){tell('湖心复苏 · 潮力 +24');tone(1046,.6);art.fx('pulse',p)}
  if(k==='take'&&s.convoy)tell('商船修好！慢行引路，Q 可护住附近商船',3.5)
  if(k==='breach'){tell('商船受损！靠近它按 Q 护航');tone(94,.44)}
  if(k==='repel'){p.energy=Math.min(100,p.energy+14);tone(592,.28);tell('击退潮鳐 · 潮力 +14',1.3)}
  if(k==='dash')tone(222,.22,.09)
  if(k==='pulse'){tone(261,.84,.14);tone(523,.65,.09,.14)}
  if(k==='hurt')tone(87,.46,.15)
  if(k==='bolt'&&dist(p,o)<800)tone(55,.54,.14)
  if(k==='stock')tone(660,.36,.07)
  if(k==='sink'){f=null;display=null;way=null;clear();tell('船已修好 · 移动重试本章');persist()}
  if(k==='warning'){tone(220,.5);tell('红圈预警 · 靠近护船或按 Q',1.45)}
  if(k==='guard'){tone(798,.4);tell('护航成功 · 潮力 +24',1.3)}
  if(k==='strike'){tone(82,.5);tell('商船受损 · 靠近按 R 修船',1.5)}
  if(k==='retreat')tell('船队撤回 · 重新修闸后再出发')
  if(k==='batch'){tone(1100,.45);tell('三船靠岸 · 新的闸口浮出水面',2)}
  if(k==='port'){
   way=null;f=null;display=null;wait=0;until=-1
   const item=[0,2,1,0,2,0][v],n=acts[v][4]
   for(const j of v>=4?[0,1,2,3]:[v]){
    const city=Sea.city(root,j)
    city.store[item]+=v>=4?1:n
    Town.report(city,'闻砚驾船抵港，送来了'+Town.goods[item]+'。',true)
   }
   if(v===0)Sea.city(root,0).people[4].bond=Math.min(5,Sea.city(root,0).people[4].bond+1)
   root.sea.pilotage=true
   tone(659,.65);tone(880,.78,.13,.16);tone(1174,1,.11,.34)
   if(s.done&&s.freight)while(s.freight.index<5)Trade.step(root,s,5,()=>{})
   syncMusic();overlay(s.done?'end':'choose')
  }
 }
 function sortie(){
  const seed=(m.origin+Math.imul(m.live+1,16115093))>>>0
  const a=(seed%627)/100,d=190+seed%140
  const target={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d}
  Wild.bound(target)
  if(dist(p,target)<110||Wild.rocks.some(o=>dist(o,target)<o.r+40)){
   target.x=p.x+Math.sign(2048-p.x)*188;target.y=p.y+Math.sign(1366-p.y)*115
  }
  const choice=radio&&Wing.tune(radio,p.hp/Wild.maxhp(s),p.energy/100)
  let second=null
  if(choice){
   // Keep the two frequencies spatially distinct, without feeding either
   // position to the selector. Only the tuned signal reaches the pilot.
   for(let j=0;j<16;j++){
    const b=a+Math.PI+j*2.4
    const q={x:p.x+Math.cos(b)*d,y:p.y+Math.sin(b)*d}
    Wild.bound(q)
    if(dist(p,q)>110&&dist(target,q)>132&&!Wild.rocks.some(o=>dist(o,q)<o.r+40)){second=q;break}
   }
   second??={x:p.x+Math.sign(2048-p.x)*180,y:p.y+Math.sign(1366-p.y)*120}
  }
  policy={w:m.w.slice(),v:m.v.slice()}
  const tuned=choice?.amber?second:target
  f=Wing.flight(seed,p,tuned,Wild.rocks,[Math.sin(s.t)*48,Math.cos(s.t*.51)*50])
  f.choice=choice
  display={x:p.x-36,y:p.y+55,a:0,carry:false,done:false,target:tuned,other:choice?.amber?target:second,amber:choice?.amber}
  replay=[];turn=.01
 }
 function fly(dt){
  if(!f){wait-=dt;if(wait<=0)sortie();return}
  if(f.done){
   if(--finishFrames>0)return
   Wing.learn(m,replay);m.live++
   if(f.got){
    m.deliveries++;s.lights++
    if(f.choice){
     const change=Wing.deliver(radio,f.choice,p,Wild.maxhp(s))
     radio.live[+f.choice.amber]++
     tell((f.choice.amber?'橙灯 · 船体':'蓝灯 · 潮力')+(change?' +'+Math.ceil(change):'已满'),2)
    }else{
     p.hp=Math.min(Wild.maxhp(s),p.hp+12);p.energy=Math.min(100,p.energy+35)
     tell('白鹭送回蓝灯 · 修船并补充潮力',1.6)
    }
    tone(988,.63);art.fx('flight',p)
   }
   wait=1.3;display=null;f=null;return
  }
  turn-=dt
  if(turn<=0){
   const view=observe(f,!!f.choice?.amber,f.carry)
   Wing.move(policy,f,replay,m.n>0&&m.live%5!==0,view)
   turn+=Wing.dt;finishFrames=13
  }
 }
 let finishFrames=0
 function follow(dt){
  if(f&&display){
   const n=Math.min(1,dt/Math.max(.016,turn))
   const dx=f.x-display.x,dy=f.y-display.y
   display.x+=dx*n;display.y+=dy*n
   if(Math.hypot(dx,dy)>1)display.a=Math.atan2(dy,dx)
   display.carry=f.carry
  }
 }
 const moveKeys=['ShiftLeft','ShiftRight','KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
 function keydown(e){
  if(e.altKey||e.metaKey||e.ctrlKey)return
  const k=e.code
  if(k==='Escape'){e.preventDefault();if(!e.repeat)action(mode?'back':'pause');return}
  if(mode){if(((k==='KeyJ'&&mode==='journal')||(k==='KeyB'&&mode==='manifest')||(k==='KeyM'&&mode==='map')||(k==='KeyF'&&mode==='wing'))&&!e.repeat)hide();return}
  if(k==='KeyC'){
   keys.add(k)
   if(feed.hidden)action('eye')
   return
  }
  if(/^Digit[123]$/.test(k)){if(!e.repeat)action('pick',Number(k[5])-1);return}
  const a={KeyJ:'journal',KeyT:'shift',KeyV:'eye',KeyB:'manifest',KeyE:'lock',Space:'dash',KeyQ:'pulse',KeyR:'patch',KeyM:'map',KeyF:'wing'}[k]
  if(a){e.preventDefault();if(!e.repeat)action(a);return}
  if(moveKeys.includes(k)){e.preventDefault();keys.add(k);way=null;s.ready=true}
 }
 function aim(e){
  way=art.world(e.clientX,e.clientY)
  if(s.delta){way.x=Wild.clamp(way.x,1170,2750);way.y=Wild.clamp(way.y,870,2040)}
  s.ready=true
 }
 water.onpointerdown=e=>{tracking=true;water.setPointerCapture(e.pointerId);aim(e)}
 water.onpointermove=e=>{if(tracking)aim(e)}
 water.onpointercancel=water.onpointerup=()=>tracking=false
 function tick(){
  const on=(a,b)=>+(keys.has(a)||keys.has(b))
  let x=on('KeyD','ArrowRight')-on('KeyA','ArrowLeft'),y=on('KeyS','ArrowDown')-on('KeyW','ArrowUp')
  if(way){
   if(dist(p,way)<33)way=null
   else{x=way.x-p.x;y=way.y-p.y}
  }
  if(s.ready)Trade.step(root,s,1/60,msg=>{tone(666,.25);tell(msg);persist()})
  Wild.tick(s,{x,y,brake:on('ShiftLeft','ShiftRight'),...queue},1/60,event);queue={}
  if(s.ready&&!mode){
   book.tick();fly(1/60);follow(1/60)
   study+=.83
   if(study>=1){const n=Math.floor(study);Wing.practice(m,n,art.miniature);study-=n}
  }
 }
 const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
 function hud(){
  const u=acts[s.n],full=Wild.full(s)
  const d=s.delta,lock=scene.querySelector('[data-a=s_lock]')
  lock.style.display=d&&!d.boats.length?'flex':'none'
  if(d)put('woodNow','木板 × '+(d.planks-d.built.length))
  put('hull',Math.ceil(p.hp)+' / '+Wild.maxhp(s))
  $('hpMeter').style.width=100*p.hp/Wild.maxhp(s)+'%';$('powerMeter').style.width=p.energy+'%'
  const q=d?'分潮汊 · 第 '+(d.wave+1)+' 批　'+(d.boats.length?'护船入港':('可通 '+d.route.length+' / 3 艘')):s.scaleOn?'天衡台 · 护送光鳞回湖心　'+s.count+'/3':s.convoy&&dist(p,s.convoy)>=390?'商船掉队 · 返回青帆船附近':names[s.n]+' · '+u[0]+'　'+(full?u[2]:u[1]+(u[4]>1?'  '+s.count+'/'+u[4]:''))
  put('wildQuest',q)
  put('vision9',feed.hidden?'开启':keys.has('KeyC')?'已遮挡':!f||f.done?'上次观测':'青灯 · 橙船')
  put('wingNow',!f?'收翼':f.done?f.got?'送达':f.hit?'撞礁':'失联':f.carry?'衔灯返航':f.choice?.amber?'追寻橙灯':'追寻蓝灯')
  put('shipping9',s.freight?(s.freight.index<5?'第 '+(s.freight.index+1)+' 程 · '+names[s.freight.legs[s.freight.index].b]:'已补 '+s.freight.delivered+' 份'):'四港调度')
  put('wingTrack','送回 '+m.deliveries+' 盏　·　'+(radio?'双灯 F':'记录 F'))
  put('repairNow','补给 × '+s.stock)
  put('speak',s.t<until?msg:'')
  put('captainTips',!s.ready?'WASD 或点水面操船　·　空格破浪　·　Q 唤潮':(keys.has('ShiftLeft')||keys.has('ShiftRight'))?'收帆减速 · 等待白鹭':f?.carry?'按住 Shift 收帆接应白鹭':way?'直线航行中　·　按方向键接管':s.shades.length?'红线是潮鳐的冲刺路径　·　Q 震退或空格穿过':s.age<6?['触碰竹筏系绳　·　绕开红色涡心','躲开红圈　·　Q 吸取药箱并驱散涡流','绿色补给修复船体　·　R 修船','灯圈内松开方向键　·　Q 护航','空格穿过浪圈　·　追上光鳞'][s.n]:'')
  if(d)put('captainTips',d.boats.length?'进红圈护船 · Q 远护 · R 修船':'E 修拆 · 每行每列各通一闸 · M 试封')
  for(const [k,v] of [['dash',p.cd||p.energy<20],['pulse',p.ward||p.energy<45],['patch',!s.stock||(p.hp>=Wild.maxhp(s)&&!s.delta?.boats.some(b=>b.hp<100&&dist(b,p)<220)&&!(s.convoy&&dist(s.convoy,p)<220&&s.convoy.hp<100))]])scene.querySelector('[data-a=s_'+k+']').classList.toggle('dim',!!v)
 }
 function frame(now){
  const dt=last?Math.min(.09,(now-last)*.001):0;last=now
  if(mode==='mirror')mirror.tick(dt)
  if(!mode){
   lag+=dt;autosave+=dt
   while(lag>=1/60&&!mode){tick();lag-=1/60}
   art.paint(dt,display,way);book.paint(dt,display);hud()
   if(autosave>3&&s.ready)persist()
  }
  frameId=requestAnimationFrame(frame)
 }
 function resize(){art.resize();art.paint(0,display,way)}
 sail={s,m,art,action,keydown,keyup:k=>keys.delete(k),persist,pause:()=>{if(!mode)overlay('pause')},get mode(){return mode}}
 if(s.done||s.choose)overlay(s.done?'end':'choose')
 art.bg.onload=resize
 window.addEventListener('resize',resize)
 if(radio&&!s.t)tell('双灯潮 · 橙灯修船，蓝灯补潮力。按 F 试验。',5)
 persist();syncMusic();sortie();hud();art.paint(0,display,way)
 frameId=requestAnimationFrame(frame)
}
document.addEventListener('keyup',e=>sail?.keyup(e.code))
window.addEventListener('blur',()=>sail?.pause())
window.addEventListener('pagehide',()=>sail?.persist())
document.addEventListener('visibilitychange',()=>{if(document.hidden)sail?.pause()})
