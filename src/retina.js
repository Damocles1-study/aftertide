// A contact-trained, shared convolution over raw RGBA pixels.
// scan() cannot access the world, sprite list, camera position or collision geometry.
const Retina=(()=>{
 const size=96,unit=10,mid=size/2,offsets=[]
 for(const y of [-8,-5,-2,0,2,5,8])for(const x of [-5,-2,0,2,5])offsets.push((y*size+x)*4)
 const length=offsets.length*3+1
 function create(seed){
  return {seed:(seed^2038846)>>>0,frames:0,hits:[0,0,0],filters:Array.from({length:3},()=>Array(length).fill(0))}
 }
 function rand(m){m.seed=(Math.imul(m.seed,1664525)+1013904223)>>>0;return m.seed/4294967296}
 function patch(data,x,y,a){
  const q=(x+y*size)*4
  let j=0
  for(let k=0;k<offsets.length;k++){
   const t=q+offsets[k]
   a[j++]=data[t]/255-.35;a[j++]=data[t+1]/255-.35;a[j++]=data[t+2]/255-.35
  }
  a[j]=1
 }
 function score(w,a){let z=0;for(let k=0;k<length;k++)z+=a[k]*w[k];return z}
 function scan(m,data){
  const [u,v,w]=m.filters,a=new Float32Array(length)
  const top=Array.from({length:3},()=>({x:48,y:48,z:-Infinity}))
  for(let y=8;y<88;y+=2)for(let x=6;x<90;x+=2){
   patch(data,x,y,a)
   let r=0,g=0,b=0
   for(let i=0;i<length;i++){const h=a[i];r+=h*u[i];g+=h*v[i];b+=h*w[i]}
   if(r>top[0].z)Object.assign(top[0],{x,y,z:r})
   if(g>top[1].z)Object.assign(top[1],{x,y,z:g})
   if(b>top[2].z)Object.assign(top[2],{x,y,z:b})
  }
  return top
 }
 // Uniform exploration and probes of the current maxima. Only a contacted
 // patch receives positive credit. No correct centre or desired action label.
 function learn(m,data,top,touch){
  const a=new Float32Array(length),positive=[[],[],[]]
  const rate=.11/Math.sqrt(1+m.frames/5000)
  function update(k,h,y){
   const w=m.filters[k],d=(y-1/(1+Math.exp(-score(w,h))))*rate
   for(let j=0;j<length;j++)w[j]+=d*h[j]
  }
  function probe(x,y){
   const hit=touch(x,y)
   patch(data,x,y,a)
   if(hit>=0){m.hits[hit]++;positive[hit].push(a.slice())}
   for(let k=0;k<3;k++)update(k,a,+(hit===k))
  }
  for(const p of top)probe(p.x,p.y)
  for(let i=0;i<112;i++)probe(6+Math.floor(rand(m)*84),8+Math.floor(rand(m)*80))
  for(let k=0;k<3;k++){
   const samples=positive[k]
   if(samples.length)for(let i=0;i<5;i++)update(k,samples[i%samples.length],1)
  }
  m.frames++
 }
 function point(o,origin){
  return {x:origin.x+(o.x+.5-mid)*unit,y:origin.y+(o.y+.5-mid)*unit}
 }
 function sight(top,origin,amber){
  return [point(top[amber?2:0],origin),point(top[1],origin)]
 }
 return {size,unit,mid,create,scan,learn,sight,rand}
})()
