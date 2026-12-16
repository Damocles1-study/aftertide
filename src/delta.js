// A west-to-south canal lock at each crossing. The two canals are separate
// levels until the turn is open. A row and a column can each serve one boat.
const Delta=(()=>{
 const xs=[1670,2050,2430],ys=[1010,1340,1670],west=1270,south=1990
 const cells=Array.from({length:9},(_,id)=>({id,x:xs[id%3],y:ys[Math.floor(id/3)]}))
 const layouts=[
  [[0,3],[],2],[[1,2,7],[4,6],2],[[2,5,8],[0,4,6],2]
 ]
 function create(wave=0,round=1){
  const [fixed,ruined,planks]=layouts[wave]
  const perm=i=>3*((Math.floor(i/3)+round-1)%3)+(i+2*(round-1))%3
  const d={wave,planks,fixed:fixed.map(perm),ruined:ruined.map(perm),built:[],boats:[],timer:0,marks:[],retry:0}
  d.route=routes(d)
  return d
 }
 function routes(d){
  // Augmenting paths on the bipartite graph of usable north/south turns.
  const col=[-1,-1,-1],open=[...d.fixed,...d.built]
  function push(row,seen){
   for(let j=0;j<3;j++){
    if(seen[j]||!open.includes(row*3+j))continue
    seen[j]=true
    if(col[j]<0||push(col[j],seen)){col[j]=row;return true}
   }
   return false
  }
  for(let row=0;row<3;row++)push(row,[])
  return col.map((row,j)=>row*3+j).filter(i=>i>=0)
 }
 // An independent witness for this six-vertex separator. Closing a row
 // removes its west source edge. Closing a column removes its south exit.
 function surviving(d,mask){
  return [...d.fixed,...d.built].filter(i=>!(mask&(1<<Math.floor(i/3)|1<<(3+i%3))))
 }
 function cut(d){
  let best=63
  const cost=m=>m.toString(2).split('1').length-1
  for(let m=0;m<64;m++)if(cost(m)<cost(best)&&!surviving(d,m).length)best=m
  return best
 }
 const near=(p,o,r)=>Math.hypot(p.x-o.x,p.y-o.y)<r
 const close=p=>cells.find(o=>near(o,p,123))
 function use(d,p){
  if(d.boats.length||d.retry)return '船队已出发'
  const g=close(p)
  if(!g)return '靠近金色闸门再按 E'
  const i=g.id
  if(d.fixed.includes(i))return '这座老闸常开，不能拆除'
  if(d.ruined.includes(i))return '石闸已毁，换一座闸'
  if(d.built.includes(i))d.built.splice(d.built.indexOf(i),1)
  else if(d.built.length<d.planks)d.built.push(i)
  else return '没有木料了 · 到青色闸按 E 收回'
  const n=d.route.length
  d.route=routes(d)
  if(d.route.length===3){
   d.timer=0;d.alarm=2.2
   d.boats=d.route.map(i=>({x:west,y:cells[i].y,a:0,i,hp:100,ward:0}))
   return '三路通航！靠近红圈内的商船，按 Q 护航'
  }
  if(d.route.length===n)return '仍有船共用出水口 · 每行每列各通一闸'
  return '可并行 '+d.route.length+' 艘 · 每行每列各通一闸'
 }
 function step(d,p,dt,emit){
  if(d.retry>0){
   d.retry=Math.max(0,d.retry-dt)
   if(!d.retry){d.built=[];d.route=routes(d)}
   return false
  }
  if(!d.boats.length)return false
  d.timer+=dt;d.alarm-=dt
  for(const b of d.boats){
   const cell=cells[b.i]
   b.ward=near(b,p,340)&&p.ward?3:Math.max(0,b.ward-dt)
   if(b.x<cell.x)b.x=Math.min(b.x+dt*108,cell.x)
   else{b.a=Math.PI*.5;b.y=Math.min(south,b.y+dt*108)}
  }
  const moving=d.boats.filter(b=>b.y<south)
  if(d.alarm<=0&&moving.length){
   const b=moving.reduce((a,b)=>cells[b.i].x-b.x+south-b.y>cells[a.i].x-a.x+south-a.y?b:a)
   d.marks.push({i:b.i,t:3.2})
   d.alarm=5.2-.83*d.wave
   emit('warning',b)
  }
  d.marks=d.marks.filter(m=>{
   const b=d.boats.find(b=>b.i===m.i)
   if(b.y>=south)return false
   if((m.t-=dt)>0)return true
   if(b.ward||near(b,p,126)){
    emit('guard',b);p.energy=Math.min(100,p.energy+24)
   }else{b.hp-=55;emit('strike',b)}
   return false
  })
  if(d.boats.some(b=>b.hp<=0)){
   d.boats=[];d.retry=2.4;d.marks=[];emit('retreat',p)
  }
  return !moving.length
 }
 return {create,step,use,routes,surviving,cut,close,near,cells,xs,ys,west,south}
})()
if(typeof module!=='undefined')module.exports=Delta
