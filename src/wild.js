// Real-time expedition. World coordinates match the four-port painting.
const Wild=((W,D)=>{
 const width=4096,height=2732,pi=Math.PI,dist=W.dist,clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 const pt=(x,y,r=0)=>({x,y,r})
 const ports=[pt(1060,2180),pt(840,675),pt(3290,685),pt(3060,2100),pt(2048,1220),pt(2048,1340)]
 const names=['雾渡','沉钟寺','白盐港','无面市','天衡台','分潮汊']
 const islands=[[0,0,918,590],[0,300,620,560],[3950,0,1020,600],[4080,360,650,480],[0,2670,1050,795],[120,2390,590,840],[4050,2690,1180,845],[4010,2370,820,760]]
 const rocks=[pt(1750,2015,112),pt(2400,757,84),pt(2750,1250,60),pt(1640,350,90)]
 const acts=[
  ['断绳','靠近遇险的竹筏','拖回雾渡','raft',1,[[1450,1870]]],
  ['雪夜急递','捞起两箱药材','送药到沉钟寺','herb',2,[[1200,1590],[695,1050],[1460,880]]],
  ['沉船带','打捞浮木修复商船','护送商船进白盐港','wood',3,[[1310,500],[1900,760],[2440,450],[2920,930]]],
  ['万盏灯','在灯圈内停留一秒','回到无面市','lamp',3,[[3510,1050],[2830,1460],[3500,1720]]],
  ['鲸落','追随灵鲲，收集三枚光鳞','把光鳞带回天衡台','scale',3,[[0,0],[0,0],[0,0]]],
  ['三路归港','修闸','护船','lock',3,[]]
 ]
 function create(round=1,world=0){
  const s={world,round,n:0,t:0,age:0,ready:false,done:false,p:{x:1150,y:2000,vx:0,vy:0,a:-.45,hp:100,energy:100,dash:0,cd:0,ward:0,hurt:0},
   count:0,lights:0,stock:0,perks:[],sinks:0,scared:0}
  stage(s);return s
 }
 const sinSeed=x=>Math.sin(53.15*x)
 function stage(s){
  s.age=0;s.scaleOn=false;s.count=0;s.tow=null;s.zaps=[];s.rings=[];s.bolts=3.5;s.wave=4
  s.convoy=null;s.shades=[];s.spawn=2
  if(s.n===5){
   s.delta=D.create(s.waveNo||0,s.round)
   s.count=s.delta.wave
   Object.assign(s.p,{x:2048,y:1340,vx:0,vy:0,dash:0})
  }
  s.items=acts[s.n][5].map(([x,y],i)=>({x,y,i,hold:0,got:false}))
  s.eddies=[[1560,2110],[870,1410],[1160,980],[1940,460],[2700,720],[3100,1160],[3370,1610],[2510,1820],[2150,1480],[1910,960]].map(([x,y],i)=>({x,y,ox:x,oy:y,i,ban:0}))
  s.loose=[[1280,1770],[880,1750],[1140,1210],[710,840],[1450,640],[2010,540],[2610,400],[2920,730],[3650,1220],[3130,1430],[3290,1920],[2770,1940],[2380,1340],[1670,1450]].map(([x,y])=>({x,y}))
  if(s.round>1||s.world){
   const phase=s.round*173.33+s.n+(s.world||0)*.001
   for(const e of s.eddies){
    const drift=s.round>1?1:.34
    e.ox+=sinSeed(phase+e.i)*160*drift;e.oy+=sinSeed(phase+20+e.i)*174*drift
   }
   for(const o of s.items)if(s.n>0&&s.n<4){
    const drift=s.round>1?1:.32
    const test={x:o.x+sinSeed(phase+o.i)*230*drift,y:o.y+sinSeed(phase+o.i+11)*174*drift}
    bound(test)
    if(!rocks.some(r=>dist(test,r)<r.r+88))Object.assign(o,test)
   }
  }
  if(s.delta){
   s.eddies=s.eddies.filter(o=>o.oy<610||o.ox>3100)
   s.loose=[[1360,1170],[1870,1510],[2250,1170],[2600,1510]].map(([x,y])=>({x,y}))
  }
  s.p.hp=maxhp(s);s.p.energy=100
  positions(s)
 }
 function whale(s,offset=0){
  const a=s.age*.285+offset
  return {x:2050+522*Math.cos(a),y:1230+369*Math.sin(a),a:Math.atan2(369*Math.cos(a),-522*Math.sin(a))}
 }
 function positions(s){
  for(const e of s.eddies){
   e.x=e.ox+Math.sin(s.age*.74+e.i)*54;e.y=e.oy+Math.cos(s.age*.59+e.i)*45
  }
  if(s.n===4)s.items.forEach((o,i)=>Object.assign(o,whale(s,-.53-i*2.094)))
  if(s.n===0&&!s.tow)Object.assign(s.items[0],{x:1450+30*Math.sin(s.age),y:1870+22*Math.sin(.7*s.age)})
 }
 const maxhp=s=>s.perks.includes(0)?140:100
 function perk(s,i){
  if(!s.choose||i<0||i>2)return
  s.perks.push(i);s.choose=false
  s.p.hp=maxhp(s)
 }
 function bound(p){
  p.x=clamp(p.x,95,width-95);p.y=clamp(p.y,100,height-90)
  for(const [x,y,a,b] of islands){
   const dx=p.x-x,dy=p.y-y,k=Math.hypot(dx/a,dy/b)
   if(k<1){p.x=x+dx/k;p.y=y+dy/k}
  }
 }
 const full=s=>s.count>=acts[s.n][4]
 function goal(s){
  if(s.delta){
   const d=s.delta
   return d.boats.find(b=>d.marks.some(m=>m.i===b.i))||null
  }
  if(s.convoy&&dist(s.convoy,s.p)>365)return s.convoy
  if(full(s)||s.scaleOn)return ports[s.n]
  return s.items.filter(x=>!x.got).sort((a,b)=>dist(s.p,a)-dist(s.p,b))[0]
 }
 function tick(s,input,dt,emit=()=>{}){
  if(!s.ready||s.done||s.choose)return
  const p=s.p
  s.t+=dt;s.age+=dt;positions(s)
  for(const k of ['hurt','dash','cd','ward'])p[k]=Math.max(0,p[k]-dt)
  const u=Math.hypot(input.x,input.y)
  if(u>.01)p.a=Math.atan2(input.y,input.x)
  if(input.dash&&!p.cd&&p.energy>=20){
   p.dash=.35;p.cd=s.perks.includes(1)?.74:1.18;p.energy-=20;emit('dash',p)
  }
  if(input.pulse&&p.energy>=45&&!p.ward){
   p.ward=1.8;p.energy-=45;emit('pulse',p)
   for(const e of s.eddies)if(dist(e,p)<345)e.ban=8
   for(const o of s.shades)if(dist(o,p)<345){o.ban=true;s.scared++;emit('repel',o)}
   s.zaps=s.zaps.filter(z=>dist(z,p)>345)
   if(s.convoy&&dist(s.convoy,p)<345)s.convoy.ward=4
   for(const o of [...s.loose,...(s.n===1||s.n===2?s.items:[])])if(!o.got&&dist(o,p)<275){o.x=p.x+(o.x-p.x)*.14;o.y=p.y+(o.y-p.y)*.14}
  }
  const energyRate=s.perks.includes(2)?8:4
  p.energy=Math.min(100,p.energy+dt*energyRate)
  function hurt(amount){
   if(p.hurt||p.dash||p.ward)return
   p.hp-=amount;p.hurt=1.28;emit('hurt',p,amount)
  }
  const speed=p.dash?740:input.brake?0:u>0?(s.tow?195:s.n===2?260-16*s.count:260):0
  const follow=1-Math.exp(-dt*(p.dash?19:5))
  const tide=15+8*s.n,flowX=Math.cos(s.t*.49+p.y*.004)*tide,flowY=Math.sin(s.t*.58+p.x*.004)*tide*.6
  p.vx+=(Math.cos(p.a)*speed+flowX-p.vx)*follow
  p.vy+=(Math.sin(p.a)*speed+flowY-p.vy)*follow
  if(input.brake&&!p.dash){
   p.vx*=Math.exp(-dt*16);p.vy*=Math.exp(-dt*16)
  }
  p.x+=p.vx*dt;p.y+=p.vy*dt
  for(const e of s.eddies){
   e.ban=Math.max(0,e.ban-dt)
   if(e.ban||p.ward||p.dash)continue
   const r=dist(p,e)
   if(r<162){
    const a=Math.atan2(e.y-p.y,e.x-p.x)-.73,k=(162-r)*dt*(1.12+.1*s.n)
    p.x+=Math.cos(a)*k;p.y+=Math.sin(a)*k
    if(r<53)hurt(19)
   }
  }
  bound(p)
  if(s.delta){
   p.x=clamp(p.x,1170,2750);p.y=clamp(p.y,870,2040)
  }
  for(const o of rocks){
   const d=dist(o,p),r=o.r+25
   if(d>=r)continue
   const a=Math.atan2(p.y-o.y,p.x-o.x)
   if(Math.hypot(p.vx,p.vy)>180)hurt(11)
   p.x=o.x+r*Math.cos(a);p.y=o.y+r*Math.sin(a)
   p.vx=Math.cos(a)*92;p.vy=Math.sin(a)*92
  }
  if(s.convoy){
   const o=s.convoy
   o.ward=Math.max(0,o.ward-dt)
   const d=dist(o,p)
   if(d>96&&d<390){
    o.a=Math.atan2(p.y-o.y,p.x-o.x)
    const v=Math.min((d-90)*2.4,206)
    o.x+=Math.cos(o.a)*dt*v;o.y+=Math.sin(o.a)*dt*v
   }
   if(d<180&&p.ward)o.ward=4
  }
  if(s.n>=2&&(!s.delta||s.delta.wave>0)&&(s.spawn-=dt)<=0){
   s.spawn=Math.max(3.5,7.6-.5*s.n-.3*s.round)
   const a=p.a+(s.shades.length%2?1:-1)*1.32
   const o={x:p.x+420*Math.cos(a),y:p.y+420*Math.sin(a),a:a+pi,age:0,rush:0,aim:0,rest:0}
   bound(o);s.shades.push(o)
  }
  s.shades=s.shades.filter(o=>{
   if(o.ban)return false
   const victim=s.convoy||p,d=dist(o,victim)
   o.age+=dt
   if(d>880||o.age>15)return false
   if(o.rest>0){o.rest-=dt;return true}
   if(o.rush>0){
    o.x+=Math.cos(o.a)*610*dt;o.y+=Math.sin(o.a)*610*dt
    o.rush-=dt
    if(dist(o,p)<60&&(p.ward||p.dash)){s.scared++;emit('repel',o);return false}
    if(dist(o,p)<50)hurt(17)
    if(s.convoy&&dist(o,s.convoy)<56&&!s.convoy.ward){
     s.convoy.hp-=25;s.convoy.ward=1.8;emit('breach',o)
    }
    if(o.rush<=0)o.rest=1.6
   }else if(o.aim>0){
    o.aim-=dt;if(o.aim<=0)o.rush=.72
   }else{
    o.a=Math.atan2(victim.y-o.y,victim.x-o.x)
    if(d<=290)o.aim=1.05
    else{
     o.x+=Math.cos(o.a)*dt*210;o.y+=Math.sin(o.a)*dt*210
    }
   }
   return true
  })
  if(s.n>0&&!s.delta&&(s.bolts-=dt)<0){
   s.bolts=Math.max(1.25,4.4-.57*s.n-.17*(s.round-1))
   for(let i=0;i<(s.n>=3?3:1);i++){
    s.zaps.push({x:p.x+p.vx*.63+Math.sin(i*3.3)*180,y:p.y+p.vy*.63+(i===0?0:i===1?153:-153),t:1.42})
   }
  }
  s.zaps=s.zaps.filter(z=>{
   z.t-=dt
   if(z.t>0)return true
   if(dist(p,z)<97)hurt(24)
   emit('bolt',z);return false
  })
  if(s.n===4&&(s.wave-=dt)<0){
   s.rings.push({...whale(s),r:0});s.wave=4.6
  }
  s.rings=s.rings.filter(o=>{
   o.r+=dt*174
   if(!o.met&&Math.abs(dist(o,p)-o.r)<23){o.met=true;hurt(22)}
   return o.r<870
  })
  if(p.hp<=0||s.convoy?.hp<=0){
   s.sinks++;Object.assign(p,ports[Math.max(0,s.n-1)],{hp:maxhp(s),vx:0,vy:0,hurt:2,energy:100})
   stage(s);p.hp=maxhp(s);s.ready=false;emit('sink',p);return
  }
  for(const o of s.loose)if(!o.got&&dist(p,o)<53){
   o.got=true;s.stock=Math.min(9,s.stock+1);p.energy=Math.min(100,p.energy+28);p.hp=Math.min(maxhp(s),p.hp+8);emit('stock',o)
  }
  if(s.delta){
   if(D.step(s.delta,p,dt,emit)){
    s.count++
    if(full(s)){s.done=true;emit('port',p,5)}
    else{
     s.waveNo=s.count;s.delta=D.create(s.waveNo,s.round)
     s.shades=[];p.energy=100;s.stock=Math.min(9,s.stock+1)
     emit('batch',p)
    }
   }
   return
  }
  for(const o of s.items){
   if(o.got||full(s)||s.scaleOn)continue
   if(dist(o,p)>(s.n===3?98:70)){o.hold=0;continue}
   if(s.n===3&&(o.hold+=dt)<1)continue
   o.got=true;s.count++
   if(s.n===4)s.scaleOn=true
   if(s.n===2&&full(s))s.convoy={x:p.x-70,y:p.y+60,hp:100,ward:4,a:0}
   if(s.n===0)s.tow={x:o.x,y:o.y,a:0}
   emit('take',o)
  }
  if(s.scaleOn&&!full(s)&&dist(p,ports[4])<112){
   s.scaleOn=false;s.wave=.7;s.spawn=1.2
   p.energy=Math.min(100,p.energy+24)
   emit('seal',p)
  }
  if(s.tow){
   const v=s.tow,d=dist(v,p)
   if(d>90){v.a=Math.atan2(p.y-v.y,p.x-v.x);v.x=p.x-90*Math.cos(v.a);v.y=p.y-90*Math.sin(v.a)}
  }
  if(full(s)&&dist(p,ports[s.n])<112&&(!s.convoy||dist(s.convoy,ports[2])<210)){
   const n=s.n
   s.n++;stage(s);s.choose=true
   emit('port',p,n)
  }
 }
 return {create,tick,stage,positions,whale,full,goal,perk,maxhp,width,height,names,ports,acts,rocks,islands,dist,clamp,bound}
})(typeof module==='undefined'?Wing:require('./wing'),typeof module==='undefined'?Delta:require('./delta'))
if(typeof module!=='undefined')module.exports=Wild
