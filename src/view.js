const $=id=>document.getElementById(id),scene=$('scene'),veil=$('veil')
let home=true,modal='',tab=0,opts=read('tide.settings',{sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}),timer,ac,master
const paths={
 waves:'M2 14q3-3 6 0t6 0t8 0M2 18q3-3 6 0t6 0t8 0M5 10a7 7 0 0 1 14 0Z',
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
 settings:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 right:'M3 12h18m-7-7 7 7-7 7',left:'M21 12H3m7-7-7 7 7 7',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 deck:'M6 18 2 6l3-1M9 17 7 4l4-1 M14 4l8 2-3 15-8-2z',
 boat:'M2 17q10 3 20-1l-4 5H6z M11 15V3Q9 10 4 15z M14 6q1 5 6 8h-6Z',
 close:'M5 5l14 14M19 5 5 19',menu:'M4 6h16M4 12h16M4 18h16',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9h6v6H9z',
 heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6z',
 shield:'M12 2 3 6Q3 18 12 22q9-4 9-16Z',
 eye:'M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 leaf:'M5 18Q0 5 21 3q0 21-16 15Zm-2 3L15 9',spark:'M12 1Q13 11 22 12 13 13 12 23 11 13 2 12 11 11 12 1Z',
}
const icon=(k,z=20)=>'<svg width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const btn=(a,t,c='',yes=true,label='')=>'<button data-a="'+a+'" class="'+c+'" '+(yes?'':'disabled')+(label?' title="'+label+'" aria-label="'+label+'"':'')+'>'+t+'</button>'
const circle=(a,k,l)=>btn(a,icon(k),'circle',true,l)
const art=(id,cls='')=>'<div class="art '+(id>=12?'additional ':'')+cls+'" style="background-position:'+((id%4)*100/3)+'% '+(id>=12?Math.floor((id-12)/4)*100:Math.floor(id/4)*50)+'%"></div>'
const tag=t=>'<span class="tag">'+t+'</span>'
const choice=(a,t,d,yes=true)=>btn(a,'<span><b>'+t+'</b><small>'+d+'</small></span>'+icon('right'),'choice',yes)
const label=t=>'<div class="label">'+t+'</div>'
const title=t=>'<h2>'+t+'</h2>'
const line=(t,d)=>'<div class="row"><b>'+t+'</b><span>'+d+'</span></div>'
function toast(t){$('toast').textContent=t;$('toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('toast').className='',2450)}
opts.music??=58
opts.effects??=72
function settings(){
 document.body.classList.toggle('still',!opts.motion)
 syncMusic()
 save('tide.settings',opts)
}
function drawTop(){
 if(home&&atChart){$('bar').innerHTML='';return}
 let tools=(home?'':circle('atlas','deck','卡牌图鉴'))+circle('sound',opts.sound?'sound':'mute',opts.sound?'关闭声音':'打开声音')+circle('settings','settings','偏好设置')+circle('full','full','切换全屏')
 $('bar').innerHTML=home?'<div class="top">'+btn('chartGuide',icon('waves',26)+'航行指南','mode')+'<div class="tools">'+tools+'</div></div>':
 '<div class="top">'+btn('menu',icon('menu')+'<span>第'+chapters[g.stage]+'章　'+stages[g.stage][0]+'</span>','mode')+'<div class="tools">'+btn('bag',icon('heart',16)+g.hp+'　'+icon('coin',16)+money()+'　'+icon('deck',17)+g.deck.length,'stats')+circle('journal','book','行旅记录')+circle('guide','eye','玩法说明')+'</div></div>'
}
function front(){
 if(helm)return helmPage()
 if(atChart)return chartViewMain()
 return '<section class="home"><div class="front"><div class="calli" role="img" aria-label="余潮"><i>白<br>鹭</i></div><div class="english"><span></span>AFTERTIDE<span></span></div><p>潮水尽头，有人等你。</p>'+
 btn('sail',icon('boat',24)+'<b>'+(portSave?.sea?.expedition?'继续扬帆':'扬帆救人')+'</b>'+icon('right',21),'start')+
 btn('chart','手动护航　·　四港行旅','manualLink')+
 '</div><footer><span class="diamond"></span>白鹭计划　/　2089　 ·　 离线航行</footer></section>'
}
function paper(body,wide=false){
 let stage=wide?3:g.stage
 let landscape=['story','reward','market','verdict'].includes(g.phase)
 return '<section class="leaf'+(landscape?' painting stage'+stage:'')+'">'+(landscape?'<div class="mural" aria-hidden="true"><div class="vista"></div></div>':'')+'<article class="'+(wide?'wide':'')+'">'+body+'</article></section>'}
function runeView(){
 return paper(label('序　·　刻印')+title('选择你的命符')+'<p>你是刻版师闻砚。今生只有一次，命符将伴你走到旅途尽头。</p>'+runes.map(([n,d],i)=>btn('rune:'+i,art([0,2,10][i])+'<span><b>'+n+'</b><small>'+d+'</small></span>'+icon('right'),'choice')).join(''))
}
function storyView(){
 let [t,p,a,da,b,db]=story()
 let line=['掌灯人收紧了绳索。“见过这张票的，都得留下。”','僧人提起铜钟。钟舌上刻着你的姓。','井口一暗。盐枭来取今夜该烧掉的账。','镜商按住木版的另一头。镜中所有人同时转过脸来。','司潮使摊开手。每根指头上，都拴着一条船。'][g.stage]
 let prep=btn('prepare',icon('deck',18)+'整备卡组 · '+g.deck.length+' 张　'+(g.lead==null?'选择首牌':'首牌 '+cards[g.lead][0])+icon('right',16),'prepare')
 let road=roadId()
 let gained=road==null?'':'<div class="gained">'+art(12+road)+'<span><b>'+cards[12+road][0]+(g.reserve.includes(12+road)?' 已收起':' 已入组')+'</b><small>'+g.notes[0].split('。学会')[0]+'</small></span></div>'
 return paper(label('第'+chapters[g.stage]+'章　 /　'+stages[g.stage][0])+title(t)+'<p class="prose">'+p+'</p><p class="omen">'+line+'</p>'+gained+prep+choice('story:0',a,da)+choice('story:1',b,db))
}
function rewardView(){
 let b=g.b
 return paper(label('战后　/　'+stages[g.stage][0])+title('潮落，拾遗')+'<p>获得 '+b.silver+' 银。带走一份战利品。'+(b.stolen.length?'此战失去的牌可能在此寻回。':'')+'</p>'+
 (b.gear!=null?choice('reward:gear','装备 · '+items[b.gear][0],items[b.gear][1]):'')+
 b.prizes.map(i=>choice('reward:'+i,'卡牌 · '+cards[i][0],cards[i].slice(2,4).join('，'))).join('')+choice('reward:heal','歇脚','回复 12 生命'))
}
function marketView(){
 let c=g.cash
 return paper(label('行商　/　现银 '+money()+'　·　潮券 '+g.paper)+title('浮灯市')+
 '<p>“一券十二银，见票即兑。”　'+(c.bank<12?'柜门已闭。还在叫价的，是镜商。':'你数了数柜台后的银锭。')+'</p>'+
 '<div class="market"><div><h3>潮行　'+tag('储银 '+c.bank)+'</h3><small>每次离开，居民会来兑走 5 银。兑付不足，芦舟好感 −1。终战每张持券使首领生命 +3。</small>'+
 choice('redeem','向潮行兑付　+12 银','交出 1 券 · 钱庄支付',g.paper&&c.bank>=12)+
 '<h3>镜商　'+tag('现银 '+c.store)+'</h3>'+choice('buy',g.broken?'木版已毁':'购入一券　−'+ask()+' 银','钱归镜商，每市至多买 2 张',!g.broken&&money()>=ask()&&g.bought<2)+choice('sell','卖出一券　+'+bid()+' 银','每售一张，本市报价再跌 5 银，最低 1 银',g.paper&&bid())+(g.stage===2&&!g.examined?choice('inspect','验看镜商私印','免费 · 仅此一次，可得额外证物'):'')+'</div><div><h3>行囊与补给</h3>'+
 choice('rest','热汤　−5 银','回复 10 生命 · 每市 1 次',!g.rest&&g.hp<40&&money()>=5)+
 [...g.shop,...g.gear].map(i=>choice((has(i)?'return:':'item:')+i,(has(i)?'售出 ':'购入 ')+items[i][0]+(has(i)?'　+'+(items[i][2]>>1):'　−'+items[i][2])+' 银',items[i][1],has(i)?c.store>=(items[i][2]>>1):money()>=items[i][2])).join('')+'</div></div>'+
 btn('next','离市，选择岔路'+icon('right'),'primary'),true)
}
function lastView(){
 if(g.phase==='end')return paper(label('终卷　/　'+g.id)+title(endings[g.ending][0])+'<p class="prose">'+endings[g.ending][1]+'</p>'+line('走过',g.won+' 场胜利　'+g.turns+' 次敌方行动')+line('留下',money()+' 银　'+g.paper+' 券　'+g.proof.length+' 证物')+'<p>此世已经封存。敌人的对局记忆将留至来世。</p>'+btn('home','返回航图','primary'))
 return paper(label('终章　/　天衡门')+title('船上还有一席')+'<p>司潮使散作白纸。一枚旧印、一册账、一群人。天就要亮了。</p>'+
 choice('finish:5','送小满归家','需长明灯、鹿径图，并在鹿隐溪点灯',canFinish(5))+choice('finish:6','开库共秤','需真账、潮行储银 ≥ 12 且无持券',canFinish(6))+
 choice('finish:1','公布密账','需 2 件证物、毁版，且芦舟好感 ≥ 2',canFinish(1))+choice('finish:2','戴上面具','保留旧版才可接任',!g.broken)+choice('finish:3','替等船的人偿付','需 18 银',money()>=18)+choice('finish:4','烧毁账簿','带着秘密离开'))
}
function actor(enemy){
 let id=enemy?g.stage+1:0
 return '<div class="actor '+(enemy?'enemy':'hero')+'" style="background-position:'+((id%3)*50)+'% '+(id<3?0:100)+'%"></div>'
}
function card(i,j,active=false){
 let [n,c,d,f]=cards[i],link=active&&combo(i)
 if(active&&cards[i][5])d=d.replace(/\d+ 伤/,value(i)+' 伤')
 if(active&&i===13&&g.paper)f='持券加成已计入'
 if(active&&g.b.energy<c)f='能量不足'
 else if(active&&cards[i][4]&&dist()>cards[i][4])f='距离太远'
 return btn(active?'play:'+j:'info:'+i,'<span class="cost">'+c+'</span>'+(active?'<kbd>'+(j+1)+'</kbd>':'')+art(i)+'<b>'+n+'</b><small>'+d+'<br>'+(link&&allow(i)?'✦ 连携就绪':f)+'</small>','card '+(link?'linked':'')+(active&&!allow(i)?' dim':''),true,n+' · '+d+' · '+f)
}
function bar(name,h,m,block,who){
 return '<div class="hp '+who+'"><div><b>'+name+'</b><span>'+h+' / '+m+'</span>'+(block?tag(icon('shield',13)+block):'')+'</div><div class="track"><i style="width:'+100*h/m+'%"></i></div></div>'
}
function resource(n,max,k,t){
 return '<div class="res res-'+k+'">'+icon(k,17)+t+' '+n+'<span>'+Array.from({length:Math.max(max,n)},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span></div>'
}
function fightView(withSky=true){
 let b=g.b,a=b.ai,t=b.turn,s=g.stage
 let cmd=(k,name,key,desc,ok)=>btn(k,'<b>'+name+' <kbd>'+key+'</kbd></b><small>'+desc+'</small>','cmd',ok)
 let hint=t===1&&s===0&&!b.log.length&&!b.moves?'先移动避开落星，走到金色格拾取装备。点击手牌即可打出。':b.log[0]||terrain()
 if(t===1&&s>0&&!b.log.length)hint=terrain()+(b.side>0?' 芦舟同行。':b.side<0?' 芦舟敌对。':'')
 if(t===1&&conditionText()&&!b.log.length)hint=conditionText()+' · '+terrain()
 if(t>=8&&!b.log.length)hint='深潮正在逼近。'
 let danger=b.danger.length?(b.hazard?'朱格 −'+b.hazard+' 生命':'朱格 −3 银'):'';if(t>=8)danger+=' 深潮'+(t===8?'将至':' −'+(t-8)*3)
 return '<section class="battle stage'+s+'"><div class="stage-frame">'+(withSky?skyMarkup(s):'')+'<div class="arena"><div class="hud">'+bar('闻砚',g.hp,40,b.guard,'me')+'<div class="turn">第 '+t+' 回合<small>'+stages[s][3]+' '+danger+'</small></div>'+bar(enemyName(),b.hp,b.max,b.block,'them')+'</div>'+
 btn('foe','<b>'+acts[a.act]+'</b>　'+intent()+(warningText(b)?'<em>'+warningText(b)+'</em>':'')+'　'+icon('eye',16),'intent')+
 '<div class="field">'+Array.from({length:7},(_,i)=>'<div class="slot '+(b.danger.includes(i)?'danger ':'')+(a.act===0&&a.at===i?'aim ':'')+(b.p===i?'here':'')+'">'+(b.e===i?actor(true):b.p===i?actor(false):b.chest===i?'<div class="loot">'+icon('spark',32)+'</div>':'')+btn('walk:'+i,a.act===0&&a.at===i?'◎':b.chest===i?'拾取':i+1,'tile',i<b.e&&i!==b.p&&Math.abs(b.p-i)<=b.sp,'第 '+(i+1)+' 格')+'</div>').join('')+'</div>'+
 btn('log',hint+icon('book',15),'feed')+'</div></div>'+
 '<div class="board"><div class="resources">'+resource(b.sp,stamina(),'leaf','体力')+resource(b.energy,3,'spark','能量')+'<span>距离 '+dist()+' 格</span>'+tag(b.mark?'印 · '+b.mark:b.side>0?'芦舟助阵':b.side<0?'芦舟敌对':'无印')+'</div>'+
 '<div class="controls"><div class="action">'+cmd('left','后撤','A','1 体力',b.p>0&&b.sp)+cmd('right','前进','D','1 体力',dist()>1&&b.sp)+cmd('melee','近击','J','2 体 · '+(6+bonus())+' 伤',dist()===1&&b.sp>=2)+cmd('far','羽矢','K','1 体 · '+(3+2*has(3)+bonus())+' 伤 ×'+b.arrows,b.sp&&b.arrows)+'</div>'+
 '<div class="hand">'+b.hand.map((i,j)=>card(i,j,true)).join('')+(b.hand.length?'':'<small>下一回合重新抽牌</small>')+'</div>'+
 '<div class="endturn">'+btn('pass','结束回合 '+icon('right',17),'primary')+btn('combo','连携谱 '+icon('deck',16),'plain')+'</div></div></div></section>'
}
function showModal(type,i=0){
 modal=type;let content='',head='',b=g?.b
 switch(type){
 case 'mask':head='白鹭看到了什么？';content=visionLab(i);break
 case 'helmHelp':head='白鹭的起点';content=helmHelp();break
 case 'helmReset':head='重新学习？';content='<p>清空自主航行的策略和训练记录。四港存档、识灯权重、主线与已得补给保留。</p>'+choice('h_reset','重新开始','同一起点，可复现实验')+choice('h_seed','换一颗随机种子','观察另一条学习曲线')+choice('close','取消','保留进度');break
 case 'chartGuide':head='航行指南';content=chartGuide();break
 case 'mathPage':head='航路推演';content=mathPage();break
 case 'flightLog':head='航行志';content=flightLog()+choice('atlas','旧账图鉴','卡牌、装备、命符与结局');break
 case 'lakeHelp':head='踏浪手札';content=lakeGuide();break
 case 'lakePause':head='踏浪暂歇';content=choice('close','继续踏浪','Esc 返回湖上')+(lake.s.won?choice('againLake','再战一轮','重置本轮救援和灵珠，敌人生命提高 20%，保留四港收获'):'')+choice('helpLake','踏浪手札','连击、闪身、归潮和同伴绝技')+choice('settings','偏好设置','声音、动效与全屏')+choice('leaveLake','返回航图',volatile?'仅本次会话保留进度':'湖上进度已保存');break
 case 'townChart':head='四港航图';content=chartView(harbour.s);break
 case 'townHelp':head='镇民手札';content=townGuide();break
 case 'townLedger':head=Sea.ports[harbour.s.city].name+'镇志';content=almanac(harbour.s);break
 case 'townPause':head='行旅暂歇';content=choice('close','继续行旅','Esc 返回')+(!harbour.s.activity&&!harbour.s.sea.trip?choice('chartTown','四港航图','前往其他港口，承接运货委托')+choice('ledgerTown','本地镇志','访友、看市、查近事'):'')+choice('townHelp','镇民手札','走访、赠礼、买卖与度潮')+choice('settings','偏好设置','声音、动效与全屏')+choice('leaveTown','返回航图',volatile?'仅本次会话保留进度':'当前进度已保存');break
 case 'riverHelp':head='身法手札';content=actionGuide();break
 case 'riverPause':head='渡口暂歇';content=choice('close','继续逐潮','Esc 返回战场')+choice('riverHelp','身法手札','移动、闪避、潮涌与拾忆')+choice('settings','偏好设置','音乐、音效与全屏')+choice('leaveRiver','返回航图',volatile?'仅本次会话保留进度':'当前进度已保存');break
 case 'riverEnd':{
  const n=runSave.traces.length
  head=n===5?'第八盏灯':'有岸'
  content=label('逐潮 · 终卷')+'<p class="prose">'+(n===5?'你拼起五段记忆，把最后一盏灯放进海里。\n\n石阶一级一级亮起。对岸，阿汐牵着小满的手，笑着朝你招了招手。':'你将旧印投进海里。最后一艘船靠岸，孩子们沿着红灯走回家。\n\n阿汐的声音还留在高处的灯火里。集齐五段记忆，或许能找到她。')+'</p>'+line('拾忆',n+' / 5')+line('用时',Math.floor(runSave.seconds/60)+' 分 '+Math.floor(runSave.seconds%60)+' 秒')+line('重返渡口',runSave.falls+' 次')+btn('close','返回航图','primary');break}
 case 'prepare':head='整备卡组';content=editDeck();break
 case 'threads':head='沿途人事';content=roadJournal()+choice('journal','行旅记录','查阅过往选择与证物');break
 case 'inspect':head='镜中印';content='<p>一张印好却未裁开的丁七横在镜前。镜中，从左到右依次是山、鹤、鱼，鹤嘴朝右。</p><p>芦舟问你，若从镜后走到柜前，真券上的印记该是什么样？猜错的话，他要替你顶罪。</p>'+choice('seal:0','山　鹤　鱼','鹤嘴朝左')+choice('seal:1','鱼　鹤　山','鹤嘴朝左')+choice('seal:2','鱼　鹤　山','鹤嘴朝右');break
 case 'menu':head='旅途暂歇';content=choice('close','继续旅途','回到当前场景')+choice('bag','行囊与命符','查看卡组、装备和同伴')+choice('settings','偏好设置','声音、动效与全屏')+choice('home','返回航图',volatile?'当前环境只支持本次会话':'当前进度已保存')+(g.phase!=='end'?choice('quit','放弃此世','永久结束本次旅途'):'');break
 case 'quit':head='放弃此世？';content='<p>本世行囊和剧情将无法恢复。敌人的学习记录仍会保留。</p>'+choice('close','留下','继续当前旅途')+choice('abandon','确认放弃','封存此世，回到航图');break
 case 'settings':head='偏好设置';content=choice('sound','声音　'+(opts.sound?'开':'关'),'首次操作后播放，切到后台自动静音')+mixControls()+choice('motion','动态效果　'+(opts.motion?'开':'关'),'纸屑、角色动作与场景过渡')+choice('full','切换全屏','在设备支持时使用')+'<p>'+ (volatile?'存储不可用，仅在本次会话中保留进度。':'进度与学习记录仅保存在当前应用或浏览器中。')+'</p>';break
 case 'guide':head='行旅手札';content='<p>以刻版师闻砚的身份穿过五处渡口，追查阿汐的下落。选择会改变潮券行情、同伴和终局。生命耗尽，本世结束。</p><h3>每回合</h3><p>读上方敌牌，先走位再出手。点格子移动，金格有装备和银两。体力用于移动、近击和羽矢，能量用于出牌。每回合两者回满，未用手牌洗回，护盾与印记消散。</p><p>点卡牌立即使用，可多次行动。靠近至相邻才能近击。羽矢不限距离，每场有次数限制。第 9 回合起，深潮持续造成递增伤害。</p><h3>键盘与触屏</h3><p>A / D 移动，J 近击，K 羽矢，1–4 打出当前从左数的手牌，空格结束回合，Esc 返回。触屏直接轻点对应控件。</p>'+'<h3>岔路与整备</h3><p>离开市场后选择路径，两条路各有一张独有卡牌。战前点「整备卡组」指定一张首牌，也可把卡牌移至备牌区。打开行旅记录追踪小满和潮行的支线。</p>'+choice('combo','连携谱','查看连携组合与印记规则')+choice('rules','世间法则','单命、芦舟、潮券与对手的学习');break
 case 'rules':head='世间法则';content='<p>单命世界自动存档。生命归零后只能重开。芦舟好感达到 2，每偶数回合助攻 4 伤。低于 0 时，转为对你造成 3 伤。</p><p>全城共有 240 银。潮券面值 12 银，钱庄储备只有 24 银。镜商卖出的新券不会补充储备，挂出的高价也只保证一张。每次离市先结算居民兑付。</p><p>敌人随机抽取意图牌，从中选择出牌，结合各自战绩和共同记忆，按实战效果更新不同距离和行动下的出牌倾向。它看不到你下一步的选择。已学习 '+brain.n+' 回合。</p>'+choice('guide','行旅手札','返回基础规则');break
 case 'combo':head='连携谱';content='<p>同一回合先附印，再出对应牌。新印覆盖旧印，连携后印记消耗。金边标明连携就绪。</p>'+line('叠浪 / 游鱼 → 惊雷','+8 伤')+line('鹤信 → 伏影','+8 伤')+line('不动山 → 苍松','+6 生命')+line('叠浪 / 游鱼 → 潜龙','+10 伤')+line('潮 → 落宿','+6 伤，护盾 +5')+line('风 → 破相','+8 伤，清空敌盾')+line('岩 → 回钟','额外造成护盾值的伤害，至多 12')+'<p>引灯、乌羽与鹤信都能附风。潮甲与不动山都能附岩。印记只在本轮有效。</p>'+choice('atlas','万象图鉴','查看所有卡牌与装备');break
 case 'atlas':head='万象图鉴';tab=i;content='<div class="tabs">'+['卡牌','装备','命符','结局'].map((n,j)=>btn('atlas:'+j,n,j===i?'sel':'')).join('')+'</div>'+(i===0?'<div class="collection">'+cards.map((_,j)=>card(j)).join('')+'</div>':i===3?endings.map(([n,d],j)=>line(brain.ends.includes(j)?n:'未解锁',brain.ends.includes(j)?d:'第 '+(j+1)+' 卷')).join(''):(i===1?items:runes).map(([n,d])=>line(n,d)).join(''));break
 case 'info':head=cards[i][0];content=art(i,'big')+(i>=12?line('习得地点',routes[i-12][0]):'')+line(cards[i][1]+' 能量',cards[i].slice(2,4).join('，'))+choice('atlas','返回图鉴','查看其他卡牌');break
 case 'bag':head='行囊';content=line('闻砚',g.hp+' / 40 生命　'+money()+' 银　'+g.paper+' 券')+line('芦舟',relation())+(g.rune>=0?line(...runes[g.rune]):'')+'<h3>装备 · 自动生效</h3>'+(g.gear.map(i=>line(...items[i])).join('')||'<small>暂未获得</small>')+(g.phase==='story'?choice('prepare','整备卡组','指定首牌，管理备牌'):'')+'<h3>上阵卡组</h3><div class="collection">'+g.deck.map(i=>card(i)).join('')+'</div>'+(g.reserve.length?'<h3>备牌</h3><div class="collection">'+g.reserve.map(i=>card(i)).join('')+'</div>':'');break
 case 'journal':head='行旅记录';content=choice('threads','沿途人事','查看路线、小满的归途和潮行的真账')+line('芦舟',relation())+line('证物',g.proof.length+' / 4')+line('全城现银',Object.values(g.cash).reduce((a,b)=>a+b,0)+' 银，其中潮行 '+g.cash.bank+' 银')+'<h3>第'+chapters[g.stage]+'章　·　'+stages[g.stage][0]+'</h3><p>'+terrain()+'</p>'+g.notes.map(n=>'<p>'+n+'</p>').join('')+choice('rules','世间法则','同伴、经济与学习机制');break
 case 'log':head='战报';content='<p>'+terrain()+'</p>'+b.log.map(n=>'<p>'+n+'</p>').join('');break
 case 'foe':head=enemyName();content=line(...tactics[g.stage])+(conditionText()?line('旅途影响',conditionText()):'')+line('意图',acts[b.ai.act]+' · '+intent())+line('抽到的牌',b.ai.hand.map(a=>acts[a]).join('、'))+line('地形',terrain())+line('对峙',relation())+'<p>索契造成生命损失时，可能夺走卡牌、装备或现银。敌人已学习 '+brain.n+' 回合。</p>';break
 }
 scene.inert=true;$('bar').inert=true;veil.hidden=false;veil.innerHTML='<article class="modal '+(type==='townChart'?'chartPaper':['atlas','bag','prepare'].includes(type)?'large':'')+'"><header>'+title(head)+circle('close','close','关闭')+'</header>'+content+'</article>'
 if(type==='townChart')veil.querySelectorAll('.scape').forEach((el,i)=>el.style.setProperty('--scene','url('+shoreImages[i].replace('.webp','-preview.jpg')+')'))
}
function relation(){return '好感 '+g.trust+' · '+(g.trust>=2?'同行':g.trust<0?'敌对':'观望')}
function closeModal(){scene.inert=false;$('bar').inert=false;veil.hidden=true;modal='';veil.innerHTML=''}
function draw(){
 drawTop()
 refreshScreen()
 if(home&&atChart&&!helm){camera(examined);save(Town.slot,portSave)}
 scene.inert=!!modal;$('bar').inert=!!modal
}
function act(action){
 let [k,x]=action.split(':'),i=Number(x||0),b=g?.b,phase=g?.phase,pos=b?.p,prior,stage
 if(k==='sail'){if(!sail){sound();startSail()}return}
 if(k.startsWith('s_')){sound();return sail?.action(k.slice(2),i)}
 if(k==='helm'||k.startsWith('h_')){sound();return helmAct(k,i)}
 if(helm&&['chart','titlePage'].includes(k)){helmStop();helm=null}
 if(k==='mask')return showModal(k,i)
 if(['chartGuide','flightLog','mathPage'].includes(k))return showModal(k)
 if(['chart','titlePage','lens','gate','undoFix','study','advance','launch'].includes(k)){sound();return chartAction(k,x)}
 if(['lake','river','town','start','resume'].includes(k)){atChart=true;notice='';lens=''}
 if(k==='lake'){if(!lake&&!harbour&&!river){sound();startLake()}return}
 if(k==='lakeHelp')return showModal(k)
 if(k.endsWith('Lake'))return lake?.action(k)
 if(k==='town'){if(!harbour&&!river){sound();townStart()}return}
 if(k==='townHelp')return showModal(k)
 if(k.endsWith('Town')||k==='locate')return harbour?.action(k,i)
 if(k==='river'){if(!harbour&&!river){sound();startRiver()}return}
 if(k==='pauseRiver')return river.pause()
 if(k==='leaveRiver')return leaveRiver()
 if(k==='musicNow'){opts.sound=!opts.sound;settings();sound();scene.querySelector('[data-a=musicNow]').innerHTML=icon(opts.sound?'sound':'mute');return}
 if(k==='riverHelp')return showModal(k)
 if(k==='sound'||k==='motion'){opts[k]=!opts[k];settings();if(!river&&!harbour&&!lake)drawTop();else if(river)scene.querySelector('[data-a=musicNow]').innerHTML=icon(opts.sound?'sound':'mute');if(modal==='settings')showModal('settings');if(opts.sound)sound();return}
 sound()
 if(k==='full'){
  if(window.webkit?.messageHandlers?.screen)window.webkit.messageHandlers.screen.postMessage('full')
  else if(document.fullscreenElement)document.exitFullscreen()
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('当前窗口不支持全屏'))
  else toast('请使用系统全屏按钮')
  return
 }
 if(k==='close')return closeModal()
 if(k==='lead'||k==='swap'){
  const y=veil.firstElementChild.scrollTop
  if(prepare(k,i)){save(key,g);draw();showModal('prepare');veil.firstElementChild.scrollTop=y}
  return
 }
 if(['prepare','threads','inspect','menu','quit','settings','guide','rules','combo','atlas','info','bag','log','foe','journal'].includes(k))return showModal(k,i)
 if(k==='home'||k==='abandon'){if(k==='abandon'){finish(0);save(key,g)}home=true;closeModal();draw();return}
 if(k==='resume')home=false
 else if(k==='start'){fresh(Math.floor(Math.random()*4294967296));home=false}
 else if(k==='rune'){g.rune=i;g.phase='story'}
 else if(k==='fork')fork(i)
 else if(k==='settle')settle(i)
 else if(k==='story')choose(i)
 else if(k==='reward')reward(x)
 else if(k==='seal'){closeModal();toast(examine(i))}
 else if(k==='next')next()
 else if(k==='finish')finish(i)
 else if(phase==='market'){
  let scroll=scene.querySelector('.leaf').scrollTop
  if(trade(k,i)){save(key,g);draw();scene.querySelector('.leaf').scrollTop=scroll;tone(880,.38)}
  return
 }
 else if(phase==='fight'){
  prior=beforeAction(k,i)
  stage=scene.querySelector('.battle')
  if(k==='pass')resolve()
  else if(k==='walk'||k==='left'||k==='right'){
   let target=k==='walk'?i:b.p+(k==='left'?-1:1)
   while(b.p!==target&&step(Math.sign(target-b.p))){}
   if(pos===b.p)return toast('无法移动到该格')
  }else if(k==='play'){
   if(b.hand[i]==null)return
   if(!play(i))return toast(b.energy<cards[b.hand[i]][1]?'能量不足':'距离太远，先靠近对方')
  }else if(k==='melee'||k==='far'){
   if(!basic(k==='far'))return toast(k==='melee'&&dist()>1?'近击需要相邻':k==='far'&&!b.arrows?'羽矢已用尽':'体力不足')
  }else return
 }else return
 save(key,g);draw()
 if(volatile)toast('无法写入本地存储，本次退出后进度可能丢失')
 if(g.phase!==phase&&k!=='resume')$('toast').className=''
 if(g.phase==='reward'){tone(392,.8,.12);tone(587,1,.1,.15);tone(784,2,.08,.3)}
 if(g.phase==='end')tone(98,3,.13)
 if(opts.motion&&(g.phase!==phase||k==='resume'))scene.firstElementChild.animate([{opacity:.4},{opacity:1}],{duration:380})
 if(prior){
  if(g.phase!=='fight'&&opts.motion){
   // Give the last hit its own frame. The saved outcome never waits for animation.
   stage.querySelectorAll('button').forEach(el=>el.tabIndex=-1);stage.classList.add('curtain')
   scene.append(stage)
   stage.animate([{opacity:1},{opacity:1,offset:.52},{opacity:0}],{duration:555,fill:'forwards'}).onfinish=()=>stage.remove()
  }
  paintFight(stage,prior)
 }
}
document.addEventListener('click',e=>{
 if(e.target===veil)return closeModal()
 let target=e.target.closest('button[data-a]')
 if(target&&!target.disabled&&(!modal||veil.contains(target)))act(target.dataset.a)
})
document.addEventListener('keydown',e=>{
 if(e.target.matches('input')){if(e.key==='Escape'){if(sail)sail.keydown(e);else closeModal()}return}
 if(sail)return sail.keydown(e)
 if(lake)return lake.keydown(e)
 if(harbour)return harbour.keydown(e)
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&river){
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat){if(modal)closeModal();else river.pause()}return}
  const key=actionKeys[e.code]
  if(key&&!modal){e.preventDefault();if(!e.repeat)river.setButton(e.code,key)}
  return
 }
 if(!river&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&home&&!modal&&e.code==='Enter'&&!e.repeat&&!e.target.closest('button')){e.preventDefault();act(helm?'h_help':atChart?'chartGuide':'sail');return}
 if(e.repeat){if(e.key===' ')e.preventDefault();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(k==='escape'){if(modal)closeModal();else if(!home)showModal('menu');else if(atChart)act(helm?'chart':'titlePage');return}
 if(modal||home||g.phase!=='fight')return
 let a={a:'left',arrowleft:'left',d:'right',arrowright:'right',j:'melee',k:'far',' ':'pass','1':'play:0','2':'play:1','3':'play:2','4':'play:3'}[k]
 if(a){e.preventDefault();act(a)}
})
$('wind').innerHTML=Array.from({length:21},()=>'<i style="top:'+Math.random()*94+'%;animation-duration:'+(13+Math.random()*17)+'s;animation-delay:-'+Math.random()*29+'s"></i>').join('')
settings();draw()
