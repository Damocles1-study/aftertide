// Record an isolated set of staged hands through the same UI used for play.
const {spawn}=require('child_process'),{once}=require('events'),fs=require('fs')
module.exports=async({ev,call,sleep})=>{
 const fps=24
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})
 const music=await call('Runtime.evaluate',{expression:`(async()=>{
   const rate=24000,sec=22,ctx=new OfflineAudioContext(1,rate*sec,rate),bus=instrument(ctx,ctx.destination)
   const step=30/scores[0].bpm
   for(let i=0;i*step<sec-1;i++)beat(bus,0,i,i*step+.01,i>=4,i>=40)
   const out=(await ctx.startRendering()).getChannelData(0),pcm=new Int16Array(out.length)
   for(let k=0;k<out.length;k++)pcm[k]=Math.max(-1,Math.min(1,out[k]*2*Math.min(1,(out.length-k)/rate)))*32767
   let raw='',bytes=new Uint8Array(pcm.buffer)
   for(let k=0;k<bytes.length;k+=16384)raw+=String.fromCharCode(...bytes.subarray(k,k+16384))
   return btoa(raw)
 })()`,awaitPromise:true,returnByValue:true})
 fs.writeFileSync('/tmp/tide-demo.pcm',Buffer.from(music.result.result.value,'base64'))
 const out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar','24000','-ac','1','-i','/tmp/tide-demo.pcm','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart','预览/五境战斗演示.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'exit')
 async function frames(count){
  const start=performance.now()
  for(let n=0;n<count;n++){
   const result=await call('Page.captureScreenshot',{format:'jpeg',quality:91,optimizeForSpeed:true})
   const bytes=Buffer.from(result.result.data,'base64')
   if(!out.stdin.write(bytes))await once(out.stdin,'drain')
   const target=(n+1)*1000/fps
   const elapsed=performance.now()-start
   if(elapsed<target)await sleep(target-elapsed)
   while(elapsed>target+1000/fps&&n+1<count&&elapsed>(n+2)*1000/fps){
    n++;if(!out.stdin.write(bytes))await once(out.stdin,'drain')
   }
  }
 }
 await frames(48)
 const steps=[
  [[5,0,3,2],['walk:3','play:1','far','pass']],
  [[2,14,12,1],['play:0','play:0','far','pass']],
  [[15,7,0,6],['walk:4','play:0','play:0','pass']],
  [[5,3,2,9],['play:0','play:0','play:0','pass']],
  [[0,11,2,1],['walk:3','play:0','play:0','pass']]
 ]
 for(const [i,[hand,moves]] of steps.entries()){
  await ev("opts.sound=false;home=false;fresh(449);g.rune=0;g.stage="+i+";choose(0);g.b.hand="+JSON.stringify(hand)+";if(g.stage===4)g.b.hp=69;draw()")
  await frames(16)
  for(const k of moves){await ev("act('"+k+"')");await frames(20)}
 }
 out.stdin.end()
 if((await done)[0])throw Error('video export failed')
}
