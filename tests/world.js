const assert=require('node:assert/strict')
const fs=require('node:fs')
const localStorage={getItem(){return null},setItem(){}}
function test(){
 function check(){
  assert.equal(Object.values(g.cash).reduce((a,b)=>a+b),240)
  assert.ok(Object.values(g.cash).every(x=>Number.isInteger(x)&&x>=0))
  assert.ok(g.hp>=0&&g.hp<=40&&g.paper>=0)
  if(g.phase==='fight'){
   let b=g.b
   assert.ok(b.p>=0&&b.p<b.e&&b.e<=6&&b.sp>=0&&b.energy>=0)
   assert.equal(new Set(b.hand).size,b.hand.length)
   assert.ok(b.hand.every(i=>g.deck.includes(i)))
   assert.ok(b.ai.hand.includes(b.ai.act))
  }
  const assets=[...g.gear,...g.shop,...(g.b?.loot||[])]
  assert.deepEqual(assets.sort(),[0,1,2,3,4])
 }
 for(let mode of ['novice','forward','plan']){
  let wins=[0,0,0,0,0,0],rounds=0,loss=0
  for(let seed=1;seed<=500;seed++){
   fresh(seed)
   g.rune=seed%3;g.phase='story'
   for(let t=0;g.phase!=='end';t++){
    assert.ok(t<150);check()
    if(g.phase==='fork')fork(2*(g.stage-1)+((seed>>(g.stage+4))&1))
    else if(g.phase==='tale'){if(!settle((seed>>(g.stage+1))&1))settle(1)}
    else if(g.phase==='story')choose((seed>>g.stage)&1)
    else if(g.phase==='reward')reward(g.hp<28?'heal':g.b.prizes[0]??'heal')
    else if(g.phase==='market'){
     if(mode==='plan'){trade('redeem');for(let i of [2,0,3,1])trade('item',i);trade('rest')}
     else if(mode==='novice')for(let j=0;j<5;j++)trade(['buy','sell','return','item','rest','redeem'][random(6)],random(5))
     next()
    }else if(g.phase==='verdict')finish(4)
    else{
     let b=g.b
     rounds++
     while(dist()>1&&b.sp)step(1)
     let list=mode==='plan'?[5,15,0,19,3,1,12,17,11,7,10,13,9,16,2,14,18,4,6,8]:[...b.hand]
     for(let id of list){if(g.phase==='fight')play(b.hand.indexOf(id))}
     if(mode!=='novice'||seed%2===0){
      while(g.phase==='fight'&&basic(false)){}
      while(g.phase==='fight'&&basic(true)){}
     }
     if(g.phase==='fight')resolve()
    }
   }
   wins[g.won]++;check()
  }
  console.log(mode,wins,rounds)
 }
 fresh(812);choose(0);let t=0
 while(g.phase==='fight'&&++t<25)resolve()
 assert.equal(g.ending,0)
 for(let i=1;i<=4;i++){
  fresh(i);for(let s=0;s<5;s++){
   choose([1,0,0,i===2?1:0,0][s]);hit(500,'test');reward('heal');if(s<4){next();fork(s*2);settle(0)}
  }
  assert.equal(g.phase,'verdict')
  if(i===1)assert(g.proof.length>=2&&g.broken&&g.trust>=2)
  if(i===2)assert(!g.broken)
  if(i===3)assert(money()>=18)
  finish(i);check()
 }
 assert.equal(brain.ends.length,5)
 console.log('AI updates',brain.n,'contexts',Object.keys(brain.q).length)
}
eval(fs.readFileSync('src/game.js','utf8')+'\n'+fs.readFileSync('src/routes.js','utf8')+'\n('+test+')()')
