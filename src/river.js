const riverRunFrames=[[8,13,461,393,259],[466,33,398,395,253],[900,24,410,403,255],[1352,19,407,409,254],
 [10,458,475,390,260],[472,469,400,402,251],[904,467,412,407,250],[1353,462,409,408,250]]
// Canvas renderer. Stage artwork and character sheets are shared with the original game.
function riverPainter(canvas,s){
 const c=canvas.getContext('2d',{alpha:false}),{clamp}=Flow
 const ink='#231f20',cream='#fff2cc',red='#c9341c',gold='#f5bb53'
 let W,H,F,scale,cam,shake=0,lastStage=-1,flash=0,parts=[],ghosts=[],ghostTimer=0
 const atlas={}
 function asset(id,selector){
  const el=document.createElement('div')
  el.className=selector;canvas.parentNode.append(el)
  const url=getComputedStyle(el).backgroundImage
  const image=new Image()
  image.src=url.slice(5,-2);el.remove()
  atlas[id]=image
 }
 asset('idle','actor');asset('action','pose');asset('run','runner')
 function resize(){
  const ratio=innerWidth/innerHeight
  W=clamp(675*ratio,820,1680);H=W/ratio;F=Math.min(H*.785,H*.56+159)
  scale=Math.min(devicePixelRatio||1,1.5,1536/innerWidth,1024/innerHeight)*innerWidth/W
  canvas.width=Math.round(scale*W);canvas.height=Math.round(scale*H)
 }
 function burst(e){
  const {x,y,type,value}=e
  if(type==='stage'||type==='revive'){parts=[];ghosts=[];cam=undefined;flash=shake=ghostTimer=0;return}
  if(type==='hurt'){flash=.32;shake=9}
  if(type==='hit')shake=value>=7?7:3
  if(type==='arena'||type==='win')shake=10
  const col=['hurt','cast','death'].includes(type)?red:['magic','evade','dash','heal'].includes(type)?'#80f5ed':gold
  if(['magic','pick','jump','land','trace','evade','break','win','cast','heal'].includes(type))
   parts.push({shape:'ring',type,x,y,col,t:0,d:type==='magic'?.58:.38})
  if(!opts.motion)return
  if(['warn','strike'].includes(type))return
  for(let i=0;i<(type==='magic'||type==='win'?56:type==='land'||type==='pick'?6:16);i++){
   let a=Math.random()*6.28,v=80+Math.random()*(type==='magic'?920:330)
   parts.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),col:i%3?col:cream,t:0,d:.23+Math.random()*.34})
  }
 }
 function path(points,color,width=0){
  c.beginPath();c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function ellipse(x,y,w,h,color,line=0){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI)
  if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function glow(x,y,r,rgb){
  const a=c.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,'rgba('+rgb+',.87)');a.addColorStop(1,'rgba('+rgb+',0)')
  rect(x-r,y-r,r*2,r*2,a)
 }
 function letter(str,x,y,size,color=cream){
  c.textAlign='center';c.font='bold '+size+'px "Songti SC",serif'
  c.lineWidth=4;c.strokeStyle='#1a1716bf';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
 }
 function scroll(dt){
  const end=Flow.target(s)
  let goal=clamp(s.p.x-W*.32,0,end+1410-W)
  if(Flow.arena(s))goal=end+515-W*.5+clamp((s.p.x-end-515)*.7,-Math.max(0,(1180-W)*.5),Math.max(0,(1180-W)*.5))
  cam=cam==null?goal:cam+(goal-cam)*(1-Math.exp(-dt*8))
 }
 function background(){
  let t=s.t
  if(lastStage!==s.stage){
   lastStage=s.stage;canvas.parentNode.className='river stage'+s.stage
   const img=new Image()
   img.src=getComputedStyle(canvas.parentNode.querySelector('.vista')).backgroundImage.slice(5,-2)
   atlas.sky=img
  }
  const bg=atlas.sky,w=Math.max(W*1.18,1.85*H),h=Math.max(H,w*.48)
  rect(0,0,W,H,'#fbe6bf')
  if(bg.naturalWidth){
   const sh=bg.height/(s.stage?2:1),sy=s.stage&&s.stage%2===0?sh:0
   const ratio=clamp(cam/(Flow.target(s)+1400-W),0,1)
   c.drawImage(bg,0,sy+3,bg.width,sh-6,-(w-W)*(.5+(ratio-.5)*Math.min(.99,W/(w-W)*.26)),(H-h)*.5,w,h)
  }
  if(s.boss.awake)rect(0,0,W,H,'#a82a1c33')
  // Ripples and drifting snow, ash or lantern sparks.
  for(let i=0;i<90;i++){
   const x=((i*931+Math.sin(i+t)*23-cam*.12)%(W+140)+W+140)%(W+140)-70
   const y=F-54+(i*73)%(Math.max(90,H-F+54))
   rect(x,y,6+(i%27)*2,1.8,i%3?'#fff6d975':'#30180247')
   if(!opts.motion)continue
   const drift=s.stage>=3?-1:1
   const u=((i*361-t*(19+i%4*16)-cam*.34)%(W+80)+W+80)%(W+80)-40
   const v=((i*81+drift*t*(17+i%6*9))%H+H)%H
   if(s.stage===1)ellipse(u,v,2.5,2.5,'#fff7ede0')
   else if(s.stage>=3)rect(u,v,2.3,4,'#ffce74dc')
   else if(i%3===0)path([[u,v],[u+10,v+Math.sin(i+t)*6],[u+4,v+3]],i%2?'#a42417bd':'#40301e91')
  }
 }
 function lamp(x,y,a=1){
  c.save();c.translate(x,y);c.scale(a,a)
  c.rotate(Math.sin(s.t*2+x)*.087)
  rect(-1,0,2,19,ink);glow(0,40,58,'255,137,44')
  ellipse(0,40,19,24,'#601f19');ellipse(0,40,17,22,'#d44218')
  ellipse(0,40,11,21,'#ff8033');ellipse(0,40,5,21,'#ffc468')
  for(let i=-2;i<=2;i++)rect(-16,39+i*7,32,1,'#6c21188c')
  rect(-10,15,20,5,ink);rect(-10,61,20,4,ink);rect(-3,65,6,19,red);c.restore()
 }
 function bridge(f){
  const x=f.x,y=F-f.y,w=f.w
  const stone=s.stage===1||s.stage===4
  const dark=stone?'#1b252c':'#302322',light=stone?'#acada3':'#ba8756'
  c.save();c.translate(x,y)
  if(!f.y){
   for(let i=32;i<w-15;i+=198){
    if(i+x<cam-170||i+x>cam+W+100)continue
    path([[i-13,25],[i+13,25],[i+10,136],[i-10,145]],dark)
    rect(i-9,40,3,84,light)
    path([[i,85],[i+62,21],[i+78,22],[i+6,102]],dark)
    path([[i-5,86],[i+57,24]],light,2)
    for(let j=0;j<4;j++)rect(i-13,55+j*4,26,2,'#896843')
    if(i+199<w){
     c.beginPath();c.moveTo(i,-48);c.quadraticCurveTo(i+100,-13,i+198,-48);c.lineWidth=3;c.strokeStyle=dark;c.stroke()
    }
    rect(i-7,-60,14,63,dark);rect(i-4,-57,2,51,light);rect(i-10,-63,20,6,dark)
    rect(i-8,-49,16,5,'#9c3019')
    if((i-32)%792===0){
     rect(i-7,-184,13,145,dark);rect(i-4,-179,2,124,light)
     path([[i-19,-166],[i+66,-178],[i+60,-168],[i-19,-158]],dark)
     path([[i,-124],[i+39,-173]],dark,5)
     lamp(i+47,-172,.92)
     for(let j=0;j<4;j++)rect(i-8,-160+4*j,16,2,red)
    }
   }
  }
  rect(0,0,w,28,dark);rect(0,4,w,2,light);rect(0,22,w,1.6,light)
  for(let i=0;i<w;i+=72){
   if(i+x<cam-100||i+x>cam+W+50)continue
   const v=Math.min(70,w-i)
   rect(i,-4,v,7,light);rect(i,-4,v,1.8,cream)
   rect(i,7,2,14,light)
   for(let j=0;j<7;j++)rect(i+((j*73+i)%29),8+j*2,Math.min(v,12+(j*101+i)%30),1,'#d6b37f62')
  }
  if(f.y)for(const i of [23,w-23]){rect(i,0,6,40,red);rect(i-3,14,12,4,gold);rect(i,40,2,10,red)}
  c.restore()
 }
 function treasure(d){
  const x=d.x,y=F-d.y+Math.sin(s.t*4+x)*4,r=d.type==='spark'?12:22
  const color=d.type==='heal'?'#3aa197':d.type==='trace'?red:'#cf7b19'
  glow(x,y,r*2.8,'255,196,56')
  ellipse(x,y,r,r,'#fff6cb');ellipse(x,y,r,r,'#622e10',1.6)
  ellipse(x,y,r-2,r-2,color,2)
  if(r>12)letter(d.type==='trace'?'忆':'泉',x,y+8,24,color)
  else path([[x,y-9],[x+5,y],[x,y+9],[x-5,y]],color)
 }
 function bird(e){
  const x=e.x,y=F-e.y
  c.save();c.translate(x,y);c.scale(e.dir,1)
  const flap=Math.sin(s.t*13+e.home)*18
  if(e.wind>0){
   glow(0,0,68,'255,56,12');rect(0,-2,e.kind==='caster'?425:238,4,'#b81d1caa')
  }
  const col=e.flash?'#ffe194':e.kind==='caster'?'#771d1b':ink
  path([[-15,5],[-59,-44+flap],[1,-9],[24,-14],[36,-4],[19,-5],[0,14],[-48,26]],col)
  path([[-47,-35+flap],[0,-3],[-17,0]],'#e2c29a')
  path([[-27,22],[10,-10],[-42,-18-flap],[-6,3]],red)
  path([[-46,23],[-88,26+flap],[-25,14]],col)
  ellipse(21,-9,3,3,'#ffdd83')
  c.restore()
 }
 // The run drawings have slightly different margins. Align hips and contact feet per frame.

 function sprite(id,frame,x,y,dir,size,offset){
  const a=atlas[id]
  if(!a.naturalWidth)return
  c.save();c.translate(x,F-y);c.scale(dir,1)
  if(id==='run'){
   const [sx,sy,w,h,hip]=riverRunFrames[frame],z=size/405
   c.drawImage(a,sx,sy,w,h,-hip*z,-h*z,w*z,h*z)
  }else{
   const cols=id==='idle'?3:4,n=a.width/cols
   c.drawImage(a,n*(frame%cols)+3,n*Math.floor(frame/cols)+3,n-6,n-6,-size*offset,-size*.98,size,size)
  }
  c.restore()
 }
 function hero(p){
  const x=p.x,y=F-p.y,d=p.dir
  if(p.ground>=0)ellipse(x,y-1,64,8,'#19121462')
  if(p.inv&&Math.sin(s.t*37)>0&&!p.dash)c.globalAlpha=.53
  if(p.hurt>0||s.dead>0)sprite('action',5,x,p.y,d,151,.56)
  else if(p.cast)sprite('action',p.cast>.31?2:3,x,p.y,d,157,.59)
  else if(p.swing){
   const t=1-p.swing/(p.combo===2?.42:.27)
   sprite('action',t<.14?0:p.combo===1?3:1,x,p.y,d,158,.48)
   c.save();c.translate(x,y-57);c.scale(d,p.combo===1?-1:1)
   c.rotate(t*1.82-1.16)
   c.globalAlpha=1-t*.88
   for(const [r,col,w] of [[174,red,19],[168,cream,9],[184,gold,3]]){
    c.beginPath();c.ellipse(0,0,r,p.combo===2?103:78,0,-1.28,1.42)
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
   c.restore()
  }else if(p.dash||p.ground===-1)sprite('action',p.vy< -240?0:6,x,p.y,d,148,.55)
  else if(Math.abs(p.vx)>28)sprite('run',Math.floor(p.stride/20)%8,x,p.y,d,123)
  else sprite('idle',0,x,p.y+Math.sin(s.t*3)*1.6,d,145,.67)
  c.globalAlpha=1
 }
 function boss(b){
  const {x,dir}=b,y=F
  ellipse(x,y,78,9,'#20121460')
  if(b.mode==='wind'){
   glow(x,y-86,164,'255,66,17')
   if(b.move==='rush')rect(x,y-10,dir*490,8,'#c6251cb3')
   letter(Flow.spells[b.move],x,y-201,25,'#ffd277')
  }
  if(b.flash>.06)c.globalAlpha=.6
  if(['rush','recover','wind'].includes(b.mode))sprite('action',7+s.stage,x,0,dir,189,.54)
  else sprite('idle',1+s.stage,x,Math.sin(s.t*3)*2,dir,178,.57)
  c.globalAlpha=1
 }
 function effects(dt){
  for(const a of s.attacks){
   const x=a.x,y=F-a.y
   if(a.type==='star'){
    rect(x-65,0,130,F,'#d822172e')
    rect(x-65,F-8,130,8,red)
    if(a.life>.19){
     const w=clamp((a.life-.19)*90,0,64)
     for(const k of [-1,1])rect(x+w*k-2,0,4,F,'#c3251b88')
     letter('落',x,F-249,29,'#ff9c68')
    }else{rect(x-50,0,100,F,'#cd2019db');rect(x-25,0,50,F,cream)}
   }else{
    glow(x,y,66,'255,33,14')
    path([[x-Math.sign(a.vx)*93,y],[x,y-15],[x,y+15]],red)
    ellipse(x,y,18,a.type==='wave'?33:18,red);ellipse(x,y,10,12,cream)
   }
  }
  for(const q of parts){
   q.t+=dt
   let f=q.t/q.d,x=q.x,y=F-q.y
   c.globalAlpha=clamp(1-f,0,1)
   if(q.shape){
    let r=(1-(1-f)**2)*(q.type==='magic'?670:q.type==='win'?240:70)
    if(r>0)ellipse(x,y,r,Math.max(1,r*(q.type==='jump'||q.type==='land'?.19:.83)),q.col,5)
    if(q.type==='evade')letter('掠潮',x,y-93-70*f,26)
   }else{
    q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy-=730*dt
    path([[x,y],[x+q.vx*.035,y-q.vy*.035]],q.col,3)
   }
  }
  c.globalAlpha=1;parts=parts.filter(q=>q.t<q.d)
 }
 function paint(dt){
  scroll(dt)
  const p=s.p,b=s.boss,end=Flow.target(s)
  c.setTransform(scale,0,0,scale,0,0)
  background()
  c.save()
  shake*=Math.exp(-dt*15)
  c.translate(-cam+(opts.motion?Math.sin(s.t*280)*shake:0),opts.motion?Math.sin(s.t*206)*shake:0)
  for(const f of s.platforms)if(f.x<=cam+W&&f.x+f.w>cam)bridge(f)
  for(const x of Flow.levels[s.stage].traps){
   const h=Math.sin(s.t*3+x)>.13?86:12
   for(let j=-2;j<=2;j++){
    const a=x+j*21
    path([[a-11,F],[a,F-h+Math.abs(j)*4],[a+11,F]],red)
    path([[a,F-5],[a,F-h+12],[a+7,F]],ink)
   }
   if(h===12)rect(x-52,F-8,104,8,red)
  }
  if(!b.hp){lamp(end+1260,F-215,1.65);letter('渡  →',end+1260,F-234,24)}
  for(const d of s.drops)if(!d.got&&d.x>cam-60&&d.x<cam+W+60)treasure(d)
  for(const e of s.birds)if(e.hp>0&&e.x>cam-100&&e.x<cam+W+100)bird(e)
  if(b.hp&&b.x>cam-160&&b.x<cam+W+160)boss(b)
  ghostTimer-=dt
  if(opts.motion&&p.dash&&ghostTimer<=0){ghosts.push({x:p.x,y:p.y,d:p.dir,t:.21});ghostTimer=.027}
  for(const g of ghosts){c.globalAlpha=clamp(g.t*1.6,0,1);sprite('action',6,g.x,g.y,g.d,148,.55);g.t-=dt}
  ghosts=ghosts.filter(g=>g.t>0);c.globalAlpha=1
  hero(p);effects(dt);c.restore()
  flash=Math.max(0,flash-dt)
  if(flash&&opts.motion)rect(0,0,W,H,'rgba(190,22,10,'+flash*.65+')')
  if(s.dead>0||s.fade>0)rect(0,0,W,H,'rgba(22,16,13,'+(s.dead>0?.55:1-s.fade/.65)+')')
 }
 resize()
 return {resize,burst,paint,dispose(){
  canvas.width=0
  for(const image of Object.values(atlas))image.removeAttribute('src')
 }}
}
