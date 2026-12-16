// Lake coordinates are four times the source painting. Positions refer to the feet.
const Reach=(()=>{
 const W=6144,H=4096,dist=Town.dist,clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 const point=(x,y)=>({x:x*4,y:y*4})
 const docks=[[440,819],[310,249],[1332,266],[1126,856]].map(([x,y])=>point(x,y))
 const sites=[[510,690],[386,320],[1187,337],[1110,650],[768,465]].map(([x,y],i)=>({
  ...point(x,y),name:['芦舟','净尘','石匠','绛衣','司潮使'][i],face:[1,2,3,4,5][i],
  skill:['续命灯','定海钟','追魂影','千花阵'][i],resident:[4,0,1,2][i],
  call:['灯还亮着，跟紧我！','我来定住它们！','影子交给我！','随我起舞！'][i]
 }))
 const rocks=[[31,95,351,171],[164,140,209,86],[1430,61,370,163],[1524,172,209,109],[50,887,323,293],[188,813,208,109],[1443,904,235,247],[1378,768,189,70],[598,126,75,37],[902,304,62,26],[1048,484,44,17],[666,765,87,41]].map(a=>a.map(n=>n*4))
 function bound(a){
  for(const [x,y,w,h] of rocks){
   const dx=(a.x-x)/w,dy=(a.y-y)/h,r=Math.hypot(dx,dy)
   if(r<1){a.x=x+w*(r?dx/r:1);a.y=y+h*(r?dy/r:0)}
  }
  a.x=clamp(a.x,75,W-75);a.y=clamp(a.y,140,H-75)
  return a
 }
 // Grid search is used only on a new map click. Smooth out the grid corners.
 function route(p,to){
  const goal=bound({...to}),path=[],step=48,cols=W/step
  function clear(a,b){
   for(let i=1,n=Math.ceil(dist(a,b)/20);i<=n;i++){
    const pt={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}
    if(dist(pt,bound({...pt}))>1)return false
   }
   return true
  }
  if(!clear(p,goal)){
   const q=[{x:p.x,y:p.y}],seen=new Set()
   let best=q[0]
   for(let i=0;i<q.length;i++){
    const a=q[i]
    if(dist(a,goal)<dist(best,goal))best=a
    if(dist(a,goal)<step*1.5&&clear(a,goal)){best=a;break}
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
     const b={x:a.x+u*step,y:a.y+v*step,prev:a},id=Math.round(b.y/step)*(cols+2)+Math.round(b.x/step)
     if(seen.has(id))continue
     seen.add(id)
     if(clear(a,b))q.push(b)
    }
   }
   let target=goal
   for(let b=best;b.prev;b=b.prev){
    if(!clear(b.prev,target)){target={x:b.x,y:b.y};path.unshift(target)}
   }
  }
  return [...path,{x:goal.x,y:goal.y}]
 }
 function spawn(round){
  const enemies=[]
  function add(i,j,at,type){
   const elite=i>0&&i<4&&j===0
   const hp=Math.ceil(([60,110,94,890][type]+(i>0?18:0)+(elite?210:0))*Math.pow(1.2,round-1))
   enemies.push({...at,origin:at,i,elite,special:1.15,id:enemies.length,type,hp,max:hp,dir:-1,cd:.6+j*.14,cast:0,flash:0,stun:0,step:0,pose:0,turn:0})
  }
  ;[[0,2,0],[1,0,2,1],[0,2,2,0,0],[2,1,0,2,1],[3]].forEach((types,i)=>types.forEach((type,j)=>{
   const a=j*6.283/types.length,r=i===4?0:158
   const offset=i===0?[[86,61],[-143,-86],[-125,122]][j]:[Math.cos(a)*r,Math.sin(a)*r]
   add(i,j,{x:sites[i].x+offset[0],y:sites[i].y+offset[1]},type)
  }))
  ;[[218,478],[584,287],[807,683],[996,196],[1397,475],[628,887],[976,592],[518,504]].forEach(([x,y],j)=>{
   add(-1,0,point(x,y),j%3);add(-1,1,point(x+29,y+21),(j+1)%3)
  })
  return enemies
 }
 function create(round=1){
  return {round,t:0,ready:false,hazards:[],link:0,won:false,cleared:[],ally:null,checkpoint:point(439,715),
   p:{...point(439,715),dir:1,step:0,hp:100,inv:0,pose:0,combo:0,chain:0,dash:0,burst:0,cd:[0,0,0,0]},
   enemies:spawn(round),shots:[],drops:[[211,465],[632,896],[1392,490],[729,162],[976,604],[584,277]].map(([x,y])=>point(x,y)),pearls:0,streak:0,chain:0,down:0}
 }
 function closest(a,arr,max=Infinity){
  let best=null
  for(const b of arr){const d=dist(a,b);if(d<max){max=d;best=b}}
  return best
 }
 const awake=(s,n)=>n.hp>0&&(n.type!==3||s.cleared.length===4)
 const goal=s=>s.won?sites[4]:closest(s.p,sites.slice(0,4).filter((_,i)=>!s.cleared.includes(i)))||sites[4]
 const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
 function shift(a,r,d){a.x+=Math.cos(r)*d;a.y+=Math.sin(r)*d;bound(a)}
 function walk(a,r,d){
  shift(a,r,d);a.step+=d;a.moving=true
  if(Math.abs(Math.cos(r))>.1)a.dir=Math.sign(Math.cos(r))
 }
 function switchAlly(s,i){
  if(!s.cleared.includes(i))return
  s.ally={i,x:s.p.x-82*s.p.dir,y:s.p.y+40,dir:s.p.dir,pose:0,step:0,cd:.3}
 }
 function dock(s,i){
  Object.assign(s.p,docks[i],{hp:100,inv:2,dash:0,burst:0,pose:0})
  s.checkpoint={...docks[i]}
  if(s.ally)switchAlly(s,s.ally.i)
 }
 const maxCD=[.28,1.15,7,10]
 function tick(s,input,dt,emit=()=>{}){
  const p=s.p
  s.t+=dt
  if(!s.ready)return
  if(s.down>0){
   s.down=Math.max(0,s.down-dt)
   if(!s.down){
    Object.assign(p,s.checkpoint,{hp:100,inv:2.2,pose:0,dash:0,burst:0,cd:[0,0,0,0]})
    if(s.ally)switchAlly(s,s.ally.i)
    s.shots=[];s.hazards=[];emit('revive',p)
   }
   return
  }
  const decay=(a,keys)=>{for(const k of keys)a[k]=Math.max(0,a[k]-dt)}
  decay(s,['chain','link']);if(!s.chain)s.streak=0
  decay(p,['inv','pose','chain'])
  p.cd=p.cd.map(t=>Math.max(0,t-dt))
  const live=s.enemies.filter(n=>awake(s,n))
  const foe=closest(p,live,555)
  const dir=input.x||input.y?Math.atan2(input.y,input.x):null
  const aim=foe?angle(p,foe):dir??(p.dir>0?0:Math.PI)
  function hit(n,dmg,r,force=0){
   if(n.hp<=0)return
   dmg=Math.round(dmg*(1+s.pearls*.06+(s.beacons||0)*.04))
   n.hp=Math.max(0,n.hp-dmg);n.flash=.14
   s.chain=1.7;s.streak++
   if(n.type!==3&&!n.cast)shift(n,r,force)
   emit('hit',n,dmg)
   if(!n.hp){emit('fall',n);if(!s.down)p.hp=Math.min(100,p.hp+4)}
  }
  function hurt(dmg){
   if(p.inv>0){
    if(p.dash>0&&!p.evaded){p.evaded=true;p.cd[2]=0;emit('evade',p)}
    return
   }
   p.hp=Math.max(0,p.hp-dmg);p.inv=.82;s.chain=0;emit('hurt',p,dmg)
   if(!p.hp){s.down=1.6;emit('down',p)}
  }
  function pushShot(a,r,speed,good,dmg){
   s.shots.push({x:a.x,y:a.y,r,speed,good,dmg,life:2})
  }
  p.moving=false
  if(input.dash&&!p.cd[1]&&!p.burst){
   p.angle=dir??aim;p.dir=Math.cos(p.angle)<0?-1:1;p.dash=.2;p.evaded=false;p.inv=Math.max(.32,p.inv)
   p.cd[1]=maxCD[1];p.pose=0;emit('dash',p)
   for(const n of live)n.crossed=false
  }
  if(p.dash){
   walk(p,p.angle,1390*dt)
   if(Math.floor(p.dash*60)%2===0)emit('ghost',p)
   for(const n of live)if(!n.crossed&&dist(n,p)<92){
    n.crossed=true;hit(n,22,p.angle,20)
   }
   decay(p,['dash'])
  }else if(p.burst){
   decay(p,['burst'])
   for(const n of live)if(n.hp&&dist(p,n)<405){
    if(n.type!==3){n.stun=.53;n.cast=0;shift(n,angle(n,p),Math.min(655*dt,Math.max(0,dist(p,n)-83)))}
    if(!p.burst)hit(n,66,angle(p,n),94)
   }
   s.shots=s.shots.filter(a=>a.good||dist(a,p)>425)
   if(!p.burst){s.link=1.55;emit('boom',p);p.pose=.27;p.frame=3}
  }else if(input.burst&&!p.cd[2]){
   p.burst=.44;p.inv=Math.max(.95,p.inv);p.cd[2]=maxCD[2];emit('gather',p)
  }else{
   if(dir!=null)walk(p,dir,(p.pose?225:355)*dt)
   if(input.attack&&!p.cd[0]){
    p.combo=p.chain?(p.combo+1)%3:0;p.chain=.82;p.pose=.225;p.frame=[1,3,2][p.combo]
    p.cd[0]=p.combo===2?.4:maxCD[0];p.dir=Math.cos(aim)<0?-1:1
    if(foe&&dist(p,foe)>96&&dist(p,foe)<239)shift(p,aim,Math.min(66,dist(p,foe)-87))
    emit('swing',p,aim)
    if(p.combo===2)pushShot(p,aim,810,true,29)
    for(const n of live)if(dist(p,n)<181&&(p.combo===2||Math.cos(angle(p,n)-aim)>-.23)){
     hit(n,[21,24,31][p.combo],aim,p.combo===2?47:9)
     p.cd[2]=Math.max(0,p.cd[2]-.24)
    }
   }
  }
  if(s.ally){
   const a=s.ally
   decay(a,['pose','cd']);a.moving=false
   const target={x:p.x-p.dir*157,y:p.y+66}
   if(dist(a,p)>505){a.x=p.x;a.y=p.y;emit('blink',a)}
   if(dist(a,target)>22)walk(a,angle(a,target),Math.min(760,dist(a,target)*5)*dt)
   if(foe&&!a.cd&&dist(a,foe)<558&&foe.hp>0){
    a.pose=.38;a.cd=1.46;a.dir=foe.x>a.x?1:-1
    pushShot(a,angle(a,foe),600,true,16)
   }
   if(input.assist&&!p.cd[3]&&(a.i!==2||foe)){
    p.cd[3]=maxCD[3];a.pose=.65;emit('assist',a,a.i)
    if(a.i===0){p.hp=Math.min(100,p.hp+36);p.inv=Math.max(p.inv,1.7)}
    if(a.i===2&&foe){a.x=foe.x-58;a.y=foe.y;bound(a);emit('blink',a)}
    if(a.i===3)for(let j=0;j<24;j++)pushShot(a,j*Math.PI/12,475,true,31)
    for(const n of live)if(n.hp>0&&dist(p,n)<555){
     if(a.i===1){n.stun=2.8;n.cast=0}
     if(a.i===2&&foe&&dist(n,foe)<189)hit(n,99,aim,34)
     if(a.i===1)hit(n,28,aim)
    }
    if(s.link>0||p.burst>0){
     emit('link',a);s.link=0
     for(const n of live)if(n.hp&&dist(p,n)<470)hit(n,43,angle(p,n),45)
    }
   }
  }
  for(const n of live){
   if(!n.hp)continue
   decay(n,['flash','pose','stun','cd']);n.moving=false
   if(n.stun)continue
   const d=dist(n,p),boss=n.type===3,rage=boss&&n.hp<n.max*.5
   if(n.cast){
    decay(n,['cast'])
    if(n.cast)continue
    n.pose=.38;n.cd=rage?.51:boss?.83:1.36
    const r=n.aim
    if(n.move===0){
     const along=d*Math.cos(angle(n,p)-r),side=d*Math.sin(angle(n,p)-r)
     if(along>=-35&&along<=301&&Math.abs(side)<60)hurt(boss?23:12)
     shift(n,r,240)
    }else if(n.move===1){
     if(d<n.radius)hurt(boss?26:17)
    }else{
     const count=boss?(rage?18:12):3
     for(let j=0;j<count;j++)pushShot(n,r+(boss?j*2*Math.PI/count:(j-1)*.27),boss?316:260,false,boss?16:10)
    }
    emit('strike',n,n.move);continue
   }
   if(d>620||dist(n,n.origin)>740){
    const target={x:n.origin.x+66*Math.sin(s.t+n.id),y:n.origin.y+45*Math.cos(s.t*.8+n.id)}
    if(dist(n,target)>10)walk(n,angle(n,target),Math.min(220,dist(n,target)*2)*dt)
    continue
   }
   // Area attacks stay fixed where they were telegraphed, so the player can run out.
   if((n.elite||boss)&&d<550){
    decay(n,['special'])
    if(!n.special){
     const kind=boss?(rage?3:1):n.i
     const warn=(dx,dy,size,delay)=>s.hazards.push({id:n.id,x:p.x+dx,y:p.y+dy,size,kind,time:delay,duration:delay})
     if(kind===1)for(let j=0;j<3;j++)warn((j-1)*194,0,121,.84+j*.13)
     if(kind===2)for(let j=-2;j<=2;j++)warn(0,j*148,113,.93)
     if(kind===3)for(let j=0;j<6;j++)warn(260*Math.cos(j*Math.PI/3),260*Math.sin(j*Math.PI/3),82,1)
     n.special=rage?2.6:3.6
     emit('omen',n,kind)
    }
   }
   const r=angle(n,p)
   n.dir=Math.cos(r)<0?-1:1
   const move=boss?[2,0,1,0,2,1][n.turn%6]:n.type
   if(!n.cd&&d<[255,175,498][move]){
    n.move=move;n.turn++;n.aim=r;n.radius=boss?251:185
    n.cast=n.wind=rage?.54:move===1?.96:.72
    emit('warn',n)
   }else if(d>[99,94,288][move])walk(n,r,(boss?230:[165,121,115][n.type])*dt)
   else if(move===2&&d<195)walk(n,r+Math.PI,106*dt)
   for(const other of live)if(n!==other&&other.hp&&dist(n,other)<83)shift(n,angle(other,n),110*dt)
  }
  s.hazards=s.hazards.filter(a=>{
   if(!s.enemies[a.id].hp)return false
   a.time-=dt
   if(a.time>0)return true
   if(a.kind===3)pushShot(a,angle(a,p),275,false,13)
   if(dist(a,p)<a.size)hurt(18)
   emit('surge',a,a.kind)
   return false
  })
  s.shots=s.shots.filter(a=>{
   a.life-=dt;a.x+=Math.cos(a.r)*a.speed*dt;a.y+=Math.sin(a.r)*a.speed*dt
   if(a.good){
    const n=closest(a,live.filter(n=>n.hp),58)
    if(n){hit(n,a.dmg,a.r,14);return false}
   }else if(dist(a,p)<42){hurt(a.dmg);return false}
   return a.life>0
  })
  s.drops=s.drops.filter(a=>{
   if(s.down||dist(p,a)>83)return true
   s.pearls++;p.hp=Math.min(100,p.hp+28);emit('pearl',a);return false
  })
  for(let i=0;i<5;i++){
   if(s.won||s.cleared.includes(i)||s.enemies.some(n=>n.i===i&&n.hp>0))continue
   if(i===4){s.won=true;s.shots=[];emit('win',p);break}
   s.cleared.push(i);switchAlly(s,i);Object.assign(s.ally,{x:sites[i].x,y:sites[i].y})
   s.checkpoint={x:sites[i].x,y:sites[i].y};p.cd[3]=0
   if(!s.down)p.hp=100
   emit('rescue',sites[i],i)
  }
 }
 return {W,H,sites,docks,create,dist,angle,clamp,route,bound,dock,closest,tick,maxCD,goal,awake,switchAlly}
})()
