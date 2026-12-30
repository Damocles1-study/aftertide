// The learner sees three ternary sensors, the opened token and before/after
// shortage vectors. It never receives the lake key or a counterfactual label.
const Induction=(()=>{
 const ids=[0,1,2]
 const bank=()=>({recent:[],vault:[],pages:[],trial:null,tool:null,won:0,lost:0,reads:0})
 function create(){
  return {n:0,serial:0,lex:[],mode:0,banks:[bank(),bank()],links:[-1,-1,-1],uses:0,hit:0,total:0}
 }
 // A word partitions observations. Its referents are fitted separately.
 const grammar=[]
 for(const i of ids){
  grammar.push([0,i,i])
  for(let j=i+1;j<3;j++)for(let op=1;op<=5;op++)grammar.push([op,i,j])
 }
 function word([op,i,j],x){
  const a=Array.isArray(i)?word(i,x):x[i],b=x[j]
  return [a,(a+b)%3,(a-b+3)%3,Math.min(a,b),Math.max(a,b),a*b%3][op]
 }
 const predict=(tool,x)=>tool?tool.map[word(tool.code,x)]:-1
 function fit(m,b){
  const rows=b.recent.concat(b.vault.filter(r=>!b.recent.some(t=>t.n===r.n)))
  if(rows.length<5)return []
  const list=[]
  // Only proven words may be nested. Keep at most one level of reuse.
  const programs=grammar.slice()
  for(const {code} of m.lex)for(const j of ids){
   if(code.slice(1).includes(j))continue
   for(let op=1;op<=5;op++)programs.push([op,code,j])
  }
  for(const code of programs){
   const table=ids.map(()=>[0,0,0])
   for(const r of rows)table[word(code,r.x)][r.y]++
   const map=table.map(a=>Math.max(...a)?a.indexOf(Math.max(...a)):-1)
   if(new Set(map).size<2)continue
   const score=table.reduce((sum,row)=>sum+Math.max(...row),0)
   list.push({code,map,score})
  }
  return list.sort((a,b)=>b.score-a.score)
 }
 function propose(m,b){
  const [t]=fit(m,b)
  if(t)b.trial={...t,id:++m.serial,ok:0,n:0}
 }
 function switchBank(m,replay=true){
  m.mode^=1
  const b=m.banks[m.mode]
  // Working hypotheses expire out of habitat. Reconstruct from episodes.
  b.recent=[];b.tool=b.trial=null
  if(!replay)b.vault=[]
  b.reads+=b.vault.length
  propose(m,b)
 }
 function choose(m,options,gap){
  const b=m.banks[m.mode],tool=b.tool
  const candidates=fit(m,b),best=candidates.filter(t=>t.score===candidates[0].score)
  const explored=b.recent.concat(b.vault)
  const curiosity=options.map(x=>{
   const disagree=new Set(best.map(t=>predict(t,x))).size
   return disagree-Number(explored.some(r=>r.x.join()===x.join()))
  })
  // No assigned token/commodity correspondence. Learn it from a drop.
  const values=m.links.map(k=>k<0?0:gap[k])
  const wanted=Math.max(...values)>0?values.indexOf(Math.max(...values)):-1
  const preds=options.map(x=>predict(tool,x))
  const seek=tool&&m.n%7!==0&&wanted>=0
  const scores=preds.map((y,i)=>curiosity[i]+(seek?(values[y]||0)*8:0))
  const pick=scores.indexOf(Math.max(...scores))
  return {pick,goal:seek?preds[pick]:-1,preds,used:!!seek&&values[preds[pick]]>0,tool:tool?.id||0}
 }
 function remember(b,r){
  b.recent.push(r)
  if(b.recent.length>12)b.recent.shift()
  // Rehearse distinct cases per observed output, retaining counterexamples.
  const same=b.vault.filter(t=>t.y===r.y)
  let old=same.find(t=>t.x.join()===r.x.join())
  if(!old&&same.length>=8)old=same.find(t=>t.pred<0||t.pred===t.y)||same[0]
  if(old)b.vault.splice(b.vault.indexOf(old),1)
  b.vault.push(r)
  // Separate evidence budgets keep a long run of hits from erasing failures.
  const kind=r.change?3:r.pred<0?0:r.pred===r.y?1:2
  const group=b.pages.filter(t=>t.kind===kind)
  if(group.length>=6)b.pages.splice(b.pages.indexOf(group[1]),1)
  b.pages.push({...r,kind})
 }
 function learn(m,x,y,before,after,plan,manual=false){
  const b=m.banks[m.mode],t=b.tool||b.trial
  const k=before.findIndex((v,i)=>after[i]<v)
  const r={n:++m.n,x,y,pred:predict(t,x),id:t?.id||0,code:t?.code,map:t?.map,
   goal:plan.goal,manual,used:!manual&&plan.used,change:0,k}
  if(k>=0){
   r.drop=[before[k],after[k]]
   if(m.links[y]!==k){m.links[y]=k;r.change=3}
  }
  if(r.used)m.uses++
  if(t){
   t.n++
   const ok=+(r.pred===y)
   t.ok+=ok
   if(b.tool){
    m.hit+=ok;m.total++
    t.window.push(ok)
    if(t.window.length>5)t.window.shift()
    if(t.window.filter(v=>!v).length>=3){
     b.tool=null;b.lost++;r.change=-2
    }
   }else if(t.n>=4){
    if(t.ok>=3&&!t.map.includes(-1)){
     b.tool={...t,window:[]};b.won++;r.change=1
     if(t.code[0]&&!Array.isArray(t.code[1])&&!m.lex.some(v=>v.code.join()===t.code.join())){
      m.lex.push({code:t.code,id:t.id})
      if(m.lex.length>4)m.lex.shift()
     }
    }else{b.lost++;r.change=-1}
    b.trial=null
   }
   r.test=[t.ok,t.n]
  }
  remember(b,r)
  if(!b.trial&&!b.tool)propose(m,b)
  return r
 }
 return {create,switchBank,choose,learn,word,predict}
})()
if(typeof module!=='undefined')module.exports=Induction
