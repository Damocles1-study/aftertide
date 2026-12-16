function vignette(id){
 return '<div class="scene-art" style="background-position:'+((id%2)*100)+'% '+(Math.floor(id/2)*100/3)+'%"></div>'
}
function timeline(){
 return '<div class="itinerary">'+stages.map(([name],j)=>'<span class="'+(j<g.stage?'done':j===g.stage?'destination':'')+'"><i></i>'+name+'</span>').join('')+'</div>'
}
function routeCard(id){
 let [place,task,clue]=routes[id],c=cards[12+id]
 return btn('fork:'+id,vignette(id)+'<div class="road-copy"><div class="road-title"><h3>'+place+'</h3>'+tag(task)+icon('right')+'</div><p>'+clue+'</p><div class="learn">'+art(id+12)+'<span><b>习得 · '+c[0]+'</b><small>'+c[1]+' 能量　'+c[2]+'，'+c[3]+'</small></span></div></div>','route')
}
function forkView(){
 let id=(g.stage-1)*2
 return '<section class="fork"><article>'+timeline()+label('歧路　/　'+stages[g.stage-1][0]+' 至 '+stages[g.stage][0])+title('潮分两岸')+'<p>天黑前只能走一条路。沿途习得的卡牌会加入本世卡组。</p><div class="forks">'+routeCard(id)+routeCard(id+1)+'</div></article></section>'
}
function taleView(){
 let id=roadId(),[name,prose,a,b]=tale()
 return '<section class="fork"><article class="encounter"><div class="etched">'+vignette(id)+'<div class="learn">'+art(id+12)+'<span><b>'+cards[id+12][0]+'</b><small>两种选择均可习得</small></span></div></div><div class="conversation">'+label('支线　/　'+routes[id][0])+title(name)+'<p class="prose">'+prose+'</p>'+choice('settle:0',...a)+choice('settle:1',...b)+'</div></article></section>'
}
function editDeck(){
 const tile=id=>{
  const [name,cost,d,f]=cards[id],inPlay=g.deck.includes(id),lead=g.lead===id
  return '<div class="deckline '+(lead?'fixed':'')+'">'+art(id)+'<span><b>'+name+'</b> '+tag(cost+' 能量')+'<small>'+d+'，'+f+'</small></span><div>'+
  (inPlay?btn('lead:'+id,lead?'已定首牌':'设首牌',lead?'redink':''):'')+
  btn('swap:'+id,inPlay?'收起':'上阵','',!inPlay||g.deck.length>6)+'</div></div>'
 }
 return '<p>首牌必在每战开局入手，点击可取消。上阵至少 6 张，收起的牌不会被抽到或掠夺。调整即时保存。</p><div class="deckbar"><b>上阵 '+g.deck.length+'　备牌 '+g.reserve.length+'</b>'+btn('close','完成','primary')+'</div>'+
 (g.reserve.length?'<h3>备牌</h3>'+g.reserve.map(tile).join(''):'')+'<h3>上阵</h3>'+g.deck.map(tile).join('')
}
function roadJournal(){
 const f=g.flags
 const memo=(title,names,states)=>'<h3>'+title+'</h3><div class="threads">'+names.map((n,i)=>'<span class="'+(states[i]?'lit':'')+'">'+(states[i]?'◆ ':'◇ ')+n+'</span>').join('')+'</div>'
 return timeline()+'<p>'+g.path.filter(Number.isInteger).map(i=>routes[i][0]).join('　／　')+'</p>'+
 memo('小满的归途',['长明灯','鹿径图','照亮暗渡'],[f.light,f.map,f.passage])+
 memo('潮行的真账',['库印','清册','校正星轨'],[f.stamp,f.ledger,f.audit])+
 '<p>芦灯浦的孩子想去鹿隐溪。双狮库的账簿须经百镜廊核对，最后送至观星台。共秤需要潮行至少 12 银，且你手中已无潮券。</p>'+
 line('潮行储银',g.cash.bank+' 银')+line('持券',g.paper+' 张')+
 (f.ferry?line('乌羽桥','每战额外 2 枚羽矢'):'')
}
function warningText(b){
 let a=b.ai.act
 if(a===6)return '已出 '+(b.offense||0)+' 张伤害牌'
 if(a===7)return '已移动 '+b.moves+' 步'
 if(a===8)return '持券 '+g.paper+' 张'
 if(a===9)return '剩余 '+(b.sp+b.energy)+' 点'
 return ''
}
