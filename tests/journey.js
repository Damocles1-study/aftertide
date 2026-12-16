// UI regression: act only through enabled buttons, using the same information as the HUD.
(ending=5)=>{
 let clicks=0,peak=0,time=0
 const press=name=>{
   let b=document.querySelector('button[data-a="'+name+'"]')
   if(!b||b.disabled)throw Error('unavailable '+name+' at '+g.phase)
   let t=performance.now()
   b.click()
   let dt=performance.now()-t
   time+=dt;peak=Math.max(peak,dt);clicks++
 }
 let completed=false
 for(let j=0;j<12&&!completed;j++){
  press('start');press('rune:0')
  for(let t=0;g.phase!=='end'&&t<120;t++){
   if(g.phase==='fork')press('fork:'+(2*(g.stage-1)+(ending===6?1:0)))
   else if(g.phase==='tale')press('settle:0')
   else if(g.phase==='story'){
    if(g.deck.includes(5)&&g.lead!==5){press('prepare');press('lead:5');press('close')}
    press('story:'+[0,0,0,0,0][g.stage])
   }
   else if(g.phase==='reward')press('reward:'+(g.hp<27?'heal':g.b.prizes[0]??'heal'))
   else if(g.phase==='market'){
    if(ending===6&&g.paper)press('sell')
    if(g.stage===2){press('inspect');press('seal:1')}
    for(let k of ['item:2','item:3','item:0','item:1','rest'])
     if(document.querySelector('[data-a="'+k+'"]:enabled'))press(k)
    press('next')
   }
   else if(g.phase==='verdict')press('finish:'+ending)
   else if(g.phase==='fight'){
    let b=g.b
    while(dist()>1&&b.sp)press('right')
    for(let id of [5,0,3,1,11,7,10,9,2,14,16,12,18,4,6,8]){
     if(g.phase==='fight'&&b.hand.includes(id)&&allow(id))press('play:'+b.hand.indexOf(id))
    }
    while(g.phase==='fight'&&b.sp>=2&&dist()===1)press('melee')
    while(g.phase==='fight'&&b.sp&&b.arrows)press('far')
    if(g.phase==='fight')press('pass')
   }
  }
  if(g.phase!=='end')throw Error('timeout')
  completed=g.ending===ending
  if(!completed)press('home')
 }
 if(!completed)throw Error('no successful run')
 return {ending:g.ending,clicks,avg:time/clicks,peak,proof:g.proof,won:g.won}
}
