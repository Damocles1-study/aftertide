const assert=require('node:assert/strict')
const fs=require('fs')
const localStorage={getItem(){return null},setItem(){}}
const fixtures=require('./legacy-save.json')
function test(){
 g=JSON.parse(fixtures[0]);brain=JSON.parse(fixtures[1])
 const hand=g.b.hand.slice(),seed=g.seed
 migrate(g);migrate(g)
 assert.deepEqual(g.b.hand,hand);assert.equal(g.seed,seed)
 resolve();assert.equal(g.b.turn,3)
 assert.ok(Object.values(brain.q).flat().every(Number.isFinite))
 g=JSON.parse(fixtures[2]);migrate(g);next();assert.equal(g.phase,'fork')
 const reload=()=>{let data=JSON.stringify(g);g=JSON.parse(data);migrate(g);assert.equal(JSON.stringify(g),data)}
 const verify=()=>{
  assert.equal(Object.values(g.cash).reduce((a,b)=>a+b),240)
  assert.ok(Object.values(g.cash).every(v=>v>=0))
  assert.equal(g.reserve.length+g.deck.length,new Set([...g.deck,...g.reserve]).size)
  assert.ok(g.lead===null||g.deck.includes(g.lead))
  reload()
 }
 let reached=[0,0]
 for(let n=0;n<256;n++){
  fresh(73+n);g.rune=2;g.phase='story'
  for(let s=0;s<5;s++){
   choose(0);hit(2000,'test');reward('heal')
   if(s===4)break
   if(!s)trade('sell')
   next();verify()
   const id=s*2+((n>>s)&1)
   assert.equal(fork(id+2),false)
   assert.ok(fork(id));verify()
   assert.equal(fork(id),false)
   assert.ok(settle((n>>(4+s))&1))
   assert.ok(!settle(1));verify()
   assert.ok(g.deck.includes(12+id))
   assert.ok(prepare('lead',12+id))
   assert.ok(prepare('swap',12+id))
   assert.equal(g.lead,null)
   assert.ok(prepare('swap',12+id))
   assert.ok(prepare('lead',12+id))
  }
  const child=g.path[0]===0&&g.path[2]===4&&g.path[3]===6&&(n&208)===0
  const scale=g.path[0]===1&&g.path[2]===5&&g.path[3]===7&&(n&208)===0&&!g.paper&&g.cash.bank>=12
  assert.equal(canFinish(5),child)
  assert.equal(canFinish(6),scale)
  if(child){reached[0]++;finish(5)}
  if(scale){reached[1]++;finish(6)}
  verify()
 }
 assert.deepEqual(reached,[4,3])
 for(let s=0;s<5;s++){
  fresh(8);g.stage=s;g.phase='story';g.rune=0
  prepare('swap',0);prepare('swap',1);assert.equal(prepare('swap',2),false)
  prepare('lead',4);choose(0);assert.equal(g.b.hand[0],4)
  assert.equal(prepare('swap',0),false)
  play(0)
  for(let t=0;t<30;t++){
   g.b.turn++;round()
   assert.ok(!g.b.hand.some(v=>[0,1,4].includes(v)))
   assert.ok(g.b.ai.hand.includes(g.b.ai.act))
  }
 }
 for(let id=12;id<20;id++){
  fresh(id);g.stage=4;g.rune=0;choose(0)
  const b=g.b
  b.hand=[id];b.guard=8;b.arrows=0;g.hp=30
  b.mark=({14:'岩',17:'风',19:'潮'})[id]||''
  if(id===17)b.block=50
  assert.ok(play(0))
  assert.equal(b.max-b.hp,[0,8,13,0,0,15,0,15][id-12])
  assert.equal(b.guard,[13,8,8,8,13,8,8,13][id-12])
  if(id===15)assert.equal(b.arrows,2)
  if(id===18)assert.ok(g.hp===34&&b.used.includes(18))
 }
 for(let a=6;a<=9;a++)for(let evade of [true,false]){
  fresh(819);g.stage=a-5;choose(0)
  const b=g.b
  b.ai.act=a;b.ai.power=12;b.danger=[]
  b.offense=evade?1:2;b.moves=evade?2:1;b.sp=evade?2:1;b.energy=0
  const h=g.hp
  resolve()
  assert.equal(h-g.hp,evade&&a!==8?0:12)
 }
 console.log('v1.0 battle & market migrated, 256 branches, 8 skills and 4 special intents verified. Eligible branch counts',reached)
}
eval(['src/game.js','src/routes.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\n('+test+')()')
