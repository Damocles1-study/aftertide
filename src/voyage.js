const shoreImages=['@town@','@monastery@','@saltport@','@lantern@']
function chartView(s){
 const {ports,city}=Sea
 const map=ports.map((port,i)=>{
  const here=s.city===i,q=city(s,i),order=Sea.order(s,i)
  const {k,qty,pay,open}=order,available=open&&s.p.bag[k]>=qty
  const quote=Town.goods.map((g,j)=>g+' '+Town.price(q,j)).join('　')
  const detail=here?'正在此地':!open?'本潮已收货':Town.goods[k]+' ×'+qty+'　酬 '+pay+' 银'
  return '<div class="harborStop '+(here?'herePort':'')+'"><div class="scape port'+i+'"><b>'+port.name+'</b><small>'+(s.sea.marks[i]?'◆ '+port.mark:here?'所在港':s.sea.visited[i]?'已到访':'未到访')+'</small></div>'+
   '<div class="manifest"><b>'+port.game+'</b><small>民心 '+q.mood+'　·　好友 '+Town.friends(q)+'</small><div>'+quote+'</div>'+
   (here?btn('visitTown',port.short+'　'+icon('right',16),'primary'):btn('sailTown:'+i,'前往　'+icon('boat',17),'primary'))+
   (here?'<small>随身　'+s.p.bag.map((n,j)=>Town.goods[j]+n).join(' ')+'</small>':btn('cargoTown:'+i,available?'捎货　'+detail:open?'需'+detail:detail,'cargo',available))+
   (here?'<small>'+(s.partner!=null?'托运至'+ports[s.partner].name:Town.friends(s)?'可请好友托运':'结交好友解锁托运')+'</small>':Town.friends(s)?btn('linkTown:'+i,s.partner===i?'停运互助船':'托运到这里','ally'):'')+
   '</div></div>'
 }).join('')
 const home=city(s,0)
 return '<div class="chartIntro">'+Sea.goal(s)+'　·　'+(home.saved?'阿汐已归':'雾渡度潮 '+Math.min(home.protected,2)+'/2　好友 '+Math.min(Town.friends(home),3)+'/3')+'</div><div class="portGrid">'+map+
 '</div><p class="freightNote">各港免费通航。标价是当地买价，卖价低 1 银。捎货会带走随身的两份物资，靠岸后自动交给义仓领酬。每港每潮收一单。'+(Town.friends(s)?'好友托运每 27 秒从本港市集补一份缺货到指定港口的义仓，需有余货且对方有银。新航线会替换旧航线。':'')+'</p>'+
 '<small>完成四地技艺，集齐印记，航程减半。　已航行 '+s.sea.trips+' 次 · 捎货 '+s.sea.freight+' 次</small>'+
 (s.sea.news.length?'<h3>航运近报</h3>'+s.sea.news.slice(0,4).map(m=>'<small>'+m+'</small>').join(''):'')
}
function crossingView(s){
 const a=s.sea.trip,from=Sea.ports[a.from],to=Sea.ports[a.to]
 return '<div class="passage"><div class="passHeading"><small>水 路　／　'+from.name+' → '+to.name+'</small><h2>驶往'+to.name+'</h2></div>'+
 '<div class="littleBoat"><svg viewBox="0 0 190 110"><path fill="#221d1b" d="M3 83Q90 103 188 76L163 102H36ZM91 91V3h4v88Z"/><path fill="#aa341f" d="M86 8Q71 52 27 72L86 83ZM99 19Q133 43 146 65L99 78Z"/><path stroke="#eed49c" fill="none" stroke-width="2" d="M48 60L85 67M65 40L86 47M99 41l26-4M99 63l38-8"/></svg></div>'+
 '<div class="wake"></div><div class="passCaption">'+(a.cargo?'随船　'+Town.goods[a.cargo.k]+' ×2　·　靠岸得 '+a.cargo.pay+' 银':to.about)+'</div></div>'
}
function localPlay(s,root,persist){
 let held=false,last=-1,step='',round=-1
 function clear(){held=false}
 function strike(j){
  const a=s.activity
  if(!a||a.result||modal)return
  Sea.play(s,j)
  if(a.kind===2||a.kind===3)tone(a.kind===2?290:660,.23,.085)
  persist()
 }
 function display(){
  const a=s.activity
  if(!a)return
  if(round!==a.round){
   last=-1;step='';round=a.round
   const port=Sea.ports[s.city]
   let board=''
   if(a.kind===0)board='<div class="pond"><div class="fish" id="floatFish"><svg viewBox="0 0 110 60" width="78" fill="currentColor"><path d="M5 30Q33 2 71 20L102 5L96 30L102 55L71 38Q35 59 5 30Z"/><path d="M31 17Q46 2 59 6L73 22M42 38Q61 46 56 55L28 40"/><circle cx="19" cy="28" r="3" fill="#243937"/><path d="M29 18Q40 28 29 42" fill="none" stroke="#9f5627" stroke-width="2"/></svg></div><div class="fishingLine"><i id="fishZone"></i><em id="tackle"></em></div></div><div class="fishProgress"><i id="catchBar"></i></div><button type="button" id="pullLine" class="primary">按住收线　·　松开放线</button>'
   if(a.kind===1)board='<div class="chimes">'+['宫','商','角','徵'].map((n,i)=>btn('strikeTown:'+i,'<svg width="56" height="62" viewBox="0 0 64 66"><path d="M26 11 C22 -1 42 -1 38 11 Q50 12 51 22 L54 45 60 52 60 56H4V52L10 45 13 22Q14 12 26 11Z M13 26H51 M11 42H53 M27 58Q32 67 37 58" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>'+n+'</b><small>'+(i+1)+'</small>')).join('')+'</div>'
   if(a.kind===2)board='<div class="saltBoard"><b>泉 →</b><b>→ 池</b>'+a.tiles.map((_,i)=>btn('strikeTown:'+i,'','pipe',true,'转动第'+(i+1)+'格')).join('')+'</div>'
   if(a.kind===3)board='<div class="hammer"><b>第 '+(a.round+1)+' 拍</b><h2>'+['精米','松木','药草'][a.k]+' ×3</h2><div id="leader"></div></div><div class="fishProgress"><i id="bidBar"></i></div>'+btn('strikeTown:0','加价 1 银','primary')
   root.innerHTML='<div class="localBoard board'+a.kind+'"><header><div><small>'+port.name+'　/　'+port.mark+'</small><h2>'+port.game+'</h2></div>'+circle('stopTown','close','离开')+'</header><div id="gameMsg"></div><div id="mechanic">'+board+'</div><div id="outcome"></div></div>'
   if(a.kind===3)root.querySelector('.hammer').style.setProperty('--scene','url('+shoreImages[3]+')')
   if(a.kind===0){
    const line=$('pullLine')
    line.onpointerdown=e=>{e.preventDefault();line.setPointerCapture(e.pointerId);held=true}
    line.onlostpointercapture=line.onpointercancel=line.onpointerup=clear
    line.oncontextmenu=e=>e.preventDefault()
   }
  }
  if(a.result){
   if(step!=='done'){
    step='done';clear();tone(a.win?880:196,.65,.14)
    $('gameMsg').textContent=a.result
    $('mechanic').hidden=true
    $('outcome').innerHTML=btn('againTown','再来一局','primary')+btn('stopTown','回到镇上','primary')
    persist()
   }
   return
  }
  if(a.kind===0){
   $('fishZone').style.left=(29.5+17*Math.sin(a.time*1.74))+'%'
   $('tackle').style.left=(100*a.tension)+'%'
   $('catchBar').style.width=(a.progress*100)+'%'
   $('floatFish').style.left=(50+29*Math.sin(a.time*1.15))+'%'
   $('gameMsg').textContent='按住空格或下方按钮，让红标留在青色区内。剩 '+Math.ceil(18-a.time)+' 秒'
  }
  if(a.kind===1){
   const listening=a.time<a.notes.length*.8
   $('gameMsg').textContent=listening?(a.again?'再听一次':'听钟，记住亮起的顺序')+'　'+(1+Math.floor(a.time/.8))+' / '+a.notes.length:'轮到你了，点铜钟或按 1–4　'+a.cursor+' / '+a.notes.length
   const bells=root.querySelectorAll('.chimes button')
   bells.forEach((b,i)=>{b.disabled=listening;b.classList.toggle('ringing',i===a.lit)})
   if(a.lit!==last&&a.lit>=0){tone([392,440,494,587][a.lit],.66,.2);tone([784,880,988,1174][a.lit],.42,.05)}
   last=a.lit
  }
  if(a.kind===2&&step!==a.tiles.join(',')){
   step=a.tiles.join(',')
   const {wet}=Sea.water(a)
   $('gameMsg').textContent='点格子旋转水渠，把左上泉水引至右下晒池。'
   root.querySelectorAll('.pipe').forEach((el,i)=>{
    const arms=['M30 30V0','M30 30H60','M30 30V60','M30 30H0'].filter((_,j)=>a.tiles[i]&(1<<j)).join(' ')
    el.classList.toggle('flowing',wet.has(i))
    el.innerHTML='<svg viewBox="0 0 60 60"><path d="'+arms+'" stroke="#62472c" stroke-width="20"/><path d="'+arms+'" stroke="currentColor" stroke-width="14"/><circle cx="30" cy="30" r="9" fill="currentColor"/></svg>'
   })
  }
  if(a.kind===3){
   $('gameMsg').textContent='余银 '+s.p.cash+'　·　空格或点按加价　·　'+Math.ceil(a.left)+' 秒落槌（末段加价延至 2 秒）'
   $('leader').textContent=a.leader===-1?'等待出价':(a.leader===5?'你':s.people[a.leader].name)+' 出价 '+a.bid+' 银'
   $('bidBar').style.width=a.left/9*100+'%'
   root.querySelector('.hammer~button').disabled=a.leader===5||s.p.cash<=a.bid
  }
 }
 return {clear,strike,display,tick(dt){Sea.advanceActivity(s,dt,held);display()},down(e){
  if(e.code==='Space'){e.preventDefault();if(!e.repeat){if(s.city===0)held=true;if(s.city===3)strike(0)}}
  const k=Number(e.key)-1
  if(!e.repeat&&Number.isInteger(k)&&k>=0&&((s.city===1&&k<4)||(s.city===2&&k<9)))strike(k)
 }}
}
