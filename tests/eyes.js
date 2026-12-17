const assert=require('node:assert/strict')
module.exports=async({ev,snap,click})=>{
 await snap('eyeHome',1280,760)
 await click('sail');await snap('eyeCold',1280,760)
 await ev("window.bench=Wing.create();bench.eye=Retina.create(bench.origin);true")
 for(const n of [0,100,500,2000,5000,10000,20000]){
  const stats=await ev(`(()=>{
   const t=performance.now()
   Wing.practice(bench,${n}-bench.n,sail.art.miniature)
   const save=JSON.stringify(bench)
   const exam=Wing.exam(bench,200,0x8c433900,sail.art.miniature)
   if(save!==JSON.stringify(bench))throw Error('mutation')
   return [bench.n,Math.round(performance.now()-t),exam,bench.eye.hits]
  })()`)
  console.log(...stats)
 }
 const live=await ev(`(()=>{
  const {s,art}=sail,initial=JSON.stringify(bench),seeds={seed:706137}
  const random=()=>Retina.rand(seeds)
  const test=Wing.exam(bench,500,0x51fea732,art.miniature)
  const lanes=[]
  for(let stage=0;stage<6;stage++){
   s.n=stage;Wild.stage(s)
   let target=0,boat=0,blind=0,blindBoat=0
   for(let j=0;j<40;j++){
    const p=s.p,a=random()*Math.PI*2,d=210+random()*96
    p.x=1450+random()*1100;p.y=980+random()*700;p.a=random()*6.28
    const b={x:p.x+random()*100-50,y:p.y+random()*100-50,a:2,carry:false,amber:j%2===1,
     target:{x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)},other:{x:p.x-d*Math.cos(a),y:p.y-d*Math.sin(a)}}
    art.paint(.08,b,null)
    const frame=art.snapshot(b)
    const view=Retina.sight(Retina.scan(bench.eye,frame),b,b.amber)
    target+=+(Wing.dist(view[0],b.target)<52)
    boat+=+(Wing.dist(view[1],p)<56)
    frame.fill(0)
    const dark=Retina.sight(Retina.scan(bench.eye,frame),b,b.amber)
    blind+=+(Wing.dist(dark[0],b.target)<52)
    blindBoat+=+(Wing.dist(dark[1],p)<56)
   }
   lanes.push({stage,target,boat,blind,blindBoat})
  }
  if(initial!==JSON.stringify(bench))throw Error('weights changed')
  return {test,lanes}
 })()`)
 console.log(live)
 assert.ok(live.test.returned>250&&live.test.found>400)
 assert.ok(live.lanes.every(x=>x.target>22&&x.boat>25))
 assert.ok(live.lanes.every(x=>!x.blind&&!x.blindBoat))
 for(const speed of [0,110]){
  const result=await ev(`(()=>{
   let attempts=0,got=0,picked=0,collide=0,steps=0
   const {art,s}=sail
   const frozen=JSON.stringify(bench)
   for(let stage=0;stage<6;stage++){
    s.n=stage;Wild.stage(s)
    for(let j=0;j<12;j++){
     const p=s.p,a=(j*.524+.16*stage),seed=8237511+j+109*stage
     p.x=1980;p.y=1340;p.a=a+1.31
     const marker={x:p.x+266*Math.cos(a),y:p.y+266*Math.sin(a)}
     const f=Wing.flight(seed,p,marker,Wild.rocks,[Math.cos(j)*49,Math.sin(j)*49])
     const b={amber:!!(j%2),target:marker,other:{x:2*p.x-marker.x,y:2*p.y-marker.y}}
     while(!f.done){
      // Same start and lights. In the moving test the hull follows an arc.
      const heading=a+1.31+f.t*Wing.dt*${speed}/170
      p.x=1980+170*(Math.sin(heading)-Math.sin(a+1.31))
      p.y=1340+170*(Math.cos(a+1.31)-Math.cos(heading))
      p.a=heading
      Object.assign(b,{x:f.x,y:f.y,a:Math.atan2(f.vy,f.vx),carry:f.carry})
      art.paint(.24,b,null)
      const view=Retina.sight(Retina.scan(bench.eye,art.snapshot(f)),f,b.amber)
      Wing.move(bench,f,null,true,view);steps++
     }
     attempts++;got+=+f.got;picked+=+f.carry;collide+=+!!f.hit
    }
   }
   if(frozen!==JSON.stringify(bench))throw Error('live mutation')
   return {attempts,picked,got,collide,steps}
  })()`)
  console.log('rendered boat speed',speed,result)
  if(!speed)assert.ok(result.got>30)
 }
 if(process.argv.includes('--seeds')){
  // Repeat from independent initializations, keeping the same holdout.
  for(const seed of [1,2,3,4]){
   await ev(`window.repeatPilot=Wing.create(${seed});repeatPilot.eye=Retina.create(repeatPilot.origin);true`)
   const returns=[]
   for(const n of [0,5000,10000,20000]){
    returns.push(await ev(`(()=>{
     const m=repeatPilot
     Wing.practice(m,${n}-m.n,sail.art.miniature)
     const before=JSON.stringify(m)
     const trial=Wing.exam(m,500,0x51fea732,sail.art.miniature)
     if(before!==JSON.stringify(m))throw Error('training during holdout')
     return trial.returned
    })()`))
   }
   console.log('holdout',seed,returns)
  }
 }
}
