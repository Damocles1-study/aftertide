// The table and route preview are read-only. Only dispatch writes an order.
function manifest(root,s,panel,launch){
 const m=Trade.snapshot(root),f=s.freight
 const memory=root.sea.tradeStudy
 const learner=memory&&JSON.stringify(memory.input)===JSON.stringify(m)?memory:
  Trade.learner(m,(s.round*731+6202+(root.sea.world||0))>>>0,root.sea.tradeMemory)
 const proof=f?null:Trade.exact(m)
 const label=(q)=>q.skipped?'改价停运':q.n?Town.goods[q.k]+' × '+q.n:'空驶'
 const title=(i)=>Sea.ports[i].name
 const market=m.map((c,i)=>'<tr><th>'+title(i)+'</th>'+Town.goods.map((_,k)=>'<td>'+c.stock[k]+' / '+Town.shortage(c,k)+' / '+Town.price(c,k)+'</td>').join('')+'<td>'+c.money+'</td></tr>').join('')
 panel('白鹭商路 · 四港一周','<div id="charter"><div class="charterGrid"><div><div id="lane9"></div><div class="legend9">市存 / 义仓缺口 / 单价</div><table><thead><tr><th>港口</th><th>米</th><th>木</th><th>药</th><th>镇银</th></tr></thead><tbody>'+market+'</tbody></table></div>'+
  '<div class="book9"><div id="basis9"></div><div id="sheet9"></div><div id="sum9"></div><div id="actions9"></div></div></div>'+
  '<p>雾渡出发，五程走遍四港并返回。每程运一种货，最多两份，原市至少留一份。先多补缺，同量再省银。发船后每五秒结算一程，改价或缺货则跳过该单，行情变化时重算余程。每潮一艘。</p></div>')
 let exact=false
 function fit(){
  for(let j=0;j<20;j++)Trade.batch(learner)
  root.sea.tradeMemory=learner.weights
  root.sea.tradeStudy=learner
  save(Town.slot,root)
 }
 if(!f&&!learner.trials)fit()
 function draw(){
  const plan=f||(exact?proof:learner.best)
  const pts=[[95,184],[82,49],[302,52],[281,184]]
  let path='',dots=''
  plan.legs.forEach(({a,b},j)=>{
   const [x,y]=pts[a],[u,v]=pts[b]
   const len=Math.hypot(x-u,y-v),bend=20+12*j
   const line='M'+x+' '+y+' Q'+((x+u)/2+(y-v)*bend/len)+' '+((y+v)/2+(u-x)*bend/len)+' '+u+' '+v
   const color=f&&j<f.index?'#ffe4a5':'#82ffe6'
   path+='<path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="2" opacity=".85" stroke-dasharray="6 5"/>'
   if(!f||j===f.index)dots+='<circle r="5" fill="#fff2b0"><animateMotion dur="3s" repeatCount="indefinite" begin="-'+j*.47+'s" path="'+line+'"/></circle>'
  })
  $('lane9').innerHTML='<svg viewBox="0 0 380 236">'+path+dots+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="8" fill="#ffd581" stroke="#112f3a" stroke-width="3"/><text x="'+x+'" y="'+(y+(i===0||i===3?29:-17))+'" fill="white" text-anchor="middle">'+title(i)+'</text>').join('')+'</svg>'
  $('basis9').textContent=f?f.kind+' · 已靠港 '+f.index+'/5':exact?'穷举核验 · '+proof.checked.toLocaleString()+' 种可行清单':'白鹭试航 · '+learner.trials.toLocaleString()+' 次'
  $('sheet9').innerHTML=plan.legs.map((q,i)=>'<div class="'+(f&&i===f.index?'now':'')+'"><span>'+(i+1)+'　'+title(q.a)+' → '+title(q.b)+'</span><b>'+label(q)+'</b><span>'+(q.skipped?0:q.cost+q.fee)+' 银</span></div>').join('')
  $('sum9').innerHTML=f?'<b>已补 '+f.delivered+' 份 · 支出 '+f.paid+' 银</b><small>运费入账 '+f.earn+' 银 · 改线 '+f.replans+' 次</small>':
   '<b>补 '+plan.units+' 份 · 支出 '+plan.spend+' 银</b><small>本次行情全程最优　'+proof.units+' 份 / '+proof.spend+' 银</small>'
  const controls=$('actions9')
  controls.innerHTML=''
  function add(t,id,fn){const b=document.createElement('button');b.id=id;b.onclick=fn;b.textContent=t;controls.append(b)}
  if(!f){
   add(exact?'看白鹭方案':'看最优方案','compare9',()=>{exact=!exact;draw()})
   if(!exact)add('再学 1600 次','train9',()=>{fit();draw()})
   add('按此发船','launch9',()=>launch(learner,plan,exact?'全程最优':'白鹭试航'))
  }else add('返回湖面','return9',()=>sail.action('back'))
 }
 draw()
}
