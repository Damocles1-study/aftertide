// Capture the town square with scripted inputs at a fixed render rate.
const {spawn}=require('child_process'),{once}=require('events'),fs=require('fs')
module.exports=async({ev,call,sleep})=>{
 const fps=30
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})
 const music=await call('Runtime.evaluate',{expression:`(async()=>{
   const rate=24000,sec=22,ctx=new OfflineAudioContext(1,rate*sec,rate),bus=instrument(ctx,ctx.destination)
   const step=30/scores[3].bpm
   for(let i=0;i*step<sec-1;i++)beat(bus,3,i,i*step+.01,false,false)
   const out=(await ctx.startRendering()).getChannelData(0),pcm=new Int16Array(out.length)
   for(let k=0;k<out.length;k++)pcm[k]=Math.max(-1,Math.min(1,out[k]*2*Math.min(1,(out.length-k)/rate)))*32767
   let raw='',bytes=new Uint8Array(pcm.buffer)
   for(let k=0;k<bytes.length;k+=16384)raw+=String.fromCharCode(...bytes.subarray(k,k+16384))
   return btoa(raw)
 })()`,awaitPromise:true,returnByValue:true})
 fs.writeFileSync('/tmp/town-demo.pcm',Buffer.from(music.result.result.value,'base64'))
 const out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar','24000','-ac','1','-i','/tmp/town-demo.pcm','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart','预览/雾渡人家.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'exit')


 await ev(`window.requestAnimationFrame=fn=>{window.drawFrame=fn;return 1}
 opts.sound=false;act('town');drawFrame(1000)`)
 await sleep(500)
 const moves={36:'locate:6',92:'doTown:0',137:'itemTown:2',148:'doTown:1',207:'locate:4',270:'doTown:1',315:'locate:3',380:'itemTown:1',398:'doTown:0',439:'locate:7',515:'doTown:0',552:'doTown:1',595:'speedTown'}
 for(let n=0;n<22*fps;n++){
  if(moves[n])await ev("act('"+moves[n]+"')")
  const state=await ev('drawFrame('+(1000+1000*(n+1)/fps)+');[harbour.s.message,harbour.s.p.cash,harbour.s.people[0].bond]')
  if(n%60===0)console.log(n,state)
  const result=await call('Page.captureScreenshot',{format:'jpeg',quality:91,optimizeForSpeed:true})
  if(!out.stdin.write(Buffer.from(result.result.data,'base64')))await once(out.stdin,'drain')
 }
 out.stdin.end()
 if((await done)[0])throw Error('video export failed')
}
