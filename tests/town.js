const assert=require('node:assert/strict')
const T=Function(require('fs').readFileSync('src/town.js','utf8')+';return Town')()
const tick=(s,n)=>{for(let j=0;j<n;j++)T.tick(s,{},1/60)}
function go(s,id){
 s.to={id}
 for(let i=0;i<480&&s.to;i++)T.tick(s,{},1/60)
 assert.ok(T.dist(s.p,T.get(s,id))<=116)
}
function check(s){
 let all=[s.p,...s.people]
 assert.equal(all.reduce((sum,n)=>sum+n.cash,s.port+s.money),662)
 for(const x of [...s.stock,...s.bins,...s.store,...all.flatMap(n=>n.bag),s.port,s.money,...all.map(n=>n.cash)])assert.ok(x>=0&&Number.isInteger(x))
}
const s=T.create()
assert.equal(T.act(s,4,'donate'),false)
go(s,3)
const price=T.price(s,0)
assert.ok(T.act(s,3,'buy'))
assert.ok(T.price(s,0)>=price)
assert.ok(T.act(s,3,'sell'))
go(s,0);assert.ok(T.act(s,0,'work'));tick(s,145);assert.equal(s.p.bag[0],3)
go(s,4);assert.ok(T.act(s,4,'supply'));assert.equal(s.delivered,5);check(s)
const friends=T.create(),idle=T.create()
for(const id of [6,7,8]){
 go(friends,id);friends.selected=T.get(friends,id).fav
 assert.ok(T.act(friends,id,'talk'));assert.ok(T.act(friends,id,'gift'))
 assert.equal(T.act(friends,id,'gift'),false)
 assert.ok(T.act(friends,id,'plan'));assert.ok(T.get(friends,id).trade)
 assert.ok(T.act(friends,id,'plan'));assert.ok(!T.get(friends,id).trade)
}
assert.equal(T.friends(friends),3)
const copy=JSON.parse(JSON.stringify(friends));tick(copy,1100);tick(friends,1100)
assert.deepEqual(copy,friends)
for(const v of [idle,friends]){
 while(v.day<=2)T.tick(v,{},1/60)
 console.log({friends:T.friends(v),morale:v.mood,safe:v.protected,story:v.saved})
 check(v)
}
assert.ok(friends.saved&&friends.mood>idle.mood&&!idle.saved)
for(const v of [idle,friends]){
 v.speed=4
 for(let j=0;j<150;j++){tick(v,1800);check(v)}
 assert.ok(v.people.every(n=>n.visits>50))
}
console.log('Verified movement, trading, friendship, rerouting, saving, two world outcomes and 150 further tides.')
