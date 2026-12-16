const assert=require('node:assert/strict')
const R=require('../src/relay')
// Independent evaluation only: label-correcting shortest path search.
// No controller state, no weights or routes returned to the game.
function optimum(){
 const key=s=>[s.n,s.p,s.rice,s.wood,s.sent,s.used].join(',')
 const s=R.first(),q=[s],cost=new Map([[key(s),0]]),codes=new Map()
 let best=Infinity
 for(const a of q){
  if(cost.get(key(a))!==a.spent)continue
  if(codes.has(R.code(a)))assert.equal(codes.get(R.code(a)),key(a))
  codes.set(R.code(a),key(a))
  if(a.n===5){best=Math.min(a.spent,best);continue}
  for(let j=0;j<6;j++){
   const b={...a}
   R.step(b,j)
   assert.ok(b.rice+b.wood<=3&&b.wood>=0&&b.rice>=0)
   const k=key(b)
   if(!cost.has(k)||cost.get(k)>b.spent){cost.set(k,b.spent);q.push(b)}
  }
 }
 return {best,states:codes.size}
}
const {best,states}=optimum()
console.log('Optimal time',best,'states',states)
const seeds=[8173,1,2,3,4,5,6,7,8,9]
const results=[]
for(const seed of seeds){
 let m=R.create(seed)
 const checkpoints=[]
 for(let n=0;n<=25000;n++){
  if([0,100,500,1000,5000,25000].includes(n)){
   const saved=JSON.stringify(m),t=R.episode(m,false,true)
   assert.equal(JSON.stringify(m),saved)
   if(t.ports===5){
    assert.ok(t.spent>=best)
    assert.equal(t.frames.filter(f=>f.channel>=0&&R.levels[f.n].edges[f.channel][1]===7).length,16)
    assert.equal(t.total,244-t.spent)
   }
   checkpoints.push(t.ports===5?t.spent:t.ports+'/5')
   if(n===1000)m=JSON.parse(saved)
  }
  if(n<25000)R.episode(m)
 }
 const t=R.episode(m,false,true)
 results.push(t.ports===5?t.spent:null)
 console.log(seed,checkpoints.join(' '),JSON.stringify(m).length)
 if(seed===8173){
  assert.equal(t.spent,best)
  assert.equal(t.ports,5)
  console.log('actions',m.updates/2,'trades',t.frames.filter(f=>f.a===4).length)
 }
}
console.log('complete',results.filter(Boolean).length,'optimal',results.filter(x=>x===best).length)
