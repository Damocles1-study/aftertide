const {spawn}=require('child_process'),fs=require('fs'),{pathToFileURL}=require('url')
const assert=require('node:assert/strict')
let exceptions=0
const dir=fs.mkdtempSync('/tmp/tide-')
const sleep=n=>new Promise(r=>setTimeout(r,n))
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--disable-software-rasterizer','--disable-component-update','--disable-default-apps','--disable-sync','--disable-features=OptimizationGuideModelDownloading,MediaRouter,Translate','--renderer-process-limit=1','--disk-cache-size=4194304','--disable-breakpad','--js-flags=--max-old-space-size=128','--no-first-run','--disable-background-networking','--disable-extensions','--user-data-dir='+dir,'--remote-debugging-port=0','about:blank'],{stdio:'ignore'})
let seq=1,queue={},ws
async function call(method,params={}){return new Promise(res=>{const id=seq++;queue[id]=res;ws.send(JSON.stringify({method,id,params}))})}
async function ev(expression){let v=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.result.exceptionDetails)throw Error(JSON.stringify(v.result.exceptionDetails));return v.result.result.value}
async function snap(name,w=1360,h=810){
 await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:w<500,deviceScaleFactor:1})
 await sleep(450)
 let data=await call('Page.captureScreenshot',{format:'jpeg',quality:86})
 fs.writeFileSync('/tmp/tide-'+name+'.jpg',Buffer.from(data.result.data,'base64'))
}
async function main(){
 for(let i=0;!fs.existsSync(dir+'/DevToolsActivePort')&&i<100;i++)await sleep(100)
 const port=fs.readFileSync(dir+'/DevToolsActivePort','utf8').split('\n')[0]
 let url=(await (await fetch('http://127.0.0.1:'+port+'/json')).json()).find(t=>t.type==='page').webSocketDebuggerUrl
 ws=new WebSocket(url);ws.onmessage=e=>{let v=JSON.parse(e.data);if(v.method==='Runtime.exceptionThrown')exceptions++;if(v.method==='Runtime.exceptionThrown')console.log('EXCEPTION',v.params.exceptionDetails.exception?.description);if(queue[v.id]){const resolve=queue[v.id];delete queue[v.id];resolve(v)}}
 await new Promise(r=>ws.onopen=r)
 await call('Runtime.enable');await call('Page.navigate',{url:pathToFileURL(process.cwd()+'/余潮.app/Contents/Resources/game.html').href});await sleep(550)
 await snap('home');await snap('mobile',390,844)
 const click=k=>ev('document.querySelector(\'[data-a="'+k+'"]\').click()')
 if(process.argv.includes("--book")){await require("./book-ui")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--eye")){await require("./eyes")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--sail")||process.argv.includes("--cruise")){await require("./sail-ui")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--helm")){await require("./helm-ui")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--film")){await require("./film")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 await click('chart')
 if(process.argv.includes("--beacon")){await require("./beacon-ui")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--lake-demo")){await require("./lake-demo")({ev,call,sleep});assert.equal(exceptions,0);return}
 if(process.argv.includes("--lake")){await require("./lake-ui")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--controls")){
  await click('river');await sleep(300)
  const point=await ev(`(()=>{const r=document.querySelector('[data-hold=attack]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
  for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...point})
  await sleep(80)
  assert.ok(await ev('river.s.p.swing>0'))
  assert.equal(exceptions,0);return
 }
 if(process.argv.includes("--sea-demo")){await require("./sea-demo")({ev,call,sleep});assert.equal(exceptions,0);return}
 if(process.argv.includes("--sea")){await require("./sea-ui")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--town")){await require("./town-ui")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--harbour-video")){await require("./harbour-video")({ev,call,sleep});assert.equal(exceptions,0);return}
 if(process.argv.includes("--record")){await require("./record")({ev,call,sleep});assert.equal(exceptions,0);return}
 if(process.argv.includes("--river")){await require("./river")({ev,call,snap,sleep,click});assert.equal(exceptions,0);return}
 if(process.argv.includes("--demo")){await require("./demo")({ev,call,sleep});assert.equal(exceptions,0);return}
 if(process.argv.includes("--stages")){await require("./stage")({ev,call,click,snap,sleep});assert.equal(exceptions,0);return}
 await click('start');await click('rune:1');await snap('story');await click('story:0');await snap('fight');await snap('small',390,844);await snap('short',844,390)
 await click('walk:3');await click('far');await click('pass')
 let saved=await ev("JSON.stringify(g)");await call('Page.reload');await sleep(550);await click('chart');await click('resume')
 assert.equal(saved,await ev('JSON.stringify(g)'));console.log('Reload verified')
 await ev("hit(500,'test');draw()");await click('reward:heal');await snap('market')
 await click('next');await snap('routes');await snap('routes-mobile',390,844);await click('fork:1');await snap('tale');await click('settle:0');await snap('second');await click('prepare');await click('lead:13');await click('swap:6');await snap('deck')
 await snap('deck-mobile',390,844)
 await click('close');await click('journal');await click('threads');await snap('threads')
 await click('close');await click('prepare')
 await click('close');await click('story:1');assert.ok(await ev("g.b.hand[0]===13 && !g.b.hand.includes(6)"));await snap('secondfight');await click('bag');await snap('bag')
 await click('close');await click('menu');await click('quit');await click('abandon')
 console.log(await ev('('+fs.readFileSync('tests/journey.js','utf8')+')()'))
 await snap('end')
 await click('home')
 console.log(await ev('('+fs.readFileSync('tests/journey.js','utf8')+')(6)'))
 await click('home');await click('flightLog');await click('atlas');await click('atlas:3')
 assert.ok(await ev("[5,6].every(id=>document.querySelector('.modal').textContent.includes(endings[id][0]))"))
 await click('close');await click('start')
 assert.ok(await ev("g.phase==='rune' && g.hp===40 && brain.n>0"));assert.equal(exceptions,0);console.log('Both endings unlocked, fresh start verified')
 
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{ws?.close();chrome.kill();chrome.on('close',()=>fs.rmSync(dir,{recursive:true,force:true}))})
