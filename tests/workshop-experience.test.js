import test from "node:test";
import assert from "node:assert/strict";
import { createDeduction, deductionAction, deductionView, deductionProgress, stepDeduction, REPORT_INTRO_SECONDS } from "../src/game/deduction/rules.js";
import { advancePracticeFrame, createPractice, practiceAction, practiceView, stepPractice } from "../src/game/deduction/practice.js";
import { WORKSHOP_MAPS, canStandOnMap, canMoveOnMap, canSeeOnMap, mapForGame } from "../src/game/deduction/maps.js";
import { taskDestination } from "../src/game/deduction/workshopTasks.js";
import { repairTargets, startSabotage } from "../src/game/deduction/workshopSabotage.js";
import { eliminationStatus, reportStatus, workshopObjective, workshopPlan, workshopInteraction } from "../src/game/deduction/orientation.js";
import { moveVisualPoint } from "../src/game/deduction/motion.js";
import { ambientVisible } from "../src/game/deduction/workshopAmbient.js";
import { MEETING_PHRASES, meetingMessage } from "../src/game/deduction/meetingMessages.js";
import WebSocket from "ws";
import { createArenaServer } from "../server/arena.mjs";

const roster=()=>Array.from({length:4},(_,id)=>({id,name:`Persona ${id}`,character:"tecnoia"}));
const round=(mapId="boreal")=>{const g=createDeduction(roster(),0,mapId);g.phase="playing";g.time=30;g.playTime=25;return g;};
const advance=(g,seconds)=>{for(let i=0;i<Math.ceil(seconds/.05);i++){if(g.practice)stepPractice(g);else stepDeduction(g);}};

test("meeting claims validate people and rooms without verifying or exposing hidden observations",()=>{
  for(const map of WORKSHOP_MAPS){
    const g=round(map.id);g.players[3].alive=false;const roster=g.players;
    assert.equal(meetingMessage(map,roster,1,{phrase:"seen",target:0,station:"regalos"}),"Vi a Persona 0 en Regalos.");
    assert.equal(meetingMessage(map,roster,1,{phrase:"found",target:3,station:"faro"}),"Encontré a Persona 3 desconectado en Faro.");
    assert.equal(meetingMessage(map,roster,1,{phrase:"where",target:0}),"¿Dónde estabas, Persona 0?");
    for(const phrase of MEETING_PHRASES){
      const action={phrase:phrase.id,...(phrase.person?{target:phrase.person==="inactive"?3:0}:{}),...(phrase.area?{station:"regalos"}:{})};
      assert.equal(typeof meetingMessage(map,roster,1,action),"string");
      if(phrase.person){assert.equal(meetingMessage(map,roster,1,{...action,target:1}),null);assert.equal(meetingMessage(map,roster,1,{...action,target:999}),null);assert.equal(meetingMessage(map,roster,1,{...action,target:"0"}),null);}
      if(phrase.area)assert.equal(meetingMessage(map,roster,1,{...action,station:"inventada"}),null);
    }
    assert.equal(meetingMessage(map,roster,1,{phrase:"found",target:0,station:"regalos"}),null);
    assert.equal(meetingMessage(map,roster,1,{phrase:"where",target:3}),null);
    assert.equal(meetingMessage(map,roster,1,{phrase:"custom",text:"texto libre"}),null);
    Object.assign(g.players[1],map.meeting);deductionAction(g,1,{kind:"meeting"});
    assert.equal(deductionAction(g,0,{kind:"message",phrase:"seen",target:1,station:"faro"}),true,"infiltrators can make claims even without witnessing them");
    const view=deductionView(g,2);assert.deepEqual(Object.keys(view.meeting.messages[0]).sort(),["id","text"]);
    assert.equal(view.roster.some(p=>"role"in p||"tasks"in p),false);
    assert.equal(deductionAction(g,0,{kind:"message",phrase:"where",target:1}),false,"cooldown still applies");
    assert.equal(deductionAction(g,3,{kind:"message",phrase:"skip"}),false,"support cannot send claims");
  }
});

test("report availability matches server range, sight, connection, phase and active status",()=>{
  for(const map of WORKSHOP_MAPS){
    for(const range of [79,80,80.1]){
      const g=round(map.id),p=g.players[1];Object.assign(p,map.meeting);g.players[2].alive=false;g.bodies=[{id:2,x:p.x+range,y:p.y}];
      const view=deductionView(g,1),ready=range<=80;
      assert.equal(reportStatus(view).ready,ready);
      assert.equal(reportStatus(view,false).ready,false);
      assert.equal(reportStatus(view,true,true).ready,false);
      assert.equal(reportStatus({...view,phase:"meeting"}).ready,false);
      assert.equal(deductionAction(g,1,{kind:"report"}),ready);
    }
    const g=round(map.id);g.players[1].alive=false;g.bodies=[{id:2,x:g.players[1].x,y:g.players[1].y}];
    assert.equal(reportStatus(deductionView(g,1)).ready,false);
    assert.equal(deductionAction(g,1,{kind:"report"}),false);
  }
  const g=round();Object.assign(g.players[1],{x:490,y:220});g.bodies=[{id:2,x:540,y:268}];
  assert.equal(reportStatus(deductionView(g,1)).ready,false);
  assert.equal(deductionAction(g,1,{kind:"report"}),false);
});

test("support crosses solid furniture and closed doors on every map, without leaving bounds or gaining active powers",()=>{
  for(const map of WORKSHOP_MAPS){
    const g=round(map.id),p=g.players[1];p.alive=false;
    for(const obstacle of map.obstacles){
      const from={x:obstacle.x+obstacle.w/2,y:obstacle.y+obstacle.h/2};
      assert.equal(canMoveOnMap(map,from.x,from.y,true),false);
      assert.equal(canMoveOnMap(map,from.x,from.y,false),true);
      Object.assign(p,from);const expected=moveVisualPoint(map,from,{x:1,y:0},50,false);
      stepDeduction(g,{1:{x:1,y:0}},.05);assert.equal(p.x,expected.x);assert.ok(p.x>from.x);
    }
    startSabotage(g,map,"doors");const closed=mapForGame(g),door=closed.closedDoors[0];
    Object.assign(p,{x:door.x+door.w/2,y:door.y+door.h/2});
    assert.equal(canMoveOnMap(closed,p.x,p.y,true),false);assert.equal(canMoveOnMap(closed,p.x,p.y,false),true);
    const x=p.x;stepDeduction(g,{1:{x:1,y:0}},.05);assert.ok(p.x>x);
    Object.assign(p,{x:38,y:38});stepDeduction(g,{1:{x:-1,y:-1}},.05);assert.equal(p.x,38);assert.equal(p.y,38);
    Object.assign(p,{x:map.width-38,y:map.height-38});stepDeduction(g,{1:{x:1,y:1}},.05);assert.equal(p.x,map.width-38);assert.equal(p.y,map.height-38);
    for(const point of [[NaN,100],[100,Infinity],[-10,100],[map.width,100]])assert.equal(canMoveOnMap(map,...point,false),false);
    for(const action of [{kind:"report"},{kind:"meeting"},{kind:"repair"},{kind:"sabotage"},{kind:"eliminate"}])assert.equal(deductionAction(g,1,action),false);
    const own=deductionView(g,1),other=deductionView(g,2);assert.ok(own.players.some(v=>v.id===1));assert.equal(other.players.some(v=>v.id===1),false);
    assert.equal(other.roster.some(v=>"role"in v||"tasks"in v),false);
  }
});

test("finishing the last support delivery wins for guardians on all maps; preparation and infiltrator coartadas do not",()=>{
  for(const map of WORKSHOP_MAPS){
    const g=round(map.id),p=g.players[1];p.alive=false;
    for(const member of g.players)for(const task of member.tasks)task.done=true;
    p.tasks=[{id:"envios",done:false,route:true,stage:0}];
    for(const task of g.players[0].tasks)task.done=false;
    assert.deepEqual(deductionProgress(g),{done:6,total:7});
    const origin=taskDestination(map,p.tasks[0]);Object.assign(p,{x:origin.x,y:origin.y});assert.equal(deductionAction(g,1,{kind:"task",taskId:"envios"}),true);finishPuzzle(g,1);
    assert.equal(p.tasks[0].stage,1);assert.equal(g.phase,"playing");assert.equal(deductionProgress(g).done,6);
    const destination=taskDestination(map,p.tasks[0]);Object.assign(p,{x:destination.x,y:destination.y});assert.equal(deductionAction(g,1,{kind:"task",taskId:"envios"}),true);finishPuzzle(g,1);
    assert.equal(g.phase,"finished");assert.equal(g.winner,"guardians");assert.equal(g.reason,"tasks");
    for(const member of g.players)assert.equal(deductionView(g,member.id).winner,"guardians");
  }
});
test("eliminate guidance agrees with the server for cooldown, proximity, walls and active role",()=>{
  const g=round(),map=mapForGame(g),actor=g.players[0],target=g.players[1];
  actor.killAt=35;
  assert.match(eliminationStatus(deductionView(g,0)).hint,/Recarga/);
  actor.killAt=0;
  for(const p of g.players.slice(1))Object.assign(p,{x:actor.x+200,y:actor.y});
  assert.match(eliminationStatus(deductionView(g,0)).hint,/Acércate/);
  Object.assign(target,{x:actor.x+40,y:actor.y});
  assert.equal(eliminationStatus(deductionView(g,0)).ready,true);
  assert.equal(eliminationStatus(deductionView(g,0),false).ready,false);
  const obstacle=map.obstacles.find(o=>o.kind==="desk");
  Object.assign(actor,{x:obstacle.x-5,y:obstacle.y+obstacle.h/2});
  Object.assign(target,{x:obstacle.x+obstacle.w+5,y:actor.y});
  assert.equal(eliminationStatus(deductionView(g,0)).ready,false);
  assert.equal(deductionAction(g,0,{kind:"eliminate"}),false);
  assert.equal(eliminationStatus(deductionView(g,1)).ready,false);
  Object.assign(actor,{x:map.meeting.x,y:map.meeting.y});
  Object.assign(target,{x:actor.x+40,y:actor.y});
  assert.equal(deductionAction(g,0,{kind:"eliminate"}),true);
  assert.match(eliminationStatus(deductionView(g,0)).hint,/Recarga/);
});

test("practice doors expire in real visible time at low frame rates without long movement jumps",()=>{
  for(const map of WORKSHOP_MAPS){
    const g=createPractice({mapId:map.id}),p=g.players[0],start={x:p.x,y:p.y};
    practiceAction(g,"sabotage",{sabotageKind:"doors"});
    assert.ok(g.sabotage);
    advancePracticeFrame(g,{x:1,y:0},1.5);
    assert.ok(Math.hypot(p.x-start.x,p.y-start.y)<60);
    assert.equal(practiceView(g).sabotage.remaining,9);
    for(let i=0;i<6;i++)advancePracticeFrame(g,{x:0,y:0},1.5);
    assert.equal(g.sabotage,null);
    assert.ok(Math.abs(g.playTime-10.5)<1e-8);
    const time=g.time;advancePracticeFrame(g,{x:0,y:0},NaN);assert.equal(g.time,time);
  }
});
function finishPuzzle(g,id=0) {
  let last;
  while(g.players[id].puzzle){advance(g,.2);const c=(g.practice?practiceView(g):deductionView(g,id)).self.puzzle;last={kind:"taskStep",attempt:c.attempt,step:c.step,value:c.target};assert.equal(deductionAction(g,id,last),true);}
  return last;
}

test("nearby missions can be completed while another mission remains pinned on every map",()=>{
  for(const map of WORKSHOP_MAPS){
    const g=createPractice({mapId:map.id}),p=g.players[0],regalos=map.stations.find(s=>s.id==="regalos");
    Object.assign(p,{x:regalos.x,y:regalos.y});
    assert.equal(workshopObjective(practiceView(g),"luces").target.id,"luces");
    const action=workshopInteraction(practiceView(g),"luces");assert.equal(action.taskId,"regalos");assert.match(action.label,/Ordenar regalos/);
    assert.equal(practiceAction(g,action.kind,{taskId:action.taskId}),true);assert.equal(p.puzzle.station,"regalos");finishPuzzle(g);
    assert.equal(p.tasks.find(t=>t.id==="regalos").done,true);assert.equal(workshopObjective(practiceView(g),"luces").taskId,"luces");
    assert.equal(workshopInteraction(practiceView(g),"luces").taskId,"envios");
  }
});

test("overlapping tasks use the pinned nearby task and routes still require their real destination",()=>{
  const g=createPractice(),map=mapForGame(g),p=g.players[0],regalos=map.stations.find(s=>s.id==="regalos");Object.assign(p,{x:regalos.x,y:regalos.y});
  const prepare=workshopInteraction(practiceView(g),"envios");assert.equal(prepare.taskId,"envios");assert.match(prepare.label,/Prepara el paquete/);
  practiceAction(g,prepare.kind,{taskId:prepare.taskId});finishPuzzle(g);assert.equal(p.tasks.find(t=>t.id==="envios").stage,1);
  assert.equal(workshopInteraction(practiceView(g),"envios").taskId,"regalos");
  const destination=map.stations.find(s=>s.id==="envios");Object.assign(p,{x:destination.x,y:destination.y});
  const deliver=workshopInteraction(practiceView(g),"luces");assert.equal(deliver.taskId,"envios");assert.match(deliver.label,/Despacha el paquete/);
  practiceAction(g,deliver.kind,{taskId:deliver.taskId});finishPuzzle(g);assert.equal(p.tasks.find(t=>t.id==="envios").done,true);
  assert.equal(workshopInteraction(practiceView(g),"envios"),null);
});

test("nearby interaction agrees with online rules for guardians, infiltrator coartadas and ghost tasks",()=>{
  for(const id of [0,1,2]){
    const g=round(),map=mapForGame(g),p=g.players[id],task=p.tasks[0],destination=taskDestination(map,task);Object.assign(p,{x:destination.x,y:destination.y});if(id===2)p.alive=false;
    const before=deductionProgress(g).done,action=workshopInteraction(deductionView(g,id),p.tasks[2].id);
    assert.equal(action.taskId,task.id);assert.equal(deductionAction(g,id,{kind:action.kind,taskId:action.taskId}),true);finishPuzzle(g,id);
    assert.equal(task.done,true);assert.equal(deductionProgress(g).done,before+(p.role==="infiltrator"?0:1));
    assert.notEqual(workshopInteraction(deductionView(g,id),task.id)?.taskId,task.id);
  }
});

test("repairs take priority only at their panel, while distance, walls and busy states still block tasks",()=>{
  const g=createPractice(),map=mapForGame(g),p=g.players[0],regalos=map.stations.find(s=>s.id==="regalos");Object.assign(p,{x:regalos.x,y:regalos.y});
  startSabotage(g,map,"lights");assert.equal(workshopObjective(practiceView(g),"luces").repair,true);assert.equal(workshopInteraction(practiceView(g),"luces").taskId,"regalos");
  g.sabotage=null;startSabotage(g,map,"communications");const antenna=map.stations.find(s=>s.id==="antena");Object.assign(p,{x:antenna.x,y:antenna.y});assert.equal(workshopInteraction(practiceView(g),"luces").kind,"repair");
  p.alive=false;assert.equal(workshopInteraction(practiceView(g),"luces").taskId,"antena");p.alive=true;g.sabotage=null;Object.assign(p,{x:regalos.x-55,y:regalos.y});
  const wall={x:regalos.x-30,y:regalos.y-25,w:5,h:50};map.walls.push(wall);try{assert.equal(workshopInteraction(practiceView(g),"regalos"),null);}finally{map.walls.pop();}
  Object.assign(p,{x:regalos.x,y:regalos.y});assert.equal(workshopInteraction(practiceView(g),"luces",false),null);
  for(const phase of ["reveal","meeting","verdict","finished"])assert.equal(workshopInteraction({...practiceView(g),phase},"luces"),null);
  for(const extra of [{self:{...practiceView(g).self,puzzle:{}}},{self:{...practiceView(g).self,channel:{}}},{discovery:{travel:{}}},{discovery:{inspection:{}}}])assert.equal(workshopInteraction({...practiceView(g),...extra},"luces"),null);
});

test("both delivery routes require both stations on all maps and survive a closed task",()=>{
  for(const map of WORKSHOP_MAPS)for(const taskId of ["envios","antena"]){
    const g=createPractice({mapId:map.id}),p=g.players[0],task=p.tasks.find(t=>t.id===taskId),origin=taskDestination(map,task);
    Object.assign(p,{x:origin.x,y:origin.y});assert.equal(practiceAction(g,"task",{taskId}),true);
    assert.equal(practiceAction(g,"cancelTask"),true);assert.equal(task.stage,0);
    practiceAction(g,"task",{taskId});const old=finishPuzzle(g);
    assert.equal(task.stage,1);assert.equal(task.done,false);assert.equal(practiceView(g).progress.done,0);
    assert.equal(deductionAction(g,0,old),false);
    assert.equal(practiceAction(g,"task",{taskId}),false,"cannot deliver at the origin");
    const destination=taskDestination(map,task);assert.notEqual(destination.id,origin.id);
    assert.equal(workshopObjective(practiceView(g),taskId).target.id,destination.id);
    const plan=workshopPlan(practiceView(g));assert.equal(plan.tasks.find(t=>t.id===taskId).x,destination.x);
    Object.assign(p,{x:destination.x,y:destination.y});practiceAction(g,"task",{taskId});finishPuzzle(g);
    assert.equal(task.done,true);assert.equal(practiceView(g).progress.done,1);
    assert.equal(practiceAction(g,"task",{taskId}),false);
  }
});

test("carried route progress survives a meeting, supports a ghost, and coartadas add no points",()=>{
  const g=round(),p=g.players[1],map=mapForGame(g);p.tasks=[{id:"envios",done:false,route:true,stage:0}];
  const origin=taskDestination(map,p.tasks[0]);Object.assign(p,{x:origin.x,y:origin.y});deductionAction(g,1,{kind:"task",taskId:"envios"});finishPuzzle(g,1);
  Object.assign(p,{x:map.meeting.x,y:map.meeting.y});assert.equal(deductionAction(g,1,{kind:"meeting"}),true);assert.equal(p.tasks[0].stage,1);
  g.phase="playing";p.alive=false;const destination=taskDestination(map,p.tasks[0]);Object.assign(p,{x:destination.x,y:destination.y});assert.equal(deductionAction(g,1,{kind:"task",taskId:"envios"}),true);finishPuzzle(g,1);
  assert.equal(p.tasks[0].done,true);assert.equal(deductionProgress(g).done,1);
  assert.equal("tasks" in deductionView(g,2).roster.find(m=>m.id===1),false);
  const c=round();c.players[0].tasks=[{id:"envios",done:false,route:true,stage:1}];Object.assign(c.players[0],{x:destination.x,y:destination.y});deductionAction(c,0,{kind:"task",taskId:"envios"});finishPuzzle(c);assert.equal(deductionProgress(c).done,0);
});

test("task selection cannot operate another participant's task or skip an empty-handed route",()=>{
  const g=round(),p=g.players[1],map=mapForGame(g);p.tasks=[{id:"envios",done:false,route:true,stage:0}];
  const end=map.stations.find(s=>s.id==="envios");Object.assign(p,{x:end.x,y:end.y});assert.equal(deductionAction(g,1,{kind:"task",taskId:"envios"}),false);
  assert.equal(deductionAction(g,1,{kind:"task",taskId:"luces"}),false);
});

test("only a living infiltrator with a ready cooldown can start a known sabotage",()=>{
  const g=round();assert.equal(deductionAction(g,1,{kind:"sabotage",sabotageKind:"lights"}),false);
  assert.equal(deductionAction(g,0,{kind:"sabotage",sabotageKind:"invented"}),false);assert.equal(g.sabotage,null);
  assert.equal(deductionAction(g,0,{kind:"sabotage",sabotageKind:"lights"}),true);
  assert.equal(deductionAction(g,0,{kind:"sabotage",sabotageKind:"energy"}),false);
  advance(g,30.1);assert.equal(g.sabotage,null);assert.equal(g.phase,"playing");
  assert.equal(deductionAction(g,0,{kind:"sabotage",sabotageKind:"communications"}),false);
  advance(g,10);assert.equal(deductionAction(g,0,{kind:"sabotage",sabotageKind:"communications"}),true);
});

test("lights use a short vision radius and a validated circuit puzzle, not an instant repair",()=>{
  const g=round(),map=mapForGame(g);deductionAction(g,0,{kind:"sabotage",sabotageKind:"lights"});
  assert.equal(deductionView(g,1).vision,110);const p=g.players[1],panel=repairTargets(map,g.sabotage)[0];
  assert.equal(deductionAction(g,1,{kind:"repair"}),false);Object.assign(p,{x:panel.x,y:panel.y});assert.equal(deductionAction(g,1,{kind:"repair"}),true);
  assert.equal(p.puzzle.type,"wires");assert.equal(g.sabotage.kind,"lights");
  assert.equal(deductionAction(g,1,{kind:"taskStep",attempt:p.puzzle.attempt,step:0,value:0}),false);
  finishPuzzle(g,1);assert.equal(g.sabotage,null);assert.equal(deductionView(g,1).vision,280);
});

test("communications hide objective guidance and plan tasks, preserve sight, and repair at the antenna",()=>{
  const g=round(),map=mapForGame(g);deductionAction(g,0,{kind:"sabotage",sabotageKind:"communications"});
  const view=deductionView(g,1);assert.equal(view.vision,280);assert.equal(workshopPlan(view).tasks.length,0);assert.equal(workshopObjective(view).target.id,"antena");
  const panel=repairTargets(map,g.sabotage)[0];assert.equal(panel.id,"antena");Object.assign(g.players[1],{x:panel.x,y:panel.y});deductionAction(g,1,{kind:"repair"});assert.equal(g.players[1].puzzle.type,"signal");finishPuzzle(g,1);assert.equal(g.sabotage,null);
  assert.equal(workshopPlan(deductionView(g,1)).tasks.length,3);
});

test("a repair completed by another player invalidates all old repair attempts",()=>{
  const g=round(),map=mapForGame(g);deductionAction(g,0,{kind:"sabotage",sabotageKind:"lights"});const panel=repairTargets(map,g.sabotage)[0];
  for(const id of [1,2]){Object.assign(g.players[id],{x:panel.x,y:panel.y});deductionAction(g,id,{kind:"repair"});}
  const c=deductionView(g,2).self.puzzle;finishPuzzle(g,1);assert.equal(g.players[2].puzzle,null);
  assert.equal(deductionAction(g,2,{kind:"taskStep",attempt:c.attempt,step:c.step,value:c.target}),false);
});

test("temporary doors avoid occupied thresholds, block sight and both physics paths, then reopen",()=>{
  for(const base of WORKSHOP_MAPS){
    const g=round(base.id),gate=base.doors[0];Object.assign(g.players[2],{x:gate.x+gate.w/2,y:gate.y+gate.h/2});
    assert.equal(deductionAction(g,0,{kind:"sabotage",sabotageKind:"doors"}),true);assert.equal(g.sabotage.closedDoors.includes(gate.id),false);
    const map=mapForGame(g),closed=base.doors.find(d=>g.sabotage.closedDoors.includes(d.id));assert.equal(canStandOnMap(map,closed.x+closed.w/2,closed.y+closed.h/2),false);
    const horizontal=closed.w>closed.h,a={x:closed.x+closed.w/2,y:closed.y-30},b={x:closed.x+closed.w/2,y:closed.y+42};
    if(!horizontal){a.x=closed.x-30;a.y=closed.y+closed.h/2;b.x=closed.x+42;b.y=a.y;}
    assert.equal(canSeeOnMap(map,a,b),false);const visual=moveVisualPoint(map,a,horizontal?{x:0,y:1}:{x:1,y:0},350);
    assert.ok(horizontal?visual.y<closed.y:visual.x<closed.x);
    advance(g,10.1);assert.equal(g.sabotage,null);assert.equal(g.phase,"playing");assert.equal(mapForGame(g),base);
  }
});

test("doors refuse to close if every available threshold is occupied",()=>{
  const g=round(),map=mapForGame(g);map.doors.forEach((d,i)=>Object.assign(g.players[i+1],{x:d.x+d.w/2,y:d.y+d.h/2}));
  const cooldown=g.players[0].sabotageAt;assert.equal(deductionAction(g,0,{kind:"sabotage",sabotageKind:"doors"}),false);assert.equal(g.sabotage,null);assert.equal(g.players[0].sabotageAt,cooldown);
});

test("noncritical failures expire without a loss; energy still requires both panels before its deadline",()=>{
  const g=round();deductionAction(g,0,{kind:"sabotage",sabotageKind:"communications"});advance(g,35.1);assert.equal(g.sabotage,null);assert.equal(g.phase,"playing");
  const e=round();deductionAction(e,0,{kind:"sabotage"});advance(e,45.1);assert.equal(e.phase,"finished");assert.equal(e.reason,"sabotage");
});

test("practice rehearses each sabotage without losing the round, and doors keep their short timeout",()=>{
  for(const kind of ["energy","lights","communications","doors"]){const g=createPractice();assert.equal(practiceAction(g,"sabotage",{sabotageKind:kind}),true);advance(g,50);assert.equal(g.phase,"playing");assert.equal(!!g.sabotage,kind!=="doors");assert.equal(practiceAction(g,"cancelSabotage"),true);assert.equal(g.sabotage,null);}
});

test("meetings show the report area and who voted without exposing any vote target before closure",()=>{
  const g=round(),map=mapForGame(g),zone=map.zones[0],p=g.players[1];Object.assign(p,{x:zone.x+160,y:zone.y+180});g.bodies=[{id:3,x:p.x+10,y:p.y}];
  assert.equal(deductionAction(g,1,{kind:"report"}),true);let view=deductionView(g,1);assert.equal(view.meeting.reportArea,zone.label);assert.deepEqual(view.meeting.votedIds,[]);
  assert.equal(deductionAction(g,1,{kind:"vote",target:0}),false);advance(g,REPORT_INTRO_SECONDS+20.1);assert.equal(deductionAction(g,1,{kind:"vote",target:0}),true);
  view=deductionView(g,2);assert.deepEqual(view.meeting.votedIds,[1]);assert.equal("votes" in view.meeting,false);assert.equal(view.meeting.hasVoted,false);assert.equal(g.lastVerdict,null);
  for(const id of [0,2,3])deductionAction(g,id,{kind:"vote",target:"skip"});assert.equal(g.phase,"verdict");assert.equal(g.lastVerdict.expelled,null);assert.equal(g.lastVerdict.votes.length,4);
});

test("reporting clears a noncritical failure and stale puzzles, while public messages remain rate limited",()=>{
  const g=round();startSabotage(g,mapForGame(g),"lights");g.players[1].puzzle={repairKind:"lights"};Object.assign(g.players[1],{x:1000,y:640});g.bodies=[{id:3,x:1000,y:640}];deductionAction(g,1,{kind:"report"});
  assert.equal(g.sabotage,null);assert.equal(g.players[1].puzzle,null);advance(g,REPORT_INTRO_SECONDS);
  assert.equal(deductionAction(g,1,{kind:"message",phrase:"skip"}),true);assert.equal(deductionAction(g,1,{kind:"message",phrase:"tasks"}),false);assert.equal(deductionView(g,1).meeting.messageIn,2);
});

test("furniture has solid footprints and only nearby unobstructed props animate without self-occlusion",()=>{
  for(const map of WORKSHOP_MAPS){
    for(const item of map.obstacles)assert.equal(canStandOnMap(map,item.x+item.w/2,item.y+item.h/2),false);
    const desk=map.obstacles.find(p=>p.kind==="desk"),viewer={x:desk.x-40,y:desk.y+desk.h/2};
    assert.equal(ambientVisible(map,viewer,desk,280),true);assert.equal(canSeeOnMap(map,viewer,{x:desk.x+desk.w/2,y:desk.y+desk.h/2}),false);
    assert.equal(ambientVisible(map,{x:map.meeting.x,y:map.meeting.y},desk,110),false);
  }
});

test("four real clients preserve a carried route on resume and transport typed sabotage and repair",async()=>{
  const server=createArenaServer(),peers=[];await new Promise(r=>server.server.listen(0,"127.0.0.1",r));
  const connect=async()=>{const ws=new WebSocket(`ws://127.0.0.1:${server.server.address().port}/deduccion`,{origin:"http://127.0.0.1:5187"}),p={ws,messages:[]};peers.push(p);ws.on("message",b=>p.messages.push(JSON.parse(b.toString())));await new Promise((resolve,reject)=>{ws.once("open",resolve);ws.once("error",reject);});p.send=m=>ws.send(JSON.stringify(m));return p;};
  const wait=async(p,predicate)=>{const until=Date.now()+5000;while(Date.now()<until){const m=p.messages.find(predicate);if(m)return m;await new Promise(r=>setTimeout(r,10));}throw Error("Missing workshop experience snapshot");};
  try{
    const host=await connect();host.send({t:"create",name:"Experiencia 0",character:"tecnoia",mapId:"boreal"});const joined=await wait(host,m=>m.t==="joined");
    for(let i=1;i<4;i++){const p=await connect();p.send({t:"join",code:joined.code,name:`Experiencia ${i}`,character:"armonia"});await wait(p,m=>m.t==="joined");}
    for(const p of peers)p.send({t:"ready",ready:true});await wait(host,m=>m.t==="state"&&m.players.length===4&&m.players.every(p=>p.ready));host.send({t:"start"});await wait(host,m=>m.t==="state"&&m.game);
    const room=server.deductionRooms.get(joined.code),g=room.game,map=mapForGame(g);g.phase="playing";g.time=30;g.playTime=25;g.players.forEach((p,i)=>{p.role=i===0?"infiltrator":"guardian";});
    const owner=peers[1],token=(await wait(owner,m=>m.t==="joined")).token,p=g.players[1];p.tasks=[{id:"envios",done:false,route:true,stage:0}];const origin=taskDestination(map,p.tasks[0]);Object.assign(p,{x:origin.x,y:origin.y});
    const act=(peer,action,extra={})=>peer.send({t:"act",round:room.round,action,...extra});act(owner,"task",{taskId:"envios"});let view=await wait(owner,m=>m.t==="state"&&m.game?.self.puzzle?.taskId==="envios");
    while(view.game.self.puzzle){const c=view.game.self.puzzle;await new Promise(r=>setTimeout(r,170));act(owner,"taskStep",{attempt:c.attempt,step:c.step,value:c.target});view=await wait(owner,m=>m.t==="state"&&(m.game?.self.puzzle?.attempt===c.attempt&&m.game.self.puzzle.step===c.step+1||m.game?.self.tasks.some(t=>t.id==="envios"&&t.stage===1)));}
    assert.equal(view.game.self.tasks[0].stage,1);assert.equal(view.game.self.tasks[0].done,false);
    assert.equal((await wait(peers[2],m=>m.t==="state"&&m.game?.phase==="playing")).game.roster.some(p=>"tasks"in p),false);
    owner.ws.close();await new Promise(r=>owner.ws.once("close",r));const recovered=await connect();recovered.send({t:"resume",code:joined.code,token});const resumed=await wait(recovered,m=>m.t==="state"&&m.game?.self.tasks.some(t=>t.id==="envios"&&t.stage===1));assert.equal(resumed.round,room.round);
    act(host,"sabotage",{sabotageKind:"lights"});await wait(peers[2],m=>m.t==="state"&&m.game?.sabotage?.kind==="lights");
    const panel=repairTargets(map,g.sabotage)[0];Object.assign(g.players[2],{x:panel.x,y:panel.y});act(peers[2],"repair");const repair=await wait(peers[2],m=>m.t==="state"&&m.game?.self.puzzle?.repairKind==="lights");assert.equal(repair.game.self.puzzle.type,"wires");assert.equal(repair.game.vision,110);
  }finally{for(const p of peers)p.ws.terminate();await server.close();}
});


test("a winning vote shows its full verdict before finishing and only reveals the expelled role",()=>{
  const g=round(),map=mapForGame(g);Object.assign(g.players[1],map.meeting);
  deductionAction(g,1,{kind:"meeting"});advance(g,20.1);
  for(const id of [0,1,2])deductionAction(g,id,{kind:"vote",target:0});
  assert.equal(deductionView(g,2).lastVerdict,null);assert.equal(deductionView(g,2).roster.some(p=>"role" in p),false);
  deductionAction(g,3,{kind:"vote",target:0});
  const at=g.time;
  for(const p of g.players){const v=deductionView(g,p.id);assert.equal(v.phase,"verdict");assert.equal(v.lastVerdict.expelledRole,"infiltrator");assert.equal(v.lastVerdict.resolvedAt,at);assert.equal(v.roster.some(p=>"role" in p),false);}
  assert.equal(g.winner,null);assert.equal(deductionAction(g,1,{kind:"meeting"}),false);advance(g,4.8);assert.equal(g.phase,"verdict");
  advance(g,.3);assert.equal(g.phase,"finished");assert.equal(g.winner,"guardians");assert.equal(g.reason,"vote");
});

test("a wrong expulsion reveals a guardian, preserves other secrets, and continues with ghost tasks",()=>{
  const g=round(),map=mapForGame(g);Object.assign(g.players[1],map.meeting);deductionAction(g,1,{kind:"meeting"});advance(g,20.1);
  for(const id of [0,1,2,3])deductionAction(g,id,{kind:"vote",target:1});
  assert.equal(g.lastVerdict.expelledRole,"guardian");assert.equal(g.players[1].alive,false);assert.equal(deductionView(g,2).roster.some(p=>"role"in p),false);
  advance(g,5.1);assert.equal(g.phase,"playing");assert.equal(g.winner,null);
  assert.equal(deductionView(g,1).self.tasks.length,3);assert.equal(deductionView(g,1).lastVerdict.expelledRole,"guardian");
});

test("ties and omissions reveal no role, and a parity loss waits for the expulsion scene",()=>{
  for(const kind of ["tie","skip","parity"]){
    const g=round(),map=mapForGame(g);if(kind==="parity")g.players[3].alive=false;
    Object.assign(g.players[1],map.meeting);deductionAction(g,1,{kind:"meeting"});advance(g,20.1);
    for(const p of g.players.filter(p=>p.alive))deductionAction(g,p.id,{kind:"vote",target:kind==="skip"?"skip":kind==="parity"?1:p.id<2?1:2});
    assert.equal(g.phase,"verdict");assert.equal(g.winner,null);
    assert.equal(g.lastVerdict.expelledRole,kind==="parity"?"guardian":null);
    advance(g,5.1);assert.equal(g.phase,kind==="parity"?"finished":"playing");
    if(kind==="parity")assert.equal(g.winner,"infiltrator");
  }
});

test("four clients receive the same server-confirmed expulsion role and can reconnect during the scene",async()=>{
  const server=createArenaServer(),peers=[];await new Promise(r=>server.server.listen(0,"127.0.0.1",r));
  const connect=async()=>{const ws=new WebSocket(`ws://127.0.0.1:${server.server.address().port}/deduccion`,{origin:"http://127.0.0.1:5187"}),p={ws,messages:[]};peers.push(p);ws.on("message",b=>p.messages.push(JSON.parse(b)));await new Promise((resolve,reject)=>{ws.once("open",resolve);ws.once("error",reject);});p.send=m=>ws.send(JSON.stringify(m));return p;};
  const wait=async(p,test)=>{const end=Date.now()+5000;while(Date.now()<end){const result=p.messages.find(test);if(result)return result;await new Promise(r=>setTimeout(r,10));}throw Error("Missing verdict snapshot");};
  try{
    const host=await connect();host.send({t:"create",name:"Voto 0",character:"tecnoia",mapId:"boreal"});const joined=await wait(host,m=>m.t==="joined");
    for(let i=1;i<4;i++){const p=await connect();p.send({t:"join",code:joined.code,name:`Voto ${i}`,character:"ordenia"});await wait(p,m=>m.t==="joined");}
    for(const p of peers)p.send({t:"ready",ready:true});await wait(host,m=>m.t==="state"&&m.players.length===4&&m.players.every(p=>p.ready));host.send({t:"start"});await wait(host,m=>m.t==="state"&&m.game);
    const room=server.deductionRooms.get(joined.code),g=room.game;g.phase="playing";g.time=30;g.playTime=25;const target=g.players.find(p=>p.role==="guardian");
    host.send({t:"act",round:room.round,action:"meeting"});await wait(host,m=>m.t==="state"&&m.game?.phase==="meeting");g.time=g.meeting.discussionUntil+.1;
    await wait(host,m=>m.t==="state"&&m.game?.phase==="meeting"&&m.game.meeting.discussionRemaining===0);
    await new Promise(r=>setTimeout(r,170));
    for(const p of peers)p.send({t:"act",round:room.round,action:"vote",target:target.id});
    for(const p of peers){const state=await wait(p,m=>m.t==="state"&&m.game?.phase==="verdict");assert.equal(state.game.lastVerdict.expelled,target.id);assert.equal(state.game.lastVerdict.expelledRole,"guardian");assert.equal(state.game.roster.some(p=>"role"in p),false);}
    const token=(await wait(peers[1],m=>m.t==="joined")).token;peers[1].ws.close();await new Promise(r=>peers[1].ws.once("close",r));const resumed=await connect();resumed.send({t:"resume",code:joined.code,token});
    const view=await wait(resumed,m=>m.t==="state"&&m.game?.phase==="verdict");assert.equal(view.game.lastVerdict.resolvedAt,g.lastVerdict.resolvedAt);assert.equal(view.game.lastVerdict.expelledRole,"guardian");
  }finally{for(const p of peers)p.ws.terminate();await server.close();}
});
