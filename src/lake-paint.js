function lakePainter(canvas,s){
 const c=canvas.getContext('2d',{alpha:false}),{W,H,sites,docks,clamp,angle,dist}=Reach
 const sheet=cls=>{
  const el=document.createElement('div'),im=new Image()
  el.className=cls;scene.append(el);im.src=getComputedStyle(el).backgroundImage.slice(5,-2);el.remove()
  return im
 }
 // Tint the hostile echoes once so a captured villager stays easy to spot.
 const shades=new Map()
 function shadow(sheet){
  if(!sheet.naturalWidth||shades.has(sheet))return
  const b=document.createElement('canvas')
  b.width=sheet.width;b.height=sheet.height
  const g=b.getContext('2d');g.drawImage(sheet,0,0)
  g.globalCompositeOperation='source-atop';g.fillStyle='#4212356b';g.fillRect(0,0,b.width,b.height)
  shades.set(sheet,b)
 }
 const bg=new Image(),idle=sheet('actor'),pose=sheet('pose'),run=sheet('runner')
 bg.src='@reach@'
 const cream='#fff5d4',gold='#ffda7d',aqua='#79fff1',red='#ff5832',ink='#132829',tau=Math.PI*2
 const {p}=s
 let cut=null
 let w,h,zoom,x,y,shake=0,flash=0,rings=[],spark=[],labels=[],trails=[],wake=0
 const cx=a=>clamp(a.x-w/2,0,W-w),cy=a=>clamp(a.y-h*.56,0,H-h)
 function resize(){
  const z=Math.min(devicePixelRatio||1,1536/innerWidth,1024/innerHeight,1.5)
  canvas.width=Math.round(innerWidth*z);canvas.height=Math.round(innerHeight*z)
  zoom=Math.max(canvas.height/790,canvas.width/1680)
  if(innerHeight>innerWidth)zoom=canvas.width/790
  w=canvas.width/zoom;h=canvas.height/zoom;x=cx(p);y=cy(p)
 }
 function oval(x,y,rx,ry,color,l=0){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau)
  if(l){c.lineWidth=l;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function light(x,y,r,col){
  const g=c.createRadialGradient(x,y,1,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function text(msg,x,y,size,col=cream,back=false){
  c.font='800 '+size+'px "Songti SC",serif';c.textAlign='center';c.textBaseline='middle'
  if(back){
   const width=c.measureText(msg).width+27
   c.beginPath();c.roundRect(x-width/2,y-size*.85,width,size*1.7,6)
   c.fillStyle='#121f22e8';c.fill();c.strokeStyle='#fdd896ac';c.lineWidth=1.35;c.stroke()
  }else{c.strokeStyle='#191c1cda';c.lineWidth=4;c.lineJoin='round';c.strokeText(msg,x,y)}
  c.fillStyle=col;c.fillText(msg,x,y+1)
 }
 function fx(type,a,v){
  const {x,y}=a
  const col=type==='hurt'||type==='strike'?red:['gather','boom','dash','assist'].includes(type)?aqua:gold
  const ring=(r,d,t=type)=>rings.push({x,y,r,d,t,age:0,col,angle:v,combo:a.combo})
  const label=(msg,dy,size=29,d=.78)=>labels.push({x,y:y-dy,msg,col,size,d,age:0})
  if(type==='ghost'&&opts.motion)trails.push({x,y,dir:a.dir,age:0})
  if(type==='swing')ring(180,.245)
  if(type==='gather')ring(405,.45)
  if(type==='boom'){ring(415,.69);shake=10}
  if(type==='assist'){
   ring(305,.65)
   cut={i:v,t:0}
  }
  if(type==='link'){ring(440,.85);shake=8;label('合击',172,37)}
  if(type==='surge')rings.push({x,y,t:'surge',age:0,d:.46,r:a.size,col:['',aqua,red,'#e0aaff'][v]})
  if(type==='hurt'){label('−'+v,150,38);flash=.33;shake=9}
  if(type==='revive'){xReset();ring(145,.6)}
  if(type==='strike'&&v===1)ring(a.radius,.35)
  if(type==='strike'&&v===0)trails.push({x,y,dir:a.dir,age:0,r:a.aim})
  if(type==='hit'){label(v,112+Math.random()*26,v>=50?47:32);shake=Math.max(shake,3)}
  if(type==='fall'||type==='pearl'||type==='blink')ring(101,.4)
  if(type==='evade')label('瞬避 · 潮生',162,26,1.1)
  if(type==='rescue'||type==='win')ring(293,.84)
  if(!opts.motion||!['hit','fall','boom','rescue','assist','dash','blink','pearl','win','evade'].includes(type))return
  const power=['boom','rescue','win','assist'].includes(type)?1:.27
  for(let i=0;i<92*power;i++){
   const r=Math.random()*tau,v=(160+Math.random()*720)*power
   spark.push({x,y:y-48,dx:Math.cos(r)*v,dy:Math.sin(r)*v*.74-62,age:0,d:.28+Math.random()*.49,col:i%3?col:cream})
  }
 }
 function xReset(){x=cx(p);y=cy(p)}
 // Tapered brush crescent in local coordinates.
 function brush(r,a,len,width,col){
  c.beginPath();c.arc(0,0,r,a,a+len)
  for(let j=24;j>=0;j--){
   const t=j/24,d=r-width*Math.sin(Math.PI*t),v=a+t*len
   c.lineTo(d*Math.cos(v),d*Math.sin(v))
  }
  c.fillStyle=col;c.fill()
 }
 function whirl(x,y,r,a,col,heavy){
  c.save();c.translate(x,y);c.scale(1,.73)
  oval(0,0,r,r,col+'14')
  oval(0,0,r*.95,r*.95,col,2)
  if(heavy){
   oval(0,0,r*.68,r*.68,cream,2)
   oval(0,0,r*.73,r*.73,gold,3)
   for(let i=0;i<48;i++){
    c.rotate(tau/48);c.fillStyle=gold;c.fillRect(r*.69,-1,r*(i%4?.025:.11),3)
   }
  }
  for(let i=0;i<6;i++){
   c.rotate(tau/6)
   brush(r,a,1.47,r*.087,col+'c0')
   brush(r*1.02,a+.21,1.19,5,cream)
   brush(r*.88,a-.3,1.4,8,cream)
   if(heavy)brush(r*.54,a+.06,1.1,14,col)
  }
  c.restore()
 }
 function effect(e){
  const t=e.age/e.d,q=1-t
  c.save();c.globalAlpha=Math.min(1,q*1.9)
  if(e.t==='surge'){
   c.translate(e.x,e.y)
   for(let j=-2;j<=2;j++){
    const x=j*e.r*.29,h=(1-j*j*.13)*e.r*Math.sin(Math.PI*t)*1.65
    c.fillStyle=e.col;c.beginPath();c.moveTo(x-18,0);c.lineTo(x+j*15,-h);c.lineTo(x+18,0);c.fill()
   }
  }else if(e.t==='swing'){
   c.translate(e.x,e.y-53);c.rotate(e.angle);c.scale(1,e.combo===1?-1:1)
   const r=e.r*(.75+t*.34),a=-2.47+t*1.75
   brush(r,a,3.27,43,'#b72c12ae');brush(r,a+.14,3,19,gold);brush(r+4,a+.31,2.7,9,cream)
   brush(r-38,a-.3,3.6,6,cream)
  }else if(e.t==='wake'){
   oval(e.x,e.y,13+t*63,4+t*21,'#ecffedc2',2.6)
   oval(e.x,e.y,7+t*38,3+t*12,'#ffffff93',2)
  }else if(e.t!=='gather'){
   whirl(e.x,e.y-13,e.r*(1-q**4),t*2,e.col,e.r>300)
  }
  c.restore()
 }
 function warning(n){
  const f=1-n.cast/n.wind
  c.save();c.translate(n.x,n.y);c.fillStyle='#d31714a3';c.strokeStyle='#ffcc85';c.lineWidth=3
  if(n.move===1){
   oval(0,0,n.radius,n.radius,'#9c121282');oval(0,0,n.radius,n.radius,'#ff8457',4)
   oval(0,0,n.radius*f,n.radius*f,'#ed2b23ab')
  }else{
   c.rotate(n.aim)
   if(n.move===0){
    c.fillRect(-35,-60,336,120);c.strokeRect(-35,-60,336,120)
    c.fillStyle='#ff5835cb';c.fillRect(-35,-60,336*f,120)
   }else{
    const boss=n.type===3,count=boss?(n.hp<n.max*.5?18:12):3
    if(!boss)c.rotate(-.27)
    for(let j=0;j<count;j++){
     c.fillRect(12,-6,535,12);c.fillStyle='#ff572ba6';c.fillRect(12,-3,535*f,6)
     c.rotate(boss?tau/count:.27)
    }
   }
  }
  c.restore()
 }
 function sprite(im,k,x,y,dir,q,off=.54,hostile=false){
  if(!im.naturalWidth)return
  c.save();c.translate(x,y);c.scale(dir,1)
  const cols=im===idle?3:4,m=im.width/cols
  if(im===run){
   const [sx,sy,sw,sh,hip]=riverRunFrames[k],z=q/405
   c.drawImage(im,sx,sy,sw,sh,-hip*z,-sh*z,sw*z,sh*z)
  }else c.drawImage(hostile&&shades.get(im)||im,m*(k%cols)+5,m*Math.floor(k/cols)+4,m-10,m-10,-q*off,-q*.975,q,q)
  c.restore()
 }
 function actor(n){
  const me=n===p,friend=n===s.ally,captive=n.face!=null,enemy=!me&&!friend&&!captive
  const face=me?0:captive?n.face:friend?sites[n.i].face:[3,2,1,5][n.type]
  const q=me?151:n.elite?178:friend||captive?127:[122,149,126,203][n.type]
  const m=n.moving?Math.abs(Math.sin(n.step/15))*7:Math.sin(s.t*3+(n.id||0))*2
  oval(n.x,n.y,q*.395,q*.11,'#0d201a77')
  if(me||friend)oval(n.x,n.y,52,16,me?gold:aqua,3)
  if(captive||n.stun)light(n.x,n.y-65,103,captive?'#ff8d36bf':'#62ecffac')
  if(me){
   if(p.inv>0)oval(p.x,p.y-66,76,83,'#acffeff5',2)
   if(s.down)sprite(pose,5,p.x,p.y,p.dir,q)
   else if(p.burst||p.dash||p.pose)sprite(pose,p.burst?2:p.dash?6:p.frame,p.x,p.y,p.dir,169)
   else if(p.moving)sprite(run,Math.floor(p.step/18)%8,p.x,p.y,p.dir,134)
   else sprite(idle,0,p.x,p.y-m,p.dir,q,.67)
   return
  }
  const dir=captive?-1:n.dir,cast=n.pose||n.cast
  if(enemy){shadow(cast?pose:idle);oval(n.x,n.y,q*.38,q*.095,'#fa7444b0',2.5)}
  sprite(cast?pose:idle,cast?face+6:face,n.x+(n.flash?Math.sin(n.flash*58)*6:0),n.y-m,dir,q,.54,enemy)
  if(enemy){
   if(n.flash)light(n.x,n.y-62,80,'#fff4beea')
   const y=n.y-q-7
   c.fillStyle='#241916';c.fillRect(n.x-39,y,78,9)
   c.fillStyle='#ff6443';c.fillRect(n.x-37,y+2,74*n.hp/n.max,5)
   if(n.elite&&!n.cast&&!n.stun)text(['','霜钟','盐狱','镜火'][n.i],n.x,y-21,21,gold)
   if(n.stun&&!n.flash)text('定',n.x,y-19,21,aqua)
   else if(n.cast)text('！',n.x,y-21,31,'#ffaf65')
  }else if(captive){
   c.save();c.translate(n.x,n.y-55)
   for(let j=0;j<3;j++){
    c.rotate(1.047);oval(0,0,79,31,'#ff7533',4);oval(0,0,82,34,cream,1.6)
    const a=s.t*2;oval(79*Math.cos(a),31*Math.sin(a),5,5,cream)
   }
   c.restore();text('救援  ·  '+n.name,n.x,n.y-q-22,20,gold,true)
  }else text(sites[n.i].name,n.x,n.y-q-14,19,aqua)
 }
 function map(el,large){
  const ctx=el.getContext('2d'),r=el.width/W
  ctx.save();ctx.scale(r,r);ctx.fillStyle=ink;ctx.fillRect(0,0,W,H)
  if(bg.naturalWidth)ctx.drawImage(bg,0,0,W,H)
  ctx.fillStyle='#0b1b24'+(large?'40':'75');ctx.fillRect(0,0,W,H)
  function mark(a,color,name,shape=false){
   ctx.save();ctx.translate(a.x,a.y);ctx.fillStyle=color;ctx.strokeStyle='#171e21';ctx.lineWidth=large?12:34
   ctx.beginPath()
   const size=(large?50:106)*(name?1:.55)
   if(shape){ctx.rotate(.785);ctx.rect(-size*.8,-size*.8,1.6*size,1.6*size);ctx.rotate(-.785)}
   else ctx.arc(0,0,size,0,tau)
   ctx.stroke();ctx.fill()
   if(large&&name){
    ctx.textAlign='center';ctx.font='bold 114px "Songti SC",serif';ctx.lineWidth=32;ctx.lineJoin='round'
    ctx.strokeText(name,0,-91);ctx.fillStyle=cream;ctx.fillText(name,0,-91)
   }
   ctx.restore()
  }
  docks.forEach((a,i)=>mark(a,cream,Sea.ports[i].name,true))
  s.drops.forEach(a=>mark(a,aqua))
  sites.forEach((a,i)=>mark(a,s.cleared.includes(i)||s.won?'#7dafa1':i===4?red:gold,i===4?(s.won?'已平潮':s.cleared.length<4?'天衡台 · 封':'司潮使'):a.name+(s.cleared.includes(i)?' ✓':'')))
  if(large)s.enemies.filter(n=>Reach.awake(s,n)).forEach(a=>mark(a,red))
  ctx.lineWidth=large?12:28;ctx.strokeStyle='#ffffffb9';ctx.strokeRect(x,y,w,h)
  mark(p,'#ffffff','你')
  ctx.restore()
 }
 function paint(dt,path){
  const speed=1-Math.exp(-dt*11)
  x+=(cx(p)-x)*speed;y+=(cy(p)-y)*speed
  shake=opts.motion?Math.max(0,shake-dt*39):0;flash=Math.max(0,flash-dt)
  c.setTransform(zoom,0,0,zoom,0,0)
  c.fillStyle='#174d4c';c.fillRect(0,0,w,h)
  c.save();c.translate(-x+shake*Math.sin(s.t*149),-y+shake*Math.cos(s.t*122))
  if(bg.naturalWidth)c.drawImage(bg,0,0,W,H)
  const visible=a=>a.x>x-310&&a.y>y-320&&a.x<x+w+310&&a.y<y+h+330
  if(opts.motion)for(let j=0;j<94;j++){
   const u=(j*103.14+s.t*17)%(w+80)-40,v=(j*49.71)%(h+50)-20
   c.fillStyle='#e7fffe'+(Math.sin(j*8+s.t*3)>.6?'97':'2a')
   c.fillRect(x+u,y+v+Math.sin(j+s.t*2)*7,4+j%16,1.7)
  }
  if(path.length){
   c.beginPath();c.moveTo(p.x,p.y)
   for(const a of path)c.lineTo(a.x,a.y)
   c.setLineDash([6,12]);c.strokeStyle=cream;c.lineWidth=3;c.stroke();c.setLineDash([])
   const a=path[path.length-1];oval(a.x,a.y,30,14,gold,3)
  }
  docks.forEach((a,i)=>{if(visible(a)&&a.y-y<h+35){
   whirl(a.x,a.y,81,s.t*.9,gold);text('渡口  ·  '+Sea.ports[i].name,a.x,a.y-88,23,gold,true)
  }})
  for(const a of s.drops)if(visible(a)){
   const u=a.y-35+Math.sin(s.t*3)*9
   light(a.x,u,67,'#5af9ed');oval(a.x,u,13,13,aqua);oval(a.x,u,21,21,cream,2);text('珠',a.x,u-49,21)
  }
  if(s.cleared.length<4&&visible(sites[4]))text('天衡台   '+s.cleared.length+' / 4',sites[4].x,sites[4].y,26,gold,true)
  const actors=s.enemies.filter(n=>Reach.awake(s,n)&&visible(n))
  for(const a of s.hazards){
   oval(a.x,a.y,a.size,a.size,'#931c23a0')
   oval(a.x,a.y,a.size,a.size,'#ffd692',3)
   oval(a.x,a.y,a.size*(1-a.time/a.duration),a.size*(1-a.time/a.duration),'#ff6231a7')
   text(['','霜','盐','镜'][a.kind],a.x,a.y,26)
  }
  for(const n of actors)if(n.cast)warning(n)
  if(s.ally)actors.push(s.ally)
  actors.push(p,...sites.filter((a,i)=>i<4&&!s.cleared.includes(i)&&visible(a)))
  wake-=dt
  if(wake<=0){
   wake=.086
   for(const n of actors)if(n.moving)rings.push({x:n.x,y:n.y,d:.46,t:'wake',age:0})
  }
  if(p.burst)whirl(p.x,p.y,405*(.5+p.burst),-s.t*5,aqua,true)
  rings=rings.filter(e=>(e.age+=dt)<e.d)
  for(const e of rings)if(e.t!=='swing')effect(e)
  trails=trails.filter(e=>(e.age+=dt)<.24)
  for(const e of trails){
   c.save();c.globalAlpha=.67*(1-e.age/.24)
   if(e.r==null)sprite(pose,6,e.x,e.y,e.dir,169)
   else{c.translate(e.x,e.y-38);c.rotate(e.r);brush(20,0,3,10,red);c.fillStyle='#ff7744';c.fillRect(-245,-6,255,13)}
   c.restore()
  }
  actors.sort((a,b)=>a.y-b.y).forEach(actor)
  for(const e of rings)if(e.t==='swing')effect(e)
  for(const a of s.shots){
   c.save();c.translate(a.x,a.y-42);c.rotate(a.r)
   const col=a.good?aqua:red
   light(0,0,45,col);oval(-17,0,37,12,col);oval(0,0,12,8,cream);c.restore()
  }
  spark=spark.filter(a=>(a.age+=dt)<a.d)
  for(const a of spark){
   a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=440*dt
   c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.dy,a.dx));c.globalAlpha=1-a.age/a.d
   oval(0,0,10,3,a.col);c.restore()
  }
  labels=labels.filter(a=>(a.age+=dt)<a.d)
  for(const a of labels)text(a.msg,a.x,a.y-a.age*99,a.size,a.col)
  c.restore()
  if(flash&&opts.motion){c.fillStyle='rgba(215,44,8,'+flash*.65+')';c.fillRect(0,0,w,h)}
  if(cut){
   cut.t+=dt
   const a=sites[cut.i]
   c.save()
   c.globalAlpha=clamp((1.36-cut.t)*4,0,1)
   c.translate(opts.motion?Math.min(0,cut.t*1870-290):0,h*.68)
   const g=c.createLinearGradient(0,0,330,0)
   g.addColorStop(0,'#041716f5');g.addColorStop(1,'#11272a00')
   c.fillStyle=g;c.fillRect(0,-109,330,114)
   sprite(pose,a.face+6,83,4,1,180)
   text(a.skill,218,-56,35,gold)
   c.restore()
   if(cut.t>=1.36)cut=null
  }
  const next=path.length?path[path.length-1]:Reach.goal(s)
  if((!s.won||path.length)&&dist(p,next)>355){
   const a=angle(p,next),u=clamp(p.x-x+Math.cos(a)*306,70,w-70),v=clamp(p.y-y+Math.sin(a)*261,165,h-122)
   c.save();c.translate(u,v);c.rotate(a)
   c.beginPath();c.moveTo(20,0);c.lineTo(-11,12);c.lineTo(-5,0);c.lineTo(-11,-12);c.closePath()
   c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.fillStyle=gold;c.fill();c.restore()
   text(Math.ceil(dist(p,next)/10)+' 丈',u,v+32,19)
  }
 }
 resize()
 function dispose(){
  for(const b of shades.values())b.width=0
  shades.clear()
  for(const image of [bg,idle,pose,run])image.removeAttribute('src')
 }
 return {resize,paint,map,fx,dispose,hero:'url('+idle.src+')',world:(u,v)=>({x:x+u*w/innerWidth,y:y+v*h/innerHeight})}
}
