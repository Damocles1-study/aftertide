// Capture the town square with scripted inputs at a fixed render rate.
const {spawn}=require('child_process'),{once}=require('events'),fs=require('fs')
module.exports=async({ev,call,sleep})=>{
 const fps=24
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
 fs.writeFileSync('/tmp/sea-demo.pcm',Buffer.from(music.result.result.value,'base64'))
 const out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar','24000','-ac','1','-i','/tmp/sea-demo.pcm','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart','预览/四港行舟.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'exit')


 await ev(`window.requestAnimationFrame=fn=>{window.drawFrame=fn;return 1}
 opts.sound=false;act('town');drawFrame(1000)`)
 await sleep(500)

 // Cut out part of the crossings in this montage. Never change cargo or awards.
 const moves={24:'chartTown',64:'cargoTown:2',150:'visitTown',231:'stopTown',235:'chartTown',258:'sailTown:1',314:'visitTown',393:'stopTown',396:'chartTown',411:'sailTown:3',464:'visitTown'}
 let time=1000
 for(let n=0;n<22*fps;n++){
  if(moves[n])await ev("act('"+moves[n]+"')")
  if([108,266,422].includes(n)){
   await ev('while(harbour.s.sea.trip)drawFrame(window.demoT+=100)')
   time=await ev('window.demoT')
   await sleep(180)
  }
  time+=1000/fps
  const state=await ev('drawFrame(window.demoT='+time+');[harbour.s.city,harbour.s.activity?.kind]')
  if(n>=192&&n<230&&n%5===2)await ev("act('strikeTown:"+Math.floor((n-192)/5)+"')")
  if(n%48===0)console.log(n,state)
  const result=await call('Page.captureScreenshot',{format:'jpeg',quality:91,optimizeForSpeed:true})
  if(!out.stdin.write(Buffer.from(result.result.data,'base64')))await once(out.stdin,'drain')
 }
 out.stdin.end()
 if((await done)[0])throw Error('video export failed')
}
