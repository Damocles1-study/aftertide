// Original score. Notes are semitone offsets, dots are rests. An audio-clock
// scheduler keeps phrases continuous through moves, dialogs and card draws.
const scores=[
 {name:'雾里行舟',bpm:68,root:50,voice:'silk',bass:[0,-5,-3,-5],phrase:'7 . 12 14 . 12 7 . 5 . 2 . 0 . . . 2 5 7 . 12 . 14 17 14 . 12 . 7 . . .'},
 {name:'山寺雪',bpm:55,root:48,voice:'bell',bass:[0,5,-5,0],phrase:'12 . . . 7 . 3 . 5 7 . 12 . . . . 15 . 14 . . 10 7 . 5 . 3 . 0 . . .'},
 {name:'白盐如火',bpm:94,root:45,voice:'reed',bass:[0,0,-2,-5],phrase:'0 7 . 10 12 . 10 7 3 . 5 3 0 . . 3 5 7 . 10 7 . 12 . 15 12 10 7 5 . 3 .'},
 {name:'镜中千灯',bpm:78,root:49,voice:'glass',bass:[0,-3,-5,-2],phrase:'7 12 16 . 14 12 . 7 9 . 4 7 . 2 4 . 9 12 16 . 19 . 16 14 12 . 9 . 7 4 2 .'},
 {name:'海天倒悬',bpm:83,root:43,voice:'bell',bass:[0,-2,3,-5],phrase:'12 . 7 . 10 12 14 . 15 . . 14 12 . 7 5 3 . 7 10 12 . 19 . 17 15 . 14 12 . . .'}
]
for(const s of scores)s.notes=s.phrase.split(' ').map(n=>n==='.'?null:+n)
const pitch=(n)=>440*2**((n-69)/12)
const timbre={
 silk:[[1,1],[2,.32],[3.002,.18],[5.01,.06]],
 glass:[[1,1],[2.006,.27],[4.01,.11]],
 bell:[[1,1],[1.492,.22],[2.012,.29],[2.72,.16],[4.18,.09]],
 reed:[[1,1],[2,.14],[3,.15],[4,.04]]
}
function oscillator(bus,f,t,len,vol,attack=.012,end=f,shape='sine'){
 const ctx=bus.context,o=ctx.createOscillator(),amp=ctx.createGain()
 o.type=shape;o.frequency.setValueAtTime(f,t)
 if(f!==end)o.frequency.exponentialRampToValueAtTime(end,t+len)
 o.connect(amp);amp.connect(bus)
 amp.gain.setValueAtTime(0,t)
 amp.gain.linearRampToValueAtTime(vol,t+attack)
 amp.gain.exponentialRampToValueAtTime(.00001,t+len)
 o.start(t);o.stop(t+len+.005)
}
function chime(bus,voice,hz,t,vol,len){
 for(const [f,v] of timbre[voice])oscillator(bus,hz*f,t,len/Math.sqrt(f),vol*v,voice==='reed'?.08:.008)
}
function instrument(ctx,out){
 const bus=ctx.createGain(),delay=ctx.createDelay(),echo=ctx.createGain(),low=ctx.createBiquadFilter()
 bus.connect(out);bus.connect(delay);delay.delayTime.value=.32
 low.frequency.value=2100;echo.gain.value=.23
 delay.connect(low);low.connect(echo);echo.connect(out);echo.connect(delay)
 return bus
}
function beat(bus,stage,index,t,battle,awakened){
 const s=scores[stage],step=index%32,bar=Math.floor(step/8)
 const root=pitch(s.root),bass=pitch(s.root+s.bass[bar]-12)
 const beatLen=30/s.bpm
 const n=s.notes[step]
 if(n!==null){
  const hz=root*2**(n/12)
  chime(bus,s.voice,hz,t,.098,s.voice==='bell'?3.9:2.15)
  if(index%64>=32&&step%4===0)chime(bus,'silk',hz/2,t+beatLen*.53,.05,2)
 }
 if(step%8===0){
  oscillator(bus,bass,t,beatLen*11,.12,.18)
  oscillator(bus,bass*1.501,t,beatLen*10,.055,.35)
  if(stage===1||stage===4)chime(bus,'bell',bass*2,t,.074,4.8)
 }
 if(battle){
  const hits=[[0,6],[0,4],[0,3,4,7],[0,3,6],[0,2,4,5,7]][stage]
  if(hits.includes(step%8)){
   const strong=step%4===0
   oscillator(bus,strong?138:216,t,.49,strong?.136:.058,.006,strong?48:90)
   oscillator(bus,438,t,.105,.028,.002,149,'triangle')
  }
  if(awakened||stage===2&&step%2===1){
   chime(bus,'silk',bass*(step%4===0?2:3),t,.06,.78)
  }
 }
}
let clickTime=-1,strikeTime=-1,musicBus,fxBus,track=-1,beatNo=0,nextNote=0,loopId
function trackId(){return sail?sail.s.n%5:lake?lake.track:harbour?harbour.s.city:river?river.s.stage:home||!g?(atChart?(portSave?.sea?.beacon?.n||0)%5:0):g.stage}
function syncMusic(){
 if(!ac)return
 const id=trackId(),now=ac.currentTime
 if(track!==id){track=id;beatNo=0;nextNote=now+.05}
 const muted=!opts.sound||document.hidden
 master.gain.setTargetAtTime(muted?0:.8,now,.025)
 musicBus.gain.setTargetAtTime(opts.music/100,now,.08)
 fxBus.gain.setTargetAtTime(opts.effects/100,now,.02)
 if(muted){clearInterval(loopId);loopId=null;return}
 if(!loopId){playAhead();loopId=setInterval(playAhead,100)}
}
function playAhead(){
 if(!ac||ac.state!=='running')return
 if(nextNote<ac.currentTime)nextNote=ac.currentTime+.03
 while(nextNote<ac.currentTime+.22){
  const fight=lake?lake.s.enemies.some(n=>Reach.awake(lake.s,n)&&Town.dist(n,lake.s.p)<565):river?Flow.arena(river.s):!home&&g?.phase==='fight'
  if(opts.music)beat(musicBus,track,beatNo,nextNote,fight,fight&&(lake?lake.track===4:river?river.s.boss.awake:g.b.awake))
  beatNo=(beatNo+1)%128
  nextNote+=30/scores[track].bpm
 }
}
function tone(hz,length,volume=.14,delay=0){
 if(!opts.sound||!ac||!opts.effects)return
 oscillator(fxBus,hz,ac.currentTime+delay,length,volume)
}
function sound(){
 if(!opts.sound)return
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   master=ac.createGain()
   const limiter=ac.createDynamicsCompressor()
   limiter.threshold.value=-9;limiter.knee.value=6;limiter.ratio.value=10
   limiter.attack.value=.003;limiter.release.value=.14
   master.connect(limiter);limiter.connect(ac.destination)
   musicBus=instrument(ac,master);fxBus=ac.createGain();fxBus.connect(master)
   syncMusic()
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  if(ac.currentTime-clickTime>.06){clickTime=ac.currentTime;tone(587,.12,.027)}
 }catch{}
}
function battleSound(state,change){
 if(!opts.sound||!ac||!opts.effects)return
 let t=ac.currentTime
 if(t-strikeTime<.055)return
 strikeTime=t
 const strike=(dt,heavy)=>oscillator(fxBus,heavy?185:280,t+dt,.31,.19,.004,heavy?46:98,'triangle')
 if(state.k==='pass'){
  if(state.act===0||state.act===6)chime(fxBus,'bell',196,t,.11,1.7)
  if(change.hurt>0)strike(.14,true)
  else chime(fxBus,'glass',523,t+.12,.07,.85)
 }else if(state.k==='far')oscillator(fxBus,1090,t,.15,.045,.01,296)
 else if(state.k==='melee')strike(.084,true)
 else if(state.k==='play'){
  const f=pitch([62,64,67,69,72][state.id%5])
  chime(fxBus,change.heal?'glass':'silk',f,t,.08,1.1)
  if(state.link){chime(fxBus,'bell',f*1.5,t+.08,.075,1.4);tone(f*2,.85,.06,.155)}
 }else{
  strike(.015,false)
  if(change.loot)chime(fxBus,'glass',659,t+.115,.1,1.3)
 }
 if(change.damage)strike(.175,false)
}
function mixControls(){
 const fader=(k,name)=>'<label class="fader"><span>'+name+'</span><input type="range" data-mix="'+k+'" min="0" max="100" value="'+opts[k]+'"><output>'+opts[k]+'%</output></label>'
 return '<div class="mix">'+label('配乐　/　'+scores[trackId()].name)+fader('music','音乐')+fader('effects','音效')+'</div>'
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.mix
 if(!['music','effects'].includes(k))return
 opts[k]=+e.target.value;e.target.nextElementSibling.textContent=opts[k]+'%'
 syncMusic()
})
document.addEventListener('change',e=>{
 if(!e.target.dataset.mix)return
 save('tide.settings',opts)
 if(e.target.dataset.mix==='effects')tone(658,.28,.12)
})
document.addEventListener('visibilitychange',syncMusic)
