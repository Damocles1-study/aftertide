const assert=require('node:assert/strict')
const W=require('../src/wild'),Bird=require('../src/wing')
const D=require('../src/delta')
// Exhaustive duality check over all 2^9 gate layouts.
for(let mask=0;mask<512;mask++){
 const d={built:[],fixed:D.cells.filter(o=>mask&(1<<o.id)).map(o=>o.id)}
 const cut=D.cut(d),route=D.routes(d)
 assert.deepEqual(D.surviving(d,cut),[])
 assert.equal([...cut.toString(2)].filter(i=>i==='1').length,route.length)
 assert.equal(new Set(route.map(i=>i%3)).size,route.length)
 assert.equal(new Set(route.map(i=>Math.floor(i/3))).size,route.length)
}
for(let round=1;round<=3;round++)for(let wave=0;wave<3;wave++){
 const d=D.create(wave,round)
 const buildable=D.cells.filter(o=>!d.fixed.includes(o.id)&&!d.ruined.includes(o.id))
 let solutions=0
 for(const a of buildable)for(const b of buildable){
  const open=[...d.fixed,a.id,b.id]
  const expected=[[0,4,8],[0,5,7],[1,3,8],[1,5,6],[2,3,7],[2,4,6]].some(t=>t.every(i=>open.includes(i)))
  assert.equal(D.routes({...d,built:[a.id,b.id]}).length===3,expected)
  solutions+=+expected
 }
 assert.ok(solutions>0)
}
const gates=[[4,8],[3],[1,3]]
{
 const d=D.create()
 D.use(d,D.cells[6]);assert.equal(d.route.length,1)
 D.use(d,D.cells[6]);assert.deepEqual(d.built,[])
 gates[0].forEach(i=>D.use(d,D.cells[i]))
 assert.equal(d.boats.length,3)
 for(let i=0;i<60*15;i++)D.step(d,{x:0,y:0},1/60,()=>{})
 assert.equal(d.boats.length,0)
}
function expedition(seed=0){
 let s=W.create(1,seed),visited=[],seals=0,tow=false,escort=false
 function emit(k,o,v){
  if(k==='port')visited.push(v)
  if(k==='seal')seals++
  if(k==='repel')s.p.energy=Math.min(100,s.p.energy+14)
 }
 for(let i=0;i<180*60&&!s.done;i++){
  if(s.choose){
   if(s.n<4)W.perk(s,s.n-1)
   else s.choose=false
   s=JSON.parse(JSON.stringify(s))
  }
  tow||=!!s.tow;escort||=!!s.convoy
  const p=s.p,d=s.delta
  let g=W.goal(s)
  if(d&&!d.boats.length&&!d.retry){
   g=D.cells[gates[d.wave].find(i=>!d.built.includes(i))]
   if(D.near(p,g,92))D.use(d,p)
  }
  if(d&&i%80===0)s=JSON.parse(JSON.stringify(s))
  g||=p
  const stop=s.n===3&&W.dist(p,g)<40&&!W.full(s)||d&&W.dist(p,g)<71
  s.ready=true
  const pulse=!!(d&&d.marks.length&&D.near(p,g,300))||s.eddies.some(o=>W.dist(o,p)<138&&!o.ban)||s.shades.some(o=>W.dist(o,p)<235)
  W.tick(s,{x:stop?0:g.x-p.x,y:stop?0:g.y-p.y,pulse},1/60,emit)
  assert.ok(p.x>=0&&p.x<=W.width&&p.y>=0&&p.y<=W.height)
 }
 assert.deepEqual(visited,[0,1,2,3,4,5]);assert.ok(s.done&&tow&&escort);assert.equal(seals,2)
 console.log('Six stops, nine ships, escort, tow, three deposits, reload',s.t,s.sinks)
}
for(const seed of [0,1,2,3,4,6933,38191,123456789,4294967295])expedition(seed)
assert.notDeepEqual(W.create(1,1).eddies,W.create(1,2).eddies)
const s=W.create()
W.tick(s,{x:1,y:0},1/60);assert.equal(s.t,0)
s.ready=true;s.p.hp=0
W.tick(s,{x:0,y:0},1/60)
assert.ok(!s.ready&&s.sinks===1&&s.p.hp===100)
s.n=2;W.stage(s)
s.convoy={x:s.p.x+530,y:s.p.y,hp:100,ward:0}
assert.equal(W.goal(s),s.convoy)
s.ready=true;s.shades.push({x:s.p.x+200,y:s.p.y,age:0})
W.tick(s,{x:0,y:0,pulse:true},1/60)
assert.equal(s.shades.length,0)
assert.equal(s.scared,1)
// Legacy motor-only regression. The privileged observation exists only in this fixture.
const fixture=(_,f)=>[f.target,f.home,...f.rocks]
for(const seed of [6933,31,41]){
 const seen=new Set(Array.from({length:20000},(_,i)=>(seed+Math.imul(i+1,747796405))>>>0))
 for(const [base,n] of [[0x8c433900,200],[0x51fea732,500]])for(let i=0;i<n;i++){
  const q=(base+Math.imul(i,914579))>>>0
  assert.ok(!seen.has(q));seen.add(q)
 }
 let m=Bird.create(seed)
 const tests=[]
 for(const n of [0,500,2000,5000,10000,20000]){
  Bird.practice(m,n-m.n,null,fixture)
  const before=JSON.stringify(m),result=Bird.exam(m,200,undefined,null,fixture)
  assert.equal(before,JSON.stringify(m))
  assert.ok(result.picked>=result.returned)
  tests.push(result.returned)
  m=JSON.parse(before)
 }
 const final=Bird.exam(m,500,0x51fea732,null,fixture)
 const before=JSON.stringify(m)
 let moving=0
 for(let i=0;i<500;i++){
  const f=Bird.flight((0x51fea732+Math.imul(i,914579))>>>0)
  while(!f.done){
   f.home.x=165*Math.sin(f.t*.18);f.home.y=110*Math.sin(f.t*.27)
   Bird.move(m,f,null,true,fixture(m,f))
  }
  moving+=+f.got
 }
 assert.equal(before,JSON.stringify(m))
 console.log('Seed',seed,'frozen returns / 200',tests,'final unseen suite',final,'moving',moving)
 assert.ok(tests[0]<10&&tests.at(-1)>100)
 // Unlocking after 5,000 simulated flights is a benchmark checkpoint.
 // In the game it is the player's next tide that switches on the radio.
 const supply=Bird.create(seed)
 Bird.practice(supply,5000,null,fixture)
 const r=Bird.unlock(supply)
 assert.equal(Bird.chance(r,.1,.9),.5)
 assert.equal(Bird.chance(r,.9,.1),.5)
 Bird.practice(supply,5000,null,fixture)
 const accuracy=()=>{let hit=0
  for(let h=0;h<20;h++)for(let e=0;e<20;e++)if(h!==e&&(Bird.chance(r,h/20,e/20)>.5)===(h<e))hit++
  return hit}
 console.log('Radio',seed,r.n,'updates, preferred lower gauge',accuracy(),'/ 380')
 assert.ok(accuracy()>330)
 const boat={energy:94,hp:68}
 const amber={h:1,e:.5,amber:true,prob:.5}
 Bird.deliver(r,amber,boat,140)
 assert.deepEqual(boat,{energy:94,hp:117})
 Bird.deliver(r,{...amber,amber:false},boat,140)
 assert.deepEqual(boat,{energy:100,hp:117})
}
