import test from "node:test";
import assert from "node:assert/strict";
import { createDeduction, deductionAction as act, deductionView, stepDeduction as step } from "../src/game/deduction/rules.js";
import { workshopMode } from "../src/game/deduction/pursuitMode.js";
import { createBotMatch, createBotBrain, botDecision, stepBotMatch } from "../src/game/deduction/bots.js";
import { WORKSHOP_MAPS, canStandOnMap } from "../src/game/deduction/maps.js";
import { reportStatus, workshopInteraction, workshopObjective } from "../src/game/deduction/orientation.js";
const roster=Array.from({length:4},(_,id)=>({id,name:`Persona ${id}`,character:"tecnoia"}));
const game=()=>{const g=createDeduction(roster,0,"boreal",{mode:"pursuit"});g.phase="playing";g.time=30;g.playTime=25;return g;};
test("pursuit is an explicit separate mode, with one known pursuer and no special roles",()=>{
  assert.equal(workshopMode(),"classic");assert.throws(()=>workshopMode("other"));assert.throws(()=>workshopMode("pursuit",2));assert.throws(()=>workshopMode("pursuit",1,true));
  assert.throws(()=>createDeduction(roster,0,"boreal",{mode:"pursuit",specialRoles:true}));
  const g=game();assert.equal(g.players[0].tasks.length,0);assert.equal(g.players[1].tasks.length,3);assert.equal(g.specialRoles,false);
  Object.assign(g.players[0],{x:1800,y:1200});const view=deductionView(g,1);
  assert.equal(view.mode,"pursuit");assert.equal(view.activeGuardians,3);assert.equal(view.roster[0].role,"infiltrator");assert.equal(view.players.some(p=>p.id===0),false,"known identity is not a position broadcast");
  assert.equal(view.vision,280);assert.equal(deductionView(g,0).vision,420);assert.equal(view.self.special,null);
});
test("pursuit rejects meetings, reporting, sabotage, discovery and abilities even through direct actions",()=>{
  const g=game();g.bodies=[{id:2,x:g.players[1].x,y:g.players[1].y}];
  for(const id of [0,1])for(const kind of ["meeting","report","sabotage","repair","ability","inspect","passage","gardenGate"])assert.equal(act(g,id,{kind}),false,`${id}/${kind}`);
  assert.equal(g.phase,"playing");assert.equal(g.sabotage,null);assert.equal(reportStatus(deductionView(g,1)).ready,false);assert.equal(workshopInteraction(deductionView(g,0)),null);assert.match(workshopObjective(deductionView(g,0)).title,/Encuentra/);
});
test("a pursuer must find every guardian rather than win at parity, and cooldown still applies",()=>{
  const g=game();for(const p of g.players)Object.assign(p,{x:1800,y:1200});Object.assign(g.players[0],{x:490,y:220});
  for(const id of [1,2,3]){Object.assign(g.players[id],{x:480,y:220});if(id>1){assert.equal(act(g,0,{kind:"eliminate"}),false);g.time=g.players[0].killAt;}
    assert.equal(act(g,0,{kind:"eliminate"}),true);assert.equal(g.phase,id===3?"finished":"playing");
  }
  assert.equal(g.winner,"infiltrator");assert.equal(g.reason,"caught");
});
test("support tasks can win pursuit and surviving the fixed clock also wins for guardians",()=>{
  const tasks=game();tasks.players[1].alive=false;tasks.players[2].alive=false;for(const p of tasks.players.filter(p=>p.role==="guardian"))for(const t of p.tasks)t.done=true;step(tasks);assert.equal(tasks.winner,"guardians");assert.equal(tasks.reason,"tasks");
  const clock=game();clock.playTime=479.99;step(clock);assert.equal(clock.winner,"guardians");assert.equal(clock.reason,"survival");
});
test("pursuit bots flee visible pursuers, pursue despite witnesses and do not stop to report lost signals",()=>{
  const match=createBotMatch({role:"guardian",count:4,mode:"pursuit",seed:2}),g=match.game;g.phase="playing";g.time=30;g.playTime=25;
  const pursuer=g.players.find(p=>p.role==="infiltrator"),guardian=g.players[0];Object.assign(guardian,{x:490,y:220});Object.assign(pursuer,{x:480,y:220});
  const flee=botDecision(deductionView(g,0),createBotBrain(0,3));assert.ok(Math.hypot(flee.input.x,flee.input.y)>0);assert.equal(flee.action,undefined);
  pursuer.killAt=0;const hunt=botDecision(deductionView(g,pursuer.id),createBotBrain(pursuer.id,3));assert.equal(hunt.action.kind,"eliminate");
  assert.equal(act(g,pursuer.id,hunt.action),true);pursuer.killAt=g.time+25;const next=botDecision(deductionView(g,pursuer.id),createBotBrain(pursuer.id,3));assert.notEqual(next.action?.kind,"report");
});
test("pursuit bots navigate all scenarios without crossing walls while classic remains the default",()=>{
  assert.equal(createBotMatch().game.mode,"classic");
  for(const map of WORKSHOP_MAPS){const match=createBotMatch({count:6,mode:"pursuit",mapId:map.id,seed:27});for(let i=0;i<350;i++)stepBotMatch(match,{x:0,y:0});for(const p of match.game.players.filter(p=>p.alive))assert.ok(canStandOnMap(map,p.x,p.y),`${map.id}/${p.id}`);}
});
