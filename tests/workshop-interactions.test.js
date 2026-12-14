import test from "node:test";
import assert from "node:assert/strict";
import { completedWires, dropTarget, dragPoint, WIRE_ORDER, beaconDirection } from "../src/game/deduction/taskManipulation.js";
import { beginChallenge, advanceChallenge, challengeView } from "../src/game/deduction/taskChallenges.js";
import { createDeduction, deductionAction, deductionView, stepDeduction, REPORT_INTRO_SECONDS } from "../src/game/deduction/rules.js";
import { botDecision, createBotBrain } from "../src/game/deduction/bots.js";
import { getWorkshopMap } from "../src/game/deduction/maps.js";
import WebSocket from "ws";
import { createArenaServer } from "../server/arena.mjs";

const players=Array.from({length:4},(_,id)=>({id,name:`Persona ${id}`,character:["tecnoia","ordenia","conectia","norte"][id]}));

test("beacon dragging matches labelled clockwise directions after moving and resizing the dial",()=>{
  for(const rect of [{left:0,top:0,width:300,height:300},{left:37,top:250,width:230,height:230},{left:120,top:40,width:200,height:160}]){
    for(let n=0;n<8;n++){
      const angle=n*Math.PI/4,point={x:rect.left+rect.width*(.5+.38*Math.sin(angle)),y:rect.top+rect.height*(.5-.38*Math.cos(angle))};
      assert.equal(beaconDirection(point,rect),n);
    }
    assert.equal(beaconDirection({x:rect.left+rect.width/2,y:rect.top+rect.height/2},rect),null,"touching the hub does not jump north");
    assert.equal(beaconDirection({x:NaN,y:0},rect),null);
    assert.equal(beaconDirection({x:0,y:0},{...rect,width:0}),null);
  }
});

test("radio and beacon retain authoritative three-step validation for every seed and map",()=>{
  for(const mapId of ["boreal","aurora","nebula"])for(const id of ["antena","faro"])for(let seed=0;seed<4;seed++){
    const station=getWorkshopMap(mapId).stations.find(s=>s.id===id),c=beginChallenge(station,{id:seed},0);
    assert.equal(c.total,3);
    for(let n=0;n<3;n++){
      const v=challengeView(c),answer={attempt:v.attempt,step:v.step,value:v.target};
      assert.ok(Number.isInteger(v.target)&&v.target>=0&&v.target<=(id==="antena"?10:7));
      assert.equal(advanceChallenge(c,{...answer,value:-1},n+1),true);assert.equal(c.step,n);
      assert.equal(advanceChallenge(c,{...answer,attempt:"expired"},n+1.2),false);
      assert.equal(advanceChallenge(c,answer,n+1.3),true);assert.equal(c.step,n+1);
      assert.equal(advanceChallenge(c,answer,n+1.5),false,"repeat confirmation cannot advance another step");
    }
  }
});
function reported(){const g=createDeduction(players,0,"boreal"),map=getWorkshopMap("boreal");g.phase="playing";g.time=30;g.playTime=25;g.players[2].alive=false;Object.assign(g.players[1],{x:map.stations[0].x,y:map.stations[0].y});g.bodies=[{id:2,x:g.players[1].x,y:g.players[1].y}];assert.equal(deductionAction(g,1,{kind:"report"}),true);return g;}
function advance(g,seconds){for(let remaining=seconds;remaining>1e-8;remaining-=.05)stepDeduction(g,{},Math.min(.05,remaining));}

test("each scenario has a distinct archive task with server-confirmed steps and no early completion",()=>{
  const types={boreal:"gears",aurora:"stars",nebula:"seeds"};
  for(const [mapId,type] of Object.entries(types)){
    const map=getWorkshopMap(mapId),station=map.stations.find(s=>s.id==="archivo");assert.equal(station.challenge,type);
    for(let seed=0;seed<4;seed++){
      const c=beginChallenge(station,{id:seed},0);assert.equal(c.type,type);
      const first=challengeView(c),action={attempt:c.attempt,step:0,value:first.target};
      assert.equal(advanceChallenge(c,action,0),false);
      assert.equal(advanceChallenge(c,{...action,attempt:"viejo"},1),false);
      assert.equal(advanceChallenge(c,{...action,value:99},1),true);assert.equal(c.step,0);
      for(let n=0;n<c.total;n++){const v=challengeView(c);assert.equal(advanceChallenge(c,{attempt:v.attempt,step:v.step,value:v.target},2+n),true);}
      assert.equal(c.step,c.total);
    }
    const g=createDeduction(players,0,mapId);g.phase="playing";g.time=30;g.playTime=25;const p=g.players[1];p.alive=false;p.tasks=[{id:"archivo",done:false}];Object.assign(p,{x:station.x,y:station.y});
    assert.equal(deductionAction(g,1,{kind:"task",taskId:"archivo"}),true);const initial=deductionView(g,1).self.puzzle;assert.equal(initial.type,type);
    assert.equal(deductionView(g,2).roster.some(v=>"puzzle"in v||"tasks"in v),false);
    deductionAction(g,1,{kind:"cancelTask"});assert.equal(p.tasks[0].done,false);
    deductionAction(g,1,{kind:"task",taskId:"archivo"});assert.notEqual(p.puzzle.attempt,initial.attempt);
    while(p.puzzle){advance(g,.2);const v=deductionView(g,1).self.puzzle;assert.equal(deductionAction(g,1,{kind:"taskStep",attempt:v.attempt,step:v.step,value:v.target}),true);}
    assert.equal(p.tasks[0].done,true);
  }
  assert.equal(beginChallenge({id:"archivo"},{id:0},0).type,"stamp","legacy archive stays compatible");
});

test("drag hit testing accepts every visible target including zero and rejects cancelled or outside drops",()=>{
  const bins=[{left:10,right:70,top:200,bottom:280,value:0},{left:80,right:140,top:200,bottom:280,value:1}];
  assert.equal(dropTarget({x:30,y:245},bins),0);assert.equal(dropTarget({x:120,y:210},bins),1);
  for(const point of [{x:75,y:240},{x:40,y:199},{x:NaN,y:240},{x:Infinity,y:250}])assert.equal(dropTarget(point,bins),null);
  assert.equal(dropTarget({x:30,y:245},[]),null);
  assert.deepEqual(dragPoint({x:150,y:110},{left:50,top:10,width:200,height:200}),{x:50,y:112});
});
test("the visual cable history agrees with the authoritative puzzle through all seeds and never marks an unconfirmed wire",()=>{
  for(let seed=0;seed<4;seed++){
    const c=beginChallenge({id:"luces"},{id:seed},0);
    for(let i=0;i<4;i++){
      const v=challengeView(c),before=completedWires(v);assert.equal(before.length,i);assert.equal(before.includes(v.target),false);assert.ok(WIRE_ORDER.includes(v.target));
      const wrong={attempt:c.attempt,step:c.step,value:(v.target+1)%4};advanceChallenge(c,wrong,i+1);assert.deepEqual(completedWires(challengeView(c)),before);
      advanceChallenge(c,{...wrong,value:v.target},i+1.3);assert.equal(c.step,i+1);
    }
    assert.equal(new Set(completedWires({...challengeView(c),target:(c.seed+12)%4})).size,4);
  }
});
test("package and regulator gestures still require a current step, correct value and acknowledgement",()=>{
  for(const id of ["regalos","energia"]){const c=beginChallenge({id},{id:1},0),first=challengeView(c);const answer={attempt:first.attempt,step:0,value:first.target};
    assert.equal(advanceChallenge(c,{...answer,attempt:"old"},1),false);assert.equal(c.step,0);
    assert.equal(advanceChallenge(c,answer,1),true);assert.equal(c.step,1);assert.equal(advanceChallenge(c,answer,2),false);
    assert.equal(advanceChallenge(c,{attempt:c.attempt,step:1,value:99},2),true);assert.equal(c.step,1);
  }
});
test("a report gives everyone the same three-second scene without revealing the attacker or consuming exploration and discussion time",()=>{
  const g=reported(),started=g.time,play=g.playTime;
  const views=[0,1,2,3].map(id=>deductionView(g,id));
  for(const v of views){assert.equal(v.meeting.introRemaining,REPORT_INTRO_SECONDS);assert.equal(v.meeting.caller,1);assert.equal(v.meeting.body,2);assert.equal(v.meeting.reportArea,"Luces");assert.equal(v.meeting.actor,undefined);assert.ok(v.roster.every(p=>!("role"in p)));}
  assert.equal(g.phaseEndsAt-started,REPORT_INTRO_SECONDS+45);
  assert.equal(deductionAction(g,1,{kind:"message",phrase:"tasks"}),false);assert.equal(deductionAction(g,1,{kind:"vote",target:0}),false);
  assert.deepEqual(botDecision(views[3],createBotBrain(3)).action,null);
  advance(g,REPORT_INTRO_SECONDS);assert.equal(deductionView(g,1).meeting.introRemaining,0);assert.equal(deductionView(g,1).meeting.discussionRemaining,20);assert.equal(g.playTime,play);
  assert.equal(deductionAction(g,1,{kind:"message",phrase:"tasks"}),true);
  advance(g,20.1);assert.equal(deductionAction(g,1,{kind:"vote",target:0}),true);
});
test("joining during a report only plays its remaining time, and later snapshots never replay it",()=>{
  const g=reported();advance(g,1.25);const resumed=deductionView(g,3);assert.ok(resumed.meeting.introRemaining>1.7&&resumed.meeting.introRemaining<1.8);
  advance(g,2);assert.equal(deductionView(g,3).meeting.introRemaining,0);assert.equal(g.phase,"meeting");
});
test("emergency meetings retain their original discussion length and do not show the body report scene",()=>{
  const g=createDeduction(players,0,"boreal"),map=getWorkshopMap("boreal");g.phase="playing";g.time=30;Object.assign(g.players[1],map.meeting);assert.equal(deductionAction(g,1,{kind:"meeting"}),true);
  assert.equal(deductionView(g,1).meeting.introRemaining,0);assert.equal(g.phaseEndsAt-g.time,45);assert.equal(deductionView(g,1).meeting.body,null);
});

test("four real clients share a report introduction and a resumed client receives only its remaining time",async()=>{
  const arena=createArenaServer(),peers=[];
  await new Promise(resolve=>arena.server.listen(0,"127.0.0.1",resolve));
  const url=`ws://127.0.0.1:${arena.server.address().port}/deduccion`;
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function peer(){const ws=new WebSocket(url,{origin:"http://127.0.0.1:5175"}),messages=[];ws.on("message",b=>messages.push(JSON.parse(b)));await new Promise((resolve,reject)=>{ws.once("open",resolve);ws.once("error",reject);});const p={ws,messages,send:m=>ws.send(JSON.stringify(m)),wait:async predicate=>{for(let i=0;i<250;i++){const found=messages.find(predicate);if(found)return found;await delay(20);}throw Error("Report snapshot not received");}};peers.push(p);return p;}
  try{
    const health=await(await fetch(`http://127.0.0.1:${arena.server.address().port}/health`)).json();assert.equal(health.reportSceneVersion,1);assert.equal(health.supportMotionVersion,1);
    const host=await peer();host.send({t:"create",name:"Reportero",character:"tecnoia",mapId:"boreal"});const joined=await host.wait(m=>m.t==="joined");
    const credentials=[];
    for(let i=1;i<4;i++){const p=await peer();p.send({t:"join",code:joined.code,name:`Invitado ${i}`,character:"ordenia"});credentials.push(await p.wait(m=>m.t==="joined"));}
    for(const p of peers)p.send({t:"ready",ready:true});
    await host.wait(m=>m.t==="state"&&m.players.length===4&&m.players.every(p=>p.ready));
    await delay(170);host.send({t:"start"});await host.wait(m=>m.t==="state"&&m.game);
    const room=arena.deductionRooms.get(joined.code),g=room.game,map=getWorkshopMap("boreal"),victim=g.players.find(p=>p.role==="guardian"&&p.id!==0);
    g.phase="playing";g.time=30;g.playTime=25;Object.assign(g.players[0],{x:map.stations[0].x,y:map.stations[0].y});victim.alive=false;g.bodies=[{id:victim.id,x:g.players[0].x,y:g.players[0].y}];
    await delay(170);host.send({t:"act",round:room.round,action:"report"});
    const snapshots=await Promise.all(peers.map(p=>p.wait(m=>m.t==="state"&&m.game?.meeting?.introRemaining>0)));
    for(const s of snapshots){assert.equal(s.game.meeting.caller,0);assert.equal(s.game.meeting.body,victim.id);assert.equal(s.game.meeting.reportArea,"Luces");assert.ok(s.game.meeting.introRemaining<=3);assert.ok(s.game.roster.every(p=>!Object.hasOwn(p,"role")));assert.equal(s.game.meeting.actor,undefined);}
    peers[3].ws.close();await delay(200);const resumed=await peer();resumed.send({t:"resume",code:joined.code,token:credentials[2].token});await resumed.wait(m=>m.t==="joined");
    const current=await resumed.wait(m=>m.t==="state"&&m.game?.meeting?.introRemaining>0);assert.ok(current.game.meeting.introRemaining<3);
    g.time=g.meeting.introUntil+.1;await resumed.wait(m=>m.t==="state"&&m.game?.meeting?.introRemaining===0);assert.equal(g.phase,"meeting");
  }finally{for(const p of peers)p.ws.terminate();await arena.close();}
});
