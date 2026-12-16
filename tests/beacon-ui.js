const assert=require('node:assert/strict')
module.exports=async({ev,call,snap,sleep,click})=>{
 await snap('chart')
 await click('study');await snap('chart2',900,640)
 const before=await ev('JSON.stringify(chartState())')
 await click('mask:-1');await click('mask:4')
 assert.equal(await ev("document.querySelectorAll('.lab .covered').length"),1)
 await snap('lab',1180,790);await click('close')
 assert.equal(await ev('JSON.stringify(chartState())'),before)
 await click('gate:4');await click('launch')
 await snap('arrival',1270,740)
 assert.equal(await ev('chartState().done'),true)
 await click('mathPage');await snap('proof');await click('close')
 await call('Page.reload');await sleep(550);await click('chart')
 assert.equal(await ev('chartState().done&&chartState().net.samples===192&&portSave.store[0]===4'),true)
 for(let i=1;i<=4;i++){
  await click('advance')
  if(i===3){await snap('chapter4');await click('lens:edge');await snap('edge')}
  await click('launch')
  if(!await ev('chartState().done')){
   for(const gate of [[4],[3],[5,6],[4],[3,4,8]][i])await click('gate:'+gate)
   await click('launch')
  }
  assert.ok(await ev('chartState().done'))
 }
 await snap('final')
 await click('advance');await click('flightLog');await snap('log');await click('close')
 await click('lake');await sleep(300);assert.equal(await ev('lake.s.beacons'),5);await click('pauseLake');await click('leaveLake')
 await click('town');await sleep(300);await click('pauseTown');await click('leaveTown')
 await click('river');await sleep(300);await click('pauseRiver');await click('leaveRiver')
 await click('start');await click('rune:1');await click('story:0')
 assert.ok(await ev('g.b.guard>=5'));await click('menu');await click('home')
 assert.equal(await ev('chartState().n'),5)
 console.log('5 chapters, reload, all expeditions, rewards OK')
}
