import { createBotMatch, stepBotMatch } from "./bots.js";
import { deductionAction, deductionView } from "./rules.js";

// Local rounds reuse the multiplayer screen and rules without opening a socket
// or touching room credentials, profiles, or online scores.
export function connectWorkshopBots(options,onMessage,runtime={now:()=>performance.now(),every:(fn,ms)=>setInterval(fn,ms),clear:id=>clearInterval(id),hidden:()=>document.hidden}) {
  let match=createBotMatch(options),round=1,paused=false,closed=false,readInput=()=>({x:0,y:0}),previous=runtime.now(),lastView=0;
  function publish(){if(closed)return;onMessage({t:"state",localBots:true,paused,code:null,host:0,mapId:match.game.mapId,mode:match.game.mode,specialRoles:match.game.specialRoles,infiltrators:match.game.infiltratorCount,round,players:match.game.players.map(p=>({id:p.id,name:p.name,character:p.character,ready:true,connected:true})),game:deductionView(match.game,0)});}
  const tick=runtime.every(()=>{
    const now=runtime.now(),elapsed=Math.min(.2,Math.max(0,now-previous)/1000);previous=now;
    if(closed||paused||runtime.hidden())return;
    let left=elapsed;
    while(left>1e-8){const dt=Math.min(.05,left);stepBotMatch(match,readInput(),dt);left-=dt;}
    if(now-lastView>=90){lastView=now;publish();}
  },50);
  const api={
    send(message){
      if(closed)return;
      if(message.t==="pause"){paused=!!message.paused;previous=runtime.now();publish();return;}
      if(message.t==="reset"){match=createBotMatch({...options,seed:(options.seed||1)+round*997});round++;paused=false;previous=runtime.now();publish();return;}
      if(message.t==="act"&&!paused&&message.round===round){deductionAction(match.game,0,{...message,kind:message.action});publish();}
    },
    startInputs(read){readInput=read;publish();},
    flushInputs(){},
    close(){closed=true;runtime.clear(tick);},
  };
  return api;
}
