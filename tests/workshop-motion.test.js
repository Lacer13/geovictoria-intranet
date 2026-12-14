import test from "node:test";
import assert from "node:assert/strict";
import { createWorkshopMotion, moveVisualPoint, workshopInput } from "../src/game/deduction/motion.js";
import { createPractice, practiceView, stepPractice } from "../src/game/deduction/practice.js";
import { canStandOnMap, getWorkshopMap, WORKSHOP_MAPS } from "../src/game/deduction/maps.js";
import { connectArena } from "../src/game/arenaConnection.js";
import { createGuardianPerformance } from "../src/game/deduction/guardianPerformance.js";
import { guardianFrame, guardianMotion } from "../src/game/deduction/guardianMotion.js";
import { matchGuideFacts } from "../src/game/deduction/matchGuide.js";
import { connectWorkshopBots } from "../src/game/deduction/botConnection.js";

const right = { x:1,y:0 }, still = { x:0,y:0 };
const snapshot = () => practiceView(createPractice({ mapId:"boreal" }));

test("bot snapshots carry public room configuration for the guide, including after restart",()=>{
  for(const options of [{count:4,mode:"classic",infiltrators:1,specialRoles:false},{count:8,mode:"classic",infiltrators:2,specialRoles:true},{count:4,mode:"pursuit",infiltrators:1,specialRoles:false}]){
    const messages=[],client=connectWorkshopBots(options,m=>messages.push(m),{now:()=>0,every:()=>1,clear:()=>{},hidden:()=>false});
    try{client.startInputs(()=>({x:0,y:0}));client.send({t:"reset"});
      for(const m of messages){assert.equal(m.mode,options.mode);assert.equal(m.specialRoles,options.specialRoles);assert.equal(m.infiltrators,options.infiltrators);assert.ok(m.players.every(p=>!("role"in p)&&!("tasks"in p)));assert.equal(matchGuideFacts(m).mode,options.mode==="pursuit"?"Persecución":"Clásico");}
      assert.equal(messages.length,2);
    }finally{client.close();}
  }
});

test("cosmetic gait keeps its clock through repeated snapshots, freezes during suspension and never changes positions",()=>{
  const model=createGuardianPerformance(3),player={id:1,moving:true,x:123,y:456},copy=structuredClone(player);
  for(let now=0;now<=1000;now+=20){const acting=model.sample(now,guardianMotion(player,[],now/1000));assert.ok(Number.isFinite(acting.shadow));assert.ok(acting.shadow>.9&&acting.shadow<=1.02);assert.ok(!acting.transform.includes("NaN"));if(now===1000)assert.ok(acting.seconds>.99&&acting.seconds<1.01);}
  const frozen=model.sample(1020,guardianMotion(player),{animate:false});
  assert.deepEqual(model.sample(5020,guardianMotion(player),{animate:false}),frozen);
  const resumed=model.sample(5040,guardianMotion(player));assert.ok(Math.abs(resumed.seconds-frozen.seconds-.02)<1e-8);
  assert.deepEqual(player,copy);
  const stopped=model.sample(5060,{pose:"idle",seconds:99});for(let now=5080;now<=6060;now+=20)model.sample(now,{pose:"idle",seconds:now});
  assert.notEqual(stopped.transform,model.sample(6080,{pose:"idle",seconds:0}).transform);
});

test("working uses neutral art for real tasks and coartadas; hit and activation reactions keep priority",()=>{
  const work=guardianMotion({id:1,working:true},[],.3);assert.equal(work.pose,"working");
  assert.deepEqual(guardianFrame("ordenia",work),guardianFrame("ordenia",{pose:"idle",seconds:.3}));
  assert.equal(guardianMotion({id:1,working:true},[{actor:1,age:.2}]).pose,"power");
  assert.equal(guardianMotion({id:1,working:true},[{target:1,age:.2}]).pose,"damage");
  for(let personality=0;personality<12;personality++){
    const model=createGuardianPerformance(personality);
    for(const pose of ["idle","moving","working","power","damage","defeat"]){
      const neutral=model.sample(1000,{pose,seconds:.2},{reduced:true});
      assert.deepEqual(model.sample(9000,{pose,seconds:9},{reduced:true}),neutral);
      assert.equal(neutral.transform,"translate(0 0)");assert.equal(neutral.shadow,1);
    }
  }
});

test("match guide only reads public room settings and explains the selected mode without disclosing identities",()=>{
  const classic=matchGuideFacts({mapId:"aurora",infiltrators:2,specialRoles:true});
  assert.equal(classic.roles.length,4);assert.equal(classic.roles[1].name,"2 infiltrados");
  const privateState={mapId:"aurora",infiltrators:2,specialRoles:true,self:{role:"infiltrator",tasks:["secret"]},players:[{name:"Private",role:"infiltrator",x:123,y:456}]};
  assert.deepEqual(matchGuideFacts(privateState),classic);
  const pursuit=matchGuideFacts({mode:"pursuit",specialRoles:true,infiltrators:2});
  assert.equal(pursuit.roles.length,2);assert.equal(pursuit.controls.some(c=>["G","R","M","Q / F","H"].includes(c.key)),false);
  assert.equal(pursuit.controls.some(c=>c.key==="Q"),true);
  assert.match(pursuit.guardianGoal,/ocho minutos/);
  const practice=matchGuideFacts({},true);assert.equal(practice.rivalGoal,null);assert.equal(practice.roles.length,0);assert.match(practice.guardianGoal,/sin límite/);
});
const online = (model, game, now, ackSeq=-1, extra={}) => model.receive(game,{ round:"a",ackSeq,enabled:true,practice:false,...extra },now);

test("movement responds before the next 100 ms snapshot and never changes authoritative coordinates", () => {
  const model=createWorkshopMotion(), game=snapshot(); online(model,game,0);
  model.sent({seq:0,input:right},0);
  const a=model.sample(right,16), b=model.sample(right,32);
  assert.ok(a.self.x>game.self.x);assert.ok(b.self.x>a.self.x);
  assert.ok(Math.abs(b.self.x-game.self.x-4.8)<1e-7);assert.equal(game.self.x,1000);
  assert.equal(b.players[0].moving,true);
});

test("confirmed movement replays pending intentions, corrects smoothly and stops on release", () => {
  const model=createWorkshopMotion(),game=snapshot();online(model,game,0);model.sent({seq:0,input:right},0);model.sample(right,48);
  model.sent({seq:1,input:right},50);const before=model.sample(right,96);
  const next=structuredClone(game);next.self.x+=7.5;next.players[0].x+=7.5;next.time=.05;
  online(model,next,100,0);const after=model.sample(right,100);assert.ok(Math.abs(after.self.x-before.self.x)<.001);
  const later=model.sample(right,116);assert.ok(later.self.x>after.self.x);
  model.sample(still,125);model.sent({seq:2,input:still},125);
  const stopped=model.sample(still,180);const settled=model.sample(still,230);
  assert.equal(stopped.players[0].moving,false);assert.ok(Math.abs(settled.self.x-stopped.self.x)<1);
});

test("prediction freezes on missing snapshots and resets on recovery, new round, death and task blocking", () => {
  const model=createWorkshopMotion(),game=snapshot();online(model,game,0);model.sent({seq:0,input:right},0);model.sample(right,100);
  const last=model.sample(right,240), frozen=model.sample(right,500);assert.deepEqual(frozen.self,last.self);assert.equal(frozen.stale,true);
  online(model,game,600,-1);assert.deepEqual(model.sample(still,600).self,{x:1000,y:640});
  model.sent({seq:2,input:right},610);model.sample(right,650);
  online(model,game,660,2,{enabled:false});assert.equal(model.sample(right,700).self.x,1000);
  online(model,game,710,-1,{round:"new"});assert.equal(model.sample(still,710).self.x,1000);
  const ghost=structuredClone(game);ghost.self.alive=false;online(model,ghost,720,-1);assert.equal(model.sample(still,720).self.x,1000);
});

test("interpolation smooths other players without retaining anyone removed by the server", () => {
  const model=createWorkshopMotion(),game=snapshot();game.players.push({id:1,x:1040,y:640,alive:true,moving:true});online(model,game,0);
  model.sample(still,50);const next=structuredClone(game);next.players[1].x=1055;next.time=.1;online(model,next,100);
  assert.equal(model.sample(still,100).players[1].x,1040);
  assert.equal(model.sample(still,150).players[1].x,1047.5);
  assert.equal(model.sample(still,200).players[1].x,1055);
  next.players.pop();online(model,next,210);assert.equal(model.sample(still,211).players.length,1);
});

test("wall collision, normalized diagonal movement and privacy also apply to visual positions", () => {
  const map=getWorkshopMap('boreal'),from={x:490,y:220};
  const moved=moveVisualPoint(map,from,right,150);assert.ok(canStandOnMap(map,moved.x,moved.y));assert.ok(moved.x<507);
  const centre={x:1000,y:640},diagonal=moveVisualPoint(map,centre,{x:1,y:1},100);
  assert.ok(Math.abs(Math.hypot(diagonal.x-centre.x,diagonal.y-centre.y)-15)<1e-7);
  const game=snapshot();Object.assign(game.self,from);Object.assign(game.players[0],from);game.players.push({id:1,x:540,y:268,alive:true});
  const model=createWorkshopMotion();online(model,game,0);assert.equal(model.sample(still,0).players[1].visible,false);
});

test("practice animates between fixed simulation ticks and old servers safely fall back to confirmed positions", () => {
  const game=snapshot(),practice=createWorkshopMotion();practice.receive(game,{enabled:true,practice:true},0);
  practice.sample(right,0);assert.ok(practice.sample(right,16).self.x>1000);
  const old=createWorkshopMotion();online(old,game,0,null);old.sent({seq:0,input:right},0);assert.equal(old.sample(right,50).self.x,1000);
  assert.deepEqual(workshopInput(new Set(['right','down']),new Map([[1,{x:1,y:-1}]])),{x:1,y:0});
});

test("support prediction crosses a wall smoothly, reconciles inside it and restores collision after a new round",()=>{
  const game=snapshot(),from={x:490,y:220};Object.assign(game.self,from,{alive:false});Object.assign(game.players[0],from,{alive:false});
  const model=createWorkshopMotion();online(model,game,0);model.sent({seq:0,input:right},0);
  const before=model.sample(right,140);assert.ok(before.self.x>507);
  const next=structuredClone(game);next.self.x=510;next.players[0].x=510;next.time=.1;
  online(model,next,150,0);const after=model.sample(right,150);assert.ok(Math.abs(after.self.x-before.self.x)<.001);
  assert.ok(model.sample(right,180).self.x>after.self.x);
  const active=snapshot();Object.assign(active.self,from);Object.assign(active.players[0],from);online(model,active,200,-1,{round:"new"});model.sent({seq:0,input:right},200);
  assert.ok(model.sample(right,340).self.x<507);
});

test("100 ms snapshots can produce display positions on every frame with bounded prediction", () => {
  const game=snapshot(),model=createWorkshopMotion();online(model,game,0);let seq=0,lastX=1000,maxStep=0,changes=0;
  for(let t=0;t<=1000;t+=10){
    if(t%50===0)model.sent({seq:seq++,input:right},t);
    if(t>0&&t%100===0){const state=structuredClone(game);state.time=t/1000;state.self.x=1000+(t-50)*.15;state.players[0].x=state.self.x;online(model,state,t,Math.max(-1,t/50-2));}
    const position=model.sample(right,t);const delta=position.self.x-lastX;if(Math.abs(delta)>.01)changes++;maxStep=Math.max(maxStep,Math.abs(delta));lastX=position.self.x;
  }
  assert.ok(changes>80);assert.ok(maxStep<4);assert.ok(Math.abs(lastX-1150)<8);
});

for(const rate of [20,30]) test(`input changes respect ${rate} Hz and are cleaned up on exit`, () => {
  const saved={WebSocket:globalThis.WebSocket,performance:globalThis.performance,setInterval:globalThis.setInterval,clearInterval:globalThis.clearInterval,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout};
  let time=0,next=0,input=still;const jobs=new Map(),sockets=[],sent=[],reported=[];
  class Socket { static OPEN=1;readyState=1;constructor(){sockets.push(this);}send(raw){sent.push(JSON.parse(raw));}close(){this.readyState=3;this.onclose?.();} }
  const schedule=(fn,ms,interval)=>{const id=++next;jobs.set(id,{fn,at:time+ms,interval});return id;};
  const advance=end=>{while(true){const candidate=[...jobs].filter(([,j])=>j.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!candidate)break;const[id,job]=candidate;time=job.at;if(job.interval)job.at+=job.interval;else jobs.delete(id);job.fn();}time=end;};
  try{
    globalThis.WebSocket=Socket;globalThis.performance={now:()=>time};globalThis.setInterval=(fn,ms)=>schedule(fn,ms,ms);globalThis.setTimeout=(fn,ms)=>schedule(fn,ms,0);globalThis.clearInterval=globalThis.clearTimeout=id=>jobs.delete(id);
    const client=connectArena({url:'ws://test',...(rate===20?{inputHz:20}:{}),onMessage:()=>{},onStatus:()=>{}});const ws=sockets[0];ws.onopen();ws.onmessage({data:JSON.stringify({t:'joined',round:'a',nextSeq:0})});client.startInputs(()=>input,(m,at)=>reported.push({seq:m.seq,at}));
    input=right;client.flushInputs();assert.equal(sent.at(-1).input.x,1);assert.equal(reported[0].at,0);
    advance(10);input=still;client.flushInputs();advance(20);input={x:-1,y:0};client.flushInputs();assert.equal(reported.length,1);
    advance(1000/rate);assert.equal(sent.at(-1).input.x,-1);assert.equal(reported.length,2);
    advance(1000);assert.ok(reported.length<=rate+2);assert.ok(reported.every((m,i)=>i===0||m.at-reported[i-1].at>=1000/rate-1));
    client.close();assert.equal(jobs.size,0);
  }finally{Object.assign(globalThis,saved);}
});

test("delayed and uneven network delivery preserves immediate local response and converges after release", () => {
  for(const latency of [40,90,140]){
    const server=createPractice({mapId:'boreal'}),model=createWorkshopMotion(),incoming=[],outgoing=[];
    online(model,practiceView(server),0);let seq=0,ack=-1,input=still,last=1000,maxStep=0,response=null,lastDelivery=0;
    for(let t=0;t<=1600;t+=10){
      // Warm the delivery pipeline, as the five-second role reveal does in a round.
      const own=t>=320&&t<720?right:still;
      if(t%50===0){model.sent({seq,input:own},t);incoming.push({at:t+latency,seq:seq++,input:own});}
      while(incoming[0]?.at<=t){const next=incoming.shift();input=next.input;ack=next.seq;}
      if(t>0&&t%50===0)stepPractice(server,input,.05);
      if(t>0&&t%100===0){lastDelivery=Math.max(lastDelivery,t+latency+[0,30,-10,20][t/100%4]);outgoing.push({at:lastDelivery,game:practiceView(server),ack});}
      while(outgoing[0]?.at<=t){const next=outgoing.shift();online(model,next.game,t,next.ack);}
      const visual=model.sample(own,t);if(response===null&&visual.self.x>1000.1)response=t;maxStep=Math.max(maxStep,Math.abs(visual.self.x-last));last=visual.self.x;
    }
    assert.ok(response<=350,`response ${response-320} ms for one-way delay ${latency}`);
    assert.ok(maxStep<7,`large jump ${maxStep} for one-way delay ${latency}`);
    assert.ok(Math.abs(last-server.players[0].x)<.5,`did not converge after release for ${latency}`);
  }
});


test("workshop camera fills the viewport while keeping map bounds and a readable scale", async () => {
  const {workshopCamera}=await import("../src/game/deduction/camera.js");
  for(const map of WORKSHOP_MAPS)for(const viewport of [{width:1000,height:550},{width:376,height:350},{width:670,height:135},{width:180,height:600}]){
    const camera=workshopCamera(map,{viewport,portraitCamera:viewport.width<720});
    assert.ok(Math.abs(camera.width/camera.height-viewport.width/viewport.height)<1e-8);
    assert.ok(camera.width<=map.width&&camera.height<=map.height);
    assert.ok(camera.width>0&&camera.height>0);
    assert.deepEqual(workshopCamera(map,{overview:true,viewport}),{width:map.width,height:map.height});
  }
});

test("workshop camera has a stable initial view before the map area is measured", async () => {
  const {workshopCamera}=await import("../src/game/deduction/camera.js"),map=WORKSHOP_MAPS[0];
  assert.deepEqual(workshopCamera(map),{width:840,height:560});
  assert.deepEqual(workshopCamera(map,{portraitCamera:true}),{width:560,height:420});
  assert.deepEqual(workshopCamera(map,{viewport:{width:NaN,height:10}}),{width:840,height:560});
});
