// Fixed-step action campaign. Positions are in world units above the bridge.
// All gameplay state is plain data so even a telegraphed attack survives a reload.
const Flow=(()=>{
 const slot='aftertide.current.1'
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
 const levels=[
  {end:5100,gaps:[[1220,1430],[2780,3050],[4250,4500]],ledges:[[1770,120],[2140,240],[2460,130],[3700,110]],birds:[870,1590,2500,3380,3970],traps:[],moves:['star','rush','star','wave']},
  {end:5790,gaps:[[960,1200],[2030,2580],[3460,3790],[4800,5050]],ledges:[[590,110],[2150,90,1],[2670,140],[3050,262],[3970,112],[4270,130]],birds:[780,1450,1950,2840,3290,4140,5280],traps:[1650,4510],moves:['wave','rush','wave','star']},
  {end:6180,gaps:[[1180,1500],[2380,2700],[3280,3890],[4860,5230]],ledges:[[700,120],[1570,130],[1920,255],[3380,75,1],[3980,125],[4410,190],[5460,105]],birds:[580,1010,1710,2150,2890,4120,4690,5450],traps:[950,3020,4520,5700],moves:['rush','rush','rain','wave']},
  {end:6580,gaps:[[830,1090],[1880,2490],[2910,3170],[3900,4490],[5300,5640]],ledges:[[1300,110],[1970,85,1],[2550,145],[3270,127],[3620,255],[4070,84,1],[4800,115],[5790,130]],birds:[580,1370,1760,2700,3390,3710,4640,4980,5820,6130],traps:[1510,3550,5100,5980],moves:['rain','star','rain','rush']},
  {end:7140,gaps:[[1120,1470],[2080,2740],[3330,3640],[4540,5170],[5530,6160]],ledges:[[740,125],[1630,112],[2270,96,1],[2850,140],[3700,130],[4100,257],[4670,90,1],[5670,75,1],[6250,125]],birds:[630,990,1810,2850,3180,3770,4250,5320,6220,6660],traps:[890,1900,3030,4040,5350,6550],moves:['star','wave','rain','rush']}
 ]
 const intro=['阿汐的空船回来了。沿着她留下的灯火追过去。','山门外响了七声钟，渡口却只有三根缆桩。','井壁留着阿汐的字迹。每一枚结，都系着一条空船。','镜商把一枚银锭照成百枚，又印了百张船票。','司潮使摘下面具。那是你自己的脸。']
 const traces=['两张船票，都印着你的「丁七」。','钟腹刻着七个船名，四个已被刮去。','四份空契，受益人都是司潮使。','最后一张票的背面，写着小满的名字。','“哥，我把位置留给了孩子。去点第八盏灯。”']
 const victories=['“她往山上的钟声去了。”','缆桩下，一段红绳直指盐井。','带上密账，去无面市找镜商。','木版碎裂，海底升起一座门。','潮退了。走到最后一盏灯前。']
 const spells={star:'落星',wave:'鸣潮',rush:'掠影',rain:'飞镜'}
 function create(stage=0,prev={}){
  const l=levels[stage],platforms=[],drops=[]
  let edge=0
  function drop(x,y,type='spark'){drops.push({x,y,type})}
  for(const [a,b] of [...l.gaps,[l.end+1450,0]]){
   platforms.push({x:edge,w:a-edge,y:0})
   if(b){
    for(let j=1;j<4;j++)drop(a+(b-a)*j/4,60+Math.sin(Math.PI*j/4)*(b-a>420?145:105))
   }
   edge=b
  }
  for(const [x,y,m] of l.ledges){
   platforms.push({x,y,w:m?260:216,base:x,move:!!m})
   if(!m)drop(x+108,y+52,y>=230?'trace':'spark')
  }
  for(const x of [455,565,675,l.end-280])drop(x,56,x>l.end-500?'heal':'spark')
  const birds=l.birds.map((x,i)=>({x,y:63,home:x,hp:stage>=2?3:2,dir:-1,cd:1.15+(i%3)*.35,kind:stage>0&&i%3===1?'caster':'kite',flash:0}))
  const hp=[68,99,126,148,185][stage]
  const boss={kind:'boss',x:l.end+760,y:0,hp,max:hp,dir:-1,mode:'wait',clock:0,index:0,flash:0}
  return {stage,t:0,platforms,drops,birds,boss,attacks:[],p:{x:215,y:0,dir:1,vx:0,vy:0,hp:10,energy:prev.energy??20,ground:0,coyote:.09,jumps:0,dash:0,cool:0,swing:0,combo:0,inv:0,hurt:0,cast:0,stride:0,chain:0},
   traces:prev.traces||[],falls:prev.falls||0,seconds:prev.seconds||0,safe:215,checkpoint:215,notice:intro[stage],textTime:4,progress:215,freeze:0,dead:0,fade:0}
 }
 const target=(s)=>levels[s.stage].end
 const arena=s=>s.boss.mode!=='wait'&&s.boss.hp>0
 function tick(s,input,dt,emit=()=>{}){
  if(s.done)return
  if(s.freeze>0){
   // Keep short presses made during hit stop.
   for(const k of ['jump','dodge','attack','magic'])if(input[k])(s.buffered??={})[k]=true
   s.freeze-=dt;return
  }
  if(s.buffered){input={...input,...s.buffered};delete s.buffered}
  const p=s.p,b=s.boss,l=levels[s.stage],end=l.end
  const fx=(type,x=p.x,y=p.y+52,value=0)=>emit({type,x,y,value})
  const say=(text,time=2.8)=>{s.notice=text;s.textTime=time}
  s.seconds+=dt
  if(s.fade>0){
   s.fade-=dt
   if(s.fade<=0){
    if(s.stage===4)s.done=true
    else Object.assign(s,create(s.stage+1,s))
    fx('stage')
   }
   return
  }
  if(s.dead>0){
   s.dead=Math.max(0,s.dead-dt)
   if(s.dead<=0){
    const x=s.checkpoint
    const reset=create(s.stage,s)
    s.p=Object.assign(reset.p,{x,energy:50,inv:1.4,ground:s.platforms.findIndex(f=>!f.y&&x>=f.x&&x<=f.x+f.w)})
    s.safe=x;s.attacks=[];delete s.buffered
    if(b.hp>0)s.boss=reset.boss
    for(const bird of s.birds)if(bird.hp>0)Object.assign(bird,{x:bird.home,y:66,cd:1,wind:0,dive:0})
    say('灯火未熄，重新出发。',1.6);fx('revive',x,0)
   }
   return
  }
  s.t+=dt;s.textTime-=dt
  for(const k of ['cool','swing','cast','hurt','inv','dash','chain','coyote','jumpBuffer','dashBuffer','hitBuffer','castBuffer'])p[k]=Math.max(0,(p[k]||0)-dt)
  for(const f of s.platforms)if(f.move){
   const last=f.x
   f.x=f.base+Math.sin(s.t*1.8+f.base)*92
   if(s.platforms[p.ground]===f)p.x+=f.x-last
  }
  const energy=n=>{p.energy=Math.min(100,p.energy+n)}
  function hurt(n,dir){
   if(p.dash>0){
    if(!p.perfect){p.perfect=true;energy(26);fx('evade');s.freeze=.055}
    return
   }
   if(p.inv>0||p.cast>0||p.hp<=0)return
   p.hp=Math.max(0,p.hp-n);p.inv=1.12;p.hurt=.21;p.vx=dir*365;p.vy=224;p.ground=-1;p.swing=0;fx('hurt')
  }
  const dir=Number(!!input.right)-Number(!!input.left)
  if(input.jump)p.jumpBuffer=.14
  if(input.dodge)p.dashBuffer=.15
  if(input.attack)p.hitBuffer=.12
  if(input.magic)p.castBuffer=.18
  if(!p.hurt&&!p.dash){
   if(dir&&!p.swing)p.dir=dir
   if(p.dashBuffer&&!p.cool){
    p.dir=dir||p.dir;p.dash=.185;p.inv=Math.max(p.inv,.24);p.cool=.77;p.dashBuffer=0;p.perfect=false;p.swing=0;p.vy=0;fx('dash')
   }else if(p.jumpBuffer&&(p.coyote||p.jumps<2)){
    p.jumps=p.coyote?1:2;p.vy=p.jumps===1?853:798;p.ground=-1;p.coyote=0;p.jumpBuffer=0;fx('jump',p.x,p.y)
   }
  }
  if(p.dash)p.vx=p.dir*1090
  else{
   if(!p.hurt)p.vx+=(dir*370-p.vx)*Math.min(1,dt*(dir?24:33))
   p.vy-=2090*dt
  }
  const previous=p.y
  p.x=clamp(p.x+p.vx*dt,arena(s)?end:38,b.hp>0?end+1030:end+1340)
  p.y=Math.min(344,p.y+p.vy*dt)
  if(p.y===344)p.vy=0
  p.ground=-1
  for(let i=0;i<s.platforms.length;i++){
   const f=s.platforms[i]
   if(p.x<f.x-12||p.x>f.x+f.w+12||previous<f.y||p.y>f.y||p.vy>0)continue
   if(p.vy< -520)fx('land',p.x,f.y)
   p.y=f.y;p.vy=0;p.ground=i;p.coyote=.105;p.jumps=0
   if(!f.y&&p.x>=f.x+45&&p.x<=f.x+f.w-45){
    s.safe=p.x
    if(!arena(s)&&f.x+65>s.checkpoint&&f.x+65<=p.x)s.checkpoint=f.x+65
   }
  }
  if(arena(s)&&b.mode!=='rush'&&p.y<90&&!p.dash&&Math.abs(p.x-b.x)<85){
   const side=Math.sign(p.x-b.x)||b.dir
   p.x=clamp(b.x+85*side,end,end+1030)
   b.x=p.x-85*side
  }
  if(p.ground!==-1)p.stride+=Math.abs(p.vx)*dt
  if(p.y< -165){
   const bank=s.platforms.find(f=>!f.y&&s.safe>=f.x&&s.safe<=f.x+f.w)
   p.x=clamp(s.safe,bank.x+110,bank.x+bank.w-140);p.y=8;p.vy=0;p.vx=0;p.dash=0;p.inv=0;p.cast=0;hurt(1,0);say('落水了。空中再跳一次，或向前闪身。',2)
  }
  s.progress=Math.max(s.progress,p.x)
  for(const d of s.drops){
   if(d.got||Math.abs(d.x-p.x)>48||Math.abs(d.y-p.y-55)>67)continue
   d.got=true;fx('pick',d.x,d.y);energy(d.type==='spark'?9:30)
   if(d.type==='heal'){p.hp=Math.min(10,p.hp+4);fx('heal')}
   if(d.type==='trace'){s.traces.push(s.stage);say(traces[s.stage],3.4);p.hp=Math.min(10,p.hp+2);fx('trace',d.x,d.y)}
  }
  if(b.mode==='wait'&&p.x>=end&&p.hp>0){
   s.checkpoint=end+54;s.safe=s.checkpoint
   b.mode='chase';b.clock=.85;s.attacks=[];s.birds=[];p.hp=Math.min(10,p.hp+3)
   say(['掌灯人','守钟僧','盐枭','镜商','司潮使'][s.stage]+' 拦住了去路。',1.75);fx('arena')
  }
  function damage(e,n){
   e.hp=Math.max(0,e.hp-n);e.flash=.13;energy(e.kind==='boss'?8:12)
   fx('hit',e.x,e.y+(e.kind==='boss'?75:0),n);s.freeze=Math.max(s.freeze,n>=5?.066:.034)
   if(!e.hp){
    fx('break',e.x,e.y+35)
    if(e===b){s.attacks=[];b.mode='down';say(victories[s.stage],4);fx('win');p.hp=10}
    else if(p.hp>0&&p.hp<10)p.hp++
   }else if(e===b&&s.stage===4&&b.hp<=b.max/2&&!b.awake){
    b.awake=true;say('天衡逆转 · 赤潮将至',2);fx('arena')
   }
  }
  const enemies=s.birds.filter(e=>e.hp>0)
  if(arena(s))enemies.push(b)
  if(!p.hurt&&!p.dash&&p.y>=-10){
   if(p.castBuffer&&p.energy>=100&&!p.cast){
    p.cast=.52;p.castBuffer=0;p.energy=0;p.swing=0;fx('magic')
    for(const e of enemies)if(Math.abs(e.x-p.x)<650)damage(e,18)
    s.attacks=[]
   }else if(p.hitBuffer&&!p.swing&&!p.cast){
    p.combo=p.chain?(p.combo+1)%3:0;p.swing=p.combo===2?.42:.27;p.chain=.69;p.hitBuffer=0
    const near=enemies.filter(e=>Math.abs(e.x-p.x)<172&&Math.abs(e.y+(e===b?72:0)-p.y-57)<100).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))
    if(near.length)p.dir=Math.sign(near[0].x-p.x)||p.dir
    fx('strike',p.x,p.y+55,p.combo)
    for(const e of near)if((e.x-p.x)*p.dir>=-52)damage(e,[3,4,7][p.combo])
   }
  }
  function shot(x,y,vx,vy,type='orb'){s.attacks.push({x,y,vx,vy,type,life:3.6})}
  function star(x,delay){s.attacks.push({type:'star',x,y:0,life:delay+.19})}
  for(const e of s.birds){
   if(!e.hp||Math.abs(p.x-e.home)>690)continue
   e.flash=Math.max(0,e.flash-dt)
   if(e.dive>0){
    e.dive-=dt;e.x+=e.dir*485*dt
    if(Math.abs(p.x-e.x)<48&&Math.abs(p.y+50-e.y)<61)hurt(1,e.dir)
   }else if(e.wind>0){
    e.wind-=dt
    if(e.wind<=0){
     if(e.kind==='caster')shot(e.x,e.y,e.dir*340,0)
     else e.dive=.48
     e.cd=1.24
    }
   }else{
    e.dir=Math.sign(p.x-e.x)||1
    e.y=64+18*Math.sin(s.t*4+e.home)
    e.cd-=dt
    if(Math.abs(p.x-e.x)<(e.kind==='caster'?490:210)&&e.cd<=0)e.wind=.48
    else e.x+=clamp(p.x-e.x,-115,115)*dt
   }
  }
  for(const x of l.traps){
   if(Math.abs(x-p.x)<53&&p.y<84&&Math.sin(s.t*3+x)>.13)hurt(1,Math.sign(p.x-x))
  }
  if(arena(s)){
   b.clock-=dt;b.flash=Math.max(0,b.flash-dt)
   const rate=b.awake?1.36:1+s.stage*.055
   if(b.mode==='retreat'){
    b.x=clamp(b.x+b.retreat*dt*620,end+76,end+963)
    if(b.clock<=0){b.mode='chase';b.clock=.36/rate}
   }else if(b.mode==='chase'){
    b.dir=Math.sign(p.x-b.x)||b.dir
    if(Math.abs(b.x-p.x)>107)b.x+=b.dir*195*rate*dt
    if(b.clock<=0){
     b.move=l.moves[b.index++%l.moves.length];b.mode='wind';b.clock=.74/rate
     if(b.move==='star'){
      star(p.x,b.clock)
      if(s.stage>=2){star(p.x-192,b.clock+.16);star(p.x+192,b.clock+.16)}
     }
     fx('warn',b.x,178)
    }
   }else if(b.mode==='wind'&&b.clock<=0){
    b.mode='recover';b.clock=.52/rate;fx('cast',b.x,76)
    if(b.move==='rush'){b.mode='rush';b.clock=.41}
    if(b.move==='wave')for(const d of [-1,1])shot(b.x,33,d*420*rate,0,'wave')
    if(b.move==='rain')for(const v of [-42,65,172])shot(b.x,69,b.dir*330*rate,v)
    if(b.awake&&b.move!=='star')star(p.x,.77)
   }else if(b.mode==='rush'){
    b.x=clamp(b.x+dt*b.dir*910*rate,end+48,end+1000)
    if(Math.abs(p.x-b.x)<72&&p.y<106)hurt(2,b.dir)
    if(b.clock<=0){b.mode='recover';b.clock=.51/rate}
   }else if(b.mode==='recover'&&b.clock<=0){
    if(s.stage===3||b.awake||b.index%2===0&&b.move!=='rush'){
     b.retreat=b.x>end+515?-1:1
     b.mode='retreat';b.clock=s.stage===3?.62:.37
    }else{b.mode='chase';b.clock=.78/rate}
   }
  }
  for(const a of s.attacks){
   a.life-=dt
   if(a.type==='star'){
    if(a.life<.19&&Math.abs(a.x-p.x)<67)hurt(2,Math.sign(p.x-a.x))
   }else{
    a.x+=a.vx*dt;a.y+=a.vy*dt
    if(Math.abs(a.x-p.x)<45&&Math.abs(a.y-p.y-47)<62){hurt(a.type==='wave'?2:1,Math.sign(a.vx));a.life=0}
   }
  }
  s.attacks=s.attacks.filter(a=>a.life>0)
  if(!p.hp){s.dead=1.2;s.falls++;say('灯灭 · 返回渡口',1.2);fx('death')}
  if(!b.hp&&p.x>=end+1250){s.fade=.65;fx('exit')}
 }
 return {slot,clamp,levels,spells,target,arena,create,tick}
})()
