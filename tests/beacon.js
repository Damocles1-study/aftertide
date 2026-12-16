const assert=require('node:assert/strict')
const B=require('../src/beacon')
// Exhaustive cuts on original graph, independent of residual/split implementation.
function cut(edges,caps,mode){
 let cost=Infinity
 for(let bits=0;bits<64;bits++){
  const inside=u=>u===0||u!==7&&!!(bits&(1<<(u-1)))
  if(mode==='vertex'){
   const seen=new Set([0])
   for(const u of seen)edges.forEach(([a,b],i)=>{if(u===a&&!inside(b)&&caps[i])seen.add(b)})
   if(!seen.has(7))cost=Math.min(cost,bits.toString(2).split('1').length-1)
  }else{
   const v=edges.reduce((v,[a,b],i)=>v+(inside(a)&&!inside(b)?mode==='edge'?+!!caps[i]:caps[i]:0),0)
   cost=Math.min(cost,v)
  }
 }
 return cost
}
const s=B.create(),initial=B.score(s.net)
let first=[],wins=0,attempts=0
for(let n=0;n<150;n++){
 const l=B.level(n),{edges,depths,mode,target,budget}=l
 for(const m of Object.keys(B.modes)){
  const r=B.solve(edges,depths,m)
  assert.equal(r.value,cut(edges,depths,m))
  assert.equal(r.cost,r.value)
  assert.equal(r.paths.length,r.value)
  const stations=new Set()
  for(const path of r.paths){
   let u=0
   for(const i of path){
    assert.equal(edges[i][0],u)
    u=edges[i][1]
    if(u!==7&&m==='vertex'){assert.ok(!stations.has(u));stations.add(u)}
   }
   assert.equal(u,7)
  }
  r.used.forEach((x,i)=>assert.ok(x<=(m==='flow'?depths[i]:+!!depths[i])))
 }
 assert.ok(B.solve(edges,depths,mode).value<target)
 const fix=require('./planner')(edges,depths,mode,target,budget)
 assert.ok(fix.length<=budget&&B.solve(edges,B.apply(depths,fix),mode).value>=target)
 if(n===3)assert.deepEqual(['flow','edge','vertex'].map(m=>B.solve(edges,depths,m).value),[2,2,1])
 s.n=n;s.done=false
 for(let j=0;j<6&&!s.done;j++){
  if(s.net.samples)B.study(s.net,l)
  const pred=B.pictures(l).map(x=>B.see(s.net,x).label)
  s.fix=require('./planner')(edges,pred,mode,target,budget)
  attempts++
  const row=B.trial(s,l,pred)
  if(n===0)first.push(row)
  if(row.win)wins++
 }
 if(n<5)assert.ok(s.done)
}
assert.deepEqual(first.map(r=>r.win),[false,true])
assert.ok(B.score(s.net)>initial)
assert.ok(s.net.q.some(x=>x!==0))
assert.ok(JSON.stringify(s).length<100000&&s.log.length===12)
const restored=JSON.parse(JSON.stringify(s))
assert.equal(B.score(restored.net),B.score(s.net))
console.log({initial,first,wins,attempts,standard:B.score(s.net),storm:B.score(s.net,6),savedBytes:Buffer.byteLength(JSON.stringify(s))})
