import { createDeduction, deductionAction, deductionView, stepDeduction, DEDUCTION_CHARACTERS, distance } from "./rules.js";
import { getWorkshopMap, mapForGame, canSeeOnMap } from "./maps.js";
import { pendingTaskTargets } from "./workshopTasks.js";
import { repairTargets } from "./workshopSabotage.js";
import { chooseInfiltrators } from "./matchConfig.js";
import { roleAbilityTarget } from "./specialRoles.js";
import { botDirection } from "./botNavigation.js";

const still=()=>({x:0,y:0});
const names=["Mila","Leo","Nora","Bruno","Luna","Teo","Sol","Dani","Alex","Vera","Sami","Iris","Nico","Cora"];
function random(brain){let x=brain.seed;x^=x<<13;x^=x>>>17;x^=x<<5;brain.seed=x>>>0;return brain.seed/4294967296;}
export function createBotBrain(id,seed=1){return {id,seed:(seed+id*9749)>>>0||1,suspects:{},knownGuardians:[],seen:{},seenEvents:[],nextStep:0,nextSabotage:0,goal:null,goalAt:0,meetingAt:null};}
const near=(view,a,b,range)=>distance(a,b)<=range&&canSeeOnMap(mapForGame(view),a,b);

// A brain only receives its personalized view. It never reads another role,
// an unseen position, a hidden vote, or the simulation's private task state.
export function observeBot(view,brain) {
  for(const p of view.players)if(p.id!==view.self.id)brain.seen[p.id]={x:p.x,y:p.y,at:view.time};
  for(const event of view.signalEvents||[])if(event.perspective==="witness"&&!brain.seenEvents.includes(event.id)){
    brain.seenEvents.push(event.id);brain.suspects[event.actor]=8;
  }
  if(view.lastVerdict?.expelledRole==="guardian"&&!brain.knownGuardians.includes(view.lastVerdict.expelled))brain.knownGuardians.push(view.lastVerdict.expelled);
}
function suspicions(view,brain) {
  const scores={...brain.suspects};
  for(const m of view.meeting?.messages||[]){
    if(m.id===view.self.id)continue;
    for(const p of view.roster)if(p.id!==m.id&&m.text===`Sospecho de ${p.name}.`){
      // Repeating the same claim does not manufacture additional witnesses.
      const speakers=new Set((view.meeting.messages||[]).filter(x=>x.text===m.text&&x.id!==view.self.id).map(x=>x.id));
      scores[p.id]=Math.max(scores[p.id]||0,speakers.size*.85);
    }
  }
  return view.roster.filter(p=>p.alive&&p.id!==view.self.id&&!(view.self.allies||[]).includes(p.id)&&!brain.knownGuardians.includes(p.id)).map(p=>({id:p.id,score:scores[p.id]||0})).sort((a,b)=>b.score-a.score||a.id-b.id);
}
function meetingDecision(view,brain) {
  const meeting=view.meeting,elapsed=view.time-meeting.startedAt;
  if(meeting.introRemaining>0)return null;
  if(brain.meetingAt!==meeting.startedAt){brain.meetingAt=meeting.startedAt;brain.spoke=false;brain.route=null;}
  const ranked=suspicions(view,brain);
  if(!brain.spoke&&elapsed>=1+brain.id*1.2&&!meeting.messageIn){
    brain.spoke=true;
    if(ranked[0]?.score>=2)return {kind:"message",phrase:"suspect",target:ranked[0].id};
    return {kind:"message",phrase:brain.lastStation?"area":"tasks",station:brain.lastStation};
  }
  if(!meeting.discussionRemaining&&!meeting.hasVoted&&view.countdown<=23-brain.id*.7){
    const target=ranked[0]?.score>=1.5?ranked[0].id:view.self.role==="infiltrator"?ranked[Math.floor(random(brain)*ranked.length)]?.id:"skip";
    return {kind:"vote",target:target??"skip"};
  }
  return null;
}

export function botDecision(view,brain) {
  observeBot(view,brain);
  const me=view.self,map=mapForGame(view),input=still();
  if(view.phase==="meeting")return {input,action:me.alive?meetingDecision(view,brain):null};
  if(view.phase!=="playing")return {input};
  const pursuer=view.mode==="pursuit"&&me.role==="guardian"&&me.alive?view.players.find(p=>view.roster.find(m=>m.id===p.id)?.role==="infiltrator"):null;
  if(pursuer&&distance(me,pursuer)<240){
    if(me.puzzle)return {input,action:{kind:"cancelTask"}};
    const escape=map.stations.slice().sort((a,b)=>distance(b,pursuer)-distance(a,pursuer))[0];
    return {input:botDirection(map,me,escape,brain)};
  }
  if(me.puzzle){
    if(view.time<brain.nextStep)return {input};brain.nextStep=view.time+1.2+random(brain)*.8;
    return {input,action:{kind:"taskStep",attempt:me.puzzle.attempt,step:me.puzzle.step,value:me.puzzle.target}};
  }
  if(me.channel)return {input};
  if(me.alive&&me.special&&!me.special.cooldown){
    const target=roleAbilityTarget(view);
    if(target&&view.sabotage?.kind!=="communications")return {input,action:{kind:"ability",target:target.id}};
    if(me.special.id==="technician"&&["lights","communications"].includes(view.sabotage?.kind)&&repairTargets(map,view.sabotage).some(t=>near(view,me,t,64)))return {input,action:{kind:"ability"}};
  }
  const body=view.mode!=="pursuit"&&me.alive&&view.bodies.filter(b=>near(view,me,b,80)).sort((a,b)=>distance(me,a)-distance(me,b))[0];
  if(body){
    if(brain.bodyId!==body.id){brain.bodyId=body.id;brain.reportAt=view.time+1.3;}
    if(view.time>=brain.reportAt)return {input,action:{kind:"report"}};
    return {input};
  }
  if(me.role==="infiltrator"&&me.alive){
    const candidates=view.players.filter(p=>p.id!==me.id&&p.alive&&!(me.allies||[]).includes(p.id)).sort((a,b)=>distance(me,a)-distance(me,b));
    if(!me.killIn&&candidates[0]&&near(view,me,candidates[0],66)){
      const witnesses=candidates.filter(p=>p.id!==candidates[0].id&&distance(p,candidates[0])<=view.vision);
      if(view.mode==="pursuit"||!witnesses.length||random(brain)<.08)return {input,action:{kind:"eliminate"}};
    }
    if(view.mode!=="pursuit"&&!me.sabotageIn&&!view.sabotage&&view.time>=brain.nextSabotage){brain.nextSabotage=view.time+45;return {input,action:{kind:"sabotage",sabotageKind:["lights","communications","doors","energy"][Math.floor(random(brain)*4)]}};}
    if((view.mode==="pursuit"||!me.killIn)&&candidates.length){const p=candidates[0];return {input:botDirection(map,me,p,brain,40)};}
  }
  const repair=me.alive&&me.role==="guardian"&&repairTargets(map,view.sabotage).sort((a,b)=>distance(me,a)-distance(me,b))[0];
  if(repair){if(near(view,me,repair,60))return {input,action:{kind:"repair"}};return {input:botDirection(map,me,repair,brain)};}
  if(view.mode!=="pursuit"&&me.alive&&me.role==="guardian"&&!view.sabotage&&!me.emergencyUsed&&!me.meetingIn&&Object.values(brain.suspects).some(s=>s>=5)){
    if(distance(me,map.meeting)<=80)return {input,action:{kind:"meeting"}};
    return {input:botDirection(map,me,map.meeting,brain,60)};
  }
  const tasks=pendingTaskTargets(map,me.tasks);
  if(tasks.length){
    if(!brain.taskId||!tasks.some(t=>t.taskId===brain.taskId))brain.taskId=tasks[Math.floor(random(brain)*tasks.length)].taskId;
    const target=tasks.find(t=>t.taskId===brain.taskId);
    if(near(view,me,target,58)){
      const workKey=`${target.taskId}:${target.id}`;
      if(brain.workKey!==workKey){brain.workKey=workKey;brain.workAt=view.time+6+random(brain)*4;}
      if(view.time<brain.workAt)return {input};
      brain.lastStation=target.id;return {input,action:{kind:"task",taskId:target.taskId}};
    }
    return {input:botDirection(map,me,target,brain)};
  }
  if(!brain.goal||view.time>=brain.goalAt||distance(me,brain.goal)<50){brain.goal=map.stations[Math.floor(random(brain)*map.stations.length)];brain.goalAt=view.time+25;}
  return {input:botDirection(map,me,brain.goal,brain)};
}

export function createBotMatch({name="",character="tecnoia",mapId="boreal",count=6,role="guardian",specialRoles=false,infiltrators=1,mode="classic",seed=1}={}) {
  if(![4,6,8,10,12,15].includes(count)||!["guardian","infiltrator","random"].includes(role))throw Error("Configuración de bots no válida.");
  if(!DEDUCTION_CHARACTERS.includes(character))character="tecnoia";
  const available=DEDUCTION_CHARACTERS.filter(c=>c!==character),rng=createBotBrain(0,seed);
  const first=role==="infiltrator"?0:role==="guardian"?1+Math.floor(random(rng)*(count-1)):Math.floor(random(rng)*count);
  const selected=chooseInfiltrators(count,infiltrators,n=>Math.floor(random(rng)*n));
  if(role==="infiltrator"&&!selected.includes(0))selected[0]=0;
  if(role==="guardian"&&selected.includes(0)){const other=Array.from({length:count-1},(_,i)=>i+1).find(i=>!selected.includes(i));selected[selected.indexOf(0)]=other;}
  // Preserve the original single-infiltrator seeded choice for existing bot rounds.
  if(infiltrators===1)selected[0]=first;
  const players=[{id:0,name:name.trim().slice(0,24)||"Tú",character},...Array.from({length:count-1},(_,i)=>({id:i+1,name:`${names[i]} · bot`,character:available[i%available.length]}))];
  const game=createDeduction(players,selected,getWorkshopMap(mapId).id,{mode,specialRoles,roleSeed:seed});
  return {game,brains:players.slice(1).map(p=>createBotBrain(p.id,seed)),inputs:{},nextThink:0};
}
export function stepBotMatch(match,input=still(),dt=.05) {
  if(!Number.isFinite(dt)||dt<=0||dt>.25||match.game.phase==="finished")return;
  const g=match.game;
  if(g.time+1e-8>=match.nextThink){
    match.nextThink=g.time+.25;
    for(const brain of match.brains){
      const decision=botDecision(deductionView(g,brain.id),brain);
      match.inputs[brain.id]=decision.input;
      if(decision.action)deductionAction(g,brain.id,decision.action);
    }
  }
  stepDeduction(g,{...match.inputs,0:input},dt);
}
