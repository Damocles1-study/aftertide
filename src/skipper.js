// This controller knows only opaque observations, button count and reward.
// No environment imports, action mask, next-state simulator or demonstrations.
const Skipper=(()=>{
 function create(seed=8173){
  return {seed,origin:seed,episodes:0,updates:0,table:{},history:[],best:null}
 }
 function random(m){
  m.seed=(Math.imul(m.seed,1664525)+1013904223)>>>0
  return m.seed/4294967296
 }
 function choose(m,key,count,epsilon){
  const row=m.table[key]
  if(!row||random(m)<epsilon)return Math.floor(random(m)*count)
  let pick=0,ties=0,best=-Infinity
  for(let j=0;j<count;j++){
   const value=row[j]
   if(value>best){pick=j;best=value;ties=1}
   else if(value===best&&random(m)*++ties<1)pick=j
  }
  return pick
 }
 function learn(m,key,a,r,next,count,terminal){
  const row=m.table[key]??=Array(count).fill(0)
  const v=terminal||!m.table[next]?0:Math.max(...m.table[next])
  row[a]=r+v
  m.updates++
 }
 return {create,choose,learn}
})()
if(typeof module!=='undefined')module.exports=Skipper
