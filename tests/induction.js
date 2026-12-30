const assert=require('node:assert/strict'),I=require('../src/induction'),S=require('../src/shoal'),fs=require('node:fs')
const {Town,Sea,Trade,bedWorld}=Function(['town','sea','trade','shoal'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+';return {Town,Sea,Trade,bedWorld:Shoal}')()
const seeds=[1,2,3,4,6933,38191,123456789,4294967295]
const sum=a=>a.reduce((s,n)=>s+n,0)
function voyage(seed,control=false){
 let m=I.create()
 const root=Sea.init(Town.create()),bed={seed,pieces:[0,0,0],sent:0}
 root.sea.expedition={p:{energy:0},round:1}
 let hits=0,used=0
 for(let n=0;n<120;n++){
  const before=bedWorld.gaps(root),xs=S.options(seed,n,m.mode)
  const plan=I.choose(m,xs,before)
  const x=xs[control?0:plan.pick],y=S.open(seed,n,m.mode,x)
  const result=bedWorld.harvest(root,bed,y),after=bedWorld.gaps(root)
  assert.equal(sum(before)-sum(after),+(result>=0))
  if(n>=40){
   const k=(y+S.mix(seed+43)%3)%3
   hits+=+(before[k]===Math.max(...before));used+=+plan.used
  }
  I.learn(m,x,y,before,after,plan,control)
  if(n===42)m=JSON.parse(JSON.stringify(m))
 }
 assert.equal(new Set(m.links).size,3)
 assert.ok(!m.links.includes(-1))
 return {hits,used,m}
}
function run(seed,replay){
 const m=I.create(),seen=new Set()
 let warm=0,test=0,hits=0
 const gap=[8,9,7]
 for(let n=0;n<256;n++){
  if(n&&n%32===0)I.switchBank(m,replay)
  const xs=S.options(seed,n,m.mode),plan=I.choose(m,xs,gap),x=xs[0],y=S.open(seed,n,m.mode,x)
  if(n<32)seen.add(x.join())
  const r=I.learn(m,x,y,gap,gap,plan,true)
  if(n===31){
   const t=m.banks[0].tool
   for(let i=0;i<27;i++){
    const v=[i%3,Math.floor(i/3)%3,Math.floor(i/9)]
    if(!seen.has(v.join())){
     test++
     hits+=+(I.predict(t,v)===S.open(seed,2000+i,0,v))
    }
   }
  }
  if(n>=64&&n%32<10)warm+=+(r.pred===y)
  if(n===0)assert.equal(r.pred,-1)
  assert.ok(m.banks.every(b=>b.pages.length<=24&&b.vault.length<=24&&b.recent.length<=12))
 }
 assert.ok(JSON.stringify(m).length<40000)
 return {warm,test,hits}
}
let rows=seeds.map(seed=>{
 const {hits,used,m}=voyage(seed),base=voyage(seed,true),r=run(seed,true)
 return {seed,hit:m.hit,active:m.total,used,priority:hits,first:base.hits,heldout:r.hits,test:r.test,back:r.warm,forget:run(seed,false).warm}
})
console.table(rows)
const totals=Object.fromEntries(Object.keys(rows[0]).slice(1).map(k=>[k,sum(rows.map(r=>r[k]))]))
console.log(totals)
assert.ok(totals.priority>totals.first&&totals.back>totals.forget&&totals.heldout>totals.test*.6)
// Identical observations, different available operands. Always open the
// first shell so neither arm can select a more convenient test distribution.
function transfer(seed,reuse){
 const m=I.create(),gap=[5,8,2]
 let hit=0
 for(let n=0;n<120;n++){
  if(n===40)I.switchBank(m)
  if(!reuse)m.lex=[]
  const xs=S.options(seed,n,m.mode),x=xs[0],y=S.open(seed,n,m.mode,x)
  const b=m.banks[m.mode]
  if(n>=60)hit+=+(I.predict(b.tool||b.trial,x)===y)
  I.learn(m,x,y,gap,gap,I.choose(m,xs,gap),true)
 }
 return hit
}
const reuse=sum(seeds.map(s=>transfer(s,true))),flat=sum(seeds.map(s=>transfer(s,false)))
console.log({reuse,flat,n:seeds.length*60})
assert.ok(reuse>flat*1.5)
// Deposit while a manifest is at sea. Replan exactly once, retain the prefix.
{
 const root=Sea.init(Town.create()),s=root.sea.expedition={round:1,p:{energy:0}}
 const market=Trade.snapshot(root),l=Trade.learner(market,12),bed={seed:12,pieces:[3,0,0],sent:0}
 assert.ok(Trade.start(root,s,l,Trade.exact(market),'test'))
 assert.ok(bedWorld.harvest(root,bed,0)>=0)
 Trade.step(root,s,5,()=>{})
 assert.equal(s.freight.replans,1)
 while(s.freight.index<5)Trade.step(root,s,5,()=>{})
 assert.equal(sum(bedWorld.gaps(root)),sum(market.flatMap(c=>c.need.map((v,k)=>v-c.store[k])))-1-s.freight.delivered)
 for(let i=0;i<4;i++)Sea.city(root,i).store=Sea.city(root,i).need.slice()
 bed.pieces[1]=3
 assert.equal(bedWorld.harvest(root,bed,1),-2)
 assert.equal(s.p.energy,12)
}
// An abrupt change should retire an active predictor, then allow recovery.
{
 const m=I.create(),gap=[1,1,1]
 for(let i=0;i<1200;i++){
  const xs=S.options(31,i,0),x=xs[0]
  const y=(x[0]+x[1]+Number(i>=80))%3
  I.learn(m,x,y,gap,gap,I.choose(m,xs,gap),true)
  if(i===79)assert.ok(m.banks[0].tool)
  if(i===82)assert.equal(m.banks[0].tool,null)
 }
 const b=m.banks[0]
 assert.ok(b.tool&&b.won>=2&&b.lost>0)
 assert.ok(b.pages.some(r=>r.change===-2))
 assert.ok(JSON.stringify(m).length<40000)
 console.log('Market replan, retirement, relearning, bounded history OK',b.won,b.lost,JSON.stringify(m).length)
}
