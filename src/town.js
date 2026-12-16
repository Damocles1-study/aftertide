// All quantities, pending deliveries and personal schedules live in the save.
// The six destinations border a convex walkable plaza on the town painting.
const Town=(()=>{
 const slot='aftertide.harbour.1',goods=['米','木','药'],base=[4,5,7],period=120
 const places=[['粮庄',406,530],['木坊',453,337],['药庐',1148,337],['灯市',1197,530],['义仓',800,313],['渡口',813,653]].map(([name,x,y],id)=>({name,x,y,id}))
 const locals=[
  ['守钟僧','施粥',2,'阿汐每晚都会来添一碗米。'],
  ['盐枭','运木',0,'她借走一把刨子，说要修旧船。'],
  ['镜娘','采药',1,'我给了她两包药，一包是给小满的。'],
  ['镜商','行商',2,'她把回程的票，换成了三袋粮。'],
  ['芦舟','摆渡',0,'风小些时，我就驾船去接他们。']
 ]
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function bound(x,y){return {x:clamp(x,395,1210),y:clamp(y,310,663)}}
 const get=(s,id)=>id<6?places[id]:s.people[id-6]
 const name=id=>id<6?places[id].name:locals[id-6][0]
 const friends=s=>s.people.filter(n=>n.bond>=3).length
 const shortage=(s,k)=>Math.max(0,s.need[k]-s.store[k])
 function report(s,msg,important=false){
  s.log.unshift({day:s.day,at:Math.floor(s.time),msg})
  if(s.log.length>60)s.log.pop()
  if(important){s.message=msg;s.until=s.total+4}
 }
 function create(){
  const people=locals.map(([name,role,fav],i)=>({
   id:i+6,name,role,fav,x:[538,650,1060,1080,660][i],y:[481,350,394,570,604][i],
   dest:[0,1,2,3,3][i],wait:0,dir:1,stride:0,moving:false,
   bond:0,dayTalk:0,given:0,bag:[0,0,0],cash:18,visits:0,task:'出工'
  }))
  return {version:1,day:1,time:0,total:0,speed:1,people,
   p:{x:804,y:494,dir:1,stride:0,moving:false,bag:[2,1,1],cash:32},
   bins:[2,2,2],stock:[5,4,3],store:[1,0,0],need:[7,6,5],money:180,port:360,
   mood:64,protected:0,saved:false,delivered:0,job:null,selected:0,
   log:[],message:'芦舟捎来消息，阿汐还在对岸。先帮镇里备好度潮的物资。',until:7}
 }
 function price(s,k){
  const q=base[k]+Math.ceil((4-s.stock[k])*.65)+(shortage(s,k)>2?1:0)+(s.mood<40?2:0)
  return clamp(q+(s.bias?.[k]||0),2,base[k]+10)
 }
 function walk(a,x,y,speed,dt){
  const d=Math.hypot(x-a.x,y-a.y),step=Math.min(d,speed*dt)
  if(Math.abs(x-a.x)>1)a.dir=Math.sign(x-a.x)
  if(d>.001){a.x+=(x-a.x)*step/d;a.y+=(y-a.y)*step/d;a.stride+=step}
  a.moving=step>.001
  return d<=step+.01
 }
 function ship(s,k,n,actor){
  s.store[k]+=n
  report(s,actor+'送交义仓 '+goods[k]+' ×'+n)
 }
 const lowest=(s,choices,score)=>choices.reduce((a,b)=>a==null||score(b)<score(a)?b:a,null)
 function visit(s,n){
  const i=n.id-6,at=n.dest,friend=n.bond>=3
  n.visits++;n.wait=2.6+i*.23
  const go=(to,action)=>{n.dest=to;n.task=action}
  const cargo=n.bag.findIndex(v=>v>0)
  if(at<3){
   // Each craftsperson supplies their own workshop. A trader buys only existing stock.
   s.bins[at]=Math.min(3,s.bins[at]+1)
   n.bag[at]+=(s.mood<40?1:2)+Number(s.special===at)
   if(shortage(s,at)&&(friend&&!n.trade||s.mood<40||!friend&&n.visits%6===5))go(4,'送仓')
   else go(3,'售'+goods[at])
  }else if(at===4){
   if(cargo>=0){
    const qty=n.bag[cargo];ship(s,cargo,qty,n.name);n.bag[cargo]=0
   }
   go(i<3?i:3,i<3?n.role:'筹粮')
  }else if(at===5){
   if(cargo>=0){
    const qty=Math.min(n.bag[cargo],Math.floor(s.port/(base[cargo]+3))),pay=qty*(base[cargo]+3)
    s.port-=pay;s.money+=pay;s.stock[cargo]+=n.bag[cargo]-qty;n.bag[cargo]=0
    if(qty)report(s,n.name+'向外埠卖出'+goods[cargo]+' ×'+qty+'，镇库入账 '+pay+' 银')
   }
   go(3,'看市')
  }else if(i<3){
   if(cargo>=0){
    const cost=price(s,cargo)-1,qty=Math.min(n.bag[cargo],Math.floor(s.money/cost)),pay=qty*cost
    if(qty<n.bag[cargo])ship(s,cargo,n.bag[cargo]-qty,n.name)
    s.stock[cargo]+=qty;s.money-=pay;n.cash+=pay;n.bag[cargo]=0
    if(qty)report(s,n.name+'在'+(s.market||'灯市')+'卖出'+goods[cargo]+' ×'+qty+'，得 '+pay+' 银')
   }
   // Households consume a preferred good if it is available.
   const k=n.fav,cost=price(s,k)
   if(n.cash>=cost&&s.stock[k]>1){n.cash-=cost;s.money+=cost;s.stock[k]--}
   go(i,n.role)
  }else{
   const kinds=[0,1,2].filter(k=>s.stock[k]>0)
   const help=(i===4||friend)&&!n.trade||s.mood<40
   const missing=kinds.filter(k=>shortage(s,k)>0)
   const deliver=help&&missing.length>0
   const k=deliver?lowest(s,missing,j=>-shortage(s,j)/s.need[j]):lowest(s,kinds,j=>-s.stock[j])
   if(k==null||(!deliver&&(s.stock[k]<3||s.port<base[k]+3))){n.wait=4;go(3,'候货');return}
   const qty=Math.min(s.stock[k],deliver?shortage(s,k):2,friend?2:1)
   s.stock[k]-=qty;n.bag[k]=qty
   go(deliver?4:5,deliver?'运'+goods[k]:'外销')
  }
 }
 function tide(s){
  const loss=s.need.reduce((sum,_,k)=>sum+shortage(s,k),0)
  s.store=s.store.map((n,k)=>Math.max(0,n-s.need[k]))
  s.mood=clamp(s.mood+(loss?-Math.min(22,loss*4):12),10,100)
  if(!loss)s.protected++
  const msg=loss?'缺 '+loss+' 份物资，民心降至 '+s.mood:'满仓度潮，民心升至 '+s.mood
  report(s,'第 '+s.day+' 潮 · '+msg,true)
  s.day++;s.time-=period;s.need=[7,6,5];s.need[(s.day+1)%3]+=2
  const crisis=['渔船晚归，多备两份米。','堤岸开裂，多备两份木。','阴雨湿寒，多备两份药。'][(s.day+1)%3]
  report(s,crisis);s.message+='。'+crisis;s.until+=4
  // Profits are spent locally on rent and mainland tools, circulating the same silver.
  for(const n of s.people){
   const fees=Math.max(0,n.cash-15)
   const tools=Math.floor(fees*.35)
   n.cash-=fees;s.port+=tools;s.money+=fees-tools
  }
  // Replace depleted stock from the mainland before opening the next market.
  for(const k of [0,1,2]){
   const cost=base[k]+3,qty=Math.min(Math.max(0,4-s.stock[k]),Math.floor(s.money/cost))
   s.money-=qty*cost;s.port+=qty*cost;s.stock[k]+=qty
  }
  // The mainland spends its own silver on provisions each tide.
  for(const k of [0,1,2]){
   const qty=Math.min(2,Math.max(0,s.stock[k]-4),Math.floor(s.port/base[k]))
   s.stock[k]-=qty;s.port-=qty*base[k];s.money+=qty*base[k]
   s.stock[k]=Math.min(14,s.stock[k]) // perishable surplus
  }
  if(!s.city&&!s.saved&&s.protected>=2&&friends(s)>=3){
   s.saved=true;report(s,'芦舟接回了阿汐和小满。镇上的日子还在继续。',true);s.until+=6
  }
 }
 function tick(s,input,dt){
  const p=s.p
  const dx=+!!input.right-!!input.left,dy=+!!input.down-!!input.up
  if(dx||dy){
   delete s.to
   const dest=bound(p.x+dx*50,p.y+dy*50)
   walk(p,dest.x,dest.y,305,dt)
  }else if(s.to){
   const goal=s.to.id==null?s.to:get(s,s.to.id)
   if(dist(p,goal)<(s.to.id==null?3:s.to.id>=6?81:54)||walk(p,goal.x,goal.y,Math.max(320,s.speed*101),dt)){delete s.to;p.moving=false}
  }else p.moving=false
  if(p.moving&&s.job){s.job=null;report(s,'已停工，未消耗物资。',true)}
  if(s.job){
   const k=s.job.k
   s.job.left-=dt
   if(s.job.left<=0){s.job=null;p.bag[k]++;report(s,'在'+name(k)+'做工，获得 1 份'+goods[k],true)}
  }
  advance(s,dt*s.speed)
 }
 function advance(s,elapsed){
  s.time+=elapsed;s.total+=elapsed
  for(const n of s.people){
   const dest=places[n.dest],i=n.id-6
   n.moving=false
   if(n.wait>0){n.wait-=elapsed;continue}
   const x=dest.x+(n.dest===3?-18*(i%3):n.dest===4?(i-2)*37:0)
   const y=dest.y+(n.dest===3?(i-2)*36:n.dest===4?34:0)
   if(walk(n,x,y,(n.bond>=3?72:56)+i*2,elapsed))visit(s,n)
  }
  if(s.time>=period-1e-8){tide(s);s.time=Math.max(0,s.time)}
 }
 function localPrice(s,id){return Math.max(1,base[id]-1-Number(s.people[id].bond>=3)-Number(s.special===id))}
 function offer(s,id,k=s.selected){
  const p=s.p,g=goods[k],q=price(s,k),list=[]
  const add=(key,label,ok=true)=>list.push({key,label,ok})
  if(id<3){
   const price=localPrice(s,id)
   add('work','做工取'+goods[id],!s.job)
   add('buyLocal','购'+goods[id]+' −'+price+'银',p.cash>=price&&s.bins[id]>0)
  }else if(id===3){
   add('buy','买'+g+' −'+q+'银',s.stock[k]>0&&p.cash>=q)
   add('sell','卖'+g+' +'+(q-1)+'银',p.bag[k]>0&&s.money>=q-1)
  }else if(id===4){
   add('donate','交'+g+' ×1',p.bag[k]>0)
   add('supply','补齐所缺',p.bag.some((n,j)=>n&&shortage(s,j)))
  }else if(id===5){
   const price=base[k]+3
   add('import','进'+g+' −'+price+'银',p.cash>=price)
   add('export','运'+g+' +'+base[k]+'银',p.bag[k]>0&&s.port>=base[k])
  }else{
   const n=get(s,id)
   add('talk',n.dayTalk===s.day||n.bond>=5?'问近况':'攀谈 +1')
   if(n.bond>=3)add('plan',n.trade?'托付送仓':'托付经商',s.mood>=40)
   else add('gift','送'+g+' +'+Math.min(5-n.bond,k===n.fav?2:1),p.bag[k]>0&&n.given!==s.day&&n.bond<5)
  }
  return list
 }
 function act(s,id,key){
  const p=s.p,k=s.selected,n=get(s,id)
  if(s.job||!n||dist(p,n)>116||!offer(s,id).some(a=>a.key===key&&a.ok))return false
  delete s.to
  let msg=''
  if(key==='work'){s.job={k:id,left:2.4};msg='正在'+name(id)+'帮工，移动可停工。'}
  if(key==='buyLocal'){
   const cost=localPrice(s,id)
   p.cash-=cost;s.people[id].cash+=cost;s.bins[id]--;p.bag[id]++
   msg='从'+name(id)+'购得'+goods[id]+'，花费 '+cost+' 银'
  }
  if(['buy','sell','import','export'].includes(key)){
   const buy=key==='buy'||key==='import',sign=buy?1:-1,market=id===3
   const cost=market?price(s,k)-(buy?0:1):base[k]+(buy?3:0)
   p.cash-=sign*cost;p.bag[k]+=sign
   if(market){s.money+=sign*cost;s.stock[k]-=sign}else s.port+=sign*cost
   msg=name(id)+(buy?'买入':'售出')+goods[k]+'，'+(buy?'−':'+')+cost+' 银'
  }
  if(key==='donate'||key==='supply'){
   let qty=0
   p.bag.forEach((count,j)=>{
    const v=key==='donate'?Number(j===k):Math.min(count,shortage(s,j))
    p.bag[j]-=v;qty+=v;s.store[j]+=v
   })
   s.delivered+=qty;msg='你为义仓添了 '+qty+' 份物资。'
  }
  if(key==='plan'){
   n.trade=!n.trade
   const cargo=n.bag.findIndex(v=>v>0)
   if(cargo>=0){
    if(n.trade&&n.dest===4){n.dest=id<9?3:5;n.task=id<9?'售'+goods[cargo]:'外销'}
    else if(!n.trade&&shortage(s,cargo)>0){n.dest=4;n.task='援仓'}
   }
   msg=n.name+(n.trade?'会优先把货卖出去。':'会优先给义仓补货。')
  }
  if(key==='talk'||key==='gift'){
   const was=n.bond
   if(key==='talk'){
    if(n.dayTalk!==s.day){n.dayTalk=s.day;n.bond++}
    msg=n.name+'说，'+(n.bond>=3?(n.story||locals[id-6][3]):'我眼下最缺'+goods[n.fav]+'，待会要去'+(n.dest===3&&s.market||name(n.dest))+'。')
   }else{
    p.bag[k]--;n.bond=Math.min(5,n.bond+(k===n.fav?2:1));n.given=s.day
    msg=n.name+'收下了'+goods[k]+'，情谊 +'+(n.bond-was)
   }
   if(n.bond>=3&&was<3){
    msg=n.name+'与你结为好友。'+(id===10?'今后每趟能多运一份。':'义仓缺货时会优先供给。')
    if([3,5].includes(n.dest)&&n.bag.some((v,j)=>v&&shortage(s,j))){n.dest=4;n.task='援仓'}
   }
   n.bond=Math.min(5,n.bond)
  }
  report(s,msg,true);return true
 }
 return {slot,period,goods,places,locals,create,tick,advance,report,price,offer,act,dist,get,name,bound,shortage,friends}
})()
