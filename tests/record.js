// Capture the first crossing with scripted inputs at a fixed render rate.
const {spawn}=require('child_process'),{once}=require('events'),fs=require('fs')
module.exports=async({ev,call,sleep})=>{
 const fps=30
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})
 const music=await call('Runtime.evaluate',{expression:`(async()=>{
   const rate=24000,sec=22,ctx=new OfflineAudioContext(1,rate*sec,rate),bus=instrument(ctx,ctx.destination)
   const step=30/scores[0].bpm
   for(let i=0;i*step<sec-1;i++)beat(bus,0,i,i*step+.01,i>=14,i>=140)
   const out=(await ctx.startRendering()).getChannelData(0),pcm=new Int16Array(out.length)
   for(let k=0;k<out.length;k++)pcm[k]=Math.max(-1,Math.min(1,out[k]*2*Math.min(1,(out.length-k)/rate)))*32767
   let raw='',bytes=new Uint8Array(pcm.buffer)
   for(let k=0;k<bytes.length;k+=16384)raw+=String.fromCharCode(...bytes.subarray(k,k+16384))
   return btoa(raw)
 })()`,awaitPromise:true,returnByValue:true})
 fs.writeFileSync('/tmp/river-demo.pcm',Buffer.from(music.result.result.value,'base64'))
 const out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar','24000','-ac','1','-i','/tmp/river-demo.pcm','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart','预览/踏浪逐潮.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'exit')

 const pilot=require('./flow')
 await ev(`window.requestAnimationFrame=fn=>{window.drawFrame=fn;return 1}
 opts.sound=false;act('river');drawFrame(1000)
 window.pilot=${pilot.toString()};window.time=1000;window.go=()=>{
  const s=river.s, keys=pilot(s)
  keys.attack=Flow.arena(s)||s.birds.some(e=>e.hp>0&&Math.abs(e.x-s.p.x)<144&&Math.abs(e.y-s.p.y-60)<95)
  for(const k of ['left','right','attack','jump','dodge','magic'])river.setButton(k,keys[k]?k:null)
  drawFrame(time+=1000/120)
 }`)
 await sleep(500)
 for(let n=0;n<22*fps;n++){
  const pos=await ev('for(let i=0;i<4;i++)go();[river.s.stage,Math.round(river.s.p.x),river.s.p.hp,river.s.boss.hp,river.s.traces]')
  if(n%60===0)console.log(n,pos)
  const result=await call('Page.captureScreenshot',{format:'jpeg',quality:91,optimizeForSpeed:true})
  if(!out.stdin.write(Buffer.from(result.result.data,'base64')))await once(out.stdin,'drain')
 }
 out.stdin.end()
 if((await done)[0])throw Error('video export failed')
}
