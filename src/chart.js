// The chart belongs to the four-port save. The existing expeditions award
// permanent abilities even if the player later starts another expedition.
let atChart=false,lens='',examined=4,notice=''
const completed=()=>{const s=portSave?.sea?.beacon;return s?s.n+Number(s.done):0}
function chartState(){
 const world=portSave=Sea.init(portSave||Town.create())
 const s=world.sea.beacon??=Beacon.create()
 const unlocks=[!!world.sea.reach?.cleared.length,Sea.count(world)>0,!!runSave?.traces.length,!!g?.won||brain.ends.some(i=>i>0)]
 unlocks.forEach((ok,i)=>{if(ok)s.flags[i]=true})
 return s
}
function chartData(){
 const s=chartState(),l=Beacon.level(s.n),pics=Beacon.pictures(l)
 const pred=pics.map(x=>Beacon.see(s.net,x))
 const survey=s.known||s.done
 const caps=Beacon.apply(survey?l.depths:pred.map(a=>a.label),s.fix)
 const budget=l.budget+Number(!!portSave.sea.pilotage)+Number(s.flags[0])+Number(s.flags[1])
 const mode=lens||l.mode
 const result=Beacon.solve(l.edges,caps,mode)
 return {s,l,pics,pred,survey,caps,budget,mode,result}
}
const routeName=([a,b])=>Beacon.names[a]+' → '+Beacon.names[b]
const goals={flow:'船物资',edge:'条不共用水道的路线',vertex:'条不共用中转站的路线'}
const concepts={flow:'每条水道按数字限流。红线穿过的水道容量之和，就是船队的上限。',edge:'每条开放水道只用一次。红线标出最少要断开的水道。',vertex:'每座中转站只用一次。红圈标出最少要关闭的站，起点和终点除外。'}
function mathPage(){
 const {s,l,caps,mode,result:r,survey}=chartData()
 const cut=r.nodes.length?r.nodes.map(i=>Beacon.names[i]):r.cut.map(i=>routeName(l.edges[i])+' × '+(mode==='flow'?caps[i]:1))
 return label((survey?'实测':'模型估计')+'　/　'+Beacon.modes[mode])+
 title(r.value+' = '+r.cost)+'<p>'+concepts[mode]+'</p>'+
 line(mode==='flow'?'最大流':'最多独立路线',r.value)+line(mode==='vertex'?'最小点割':'最小割',cut.join('、')||'已经断航')+
 '<h3>最大流分解出的路线</h3>'+(r.paths.map((p,i)=>line('第 '+(i+1)+' 队',p.map(x=>Beacon.names[l.edges[x][0]]).join(' → ')+' → 抵港')).join('')||'<p>先接通一条路径。</p>')+
 '<h3>为什么多修一座闸也可能没用？</h3><p>把起航和抵港分到两侧。每艘船至少要从起航侧跨出去一次，所以任何割的容量都能给流量封顶。航图算法会在残量网络里找路，也允许撤回之前的安排。找不到路时，从起航仍能到达的点构成一侧。向外的边全满，反向没有流，刚好取到上限。</p>'+
 '<h3>换一个问题，就得到 Menger 定理</h3><p>本图有向，起终点不相邻。把通航边都限为 1，整数流就能拆成互不共边的路线，最大条数等于最小边割大小。再把每座中转站拆成入口和出口，中间只许 1 队通过，其余通航边放宽到 8，超过全部 6 座中转站。此时最小割只能切站，得到内部点不交的版本。</p>'+
 line('本关结算',Beacon.modes[l.mode]+' ≥ '+l.target)+'<small>只切换观察方式不会改变任务或船队。</small>'
}
function flightLog(){
 const {s}=chartData()
 return label('白鹭　/　本机离线学习')+line('已训练',s.net.samples+' 张')+line('常规测试集',Beacon.score(s.net)+' / 90')+line('逆光测试集',Beacon.score(s.net,6)+' / 90')+
 '<p>每枚灯标都是一幅 12 × 12 的合成灰度图。斜线表示封航，一横或两横表示可过的船数。白鹭只读像素。它的 16 个隐藏单元把图像转成三种判断的概率。每轮看 96 张，自航后用现场测深纠错。</p><p>两组各 90 张测试图固定不参与训练，准确率有时会下降。手动航图由玩家选闸，再用最大流规划。自主航行使用独立的试错策略，不读取灯标分类器或规划结果。</p>'+
 '<h3>近十二次试航</h3>'+(s.log.map(r=>line(Beacon.level(r.n).port+' · '+(r.win?'抵达':'折返'),'识对 '+r.hits+'/11　通行 '+r.value+'　修闸 '+r.fix.length)).join('')||'<small>尚未出航。</small>')+
 '<h3>四港协作</h3><p>驾船完成首次救援可得一块修闸木料。救出一位同行者、取得一枚港口印记，各永久增加一块修闸木料。拾到一段记忆、赢下一场牌战，各让新关入场时多训练一轮。归航时结算。每关补给送入义仓，前五关每关还使湖上伤害提高 4%、新逐潮旅程初始潮力增加 8、新牌战首回合护盾增加 1。</p>'
}
function chartGuide(){
 return '<p>2089 年，海水淹没了岸上的通信站。你是闻砚，负责把四港重新连起来。手动护航可使用摄像头识灯和最大流推演。</p>'+
 choice('chart','进入救援航图','单人离线 · 进度自动保存')+
 line('一　识灯','先训练识灯模型。斜线是断航，一横过一船，两横过两船。')+
 line('二　修闸','点水道上的数字花一块木料，容量加一。再点可撤销。第一关试着修通栖霞到潮亭。')+
 line('三　试航','把船送出去检验判断。遇到浅滩会折返，模型从测深记录里学习，不扣物资。')+
 choice('sail','扬帆出航','WASD 驾驶救援船，白鹭会在你身旁练习衔灯。')+choice('helm','船队推演','从随机按键开始，学习独立运送十六船物资。')+
 '<p>航图下方可去湖上救人、走访四港，或循着阿汐的记忆逐潮、查账。按 Esc 可从各处返回航图。</p>'
}
const points=[[60,205],[236,55],[236,205],[236,355],[535,55],[535,205],[535,355],[711,205]]
function drawRoutes({s,l,caps,result:r}){
 const lanes=l.edges.map(([a,b],i)=>{
  const [x,y]=points[a],[u,v]=points[b],open=caps[i],used=r.used[i]
  const colour=used?'#ffdf99':open?'#a2d5ce':'#a0b5bb'
  return `<g transform="translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI})">
   <path d="M0 0H${Math.hypot(u-x,v-y)}" stroke="${colour}" stroke-width="${used?3:2}" ${open?'':'stroke-dasharray="5 8"'} opacity="${used?1:.7}"/>
   <path d="M-6 -5L2 0L-6 5" transform="translate(${Math.hypot(u-x,v-y)*.73} 0)" fill="none" stroke="${colour}" stroke-width="2.5"/>
   ${r.cut.includes(i)?'<path d="M-3 -13V13M3 -13V13" stroke="#ff846a" stroke-width="4" transform="translate('+Math.hypot(u-x,v-y)*.29+' 0)"/>':''}</g>`
 }).join('')
 const stations=points.map(([x,y],i)=>{
  const end=!i||i===7,cut=r.nodes.includes(i)
  return `<g transform="translate(${x} ${y})">
  ${cut?'<circle r="34" fill="none" stroke="#ff8067" stroke-width="5"/>':''}
  <circle r="${end?35:27}" stroke="${end?'#ffd593':'#cfdbc0'}" stroke-width="2" fill="${end?'#a83f28':'#0f373b'}"/>
  <circle r="${end?31:23}" stroke="#f6e2b963" fill="none"/>
  <text y="6" font-size="${end?20:17}" fill="#fff2ce" font-weight="bold" text-anchor="middle">${Beacon.names[i]}</text></g>`
 }).join('')
 const boats=opts.motion?r.paths.map((p,i)=>{
  const path='M'+[0,...p.map(j=>l.edges[j][1])].map(j=>points[j].join(' ')).join(' L')
  return `<g><animateMotion path="${path}" dur="5.4s" begin="-${5.4*i/r.value}s" repeatCount="indefinite" rotate="auto"/><path d="M-18 0L-2 4L8 0L-2 -4Z" fill="#fff6bf" stroke="#b06c26"/><circle r="2" fill="#e26139"/></g>`
 }).join(''):''
 const controls=l.edges.map(([a,b],i)=>{
  const x=(points[a][0]+points[b][0])/2,y=(points[a][1]+points[b][1])/2
  return `<button class="gate ${s.fix.includes(i)?'fixed':caps[i]?'':'dry'}" style="left:${x/7.71}%;top:${y/4.1}%" data-a="gate:${i}" title="${routeName(l.edges[i])} · 容量 ${caps[i]}">${caps[i]}</button>`
 }).join('')
 return `<div class="waterways"><svg viewBox="0 0 771 410">${lanes+boats+stations}</svg>${controls}</div>`
}
function camera(i,d=chartData()){
 const c=$('sensor')
 if(!c)return
 examined=i
 const ctx=c.getContext('2d')
 d.pics[i].forEach((v,j)=>{
  ctx.fillStyle='rgb('+[14+v*233,39+v*193,45+v*133].join(',')+')'
  ctx.fillRect(j%12,Math.floor(j/12),1,1)
 })
 const a=d.pred[i]
 $('sight').innerHTML='<b>'+routeName(d.l.edges[i])+'</b><small>预测 '+a.label+' 船　'+(d.survey?'实测 '+d.l.depths[i]+' 船':'置信度 '+Math.round(100*a.p[a.label])+'%')+'</small>'
}
function chartTop(){
 return '<div class="cTop">'+btn('titlePage',icon('waves',26)+'余潮','cBrand')+
 '<div class="cSteps">'+['雾渡','沉钟寺','白盐港','无面市','天衡台'].map((p,i)=>'<span class="'+(i===chartState().n%5?'here':i<chartState().n%5?'past':'')+'">'+p+'</span>').join('')+'</div>'+
 '<div class="tools">'+btn('sail','扬帆')+btn('helm','推演')+btn('flightLog',icon('book',17)+'航行志')+circle('chartGuide','eye','航行指南')+circle('settings','settings','偏好设置')+'</div></div>'
}
function chartViewMain(){
 const d=chartData(),{s,l,survey,mode,budget,result:r}=d
 const ready=s.net.samples>0
 const available=budget-s.fix.length
 const info=s.done?l.end:l.story
 const next=s.n===4?'进入远海':s.n%5===4?'下一轮季风':'前往'+Beacon.level(s.n+1).port
 const sub=[['lake','waves','湖上救援','救一人 · 木料 +1'],['town','boat','四港行舟','获一印 · 木料 +1'],['river','spark','拾取残忆','拾一忆 · 加训一轮'],[g&&g.phase!=='end'?'resume':'start','deck','追查旧账','赢一战 · 加训一轮']]
 const hint=survey&&!s.done?'已显示实测水深。按实测修闸，或进入船队推演。':!ready?'先训练识灯模型，让它认出水道上的灯标。':l.n===0&&!s.fix.length?'点栖霞与潮亭之间的数字，修通中间水道。':'点数字修闸，每处容量 +1。再点可撤回。'
 return `<section class="chartMain">
 ${chartTop()}
 <div class="chartStage"><div class="network">
 <div class="cStory"><div class="folio">公元 2089　/　${s.n<5?'第 '+'壹贰叁肆伍'[s.n]+' 章':'远海　'+(s.n-4)}</div>
 <h2>${l.title}</h2><p>${info}</p></div>
 <div class="cGraph">${drawRoutes(d)}</div>
 <div class="cLegend"><span>━━　船队</span><span>┄┄　断航</span><span>■　已修</span><span>${mode==='vertex'?'◯　最小点割':'∥　最小割'}</span></div></div>
 <aside class="cPanel">
 <div class="folio">${l.port}　/　${s.done?'补给已入仓':'本次任务'}</div>
 <h3>${l.mode==='flow'?'送达':'开辟'} ${l.target} ${goals[l.mode]}</h3>
 <div class="lenses">${Object.entries(Beacon.modes).map(([k,v])=>btn('lens:'+k,v,mode===k?'selected':'')).join('')}</div>
 <button data-a="mathPage" class="proof"><span>${survey?'实测':'预测'} · ${mode==='flow'?'最大流':'路径数'} <strong>${r.value}</strong></span><span>=</span><span>${mode==='vertex'?'最小点割':'最小割'} <strong>${r.cost}</strong></span>${icon('right',16)}</button>
 <div class="sensorHead"><b>辅助 · 机载视觉</b>${btn('flightLog','测试 '+Beacon.score(s.net)+'/90 '+icon('right',13))}</div>
 <button class="cam" title="检查注意力与遮挡实验" data-a="mask:-1"><canvas width="12" height="12" id="sensor"></canvas><span id="sight"></span>${icon("right",16)}</button>
 <small class="cKey">斜线封航，一横一船　·　点图做遮挡实验</small>
 <div class="cRepair"><b>修闸木料　${available} / ${budget}</b>${btn('undoFix','全部撤回','',!!s.fix.length&&!s.done)}</div>
 <div class="cHint" role="status">${notice||(s.done?'航线已记入航行志。':mode!==l.mode?'当前为对照观察。任务仍按「'+Beacon.modes[l.mode]+'」结算。':hint)}</div>
 <div class="cActions">${s.done?btn('advance',next+icon('right',18),'cLaunch'):btn('study','训练识灯')+btn('sail','扬帆出航','pilot')+btn('launch',icon('boat')+'手动试航','cLaunch')}</div>
 </aside></div>
 <div class="outings">${sub.map(([a,k,t,task],i)=>btn(a,icon(k,24)+'<span><b>'+t+'</b><small>'+(s.flags[i]?'已获得 · '+task.split(' · ')[1]:task)+'</small></span>'+icon('right',15))).join('')}</div></section>`
}
function chartRender(){
 draw()
 if(volatile)toast('存储不可用，本次进度未写入')
}
function trialFlight(){
 const {s,l,pred}=chartData()
 const row=Beacon.trial(s,l,pred.map(a=>a.label))
 s.known=true;lens=''
 if(row.win){
  notice=deliverPort(s.n,l)+'。识对 '+row.hits+'/11 盏灯。'
  tone(659,.45,.09);tone(988,.7,.08,.22)
 }else{
  notice='抵达 '+row.value+' / '+l.target+'，识对 '+row.hits+'/11。现已显示实测航图，可调整后再试。'
  tone(196,.42,.07)
 }
}
function chartAction(k,i){
 const {s,l,budget}=chartData()
 if(k==='chart'){closeModal();atChart=true;notice=''}
 if(k==='titlePage'){atChart=false;notice='';lens=''}
 if(k==='lens'){lens=i;if(!s.done)notice=''}
 if(k==='gate'){
  examined=+i
  if(s.done){camera(examined);return}
  const idx=s.fix.indexOf(+i)
  if(idx>=0)s.fix.splice(idx,1)
  else if(s.fix.length<budget)s.fix.push(+i)
  else{camera(examined);return toast('木料已用完，点已修的金色数字可撤回')}
  notice=''
 }
 if(k==='undoFix'&&!s.done){s.fix=[];notice=''}
 if(k==='study'&&!s.done){
  let before=Beacon.score(s.net,s.n<5?5:6)
  Beacon.study(s.net,l)
  notice='新学 96 张。测试识对 '+before+' → '+Beacon.score(s.net,s.n<5?5:6)+' 张。'+(s.n===0?'点中路数字修闸。':'')
 }
 if(k==='launch'&&!s.done)trialFlight()
 if(k==='advance'&&s.done){
  s.n++;s.fix=[];s.done=false;s.known=false;notice='';lens='';examined=4
  for(let i=2;i<=3;i++)if(s.flags[i])Beacon.study(s.net,Beacon.level(s.n))
 }
 chartRender()
}
document.addEventListener('pointerover',e=>{
 const gate=e.target.closest('.gate')
 if(gate&&!modal)camera(+gate.dataset.a.split(':')[1])
})
// Occlusion is a local, reversible inference experiment. It does not train.
function visionLab(mask=-1){
 const {s,l,pics,pred}=chartData()
 const x=pics[examined],ref=pred[examined]
 const patch=i=>Math.floor(i/48)*3+Math.floor(i%12/4)
 const a=Beacon.see(s.net,x.map((v,i)=>patch(i)===mask?0:v))
 const pct=v=>(100*v).toFixed(1)+'%'
 return label(routeName(l.edges[examined])+'　/　12 × 12 灰度图')+
 '<div class="lab">'+Array.from({length:9},(_,j)=>{
  const cells=x.filter((_,i)=>patch(i)===j).map(v=>'<i style="opacity:'+v+'"></i>').join('')
  return btn('mask:'+(j===mask?-1:j),'<span>'+cells+'</span><b>'+(j===mask?'已遮挡':pct(a.alpha[j]))+'</b>',j===mask?'covered':'')
 }).join('')+'</div><p>点一格遮住它，再点还原。格下是注意力权重。试试遮住最亮的一格，再比较三种判断的概率。</p>'+
 [0,1,2].map(k=>line(['封航','一船','两船'][k],pct(ref.p[k])+(mask<0?'':' → '+pct(a.p[k])))).join('')+
 '<p>模型将九个图块与同一个学得的查询向量做点积，再经 Softmax 分配权重。这借用了 Transformer 的注意力机制。权重高不一定说明它决定了结果，遮挡实验能检验这张图上的变化。</p>'+
 '<small>遮挡只影响这里的推理，关闭后还原。模型共 2,396 个参数。</small>'
}

function deliverPort(n,l){
 const to=n%5===4?[0,1,2,3]:[n%5]
 const item=[0,2,1,0,2][n%5],amount=to.length===1?l.target:1
 for(const i of to){
  const town=Sea.city(portSave,i)
  town.store[item]+=amount
  Town.report(town,'白鹭护航，收到 '+amount+' 份'+Town.goods[item]+'。',true)
 }
 return (to.length===1?l.port:'四港各')+'入仓 '+amount+' 份'+Town.goods[item]
}
