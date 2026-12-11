import test from "node:test";
import assert from "node:assert/strict";
import { createDeduction, deductionAction as act, deductionView, stepDeduction as step, PLAYER_COLORS } from "../src/game/deduction/rules.js";
import { chooseInfiltrators, minimumPlayers } from "../src/game/deduction/matchConfig.js";
import { WORKSHOP_MAPS, canStandOnMap } from "../src/game/deduction/maps.js";
import { createBotMatch, botDecision, createBotBrain } from "../src/game/deduction/bots.js";
import { eliminationStatus } from "../src/game/deduction/orientation.js";
const roster=n=>Array.from({length:n},(_,id)=>({id,name:`Persona ${id}`,character:"tecnoia"}));
const game=(n=8)=>{const g=createDeduction(roster(n),[0,1],"boreal");g.phase="playing";g.time=30;g.playTime=25;return g;};
const advance=(g,s)=>{for(let i=0;i<Math.ceil(s/.05);i++)step(g);};
test("expanded teams validate 4–15 unique IDs, two infiltrators require seven, and every map has valid spawns",()=>{
  assert.equal(minimumPlayers(1),4);assert.equal(minimumPlayers(2),7);assert.throws(()=>minimumPlayers(3));
  assert.throws(()=>createDeduction(roster(6),[0,1]));assert.throws(()=>createDeduction(roster(16),0));assert.throws(()=>createDeduction(roster(8),[0,0]));assert.throws(()=>createDeduction(roster(8),[0,1,2]));
  assert.deepEqual(chooseInfiltrators(15,2,()=>0),[0,1]);assert.throws(()=>chooseInfiltrators(6,2,()=>0));
  assert.equal(new Set(PLAYER_COLORS).size,15);
  for(const map of WORKSHOP_MAPS)for(const count of [7,10,15]){
    const g=createDeduction(roster(count),[0,count-1],map.id,{specialRoles:true,roleSeed:3});assert.equal(g.players.filter(p=>p.role==="infiltrator").length,2);
    for(const p of g.players)assert.ok(canStandOnMap(map,p.x,p.y),`${map.id}/${count}/${p.id}`);
  }
});
test("only infiltrators learn their teammate and cannot deactivate them; guardian views keep both roles secret",()=>{
  const g=game(),a=g.players[0],ally=g.players[1];
  for(const p of g.players)Object.assign(p,{x:1800,y:1200});Object.assign(a,{x:490,y:220});Object.assign(ally,{x:480,y:220});
  assert.deepEqual(deductionView(g,0).self.allies,[1]);assert.deepEqual(deductionView(g,1).self.allies,[0]);assert.deepEqual(deductionView(g,2).self.allies,[]);
  assert.ok(deductionView(g,2).roster.every(p=>!("role"in p)&&!("allies"in p)));assert.equal(act(g,0,{kind:"eliminate"}),false);
  assert.equal(eliminationStatus(deductionView(g,0)).ready,false);
  const brain=createBotBrain(0,2),decision=botDecision(deductionView(g,0),brain);assert.notEqual(decision.action?.kind,"eliminate");
  Object.assign(g.players[2],{x:470,y:220});assert.equal(eliminationStatus(deductionView(g,0)).ready,true);assert.equal(act(g,0,{kind:"eliminate"}),true);assert.equal(ally.alive,true);assert.equal(g.players[2].alive,false);
});
test("expelling one of two infiltrators continues the round; the last expulsion wins with an accurate verdict",()=>{
  const g=game(8);
  for(const target of [0,1]){
    g.nextEmergencyAt=0;const caller=g.players.find(p=>p.alive&&p.role==="guardian"&&!p.emergencyUsed);Object.assign(caller,WORKSHOP_MAPS[0].meeting);
    assert.equal(act(g,caller.id,{kind:"meeting"}),true);advance(g,20.1);
    for(const p of g.players.filter(p=>p.alive))act(g,p.id,{kind:"vote",target});
    assert.equal(g.phase,"verdict");assert.equal(g.lastVerdict.roundEnds,target===1);assert.equal(g.lastVerdict.infiltratorsRemaining,1-target);advance(g,5.1);
    assert.equal(g.phase,target===0?"playing":"finished");
  }
  assert.equal(g.winner,"guardians");
});
test("two-infiltrator parity and tasks, including support tasks, resolve the correct winning team",()=>{
  const parity=game(7);for(const p of parity.players.filter(p=>p.role==="guardian").slice(0,3))p.alive=false;step(parity);assert.equal(parity.winner,"infiltrator");
  const tasks=game(8);tasks.players[2].alive=false;tasks.players[3].alive=false;for(const p of tasks.players.filter(p=>p.role==="guardian"))for(const t of p.tasks)t.done=true;step(tasks);assert.equal(tasks.winner,"guardians");assert.equal(tasks.reason,"tasks");
});
test("large bot matches use distinct names and valid characters, with the selected base role and private teammates",()=>{
  for(const count of [8,10,12,15])for(const role of ["guardian","infiltrator","random"]){const m=createBotMatch({count,infiltrators:2,role,seed:5,specialRoles:true});assert.equal(m.game.players.length,count);assert.equal(new Set(m.game.players.map(p=>p.name)).size,count);assert.equal(m.game.players.filter(p=>p.role==="infiltrator").length,2);assert.ok(m.game.players.every(p=>typeof p.character==="string"));if(role!=="random")assert.equal(m.game.players[0].role,role);}
});
