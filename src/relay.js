const Relay=((B,Agent)=>{
 const levels=Array.from({length:5},(_,n)=>B.level(n))
 const labels=['上路','中路','下路','伐木','换木','卸米']
 const N=labels.length
 const docks=levels.map(l=>Array.from({length:8},(_,u)=>{
  const route=[-1,-1,-1]
  l.edges.forEach(([a,b],i)=>{if(a===u)route[b===7?1:a===4?2:(b-1)%3]=i})
  return route
 }))
 const first=()=>({n:0,p:0,rice:2,wood:0,sent:0,used:0,spent:0})
 const price=n=>n%2===0?2:1
 function code(s){
  return (s.used*8192+s.n*1024+s.p*128+s.sent*16+s.rice*4+s.wood).toString(36)
 }
 const used=(s,i)=>(s.used>>>(2*i))&3
 function step(s,a,report){
  const l=levels[s.n],rate=price(s.n),p=s.p
  let cost=1,bonus=0,info='',channel=-1
  function blocked(){cost=2;info='未能执行'}
  if(a<3){
   const i=docks[s.n][p][a]
   if(i<0)blocked()
   else{
    const times=used(s,i),[u,v]=l.edges[i]
    const cap=l.mode==='flow'?l.depths[i]:Math.min(l.depths[i],1)
    const repair=times===cap
    const busy=l.mode==='vertex'&&v!==7&&l.edges.some((e,j)=>e[1]===v&&used(s,j))
    if(busy||times>cap||(times&&l.mode!=='flow')||(repair&&!s.wood))blocked()
    else{
     channel=i;s.used+=1<<(2*i)
     if(repair)s.wood--
     s.p=v
     if(report)info=(repair?'耗木开闸 · ':'')+B.names[u]+' → '+B.names[v]
     if(v===7){
      s.p=0;s.sent++;bonus+=9
      if(s.sent===l.target){
       s.n++;s.sent=0;s.used=0
       bonus+=20
       if(s.n<5&&s.rice+s.wood<3)s.rice++
      }
     }
    }
   }
  }else if(p)blocked()
  else if(a===3&&s.rice+s.wood<3){s.wood++;cost=4;info='伐木 +1'}
  else if(a===4&&s.rice&&s.rice+s.wood-1+rate<=3){
   s.rice--;s.wood+=rate;if(report)info='用一米换 '+rate+' 木'
  }else if(a===5&&s.rice){s.rice--;info='卸下一袋米'}
  else blocked()
  s.spent+=cost
  if(report)Object.assign(report,{channel,info,cost})
  return bonus-cost
 }
 function episode(m,train=true,trace=false){
  const s=first(),frames=[],seq=[]
  const epsilon=train?Math.max(.18,.60*Math.exp(-m.episodes/1200)) :0
  const brain=train?m:{seed:4731,table:m.table}
  let total=0
  while(s.n<5&&s.spent<155){
   const key=code(s),a=Agent.choose(brain,key,N,epsilon)
   const f=trace?{...s,a}:null
   const r=step(s,a,f)
   if(train){
    const next=code(s)
    Agent.learn(m,key,a,r,next,N,s.n===5)
    seq.push([key,a,r,next,s.n===5])
   }
   total+=r
   if(f)frames.push({...f,after:{...s},reward:r})
  }
  if(train){
   for(let i=seq.length-1;i>=0;i--){
    const [key,a,r,next,terminal]=seq[i]
    Agent.learn(m,key,a,r,next,N,terminal)
   }
   m.episodes++
  }
  return {ports:s.n,sent:s.sent,spent:s.spent,total,frames}
 }
 return {levels,labels,first,code,step,episode,price,used,create:Agent.create}
})(typeof module==='undefined'?Beacon:require('./beacon'),typeof module==='undefined'?Skipper:require('./skipper'))
if(typeof module!=='undefined')module.exports=Relay
