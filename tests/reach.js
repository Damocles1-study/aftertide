const fs=require('fs'),assert=require('node:assert/strict')
const {Reach:R,Town,Sea}=Function(['town','sea','reach'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+';return {Reach,Town,Sea}')()
const events=[]
const run=(s,n,input={})=>{for(let i=0;i<n;i++)R.tick(s,input,1/60,k=>events.push(k))}
const fresh=()=>({...R.create(),ready:true})
let s=fresh()
run(s,40,{burst:true})
assert.equal(events.filter(k=>k==='hit').length,3)
assert.equal(s.cleared.length,0)
run(s,70,{attack:true})
assert.deepEqual(s.cleared,[0])
s.p.hp=40
run(s,1,{assist:true})
assert.equal(s.p.hp,76)
const copy=JSON.parse(JSON.stringify(s))
run(s,240,{x:1,y:-1,attack:true})
run(copy,240,{x:1,y:-1,attack:true})
assert.deepEqual(s,copy)
s=fresh()
s.p.cd[2]=6
s.shots.push({...s.p,dmg:12,life:1,speed:10,r:0})
run(s,1,{dash:true})
assert.ok(s.p.hp===100&&s.p.cd[2]===0&&events.includes('evade'))
run(s,1500)
assert.ok(events.includes('down')&&events.includes('revive'))
for(const a of [...R.docks,...R.sites,...s.drops]){
 assert.ok(R.dist(a,R.bound({...a}))<1)
 for(const b of [...R.docks,...R.sites,...s.drops]){
  const path=R.route(a,b)
  const pos={x:a.x,y:a.y}
  for(let j=0;j<1600&&path.length;j++){
   const d=R.dist(pos,path[0]),r=R.angle(pos,path[0])
   if(d<11){path.shift();continue}
   pos.x+=5.9*Math.cos(r);pos.y+=5.9*Math.sin(r);R.bound(pos)
  }
  assert.ok(R.dist(pos,b)<12,JSON.stringify([a,b,path,pos]))
 }
}
s=fresh()
for(let i=0;i<5;i++){
 const dest=R.sites[i],p=s.p
 const path=R.route(p,dest)
 for(let k=0;k<3600;k++){
  if(s.cleared.includes(i)||s.won)break
  if(path.length&&R.dist(p,path[0])<11)path.shift()
  const foe=R.closest(p,s.enemies.filter(n=>n.i===i&&n.hp))
  const a=path[0]||foe
  const input=R.dist(p,a)>96||path.length?{x:a.x-p.x,y:a.y-p.y}:{}
  if(foe&&R.dist(foe,p)<315)Object.assign(input,{attack:true,burst:true,assist:true})
  run(s,1,input)
 }
 console.log('Stage',i+1,'at',s.t.toFixed(1),'HP',p.hp)
 assert.ok(i===4?s.won:s.cleared.includes(i))
}
assert.ok(events.includes('assist')&&events.includes('blink'))
const old=Sea.init(Town.create())
old.sea.reach=s
assert.ok(Sea.depart(old,2));Sea.arrive(old)
assert.equal(old.sea.reach,s)
assert.ok(!old.sea.towns[0].sea)
console.log('First burst, combo, ally, dodge, revive, routes, four rescues, boss, save and dock passed')
