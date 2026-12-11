import test from "node:test";
import assert from "node:assert/strict";
import { createDeduction, deductionAction as act, deductionView, stepDeduction } from "../src/game/deduction/rules.js";
import { assignSpecialRoles, specialRoleAction, specialRoleView, expireSpecialRoles, roleAbilityTarget } from "../src/game/deduction/specialRoles.js";
import { getWorkshopMap } from "../src/game/deduction/maps.js";
const roster=Array.from({length:6},(_,id)=>({id,name:`Persona ${id}`,character:"tecnoia"}));
const start=()=>{const g=createDeduction(roster,0,"boreal");g.phase="playing";g.time=30;g.playTime=25;assignSpecialRoles(g,{specialRoles:true,roleSeed:12});return g;};
test("optional special roles are assigned independently of characters, privately and without replacing base roles",()=>{
  const classic=createDeduction(roster,0,"boreal");assignSpecialRoles(classic);assert.equal(classic.specialRoles,false);assert.ok(classic.players.every(p=>!p.specialRole));
  const assigned=new Set();
  for(let seed=1;seed<=40;seed++){
    const g=createDeduction(roster,0,"boreal");assignSpecialRoles(g,{specialRoles:true,roleSeed:seed});
    assert.equal(g.players.filter(p=>p.specialRole==="watcher").length,1);assert.equal(g.players.filter(p=>p.specialRole==="technician").length,1);assert.ok(!g.players[0].specialRole);
    assigned.add(g.players.find(p=>p.specialRole==="watcher").id);
  }
  assert.ok(assigned.size>2);
  assert.throws(()=>assignSpecialRoles(classic,{specialRoles:"yes"}));
});
test("watcher validates range, sight, living target and readiness, then exposes only its private temporary beacon",()=>{
  const g=start(),p=g.players.find(p=>p.specialRole==="watcher"),target=g.players[0];
  Object.assign(p,{x:490,y:220});Object.assign(target,{x:540,y:268});
  assert.equal(specialRoleAction(g,p,{kind:"ability",target:target.id}),false,"walls block selection");
  Object.assign(target,{x:900,y:220});assert.equal(specialRoleAction(g,p,{kind:"ability",target:target.id}),false);
  Object.assign(target,{x:480,y:220});
  assert.equal(specialRoleAction(g,p,{kind:"ability",target:p.id}),false);
  target.alive=false;assert.equal(specialRoleAction(g,p,{kind:"ability",target:target.id}),false);target.alive=true;
  p.puzzle={};assert.equal(specialRoleAction(g,p,{kind:"ability",target:target.id}),false);p.puzzle=null;
  assert.equal(specialRoleAction(g,p,{kind:"ability",target:target.id}),true);
  Object.assign(target,{x:1000,y:600});const own=specialRoleView(g,p);
  assert.equal(own.beacon.x,1000);assert.equal(own.beacon.name,target.name);assert.equal("role"in own.beacon,false);assert.equal(own.cooldown,45);
  assert.equal(specialRoleAction(g,p,{kind:"ability",target:target.id}),false);
  for(const other of g.players.filter(t=>t.id!==p.id))assert.equal(specialRoleView(g,other)?.beacon??null,null);
  g.sabotage={kind:"communications",repaired:[]};expireSpecialRoles(g);assert.equal(p.tracking,null);g.sabotage=null;
  p.abilityAt=0;Object.assign(target,{x:480,y:220});specialRoleAction(g,p,{kind:"ability",target:target.id});g.playTime+=12;expireSpecialRoles(g);assert.equal(p.tracking,null);
});
test("technician repairs only local lights or communications, respects cooldown and cannot bypass critical cooperation",()=>{
  for(const mapId of ["boreal","aurora","nebula"]){
    const g=start();g.mapId=mapId;const p=g.players.find(p=>p.specialRole==="technician"),map=getWorkshopMap(mapId);
    Object.assign(p,map.reactors[0]);g.sabotage={kind:"energy",serial:1,repaired:[]};assert.equal(specialRoleAction(g,p,{kind:"ability"}),false);
    g.sabotage={kind:"lights",serial:2,repaired:[]};Object.assign(p,map.meeting);assert.equal(specialRoleAction(g,p,{kind:"ability"}),false);
    Object.assign(p,map.reactors[0]);p.alive=false;assert.equal(specialRoleAction(g,p,{kind:"ability"}),false);p.alive=true;
    g.players[0].puzzle={repairKind:"lights"};assert.equal(specialRoleAction(g,p,{kind:"ability"}),true);assert.equal(g.sabotage,null);assert.equal(g.players[0].puzzle,null);
    Object.assign(p,map.stations.find(s=>s.id==="antena"));g.sabotage={kind:"communications",serial:3,repaired:[]};assert.equal(specialRoleAction(g,p,{kind:"ability"}),false);g.playTime+=60;assert.equal(specialRoleAction(g,p,{kind:"ability"}),true);
  }
});
test("integrated special roles survive view serialization without leaking to roster and tracking ends on a meeting",()=>{
  const g=createDeduction(roster,0,"boreal",{specialRoles:true,roleSeed:12});g.phase="playing";g.time=30;g.playTime=25;
  const p=g.players.find(p=>p.specialRole==="watcher");assert.ok(p);
  Object.assign(p,{x:490,y:220});Object.assign(g.players[0],{x:480,y:220});
  assert.equal(roleAbilityTarget(deductionView(g,p.id)).id,0);assert.equal(act(g,p.id,{kind:"ability",target:0}),true);
  assert.ok(deductionView(g,p.id).self.special.beacon);assert.ok(deductionView(g,0).roster.every(p=>!("specialRole"in p)&&!("tracking"in p)&&!("abilityAt"in p)));
  Object.assign(p,getWorkshopMap(g.mapId).meeting);assert.equal(act(g,p.id,{kind:"meeting"}),true);assert.equal(deductionView(g,p.id).self.special.beacon,null);assert.equal(p.tracking,null);
  const dead=start(),watcher=dead.players.find(p=>p.specialRole==="watcher");watcher.alive=false;assert.equal(act(dead,watcher.id,{kind:"ability",target:0}),false);
  stepDeduction(dead);
});
