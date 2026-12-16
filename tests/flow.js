const fs=require('fs'),assert=require('node:assert/strict')
const Flow=Function(fs.readFileSync('src/flow.js','utf8')+';return Flow')()
function pilot(s,collect=true){
 const p=s.p,b=s.boss,l=Flow.levels[s.stage]
 const cmd={right:true,attack:true}
 if(s.fade>0||s.dead>0||s.freeze>0)return {}
 if(Flow.arena(s)){
  const dx=b.x-p.x
  cmd.left=dx< -96;cmd.right=dx>96
  cmd.magic=p.energy===100&&Math.abs(dx)<500
  if(b.mode==='wind'&&b.clock<.13){
   cmd.jump=b.move==='wave'||b.move==='rush'
   cmd.dodge=b.move==='star'||b.move==='rain'
  }
 }else{
  let gap=l.gaps.find(([a,z])=>p.x<z-16)
  let trap=l.traps.find(x=>x>p.x)
  let memory=s.drops.find(d=>d.type==='trace'&&!d.got)
  if(gap&&gap[0]-p.x<40&&p.ground>=0&&p.x<gap[0]+16)cmd.jump=true
  if(p.ground>=0&&trap&&trap-p.x<121&&trap-p.x>75)cmd.jump=true
  if(collect&&memory&&memory.x-p.x<266&&memory.x-p.x>167&&p.ground>=0)cmd.jump=true
  if(p.ground>=0&&s.platforms[p.ground].move&&p.x>s.platforms[p.ground].x+114)cmd.jump=true
  if(p.ground===-1&&p.vy<45&&p.jumps<2){
   if(gap&&p.x>=gap[0]&&gap[1]-p.x>132)cmd.jump=true
   if(collect&&memory&&memory.x-p.x<156&&memory.x>p.x)cmd.jump=true
  }
  if(gap&&gap[1]-gap[0]>400&&p.x>=gap[0]+240&&p.x<gap[1]-70&&p.y>108&&p.vy< -10&&p.jumps===2)cmd.dodge=true
 }
 return cmd
}
function journey(collect){
 let s=Flow.create(),st=0,events={},lastX=0
 for(let j=0;j<120*400&&!s.done;j++){
  const input=pilot(s,collect)
  Flow.tick(s,input,1/120,e=>{events[e.type]=(events[e.type]||0)+1})
  if(!Number.isFinite(s.p.x+s.p.y)||s.p.hp<0)throw Error('bad state')
  if(j%355===0)s=JSON.parse(JSON.stringify(s))
  if(j%1200===0){console.log(s.stage,Math.round(s.p.x),s.p.hp,s.boss.hp,s.traces);if(j&&s.stage===st&&lastX===s.progress&&!Flow.arena(s))throw Error('stuck at '+lastX);lastX=s.progress;st=s.stage}
 }
 console.log(s.done,s.seconds,s.falls,s.traces,events)
 assert.ok(s.done)
 assert.equal(events.win,5)
 if(collect)assert.equal(s.traces.length,5)
}
module.exports=pilot
if(require.main===module){journey(true);journey(false)}

if(require.main===module){
 let s=Flow.create(),step=(input={})=>Flow.tick(s,input,1/120)
 // Inaction is not a pause. Enemies advance and the boss can defeat an idle player.
 const x=s.birds[0].x
 for(let i=0;i<60;i++)step()
 assert.ok(s.birds[0].x<x)
 s.p.x=Flow.target(s)
 for(let i=0;i<120*60&&!s.falls;i++)step()
 assert.equal(s.falls,1)
 for(let i=0;i<150;i++)step()
 assert.ok(s.p.hp===10&&Flow.arena(s)&&s.boss.hp===s.boss.max)
 s=Flow.create();step({jump:true})
 for(let i=0;i<52;i++)step()
 step({jump:true})
 assert.ok(s.p.jumps===2&&s.p.vy>750)
 for(let i=0;i<10;i++)step()
 step({jump:true})
 assert.ok(s.p.vy<650)
 s=Flow.create();s.attacks.push({type:'star',x:s.p.x,y:0,life:.17})
 step({dodge:true});assert.ok(s.p.perfect&&s.p.hp===10&&s.p.energy>20)
 step({jump:true})
 for(let i=0;i<30;i++)step()
 s=Flow.create();s.p.x=1300;s.p.y=-170;step()
 assert.ok(s.p.hp===9&&s.p.x<1220)
 console.log('Idle attacks, respawn, air jump limit, timed dash and water recovery passed')
}

// Reproduce a fatal fall with a queued jump. A negative timer used to keep the hurt pose forever.
if(require.main===module){
 for(const dt of [1/60,1/120,1/144]){
  const s=Flow.create()
  Object.assign(s.p,{hp:1,hurt:.11,y:-180,ground:-1})
  Flow.tick(s,{jump:true,attack:true,dodge:true},dt)
  assert.ok(s.dead>0)
  for(let i=0;i<Math.ceil(2/dt);i++)Flow.tick(s,{},dt)
  assert.deepStrictEqual([s.dead,s.p.hurt,s.p.swing,s.p.dash,s.p.y,s.p.vy,s.p.hp],[0,0,0,0,0,0,10])
  Flow.tick(s,{attack:true},dt)
  assert.ok(s.p.swing>0)
 }
 console.log('Respawn idle state and re-entry passed')
}
