// World physics only. Purposely separate from the hypothesis language.
const Shoal=(()=>{
 function mix(n){
  n=Math.imul(n^(n>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return (n^(n>>>16))>>>0
 }
 function options(seed,n,mode){
  let z=mix(seed+Math.imul(n,127)+mode)
  const list=[]
  while(list.length<3){
   z=mix(z+1)
   const x=[z%3,Math.floor(z/3)%3,Math.floor(z/9)%3]
   if(!list.some(a=>a.join()===x.join()))list.push(x)
  }
  return list
 }
 function open(seed,n,mode,x){
  const key=mix(seed),i=key%3,j=(i+1)%3
  const noise=mix(seed^Math.imul(n+1,312537))%19===0?1:0
  const day=x[i]+(1+((key>>>6)&1))*x[j]
  const extra=mode?(1+((key>>>7)&1))*x[(i+2)%3]:0
  return (day+extra+(key>>>8)+mode+noise)%3
 }
 function gaps(root){
  return [0,1,2].map(k=>[0,1,2,3].reduce((v,i)=>v+Town.shortage(Sea.city(root,i),k),0))
 }
 function harvest(root,bed,y){
  if(++bed.pieces[y]<4)return -1
  bed.pieces[y]=0
  const k=(y+(mix(bed.seed+43)%3))%3
  const port=[0,1,2,3].sort((a,b)=>Town.shortage(Sea.city(root,b),k)-Town.shortage(Sea.city(root,a),k))[0]
  const city=Sea.city(root,port)
  if(!Town.shortage(city,k)){
   const p=root.sea.expedition.p
   p.energy=Math.min(100,p.energy+12)
   return -2
  }
  city.store[k]++;bed.sent++
  Town.report(city,'白鹭从漂蚌中凑齐了一份'+Town.goods[k]+'，已送入义仓。',true)
  return port
 }
 return {options,open,gaps,harvest,mix}
})()
if(typeof module!=='undefined')module.exports=Shoal
