// Capture the shipping WebView content via CDP. The recorder uses keyboard events,
// button clicks and a fixed display clock. No policy injection, save editing or debug route commands.
const {spawn}=require('node:child_process'),{once}=require('node:events'),fs=require('node:fs'),os=require('node:os')
const assert=require('node:assert/strict')
module.exports=async({ev,call,click,sleep})=>{
 const dir=fs.mkdtempSync(os.tmpdir()+'/aftertide-film-')
 const fps=20
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false})
 await ev(`document.documentElement.style.height='636px';window.sub=document.createElement('div');
 sub.style='position:fixed;z-index:1000;background:#071f24;left:0;right:0;bottom:0;height:84px;color:#ffeeda;display:flex;align-items:center;justify-content:center;gap:26px;font:500 23px PingFang SC,sans-serif;border-top:1px solid #b59252'
 document.body.append(sub);true`)
 const out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-threads','1','-i','pipe:0','-c:v','libx264','-threads','2','-tune','zerolatency','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',dir+'/video.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'exit')
 let count=0
 const key=async(code,on=true)=>call('Input.dispatchKeyEvent',{type:on?'keyDown':'keyUp',code,key:code})
 async function tap(code){await key(code);await key(code,false)}
 async function clip(title,caption,seconds,rate=0){
  await ev('sub.innerHTML='+JSON.stringify('<span style="font:700 23px Songti SC,serif;color:#ffce84">'+title+'</span><span style="border-left:1px solid #799789;padding-left:26px">'+caption+'</span>'))
  for(let i=0;i<seconds*fps;i++){
   if(rate)await ev('for(let j=0;j<'+rate+';j++)next10(time10+=50);true')
   if(i===0||rate){
    const pic=Buffer.from((await call('Page.captureScreenshot',{format:'jpeg',quality:91,optimizeForSpeed:true})).result.data,'base64')
    const frames=rate?1:seconds*fps
    for(let j=0;j<frames;j++){
     if(!out.stdin.write(pic))await once(out.stdin,'drain')
     count++
    }
   }
  }
  console.log(title,count/fps)
 }
 try{
  await clip('余潮 · 鹭书','同一条航线，每个新世界的漂蚌却有自己的规律。',2)
  await ev("window.requestAnimationFrame=f=>{window.next10=f;return 1};startSail(6933);window.time10=1000;next10(time10);true")
  await tap('KeyV');await tap('Digit3');await key('ShiftLeft')
  await clip('雾渡 · 收帆','按 3 指定右边的蚌。左窗是衔灯视野，右边是漂蚌试验。',4,1)
  await tap('KeyJ')
  await clip('第一笔','白鹭只记下色、脊、珠和开出的印记。此时还没有预测。',3)
  await tap('KeyJ');await key('ShiftLeft')
  await clip('日汊 · 6 倍速','看金框。白鹭会自己换样本，拿新开的蚌检验猜想。',6,6)
  await tap('KeyJ')
  await clip('鹭书 J','上方是当前工具。右页按开蚌次序，留下采样、失误和命中。',4)
  await ev("$('decode10').click();Array.from(document.querySelectorAll('.pages10 button')).find(b=>b.textContent.includes('试验失败'))?.click()")
  await clip('译成人话','回看落选工具的记录。下方保留它当时的算法和预测。',4)
  await ev("$('probe10').click()")
  await clip('动手试算','试着改变颜色，看分组和预测跟着怎么变。',2)
  await ev("document.querySelector('.knob10').click()")
  await clip('动手试算','底下三列是旧例里同一组实际开出的印记。试算不写回。',3)
  await tap('KeyJ');await key('ShiftLeft')
  await clip('补缺 · 6 倍速','四枚同纹凑齐一份。看到义仓缺口变化后，白鹭开始追缺货。',8,6)
  await tap('KeyB')
  await clip('四港商路 B','漂蚌送进义仓的物资会改变缺口，商船据此重新报价。',3)
  await ev("$('launch9').click()");await key('ShiftLeft')
  await clip('白鹭号 · 2 倍速','每五秒靠一次港，货物和镇银按实际行情结算。',2,2)
  await tap('KeyT')
  await clip('月汊 T · 6 倍速','换一片水。新规律牵涉三项特征，旧分类还能用吗？',11,6)
  await tap('KeyJ')
  const state=await ev("portSave.sea.bed")
  console.log(state.sent,state.brain.n,state.brain.banks[1].tool)
  assert.ok(state.brain.banks[1].tool&&state.sent)
  await clip('借用旧分类','⌘ 后面的数字指向日汊学到的分类。白鹭拿它组装了新工具。',4)
  await ev("$('decode10').click()")
  await clip('两步预测','先算旧分类，再结合第三项特征。右边可逐次查看证据。',4)
  await tap('KeyJ');await tap('KeyT');await key('ShiftLeft')
  await clip('再回日汊 · 3 倍速','用留下的旧例重建工具，再拿四枚新蚌复验。',5,3)
  await tap('KeyJ')
  await clip('复习','复习次数按读过的样本计。换汊不会清空两岸的记录。',3)
  await tap('KeyJ');await tap('KeyV')
  await key('KeyD');await key('KeyW')
  await clip('断绳','起帆，接芦舟回雾渡。',1,1)
  await key('KeyW',false)
  await clip('断绳','靠近竹筏，系上绳索。',.5,1)
  await key('KeyD',false);await key('KeyA');await key('KeyS')
  await clip('归航','带着刚学会的规则，一起回港。',3,1)
  console.log('Rescue',await ev("sail.s.n"))
 }finally{out.stdin.end()}
 if((await done)[0])throw Error('video encode')
 const wav=await ev(`(async()=>{
  const ctx=new OfflineAudioContext(1,Math.ceil(24000*${count}/${fps}),24000)
  const bus=instrument(ctx,ctx.destination)
  let t=0
  for(const stage of [0,1,2,3,4,0,1,2]){
   for(let n=0;n<32;n++){beat(bus,stage,n,t,stage===2||stage===4,false);t+=30/scores[stage].bpm}
  }
  const samples=(await ctx.startRendering()).getChannelData(0),pcm=new Int16Array(samples.length)
  for(let i=0;i<samples.length;i++)pcm[i]=32767*Math.tanh(1.9*samples[i])*Math.min(1,(samples.length-i)/48000)
  let s='',bytes=new Uint8Array(pcm.buffer)
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
  return btoa(s)
 })()`)
 fs.writeFileSync(dir+'/sound.pcm',Buffer.from(wav,'base64'))
 fs.mkdirSync('dist',{recursive:true})
 const mix=spawn('ffmpeg',['-y','-loglevel','error','-i',dir+'/video.mp4','-f','s16le','-ar','24000','-ac','1','-i',dir+'/sound.pcm','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart','dist/Aftertide-10-Demo.mp4'],{stdio:'inherit'})
 if((await once(mix,'exit'))[0])throw Error('audio mix')
 fs.rmSync(dir,{recursive:true,force:true})
}
