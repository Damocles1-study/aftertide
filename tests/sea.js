const assert=require('node:assert/strict'),fs=require('fs')
const {Sea,Town}=Function(['town','sea'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+';return {Sea,Town}')()
const clone=s=>JSON.parse(JSON.stringify(s))
const step=(s,n)=>{for(let i=0;i<n;i++)Sea.tick(s,{},1/60)}
function verify(s){
 let silver=s.p.cash+(s.sea.trip?.cargo?.pay||0)
 for(let j=0;j<4;j++){
  const q=Sea.city(s,j)
  assert.equal(q.city,j);assert.equal(q.total,s.total)
  assert.equal(q.day,s.day)
  if(s.city!==j){assert.ok(!q.p&&!q.sea)}
  silver+=q.money+q.port+q.people.reduce((a,n)=>a+n.cash,0)
  for(const x of [q.money,q.port,...q.stock,...q.store,...q.people.flatMap(n=>[n.cash,...n.bag])])assert.ok(x>=0&&Number.isInteger(x))
 }
 assert.equal(silver,4*630+32)
}
const old=Town.create()
old.people[0].bond=3;old.protected=2;old.saved=true;old.day=16;old.time=119;old.total=1919
const s=Sea.init(clone(old))
assert.deepEqual(s.people,old.people);assert.deepEqual(s.p,old.p)
assert.ok(Sea.link(s,2));assert.ok(Sea.depart(s,2,true))
step(s,125);verify(s)
const mid=clone(s)
step(s,190);step(mid,190)
assert.deepEqual(mid,s);assert.ok(s.sea.freight===1&&s.city===2)
assert.ok(Sea.city(s,0).saved)
step(s,1400)
assert.ok(s.sea.news.some(m=>m.includes('好友送')))
verify(s)
for(let j=0;j<50;j++){
 s.speed=4
 assert.ok(Sea.depart(s,(s.city+1)%4))
 step(s,1800);verify(s)
}
assert.ok(Sea.city(s,0).partner===2)
assert.equal(Sea.city(s,0).people[0].bond,3)
for(let j=0;j<24;j++){
 const q=Sea.init(Town.create())
 Sea.depart(q,2);step(q,320)
 q.sea.runs=j;Sea.begin(q)
 for(let i=0;i<9;i++)for(let z=0;z<(4-(i*7+j+1)%4)%4;z++)Sea.play(q,i)
 assert.ok(q.activity.win)
 const bag=clone(q.p.bag);Sea.play(q,0);assert.deepEqual(q.p.bag,bag)
}
console.log('Migration, transit, local trust, automatic freight, 50 tides across all ports, conservation and salt boards passed')
