// All randomness affecting a world advances its saved seed. World changes are atomic per input.
const cards=[
 ['叠浪',1,'2 格内 · 5 伤','附着「潮」',2,5],
 ['鹤信',1,'全场 · 3 伤','附着「风」',6,3],
 ['不动山',1,'护盾 +7','附着「岩」'],
 ['惊雷',2,'全场 · 7 伤','接潮 额外 +8',6,7],
 ['花期',2,'回复 5 生命','每战限一次'],
 ['游鱼',0,'恢复 2 体力','附着「潮」'],
 ['归帆',1,'护盾 +4','回收 2 枚羽矢'],
 ['伏影',2,'1 格内 · 11 伤','接风 额外 +8',1,11],
 ['苍松',2,'护盾 +10','接岩 回复 6 生命'],
 ['夜渡',1,'全场 · 4 伤','夺回至多 3 银',6,4],
 ['食日',2,'全场 · 8 伤','清空敌方护盾后命中',6,8],
 ['潜龙',3,'全场 · 13 伤','接潮 额外 +10',6,13],
 ['引灯',1,'护盾 +5','附着「风」'],
 ['易衡',1,'全场 · 4 伤','有券时额外 +4',6,4],
 ['回钟',2,'全场 · 5 伤','接岩 盾转伤至多 12',6,5],
 ['乌羽',0,'回收 2 枚羽矢','附着「风」'],
 ['潮甲',1,'护盾 +5','附岩，体力 +1'],
 ['破相',2,'全场 · 7 伤','接风 +8 并破盾',6,7],
 ['踏雪',1,'回血 4，体力 +2','每战限一次'],
 ['落宿',2,'全场 · 9 伤','接潮 +6，盾 +5',6,9]
]
const items=[
 ['铜心镜','每回合开始时，获得 2 点护盾。',16],
 ['追风履','每回合体力上限 +1。',12],
 ['朱砂坠','每次打出伤害牌，伤害 +2。',22],
 ['折羽囊','每场多携 2 枚羽矢。羽矢伤害 +2。',10],
 ['赤绳','每次触发连携，回复 3 生命。',14]
]
const runes=[['潮生','每战首回合额外获得 2 能量。'],['砺石','每场战斗开始时回复 6 生命。'],['孤灯','生命不高于 16 时，所有攻击伤害 +4。']]
const stages=[
 ['雾渡','掌灯人',31,'退潮','风平浪静。走到金色格可拾取遗物。'],
 ['沉钟寺','守钟僧',49,'鸣钟','偶数回合钟响，中央格受到 5 点伤害。'],
 ['盐井','盐枭',65,'盐蚀','每回合有两格塌陷，造成 4 点伤害。'],
 ['无面市','镜商',79,'暗税','回合结束停在两端，失去至多 3 银。'],
 ['天衡门','司潮使',108,'倒灌','两岸轮流涨潮，淹没三格，造成 6 点伤害。']
]
const chapters='壹贰叁肆伍'
const acts=['落星','踏浪','断流','雁过','金身','索契','回响','缚足','照价','归零']
const key='aftertide.world.1', mindkey='aftertide.mind.1'
let volatile=false
function read(k,d){try{return JSON.parse(globalThis.tideSave?tideSave[k]??null:localStorage.getItem(k))??d}catch{volatile=true;return d}}
function save(k,v){try{
 const data=JSON.stringify(v)
 if(globalThis.tideSave){tideSave[k]=data;window.webkit.messageHandlers.persist.postMessage(tideSave)}
 else localStorage.setItem(k,data)
}catch{volatile=true}}
let brain=read(mindkey,{n:0,q:{},ends:[]}),g=read(key,null)
function chance(){g.seed=(Math.imul(1664525,g.seed)+1013904223)>>>0;return g.seed/4294967296}
function random(n){return Math.floor(chance()*n)}
function take(arr){return arr.splice(random(arr.length),1)[0]}
function fresh(seed){
 g={seed,id:seed.toString(36).toUpperCase(),stage:0,phase:'rune',hp:40,rune:-1,deck:[0,1,2,3,4,5,6,7],gear:[],shop:[0,1,2,3,4],cash:{you:18,bank:24,town:40,store:42,e0:15,e1:19,e2:22,e3:26,e4:34},paper:1,trust:0,proof:[],notes:[],won:0,turns:0,drain:0}
 migrate(g)
}
const money=()=>g.cash.you, foe=()=>'e'+g.stage, has=i=>g.gear.includes(i)
function transfer(a,b,x){let v=Math.min(g.cash[a],x);g.cash[a]-=v;g.cash[b]+=v;return v}
const heal=x=>g.hp=Math.min(40,g.hp+x)
function note(s){g.notes.unshift(s)}
function evidence(s){g.proof.push(s);note('证物 · '+s)}
function story(){
 const stories=[
 ['被海退回的人','三年前，你替潮行刻了第一版潮券。一券兑十二银，凭券登船。\n\n今天，海把妹妹阿汐的空船退到你脚边。舱内只有一张干燥的票，末尾是你的私印。岸上的掌灯人正把一个偷渡的孩子按进水里。','替孩子付船钱','6 银 · 阿汐的旧友会记住此事','搜查那艘空船','找到第一件证物 · 孩子被逐'],
 ['第七声钟','守钟僧每天敲七下钟，替七条船送行。渡口的缆桩却只有三根。\n\n摆渡人芦舟递来半截湿透的账页。“你妹妹替我赎过身。帮我把经堂里的人运走，我就告诉你，她失踪前最后去过哪里。”','送人出寺','好感 +1 · 耗 4 生命，最低保留 1','拓下缆桩上的刻痕','取得泊位拓片 · 芦舟好感 −1'],
 ['井底的算筹','阿汐的字在井壁上浮出。“钟响七次，缆桩三根。每船只许一券登船。哥，给每一条没有船的船系一枚结。”\n\n铜锁下垂着一段红绳。锁孔里有纸灰的气味。','系四枚结','以钟声与缆桩之差作答','系三枚结','以眼前真实的船数作答'],
 ['谁在接盘','镜商以十四银的高价收购潮券。他身后的镜子，将同一枚银锭照成了百枚。\n\n芦舟翻开你刻过的那块木版。木屑里嵌着阿汐的指甲。“每印一张，他们就许诺一个活人能离开。你还想再印一次吗？”','砸碎旧版','芦舟好感 +2 · 潮行从此停止售券','留下木版，收取封口费','商人付至多 12 银 · 好感 −2'],
 ['潮水以谁为准','天衡门从海底升起。门后坐着的司潮使摘下面具，露出与你相同的脸。\n\n“阿汐把自己的位置让给了一个孩子。我是你签下的每一份承诺。杀了我，也不会多出一条船。”\n\n最后一艘渡船已经靠岸。','把船留给岸上的人','好感 +1 · 获得 2 点首轮能量','独自登船，取回旧印','回复 14 生命 · 好感 −2']
 ]
 return stories[g.stage]
}
function choose(i){
 switch(g.stage){
 case 0: g.flags.child=!i;if(i)evidence('同号潮券 · 两张票共用「丁七」');else{transfer('you','town',6);g.trust++;note('孩子在你掌心写下一个芦字。')}break
 case 1:if(i){g.trust--;evidence('泊位拓片 · 三根缆桩，七个船名')}else{g.trust++;g.hp=Math.max(1,g.hp-4);note('芦舟说，阿汐去了盐井。')}break
 case 2:if(!i){evidence('井底密账 · 四份空契的受益人都是司潮使');g.trust++}else{transfer('you','town',6);note('铜锁咬住钱袋，井底的密账化为纸灰。最多损失 6 银。')}break
 case 3:if(!i){g.broken=true;g.trust+=2;note('木版断成两截，再没有新券。')}else{g.trust-=2;note('你收下了 '+transfer('store','you',12)+' 银封口费。')}break
 case 4:if(i){heal(14);g.trust-=2;note('旧印入手，船上的人纷纷跳水。')}else{g.trust++;g.gift=2;note('岸边的人点起百盏灯，为你照亮归路。')}
 }
 beginBattle()
}
const stamina=()=>3+Number(has(1)),limit=()=>3+2*has(3)+(g.flags.ferry?2:0)
function beginBattle(){
 let s=g.stage,hp=stages[s][2]+(s===4?3*g.paper:0)
 if(s===3&&g.flags.sold)hp-=10
 if(s===4&&g.flags.falseStar)hp-=12
 g.phase='fight'
 if(g.rune===1)heal(6)
 g.b={p:1,e:5,max:hp,hp,block:0,turn:1,arrows:limit(),bag:[],hand:[],chest:3,relic:s%2===0&&g.shop.length?g.shop[random(g.shop.length)]:null,log:[],stolen:[],loot:[],used:[],side:g.trust>=2?1:g.trust<0?-1:0}
 if(s===3&&g.flags.map)g.b.block=8
 if(s===2&&g.flags.knot)g.b.opening=7
 if(s===3&&g.trust<0){g.b.max=g.b.hp+=6;note('芦舟把你的行踪卖给镜商，增援敌方 6 生命。')}
 round()
}
const dist=()=>g.b.e-g.b.p
function log(t){g.b.log.unshift(t);g.b.log.length=Math.min(32,g.b.log.length)}
function round(){
 let b=g.b,s=g.stage,t=b.turn
 b.offense=0
 b.sp=stamina()+(s===2&&g.flags.shoes&&t===1?2:0);b.energy=3+(t===1?2*(g.rune===0)+(g.gift||0):0)
 b.guard=(t===1&&typeof completed==='function'?Math.min(5,completed()):0)+(has(0)?2:0)+(s===4&&t===1?g.flags.stars||0:0);b.mark='';b.moves=0;b.hand=[]
 // Draw without replacement within a hand. A stolen or exhausted card cannot return.
 b.bag=b.bag.filter(v=>g.deck.includes(v)&&!b.used.includes(v))
 if(t===1&&g.deck.includes(g.lead))b.hand.push(g.lead)
 while(b.hand.length<4){
   if(!b.bag.length)b.bag=g.deck.filter(v=>!b.hand.includes(v)&&!b.used.includes(v))
   if(!b.bag.length)break
   b.hand.push(take(b.bag))
 }
 b.danger=s===1&&t%2===0?[3]:s===2?[t%3,3+t%4]:s===3?[0,6]:s===4?(t%2?[4,5,6]:[0,1,2]):[]
 b.hazard=[0,5,g.flags.silent?2:4,0,6][s]
 if(s===4&&g.flags.calm&&t<=2)b.danger=[]
 // Contextual bandit: choose only from drawn intent cards, then learn from realized outcomes.
 let context=(dist()<3?'near':'far')+(b.last||'open')
 let q=brain.q[context]||[],personal=brain.q[s+'/'+context]||[]
 let deck=dist()<3?[0,2,2,3,4,5]:[0,1,1,3,5]
 if(s===0&&t===1)deck=[0]
 if(s===0||s===3&&g.flags.print&&t===1)deck=deck.filter(v=>v!==5)
 if(s>0)deck.push(s+5,s+5)
 if(b.prev===4)deck=deck.filter(v=>v!==4)
 let choices=deck.filter(v=>v!==b.prev||deck.length===1)
 if(!choices.length)choices=deck
 // Each opponent has a signature intent that is more likely to be drawn.
 let signature=[0,4,5,3,2][s]
 if(choices.includes(signature)&&(s||t!==1))choices.push(signature)
 let hand=Array.from({length:Math.min(3,choices.length)},()=>take(choices))
 let score=-Infinity,act=hand[0]
 for(let a of hand){let w=.4*(q[a]||0)+.6*(personal[a]||0)+chance()*2.4+(a===s+5&&s>0 ? .42:0);if(w>score){score=w;act=a}}
 let power=[9,6,10,4,8,6,11,9,3,10][act]+s*2+(b.awake?3:0)+Math.max(0,t-7)*2
 if(s===1&&t===1&&g.flags.beacon&&act!==4)power-=4
 if(act===8)power+=Math.min(9,3*g.paper)
 b.ai={context,act,hand,at:b.p,power}
 b.prev=act
}
function intent(){
 let {act:a,at,power:n}=g.b.ai
 return ['锁定第 '+(at+1)+' 格 · '+n+' 伤','靠近 2 格后，相邻 '+n+' 伤','2 格内 · '+n+' 伤','全场 · '+n+' 伤','获得 '+n+' 护盾并靠近 1 格','3 格内 · '+n+' 伤，破盾掠夺','伤害牌 ≥2 张 · '+n+' 伤','移动不足 2 步 · '+n+' 伤','全场含持券加成 · '+n+' 伤','体力与能量合计 <2 · '+n+' 伤'][a]
}
function combo(id){return ({3:'潮',7:'风',8:'岩',11:'潮',14:'岩',17:'风',19:'潮'})[id]===g.b.mark}
function bonus(){return (g.hp<=16&&g.rune===2?4:0)+(g.b.opening||0)}
function value(id){
 let base=cards[id][5]+bonus()+2*has(2)+(id===13&&g.paper?4:0)
 if(!combo(id))return base
 if(id===14)return base+Math.min(12,g.b.guard)
 return base+(id===11?10:id===19?6:8)
}
function allow(id){let c=cards[id];return c&&g.b.energy>=c[1]&&(!c[4]||dist()<=c[4])}
function hit(x,title){
 let b=g.b,d=Math.max(0,x-b.block);b.absorb=(b.absorb||0)+Math.min(x,b.block);b.block=Math.max(0,b.block-x);b.hp=Math.max(0,b.hp-d)
 b.opening=0
 log(title+' · 造成 '+d+' 伤害')
 if(!b.hp)win()
 else if(g.stage===4&&!b.awake&&b.hp<=b.max/2){
  b.awake=true;b.e=6;b.block+=8;log('天衡逆转 · 司潮使退至第 7 格，护盾 +8。此后每轮多 3 伤。')
 }
}
function play(pos){
 let b=g.b,id=b.hand[pos],c=cards[id]
 if(!allow(id))return false
 let linked=combo(id),power=value(id)
 b.energy-=c[1];b.hand.splice(pos,1)
 if(linked){b.mark='';if(has(4))heal(3)}
 if(id===0||id===5)b.mark='潮'
 if([1,12,15].includes(id))b.mark='风'
 if(id===2||id===16)b.mark='岩'
 if(id===2||id===6||id===8)b.guard+=id===2?7:id===6?4:10
 if(id===4){heal(5);b.used.push(4)}
 if(id===5)b.sp+=2
 if(id===6||id===15)b.arrows=Math.min(limit(),b.arrows+2)
 if(id===8&&linked)heal(6)
 if(id===9)transfer(foe(),'you',3)
 if(id===12||id===16||id===19&&linked)b.guard+=5
 if(id===16)b.sp++
 if(id===18){heal(4);b.sp+=2;b.used.push(18)}
 if(id===10||id===17&&linked)b.block=0
 if(c[5])b.offense=(b.offense||0)+1
 if(c[5])hit(power,(linked?'连携 · ':'')+c[0]);else log((linked?'连携 · ':'')+c[0]+' 生效')
 return true
}
function step(dir){
 let b=g.b,p=b.p+dir
 if(b.sp<1||p<0||p>=b.e)return false
 b.sp--;b.p=p;b.moves++
 if(b.chest===p){
  b.chest=-1
  let amount=transfer(foe(),'you',4),r=b.relic
  if(r!=null){g.gear.push(r);g.shop.splice(g.shop.indexOf(r),1)}
  log('拾获 '+amount+' 银'+(r!=null?' · '+items[r][0]:''))
 }
 return true
}
function basic(far){
 let b=g.b
 if(far?(!b.sp||!b.arrows):(b.sp<2||dist()>1))return false
 b.sp-=far?1:2;if(far)b.arrows--
 hit(bonus()+(far?3+2*has(3):6),far?'羽矢':'近击');return true
}
function harm(n,name){
 let b=g.b,d=Math.max(0,n-b.guard);b.guard=Math.max(0,b.guard-n)
 g.hp=Math.max(0,g.hp-d);log(name+(d?' · 损失 '+d+' 生命':' · 格挡'));return d
}
function steal(){
 let b=g.b,k=random(3)
 if(k===0&&g.gear.length){let i=take(g.gear);b.loot.push(i);log('被掠夺 · '+items[i][0])}
 else if(k!==2&&g.deck.length>5){let i=take(g.deck);if(g.lead===i)g.lead=null;b.stolen.push(i);log('失去卡牌 · '+cards[i][0])}
 else log('被夺走 '+transfer('you',foe(),5)+' 银')
}
function learn(context,a,reward){
 for(let key of [context,g.stage+'/'+context]){
  let q=brain.q[key]??=[]
  while(q.length<acts.length)q.push(0)
  q[a]+=.2*(reward-q[a])
 }
}
function resolve(){
 let b=g.b,{act:a,context,power:n,at}=b.ai
 b.block=0
 if(a===1||a===4)b.e=Math.max(b.p+1,b.e-(a===1?2:1))
 let connects=[b.p===at,dist()===1,dist()<=2,true,false,dist()<=3,b.offense>=2,b.moves<2,true,b.energy+b.sp<2][a]
 let damage=0
 if(a===4){b.block=n;log('金身 · 对方获得 '+n+' 护盾')}
 else if(connects){damage=harm(n,acts[a]);if(a===5&&damage)steal()}
 else log(acts[a]+' 落空')
 if(b.barrierContext)learn(b.barrierContext,4,Math.min(2,b.absorb/5))
 b.barrierContext=a===4?context:null;b.absorb=0
 if(a!==4)learn(context,a,Math.min(2,damage/5)+(a===5&&damage ? .5 : 0)+(a===1 ? .3 : 0)-(connects?0:.6))
 brain.n++;save(mindkey,brain)
 b.last=b.moves?'step':b.guard?'guard':'hold'
 if(b.danger.includes(b.p)){
  if(b.hazard)harm(b.hazard,stages[g.stage][3]);else log('暗税 · 交出 '+transfer('you','store',3)+' 银')
 }
 if(b.danger.includes(b.e)&&b.hazard){b.hp=Math.max(0,b.hp-b.hazard);log('地形 · 敌方 −'+b.hazard)}
 if(b.side&&b.turn%2===0){
  if(b.side>0){b.hp=Math.max(0,b.hp-4);log('芦舟助阵 · 敌方 −4')}
  else harm(3,'芦舟追索')
 }
 if(b.turn>=9)harm(3*(b.turn-8),'深潮')
 g.turns++
 if(!g.hp)return finish(0)
 if(!b.hp)return win()
 b.turn++;round()
}
function win(){
 let b=g.b;g.won++;g.phase='reward'
 b.silver=transfer(foe(),'you',10+g.stage*2)
 g.shop.push(...b.loot.splice(0))
 b.prizes=[8,9,10,11,...b.stolen].filter((v,i,ar)=>!owns(v)&&ar.indexOf(v)===i)
 if(b.prizes.length>2)b.prizes=[take(b.prizes),take(b.prizes)]
 b.gear=g.stage%2===1&&g.shop.length?g.shop[random(g.shop.length)]:null
 note(stages[g.stage][0]+' · 击退'+enemyName()+'，战后取得 '+b.silver+' 银。')
}
function enemyName(){return g.stage===3&&g.trust<0?'镜商与芦舟':stages[g.stage][1]}
function reward(k){
 let b=g.b
 if(k==='heal')heal(12)
 else if(k==='gear'&&b.gear!=null){g.gear.push(b.gear);g.shop.splice(g.shop.indexOf(b.gear),1)}
 else if(b.prizes.includes(+k))g.deck.push(+k)
 else return
 g.phase=g.stage===4?'verdict':'market'
 g.sold=0;g.bought=0;g.rest=false
}
function bid(){return Math.min(g.cash.store,Math.max(1,(g.stage===3?14:9)-g.sold*5-(g.cash.bank<12?5:0)))}
function ask(){return 7+g.stage+g.bought*3}
function trade(type,i){
 let c=g.cash
 if(type==='redeem'&&g.paper&&c.bank>=12){transfer('bank','you',12);g.paper--;note('你兑走 12 银。排在身后的人往柜台又挪了一步。')}
 else if(type==='sell'&&g.paper&&bid()){transfer('store','you',bid());g.paper--;g.sold++}
 else if(type==='buy'&&!g.broken&&money()>=ask()&&g.bought<2){transfer('you','store',ask());g.paper++;g.bought++}
 else if(type==='rest'&&!g.rest&&g.hp<40&&money()>=5){transfer('you','town',5);heal(10);g.rest=true}
 else if(type==='item'&&g.shop.includes(i)&&money()>=items[i][2]){transfer('you','store',items[i][2]);g.gear.push(i);g.shop.splice(g.shop.indexOf(i),1)}
 else if(type==='return'&&g.gear.includes(i)&&c.store>=items[i][2]>>1){transfer('store','you',items[i][2]>>1);g.shop.push(i);g.gear.splice(g.gear.indexOf(i),1)}
 else return false
 return true
}
function examine(i){
 if(g.examined||g.stage!==2||g.phase!=='market')return
 g.examined=true
 if(i===1){evidence('逆印 · 丁七背面的暗纹和镜商的私印互为镜像');g.trust++;return '印纹相合，取得证物。芦舟好感 +1。'}
 g.trust--;note('错认私印，芦舟替你顶罪。好感 −1。');return '镜商反咬你诬告。芦舟好感 −1。'
}
function next(){
 let x=transfer('bank','town',5);g.drain+=x
 if(x<5){g.trust--;note('潮行兑付不足，岸上发生挤兑。芦舟好感 −1。')}
 g.stage++;g.phase='fork';g.b=null
}
const endings=[
 ['潮尽','你的名字被刻在下一张潮券背面。后来的人会在渡口翻到它。'],
 ['无主之潮','你把密账贴在天衡门上，芦舟将缆绳一根根割断。人们循着刻痕，认出了那些从未出海的船。第二天，有人用那块木版的碎片为阿汐刻了一座碑。'],
 ['另一个司潮使','你接过面具。明早，岸上的人又将看见七条船。你终于明白，面具里面为何总是湿的。'],
 ['有岸','你把能拿出的银子分给等船的人。芦苇荡里驶出一只旧船。船尾挤着七个人，没人问你有没有票。'],
 ['孤渡','你把账簿扔进了海里。很久以后，远处传来第八声钟。有人捞起那本账，照着你的笔迹，续上了自己的名字。'],
 ['第八盏灯','小满把长明灯按进水里。石阶一级一级亮了起来，原来涨潮只淹没了路的影子。对岸有人喊他吃饭。你认出了那声音，却听见小满先喊了一声“娘”。阿汐这些年，已经在另一边过完了你错过的日子。'],
 ['共秤','你卸下星盘，把两只铜盘挂在渡口。左边放券，右边放银。第一天，人们站了整整一夜，谁也不肯先伸手。第二天，一个卖鱼的老太太搬来一把椅子，坐下做了第一任看秤人。']
]
function finish(i){
 if(i!==0&&!canFinish(i))return false
 if(i===3)transfer('you','town',18)
 g.phase='end';g.ending=i
 if(!brain.ends.includes(i))brain.ends.push(i)
 save(mindkey,brain)
}
