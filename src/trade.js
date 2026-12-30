// One five-leg circuit per tide. Both methods query the same market simulator.
// The sampled policy has no access to the exact plan or its objective value.
const Trade=(()=>{
 const all=[0,1,2,3],N=5
 const copy=x=>JSON.parse(JSON.stringify(x))
 function snapshot(root){
  return all.map(i=>{
   const c=Sea.city(root,i)
   return {stock:c.stock.slice(),store:c.store.slice(),money:c.money,mood:c.mood,need:c.need.slice(),bias:c.bias.slice()}
  })
 }
 function offer(m,a,b,action){
  const k=(action-1)>>1,n=action?1+(action-1)%2:0
  if(!n)return {a,b,k,n:0,cost:0,fee:0}
  const src=m[a],dst=m[b]
  if(src.stock[k]<=n||Town.shortage(dst,k)<n)return null
  const cost=n*Town.price(src,k),fee=Math.abs(a-b)===2?2:1
  return dst.money>=cost+fee?{a,b,k,n,cost,fee}:null
 }
 function transfer(m,q,sign){
  if(!q.n)return
  const {a,b,n,k,cost,fee}=q
  m[a].stock[k]-=n*sign;m[b].store[k]+=n*sign
  m[a].money+=cost*sign;m[b].money-=(cost+fee)*sign
 }
 // A complete port sequence visits all four ports and ends back at port zero.
 function circuits(path=[0],out=[]){
  if(path.length===N){
   if(path[N-1]&&new Set(path).size===4)out.push([...path,0])
  }else for(const i of all)if(i!==path.at(-1))circuits([...path,i],out)
  return out
 }
 const routes=circuits()
 const better=(a,b)=>!b||a.units>b.units||a.units===b.units&&a.spend<b.spend
 const compatible=(r,prefix)=>prefix.every((q,j)=>r[j]===q.a&&r[j+1]===q.b)
 function exact(input,prefix=[]){
  const m=copy(input),legs=[]
  let best=null,checked=0
  function visit(route,t,units,spend){
   if(t===N){
    checked++
    if(!best||units>best.units||units===best.units&&spend<best.spend)best={units,spend,legs:legs.slice()}
    return
   }
   for(let i=0;i<7;i++){
    const q=offer(m,route[t],route[t+1],i)
    if(!q)continue
    legs[t-prefix.length]=q;transfer(m,q,1)
    visit(route,t+1,units+q.n,spend+q.cost+q.fee)
    transfer(m,q,-1)
   }
  }
  for(const r of routes)if(compatible(r,prefix))visit(r,prefix.length,0,0)
  return {...best,checked}
 }
 // Cross-entropy search over complete voyages. Learn route and loading
 // distributions by fitting the best fraction of each batch, with exploration.
 function learner(input,seed,prior,prefix=[]){
  const uniform=n=>Array(n).fill(1/n)
  const weights=[uniform(routes.length),...Array.from({length:16},()=>uniform(7))]
  if(prior)weights.forEach((row,i)=>row.forEach((v,j)=>row[j]=.6*v+.4*prior[i][j]))
  return {input:copy(input),seed,weights,prefix,trials:0,best:null,history:[]}
 }
 function batch(l){
  const sample=w=>{
   l.seed=(Math.imul(l.seed,1664525)+1013904223)>>>0
   let x=l.seed/4294967296
   for(let i=0;i<w.length;i++)if((x-=w[i])<=0)return i
   return w.length-1
  }
  const pop=[]
  const chance=l.weights[0].map((v,i)=>compatible(routes[i],l.prefix)?v:0)
  const total=chance.reduce((a,b)=>a+b)
  const valid=chance.map(v=>v/total)
  for(let i=0;i<80;i++){
   const m=copy(l.input),id=sample(valid),route=routes[id],p={id,units:0,spend:0,legs:[]}
   for(let j=l.prefix.length;j<N;j++){
    const a=route[j],b=route[j+1],act=sample(l.weights[1+a*4+b])
    const q=offer(m,a,b,act)||offer(m,a,b,0)
    transfer(m,q,1)
    p.legs.push(q);p.units+=q.n;p.spend+=q.cost+q.fee
   }
   if(better(p,l.best))l.best=p
   pop.push(p)
  }
  pop.sort((a,b)=>b.units-a.units||a.spend-b.spend)
  const counts=l.weights.map(w=>w.map(()=>.08))
  for(const p of pop.slice(0,10)){
   counts[0][p.id]++
   for(const q of p.legs)counts[1+q.a*4+q.b][q.n?1+q.k*2+q.n-1:0]++
  }
  counts.forEach((row,j)=>{
   const total=row.reduce((s,x)=>s+x,0)
   row.forEach((v,k)=>l.weights[j][k]=.52*l.weights[j][k]+.48*v/total)
  })
  l.trials+=pop.length;l.history.push([l.best.units,l.best.spend])
  if(l.history.length>60)l.history.shift()
 }
 function start(root,s,l,plan,kind){
  if(s.freight||!plan||JSON.stringify(l.input)!==JSON.stringify(snapshot(root)))return false
  s.freight={...copy(plan),kind,optimal:plan.checked!=null,expected:copy(l.input),index:0,t:0,paid:0,delivered:0,earn:0,replans:0}
  return true
 }
 function step(root,s,dt,emit){
  const f=s.freight
  if(!f||f.index>=N)return
  const q=f.legs[f.index]
  f.t+=dt
  if(f.t<5)return
  // Refresh the manifest at settlement. Other activities can change the
  // market between saves. Never debit an invalid or repriced order.
  const market=all.map(i=>Sea.city(root,i))
  const live=offer(market,q.a,q.b,q.n?1+q.k*2+q.n-1:0)
  const ok=live&&live.cost===q.cost
  if(ok){
   transfer(market,q,1);root.p.cash+=q.fee
   f.earn+=q.fee;f.paid+=q.cost+q.fee;f.delivered+=q.n
  }else q.skipped=true
  f.index++;f.t=0
  if(f.index<N){
   transfer(f.expected,q,1)
   const fresh=snapshot(root)
   if(JSON.stringify(fresh)!==JSON.stringify(f.expected)){
    const past=f.legs.slice(0,f.index)
    let tail
    if(f.optimal)tail=exact(fresh,past)
    else{
     const l=learner(fresh,s.round*1471+f.index+(root.sea.world||0),root.sea.tradeMemory,past)
     for(let i=0;i<20;i++)batch(l)
     tail=l.best
    }
    f.legs=past.concat(tail.legs);f.replans++
   }
   f.expected=fresh
  }else delete f.expected
  const msg=Sea.ports[q.a].name+' → '+Sea.ports[q.b].name+'　'+(!ok?'行情已变，空船':q.n?Town.goods[q.k]+' × '+q.n+'　运费 +'+q.fee:'空船调位')
  if(ok&&q.n){
   Town.report(market[q.a],msg);Town.report(market[q.b],msg)
   root.sea.news.unshift('白鹭 · '+msg);root.sea.news.length=Math.min(10,root.sea.news.length)
  }
  emit(msg)
 }
 return {snapshot,exact,learner,batch,start,step,routes}
})()
