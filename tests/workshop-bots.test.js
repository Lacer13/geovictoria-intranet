import test from "node:test";
import assert from "node:assert/strict";
import { createBotMatch, createBotBrain, botDecision, observeBot, stepBotMatch } from "../src/game/deduction/bots.js";
import { connectWorkshopBots } from "../src/game/deduction/botConnection.js";
import { botRoute, canWalkBetween } from "../src/game/deduction/botNavigation.js";
import { WORKSHOP_MAPS, mapForGame, canStandOnMap } from "../src/game/deduction/maps.js";
import { deductionAction, deductionView, stepDeduction } from "../src/game/deduction/rules.js";
import { recordSignalLoss } from "../src/game/deduction/signalEvents.js";

const still={x:0,y:0};
const place=(player,point)=>Object.assign(player,{x:point.x,y:point.y});
test("solo setup creates distinct bots and exactly one infiltrator for both chosen roles and every team size",()=>{
  for(const count of [4,6,8])for(const role of ["guardian","infiltrator","random"]){
    const m=createBotMatch({count,role,seed:39});
    assert.equal(m.game.players.length,count);assert.equal(m.brains.length,count-1);
    assert.equal(m.game.players.filter(p=>p.role==="infiltrator").length,1);
    assert.equal(new Set(m.game.players.map(p=>p.character)).size,count);
    if(role!=="random")assert.equal(m.game.players[0].role,role);
    assert.equal(deductionView(m.game,0).roster.some(p=>Object.hasOwn(p,"role")),false);
  }
  assert.throws(()=>createBotMatch({count:9}));
});
test("bots find standable routes from the plaza to every physical station without walking through furniture",()=>{
  for(const map of WORKSHOP_MAPS)for(const target of map.stations){
    const path=botRoute(map,map.meeting,target);
    assert.ok(path?.length,`${map.id}/${target.id}`);let at=map.meeting;
    for(const next of path){assert.ok(canWalkBetween(map,at,next));at=next;}
    assert.ok(Math.hypot(at.x-target.x,at.y-target.y)<=42);
  }
});
test("guardians really complete routes on every map and win against an inactive human infiltrator",()=>{
  for(const map of WORKSHOP_MAPS){
    const m=createBotMatch({mapId:map.id,role:"infiltrator",seed:82});
    for(let i=0;i<12000&&m.game.phase!=="finished";i++)stepBotMatch(m,still,.05);
    assert.equal(m.game.phase,"finished",map.id);assert.equal(m.game.winner,"guardians",map.id);assert.equal(m.game.reason,"tasks");
    for(const p of m.game.players.slice(1)){assert.ok(p.tasks.every(t=>t.done));assert.ok(canStandOnMap(map,p.x,p.y));}
    assert.ok(m.game.playTime>55,"bots leave time to explore and react");
  }
});
test("a bot cannot infer the role or location of someone outside its personalized view",()=>{
  const m=createBotMatch({role:"infiltrator",seed:15}),g=m.game;
  g.phase="playing";g.time=8;
  const map=mapForGame(g),p=g.players[1];place(p,map.stations[0]);
  place(g.players[0],map.stations[5]);
  const view=deductionView(g,1);assert.equal(view.players.some(p=>p.id===0),false);
  const brain=createBotBrain(1,13),before=botDecision(view,brain);
  const changed=structuredClone(g);place(changed.players[0],map.stations[3]);
  [changed.players[0].role,changed.players[2].role]=[changed.players[2].role,changed.players[0].role];
  assert.deepEqual(botDecision(deductionView(changed,1),createBotBrain(1,13)),before);
  assert.equal(brain.seen[0],undefined);assert.equal(Object.keys(brain.suspects).length,0);
});
test("autonomous rounds reach a consistent result with reports and votes at all supported team sizes",()=>{
  for(const map of WORKSHOP_MAPS)for(const count of [4,6,8]){
    const m=createBotMatch({mapId:map.id,count,role:"guardian",seed:42});let reports=0,phase=m.game.phase;
    for(let i=0;i<16000&&m.game.phase!=="finished";i++){stepBotMatch(m,still,.05);if(m.game.phase==="meeting"&&phase!=="meeting")reports++;phase=m.game.phase;}
    assert.equal(m.game.phase,"finished",`${map.id}/${count}`);assert.ok(["guardians","infiltrator"].includes(m.game.winner));assert.ok(reports>0);
    assert.ok(m.game.players.some(p=>!p.alive));
  }
});
test("only a visible signal event supplies eyewitness evidence and a later vote; blind bots omit",()=>{
  const m=createBotMatch({role:"infiltrator",count:6,seed:3}),g=m.game;
  g.phase="playing";g.time=30;g.playTime=25;
  const [actor,witness,victim,blind]=g.players,map=mapForGame(g);
  Object.assign(actor,{x:map.meeting.x,y:map.meeting.y});Object.assign(victim,{x:actor.x+40,y:actor.y});Object.assign(witness,{x:actor.x,y:actor.y+50});place(blind,map.stations[0]);
  const seen=createBotBrain(witness.id),unseen=createBotBrain(blind.id);
  recordSignalLoss(g,actor,victim,map);victim.alive=false;
  observeBot(deductionView(g,witness.id),seen);observeBot(deductionView(g,blind.id),unseen);
  assert.equal(seen.suspects[actor.id],8);assert.equal(unseen.suspects[actor.id],undefined);
  assert.equal(deductionAction(g,actor.id,{kind:"meeting"}),true);
  while(g.time<g.meeting.discussionUntil+8)stepDeduction(g,{},.05);
  seen.meetingAt=g.meeting.startedAt;seen.spoke=true;unseen.meetingAt=g.meeting.startedAt;unseen.spoke=true;
  assert.deepEqual(botDecision(deductionView(g,witness.id),seen).action,{kind:"vote",target:actor.id});
  assert.deepEqual(botDecision(deductionView(g,blind.id),unseen).action,{kind:"vote",target:"skip"});
});
test("nearby bots report actual lost signals and send messages and delayed votes through the normal meeting",()=>{
  const m=createBotMatch({role:"guardian",count:4,seed:2}),g=m.game,map=mapForGame(g);
  g.phase="playing";g.time=30;g.playTime=25;g.players[3].alive=false;
  g.bodies=[{id:3,x:map.meeting.x,y:map.meeting.y}];place(g.players[2],map.meeting);
  for(let i=0;i<70&&g.phase==="playing";i++)stepBotMatch(m,still,.05);
  assert.equal(g.phase,"meeting");assert.equal(g.meeting.kind,"report");
  for(let i=0;i<600&&g.phase==="meeting";i++)stepBotMatch(m,still,.05);
  assert.ok(g.meeting.messages.length>0);assert.ok(Object.keys(g.meeting.votes).some(id=>id!=="0"));
  assert.equal(Object.hasOwn(g.meeting.votes,0),false);
});
test("an infiltrator bot deactivates only at legal range and can sabotage; guardian bots repair the real energy panels",()=>{
  const m=createBotMatch({role:"guardian",count:6,seed:4}),g=m.game,map=mapForGame(g),actor=g.players.find(p=>p.role==="infiltrator");
  g.phase="playing";g.time=30;g.playTime=25;actor.killAt=0;actor.sabotageAt=9999;
  place(actor,map.stations[0]);Object.assign(g.players[0],{x:actor.x,y:actor.y+40});
  for(const p of g.players.filter(p=>p.id!==0&&p.id!==actor.id))place(p,map.stations[3]);
  stepBotMatch(m,still,.05);assert.equal(g.players[0].alive,false);
  actor.sabotageAt=0;actor.killAt=9999;
  assert.equal(deductionAction(g,actor.id,{kind:"sabotage",sabotageKind:"energy"}),true);
  let panel=0;for(const p of g.players.filter(p=>p.role==="guardian"&&p.alive)){place(p,map.reactors[panel++%2]);}
  for(let i=0;i<20&&g.sabotage;i++)stepBotMatch(m,still,.05);
  assert.equal(g.sabotage,null);
});
test("a complete bot vote keeps the five-second reveal before announcing a winner",()=>{
  const m=createBotMatch({role:"infiltrator",count:4,seed:8}),g=m.game,map=mapForGame(g);
  g.phase="playing";g.time=30;g.playTime=25;Object.assign(g.players[0],map.meeting);
  for(const b of m.brains){b.suspects[0]=8;}
  deductionAction(g,0,{kind:"meeting"});
  for(let i=0;i<650&&g.phase==="meeting";i++)stepBotMatch(m,still,.05);
  assert.equal(g.phase,"meeting");deductionAction(g,0,{kind:"vote",target:"skip"});
  assert.equal(g.phase,"verdict");assert.equal(g.lastVerdict.expelled,0);assert.equal(g.lastVerdict.expelledRole,"infiltrator");
  for(let i=0;i<90;i++)stepBotMatch(m,still,.05);assert.equal(g.phase,"verdict");
  for(let i=0;i<12;i++)stepBotMatch(m,still,.05);assert.equal(g.phase,"finished");assert.equal(g.winner,"guardians");
});
test("local pause and tab hiding freeze bots and the clock without catch-up; restart rejects old-round actions and close stops publishing",()=>{
  let now=0,callback,hidden=false,cleared=false,last,calls=0;
  const runtime={now:()=>now,every:f=>{callback=f;return 1;},clear:()=>{cleared=true;},hidden:()=>hidden};
  const c=connectWorkshopBots({role:"guardian",count:4,seed:1},state=>{last=state;calls++;},runtime);c.startInputs(()=>still);
  for(let i=0;i<60;i++){now+=100;callback();}assert.ok(last.game.time>=5);
  c.send({t:"pause",paused:true});const at=last.game.time;c.send({t:"act",round:1,action:"meeting"});
  now+=120000;callback();assert.equal(last.game.time,at);
  c.send({t:"pause",paused:false});now+=100;callback();assert.ok(last.game.time-at<.2);
  hidden=true;const before=last.game.time;now+=120000;callback();hidden=false;now+=100;callback();assert.ok(last.game.time-before<.2);
  c.send({t:"reset"});assert.equal(last.round,2);assert.equal(last.game.phase,"reveal");assert.equal(last.game.time,0);
  c.send({t:"act",round:1,action:"meeting"});assert.equal(last.game.phase,"reveal");
  c.close();const count=calls;now+=100;callback();assert.equal(calls,count);assert.equal(cleared,true);
});
