function waterArt(canvas,s){
 const {width:W,height:H,dist,clamp}=Wild
 let c=canvas.getContext('2d',{alpha:false})
 const bg=new Image()
 bg.src='@eyeplate@'
 const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,ivory='#fff4d2',gold='#ffd487',aqua='#80fff2',ink='#0b3138'
 let t=0,w,h,z,ox,oy,scale,shake=0,parts=[],wake=[],lastWake=0
 let board
 function resize(){
  board=!!s.delta
  const vw=canvas.clientWidth,vh=canvas.clientHeight
  const d=Math.min(1.5,devicePixelRatio,1680/vw,1080/vh)
  canvas.width=Math.round(vw*d);canvas.height=Math.round(vh*d)
  scale=board?Math.min(vw/2230,vh/1820):clamp(Math.min(vw/1310,vh/770),.77,1.45)
  w=vw/scale;h=vh/scale;z=d*scale
 }
 resize()
 const world=(x,y)=>({x:x/scale+ox,y:y/scale+oy})
 function path(v,fill,line,size=1){
  c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=size;c.strokeStyle=line;c.stroke()}
 }
 function oval(x,y,a,b,col,stroke,size=1){
  c.beginPath();c.ellipse(x,y,a,b,0,0,tau)
  if(col){c.fillStyle=col;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}
 }
 function arc(x,y,r,a,b,color,size){
  c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function text(x,y,str,color=ivory,size=15){
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px "PingFang SC",sans-serif'
  c.lineWidth=4;c.strokeStyle='#052529c9';c.strokeText(str,x,y)
  c.fillStyle=color;c.fillText(str,x,y)
 }
 function local(x,y,a=0){c.save();c.translate(x,y);c.rotate(a)}
 const visible=(x,y,r=160)=>x>ox-r&&x<ox+w+r&&y>oy-r&&y<oy+h+r
 function fx(k,o,num){
  if(k==='hurt'||k==='bolt')shake=opts.motion?7:0
  parts.push({x:o.x,y:o.y,k,num,life:0})
  if(parts.length>54)parts.shift()
 }
 function ship(p){
  const {x,y,a}=p
  if(p===s.p&&s.tow){
   const v=s.tow
   path([x,y,(x+v.x)*.5,(y+v.y)*.5+8,v.x,v.y],null,'#503323',5)
   path([x,y,(x+v.x)*.5,(y+v.y)*.5+8,v.x,v.y],null,gold,2)
  }
  if(p.ward>0||p.dash>0){
   glow(x,y,115,'#6df9f884')
   oval(x,y,80,61,'#a1ffff12',aqua,2.2)
   for(let i=0;i<5;i++)arc(x,y,70,t*3+i*1.26,t*3+.48+i*1.26,ivory,2)
  }
  const bob=sin(3*t)*2
  const at=(u,v,b=0)=>[x+cos(a)*u-sin(a)*v,y+(sin(a)*u+cos(a)*v)*.79-b+bob]
  const hull=(k,b)=>[[71,0],[44,17],[6,24],[-40,21],[-55,15],[-54,-15],[-40,-21],[6,-24],[44,-17]].flatMap(([u,v])=>at(u*k,v*k,b))
  oval(x+5,y+6,60,24,'#071e2773')
  path(hull(1,-4),'#281c1b','#d2f2df',2)
  path(hull(1.03,6),'#6d3824','#402b24',3)
  path(hull(.95,9),'#b87340',gold,2)
  for(let i=-44;i<48;i+=9){
   const v=17-Math.max(0,i-24)*.28
   path([...at(i,-v,9),...at(i,v,9)],null,'#754329',1.6)
  }
  for(const j of [-1,1]){
   path([...at(-60,j*15,17),...at(-20,j*23,11),...at(31,j*19,14),...at(72,0,23)],null,'#5b2d21',5)
   path([...at(-60,j*15,19),...at(-20,j*23,13),...at(31,j*19,16),...at(72,0,25)],null,gold,1.6)
  }
  // Project the mast vertically while the hull yaws on the water.
  const [mx,my]=at(3,0,11)
  path([...at(-54,0,16),mx,my-96,...at(70,0,21)],null,'#463126',1.5)
  path([mx,my,mx,my-102],null,'#46271c',5)
  path([mx+1,my,mx+1,my-102],null,'#df9e58',1.5)
  const side=cos(a)>.08?-1:1
  const sail=(cx,cy,dir,k,col)=>{
   const corner=(v,j)=>[cx+dir*k*(v?26+j*3.7+11*sin(j*.54):(-9-j*1.6))+k*sin(t*3+j*.7)*1.8,cy+k*(j*11.6+v*(j*1.8-11))]
   for(let j=0;j<6;j++){
    path([...corner(0,j),...corner(1,j),...corner(1,j+1),...corner(0,j+1)],col[j], '#693527',1.35)
    path([...corner(0,j),...corner(1,j)],null,'#ffe4a0',1)
   }
   path([...corner(0,6),...corner(1,6)],null,'#45271d',3)
  }
  sail(mx,my-79,side,1,['#ffcf83','#ff9451','#ef6535','#db4226','#bc3023','#86201f'])
  const [bx,by]=at(34,0,17)
  sail(bx,by-48,-side,.57,['#fff7cf','#ffeab7','#ffdf99','#f3c679','#efaf5d','#d58545'])
  const k=sin(t*6)*4
  path([mx,my-102,mx+side*25,my-105+k,mx+side*41,my-99+k,mx+side*23,my-95+k,mx,my-93],'#ae251b',gold,1)
  const [rx,ry]=at(-39,0,16)
  path([rx-11,ry,rx-6,ry-21,rx+6,ry-22,rx+10,ry],'#1c464d','#382724',2)
  oval(rx,ry-24,11,6,'#f1bf75','#542c25',1.5)
  path([rx-12,ry-24,rx,ry-32,rx+12,ry-24],'#ffe0a1','#663c25')
  for(const j of [-1,1]){
   const [u,v]=at(-52,j*16,24)
   glow(u,v,23,'#ffb3379c');oval(u,v,4.5,6,'#ffcf5f','#ff5029',2)
  }
  if(p.hurt>.92)glow(x,y,95,'#ff5734ca')
 }
 function bird(b){
  const {x,y,carry}=b
  const flap=sin(t*11)
  oval(x,y+8,20,7,'#04202966')
  const v=y-25+flap*3
  if(carry){glow(x,v,45,b.amber?'#ffa53fdd':'#53fff9cd');oval(x,v+9,7,7,ivory,b.amber?gold:aqua,3)}
  local(x,v,b.a||0)
  for(const j of [-1,1]){
   path([-10,0,-30,j*6,-19,0],ivory,ink,1)
   const dy=j*(24+flap*11)
   path([9,0,2,dy*.66,-16,dy,-28,dy*1.05,-20,dy*.74,-27,dy*.75,-12,dy*.27,-9,0],ivory,'#224c50',1.4)
   path([-12,dy*.29,-23,dy*.72,-4,dy*.57,2,0],'#a9d6cd')
  }
  oval(0,0,15,6,'#fff7ce','#203b44',1)
  path([5,0,15,-4,21,0,32,0],null,ivory,4)
  path([22,-2,37,0,22,2],gold);oval(18,-1,1.5,1.5,ink)
  c.restore()
  if(dist(b,s.p)>100)text(x,v-39,carry?'白鹭 · 衔灯':'白鹭',aqua,13)
 }
 function raft(o){
  local(o.x,o.y+sin(t*3)*3,-.21)
  oval(0,6,42,21,'#05142388')
  for(let j=-2;j<=2;j++){
   const d=6*j
   path([-33,d,32,d],null,'#452d24',7)
   path([-34,d-1,34,d-1],null,j%2?'#bb7143':'#ffc372',4)
  }
  for(const j of [-1,1])path([22*j,-16,22*j,15],null,'#61362a',3)
  path([-8,5,-6,-16,6,-17,10,5],'#c53d28',ink,2)
  path([-4,-10,-18,-18, -22,-28+sin(t*8)*6],null,'#fecf92',4)
  oval(0,-21,7,8,'#f7c89b','#3e2925',3)
  path([-9,-22,-5,-31,5,-32,10,-22,1,-26],'#3c2624')
  c.restore()
 }
 function mark(o,label,r=46,color=gold){
  const {x,y}=o
  oval(x,y,r,r*.68,'#ffde6720',color,2)
  for(let i=0;i<3;i++)arc(x,y,r+5,t*1.5+2.09*i,t*1.5+2.09*i+.58,color,3)
  const v=y-r-22+sin(t*3)*4
  path([x-8,v-6,x,v,x+8,v-6],null,color,3)
  text(x,v-20,label,color,16)
 }
 function item(o,k){
  local(o.x,o.y+sin(t*3+o.x)*3)
  if(k==='lamp'){
   path([-18,4,-11,-15,11,-15,18,4],'#563329',gold,2)
   path([0,-12,0,-45],null,'#583320',8)
   oval(0,-48,11,15,o.got?'#fffad6':'#e7471b',gold,2)
   path([-19,-60,0,-71,19,-60],'#193a42',gold,2)
   if(o.got)glow(0,-48,93,'#ffdf65cd')
   if(o.hold)arc(0,0,64,-1.57,o.hold*tau-1.57,aqua,6)
  }else if(k==='herb'||k==='wood'){
   for(let j=0;j<3;j++){
    const a=j*7-7
    path([-22,a,22,a],null,'#402d23',9);path([-22,a-1,22,a-1],null,'#dba55d',6)
   }
   for(const j of [-1,1])path([12*j,-13,12*j,13],null,'#663222',4)
   if(k==='herb'){
    path([-14,3,-14,-22,14,-22,14,3],'#a82d28',ivory,2)
    text(0,-9,'药',ivory,15)
   }
  }else{
   glow(0,0,46,'#ffe88fc9');path([-13,-5,0,-25,13,-5,0,13],'#fffacc',gold,3)
  }
  c.restore()
 }
 function merchant(o){
  const {x,y,a}=o
  if(o.ward)oval(x,y,81,58,'#72f5eb24',aqua,2)
  local(x,y,a)
  path([-59,-19,26,-23,56,0,26,23,-59,19],'#703b22','#ffd88f',3)
  for(let i=-2;i<=2;i++){
   path([i*14-7,-17,i*14+5,-17,i*14+5,17,i*14-7,17],i%2?'#cf8a50':'#ad6d32','#46251f',1.5)
  }
  c.restore()
  path([x,y,x,y-78],null,'#4c291f',4)
  for(let j=0;j<5;j++){
   path([x-23,y-72+10*j,x+18+j*2,y-79+11*j,x+21+j*2,y-68+11*j,x-23,y-61+10*j],j%2?'#469193':'#87d5c1',ink)
  }
  if(o.freight)return text(x,y-100,o.freight,gold)
  text(x,y-103,'商船  '+o.hp,ivory)
  path([x-42,y-89,x+42,y-89],null,ink,6);path([x-42,y-89,x-42+o.hp*.84,y-89],null,aqua,4)
 }
 function ray(o){
  local(o.x,o.y,o.a)
  if(o.aim>0){
   path([20,-15,431,-29,431,29,20,15],'#fb57332f','#ffa787',1)
   path([15,0,430*(1-o.aim),0],null,'#ff603e',4)
  }
  const flap=sin(t*7+o.age)*15
  for(let j of [1,-1]){
   path([50,0,22,j*21,-12,j*(47+flap),-34,j*(60+flap),-19,j*21,-25,0],'#182038','#ec9785',2)
   path([26,j*5,-22,j*(44+flap),-12,j*15],'#463450','#a2555d')
   oval(29,j*7,5,2,'#ff965f')
  }
  path([-24,0,-52,5,-73,flap,-97,flap*.4],null,'#291733',4)
  glow(11,0,20,'#ff49388c');c.restore()
 }
 function vortex(o){
  local(o.x,o.y);c.scale(1,.78)
  glow(0,0,145,'#181634ed')
  oval(0,0,55,55,'#1b1634aa')
  for(let j=0;j<8;j++){
   const v=[]
   for(let i=0;i<26;i++){
    const a=t*1.7+j*.785+i*.101,r=9+i*(4.4+sin(j+2)*.7)
    v.push(r*cos(a),r*sin(a))
   }
   path(v,null,j%2?'#ff956389':'#d8f3ff66',j%2?3:1.8)
  }
  for(let i=0;i<4;i++)arc(0,0,55,t*2+i*1.57,t*2+i*1.57+1.2,'#ff7768',2)
  oval(0,0,17,17,'#130f22');c.restore()
 }
 function leviathan(){
  const head=Wild.whale(s)
  if(!visible(head.x,head.y,530))return
  const spine=[],left=[],right=[]
  for(let i=0;i<=32;i++){
   const b=Wild.whale(s,-i*.024),a=b.a+Math.PI*.5,q=sin(i*.21-t*3)*i*.75
   const x=b.x+q*cos(a),y=b.y+q*sin(a),r=8+Math.sqrt(Math.max(0,sin(i*.098)))*(86-i*2.35)
   spine.push([x,y]);left.push(x+r*cos(a),y+r*sin(a));right.unshift(x-r*cos(a),y-r*sin(a))
  }
  c.save();c.globalAlpha=.86
  for(const i of [11,31]){
   local(...spine[i],Wild.whale(s,-i*.024).a+sin(t*3)*.23)
   for(const k of [-1,1]){
    path([0,0,-42,k*75,-110,k*108,-72,k*39,-77,0],'#227d88','#8cebd5',3)
    path([0,0,-52,k*65,-103,k*105],null,'#ffe0a5',2)
   }
   c.restore()
  }
  const grad=c.createLinearGradient(...spine[0],...spine[32]);grad.addColorStop(0,'#86fef3');grad.addColorStop(.26,'#236273');grad.addColorStop(1,'#163255')
  path([...left,...right],grad,aqua,3)
  for(let i=1;i<31;i++){
   const [x,y]=spine[i]
   oval(x,y,4+sin(i*.3)*3,5,'#f7efbd')
   if(i%2)path([left[i*2],left[i*2+1],...spine[i+1],right[64-i*2],right[65-i*2]],null,'#c9ffe58a',1.8)
  }
  for(let i of [left,right]){
   const j=i===left?10:54
   glow(i[j],i[j+1],29,'#ffef7aba');oval(i[j],i[j+1],6,6,ivory)
  }
  c.restore()
 }
 function canals(){
  const d=s.delta,{xs,ys,west,south,cells}=Delta
  // The turquoise line is one feasible maximum dispatch, including turns.
  for(const x of xs){
   path([x,905,x,south],null,'#092f44c4',34)
   path([x,905,x,south],null,'#91dede78',2)
   text(x,south+32,'南埠 '+(xs.indexOf(x)+1),ivory,23)
  }
  for(const y of ys){
   path([west,y,2570,y],null,'#092f44c4',34)
   path([west,y,2570,y],null,'#91dede78',2)
   path([west+40,y-12,west+59,y,west+40,y+12],null,gold,4)
  }
  for(const i of d.route){
   const {x,y}=cells[i]
   path([west,y,x,y,x,south],null,'#64ffd653',19)
   c.setLineDash([25,14]);c.lineDashOffset=-t*55
   path([west,y,x,y,x,south],null,aqua,6)
   c.setLineDash([])
  }
  for(const o of cells){
   const {id:i,x,y}=o,fix=d.fixed.includes(i),built=d.built.includes(i),lost=d.ruined.includes(i)
   const col=lost?'#c0948a':fix?ivory:built?aqua:gold
   if(!d.boats.length&&!d.retry&&Delta.close(s.p)===o)arc(x,y,112,0,tau,col,5)
   local(x,y)
   oval(0,3,69,45,'#052b37d6',col,3)
   for(const j of [-1,1]){
    path([j*46,19,j*46,-34],null,'#973c2a',13)
    path([j*46,-23,j*46,-29],null,col,14)
   }
   path([-68,-35,-43,-39,0,-62,43,-39,68,-35,41,-24,-41,-24],lost?'#613c38':'#244656',col,3)
   if(lost)path([-25,21,25,-17,-25,-17,25,21],null,col,8)
   else if(fix||built){
    path([-28,-6,0,-6,0,19,-9,10,0,19,9,10],null,col,6)
   }else{
    path([-41,6,41,6],null,'#9c5e3c',28)
    text(0,6,'E',col,25)
   }
   c.restore()
   if(!d.boats.length)text(x,y-85,lost?'断垣':built?'可拆':fix?'常开':'修闸',col,22)
  }
  if(!d.boats.length)for(const y of ys)merchant({x:west,y,a:0,hp:100})
  for(const b of d.boats){
   merchant(b)
   const m=d.marks.find(o=>o.i===b.i)
   if(!m)continue
   const col=b.ward||Delta.near(b,s.p,126)?aqua:'#ff7858'
   oval(b.x,b.y,126,126,col+'28',col,4)
   arc(b.x,b.y,126,-1.57,tau*(1-m.t/3.2)-1.57,col,11)
   text(b.x,b.y+70,col===aqua?'已护住':'拦截！ '+m.t.toFixed(1),col,26)
  }
 }
 function paint(dt,b,way){
  const p=s.p
  t+=dt;shake=Math.max(0,shake-dt*29)
  if(board!==!!s.delta)resize()
  const cx=board?1990:clamp(p.x+p.vx*.14,w*.5,W-w*.5),cy=board?1390:clamp(p.y+p.vy*.12,h*.5,H-h*.5)
  ox=cx-w*.5+sin(37*t)*shake;oy=cy-h*.5+cos(43*t)*shake
  c.setTransform(z,0,0,z,-ox*z,-oy*z)
  c.lineCap='round';c.lineJoin='round'
  c.fillStyle='#235763';c.fillRect(ox,oy,w,h)
  if(bg.naturalWidth)c.drawImage(bg,0,0,W,H)
  const night=s.n>=3
  c.fillStyle=['#002c3933','#21395c77','#53281724','#070d40a4','#08264195','#0b2638a4'][s.n];c.fillRect(ox,oy,w,h)
  if(night)glow(p.x,p.y,285,'#ffca6955')
  for(let i=0;i<145;i++){
   const x=ox+(i*543.7+12*t)%w,y=oy+(i*99.33+17*sin(i*11+t*.41))%h
   const d=cos(t*3+i*1.61)
   if(d>.18)path([x-8*d,y,x,y+d*1.3,x+9*d,y-.6],null,'#fbfbd25b',1.3)
  }
  for(let i=0;i<11;i++){
   const x=1890+1270*sin(i*5.4+t*.068),y=1300+785*cos(i*2+t*.073)
   if(!visible(x,y)||Wild.islands.some(([u,v,a,b])=>Math.hypot((x-u)/a,(y-v)/b)<1.21))continue
   for(let k=0;k<5;k++){
    local(x+sin(i+k)*37,y+cos(k*3.3)*41,Math.atan2(-sin(i*2+t*.073),cos(i*5.4+t*.068)))
    oval(0,0,13,4,'#ee9a549e');const f=sin(9*t+k)*4
    path([-8,0,-21,f-5,-21,f+5],'#ffc26c99');c.restore()
   }
  }
  for(const o of s.eddies)if(!o.ban&&visible(o.x,o.y))vortex(o)
  if(s.n===4)leviathan()
  for(const o of s.rings)arc(o.x,o.y,o.r,0,tau,'#ff9574cb',8)
  for(const o of s.zaps){
   const r=1-o.t/1.42
   oval(o.x,o.y,97,97,'#fc1a1a2e','#ffa187',2)
   arc(o.x,o.y,97,-1.57,r*tau-1.57,'#ff462b',6)
   oval(o.x,o.y,97*r,97*r,'#ff784f42')
  }
  for(const o of s.loose)if(!o.got&&visible(o.x,o.y)){
   local(o.x,o.y+3*sin(t*3+o.x))
   glow(0,0,29,'#c4ffabbf');path([-12,0,0,-13,12,0,0,8],'#3b8459','#dffca3',2)
   path([0,-8,0,4,-5,0,6,0],null,ivory,2);c.restore()
  }
  if(s.delta)canals()
  else Wild.ports.forEach((o,i)=>{
   if(i===5)return
   if(!visible(o.x,o.y))return
   const active=s.n===i&&(Wild.full(s)||s.scaleOn)
   glow(o.x,o.y,100,active?'#ffe784ac':'#95f4e847')
   if(active)mark(o,(s.n===4?'归还 · ':'靠岸 · ')+Wild.names[i],88)
   else{text(o.x,o.y-32,Wild.names[i],ivory,18);oval(o.x,o.y,56,21,null,'#ffe2a28a',2)}
  })
  const kind=Wild.acts[s.n][3]
  for(const o of s.items)if((!o.got&&!Wild.full(s)&&!s.scaleOn||kind==='lamp')&&visible(o.x,o.y)){
   if(!o.got)mark(o,['求救','药箱','浮木','点灯','光鳞'][s.n],s.n===3?68:42)
   if(kind==='raft')raft(o);else item(o,kind)
  }
  if(b&&!b.carry&&!b.done){
   for(const o of b.other?[b.target,b.other]:[b.target]){
    const amber=o===b.target?b.amber:!b.amber
    lamp(o,amber)
   }
  }
  lastWake+=dt
  if(lastWake>.038&&Math.hypot(p.vx,p.vy)>55){
   lastWake=0
   for(let i of [-1,1])wake.push({x:p.x-cos(p.a)*31,y:p.y-sin(p.a)*24,a:p.a,i,q:0})
  }
  wake=wake.filter(o=>{
   const r=o.q+=dt,k=o.i*(17+r*38)
   oval(o.x-sin(o.a)*k,o.y+cos(o.a)*k*.84,4+r*5,2+r*3,'rgba(219,255,242,'+(.74-r*.73)+')')
   return r<1
  })
  if(way)oval(way.x,way.y,19+sin(6*t)*3,11,null,ivory,2)
  if(s.n===4){
   for(let i=0;i<s.count-Number(s.scaleOn);i++){
    const a=i*tau/3+t*.32
    glow(2048+68*cos(a),1220+55*sin(a),52,'#ffcf67cc')
    oval(2048+68*cos(a),1220+55*sin(a),10,10,ivory,gold,3)
   }
  }
  if(s.freight&&s.freight.index<5){
   const f=s.freight,q=f.legs[f.index],a=Wild.ports[q.a],b=Wild.ports[q.b],r=f.t/5
   const x=a.x*(1-r)+b.x*r,y=a.y*(1-r)+b.y*r
   if(visible(x,y))merchant({x,y,a:Math.atan2(b.y-a.y,b.x-a.x),freight:'白鹭号 · '+(q.n?Town.goods[q.k]+' × '+q.n:'调位')})
  }
  if(s.convoy)merchant(s.convoy)
  for(const o of s.shades)ray(o)
  if(s.tow)raft(s.tow)
  ship(p)
  if(s.scaleOn){
   glow(p.x,p.y-106,60,'#ffcc68d0')
   path([p.x-10,p.y-106,p.x,p.y-126,p.x+10,p.y-106,p.x,p.y-93],ivory,gold,2)
  }
  if(b&&!b.done)bird(b)
  if(s.n===1||s.n===3||s.n===4){
   for(let i=0;i<100;i++){
    const x=ox+(i*83.5+2*w-(t*177)%w)%w,y=oy+(i*191.4+t*568)%h
    path([x,y,x+5,y-17],null,'#e9ffff63',1)
   }
  }
  parts=parts.filter(o=>{
   const r=o.life+=dt
   c.save();c.globalAlpha=Math.max(0,1-r)
   if(o.k==='bolt'&&r<.32){
    const pts=[]
    for(let i=0;i<16;i++)pts.push(o.x+sin(i*17)*24,o.y-i*60)
    path(pts,null,'#84deff84',16);path(pts,null,ivory,4)
   }
   const col=o.k==='hurt'?'#ff8661':o.k==='pulse'?aqua:ivory
   arc(o.x,o.y,12+r*(o.k==='pulse'?405:112),0,tau,col,3)
   if(o.k==='hurt')text(o.x,o.y-70-r*70,'−'+o.num,col,24)
   if(o.k==='stock')text(o.x,o.y-48-r*70,'+ 补给',ivory)
   c.restore();return r<1
  })
  const star=way||Wild.goal(s)
  if(star){
   const dx=star.x-cx,dy=star.y-cy,m=Math.max(Math.abs(dx)/(w/2-96),Math.abs(dy)/(h/2-151))
   if(m>1){
    const x=cx+dx/m,y=cy+dy/m
    local(x,y,Math.atan2(dy,dx));path([20,0,-9,-10,-4,0,-9,10],gold,ink,2);c.restore()
    text(x,y+26,Math.round(dist(p,star)/10)+' 米',gold)
   }
  }
 }
 function lamp(o,amber){
  const color=amber?'#ffb248':aqua
  glow(o.x,o.y,45,color+'ff')
  oval(o.x,o.y,10,13,color,ivory,2)
  oval(o.x,o.y,5,7,ivory)
  oval(o.x,o.y+7,20+4*sin(t*4),9,null,color,2)
 }
 // The live aperture samples the already rendered scene, including occlusions.
 // Only training uses the separate randomized miniature stage.
 const glass=document.createElement('canvas'),lens=glass.getContext('2d',{willReadFrequently:true})
 glass.width=glass.height=Retina.size
 const tile=document.createElement('canvas'),brush=tile.getContext('2d',{willReadFrequently:true})
 tile.width=tile.height=384
 function photograph(){
  return lens.getImageData(0,0,96,96).data
 }
 function snapshot(o){
  lens.fillStyle='#0b2026';lens.fillRect(0,0,96,96)
  lens.drawImage(canvas,(o.x-ox-480)*z,(o.y-oy-480)*z,z*960,z*960,0,0,96,96)
  return photograph()
 }
 function miniature(seed,f,amber){
  const rng={seed},random=()=>Retina.rand(rng)
  const dx=-f.target.x/2+(random()-.5)*278,dy=-f.target.y/2+(random()-.5)*278
  const origin={x:-dx,y:-dy},extra={x:-f.target.x*.65,y:-f.target.y*.65}
  for(let i=0;i<12;i++){
   const a=random()*tau,r=150+random()*175
   const q={x:r*cos(a),y:r*sin(a)}
   if(dist(q,f.target)>140&&Math.abs(q.x+dx)<370&&Math.abs(q.y+dy)<370){Object.assign(extra,q);break}
  }
  const keep=c,clock=t
  c=brush;t=random()*80
  try{
   c.setTransform(1,0,0,1,0,0)
   c.fillStyle='#18525a';c.fillRect(0,0,384,384)
   if(bg.naturalWidth)c.drawImage(bg,random()*.74*bg.width,random()*.61*bg.height,bg.width*.25,bg.height*.38,0,0,384,384)
   c.fillStyle=['#002c3933','#21395c77','#53281724','#070d40a4','#08264195','#0b2638a4'][Math.floor(random()*6)]
   c.fillRect(0,0,384,384)
   c.setTransform(.4,0,0,.4,192+.4*dx,192+.4*dy)
   for(let i=0;i<4;i++){
    const x=random()*880-440-dx,y=random()*880-440-dy
    if(i===0)glow(x,y,85,'#ffde8880')
    else if(i===1)oval(x,y,97,97,'#fc1a1a2e','#ffa187',2)
    else{glow(x,y,29,'#c4ffabbf');oval(x,y,8,8,'#e7ffce')}
   }
   lamp(f.target,amber);lamp(extra,!amber)
   ship({x:f.home.x,y:f.home.y,a:random()*tau,hurt:0,ward:random()<.12?1:0})
  }finally{c=keep;t=clock}
  lens.drawImage(tile,0,0,96,96)
  const data=photograph()
  // Environment collision feedback, only invoked after the learner chooses a probe.
  function touch(x,y){
   const u=(x-47.5)*10-dx,v=(y-47.5)*10-dy
   if((u-f.home.x)**2+(v-f.home.y)**2<33*33)return 1
   if((u-f.target.x)**2+(v-f.target.y)**2<23*23)return amber?2:0
   if((u-extra.x)**2+(v-extra.y)**2<23*23)return amber?0:2
   return -1
  }
  return {origin,data,touch}
 }
 return {screen:o=>[(o.x-ox)*scale,(o.y-oy)*scale],resize,paint,world,fx,bg,snapshot,miniature,glass,dispose(){glass.width=tile.width=0}}
}

// Compare identical test conditions from the first, unfiltered evaluation case.
// A fresh simulation for each lane keeps sensor noise, wind and rocks reproducible.
function wingMirror(canvas,m,render){
 const c=canvas.getContext('2d'),cold=Wing.create(m.origin)
 cold.eye=Retina.create(cold.origin)
 let i=0,boats=[],clock=0,travel=false
 function launch(){
  clock=0
  boats=[cold,m].map(model=>{
   const f=Wing.flight((0x8c433900+Math.imul(i,914579))>>>0)
   return {model,f,sceneSeed:f.seed,view:Wing.see(model,f,false,render,false),track:[[f.x,f.y]]}
  })
 }
 function draw(lane){
  const {f,track}=boats[lane]
  c.save();c.translate(lane*480+240,237)
  const hue=lane?'#81f0d8':'#fdb685'
  c.beginPath();c.rect(-238,-236,476,466);c.clip()
  c.fillStyle='#0c2e3b';c.fillRect(-238,-237,476,468)
  function dot(x,y,r,color,stroke=false){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2)
   if(stroke){c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
  }
  function path(points,col,w){
   c.beginPath()
   for(const v of points)c.lineTo(v[0],v[1])
   c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.stroke()
  }
  c.textAlign='center'
  c.save();c.scale(.375,.375)
  for(const r of [150,300,450])dot(0,0,r,'#285462',true)
  for(const r of f.rocks){dot(r.x,r.y,r.r,'#52696c');dot(r.x,r.y-6,r.r*.77,'#7f9586')}
  const x=f.home.x,y=f.home.y
  path([[x-34,y-9],[x-15,y+11],[x+15,y+11],[x+34,y-9],[x-34,y-9]],'#eda454',11)
  path([[x,y-13],[x,y-53],[x+22,y-24],[x,y-17]],'#ff7455',10)
  if(!f.carry){dot(f.target.x,f.target.y,50,'#00bbfb49');dot(f.target.x,f.target.y,18,'#60f6fa')}
  path(track,hue,6)
  if(f.carry)dot(f.x,f.y+14,14,'#60f6fa')
  c.translate(f.x,f.y);c.rotate(Math.atan2(f.vy,f.vx))
  path([[-25,-28],[12,0],[-25,28]],'#fffbea',12)
  c.restore()
  c.font='bold 27px PingFang SC';c.fillStyle=hue
  c.fillText(lane?'此刻 · '+m.n+' 次':'初生 · 0 次',0,-193)
  c.font='24px PingFang SC';c.fillStyle='#fff1cd'
  c.fillText('第 '+(i+1)+' 片水域　'+(f.got?'送达':f.hit?'触礁':f.done?'失联':f.carry?'返航':'寻灯'),0,205)
  c.restore()
 }
 launch()
 return {
  move(){travel=!travel;launch();return travel},
  next(){i=(i+1)%100;launch()},
  tick(dt){
   clock+=dt
   const n=Math.floor(clock*13)
   if(n>57){i=(i+1)%100;launch()}
   for(const b of boats){
    const f=b.f
    while(!f.done&&f.t<Math.floor(clock*13)){
     if(travel){f.home.x=165*Math.sin(f.t*.18);f.home.y=110*Math.sin(f.t*.27)}
     if(travel)b.view=Wing.see(b.model,{...f,seed:b.sceneSeed},false,render,false)
     Wing.move(b.model,f,null,true,b.view);b.track.push([f.x,f.y])
    }
   }
   draw(0);draw(1)
  }
 }
}
