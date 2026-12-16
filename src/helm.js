// Training is a sandbox. Only a completed, frozen five-leg voyage can
// settle real ports, and rewards share the chart's existing chapter cursor.
let helm=null
function helmHelp(){
 return '<p>你把六个按键交给一只从未出过港的白鹭。它不知道哪个键能换到木头，也不知道船应该往哪儿走。</p>'+
 line('初始能力','空表、随机数、比较和加法。相同局面给相同编号。没有示范，不读航图解法或视觉标签。')+
 line('训练','每轮从雾渡出发。送到一船 +9，每过一港再 +20。移动和交易扣 1，碰壁扣 2，伐木扣 4。耗时达到 155 即停。')+
 line('资源','三格货舱，开局两袋米。每次到下一港有空位就获赠一米。起航处可伐木、换木或卸米。遇到浅滩有木自动修闸，每条水道限修一次。')+
 line('六个键','上中下按目的站所在行选择，抵港按中路。北堰到潮亭走下路。另三个键管理货物。无效按键也会执行并扣时。')+
 line('全程','五章依次送 3、5、3、2、3 船。前两章按容量通行。第三章起同一水道只能用一次，末两章中转站也只能用一次。')+
 line('独立测验','每次检查时冻结策略，从起点重走，关闭主动探索。同分随机，测验随机源固定。突破纪录不会改变策略。')+
 line('正式出航','完整播放当前策略。五章全通时补发尚未结算的主线补给。中途退出不扣货，重复通关不重复领奖。')+
 '<p>它学到的是固定五章的动作价值。状态编号包含位置、库存、已用水道和进度，不包含像素或剩余时间。换一张地图还要重新学。手动航图保留视觉实验和数学推演。</p>'
}
function helmInit(){
 const s=chartState(),m=s.captain??=Relay.create()
 helm={m,index:0,mode:'idle',timer:0,speed:1,paused:false,message:'',test:null}
 helmCheck()
}
function helmCheck(){
 const h=helm,m=h.m
 h.test=Relay.episode(m,false,true)
 const t=h.test
 const row={n:m.episodes,score:t.total,ports:t.ports,spent:t.spent}
 if(t.ports===5&&(!m.best||t.spent<m.best.spent))m.best=row
 if(m.history.at(-1)?.n!==row.n)m.history.push(row)
 if(m.history.length>80)m.history.splice(1,1)
}
function helmStop(){
 if(!helm)return
 clearTimeout(helm.timer);helm.timer=0;helm.mode='idle';helm.paused=false
 save(Town.slot,portSave)
}
function helmEnd(){
 const s=chartState()
 const start=s.n+Number(s.done)
 if(helm.test.ports===5){
  if(start<5){
   for(let n=start;n<5;n++)deliverPort(n,Relay.levels[n])
   s.n=4;s.done=true;s.known=true
   const f=helm.test.frames.at(-1)
   s.fix=Relay.levels[4].depths.flatMap((cap,i)=>Relay.used(f,i)+Number(f.channel===i)>cap?[i]:[])
   lens='';notice=''
  }
  helm.message=start<5?'五港通航，剩余主线补给已入仓。':'五港通航。已领取的补给不重复发放。'
  tone(784,.35,.08);tone(988,.6,.09,.22)
 }else helm.message='潮水已涨。继续训练，再让白鹭独自试一次。'
 helmStop();helmRender()
}
function helmPlay(){
 const h=helm
 if(!h||h.mode!=='run'||h.paused)return
 if(h.index>=h.test.frames.length)return helmEnd()
 h.index++
 const f=h.test.frames[h.index-1]
 if(f.after.n!==f.n)tone(780,.4,.09)
 helmRender()
 h.timer=setTimeout(helmPlay,520/h.speed)
}
function helmTrain(){
 const h=helm
 if(!h||h.mode!=='train')return
 const m=h.m
 const count=Math.min(h.until-m.episodes,m.episodes<100?10:m.episodes<500?40:m.episodes<2000?150:500)
 let last
 for(let i=0;i<count;i++)last=Relay.episode(m,true,i===count-1)
 h.sample=last
 helmCheck()
 if(m.episodes>=h.until){
  helmStop()
  h.message='本轮训练结束。点击正式出航，查看它的每一步选择。'
 }else{
  if(m.episodes%2000<count)save(Town.slot,portSave)
  h.timer=setTimeout(helmTrain,110)
 }
 helmRender()
}
function helmAct(k){
 if(k==='helm'){
  closeModal();atChart=true;helmInit();draw();return
 }
 if(!helm)return
 const h=helm
 if(k==='h_reset'||k==='h_seed'){
  closeModal()
  chartState().captain=Relay.create(k==='h_seed'?crypto.getRandomValues(new Uint32Array(1))[0]:8173)
  helmInit();save(Town.slot,portSave);helmRender();return
 }
 if(k==='h_help'||k==='h_confirm'){
  helmStop();h.index=0;helmRender()
  return showModal(k==='h_help'?'helmHelp':'helmReset')
 }
 if(k==='h_speed'){h.speed=h.speed===1?3:h.speed===3?8:1;helmRender();return}
 if(k==='h_pause'){
  h.paused=!h.paused;clearTimeout(h.timer)
  if(!h.paused)return helmPlay()
  helmRender();return
 }
 helmStop();h.index=0;h.message=''
 if(k==='h_train'||k==='h_once'){
  h.mode='train';h.until=h.m.episodes+(k==='h_train'?25000:100)
  return helmTrain()
 }
 if(k==='h_run'){
  h.mode='run';helmCheck()
  return helmPlay()
 }
 helmRender()
}
function suspendHelm(){
 if(!helm)return
 if(helm.mode==='run'&&!helm.paused)helmAct('h_pause')
 if(helm.mode==='train')helmAct('h_stop')
}
window.addEventListener('blur',suspendHelm)
window.addEventListener('pagehide',()=>{if(helm)save(Town.slot,portSave)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendHelm()})
function learningCurve(rows){
 const x=i=>4+292*i/Math.max(rows.length-1,1)
 const y=v=>71-(v+160)*.185
 const dots=rows.map((r,i)=>x(i)+','+y(r.score)).join(' ')
 const last=rows.at(-1)
 return `<svg class="learnCurve" viewBox="0 0 300 78" aria-label="最近各次测验得分">
 <path d="M0 7H300M0 41H300M0 72H300" stroke="#957f573b" stroke-dasharray="4 4"/>
 <polygon points="4,75 ${dots} ${x(rows.length-1)},75" fill="#2b776a20"/>
 <polyline fill="none" points="${dots}" stroke="#247564" stroke-width="2.4"/>
 <circle cx="${x(rows.length-1)}" cy="${y(last.score)}" r="3.4" fill="#bc482b"/></svg>`
}
function helmMap(f,l){
 const moving=f&&f.channel>=0
 const current=moving?l.edges[f.channel][1]:f?.p||0
 const lines=l.edges.map(([a,b],i)=>{
  const [x,y]=points[a],[u,v]=points[b],open=l.depths[i],active=f?.channel===i
  const times=f?Relay.used(f,i)+Number(active):0
  const tint=active?'#fff1b9':times?'#e3ad58':open?'#9ad3ca':'#f49576'
  const d=Math.hypot(u-x,v-y)
  return `<g transform="translate(${x},${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})">
   <path d="M0 0H${d}" stroke="${tint}" stroke-width="${active?6:times?3:2}" ${open||times?'':'stroke-dasharray="6 7"'}/>
   <path d="M-7 -5L1 0L-7 5" transform="translate(${d*.68} 0)" fill="none" stroke="${tint}" stroke-width="2"/></g>
   <g transform="translate(${(x+u)/2},${(y+v)/2})"><circle r="16" fill="#102e31" stroke="${tint}"/>
   <text text-anchor="middle" y="6" font-size="18" fill="${tint}">${times>open?'修':times?'✓':open}</text></g>`
 }).join('')
 const nodes=points.map(([x,y],i)=>{
  const active=i===current
  return `<g transform="translate(${x} ${y})">
  ${active?'<circle r="43" stroke="#ffdf8d" fill="#ffd5832a" stroke-width="2"/>':''}
  <circle r="32" fill="${active?'#ba4427':'#113338'}" stroke="${active?'#ffe2a0':'#99c9b8'}" stroke-width="2"/>
  <text text-anchor="middle" y="7" fill="#fff0c9" font-size="20" font-weight="bold">${Beacon.names[i]}</text></g>`
 }).join('')
 let ship=''
 if(moving&&opts.motion&&!helm.paused){
  const [a,b]=l.edges[f.channel]
  ship=`<g><animateMotion path="M${points[a].join(' ')} L${points[b].join(' ')}" dur="${.50/helm.speed}s" rotate="auto" fill="freeze"/>
   <path d="M-17 -6Q0 -10 16 0Q0 10 -17 6Z" fill="#ffcc77" stroke="#361e12" stroke-width="2"/><path d="M-8 -4L9 0L-8 4Z" fill="#bd4222"/></g>`
 }
 return `<svg viewBox="0 0 771 410">${lines+nodes+ship}</svg>`
}
function helmPage(){
 const h=helm,m=h.m,t=h.test,run=h.mode==='run',training=h.mode==='train'
 const f=training?h.sample.frames.at(-1):t.frames[h.index-1]
 const n=f?.n||0,l=Relay.levels[n],inv=f?.after||Relay.first()
 const moves=training?h.sample.frames.slice(-3):t.frames.slice(Math.max(0,h.index-3),h.index)
 const result=t.ports===5?'全程 '+t.spent+' 刻':t.ports+' / 5 章'
 const plot=m.history.length<=80?m.history:m.history.slice(-80)
 const story=h.message||(run?'策略已冻结，正在逐步执行。':training?'自动试错中。地图显示最近一轮的最后动作。':m.episodes?'正式出航时停止学习，五章全通才结算。':'六个按键，空白记忆。先让白鹭出航，看看它会走多远。')
 const cur=f?.after.n>n?l.target:inv.sent
 return `<section class="chartMain helm">
 <div class="cTop">${btn('titlePage',icon('waves',25)+'余潮','cBrand')}
 <div class="cSteps">${Relay.levels.map((r,i)=>'<span class="'+(i===n?'here':i<n?'past':'')+'">'+r.port+'</span>').join('')}</div>
 <div class="tools">${btn('chart','手动航图 '+icon('right',15))}${circle('h_help','book','基础能力与规则')}</div></div>
 <div class="chartStage"><div class="network">
 <div class="cStory"><div class="folio">白鹭计划　/　${training?'模拟训练':run?h.paused?'已暂停':'正式出航':'自主航行'}</div>
 <h2>${l.port} · ${l.title}</h2><p>${story}</p></div>
 <div class="cGraph">${helmMap(f,l)}</div>
 <div class="cLegend"><span>━━ 已走</span><span>━━ 可走</span><span>修　耗木开闸</span><span>┄┄ 浅滩</span></div>
 <div class="cargo"><b>${cur} / ${l.target} 船</b><span>米 ${inv.rice}　木 ${inv.wood}</span><span>一米换 ${Relay.price(n)} 木</span><span>耗时 ${inv.spent} 刻</span></div>
 </div>
 <aside class="cPanel">
 <div class="sensorHead"><div class="folio">白鹭　/　训练记录</div>${btn('h_confirm','重新学习','',!run&&!training)}</div>
 <div class="rCount"><b>${m.episodes.toLocaleString('en-US')}</b> 轮 <span>${(m.updates/2).toLocaleString('en-US')} 次动作</span></div>
 <div class="graphBox"><div class="sensorHead"><b>冻结测验 · 得分</b><b>${t.total}</b></div>${learningCurve(plot)}
 <small>按测验顺序 · 起点与近期记录</small></div>
 <div class="testRow"><div><small>当前策略</small><b>${result}</b></div><div><small>最快测验</small><b>${m.best?m.best.spent+' 刻':'未通关'}</b></div></div>
 <div class="testRow"><small>已记住局面</small><b>${Object.keys(m.table).length.toLocaleString('en-US')}</b></div>
 <div class="rExplain">${btn('h_help','它天生知道什么？ '+icon('right',14))}<small>局面编号 · 六个动作 · 得分反馈<br>无示范，无路线提示，无预训练</small></div>
 <div class="cActions">${run?btn('h_pause',h.paused?'继续':'暂停')+btn('h_speed',h.speed+'× 速度','pilot')+btn('h_stop','结束本航次','cLaunch'):training?btn('h_stop','暂停训练','cLaunch'):btn('h_once','训练 100 轮')+btn('h_train','连续训练','pilot')+btn('h_run',icon('boat',21)+'正式出航','cLaunch')}</div>
 </aside></div>
 <div class="moveStrip">${moves.length?moves.map(x=>'<div><small>'+Relay.levels[x.n].port+'　/　'+Relay.labels[x.a]+'</small><b>'+x.info+'</b><em>'+(x.reward>0?'+':'')+x.reward+'</em></div>').join(''):'<span>航行日志　　移动、交换和搁浅会消耗时间。每送达一船得 9 分，每通过一章再得 20 分。</span>'}</div>
 </section>`
}
function helmRender(){
 scene.innerHTML=helmPage()
 if(volatile)toast('存储不可用，本次进度未写入')
}
