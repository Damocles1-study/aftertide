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
  await ev(`window.frame8=null;window.requestAnimationFrame=fn=>{window.frame8=fn;return 1}
    window.playStep=(n)=>{
     if(!sail)return ''
     const {s}=sail,p=s.p
     window.frame8(1000+1000*n/${fps})
     if(sail.mode)return sail.mode
     const d=s.delta
     const gate=d&&!d.boats.length&&!d.retry&&Delta.cells[[[4,8],[3],[1,3]][d.wave].find(i=>!d.built.includes(i))]
     const target=gate||Wild.goal(s)||p
     const dist=Wild.dist(target,p),x=target.x-p.x,y=target.y-p.y
     const stop=d&&dist<72||!Wild.full(s)&&s.n===3&&dist<58
     const down=new Set()
     if(!stop){
      if(Math.abs(x)>Math.abs(y)*.414)down.add(x>0?'KeyD':'KeyA')
      if(Math.abs(y)>Math.abs(x)*.414)down.add(y>0?'KeyS':'KeyW')
     }else down.add('ShiftLeft')
     const send=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}))
     for(const k of ['KeyD','KeyS','KeyA','KeyW','ShiftLeft'])send(k,down.has(k))
     if(gate&&dist<93)send('KeyE',true)
     if(d&&d.marks.length&&dist<300&&!p.ward&&p.energy>=45)send('KeyQ',true)
     if(p.energy>=45&&!p.ward&&(s.eddies.some(o=>Wild.dist(o,p)<141&&!o.ban)||s.shades.some(o=>Wild.dist(o,p)<230)||s.zaps.some(o=>o.t<.31&&Wild.dist(o,p)<90)))send('KeyQ',true)
     if(s.n===1&&s.age<.13&&s.age>0)send('Space',true)
     if(p.hp<65&&s.stock)send('KeyR',true)
     return [s.n,s.count,s.scaleOn,s.sinks,s.p.hp,s.t,s.lights,d?.boats.length,d?.marks.length]
    };true`)
  await clip('余潮 · 白鹭开眼','断网第七夜。四港失联，你和白鹭从雾渡起航。',2)
  await click('sail');await ev('frame8(1000);true')
  await clip('雾渡','WASD 掌舵，或点水面。先去接回竹筏上的芦舟。',2)
  await click('s_eye')
  await clip('白鹭的第一眼','还没学过的模型只会乱猜。青框寻找灯，橙框寻找船。',2)
  await click('s_manifest')
  await clip('四港商路','白鹭从随机方案开始，反复试运。每程货舱最多装两份。',3)
  await ev("$('compare9').click()")
  await clip('穷举核验','走遍四港再回雾渡。先填补最多缺口，再让五程总支出最少。',3)
  await ev("$('launch9').click()")
  let old='',hold=0,won=false,check=false,closed=false
  const captions=[
   ['一 · 断绳','靠近自动系绳。拖着竹筏的船会慢一些，把人送回灯下。'],
   ['二 · 雪夜急递','空格加速，Q 唤潮。药箱靠得够近，潮水会把它们卷上船。'],
   ['三 · 沉船带','打捞三捆木料。每多载一捆，航速都会下降。'],
   ['四 · 万盏灯','Shift 收帆，在灯台旁停留一秒。留意潮鳐冲刺前的红线。'],
   ['五 · 鲸落','追赶灵鲲，每次只能带走一枚光鳞。避开扩散的浪圈。'],
   ['六 · 分潮汊','E 打开或拆回一座闸。两条水道如果挤在同一列，仍然只能过一艘。']
  ]
  for(let i=1;i<fps*174;i++){
   const state=await ev('playStep('+i+')')
   let title,caption
   if(state==='choose'){
    title='靠岸改船';caption='龙骨、帆和回潮珠各有用处，也可以放弃改装，带走补给。'
    const n=await ev('sail.s.n')
    if(n===5){title='六 · 分潮汊';caption='让三艘船并行通过。每行每列各用一次，只有两块修闸木板。'}
    if(++hold>=fps*(n===5?3:1.4)){
     await click(n===5?'s_begin':n<4?'s_perk:'+(n-1):'s_trade')
     hold=0
    }
   }else if(state==='end'){
    title='归港';caption='米、药、木已送进四港义仓。白鹭带着学到的经验，迎接下一潮。'
    if(++hold>fps*3){won=true;break}
   }else{
    const [stage,taken,loaded]=state
    ;[title,caption]=captions[stage]
    if(stage===5&&!closed){
     await click('s_eye');closed=true
     await click('s_manifest')
     await clip('商船回港','核对实际抵达的货物和运费。四港库存、义仓和镇银都已结算。',3)
     await click('s_back')
     await click('s_map');await ev("$('revealCut').click()")
     await clip('封航试验','两条路都通向南埠一。只要封住这里，整支船队就停了。',3)
     await click('s_back')
     old=''
    }
    if(stage===5&&state[7])caption=state[8]?'预警！驶入红圈，或靠近按 Q 为商船撑起水盾。':'三艘船正沿分开的水道驶往南埠。'
    if(stage===5&&taken===2&&!check){
     await click('s_wing')
     await clip('白鹭 · 飞行记录','F 查看实飞和冻结测验。模拟时目标船停着，实航还得追上船。',4)
     await click('s_mirror')
     await ev("sub.innerHTML='<span>同场试飞　｜　白色是白鹭。两边的灯、礁石和风都相同，试飞不会改变权重。</span>'")
     for(let j=1;j<=fps*10;j++){
      if(j===fps*5)await click('s_drift')
      await ev('frame8('+(1000+1000*(i+j)/fps)+');true')
      const frame=(await call('Page.captureScreenshot',{format:'jpeg',quality:92,optimizeForSpeed:true})).result.data
      if(!out.stdin.write(Buffer.from(frame,'base64')))await once(out.stdin,'drain')
      count++
     }
     await click('s_back');check=true;old=''
    }
    if(stage===2&&taken===3)caption='青帆商船跟上来了。别离开太远，用唤潮替它挡下冲击。'
    if(stage===4&&loaded)caption='护送光鳞回天衡台。船在动，白鹭也要学会找回你。'
    if(stage===1&&taken===1)caption='白鹭在试着衔灯。它从湖面像素里找灯和船，靠试错学习飞行。'
    if(i%fps===0)console.log(count/fps,state)
   }
   if(caption!==old){
    await ev('sub.innerHTML='+JSON.stringify('<span style="font:700 23px Songti SC,serif;color:#ffce84">'+title+'</span><span style="border-left:1px solid #799789;padding-left:26px">'+caption+'</span>'))
    old=caption
   }
   const pic=(await call('Page.captureScreenshot',{format:'jpeg',quality:92,optimizeForSpeed:true})).result.data
   if(!out.stdin.write(Buffer.from(pic,'base64')))await once(out.stdin,'drain')
   count++
  }
  assert.ok(won,'voyage complete')
  const inherited=await ev('sail.m.n')
  await click('s_new')
  assert.equal(await ev('sail.m.n'),inherited)
  await ev("frame8(1000);true")
  await click('s_wing');await click('s_radio')
  await ev("$('testHP').value=10;$('testHP').dispatchEvent(new Event('input'));true")
  await clip('第二潮 · 双灯','试验船体只剩一成。白鹭还没学会选灯，两种颜色各占一半。',3)
  await click('s_back');await click('s_eye')
  await ev("sub.textContent='第二潮 · 8 倍速　｜　收帆等白鹭。橙灯补船体，蓝灯补潮力。';document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft',bubbles:true}));true")
  for(let i=0;i<fps*7;i++){
   await ev('for(let j=0;j<8;j++)frame8(1000+50*(j+'+(i*8)+'));true')
   const frame=(await call('Page.captureScreenshot',{format:'jpeg',quality:92,optimizeForSpeed:true})).result.data
   if(!out.stdin.write(Buffer.from(frame,'base64')))await once(out.stdin,'drain')
   count++
  }
  await click('s_wing');await click('s_radio')
  const learner=await ev('JSON.stringify(sail.m)')
  await ev("$('testHP').value=10;$('testCharge').value=100;$('testHP').dispatchEvent(new Event('input'));true")
  console.log('Amber on damaged hull',await ev("document.querySelector('.legend8').textContent"),await ev("sail.m.radio.n"))
  await clip('双灯试验','回到相同的船体和潮力。选灯概率来自刚刚学到的策略。',3)
  await ev("$('testHP').value=100;$('testCharge').value=10;$('testHP').dispatchEvent(new Event('input'));true")
  console.log('Amber on low energy',await ev("document.querySelector('.legend8').textContent"))
  await clip('双灯试验','换成缺潮力的船。这里仅查看策略，实际库存和权重都不会改变。',3)
  assert.equal(await ev('JSON.stringify(sail.m)'),learner)

 }finally{out.stdin.end()}
 if((await done)[0])throw Error('video encode')
 const wav=await ev(`(async()=>{
  const ctx=new OfflineAudioContext(1,Math.ceil(24000*${count}/${fps}),24000)
  const bus=instrument(ctx,ctx.destination)
  let t=0
  for(const stage of [0,1,2,3,4,0,1,2,3,4,0,1,2,3,4,0,1,2]){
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
 const mix=spawn('ffmpeg',['-y','-loglevel','error','-i',dir+'/video.mp4','-f','s16le','-ar','24000','-ac','1','-i',dir+'/sound.pcm','-c:v','copy','-c:a','aac','-b:a','96k','-movflags','+faststart','dist/Aftertide-9-Demo.mp4'],{stdio:'inherit'})
 if((await once(mix,'exit'))[0])throw Error('audio mix')
 fs.rmSync(dir,{recursive:true,force:true})
}
