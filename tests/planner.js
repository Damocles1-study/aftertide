// Reference planner for the assisted chart only. Never packaged.
const {solve,apply}=require('../src/beacon')
 // Enumerate by repair cost, using observations only. One plank per channel.
 function plan(edges,caps,mode,target,budget){
  let best=[],value=-1
  function search(fix,start,left){
   if(left===0){
    const v=solve(edges,apply(caps,fix),mode).value
    if(v>value){value=v;best=fix}
    return value>=target
   }
   for(let i=start;i<=edges.length-left;i++){
    if(mode!=='flow'&&caps[i])continue
    if(search([...fix,i],i+1,left-1))return true
   }
   return false
  }
  for(let i=0;i<=budget;i++)if(search([],0,i))break
  return best
 }
module.exports=plan
