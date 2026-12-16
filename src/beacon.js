// Directed, layered shipping networks. Only the environment owns the labels.
// Pilot sees crops, posted repairs and public endpoints, never hidden depths.
const Beacon=(()=>{
 const chapters=[
  ['雾渡','第一盏灯','flow',3,1,'11110111100','断网第七夜，三船米困在湖上。阿汐留下的巡航机「白鹭」刚刚醒来，连一盏灯也认不出了。','米船靠岸。孩子们在空米袋上画了三道杠。白鹭第一次知道，灯亮几道，就能过几船。'],
  ['沉钟寺','雪夜药船','flow',5,2,'22211221200','山寺急需五船药。试着把航道拓宽。若只修上游，船可能全挤在下一座闸前。','净尘把钟敲了五遍。最后一船药进了山门，白鹭却带回两张盖着同一座闸印的船票。'],
  ['白盐港','一桥两岸','edge',3,2,'21221002211','盐风吹断了缆绳。三队工匠要走不同的水道。再宽的水道也只能算一条。','三队人都到了。石匠说，两队虽然没走同一条河，却在同一座亭子里避过雨。'],
  ['无面市','灯市失声','vertex',2,1,'11010011011','中转站一旦断电，经过它的船都得停下。两支维修队约好，沿途绝不共用一站。','绛衣点亮第二排灯。白鹭从一座荒废的中继站里听见了阿汐的声音。'],
  ['天衡台','把灯留给后来的人','vertex',3,3,'22100212011','最后的广播快没电了。请让三支船队各走自己的中转站，把四港的航图送到高台。','高台没有发号施令。它把学会的灯语发回四港。从今往后，哪怕高台沉入水底，每个渡口也懂得带人回家。']
 ]
 const modes={flow:'载运量',edge:'边不交',vertex:'点不交'}
 const names=['起航','苇洲','栖霞','南浦','北堰','潮亭','月湾','抵港']
 const links=[[0,1],[0,2],[0,3],[1,4],[2,5],[3,6],[4,7],[5,7],[6,7],[1,5],[2,6]]
 const rng=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 function level(n){
  const [port,title,mode,target,budget,layout,story,end]=chapters[n%5]
  let depths=Array.from(layout,Number)
  const edges=links.map((p,i)=>n%2&&i>=9?[p[0]+1,p[1]-1]:p)
  if(n===3)edges[10]=[4,5]
  if(n>=5){
   const r=rng(Math.imul(n+701,234973))
   // Start with a feasible network. Remove one unit at a time while
   // retaining a certificate that <= budget distinct repairs can restore it.
   const full=edges.map(()=>1+Math.floor(r()*2))
   for(let i=0;i<9;i++)full[i]=2
   const order=edges.map((_,i)=>i)
   for(let i=10;i>0;i--){
    const j=Math.floor(r()*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
   }
   for(const i of order){
    while(full[i]){
     full[i]--
     if(solve(edges,full,mode).value<target){full[i]++;break}
    }
   }
   depths=full.slice()
   for(const i of order.filter(i=>full[i]).slice(0,budget))depths[i]--
   for(const i of order)if(!full[i]&&r()<.55){
    depths[i]=1
    if(solve(edges,depths,mode).value>=target)depths[i]=0
   }
   const weather=['折光','夜雾','逆照','风雨','白浪'][n%5]
   return {port,title:port+' · '+weather,mode,target,budget,depths,edges,n,
    story:'新一批浮标已经漂入远海。'+weather+'改变了镜头中的灯光。检查白鹭的判断，把补给送往'+port+'。',
    end:'白鹭把这次的测深记录写进了航行志。另一批求援信号正从远海传来。'}
  }
  return {port,title,mode,target,budget,depths,edges,story,end,n}
 }
 // Edmonds-Karp with paired reverse arcs. Split only intermediate vertices.
 function solve(edges,caps,mode){
  const split=mode==='vertex',t=7,N=split?14:8,adj=Array.from({length:N},()=>[])
  const originals=[]
  function add(a,b,c,id,node){
   const f={a,b,c,left:c,id,node,rev:adj[b].length}
   adj[a].push(f);adj[b].push({a:b,b:a,left:0,rev:adj[a].length-1})
   originals.push(f)
  }
  if(split)for(let i=1;i<7;i++)add(i,i+7,1,-1,i)
  edges.forEach(([u,v],i)=>{
   if(caps[i]>0)add(split&&u?u+7:u,v,mode==='flow'?caps[i]:split?8:1,i,0)
  })
  let value=0,prev
  for(;;){
   prev=Array(N).fill(null);prev[0]=true
   const q=[0]
   for(const u of q)for(const f of adj[u])if(f.left&&!prev[f.b]){prev[f.b]=f;q.push(f.b)}
   if(!prev[t])break
   let d=Infinity
   for(let i=t;i;i=prev[i].a)d=Math.min(d,prev[i].left)
   for(let i=t;i;i=prev[i].a){
    const f=prev[i];f.left-=d;adj[i][f.rev].left+=d
   }
   value+=d
  }
  const cut=[],nodes=[],used=edges.map(()=>0)
  let cost=0
  for(const f of originals){
   if(f.id>=0)used[f.id]=f.c-f.left
   if(prev[f.a]&&!prev[f.b]){
    cost+=f.c
    if(f.node)nodes.push(f.node);else cut.push(f.id)
   }
  }
  // Decompose integral flow for animation. All original arcs form a DAG.
  const paths=[],rest=used.slice()
  for(let j=0;j<value;j++){
   let u=0,path=[]
   while(u!==t){
    const i=edges.findIndex(([a],i)=>u===a&&rest[i])
    rest[i]--;path.push(i);u=edges[i][1]
   }
   paths.push(path)
  }
  return {value,cost,cut,nodes,used,paths}
 }
 // A 12x12 single-channel buoy camera. The displayed intensity grid is the input.
 function crop(label,seed,fog){
  const r=rng(seed),dx=Math.floor(r()*3)-1,dy=Math.floor(r()*3)-1
  const x=[]
  const storm=fog>5,glare=rng(seed+459)()
  const band=seed%10
  for(let j=0;j<12;j++)for(let i=0;i<12;i++){
   const a=i-dx,b=j-dy
   const lit=label===0?Math.abs(a-b)<2&&a>=2&&a<=9:
     a>=2&&a<=9&&(label===1?(b===5||b===6):[3,4,7,8].includes(b))
   const noise=.17+.08*Math.min(fog,5)
   const light=storm&&Math.abs(i-band)<2?.30:0
   const signal=(lit?(storm?.45+.23*glare:.82):.02)+light+r()*noise
   x.push(Math.round(255*Math.min(1,signal))/255)
  }
  return x
 }
 function pictures(l){
  return l.depths.map((d,i)=>crop(d,(l.n+1)*7919+i*124951,Math.min(l.n,6)))
 }
 const H=16,D=144
 const patch=Array.from({length:D},(_,i)=>Math.floor(i/48)*3+Math.floor(i%12/4))
 const local=patch.map((_,i)=>Math.floor(i/12)%4*4+i%4)
 // A shared learned query, nine 4x4 keys, and positional biases.
 // Softmax attention gates the pixels before the dense classifier.
 function attend(q,input){
  const z=q.slice(16)
  for(let i=0;i<D;i++)z[patch[i]]+=q[local[i]]*input[i]/4
  const max=Math.max(...z),weights=z.map(y=>Math.exp(y-max))
  const sum=weights.reduce((a,b)=>a+b)
  const alpha=weights.map(y=>y/sum)
  return {alpha,x:input.map((v,i)=>v*alpha[patch[i]]*9)}
 }
 function create(){
  const r=rng(81823),rand=n=>Array.from({length:n},()=>.25*(r()-.5))
  return {n:0,tries:0,done:false,fix:[],flags:[false,false,false,false],
   net:{w:rand(H*(D+1)),v:rand(3*(H+1)),q:Array(25).fill(0),samples:0},log:[]}
 }
 function see(net,input,teacher){
  const q=net.q??=Array(25).fill(0)
  const {alpha,x}=attend(q,input)
  const {w,v}=net,h=[],p=[]
  for(let j=0;j<H;j++){
   let offset=j*(D+1),z=w[offset+D]
   for(let i=0;i<D;i++)z+=w[offset+i]*x[i]
   h.push(Math.tanh(z))
  }
  for(let k=0;k<3;k++){
   let offset=k*(H+1),z=v[offset+H]
   for(let j=0;j<H;j++)z+=h[j]*v[offset+j]
   p.push(Math.exp(z))
  }
  const sum=p[0]+p[1]+p[2]
  for(let k=0;k<3;k++)p[k]/=sum
  if(teacher!=null){
   const grad=Array(H).fill(0),rate=.038
   for(let k=0;k<3;k++){
    const e=p[k]-(k===teacher?1:0),off=k*(H+1)
    for(let j=0;j<H;j++){
     grad[j]+=e*v[off+j];v[off+j]-=rate*e*h[j]
    }
    v[off+H]-=rate*e
   }
   const da=Array(9).fill(0)
   for(let j=0;j<H;j++){
    const e=rate*grad[j]*(1-h[j]*h[j]),off=j*(D+1)
    for(let i=0;i<D;i++){
     da[patch[i]]+=e*w[off+i]*input[i]*9
     w[off+i]-=e*x[i]
    }
    w[off+D]-=e
   }
   const avg=da.reduce((a,g,j)=>a+g*alpha[j],0)
   const dz=da.map((g,j)=>alpha[j]*(g-avg))
   for(let j=0;j<9;j++)q[16+j]-=dz[j]
   for(let i=0;i<D;i++)q[local[i]]-=dz[patch[i]]*input[i]/4
   net.samples++
  }
  return {label:p.indexOf(Math.max(...p)),p,alpha}
 }
 function study(net,l,feedback=false){
  // Synthetic replay is generated on demand. Survey labels arrive after a trial.
  const pics=pictures(l)
  for(let i=0;i<96;i++){
   const n=net.samples
   if(feedback&&i%3===0){
    const j=(i/3)%pics.length
    see(net,pics[j],l.depths[j])
   }else {
    const y=feedback?Math.floor(i/3)%3:n%3
    see(net,crop(y,(n+1)*715517,Math.min(l.n+1,6)),y)
   }
  }
 }
 function score(net,fog=5){
  let hits=0
  for(let i=0;i<90;i++)hits+=see(net,crop(i%3,0x719c55+i*90671,fog)).label===i%3
  return hits
 }
 const apply=(caps,fix)=>caps.map((x,i)=>x+Number(fix.includes(i)))
 function trial(state,l,pred){
  const caps=apply(l.depths,state.fix)
  // Commit to routes before the survey. A misread cannot be silently
  // rerouted by the ground-truth solver. After returning, humans can
  // dispatch from the survey.
  const chart=state.known?caps:apply(pred,state.fix)
  const planned=solve(l.edges,chart,l.mode)
  const left=caps.slice(),arrived=[]
  for(const path of planned.paths){
   if(path.some(i=>!left[i]))continue
   path.forEach(i=>left[i]--)
   arrived.push(path)
  }
  const hits=pred.filter((x,i)=>x===l.depths[i]).length
  state.tries++
  const win=arrived.length>=l.target
  const row={n:l.n,value:arrived.length,hits,fix:state.fix.slice(),win}
  state.log.unshift(row);state.log.length=Math.min(12,state.log.length)
  study(state.net,l,true)
  state.done=win
  return row
 }
 return {level,solve,pictures,see,study,score,create,apply,trial,modes,names}
})()
if(typeof module!=='undefined')module.exports=Beacon
