import test from "node:test";
import assert from "node:assert/strict";
import WebSocket from "ws";
import { createArenaServer } from "../server/arena.mjs";
import { createDeduction, deductionAction, deductionView, stepDeduction } from "../src/game/deduction/rules.js";
import { createPractice, practiceAction, practiceView, advancePracticeFrame } from "../src/game/deduction/practice.js";
import { WORKSHOP_MAPS, getWorkshopMap, mapForGame, canStandOnMap, canSeeOnMap } from "../src/game/deduction/maps.js";
import { discoveryView, cameraSees, cameraConsoleStatus } from "../src/game/deduction/workshopDiscovery.js";
import { startSabotage } from "../src/game/deduction/workshopSabotage.js";
import { stationTaskState } from "../src/game/deduction/workshopTasks.js";
import { workshopObjective } from "../src/game/deduction/orientation.js";

const round=mapId=>{const g=createDeduction(Array.from({length:4},(_,id)=>({id,name:`Persona ${id}`,character:"tecnoia"})),0,mapId);g.phase="playing";g.time=30;g.playTime=25;return g;};
const advance=(g,seconds)=>{for(let i=0;i<Math.ceil(seconds/.05);i++)stepDeduction(g,{},.05);};
const locate=(p,target)=>Object.assign(p,{x:target.x,y:target.y});
const use=(g,id,kind,values={})=>deductionAction(g,id,{kind,...values});

test("task approaches are standable in front of the solid workbench without crossing a chair",()=>{
 for(const map of WORKSHOP_MAPS)for(const station of map.stations){
  const bench=station.workbench;assert.equal(bench.station,station.id);assert.equal(map.obstacles.filter(o=>o.station===station.id).length,1);
  assert.ok(canStandOnMap(map,station.x,station.y),`${map.id}: ${station.id}`);
  assert.ok(station.y>bench.y+bench.h+18);
  assert.ok(canSeeOnMap(map,station,{x:station.x,y:bench.y+bench.h+2}));
  assert.equal(canStandOnMap(map,bench.x+bench.w/2,bench.y+bench.h/2),false);
 }
});

test("practice starts gift tasks at the physical workbench and keeps unselected nearby tasks usable",()=>{
 const g=createPractice({mapId:"boreal"}),p=g.players[0],map=mapForGame(g),station=map.stations.find(s=>s.id==="regalos"),room=map.zones.find(z=>z.id==="regalos");
 Object.assign(p,{x:room.x+room.w/2,y:room.y+room.h/2});assert.equal(practiceAction(g,"task",{taskId:"regalos"}),false);
 locate(p,station);assert.equal(practiceAction(g,"task",{taskId:"regalos"}),true);assert.equal(p.puzzle.station,"regalos");
});

test("station completion reflects delivery origins without hiding another pending task",()=>{
 const map=getWorkshopMap("boreal"),route={id:"envios",route:true,stage:0,done:false};
 assert.deepEqual(stationTaskState(map,[route],"regalos"),{active:true,done:false});
 route.stage=1;assert.deepEqual(stationTaskState(map,[route],"regalos"),{active:false,done:true});
 assert.deepEqual(stationTaskState(map,[route],"envios"),{active:true,done:false});
 assert.deepEqual(stationTaskState(map,[route,{id:"regalos",done:false}],"regalos"),{active:true,done:false});
 route.done=true;assert.deepEqual(stationTaskState(map,[route],"envios"),{active:false,done:true});
 assert.deepEqual(stationTaskState(map,[route],"archivo"),{active:false,done:false});
});

test("guardian packets cannot open secret books, close the gate or change role; practice explicitly chooses a role",()=>{
 for(const map of WORKSHOP_MAPS){
  const g=round(map.id),p=g.players[1],from=map.discovery.passages[0];locate(p,from);
  assert.equal(use(g,1,"passage",{id:from.id,role:"infiltrator"}),false);assert.equal(p.travel,undefined);
  assert.equal(use(g,1,"practiceRole",{role:"infiltrator"}),false);assert.equal(p.role,"guardian");
  locate(p,map.discovery.terminal);use(g,1,"inspect");assert.equal(use(g,1,"gardenGate"),false);
  const solo=createPractice({mapId:map.id});locate(solo.players[0],from);assert.equal(practiceAction(solo,"passage",{id:from.id}),false);
  assert.equal(practiceAction(solo,"practiceRole",{role:"infiltrator"}),true);assert.equal(practiceAction(solo,"passage",{id:from.id}),true);
  assert.equal(practiceAction(solo,"practiceRole",{role:"guardian"}),true);assert.equal(solo.players[0].travel,null);assert.equal(practiceAction(solo,"passage",{id:from.id}),false);
 }
});

for(const scenario of ["boreal","aurora","nebula"])test(`${scenario} monitors exactly three marked rooms with bounded coverage`,()=>{
 const map=getWorkshopMap(scenario);assert.deepEqual(map.discovery.cameras.map(c=>c.id),scenario==="nebula"?["energia","antena","archivo"]:["luces","envios","faro"]);
 for(const c of map.discovery.cameras){
  assert.ok(canStandOnMap(map,c.x,c.y));assert.equal(cameraSees(map,c,c),true);
  const zone=map.zones.find(z=>z.id===c.id),openPlan={...map,walls:[]};
  assert.equal(cameraSees(openPlan,c,{x:zone.x-1,y:c.y},1000),false);
  assert.equal(cameraSees(openPlan,c,{x:c.x,y:zone.y+zone.h+1},1000),false);
 }
});

test("camera console guidance respects range, sight, phase, communications, cooldown and support mode",()=>{
 for(const map of WORKSHOP_MAPS){const g=round(map.id),p=g.players[1],target=map.discovery.terminal;
  assert.equal(cameraConsoleStatus(deductionView(g,1)).ready,false);locate(p,target);
  assert.equal(cameraConsoleStatus(deductionView(g,1)).ready,true);assert.equal(cameraConsoleStatus(deductionView(g,1),false).ready,false);
  p.puzzle={};assert.equal(cameraConsoleStatus(deductionView(g,1)).ready,false);p.puzzle=null;
  assert.equal(use(g,1,"inspect"),true);const view=deductionView(g,1);assert.equal(view.discovery.inspection.feeds.length,3);assert.equal(view.discovery.inspection.rooms.length,3);assert.equal(cameraConsoleStatus(view).ready,false);
  assert.equal(deductionView(g,0).discovery.inspection,null);use(g,1,"closeInspection");assert.equal(cameraConsoleStatus(deductionView(g,1)).ready,false);advance(g,20.1);
  startSabotage(g,map,"energy");assert.equal(workshopObjective(deductionView(g,1),"console").repair,true);g.sabotage=null;
  startSabotage(g,map,"communications");assert.equal(cameraConsoleStatus(deductionView(g,1)).ready,false);assert.equal(workshopObjective(deductionView(g,1),"console").repair,true);g.sabotage=null;
  assert.equal(workshopObjective(deductionView(g,1),"console").target.id,"console");
  p.alive=false;assert.equal(cameraConsoleStatus(deductionView(g,1)).ready,false);p.alive=true;
  g.mode="pursuit";assert.equal(cameraConsoleStatus(deductionView(g,1)).target,null);
 }
});

test("camera pilot information is visible only locally and never identifies the observer",()=>{
 const g=round("aurora"),map=mapForGame(g),watcher=g.players[0],near=g.players[1],far=g.players[2],camera=map.discovery.cameras[0];
 locate(watcher,map.discovery.terminal);locate(near,camera);locate(far,map.stations[6]);assert.equal(use(g,0,"inspect"),true);
 assert.deepEqual(deductionView(g,1).discovery.cameraSignals,[{id:camera.id,active:true}]);assert.deepEqual(deductionView(g,2).discovery.cameraSignals,[]);
 watcher.alive=false;assert.deepEqual(deductionView(g,1).discovery.cameraSignals,[]);watcher.alive=true;
 startSabotage(g,map,"communications");assert.deepEqual(deductionView(g,1).discovery.cameraSignals,[]);
});

test("added physical scenery blocks movement and sight while every station and panel remains reachable",()=>{
 for(const map of WORKSHOP_MAPS){
  const props=map.obstacles.filter(p=>["storage","equipment","planter"].includes(p.kind));assert.equal(props.length,7);
  for(const p of props){assert.equal(canStandOnMap(map,p.x+p.w/2,p.y+p.h/2),false);assert.equal(canSeeOnMap(map,{x:p.x-20,y:p.y+p.h/2},{x:p.x+p.w+20,y:p.y+p.h/2}),false);}
  const queue=[map.meeting],seen=new Set([`${map.meeting.x},${map.meeting.y}`]);let i=0;
  while(i<queue.length){const p=queue[i++];for(const [dx,dy]of [[20,0],[-20,0],[0,20],[0,-20]]){const x=p.x+dx,y=p.y+dy,k=`${x},${y}`;if(!seen.has(k)&&canStandOnMap(map,x,y)){seen.add(k);queue.push({x,y});}}}
  for(const target of [...map.stations,...map.reactors])assert.ok(queue.some(p=>Math.hypot(p.x-target.x,p.y-target.y)<=40&&canSeeOnMap(map,p,target)),`${map.id}: ${target.id}`);
 }
});

test("new consoles and every secret entrance are standable and reachable through the map",()=>{
 for(const map of WORKSHOP_MAPS){
  const points=[map.discovery.terminal,...map.discovery.passages];
  for(const point of points)assert.ok(canStandOnMap(map,point.x,point.y),`${map.id} ${point.id}`);
  const key=(x,y)=>`${x},${y}`,queue=[map.meeting],seen=new Set([key(map.meeting.x,map.meeting.y)]);let next=0;
  while(next<queue.length){const p=queue[next++];for(const [dx,dy] of [[20,0],[-20,0],[0,20],[0,-20]]){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(!seen.has(k)&&canStandOnMap(map,x,y)){seen.add(k);queue.push({x,y});}}}
  for(const point of points)assert.ok(queue.some(p=>Math.hypot(p.x-point.x,p.y-point.y)<=40&&canSeeOnMap(map,p,point)),`Unreachable ${map.id} ${point.id}`);
 }
});

test("only infiltrators use secret books; the public belt, timing and cooldown remain consistent",()=>{
 for(const map of WORKSHOP_MAPS)for(const endpoint of map.discovery.passages)for(const id of [0,1]){
  const g=round(map.id),p=g.players[id],dest=map.discovery.passages.find(t=>t.id===endpoint.target);locate(p,endpoint);
  if(endpoint.kind==="books"&&id!==0){assert.equal(use(g,id,"passage",{id:endpoint.id}),false);continue;}
  assert.equal(use(g,id,"passage",{id:endpoint.id}),true);
  stepDeduction(g,{[id]:{x:1,y:0}},.2);assert.equal(p.x,endpoint.x);assert.equal(p.y,endpoint.y);
  assert.equal(use(g,id,"passage",{id:endpoint.id}),false);assert.equal(use(g,id,"task"),false);
  advance(g,1.1);assert.equal(p.travel,null);assert.equal(p.x,dest.x);assert.equal(p.y,dest.y);
  assert.equal(use(g,id,"passage",{id:dest.id}),false);advance(g,12.1);assert.equal(use(g,id,"passage",{id:dest.id}),true);
 }
});

test("passages reject unknown ids, distance, walls, ghost use and simultaneous tasks",()=>{
 const g=round("boreal"),p=g.players[1],t=getWorkshopMap(g.mapId).discovery.passages[0];p.role="infiltrator";
 assert.equal(use(g,1,"passage",{id:t.id}),false);locate(p,t);
 assert.equal(use(g,1,"passage",{id:"forged"}),false);
 p.puzzle={};assert.equal(use(g,1,"passage",{id:t.id}),false);p.puzzle=null;
 p.alive=false;assert.equal(use(g,1,"passage",{id:t.id}),false);p.alive=true;
 g.phase="meeting";assert.equal(use(g,1,"passage",{id:t.id}),false);g.phase="playing";
 p.x=t.x-70;g.discoveryGate=null;
 // Insert a separating wall while keeping both endpoints standable.
 const map=getWorkshopMap(g.mapId),wall={x:t.x-40,y:t.y-30,w:8,h:60};map.walls.push(wall);
 try{assert.equal(use(g,1,"passage",{id:t.id}),false);}finally{map.walls.pop();}
});

test("sensors report counts only and only to a living person using the nearby console",()=>{
 for(const map of WORKSHOP_MAPS.filter(m=>m.theme!=="aurora")){
  const g=round(map.id),p=g.players[1],zone=map.zones.find(z=>z.id===map.discovery.rooms[0]);
  locate(p,map.discovery.terminal);locate(g.players[2],{x:zone.x+70,y:zone.y+70});
  assert.equal(use(g,1,"inspect"),true);const view=deductionView(g,1),rows=view.discovery.inspection.rooms;
  assert.ok(rows.find(r=>r.id===zone.id).count>=1);
  assert.deepEqual(Object.keys(rows[0]).sort(),["count","id","name"]);
  assert.equal(deductionView(g,0).discovery.inspection,null);assert.equal(deductionView(g,2).discovery.inspection,null);
  stepDeduction(g,{1:{x:1,y:1}},.2);assert.equal(p.x,map.discovery.terminal.x);
  p.alive=false;assert.equal(deductionView(g,1).discovery.inspection,null);
 }
});

test("Aurora cameras reveal only bounded unobstructed feeds, never roles or data in the normal map",()=>{
 const g=round("aurora"),map=mapForGame(g),p=g.players[1],cam=map.discovery.cameras[0];locate(p,map.discovery.terminal);locate(g.players[2],cam);locate(g.players[3],{x:cam.x+cam.range+50,y:cam.y});
 assert.equal(use(g,1,"inspect"),true);const v=deductionView(g,1),feed=v.discovery.inspection.feeds[0];
 assert.ok(feed.players.some(p=>p.id===2));assert.equal(feed.players.some(p=>p.id===3),false);assert.equal(v.players.some(p=>p.id===2),false);
 assert.equal(feed.players.some(p=>"role"in p||"tasks"in p||"travel"in p),false);
 locate(g.players[2],{x:cam.x+70,y:cam.y});const wall={x:cam.x+30,y:cam.y-30,w:8,h:60};map.walls.push(wall);
 try{assert.equal(deductionView(g,1).discovery.inspection.feeds[0].players.some(p=>p.id===2),false);}finally{map.walls.pop();}
 startSabotage(g,map,"communications");assert.equal(deductionView(g,1).discovery.inspection.offline,true);assert.equal("feeds"in deductionView(g,1).discovery.inspection,false);
});

test("camera darkness, observation expiry, cancellation and cooldown preserve limits",()=>{
 const g=round("aurora"),map=mapForGame(g),p=g.players[1];locate(p,map.discovery.terminal);assert.equal(use(g,1,"inspect"),true);
 startSabotage(g,map,"lights");assert.ok(discoveryView(g,p).inspection.feeds.every(f=>f.range===90));
 advance(g,12.1);assert.equal(deductionView(g,1).discovery.inspection,null);assert.equal(use(g,1,"inspect"),false);
 advance(g,8.1);assert.equal(use(g,1,"inspect"),true);assert.equal(use(g,1,"closeInspection"),true);assert.equal(deductionView(g,1).discovery.inspection,null);
});

test("camera disconnected guardians share appearance only while visible, without identity, role or tasks",()=>{
 const g=round("aurora"),map=mapForGame(g),observer=g.players[1],victim=g.players[2],camera=map.discovery.cameras[0];
 locate(observer,map.discovery.terminal);victim.alive=false;victim.character="conectia";locate(victim,{x:camera.x+60,y:camera.y});
 const body={id:victim.id,x:victim.x,y:victim.y};g.bodies=[body];assert.equal(use(g,1,"inspect"),true);
 const feed=()=>deductionView(g,1).discovery.inspection.feeds[0];
 assert.deepEqual(feed().bodies,[{x:body.x,y:body.y,character:victim.character,color:victim.color}]);
 assert.equal(feed().players.some(p=>p.id===victim.id),false);assert.equal(deductionView(g,1).bodies.length,0);
 const wall={x:camera.x+25,y:camera.y-20,w:8,h:40};map.walls.push(wall);
 try{assert.deepEqual(feed().bodies,[]);}finally{map.walls.pop();}
 body.x=camera.x+200;startSabotage(g,map,"lights");assert.deepEqual(feed().bodies,[]);
 g.sabotage=null;body.x=map.zones.find(z=>z.id==="luces").x-1;assert.deepEqual(feed().bodies,[]);
 body.x=camera.x;startSabotage(g,map,"communications");const inspection=deductionView(g,1).discovery.inspection;assert.equal(inspection.offline,true);assert.equal(inspection.feeds,undefined);
});

test("Nébula gate is map-specific, solid, temporary and cannot close on a person",()=>{
 const g=round("nebula"),map=mapForGame(g),p=g.players[1],door=map.doors.find(d=>d.id===map.discovery.gateId);p.role="infiltrator";locate(p,map.discovery.terminal);use(g,1,"inspect");
 locate(g.players[2],{x:door.x,y:door.y+door.h/2});assert.equal(use(g,1,"gardenGate"),false);
 locate(g.players[2],map.stations[0]);assert.equal(use(g,1,"gardenGate"),true);
 assert.ok(mapForGame(g).walls.some(w=>w===door));assert.equal(canStandOnMap(mapForGame(g),door.x,door.y+door.h/2),false);
 const v=deductionView(g,2);assert.ok(mapForGame(v).walls.some(w=>w.id===door.id));assert.equal(v.discovery.gate.remaining,10);
 advance(g,10.1);assert.equal(g.discoveryGate,null);assert.equal(deductionView(g,1).discovery.gate.closedIds.length,0);
 assert.equal(use(g,1,"gardenGate"),false);
 const other=round("boreal");locate(other.players[1],mapForGame(other).discovery.terminal);use(other,1,"inspect");assert.equal(use(other,1,"gardenGate"),false);
});

test("meetings and lost signals cancel investigation/travel without leaking nearby entrance activity",()=>{
 const g=round("boreal"),map=mapForGame(g),t=map.discovery.passages[0];g.players[1].role="infiltrator";locate(g.players[1],t);use(g,1,"passage",{id:t.id});
 assert.equal(deductionView(g,2).discovery.effects.length,0);assert.equal(deductionView(g,1).discovery.effects.length,1);
 locate(g.players[3],map.meeting);assert.equal(use(g,3,"meeting"),true);assert.equal(g.players[1].travel,null);assert.equal(g.discoveryEffects.length,0);
 const other=round("aurora"),p=other.players[1];locate(p,mapForGame(other).discovery.terminal);use(other,1,"inspect");p.alive=false;advance(other,.05);assert.equal(p.investigation,null);
});

test("solo practice shares real passages, observation and gate expiry even at low frame rates",()=>{
 for(const map of WORKSHOP_MAPS){const g=createPractice({mapId:map.id}),p=g.players[0],from=map.discovery.passages[0],to=map.discovery.passages[1];practiceAction(g,"practiceRole",{role:"infiltrator"});locate(p,from);
  assert.equal(practiceAction(g,"passage",{id:from.id}),true);advancePracticeFrame(g,{x:0,y:0},2);assert.equal(p.x,to.x);assert.equal(p.travel,null);
  locate(p,map.discovery.terminal);assert.equal(practiceAction(g,"inspect"),true);assert.ok(practiceView(g).discovery.inspection);
  if(map.id==="nebula"){assert.equal(practiceAction(g,"gardenGate"),true);advancePracticeFrame(g,{x:0,y:0},10.1);assert.equal(g.discoveryGate,null);}
 }
});

for(const scenario of ["boreal","aurora","nebula"])test(`four WebSocket clients use private cameras in ${scenario} and recover observations`,async()=>{
 const server=createArenaServer(),peers=[];await new Promise(r=>server.server.listen(0,"127.0.0.1",r));
 const connect=async()=>{const ws=new WebSocket(`ws://127.0.0.1:${server.server.address().port}/deduccion`,{origin:"http://127.0.0.1:5187"}),p={ws,messages:[]};peers.push(p);ws.on("message",b=>p.messages.push(JSON.parse(b.toString())));await new Promise((r,j)=>{ws.once("open",r);ws.once("error",j);});p.send=m=>ws.send(JSON.stringify(m));return p;};
 const wait=async(p,predicate)=>{const until=Date.now()+5000;while(Date.now()<until){const m=p.messages.find(predicate);if(m)return m;await new Promise(r=>setTimeout(r,10));}throw Error("Missing discovery snapshot");};
 try{
  const host=await connect();host.send({t:"create",mapId:scenario,name:"Cámara 0",character:"tecnoia"});const joined=await wait(host,m=>m.t==="joined");
  for(let i=1;i<4;i++){const p=await connect();p.send({t:"join",code:joined.code,name:`Cámara ${i}`,character:"armonia"});await wait(p,m=>m.t==="joined");}
  for(const p of peers)p.send({t:"ready",ready:true});await wait(host,m=>m.t==="state"&&m.players.length===4&&m.players.every(p=>p.ready));host.send({t:"start"});await wait(host,m=>m.game);
  const room=server.deductionRooms.get(joined.code),g=room.game,map=mapForGame(g);g.phase="playing";g.time=30;g.playTime=25;g.players.forEach((p,i)=>{p.role=i===1?"infiltrator":"guardian";});locate(g.players[1],map.discovery.terminal);locate(g.players[2],map.discovery.cameras[0]);
  const action=(p,kind,extra={})=>p.send({t:"act",round:room.round,action:kind,...extra});action(peers[1],"inspect");
  const inspected=await wait(peers[1],m=>m.game?.discovery?.inspection);assert.ok(inspected.game.discovery.inspection.feeds[0].players.some(p=>p.id===2));
  assert.equal(inspected.game.discovery.inspection.feeds.length,3);assert.equal((await(await fetch(`http://127.0.0.1:${server.server.address().port}/health`)).json()).cameraConsoleVersion,1);
  const observer=await wait(peers[2],m=>m.game?.phase==="playing");assert.equal(observer.game.discovery.inspection,null);
  const token=(await wait(peers[1],m=>m.t==="joined")).token;peers[1].ws.close();await new Promise(r=>peers[1].ws.once("close",r));const recovered=await connect();recovered.send({t:"resume",code:joined.code,token});await wait(recovered,m=>m.game?.discovery?.inspection);
  await new Promise(r=>setTimeout(r,170));action(recovered,"closeInspection");await wait(recovered,m=>m.game?.phase==="playing"&&!m.game.discovery.inspection);
  locate(g.players[1],map.discovery.passages[0]);await new Promise(r=>setTimeout(r,170));action(recovered,"passage",{id:"books-archive"});await wait(recovered,m=>m.game?.discovery?.travel);
  await wait(recovered,m=>m.game?.self.x===map.discovery.passages[1].x&&m.game.self.y===map.discovery.passages[1].y&&!m.game.discovery.travel);
 }finally{for(const p of peers)p.ws.terminate();await server.close();}
});
