const assert=require('node:assert/strict')
module.exports=async({ev,call,snap,sleep,click})=>{
 await snap('newHome')
 await click('town')
 const wait=async(exp)=>{for(let i=0;i<120;i++){if(await ev(exp))return;await sleep(100)}throw Error('timed out '+exp)}
 await snap('newTown')
 await click('chartTown');await snap('sea');await snap('seaP',390,844);await snap('seaL',844,390)
 await click('sailTown:1');await snap('boat')
 await wait('harbour.s.city===1')
 await snap('temple')
 await click('visitTown')
 await wait('!!harbour.s.activity')
 await snap('bell')
 await wait('harbour.s.activity.time>harbour.s.activity.notes.length*.8')
 for(const j of await ev('harbour.s.activity.notes'))await click('strikeTown:'+j)
 assert.ok(await ev('harbour.s.sea.marks[1]'))
 await click('stopTown')
 await click('chartTown');await click('cargoTown:2')
 await sleep(610);await call('Page.reload');await sleep(900);await click('chart');await click('town')
 await wait('harbour.s.city===2')
 assert.ok(await ev('harbour.s.sea.freight===1&&harbour.s.p.bag[0]===0&&harbour.s.p.cash>32'))
 await snap('salt')
 // File resources have opaque origins. Inspect the rendered screen instead.
 const clip=await ev("(()=>{const r=scene.querySelector('canvas').getBoundingClientRect();return {x:Math.floor(r.x+r.width*.41),y:Math.floor(r.y+r.height*.5),width:1,height:1,scale:1}})()")
 const pixel=(await call('Page.captureScreenshot',{format:'png',clip})).result.data
 assert.ok(await ev(`(async()=>{const im=new Image();im.src="data:image/png;base64,${pixel}";await im.decode();const c=document.createElement("canvas").getContext("2d");c.drawImage(im,0,0);return c.getImageData(0,0,1,1).data[0]>125})()`), 'Salt map must be visible')
 await click('visitTown')
 await wait('!!harbour.s.activity')
 await snap('pipes')
 for(let i=0;i<9;i++)for(let j=0;j<(4-(i*7+2)%4)%4;j++){
  if(!await ev('harbour.s.activity.win'))await click('strikeTown:'+i)
 }
 assert.ok(await ev('harbour.s.sea.marks[2]'))
 await click('stopTown')
 await click('chartTown');await click('sailTown:3')
 await wait('harbour.s.city===3')
 await snap('night')
 await click('visitTown');await wait('!!harbour.s.activity')
 await snap('auction')
 for(let j=0;j<200;j++){
  if(await ev('!!harbour.s.activity.result'))break
  if(await ev('harbour.s.activity.leader!==5&&!document.querySelector("[data-a=\\"strikeTown:0\\"]").disabled'))await click('strikeTown:0')
  await sleep(120)
 }
 assert.ok(await ev('harbour.s.sea.marks[3]'))
 await click('stopTown')
 await click('chartTown');await click('sailTown:0')
 await wait('harbour.s.city===0')
 await click('visitTown');await wait('!!harbour.s.activity')
 await snap('fish')
 let on=false
 for(let n=0;n<250;n++){
  const a=await ev('harbour.s.activity')
  if(a.result)break
  const next=a.tension<.5+.17*Math.sin(a.time*1.74)
  if(next!==on){on=next;await call('Input.dispatchKeyEvent',{type:on?'keyDown':'keyUp',code:'Space',key:' '})}
  await sleep(35)
 }
 await call('Input.dispatchKeyEvent',{type:'keyUp',code:'Space',key:' '})
 assert.equal(await ev('Sea.count(harbour.s)'),4)
 await click('stopTown');await click('chartTown');await snap('complete')
 console.log('Four ports, four activities, charter delivery, mid-sailing reload and round trip verified')
}
