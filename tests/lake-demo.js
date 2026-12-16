// Record the live renderer with scripted key presses and full-map clicks.
// Schedule the game's effects and score on an offline audio clock.
const {spawn}=require('child_process'),{once}=require('events'),fs=require('fs'),os=require('os')
module.exports=async({ev,call,sleep})=>{
 const fps=24,seconds=15,dir=fs.mkdtempSync(os.tmpdir()+'/tide-movie-')
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})
 const out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p',dir+'/lake.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'exit')
 await ev(`window.requestAnimationFrame=fn=>{window.drawFrame=fn;return 1}
 opts.sound=false;act('lake');drawFrame(1000)
 window.audioCtx=new OfflineAudioContext(1,24000*${seconds},24000)
 window.bus=instrument(audioCtx,audioCtx.destination)
 window.effectBus=audioCtx.createGain();effectBus.connect(audioCtx.destination)
 window.origFX=oscillator;window.stamp=0
 oscillator=(b,f,t,...rest)=>origFX(b,f,t+(b===effectBus?stamp:0),...rest)
 tone=(hz,len,vol,delay=0)=>oscillator(effectBus,hz,delay,len,vol)
 window.keyEvt=(code,up=false)=>document.body.dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code:'Key'+code,bubbles:true}))
 window.travel=i=>{const el=document.querySelector('#lMap canvas'),r=el.getBoundingClientRect(),a=Reach.sites[i];el.dispatchEvent(new MouseEvent('click',{clientX:r.x+a.x*r.width/Reach.W,clientY:r.y+a.y*r.height/Reach.H}))}
 window.noteIndex=0;window.frameGo=t=>{
  window.stamp=t
  drawFrame(1000+t*1000)
  if(noteIndex*30/scores[2].bpm<=t){beat(bus,2,noteIndex++,t,lake.s.enemies.some(n=>n.hp&&Reach.dist(n,lake.s.p)<460),false)}
  return [lake.s.cleared.length,Math.round(lake.s.p.x),Math.round(lake.s.p.y),lake.s.p.hp]
 }`)
 await sleep(500)
 const keys={23:'L',38:'J',61:'-J',74:'M',101:'@1',117:'K',166:'J',202:'L',210:'Q',243:'-J',271:'M',301:'@2',311:'K',346:'K'}
 for(let n=0;n<fps*seconds;n++){
  const k=keys[n]
  if(k){
   if(k.startsWith('@'))await ev('travel('+k[1]+')')
   else if(k.startsWith('-'))await ev("keyEvt('"+k[1]+"',true)")
   else await ev("keyEvt('"+k+"')"+(k==='J'?'':";keyEvt('"+k+"',true)"))
  }
  const state=await ev('frameGo('+n/fps+')')
  if(n%24===0)console.log(n/fps,state)
  const result=await call('Page.captureScreenshot',{format:'jpeg',quality:92,optimizeForSpeed:true})
  if(!out.stdin.write(Buffer.from(result.result.data,'base64')))await once(out.stdin,'drain')
 }
 out.stdin.end()
 if((await done)[0])throw Error('capture failed')
 const audio=await call('Runtime.evaluate',{expression:`(async()=>{
   const wave=(await audioCtx.startRendering()).getChannelData(0),pcm=new Int16Array(wave.length)
   for(let i=0;i<wave.length;i++)pcm[i]=Math.tanh(wave[i]*2.3)*Math.min(1,(wave.length-i)/24000)*32767
   let str='',bytes=new Uint8Array(pcm.buffer)
   for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384))
   return btoa(str)
 })()`,awaitPromise:true,returnByValue:true})
 fs.writeFileSync(dir+'/audio.pcm',Buffer.from(audio.result.result.value,'base64'))
 const mix=spawn('ffmpeg',['-y','-loglevel','error','-i',dir+'/lake.mp4','-f','s16le','-ar','24000','-ac','1','-i',dir+'/audio.pcm','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart','预览/踏浪破阵.mp4'])
 if((await once(mix,'exit'))[0])throw Error('audio mix failed')
 fs.rmSync(dir,{recursive:true,force:true})
}
