// Earlier saves retain their exact deck, hand, opponent intent and stage.
// Missed forks cannot be played retrospectively in a single-life world.
function migrate(world){
 if(!world)return
 world.reserve??=[]
 world.lead??=null
 world.path??=[]
 world.flags??={}
 world.chart??={}
}
migrate(g)
const routes=[
 ['芦灯浦','循灯找人','孩子说，一盏灯只能照见一个名字。'],
 ['双狮库','追查库银','镜商托人运走了整座城最后的零钱。'],
 ['哑钟山','替芦舟寻亲','一根红绳，系着一声从未响过的钟。'],
 ['乌羽桥','夜送逃客','桥上的每一道刻痕都比渡口多出一笔。'],
 ['盐花坞','赴渔民之约','渔民等了三年，依旧没有收网。'],
 ['百镜廊','与镜商对质','他卖给你一张明天才会印出来的票。'],
 ['鹿隐溪','寻找阿汐','白鹿沿溪而下，鹿角上挂着一截灯芯。'],
 ['观星台','清算空契','星轨上有一枚螺钉，刻着刻版师的名字。']
]
function fork(id){
 if(g.phase!=='fork'||Math.floor(id/2)!==g.stage-1||!routes[id])return false
 g.path[g.stage-1]=id
 g.phase='tale'
 return true
}
const roadId=()=>g.path[g.stage-1]
const lanternCost=()=>g.flags.child?0:5
function tale(id=roadId()){
 const f=g.flags,price=lanternCost()
 switch(id){
 case 0:return [
  '没有姓的灯',
  (f.child?'你付过船钱的孩子把一盏灯塞进芦苇。':'那孩子没能上船。他在水里泡了一夜，见你靠近便往后退。')+'“我叫小满。姐姐说，把我的名字写在灯上，她就认得回来的路。可我不识字。”',
  ['替他写下名字', (price?'付 5 银赎回灯纸':'小满记得你')+' · 得长明灯，芦舟好感 +1',money()>=price],
  ['把灯送往伤船','回复 9 生命 · 守钟僧首轮少 4 伤']]
 case 1:return [
  '两本一模一样的账',
  '库丁抱着两本账簿在石狮下打盹。左册写潮行仍有二十四银，右册写镜商已将这笔银子全数提出。两册的骑缝章严丝合缝。',
  ['按左册追回库银','镜商向潮行归还 '+Math.min(9,g.cash.store)+' 银 · 得库印'],
  ['接下库丁的买路钱','镜商付你至多 10 银 · 芦舟好感 −1']]
 case 2:return [
  '未响的第八声',
  (f.light?'长明灯映出了红绳上的绣字。':'芦舟摸索着红绳上的绣字。')+'“这是我娘的名字。她临走前说，等第八声钟响就回家。”山下有人喊他开船。他第一次没有应声。',
  ['陪他等到天明','好感 +2 · 盐井塌陷伤害降至 2'],
  ['割下绳结，把名字带走','取得绳结 · 对盐枭的首次攻击 +7 伤']]
 case 3:return [
  '桥下有几个人',
  '桥上有六双鞋，桥下只有五个人。最小的一双塞着一张新券。风一吹，鞋尖就转向岸边，像是还在等谁。',
  ['载五人过桥','失去 4 生命，至少留 1 · 芦舟好感 +1，今后每战多 2 枚羽矢'],
  ['带走鞋底的票','获得 1 张潮券 · 下一战首回合体力 +2']]
 case 4:return [
  '网中信',
  (f.light?'小满认出网上的灯号，抢在你前面跳下船。':'网眼里夹着一封给小满的信。')+'信上只有一行字。“涨潮时，沿白鹿踩过的石头走。不必买票。”渔民怕镜商知道这条路，一直守着空网。',
  ['替渔民守住潮口','得鹿径图 · 芦舟好感 +1，镜商开场护盾 +8'],
  ['卖掉潮口的位置','镜商付至多 15 银 · 好感 −2，镜商生命 −10']]
 case 5:return [
  '镜外之人',
  (f.stamp?'镜商一眼认出了你袖中的库印。“原来，那笔银子是你追回去的。”':'镜商转过一面镜子，背后挂着一把库门钥匙。')+'“兑钱的人在门口排队，买票的人在门里排队。你要我先开哪扇门？”',
  ['先开兑付的门','将镜商的 '+Math.min(f.stamp?12:6,g.cash.store)+' 银归库 · 取得清册'],
  ['开门卖票','获得 2 张潮券 · 镜商首回合无法掠夺，芦舟好感 −1']]
 case 6:return [
  '水下的脚印',
  (f.map?'你按鹿径图的指引，踩着露出水面的石头前行。':'溪流在石壁前消失。你循着白鹿的足迹下水。')+(f.light?'长明灯亮了起来。水下有一盏灯，也在一明一灭。':'石缝里有一只写满人名的旧灯笼，唯独缺了灯主的名字。'),
  ['下水点灯',f.map&&f.light?'照亮暗渡 · 可在终章送小满归家':'缺少'+[!f.light?'长明灯':'',!f.map?'鹿径图':''].filter(Boolean).join('和')+' · 仍可找到阿汐的信，回复 8 生命'],
  ['引白鹿绕过天衡门','终战前两回合无倒灌 · 回复 5 生命']]
 case 7:return [
  '星辰也有标价',
  '你转动星环，一颗铜星滚进掌心。它背后刻着十二道凹槽，每道恰容一枚银子。'+(f.ledger?'清册把天上的每颗星都列作了潮行的资产。':'放眼天边，城中每一张潮券都能找到一颗对应的星。'),
  ['拆下假星，校正总账',f.stamp&&f.ledger?'取得真账 · 潮行储银至少 12 且清空持券可共同接管':'缺少库印或清册 · 司潮使生命 −12'],
  ['把自己的名字刻上星环','销毁全部持券 · 每张换取 4 点终战初始护盾，至少 4 点']]
 }
}
function settle(i){
 if(g.phase!=='tale'||![0,1].includes(i))return false
 const id=roadId(),f=g.flags,choice=tale()[2+i]
 if(choice[2]===false)return false
 const deposit=n=>transfer('store','bank',n)
 const takeSilver=n=>transfer('store','you',n)
 let outcome=choice[1]
 switch(id){
 case 0:if(!i){transfer('you','town',lanternCost());f.light=true;g.trust++}else{heal(9);f.beacon=true}break
 case 1:if(!i){deposit(9);f.stamp=true}else{g.trust--;outcome='收下 '+takeSilver(10)+' 银，芦舟好感 −1'}break
 case 2:if(!i){g.trust+=2;f.silent=true}else f.knot=true;break
 case 3:if(!i){g.hp=Math.max(1,g.hp-4);g.trust++;f.ferry=true}else{g.paper++;f.shoes=true}break
 case 4:if(!i){f.map=true;g.trust++}else{g.trust-=2;f.sold=true;outcome='收下 '+takeSilver(15)+' 银，好感 −2，镜商生命 −10'}break
 case 5:if(!i){deposit(f.stamp?12:6);f.ledger=true}else{g.paper+=2;f.print=true;g.trust--}break
 case 6:if(!i){if(f.map&&f.light)f.passage=true;else{heal(8);note('阿汐的信 · “船上的人抵达岸边后，船该归谁？”')}}else{f.calm=true;heal(5)}break
 case 7:if(!i){if(f.stamp&&f.ledger)f.audit=true;else f.falseStar=true}else{f.stars=Math.max(4,4*g.paper);g.paper=0;outcome='持券清零，终战初始护盾 +'+f.stars}break
 }
 const cardId=id+12
 g.deck.push(cardId)
 g.chart[g.stage]=i
 note(routes[id][0]+' · '+choice[0]+'。'+outcome+'。学会「'+cards[cardId][0]+'」。')
 g.phase='story'
 return true
}
function canFinish(i){
 if(g.phase!=='verdict')return false
 return [false,g.proof.length>=2&&g.broken&&g.trust>=2,!g.broken,money()>=18,true,!!g.flags.passage,!!g.flags.audit&&g.cash.bank>=12&&g.paper===0][i]===true
}
// Reserve cards are owned but never drawn or targeted by theft.
const owns=id=>g.deck.includes(id)||g.reserve.includes(id)
function prepare(action,id){
 if(g.phase!=='story'||!owns(id))return false
 if(action==='lead'){
  if(!g.deck.includes(id))return false
  g.lead=g.lead===id?null:id
 }else if(action==='swap'){
  if(g.deck.includes(id)){
   if(g.deck.length<=6)return false
   if(g.lead===id)g.lead=null
   g.reserve.push(id);g.deck.splice(g.deck.indexOf(id),1)
  }else{g.deck.push(id);g.reserve.splice(g.reserve.indexOf(id),1)}
 }else return false
 return true
}
const tactics=[
 ['灯下留影','擅长锁定旧位置。离开标记格就能躲过落星。'],
 ['钟声回荡','回响只在你本轮使用至少两张伤害牌时生效。近击和羽矢不计。'],
 ['围网夺契','缚足只在你本轮移动不足两步时生效。前进再后撤也算两步。'],
 ['以银为镜','照价按你手上每张潮券额外造成 3 伤，最多追加 9 伤。用护盾挡下。'],
 ['留有余地','归零只在回合结束时剩余体力与能量之和小于 2 时生效。']
]
function conditionText(){
 let f=g.flags
 return [null,f.beacon?'浮灯引路 · 首轮攻击减弱':null,
 f.silent?'哑钟 · 塌陷伤害减半':f.knot?'绳结 · 首击 +7 伤':f.shoes?'鞋中券 · 首轮体力 +2':null,
 f.map?'守潮 · 镜商开局 8 盾':f.sold?'泄密 · 镜商生命 −10':f.print?'新券 · 首轮无索契':null,
 f.calm?'白鹿 · 前两轮无倒灌':f.stars?'星环 · 初始护盾 +'+f.stars:f.falseStar?'假星 · 司潮使生命 −12':null][g.stage]
}
function terrain(){
 if(g.stage===2&&g.flags.silent)return '每回合有两格塌陷，造成 2 点伤害。'
 if(g.stage===4&&g.flags.calm)return '第三回合开始，两岸轮流倒灌，造成 6 点伤害。'
 return stages[g.stage][4]
}
