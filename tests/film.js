// Capture the shipping WebView content via CDP. The recorder only drives
// visible buttons. No policy injection, save editing or debug route commands.
const {spawn}=require('node:child_process'),{once}=require('node:events'),fs=require('node:fs'),os=require('node:os')
const assert=require('node:assert/strict')
module.exports=async({ev,call,click,sleep})=>{
 const dir=fs.mkdtempSync(os.tmpdir()+'/aftertide-film-')
 const fps=18
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:810,deviceScaleFactor:1,mobile:false})
 await ev(`document.documentElement.style.height='720px';window.sub=document.createElement('div');
 sub.style='position:fixed;z-index:1000;background:#071f24;left:0;right:0;bottom:0;height:90px;color:#ffeeda;display:flex;align-items:center;justify-content:center;gap:26px;font:500 23px PingFang SC,sans-serif;border-top:1px solid #b59252'
 document.body.append(sub);true`)
 const out=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-threads','3','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',dir+'/video.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(out,'exit')
 let count=0
 async function clip(title,caption,duration){
  await ev('sub.innerHTML='+JSON.stringify('<span style="font:700 23px Songti SC,serif;color:#ffce84">'+title+'</span><span style="border-left:1px solid #799789;padding-left:26px">'+caption+'</span>'))
  const start=Date.now(),base=count
  do{
   const pic=Buffer.from((await call('Page.captureScreenshot',{format:'jpeg',quality:93,optimizeForSpeed:true})).result.data,'base64')
   const end=Math.min(Math.ceil(duration*fps),Math.max(count-base+1,Math.round((Date.now()-start)*fps/1000)))
   while(count-base<end){
    if(!out.stdin.write(pic))await once(out.stdin,'drain')
    count++
   }
   const ms=start+(count-base)*1000/fps-Date.now()
   if(ms>0)await sleep(ms)
  }while(count-base<duration*fps)
  console.log(title,count)
 }
 try{
  await clip('余潮 · 白鹭计划','断网第七夜，五座港站等着十六船物资。',3)
  await click('helm')
  await clip('初生','一张空表、六个按键。屏幕上的航图只有玩家看得见。',4)
  await click('h_run')
  await clip('第一次出航','它只收到局面编号。按错也会扣时间，起初只能随机碰运气。',4)
  await click('h_stop');await click('h_train')
  await clip('反复试错','每送到一船得 9 分，过一章再得 20 分，耗时从得分中扣除。',4)
  await clip('自主学习','每次行动后更新估值。右侧曲线记录冻结策略后重新出航的成绩。',4)
  await clip('跨港取舍','三格货舱，一米能换一木或两木。物资带到下一港，换早换晚都有代价。',4)
  for(let j=0;j<100&&await ev("helm.mode==='train'");j++)await sleep(100)
  assert.equal(await ev('helm.test.spent'),52)
  await clip('训练结束','第 25,000 轮测验，白鹭用 52 刻完成五章。接下来逐步回看。',3)
  await click('h_run')
  await clip('雾渡','它先换木，再过浅滩。第一个港口还没走完，又换了一次木。',5)
  await click('h_speed')
  await clip('加速回看','把木材带到下一港，就能避开低价交易。金线标出已经走过的水道。',4)
  await clip('最后一程','后两章不能共用中转站。每条路、每次交易都由冻结的策略选择。',5)
  assert.equal(await ev('completed()'),5)
  await clip('全程抵达','独立搜索核验最低耗时为 52 刻。十个训练种子中，九个达到这个成绩。',4)
  await click('chart');await click('mathPage')
  await clip('手动航图','玩家可查看最小点割与独立路径。自动策略没有得到这份答案。',4)
  await click('close');await click('mask:-1');await click('mask:4')
  await clip('另一套实验','手动航图里的视觉模型学习识灯。它和自主航行的动作策略分开训练。',4)
  await click('close');await click('town')
  await clip('四港行舟','通关后，物资真的进入四港义仓。你还可以接手经营和救援。',4)
  await click('pauseTown');await click('leaveTown');await click('lake')
  await clip('余潮  /  AFTERTIDE','五章航线，四港人家。一切训练都在这台 Mac 上完成。',4)
 }finally{out.stdin.end()}
 if((await done)[0])throw Error('video encode')
 const wav=await ev(`(async()=>{
  const ctx=new OfflineAudioContext(1,Math.ceil(24000*${count}/${fps}),24000)
  const bus=instrument(ctx,ctx.destination)
  let t=0
  for(const stage of [0,1,3,0,1]){
   for(let n=0;n<32;n++){beat(bus,stage,n,t,false,false);t+=30/scores[stage].bpm}
  }
  const samples=(await ctx.startRendering()).getChannelData(0),pcm=new Int16Array(samples.length)
  for(let i=0;i<samples.length;i++)pcm[i]=32767*Math.tanh(1.9*samples[i])*Math.min(1,(samples.length-i)/48000)
  let s='',bytes=new Uint8Array(pcm.buffer)
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
  return btoa(s)
 })()`)
 fs.writeFileSync(dir+'/sound.pcm',Buffer.from(wav,'base64'))
 fs.mkdirSync('dist',{recursive:true})
 const mix=spawn('ffmpeg',['-y','-loglevel','error','-i',dir+'/video.mp4','-f','s16le','-ar','24000','-ac','1','-i',dir+'/sound.pcm','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart','dist/Aftertide-Demo.mp4'],{stdio:'inherit'})
 if((await once(mix,'exit'))[0])throw Error('audio mix')
 fs.rmSync(dir,{recursive:true,force:true})
}
