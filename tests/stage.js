const assert=require("node:assert/strict"),fs=require("node:fs")
// Loaded by browser.js in a disposable Chrome profile after the journey tests.
async function checkStages({call,ev,click,snap,sleep}){
 await ev("opts.motion=true;settings();document.body.classList.remove('still')")
 for(let stage=0;stage<5;stage++){
  await ev("fresh(345);home=false;g.rune=1;g.stage="+stage+";choose(0);draw()")
  await snap('stage'+stage)
  await snap('stage'+stage+'m',390,844)
  for(const [width,height] of [[768,556],[820,1180],[850,375],[1440,900]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1})
   assert.ok(await ev(`(()=>{let bg=scene.querySelector('.vista').getBoundingClientRect(),box=scene.querySelector('.sky').getBoundingClientRect();return bg.left<=box.left+1&&bg.right>=box.right-1&&box.top>=bg.top-1&&box.bottom<=bg.bottom+1})()`),'panorama coverage '+[stage,width,height])
  }
  await ev("window.fixedSky=scene.querySelector('.sky');g.b.hand=[5,3,2,7];draw();act('play:0');act('play:0')")
  assert.ok(await ev("scene.querySelector('.sky')===fixedSky && !!scene.querySelector('.pose')"))
  await ev("scene.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().duration<1100).forEach(a=>{a.pause();a.currentTime=209})")
  await snap('cast'+stage)
  await ev("scene.getAnimations({subtree:true}).forEach(a=>a.play());act('pass')")
  assert.ok(await ev("!!scene.querySelector('.enemy .pose')"))
  if(stage===4){
    await ev("hit(55,'逆转');draw()")
    await snap('eclipse')
    assert.ok(await ev("g.b.awake && !!scene.querySelector('.eclipse')"))
  }
 }
 await ev("fresh(404);g.rune=2;choose(0);draw();act('walk:4');g.b.sp=2;act('melee')")
 assert.ok(await ev("!!scene.querySelector('.hero .pose')"))
 await sleep(450)
 assert.ok(await ev("!scene.querySelector('.pose')"))
 await ev("act('menu');act('settings')")
 await snap('audio-settings')
 await ev("document.querySelectorAll('input[type=range]').forEach((e,i)=>{e.value=31+i;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});act('motion');act('close');act('pass')")
 assert.ok(await ev("!scene.querySelector('.pose') && getComputedStyle(scene.querySelector('.weather')).display==='none' && read('tide.settings',{}).music===31 && opts.effects===32"))
 console.log('Five scenes, adaptive layout, attack frames, mix controls and reduced motion verified')
 const tracks=[]
 for(let s=0;s<5;s++){
  const result=await call('Runtime.evaluate',{expression:`(async()=>{
    const rate=24000,sec=14,ctx=new OfflineAudioContext(1,rate*sec,rate),bus=instrument(ctx,ctx.destination)
    const stage=${s},step=30/scores[stage].bpm
    for(let i=0;i*step<sec-1;i++)beat(bus,stage,i,i*step+.01,i>=8,stage===4&&i>=16)
    const out=(await ctx.startRendering()).getChannelData(0),pcm=new Int16Array(out.length)
    let peak=0,rms=0
    for(let k=0;k<out.length;k++){
     const v=out[k]*Math.min(1,(out.length-k)/rate)
     peak=Math.max(peak,Math.abs(v));rms+=v*v
     pcm[k]=Math.max(-1,Math.min(1,v))*32767
    }
    let raw='',bytes=new Uint8Array(pcm.buffer)
    for(let k=0;k<bytes.length;k+=16384)raw+=String.fromCharCode(...bytes.subarray(k,k+16384))
    return {peak,rms:Math.sqrt(rms/out.length),data:btoa(raw)}
  })()`,awaitPromise:true,returnByValue:true})
  assert.equal(result.result.exceptionDetails,undefined)
  const {peak,rms,data}=result.result.result.value
  console.log('Audio preview',s,peak.toFixed(3),rms.toFixed(3))
  assert.ok(peak<1&&rms>.01)
  tracks.push(Buffer.from(data,'base64'))
 }
 assert.equal(new Set(tracks.map(x=>x.toString('base64').slice(5000,6000))).size,5)
 fs.writeFileSync('/tmp/aftertide-ost.pcm',Buffer.concat(tracks))
}
module.exports=checkStages
