// Render from the recorded numeric trace. Switching the legend never trains.
function pearls(root,art,persist,announce){
 const sea=root.sea
 const bed=sea.bed??={seed:sea.world,pieces:[0,0,0],sent:0,brain:Induction.create(),ticks:0,forced:-1}
 const m=bed.brain
 const symbols=['◈','✦','●'],colors=['#79ebd6','#ffbd80','#c4acff']
 const sym=i=>symbols[i]||'？'
 const bead=i=>'<b style="color:'+(colors[i]||'#ccc')+'">'+sym(i)+'</b>'
 const mark=mode=>mode?'月汊':'日汊'
 const shell=([h,r,d])=>{
  const col=colors[h]
  let lines=''
  for(let i=-r-1;i<=r+1;i++)lines+='<path d="M30 45 Q'+(30+i*6)+' 30 '+(30+i*7)+' '+(10+i*i*1.5)+'"/>'
  return '<svg viewBox="0 0 60 60" fill="none" stroke="'+col+'" stroke-width="1.7"><ellipse cx="30" cy="47" rx="27" ry="7" opacity=".35"/><path fill="'+col+'44" d="M24 47 Q-4 31 9 21 Q9 13 18 13 Q23 5 30 9 Q37 5 42 13 Q51 13 51 21 Q64 31 36 47 Z"/>'+lines+
   Array.from({length:d+1},(_,i)=>'<circle cx="'+(30-d*6+12*i)+'" cy="34" fill="#fff9df" stroke="#132c39" r="4"/>').join('')+'</svg>'
 }
 $('shoal').innerHTML='<div><button data-a="s_journal">鹭书 J</button><button data-a="s_shift" id="inlet"></button></div><section id="clams"></section><div class="clock10"><i id="countdown"></i></div><div id="pieces"></div><button id="lastPearl" data-a="s_journal"></button>'
 let xs,plan,flight,summary=''
 const bank=()=>m.banks[m.mode]
 function refresh(){
  xs=Shoal.options(bed.seed,m.n,m.mode)
  plan=Induction.choose(m,xs,Shoal.gaps(root))
  $('inlet').textContent=mark(m.mode)+' ⇄ T'
  $('pieces').innerHTML=bed.pieces.map((n,i)=>'<span>'+bead(i)+' '+n+'/4</span>').join('')
  $('clams').innerHTML=xs.map((x,i)=>'<button data-a="s_pick:'+i+'" aria-label="指定第'+(i+1)+'枚" class="'+(bed.forced===i?'manual':bed.forced<0&&plan.pick===i?'target':'')+'">'+shell(x)+'<span>'+(i+1)+' '+bead(plan.preds[i])+'</span></button>').join('')
  $('lastPearl').textContent=summary||(bed.forced>=0?'你指定了第 '+(bed.forced+1)+' 枚':!m.n?'白鹭试开 · 按 1–3 改选':plan.used?'用 #'+plan.tool+' 追 '+sym(plan.goal):bank().trial?'试验 #'+bank().trial.id+' · '+bank().trial.n+'/4':'白鹭采样 · 按 1–3 改选')
 }
 function action(k,i){
  if(k==='shift'){
   Induction.switchBank(m);bed.forced=-1
   summary=mark(m.mode)+' · 复习 '+bank().vault.length+' 例'
  }else{
   bed.forced=bed.forced===i?-1:i
   summary='';sea.expedition.ready=true
  }
  refresh();persist()
 }
 function tick(){
  if(++bed.ticks===75){summary='';refresh()}
  if(bed.ticks<180)return
  bed.ticks=0
  const before=Shoal.gaps(root)
  // Honour the visible choice even when a ship has just changed the market.
  const manual=bed.forced>=0,pick=manual?bed.forced:plan.pick,x=xs[pick]
  const y=Shoal.open(bed.seed,m.n,m.mode,x)
  const port=Shoal.harvest(root,bed,y)
  const r=Induction.learn(m,x,y,before,Shoal.gaps(root),plan,manual)
  summary=(manual?'你':'鹭')+'选 '+(pick+1)+'　'+(r.pred<0?'':sym(r.pred)+' → ')+sym(y)+(r.pred<0?'':r.pred===y?' ✓':' ×')
  if(port>=0){
   // Each completed donation sends a visible, local clearing wave.
   const s=sea.expedition
   art.fx('pulse',s.p)
   for(const e of s.eddies)if(Wild.dist(s.p,e)<345)e.ban=Math.max(e.ban,4)
   tone(698,.35);tone(1046,.42,.12)
  }
  const label=port>=0?Sea.ports[port].name+' · '+Town.goods[r.k]+' +1':port===-2?'仓满 · 回潮':sym(y)+' +1'
  const button=$('clams').children[pick].getBoundingClientRect()
  flight={x:button.x+button.width/2,y:button.y+button.height/2,t:0,yield:y,label}
  if(port>=0||r.change===1||r.change===-2)announce(port>=0?label:'鹭书 · '+(r.change===1?'启用':'淘汰')+' #'+r.id)
  bed.forced=-1;refresh()
 }
 function paint(dt,b){
  $('countdown').style.transform='scaleX('+(1-bed.ticks/180)+')'
  if(!flight)return
  const f=flight,t=f.t=Math.min(1,f.t+dt*.94)
  const [x,y]=art.screen(b&&!b.done?b:sea.expedition.p)
  const k=Math.min(1,t*1.5),u=f.x+(x-f.x)*k,v=f.y+(y-f.y)*k-80*Math.sin(k*Math.PI)-t*48
  const el=$('catch10')
  el.style.transform='translate('+u+'px,'+v+'px)'
  el.style.color=colors[f.yield];el.textContent=k===1?f.label:sym(f.yield)
  el.hidden=t>=1
  if(t>=1)flight=null
 }
 function journal(panel){
  panel('鹭书 · 漂蚌试验','<div id="folio"></div>')
  let mode=m.mode,human=false,index=-1,probe=null
  const attrs=['色','脊','珠'],ops=['','⊕','⊖','↓','↑','⊗']
  const formula=(code,words)=>{
   const [op,i,j]=code,keys=words?attrs.slice():['α','β','γ']
   if(Array.isArray(i)){
    const sub=formula(i,words)
    const name=m.lex.find(v=>v.code.join()===i.join())?.id
    keys[i]=!words&&name?'⌘'+name:'['+sub+']'
   }
   if(!op)return keys[i]
   if(!words)return keys[i]+' '+ops[op]+' '+keys[j]
   if(op===3||op===4)return keys[i]+'与'+keys[j]+'取'+(op===3?'小':'大')
   return '('+keys[i]+['','＋','−','','','×'][op]+keys[j]+') 除以 3 取余'
  }
  const changes={'-2':'撤下','-1':'试验失败',1:'启用',3:'发现用途'}
  function draw(){
   const b=m.banks[mode],rows=b.pages.slice().reverse(),r=rows[Math.max(0,index)]
   const t=b.tool||b.trial
   const token=t?'#'+t.id+'　'+formula(t.code,human):'尚在采样'
   const arrows=map=>map.map((v,i)=>'<span>'+i+' → '+bead(v)+'</span>').join('　')
   const input=r?.x||xs[0]
   const details=r?'<div id="trace10">'+shell(input)+'<span>'+input.join(' · ')+'</span><em>→</em><strong>'+(r.id?'#'+r.id+'　'+formula(r.code,human)+' = '+Induction.word(r.code,input):'∅')+'</strong><em>→</em>'+bead(r.pred)+'<em>'+(r.pred<0?'→':r.pred===r.y?'＝':'≠')+'</em>'+bead(r.y)+'</div>':''
   function bench(){
    const bucket=Induction.word(t.code,probe)
    const cases=b.vault.filter(v=>Induction.word(t.code,v.x)===bucket)
    const outputs=[0,1,2].map(y=>bead(y)+' × '+cases.filter(v=>v.y===y).length)
    return '<div class="slate10"><div>试算 #'+t.id+'　·　点按特征改变样本<span>不写入记忆</span></div>'+
     '<div id="trace10">'+shell(probe)+probe.map((v,i)=>'<button class="knob10">'+attrs[i]+' '+v+'</button>').join('')+
     '<em>→</em><strong>'+bucket+'</strong><em>→</em>'+bead(Induction.predict(t,probe))+'</div>'+
     '<div>旧例中同组的实测结果　'+outputs.join('　')+'</div></div>'
   }
   const goods=m.links.map((k,i)=>'<span>'+bead(i)+' '+(k<0?'？':Town.goods[k])+' '+bed.pieces[i]+'/4</span>').join('')
   const report=r?(r.manual?'你改选':r.used?'白鹭用工具选蚌':'白鹭探索')+'，'+(r.id?'当时预测'+sym(r.pred)+'，实际开出'+sym(r.y)+'。该工具累计猜中 '+r.test.join('/')+'。':'还没有预测，开出'+sym(r.y)+'。')+
    (r.used?'它想收集'+sym(r.goal)+'。':'')+(r.drop?'凑齐四枚后，四港缺'+Town.goods[r.k]+'从 '+r.drop[0]+' 降至 '+r.drop[1]+'。':'')+(r.change?'本次记录为「'+changes[r.change]+'」。':''):'航行三秒，白鹭会第一次开蚌。'
   $('folio').innerHTML='<div class="mirrors"><button id="other10">'+mark(mode)+' ⇄ 翻看另册</button><span>世界 '+bed.seed.toString(16).toUpperCase()+'　·　开蚌 '+m.n+' 次</span>'+(t?'<button id="probe10">'+(probe?'看原记录':'动手试算')+'</button>':'')+'<button id="decode10">'+(human?'切回符号':'译成人话')+'</button></div>'+
    '<div class="book10"><div><div class="slate10"><div><strong>'+token+'</strong><span>'+(t?(b.tool?'在用':'待验')+' '+t.ok+'/'+t.n:'至少 5 例')+'</span></div>'+
    (t?'<div>'+arrows(t.map)+'</div>':'')+'<div>'+goods+'</div></div>'+
    '<div class="metrics10">启用 '+b.won+'　淘汰 '+b.lost+'　复习 '+b.reads+' 例　两汊送仓 '+bed.sent+' 份</div>'+
    (m.lex.length?'<div class="lex10">'+m.lex.map(v=>'⌘'+v.id+' ＝ '+formula(v.code,human)).join('　')+'</div>':'')+
    (probe&&t?bench():'<div class="slate10"><div><span>'+(r?'№ '+r.n+'　'+(changes[r.change]||''):'∅')+'</span><span>'+(r?.map?arrows(r.map):'')+'</span></div>'+details+
    (human?'<p>'+report+'</p>':r?'<div>◎ '+bead(r.goal)+'　'+(r.manual?'☝':r.used?'⚙':'◌')+'　'+(r.test?'✓ '+r.test.join('/'):'')+'　'+(r.drop?'Δ'+r.k+'　'+r.drop.join(' → '):'')+'</div>':'')+'</div>')+
    '<p>'+(human?'色按青、橙、紫编号 0、1、2。脊按扇线 3、5、7 条编号，珠按 1、2、3 颗编号。⌘ 为已学分类。月汊多一项变化，可以用日汊的分类再组合。':'每三秒白鹭开一枚漂蚌。金框是它的选择，按 1、2、3 可以改选。四枚同纹凑成一份补给，送往最缺它的港。学出 ⌘ 后按 T 试月汊，再换回来，看它能否用旧例重建规则。')+'</p></div>'+
    '<div class="pages10">'+(rows.length?rows.map((a,i)=>'<button class="'+(r===a?'sel':'')+'" aria-pressed="'+(r===a)+'"><span>№ '+a.n+'</span><span>'+a.x.join('')+'</span><span>'+sym(a.pred)+' → '+sym(a.y)+'</span><b>'+(changes[a.change]||(a.pred<0?'采样':a.pred===a.y?'命中':'反例'))+'</b></button>').join(''):'等待第一枚漂蚌')+'</div></div>'
   if(t)$('probe10').onclick=()=>{probe=probe?null:input.slice();draw()}
   $('folio').querySelectorAll('.knob10').forEach((el,i)=>el.onclick=()=>{probe[i]=(probe[i]+1)%3;draw()})
   $('decode10').onclick=()=>{human=!human;draw()}
   $('other10').onclick=()=>{mode^=1;index=-1;probe=null;draw()}
   const pages=$('folio').querySelector('.pages10')
   Array.from(pages.children).forEach((el,i)=>el.onclick=()=>{index=i;probe=null;draw()})
   if(index>=0)pages.scrollTop=Math.max(0,pages.children[index].offsetTop-100)
  }
  draw()
 }
 refresh()
 return {action,tick,paint,journal}
}
