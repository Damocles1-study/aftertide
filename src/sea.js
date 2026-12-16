// The active town remains the save root for 3.0 compatibility. Remote towns have
// no avatar or UI state, and all four economies run on one clock.
const Sea=(()=>{
 const ports=[
  {name:'雾渡',market:'灯市',game:'湖心垂钓',short:'垂钓',site:'渡口',at:5,mark:'鱼纹',about:'控制线的松紧，钓起藏在潮水里的信物。',bonus:'渔获换米，带走 3 份',color:'#276559',special:0,bias:[-2,0,2]},
  {name:'沉钟寺',market:'香市',game:'山寺听钟',short:'听钟',site:'钟楼',at:3,mark:'钟纹',about:'听辨钟声，按顺序敲响四口铜钟。',bonus:'寺里赠药 3 份',color:'#385974',special:2,bias:[2,1,-3]},
  {name:'白盐港',market:'盐行',game:'引水晒盐',short:'晒盐',site:'盐田',at:3,mark:'盐纹',about:'旋转盐渠，让海水从泉眼流进晒池。',bonus:'以盐换木，带走 4 份',color:'#9c5220',special:1,bias:[2,-2,1]},
  {name:'无面市',market:'夜市',game:'灯下竞拍',short:'竞拍',site:'拍卖行',at:3,mark:'镜纹',about:'同当地人竞价。落槌时最高出价者获得整批货。',bonus:'拍得货品按落槌价结算',color:'#832f34',special:-1,bias:[1,3,2]}
 ]
 const residents=[
  [],
  ['净尘','松伯','青蕴','拾墨','行远'],
  ['麦七','石匠','白芷','盐婆','海生'],
  ['苏嫂','灯九','绛衣','千金客','夜航']
 ]
 const recollections=[[],
  ['寺里为海上失踪的人留饭。','山下的渡船，龙骨都出自这里。','雪化之后，山药最难保存。','早市最后一炷香，留给远客。','钟声传到江面，我就该收船了。'],
  ['在这里，一袋米比一袋盐贵。','港口修船，最缺好木头。','盐滩伤脚，船工常来换药。','正午开闸，盐池就满了。','我见过一艘刻着四道纹的船。'],
  ['夜市散场，还有一锅热粥。','灯的骨架得用白盐港的木头。','灯火再亮，也得当心走夜路。','想抬价的人，总是先看旁人的手。','天一亮，整条街就消失在雾里。']]
 function init(s){
  if(s.sea)return s
  s.version=2;s.city=0
  const towns=[null]
  for(let i=0;i<4;i++){
   const q=i?Town.create():s,port=ports[i]
   Object.assign(q,{city:i,market:port.market,special:port.special,bias:port.bias.slice()})
   if(!i)continue
   for(const k of ['p','speed','selected','job'])delete q[k]
   Object.assign(q,{day:s.day,time:s.time,total:s.total,message:'',until:0,stock:[[0],[2,4,10],[3,10,3],[4,3,3]][i]})
   q.people.forEach((n,j)=>{
    n.name=residents[i][j];n.story=recollections[i][j]
    n.fav=(n.fav+i)%3;n.x+=(i-2)*31
   })
   towns.push(q)
  }
  s.sea={towns,marks:[false,false,false,false],visited:[true,false,false,false],next:s.total+27,trips:0,freight:0,news:[],runs:0}
  return s
 }
 const city=(s,i)=>s.city===i?s:s.sea.towns[i]
 const count=s=>s.sea.marks.filter(Boolean).length
 const goal=s=>count(s)===4?'四纹齐聚 · 顺风船已开通':'四方印记 '+count(s)+'/4'
 function news(s,msg){
  s.sea.news.unshift(msg);s.sea.news.length=Math.min(10,s.sea.news.length)
 }
 function link(s,destination){
  if(!Town.friends(s)||s.city===destination||!ports[destination])return false
  if(s.partner===destination)delete s.partner
  else s.partner=destination
  news(s,ports[s.city].name+(s.partner==null?'已停运互助船':'已托运至'+ports[s.partner].name))
  return true
 }
 function supply(s,from){
  if(from.partner==null)return
  const to=city(s,from.partner)
  const options=[0,1,2].filter(k=>from.stock[k]>=3&&Town.shortage(to,k)>0&&to.money>=Town.price(from,k))
  const k=options.sort((a,b)=>Town.shortage(to,b)-Town.shortage(to,a))[0]
  if(k==null)return
  const cost=Town.price(from,k)
  from.stock[k]--;to.store[k]++;from.money+=cost;to.money-=cost
  const msg=ports[from.city].name+' → '+ports[to.city].name+'　好友送'+Town.goods[k]+'入仓 · '+cost+' 银'
  news(s,msg);Town.report(from,msg);Town.report(to,msg)
 }
 function transport(s){
  for(let i=0;i<4;i++)supply(s,city(s,i))
  // Merchant chooses the largest price spread from real surplus. Pay at source.
  let best=null
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b){
   const from=city(s,a),to=city(s,b)
   for(let k=0;k<3;k++){
    const cost=Town.price(from,k)+1,diff=Town.price(to,k)-cost
    if(from.stock[k]>=4&&to.stock[k]<6&&to.money>=cost&&diff>0&&(!best||best.diff<diff))
     best={a,b,k,cost,diff,from,to}
   }
  }
  if(!best)return
  const {from,to,a,b,k,cost}=best
  from.stock[k]--;to.stock[k]++;from.money+=cost;to.money-=cost
  const msg=ports[a].name+' → '+ports[b].name+'　商船运'+Town.goods[k]+' 1 份 · '+cost+' 银'
  news(s,msg);Town.report(from,msg);Town.report(to,msg)
 }
 function order(s,i){
  const q=city(s,i),k=(i+q.day)%3,qty=2,pay=(Town.price(q,k)+4)*qty
  return {k,qty,pay,open:q.orderDay!==q.day&&q.money>=pay}
 }
 function depart(s,i,withCargo=false){
  if(!ports[i]||s.city===i||s.sea.trip||s.job||s.activity)return false
  const q=city(s,i),{open,k,qty,pay}=order(s,i)
  const trip={from:s.city,to:i,t:0,duration:count(s)===4?2.5:5}
  if(withCargo){
   if(!open||s.p.bag[k]<qty)return false
   q.orderDay=q.day;q.money-=pay;s.p.bag[k]-=qty
   trip.cargo={k,qty,pay}
  }
  s.sea.trip=trip;s.p.moving=false;delete s.to
  return true
 }
 function arrive(s){
  const w=s.sea,{to,from,cargo}=w.trip
  const {p,speed,selected,sea,...local}=s
  w.towns[from]=local
  for(const key of Object.keys(local))delete s[key]
  Object.assign(s,w.towns[to]);w.towns[to]=null
  Object.assign(p,{x:813,y:635,dir:1,moving:false})
  w.visited[to]=true;w.trips++;delete w.trip
  let msg='抵达'+ports[to].name+'。'+ports[to].site+'可体验「'+ports[to].short+'」。'
  if(cargo){
   const {k,qty,pay}=cargo
   s.store[k]+=qty;p.cash+=pay;w.freight++
   msg='交付'+Town.goods[k]+' ×'+qty+'，获得 '+pay+' 银。'
   news(s,ports[from].name+' → '+ports[to].name+'　'+msg)
  }
  Town.report(s,msg,true)
 }
 function tick(s,input,dt){
  const w=s.sea
  if(w.trip)Town.advance(s,dt*s.speed)
  else Town.tick(s,input,dt)
  for(const q of w.towns)if(q)Town.advance(q,dt*s.speed)
  if(s.total>=w.next){transport(s);w.next=s.total+27}
  if(w.trip){
   w.trip.t+=dt
   if(w.trip.t>=w.trip.duration){arrive(s);return true}
  }
  return false
 }
 // Activities advance in real time independently of the adjustable economy speed.
 function begin(s){
  if(s.sea.trip||s.job||s.activity)return false
  const i=s.city,round=s.sea.runs++
  const a={kind:i,time:0,round}
  if(i===0)Object.assign(a,{tension:.48,progress:0})
  if(i===1)Object.assign(a,{notes:Array.from({length:4+round%2},(_,j)=>(round*7+[0,2,1,3,2][j]+s.day)%4),cursor:0,lit:-1})
  if(i===2){
   // Bitmask NESW. Every board is a rotation of a known connected board.
   const solved=round%2?[12,6,12,5,5,5,3,9,3]:[10,12,6,6,9,5,3,10,10]
   // West inlet at 0, east outlet at 8.
   a.tiles=solved.map((v,j)=>rotate(v,(j*7+round+1)%4))
   if(water(a).win)a.tiles[0]=rotate(a.tiles[0])
  }
  if(i===3){
   const k=round%3
   const value=Town.price(s,k)*3
   Object.assign(a,{k,lot:3,bid:0,leader:-1,left:9,wait:1.9,limits:s.people.map((n,j)=>Math.min(n.cash,Math.max(2,Math.round(value*(.36+.06*((round+j*3)%6))))))})
  }
  s.activity=a;delete s.to;s.p.moving=false
  return true
 }
 function rotate(v,n=1){return ((v<<n)|(v>>(4-n)))&15}
 function water(a){
  const wet=new Set(),q=[]
  if(a.tiles[0]&8){wet.add(0);q.push(0)}
  for(const j of q){
   for(const [d,bit,back] of [[-3,1,4],[1,2,8],[3,4,1],[-1,8,2]]){
    if((d===1&&j%3===2)||(d===-1&&j%3===0))continue
    if((a.tiles[j]&bit)&&(a.tiles[j+d]&back)&&!wet.has(j+d)){wet.add(j+d);q.push(j+d)}
   }
  }
  return {wet,win:wet.has(8)&&!!(a.tiles[8]&2)}
 }
 function settle(s,win,msg){
  const a=s.activity
  if(a.result)return
  if(win){
   if(s.city!==3)s.p.bag[[0,2,1][s.city]]+=s.city===2?4:3
   if(!s.sea.marks[s.city]){
    s.sea.marks[s.city]=true
    msg+=' · 获得'+ports[s.city].mark
    if(count(s)===4)msg+='，顺风船已开通！'
   }
  }
  a.result=msg;a.win=win
  Town.report(s,msg,true)
 }
 function play(s,j){
  const a=s.activity
  if(!a||a.result)return
  if(a.kind===1&&a.time>=a.notes.length*.8){
   if(j!==a.notes[a.cursor]){a.time=0;a.cursor=0;a.lit=-1;a.again=true;return}
   a.cursor++;a.lit=j;a.flash=a.time+.25
   if(a.cursor===a.notes.length)settle(s,true,'山门回响 · 药 +3')
  }else if(a.kind===2&&j>=0&&j<9){
   a.tiles[j]=rotate(a.tiles[j])
   if(water(a).win)settle(s,true,'水满盐池 · 木 +4')
  }else if(a.kind===3&&a.leader!==5&&s.p.cash>=a.bid+1){
   a.bid++;a.leader=5;a.wait=1.1;a.left=Math.max(a.left,2)
  }
 }
 function advanceActivity(s,dt,held=false){
  const a=s.activity
  if(!a||a.result)return
  a.time+=dt
  if(a.kind===0){
   a.tension=Math.max(0,Math.min(1,a.tension+dt*((held?.69:-.43)+.14*Math.sin(a.time*4))))
   const center=.5+.17*Math.sin(a.time*1.74)
   a.progress=Math.min(1,Math.max(0,a.progress+dt*(Math.abs(a.tension-center)<.205?.32:-.08)))
   if(a.progress>=1)settle(s,true,'银鲤入篓 · 米 +3')
   else if(a.time>=18)settle(s,false,'鱼脱钩了，再试一次吧。')
  }else if(a.kind===1){
   if(a.time<a.notes.length*.8)a.lit=a.time%.8<.55?a.notes[Math.floor(a.time/.8)]:-1
   else if(!a.flash||a.time>a.flash)a.lit=-1
  }else if(a.kind===3){
   a.left-=dt;a.wait-=dt
   if(a.wait<=0&&a.left>.65){
    const j=a.limits.findIndex((cap,j)=>j!==a.leader&&cap>a.bid&&s.people[j].cash>a.bid)
    if(j>=0){a.leader=j;a.bid++}
    a.wait=1.15
   }
   if(a.left<=0){
    const winner=a.leader===5?s.p:s.people[a.leader]
    if(!winner||winner.cash<a.bid)return settle(s,false,'无人应价，流拍。')
    winner.cash-=a.bid;s.port+=a.bid
    if(winner===s.p)s.p.bag[a.k]+=a.lot
    else s.stock[a.k]+=a.lot
    settle(s,winner===s.p,(winner===s.p?'你':winner.name)+'以 '+a.bid+' 银拍得'+Town.goods[a.k]+' ×3'+(winner===s.p?'':'，货物已上架夜市'))
   }
  }
 }
 return {ports,city,link,goal,init,tick,depart,order,count,arrive,begin,play,water,advanceActivity}
})()
