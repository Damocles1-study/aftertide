const fs=require('fs'),assert=require('node:assert/strict')
const {Trade,Town,Sea}=Function(['town','sea','trade'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+';return {Trade,Town,Sea}')()
const copy=m=>JSON.parse(JSON.stringify(m))
// Independent port-by-port recursion, no generated routes or Trade transitions.
function audit(m){
 let units=-1,spend=Infinity,checked=0
 function search(i,mask,left,n,c){
  if(left===0){
   if(i!==0||mask!==15)return
   checked++
   if(n>units||n===units&&c<spend){units=n;spend=c}
   return
  }
  const src=m[i]
  for(let j=0;j<(left===1?1:4);j++){
   if(i===j)continue
   const dst=m[j],next=mask|(1<<j)
   if(next!==15&&left<=2)continue
   search(j,next,left-1,n,c)
   for(let k=0;k<3;k++)for(let amount=1;amount<=2;amount++){
    if(amount>=src.stock[k]||amount+dst.store[k]>dst.need[k])continue
    const buy=Town.price(src,k)*amount,total=buy+((i+2)%4===j?2:1)
    if(dst.money<total)continue
    src.stock[k]-=amount;dst.store[k]+=amount;dst.money-=total;src.money+=buy
    search(j,next,left-1,n+amount,c+total)
    src.stock[k]+=amount;dst.store[k]-=amount;dst.money+=total;src.money-=buy
   }
  }
 }
 search(0,1,5,0,0)
 return {checked,units,spend}
}
const sum=xs=>xs.reduce((a,b)=>a+b,0)
function count(root){
 const m=Trade.snapshot(root)
 return [root.p.cash+sum(m.map(c=>c.money)),...[0,1,2].map(k=>sum(m.map(c=>c.stock[k]+c.store[k])))]
}
let seed=6933,wins=0,same=0,one
const roll=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>12)%n
for(let i=0;i<32;i++){
 const root=Sea.init(Town.create())
 if(i)for(let j=0;j<4;j++){
  const c=Sea.city(root,j)
  c.money=roll(66);c.stock=c.stock.map(()=>roll(10));c.store=c.need.map(n=>roll(n+3));c.mood=roll(100)
 }
 const before=JSON.stringify(root),m=Trade.snapshot(root)
 const l=Trade.learner(m,6933+i*37)
 for(let t=0;t<20;t++)Trade.batch(l)
 const best=Trade.exact(m)
 assert.deepEqual(audit(copy(m)),{checked:best.checked,units:best.units,spend:best.spend})
 assert.equal(JSON.stringify(root),before)
 assert.ok(l.best.units<=best.units)
 if(l.best.units===best.units){same++;assert.ok(l.best.spend>=best.spend);wins+=+(l.best.spend===best.spend)}
 if(!i){one=copy(root);console.log('Starting market',best.checked,best.units,best.spend,'learner',l.best.units,l.best.spend)}
 const totals=count(root),s={}
 assert.ok(Trade.start(root,s,l,best,'exact'))
 assert.ok(!Trade.start(root,s,l,l.best,'repeat'))
 for(let j=0;j<5;j++){
  s.freight=copy(s.freight)
  Trade.step(root,s,5,()=>{})
  assert.deepEqual(count(root),totals)
 }
 assert.equal(s.freight.paid,best.spend);assert.equal(s.freight.delivered,best.units)
 const saved=JSON.stringify(root)
 Trade.step(root,s,10,()=>{});assert.equal(JSON.stringify(root),saved)
}
console.log('32 markets exact verified, learner tied units',same,'tied both',wins)
const l=Trade.learner(Trade.snapshot(one),1),p=Trade.exact(l.input),s={}
Trade.start(one,s,l,p,'exact')
Sea.city(one,p.legs[0].b).money=0
assert.ok(!Trade.start(one,{},l,p,'stale'))
const before=JSON.stringify(one)
Trade.step(one,s,5,()=>{});assert.equal(JSON.stringify(one),before)
assert.ok(s.freight.legs[0].skipped)
assert.equal(s.freight.replans,1)
for(const useProof of [true,false]){
 const r=Sea.init(Town.create()),l=Trade.learner(Trade.snapshot(r),6933),s={round:3}
 for(let i=0;i<20;i++)Trade.batch(l)
 const route=useProof?Trade.exact(l.input):l.best
 Trade.start(r,s,l,route,'test')
 const original=copy(s.freight.legs[0])
 Sea.city(r,2).money+=19
 const counts=count(r)
 Trade.step(r,s,5,()=>{});assert.equal(s.freight.replans,1)
 assert.deepEqual(s.freight.legs[0],original)
 for(let i=1;i<5;i++){
  assert.equal(s.freight.legs[i].a,s.freight.legs[i-1].b)
  Trade.step(r,s,5,()=>{})
 }
 assert.equal(s.freight.legs[4].b,0);assert.deepEqual(count(r),counts)
}
