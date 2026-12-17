// One shared policy for the visible companion and its practice flights.
// Encode the two estimated image peaks as noisy bearings plus a carry bit.
// The unused third bank remains for compatibility with older pilot weights.
// No destination, position, path, level number or expert action enters policy().
const Wing=(()=>{
 const K=8,I=26,H=24,T=44,dt=.24,dirs=Array.from({length:K},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])
 function rand(r){r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0;return r.seed/4294967296}
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function create(seed=6933){
  const m={seed,origin:seed,n:0,recent:[],live:0,deliveries:0}
  const weights=n=>Array.from({length:n},()=>.45*(rand(m)-.5))
  m.w=weights(I*H);m.v=weights((H+1)*K)
  return m
 }
 function flight(seed,boat,light,rocks,wind){
  const r={seed},angle=rand(r)*6.28,len=130+rand(r)*205
  const home=boat||{x:0,y:0},target=light||{x:len*Math.cos(angle),y:len*Math.sin(angle)}
  const f={x:home.x+15,y:home.y-15,vx:0,vy:0,seed:r.seed,carry:false,t:0,home,target,done:false,got:false,
   rocks:rocks||[],wind:wind||[(rand(r)-.5)*116,(rand(r)-.5)*116]}
  if(!rocks)for(let i=0;i<4;i++){
   const a=rand(r)*6.28,d=90+rand(r)*240
   const o={x:Math.cos(a)*d,y:Math.sin(a)*d,r:20+rand(r)*29}
   if(dist(o,target)>o.r+42)f.rocks.push(o)
  }
  f.seed=r.seed
  return f
 }
 function sense(f,view){
  const x=Array(I).fill(0)
  function signal(o,off,range){
   const d=dist(f,o)-(o.r||0)
   if(d>range||rand(f)<.045)return
   const a=(8+Math.atan2(o.y-f.y,o.x-f.x)*4/Math.PI+(rand(f)-.5)*.38)%8
   const j=Math.floor(a),k=(j+1)%8,p=(1-.58*Math.max(0,d)/range)*(.85+rand(f)*.3)
   x[off+j]=Math.max(x[off+j],p*(1-a+j))
   x[off+k]=Math.max(x[off+k],p*(a-j))
  }
  signal(view[0],0,450);signal(view[1],8,450)
  for(let i=2;i<view.length;i++)signal(view[i],16,135)
  x[24]=+f.carry;x[25]=1
  return x
 }
 function policy(m,x){
  const h=Array(H+1),p=Array(K)
  for(let j=0;j<H;j++){
   let z=0
   for(let i=0;i<I;i++)z+=x[i]*m.w[j*I+i]
   h[j]=Math.tanh(z)
  }
  h[H]=1
  for(let a=0;a<K;a++){
   let z=0
   for(let j=0;j<=H;j++)z+=m.v[a*(H+1)+j]*h[j]
   p[a]=z
  }
  const top=Math.max(...p)
  let sum=0
  for(let a=0;a<K;a++)sum+=p[a]=Math.exp(p[a]-top)
  for(let a=0;a<K;a++)p[a]/=sum
  return {x,h,p}
 }
 function move(m,f,log,greedy=false,view){
  if(f.done)return
  const rec=policy(m,sense(f,view)),p=rec.p
  let a=0
  if(greedy)a=p.indexOf(Math.max(...p))
  else{let u=rand(f);while(a<K-1&&(u-=p[a])>0)a++}
  const [dx,dy]=dirs[a]
  f.vx=f.vx*.34+dx*164;f.vy=f.vy*.34+dy*164
  f.x+=(f.vx+f.wind[0])*dt;f.y+=(f.vy+f.wind[1])*dt
  f.t++
  let reward=-.012
  if(f.rocks.some(o=>dist(o,f)<o.r+7)){
   f.done=true;f.hit=true;reward=-.75
  }else if(!f.carry&&dist(f,f.target)<52){
   f.carry=true;reward=1
  }else if(f.carry&&dist(f,f.home)<56){
   f.done=true;f.got=true;reward=3
  }
  if(f.t>=T||dist(f,f.home)>550)f.done=true
  if(log)log.push({...rec,a,reward})
 }
 // Episodic policy gradient. Only realized outcomes give the actions credit.
 function learn(m,log){
  let g=0
  const grad=Array(H),v=m.v.slice(),rate=.012/Math.sqrt(1+m.n/8000)
  for(let t=log.length-1;t>=0;t--){
   const {p,h,x,a,reward}=log[t]
   g=reward+.94*g
   grad.fill(0)
   for(let k=0;k<K;k++){
    const e=rate*(g*((k===a?1:0)-p[k])+.032*(1/K-p[k])),z=k*(H+1)
    for(let j=0;j<=H;j++){
     if(j<H)grad[j]+=e*v[z+j]
     m.v[z+j]+=e*h[j]
    }
   }
   for(let j=0;j<H;j++){
    const e=grad[j]*(1-h[j]*h[j])
    for(let i=0;i<I;i++)if(x[i])m.w[j*I+i]+=e*x[i]
   }
  }
  m.n++
 }
 // A contextual two-action policy, trained only by the realized benefit of
 // successful returns. The flight policy still sees one tuned sensor channel.
 function unlock(m){
  m.radio??={seed:(m.origin^0xec319f)>>>0,w:[0,0,0],n:0,live:[0,0]}
  return m.radio
 }
 function chance(r,h,e){
  return 1/(1+Math.exp(-(r.w[0]*(h-.5)+r.w[1]*(e-.5)+r.w[2])))
 }
 function tune(r,h,e){
  const prob=chance(r,h,e)
  return {h,e,prob,amber:rand(r)<prob}
 }
 function deliver(r,choice,boat,maxHp){
  const k=choice.amber?'hp':'energy',max=choice.amber?maxHp:100
  const initial=boat[k]
  boat[k]=Math.min(max,initial+Math.round(max*.35))
  // Diminishing returns. Both gauges use exactly the same benefit function.
  const reward=Math.log((.1+boat[k]/max)/(.1+initial/max))
  const step=.24/Math.sqrt(1+r.n/4500)*(reward-.48)*(Number(choice.amber)-choice.prob)
  r.w[0]+=step*(choice.h-.5)
  r.w[1]+=step*(choice.e-.5)
  r.w[2]+=step
  r.n++
  return boat[k]-initial
 }
 function see(m,f,amber,render,train){
  const eye=m.eye,frame=render((f.seed^0xb131cbee)>>>0,f,amber)
  const top=Retina.scan(eye,frame.data)
  if(train)Retina.learn(eye,frame.data,top,frame.touch)
  return Retina.sight(top,frame.origin,amber)
 }
 function practice(m,n,render,observer=see){
  for(let i=0;i<n;i++){
   const f=flight((m.origin+Math.imul(m.n+1,747796405))>>>0),log=[]
   // Both radio channels sample the same distribution of local scenes.
   const r=m.radio,choice=r&&tune(r,rand(r),rand(r))
   const view=observer(m,f,!!choice?.amber,render,true)
   while(!f.done)move(m,f,log,false,view)
   if(choice&&f.got)deliver(r,choice,{hp:100*choice.h,energy:100*choice.e},100)
   learn(m,log)
  }
 }
 function exam(m,n=100,base=0x8c433900,render,observer=see){
  let picked=0,returned=0,hits=0,found=0,dock=0
  for(let i=0;i<n;i++){
   const f=flight((base+Math.imul(i,914579))>>>0)
   const view=observer(m,f,i%2===1,render,false)
   if(view){found+=+(dist(view[0],f.target)<52);dock+=+(dist(view[1],f.home)<56)}
   while(!f.done)move(m,f,null,true,view)
   picked+=+f.carry;returned+=+f.got;hits+=+!!f.hit
  }
  return {picked,returned,hits,found,dock}
 }
 return {create,flight,see,move,learn,practice,exam,dist,dt,unlock,chance,tune,deliver}
})()
if(typeof module!=='undefined')module.exports=Wing
