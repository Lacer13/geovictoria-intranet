import test from "node:test";
import assert from "node:assert/strict";
import WebSocket from "ws";
import { createArenaServer } from "../server/arena.mjs";
import { createDeduction, deductionAction as act, deductionProgress, deductionView, finishDeduction, stepDeduction as step, STATIONS, REACTORS, validDeductionInput } from "../src/game/deduction/rules.js";
import { gameViewFromHash } from "../src/game/gameNavigation.js";
import { createPractice as createMapPractice, practiceAction, practiceView, stepPractice } from "../src/game/deduction/practice.js";
import { WORKSHOP_MAPS, canStandOnMap, canSeeOnMap, getWorkshopMap, visionPolygon } from "../src/game/deduction/maps.js";
import { lobbyGuidance, workshopObjective, workshopPlan } from "../src/game/deduction/orientation.js";
const createPractice = (options = {}) => createMapPractice({ ...options, mapId: "clasico" });
const roster = count => Array.from({ length: count }, (_, id) => ({ id, name: `Persona ${id}`, character: "tecnoia" }));
const advance = (g, seconds) => { for (let i = 0; i < Math.ceil(seconds / .05); i++) step(g); };
const playing = count => { const g = createDeduction(roster(count || 4), 0); advance(g, 5.05); assert.equal(g.phase, "playing"); return g; };

test("the consultation plan exposes only the viewer's position and tasks across all maps", () => {
  for (const map of WORKSHOP_MAPS) {
    const g = createDeduction(roster(4), 0, map.id), view = deductionView(g, 1);
    const plan = workshopPlan(view);
    assert.deepEqual(plan.position, { x: view.self.x, y: view.self.y });
    assert.deepEqual(plan.tasks.map(t => t.id), view.self.tasks.map(t => t.id));
    assert.equal("players" in plan, false); assert.equal("roster" in plan, false);
    // The plan must not even read other participants, roles or lost signals.
    const minimal = { mapId: map.id, self: { x: view.self.x, y: view.self.y, tasks: view.self.tasks } };
    assert.deepEqual(workshopPlan(minimal), plan);
    g.sabotage = { endsAt: 45, repaired: [map.reactors[0].id] };
    const panels = workshopPlan(deductionView(g, 1)).panels;
    assert.equal(panels.length, 2); assert.deepEqual(panels.map(p => p.done), [true, false]);
  }
});

test("objectives follow pending tasks, prioritize reachable repairs and keep ghosts on tasks", () => {
  const g = playing(), view = deductionView(g, 1), me = view.self;
  const chosen = me.tasks[1];
  assert.equal(workshopObjective(view, chosen.id).target.id, chosen.id);
  chosen.done = true;
  assert.notEqual(workshopObjective(view, chosen.id).target.id, chosen.id);
  view.sabotage = { repaired: [REACTORS[0].id] };
  assert.equal(workshopObjective(view, chosen.id).target.id, REACTORS[1].id);
  Object.assign(me, REACTORS[1]);
  assert.match(workshopObjective(view, chosen.id).hint, /Pulsa Reparar/);
  me.alive = false;
  assert.ok(me.tasks.some(t => t.id === workshopObjective(view, chosen.id).target.id));
  me.tasks.forEach(t => { t.done = true; });
  assert.equal(workshopObjective(view, chosen.id).target, null);
  assert.equal(workshopObjective(view, chosen.id, false).target, null);
});

test("lobby guidance identifies missing players, connection, readiness and host start", () => {
  const players = roster(4).map(p => ({ ...p, connected: true, ready: true }));
  assert.match(lobbyGuidance(players.slice(0, 1), 0, 0), /Faltan 3 personas/);
  assert.match(lobbyGuidance(players.slice(0, 3), 0, 0), /Falta 1 persona/);
  players[1].connected = false; assert.match(lobbyGuidance(players, 0, 0), /recupere la conexión/);
  players[1].connected = true; players[1].ready = false;
  assert.match(lobbyGuidance(players, 1, 0), /Confirma/);
  assert.match(lobbyGuidance(players, 0, 0), /Falta 1 persona por confirmar/);
  players[1].ready = true;
  assert.match(lobbyGuidance(players, 0, 0), /puedes iniciar/);
  assert.match(lobbyGuidance(players, 1, 0), /Esperando que quien organiza/);
});

test("three large maps have distinct geometry and walkable routes to every mission and repair panel", () => {
  const layouts = new Set();
  for (const map of WORKSHOP_MAPS) {
    assert.ok(map.width * map.height >= 4 * 1000 * 640); layouts.add(JSON.stringify(map.walls));
    assert.ok(canStandOnMap(map, map.meeting.x, map.meeting.y));
    const queue = [{ x: Math.floor(map.meeting.x / 40) * 40 + 20, y: Math.floor(map.meeting.y / 40) * 40 + 20 }], seen = new Set();
    for (let i=0;i<queue.length;i++) {
      const p=queue[i], key=`${p.x}:${p.y}`; if(seen.has(key)||!canStandOnMap(map,p.x,p.y))continue;seen.add(key);
      for(const [dx,dy] of [[40,0],[-40,0],[0,40],[0,-40]])if(!seen.has(`${p.x+dx}:${p.y+dy}`))queue.push({x:p.x+dx,y:p.y+dy});
    }
    for(const target of [...map.stations,...map.reactors]) assert.ok([...seen].some(key=>{const [x,y]=key.split(':').map(Number);return Math.hypot(x-target.x,y-target.y)<64 && canSeeOnMap(map,{x,y},target);}),`${map.id}: ${target.id} reachable`);
    assert.equal(canStandOnMap(map, 40, 40), false);
  }
  assert.equal(layouts.size,3);
});

test("six interactive mission types require valid ordered inputs and completion is counted once", () => {
  for(const map of WORKSHOP_MAPS){
    const g=createMapPractice({mapId:map.id});
    for(const station of map.stations){
      Object.assign(g.players[0],{x:station.x,y:station.y});assert.equal(practiceAction(g,'task'),true);
      const first=practiceView(g).self.puzzle;assert.ok(first);assert.equal(practiceAction(g,'taskStep',{attempt:first.attempt,step:0,value:first.target}),false,'cannot answer before minimum interval');
      stepPractice(g,{x:0,y:0},.2);
      assert.equal(practiceAction(g,'taskStep',{attempt:first.attempt,step:99,value:first.target}),false);
      assert.equal(practiceAction(g,'taskStep',{attempt:'old attempt',step:0,value:first.target}),false);
      assert.equal(practiceAction(g,'taskStep',{attempt:first.attempt,step:0,value:99}),true);assert.equal(g.players[0].puzzle.step,0);
      let last; const targets=new Set();
      while(g.players[0].puzzle){stepPractice(g,{x:0,y:0},.2);const c=practiceView(g).self.puzzle;targets.add(c.target);last={attempt:c.attempt,step:c.step,value:c.target};assert.equal(practiceAction(g,'taskStep',last),true);}
      if(station.id==='regalos')assert.equal(targets.size,3);
      assert.equal(practiceAction(g,'taskStep',last),false);
    }
    assert.deepEqual(practiceView(g).progress,{done:6,total:6});assert.equal(g.phase,'playing');
  }
});

test("wall occlusion hides nearby players and bodies and prevents a report through a corner", () => {
  const map=getWorkshopMap('boreal'),a={x:490,y:220},b={x:540,y:268};
  assert.ok(canStandOnMap(map,a.x,a.y));assert.ok(canStandOnMap(map,b.x,b.y));assert.equal(canSeeOnMap(map,a,b),false);
  const g=createDeduction(roster(4),0,'boreal');advance(g,5.05);Object.assign(g.players[0],a);Object.assign(g.players[1],b);
  g.bodies.push({id:2,...b});const view=deductionView(g,0);assert.equal(view.players.some(p=>p.id===1),false);assert.equal(view.bodies.length,0);assert.equal(act(g,0,{kind:'report'}),false);
  const polygon=visionPolygon(map,a,280);assert.equal(polygon.split(' ').length,144);
});

test("interactive coartadas never increase team progress and movement cancels an open mission", () => {
  const g=createDeduction(roster(4),0,'boreal');advance(g,5.05);const station=getWorkshopMap('boreal').stations[0];Object.assign(g.players[0],{x:station.x,y:station.y});assert.equal(act(g,0,{kind:'task'}),true);
  while(g.players[0].puzzle){advance(g,.2);const c=deductionView(g,0).self.puzzle;act(g,0,{kind:'taskStep',attempt:c.attempt,step:c.step,value:c.target});}
  assert.equal(deductionProgress(g).done,0);
  const solo=createMapPractice();Object.assign(solo.players[0],{x:station.x,y:station.y});practiceAction(solo,'task');const c=practiceView(solo).self.puzzle;stepPractice(solo,{x:1,y:0});assert.equal(solo.players[0].puzzle,null);assert.equal(practiceAction(solo,'taskStep',{attempt:c.attempt,step:0,value:c.target}),false);
});

test("practice is a single guardian with six tasks and no timed or artificial rival outcome", () => {
  const g = createPractice({ name: "  Exploradora  ", character: "armonia" });
  assert.equal(g.players.length, 1); assert.equal(g.players[0].name, "Exploradora"); assert.equal(g.players[0].character, "armonia");
  for (const station of STATIONS) {
    Object.assign(g.players[0], { x: station.x, y: station.y }); assert.equal(practiceAction(g, "task"), true);
    for (let n = 0; n < 51; n++) stepPractice(g);
  }
  for (let n = 0; n < 10000; n++) stepPractice(g);
  assert.deepEqual(practiceView(g).progress, { done: 6, total: 6 }); assert.equal(g.phase, "playing");
  assert.equal(practiceAction(g, "meeting"), false); assert.equal(practiceAction(g, "eliminate"), false);
  assert.equal(createPractice({ character: "inventado" }).players[0].character, "tecnoia");
});

test("practice uses the same collision and movement as a guardian online and moving cancels a task", () => {
  const solo = createPractice(), online = playing();
  for (const p of [solo.players[0], online.players[1]]) Object.assign(p, { x: 285, y: 100 });
  for (let n = 0; n < 80; n++) { stepPractice(solo, { x: 1, y: -1 }); step(online, { 1: { x: 1, y: -1 } }); }
  assert.equal(solo.players[0].x, online.players[1].x); assert.equal(solo.players[0].y, online.players[1].y);
  Object.assign(solo.players[0], { x: 140, y: 125 }); practiceAction(solo, "task"); stepPractice(solo, { x: 1, y: 0 });
  assert.equal(solo.players[0].channel, null); assert.equal(solo.players[0].tasks.some(t => t.done), false);
  const x = solo.players[0].x; stepPractice(solo, { x: 400, y: 0 }); assert.equal(solo.players[0].x, x);
  assert.equal(practiceView(solo).vision, 280); assert.equal(practiceView(solo, false).vision, Math.hypot(1000, 640));
});

test("practice repair requires both nearby panels, has no countdown and restarts cleanly", () => {
  const g = createPractice(); assert.equal(practiceAction(g, "sabotage"), true); assert.equal(practiceAction(g, "repair"), false);
  for (let n = 0; n < 1200; n++) stepPractice(g);
  assert.equal(g.phase, "playing"); assert.ok(g.sabotage); assert.equal(practiceView(g, true).vision, 145);
  Object.assign(g.players[0], { x: REACTORS[0].x, y: REACTORS[0].y }); assert.equal(practiceAction(g, "repair"), true); assert.ok(g.sabotage); assert.equal(practiceAction(g, "repair"), false);
  Object.assign(g.players[0], { x: REACTORS[1].x, y: REACTORS[1].y }); assert.equal(practiceAction(g, "repair"), true); assert.equal(g.sabotage, null);
  const fresh = createPractice(); assert.deepEqual(practiceView(fresh).progress, { done: 0, total: 6 }); assert.equal(fresh.players[0].x, 500);
});

test("deduction invitations are distinct from arena invitations and rooms require 4–8 distinct players", () => {
  assert.equal(gameViewFromHash("#deduccion"), "deduccion"); assert.equal(gameViewFromHash("#deduccion=ABCDEF12"), "deduccion"); assert.equal(gameViewFromHash("#sala=ABCDEF12"), "arena");
  assert.throws(() => createDeduction(roster(3), 0)); assert.throws(() => createDeduction(roster(9), 0)); assert.throws(() => createDeduction(roster(4), 4));
  const duplicate = roster(4); duplicate[3].id = 0; assert.throws(() => createDeduction(duplicate, 0));
  for (const n of [4, 8]) assert.equal(createDeduction(roster(n), 2).players.filter(p => p.role === "infiltrator").length, 1);
});
test("personalized snapshots never reveal another role, tasks, votes or distant positions", () => {
  const g = playing(8); g.players[2].x = 950; g.players[2].y = 600;
  const a = deductionView(g, 1); assert.equal(a.self.role, "guardian"); assert.equal(a.roster.some(p => "role" in p || "tasks" in p), false); assert.equal(a.players.some(p => p.id === 2), false);
  g.players[1].x = 500; g.players[1].y = 320; act(g, 1, { kind: "meeting" }); advance(g, 20.1); act(g, 1, { kind: "vote", target: 0 });
  const b = deductionView(g, 2); assert.equal(b.meeting.votesCast, 1); assert.equal(b.meeting.hasVoted, false); assert.equal("votes" in b.meeting, false); assert.equal(b.roster.some(p => "role" in p), false);
});
test("movement normalizes diagonals, rejects forged coordinates and collides with workshop walls", () => {
  assert.equal(validDeductionInput({ x: 1, y: 0, score: 900 }), false); assert.equal(validDeductionInput({ x: Infinity, y: 0 }), false); assert.equal(validDeductionInput({ x: 2, y: 0 }), false);
  const g = playing(), p = g.players[1], before = { x: p.x, y: p.y }; step(g, { 1: { x: 1, y: 1 } }); assert.ok(Math.abs(Math.hypot(p.x - before.x, p.y - before.y) - 7.5) < 1e-7);
  p.x = 285; p.y = 100; for (let i = 0; i < 100; i++) step(g, { 1: { x: 1, y: 0 } }); assert.ok(p.x <= 302);
  const fixed = p.x; step(g, { 1: { x: 900, y: 0 } }); assert.equal(p.x, fixed);
});
test("tasks require proximity and a stationary channel; fake tasks never increase team progress", () => {
  const g = playing(), p = g.players[1], task = STATIONS.find(s => s.id === p.tasks[0].id);
  assert.equal(act(g, 1, { kind: "task" }), false); Object.assign(p, { x: task.x, y: task.y }); assert.equal(act(g, 1, { kind: "task" }), true);
  step(g, { 1: { x: 1, y: 0 } }); assert.equal(p.channel, null); assert.equal(p.tasks[0].done, false);
  Object.assign(p, { x: task.x, y: task.y }); act(g, 1, { kind: "task" }); advance(g, 2.6); assert.equal(deductionProgress(g).done, 1); assert.equal(act(g, 1, { kind: "task" }), false);
  const fake = g.players[0], station = STATIONS.find(s => s.id === fake.tasks[0].id); Object.assign(fake, { x: station.x, y: station.y }); act(g, 0, { kind: "task" }); advance(g, 2.6); assert.equal(fake.tasks[0].done, true); assert.equal(deductionProgress(g).done, 1);
});
test("only the infiltrator can deactivate someone nearby, cooldowns prevent repeat attacks and ghosts still help", () => {
  const g = playing(8); advance(g, 16); const infiltrator = g.players[0], victim = g.players[1];
  for (const p of g.players) Object.assign(p, { x: 850, y: 500 }); Object.assign(infiltrator, { x: 500, y: 320 }); Object.assign(victim, { x: 520, y: 320 });
  assert.equal(act(g, 1, { kind: "eliminate" }), false); assert.equal(act(g, 0, { kind: "eliminate" }), true); assert.equal(victim.alive, false); assert.equal(g.bodies.length, 1); assert.equal(act(g, 0, { kind: "eliminate" }), false);
  assert.equal(act(g, 1, { kind: "report" }), false); assert.equal(act(g, 1, { kind: "meeting" }), false);
  const task = STATIONS.find(s => s.id === victim.tasks[0].id); Object.assign(victim, { x: task.x, y: task.y }); assert.equal(act(g, 1, { kind: "task" }), true); advance(g, 2.6); assert.equal(victim.tasks[0].done, true);
});
test("sabotage is role-limited, both panels are needed and unrepaired energy ends the round", () => {
  const g = playing(); advance(g, 21); assert.equal(act(g, 1, { kind: "sabotage" }), false); assert.equal(act(g, 0, { kind: "sabotage" }), true); assert.equal(act(g, 0, { kind: "sabotage" }), false);
  assert.equal(act(g, 1, { kind: "repair" }), false); Object.assign(g.players[1], { x: REACTORS[0].x, y: REACTORS[0].y }); assert.equal(act(g, 1, { kind: "repair" }), true); assert.ok(g.sabotage); assert.equal(act(g, 1, { kind: "repair" }), false);
  Object.assign(g.players[1], { x: REACTORS[1].x, y: REACTORS[1].y }); assert.equal(act(g, 1, { kind: "repair" }), true); assert.equal(g.sabotage, null);
  advance(g, 41); act(g, 0, { kind: "sabotage" }); advance(g, 45.1); assert.equal(g.winner, "infiltrator"); assert.equal(g.reason, "sabotage");
});
test("emergency meetings require the central table, one per participant and no active sabotage", () => {
  const g = playing(); Object.assign(g.players[1], { x: 50, y: 50 }); assert.equal(act(g, 1, { kind: "meeting" }), false);
  Object.assign(g.players[1], { x: 500, y: 320 }); assert.equal(act(g, 1, { kind: "meeting" }), true); assert.equal(g.meeting.caller, 1); assert.equal(act(g, 1, { kind: "vote", target: 0 }), false);
  advance(g, 45.1); assert.equal(g.phase, "verdict"); assert.equal(g.lastVerdict.expelled, null); advance(g, 35.1); assert.equal(g.phase, "playing"); assert.equal(act(g, 1, { kind: "meeting" }), false);
});
test("votes are confirmed once, ties do not expel, ghosts cannot vote and catching the infiltrator wins", () => {
  const g = playing(); Object.assign(g.players[1], { x: 500, y: 320 }); act(g, 1, { kind: "meeting" }); advance(g, 20.1);
  assert.equal(act(g, 1, { kind: "vote", target: 999 }), false); assert.equal(act(g, 1, { kind: "vote", target: 0 }), true); assert.equal(act(g, 1, { kind: "vote", target: 2 }), false);
  act(g, 2, { kind: "vote", target: 0 }); act(g, 3, { kind: "vote", target: 0 }); act(g, 0, { kind: "vote", target: "skip" }); assert.equal(g.phase, "finished"); assert.equal(g.winner, "guardians"); assert.equal(deductionView(g, 1).roster[0].role, "infiltrator");
  const tie = playing(); Object.assign(tie.players[1], { x: 500, y: 320 }); act(tie, 1, { kind: "meeting" }); advance(tie, 20.1); for (let i = 0; i < 4; i++) act(tie, i, { kind: "vote", target: i < 2 ? 0 : 1 }); assert.equal(tie.lastVerdict.expelled, null); assert.equal(tie.lastVerdict.tie, true);
});
test("discussion uses bounded predefined phrases and living participants, not arbitrary text", () => {
  const g = playing(); Object.assign(g.players[1], { x: 500, y: 320 }); act(g, 1, { kind: "meeting" });
  assert.equal(act(g, 1, { kind: "message", phrase: "<script>" }), false); assert.equal(act(g, 1, { kind: "message", phrase: "suspect", target: 0 }), true); assert.equal(act(g, 1, { kind: "message", phrase: "tasks" }), false);
  g.players[2].alive = false; assert.equal(act(g, 2, { kind: "message", phrase: "tasks" }), false); assert.equal(act(g, 2, { kind: "vote", target: 0 }), false);
  assert.equal(deductionView(g, 3).meeting.messages[0].text, "Sospecho de Persona 0.");
});
test("all guardian tasks win, parity wins for the infiltrator and completed rounds are immutable", () => {
  const tasks = playing(); for (const p of tasks.players.filter(p => p.role === "guardian")) for (const t of p.tasks) t.done = true; step(tasks); assert.equal(tasks.winner, "guardians"); assert.equal(tasks.reason, "tasks");
  const numbers = playing(); numbers.players[2].alive = false; numbers.players[3].alive = false; step(numbers); assert.equal(numbers.winner, "infiltrator");
  const frozen = structuredClone(numbers); step(numbers); act(numbers, 0, { kind: "sabotage" }); finishDeduction(numbers, "guardians", "tasks"); assert.deepEqual(numbers, frozen);
});

async function peer(url, origin = "http://127.0.0.1:5174") {
  const ws = new WebSocket(url, { origin }), messages = []; ws.on("message", b => messages.push(JSON.parse(b.toString())));
  await new Promise((resolve, reject) => { ws.once("open", resolve); ws.once("error", reject); });
  return { ws, messages, send: m => ws.send(JSON.stringify(m)), async wait(predicate) { const until = Date.now() + 4000; while (Date.now() < until) { const found = messages.find(predicate); if (found) return found; await new Promise(r => setTimeout(r, 10)); } throw Error("Timed out waiting for deduction message"); } };
}

test("network rooms retain the host map for all clients, reject unknown maps and advertise version 2", async () => {
  const server=createArenaServer();await new Promise(r=>server.server.listen(0,'127.0.0.1',r));const url=`ws://127.0.0.1:${server.server.address().port}/deduccion`,peers=[];
  try{
    const a=await peer(url);peers.push(a);a.send({t:'create',name:'Anfitrion',character:'tecnoia',mapId:'inventado'});assert.match((await a.wait(m=>m.t==='error')).message,/mapa/);
    a.send({t:'create',name:'Anfitrion',character:'tecnoia',mapId:'nebula'});const joined=await a.wait(m=>m.t==='joined');
    for(let i=1;i<4;i++){const p=await peer(url);peers.push(p);p.send({t:'join',code:joined.code,name:`Equipo ${i}`,character:'armonia',mapId:'aurora'});await p.wait(m=>m.t==='joined');assert.equal((await p.wait(m=>m.t==='state')).mapId,'nebula');}
    for(const p of peers)p.send({t:'ready',ready:true});await a.wait(m=>m.t==='state'&&m.players.length===4&&m.players.every(p=>p.ready));a.send({t:'start'});
    for(const p of peers){const state=await p.wait(m=>m.t==='state'&&m.game);assert.equal(state.mapId,'nebula');assert.equal(state.game.mapId,'nebula');assert.equal(state.game.self.puzzle,null);assert.equal(state.game.roster.some(p=>'puzzle'in p),false);}
    const room=server.deductionRooms.get(joined.code),station=getWorkshopMap('nebula').stations[0];room.game.phase='playing';Object.assign(room.game.players[0],{x:station.x,y:station.y});
    a.send({t:'act',round:room.round,action:'task'});await a.wait(m=>m.t==='state'&&m.game?.self.puzzle);
    while(room.game.players[0].puzzle){
      const c=deductionView(room.game,0).self.puzzle;a.messages.length=0;await new Promise(r=>setTimeout(r,180));
      a.send({t:'act',round:room.round,action:'taskStep',attempt:c.attempt,step:c.step,value:c.target});
      await a.wait(m=>m.t==='state'&&(m.game?.self.puzzle?.step===c.step+1||m.game?.self.tasks.some(t=>t.id==='luces'&&t.done)));
    }
    assert.equal(room.game.players[0].tasks[0].done,true);
    const health=await fetch(`http://127.0.0.1:${server.server.address().port}/health`);assert.equal((await health.json()).workshopVersion,2);
  }finally{for(const p of peers)p.ws.terminate();await server.close();}
});
test("four real clients receive different private roles, shared rounds and token-based recovery without leaking secrets", async () => {
  const server = createArenaServer(); await new Promise(r => server.server.listen(0, "127.0.0.1", r)); const url = `ws://127.0.0.1:${server.server.address().port}/deduccion`, peers = [];
  try {
    const a = await peer(url); peers.push(a); a.send({ t: "create", name: "Persona 0", character: "tecnoia" }); const own = await a.wait(m => m.t === "joined");
    for (let i = 1; i < 4; i++) { const p = await peer(url); peers.push(p); p.send({ t: "join", code: own.code, name: `Persona ${i}`, character: "conectia" }); await p.wait(m => m.t === "joined"); }
    peers[1].send({ t: "start" }); await new Promise(r => setTimeout(r, 40)); assert.equal(server.deductionRooms.get(own.code).game, null);
    for (const p of peers) p.send({ t: "ready", ready: true }); await new Promise(r => setTimeout(r, 50)); a.send({ t: "start" });
    const snapshots = await Promise.all(peers.map(p => p.wait(m => m.t === "state" && m.game)));
    assert.equal(new Set(snapshots.map(s => s.round)).size, 1); assert.equal(snapshots.filter(s => s.game.self.role === "infiltrator").length, 1);
    for (const s of snapshots) { assert.equal(s.game.roster.some(p => "role" in p || "tasks" in p || "token" in p), false); assert.equal(JSON.stringify(s).includes(own.token), false); }
    a.send({ t: "input", round: snapshots[0].round, seq: 3, input: { x: 900, y: 0 } }); await new Promise(r => setTimeout(r, 40)); assert.equal(server.deductionRooms.get(own.code).players.get(0).seq, -1);
    a.send({ t: "input", round: snapshots[0].round, seq: 4, input: { x: 1, y: 0 } }); await new Promise(r => setTimeout(r, 40)); a.send({ t: "input", round: snapshots[0].round, seq: 2, input: { x: 0, y: 0 } }); await new Promise(r => setTimeout(r, 40)); assert.equal(server.deductionRooms.get(own.code).players.get(0).seq, 4);
    a.ws.close(); await new Promise(r => a.ws.once("close", r)); const recovered = await peer(url); peers.push(recovered); recovered.send({ t: "resume", code: own.code, token: own.token }); const joined = await recovered.wait(m => m.t === "joined"); assert.equal(joined.side, 0); assert.equal(joined.nextSeq, 5); assert.equal(joined.round, snapshots[0].round);
    const resumed = await recovered.wait(m => m.t === "state" && m.game); assert.equal(resumed.game.self.role, snapshots[0].game.self.role);
    recovered.send({ t: "leave" }); const result = await peers[1].wait(m => m.t === "state" && m.game?.phase === "finished"); assert.equal(result.game.reason, "abandon"); assert.equal(result.game.winner, null);
  } finally { for (const p of peers) p.ws.terminate(); await server.close(); }
});
test("room admission prevents duplicate aliases, a ninth player and joins after start; invalid origins are rejected", async () => {
  const server = createArenaServer(); await new Promise(r => server.server.listen(0, "127.0.0.1", r)); const url = `ws://127.0.0.1:${server.server.address().port}/deduccion`, peers = [];
  try {
    await assert.rejects(peer(url, "https://example.invalid"));
    const a = await peer(url); peers.push(a); a.send({ t: "create", name: "Equipo 0", character: "tecnoia" }); const joined = await a.wait(m => m.t === "joined");
    const duplicate = await peer(url); peers.push(duplicate); duplicate.send({ t: "join", code: joined.code, name: "equipo 0", character: "tecnoia" }); const aliasError = await duplicate.wait(m => m.t === "error"); assert.match(aliasError.message, /alias/);
    duplicate.send({ t: "ping", at: 123 }); assert.equal((await duplicate.wait(m => m.t === "pong")).at, 123); assert.equal(duplicate.messages.filter(m => m.t === "error").length, 1);
    for (let i = 1; i < 8; i++) { const p = await peer(url); peers.push(p); p.send({ t: "join", code: joined.code, name: `Equipo ${i}`, character: "ordenia" }); await p.wait(m => m.t === "joined"); }
    const ninth = await peer(url); peers.push(ninth); ninth.send({ t: "join", code: joined.code, name: "Persona extra", character: "tecnoia" }); assert.match((await ninth.wait(m => m.t === "error")).message, /ocho/);
    const health = await fetch(`http://127.0.0.1:${server.server.address().port}/health`, { headers: { Origin: "http://127.0.0.1:5174" } }); assert.equal(health.headers.get("access-control-allow-origin"), "http://127.0.0.1:5174"); assert.deepEqual((await health.json()).modes, ["arena", "deduction"]);
  } finally { for (const p of peers) p.ws.terminate(); await server.close(); }
});
test("the lobby transfers its organizer on departure and expired recovery cancels an active round", async () => {
  let clock = Date.now(); const server = createArenaServer({ now: () => clock }); await new Promise(r => server.server.listen(0, "127.0.0.1", r)); const url = `ws://127.0.0.1:${server.server.address().port}/deduccion`, peers = [];
  try {
    const a = await peer(url); peers.push(a); a.send({ t: "create", name: "Anfitrion", character: "tecnoia" }); const joined = await a.wait(m => m.t === "joined");
    for (let i = 1; i < 4; i++) { const p = await peer(url); peers.push(p); p.send({ t: "join", code: joined.code, name: `Amigo ${i}`, character: "conectia" }); await p.wait(m => m.t === "joined"); }
    a.send({ t: "leave" }); await peers[1].wait(m => m.t === "state" && m.host === 1 && m.players.length === 3);
    const replacement = await peer(url); peers.push(replacement); replacement.send({ t: "join", code: joined.code, name: "Nueva persona", character: "armonia" }); const own = await replacement.wait(m => m.t === "joined");
    for (const p of [peers[1], peers[2], peers[3], replacement]) p.send({ t: "ready", ready: true }); await new Promise(r => setTimeout(r, 50)); peers[1].send({ t: "start" }); await replacement.wait(m => m.t === "state" && m.game);
    replacement.ws.close(); await new Promise(r => replacement.ws.once("close", r));
    await peers[1].wait(m => m.t === "state" && m.players.some(p => p.name === "Nueva persona" && !p.connected));
    const disconnected = server.deductionRooms.get(joined.code).players.get(own.side), closedBy = Date.now() + 1000;
    // A CLOSING socket can appear disconnected before its server close callback records the grace start.
    while (disconnected.ws !== null && Date.now() < closedBy) await new Promise(r => setTimeout(r, 10));
    assert.equal(disconnected.ws, null); assert.equal(disconnected.disconnectedAt, clock); clock += 31000;
    const expired = await peer(url); peers.push(expired); expired.send({ t: "resume", code: joined.code, token: own.token }); assert.match((await expired.wait(m => m.t === "error")).message, /recuperar/);
    const result = await peers[1].wait(m => m.t === "state" && m.game?.phase === "finished"); assert.equal(result.game.reason, "abandon"); assert.equal(result.game.winner, null);
  } finally { for (const p of peers) p.ws.terminate(); await server.close(); }
});
test("only the organizer resets a finished room; a rematch has fresh roles, progress and input sequence", async () => {
  const server = createArenaServer(); await new Promise(r => server.server.listen(0, "127.0.0.1", r)); const url = `ws://127.0.0.1:${server.server.address().port}/deduccion`, peers = [];
  try {
    const a = await peer(url); peers.push(a); a.send({ t: "create", name: "Persona A", character: "tecnoia" }); const own = await a.wait(m => m.t === "joined");
    for (let i = 1; i < 4; i++) { const p = await peer(url); peers.push(p); p.send({ t: "join", code: own.code, name: `Persona ${i}`, character: "ordenia" }); await p.wait(m => m.t === "joined"); }
    for (const p of peers) p.send({ t: "ready", ready: true }); await new Promise(r => setTimeout(r, 50)); a.send({ t: "start" }); const first = await a.wait(m => m.t === "state" && m.game);
    const room = server.deductionRooms.get(own.code); finishDeduction(room.game, "guardians", "tasks"); peers[1].send({ t: "reset" }); await new Promise(r => setTimeout(r, 50)); assert.equal(room.game.phase, "finished");
    a.messages.length = 0; a.send({ t: "reset" }); await a.wait(m => m.t === "state" && !m.game && !m.round); assert.ok([...room.players.values()].every(p => !p.ready));
    for (const p of peers) p.send({ t: "ready", ready: true }); await new Promise(r => setTimeout(r, 50)); a.send({ t: "start" }); const second = await a.wait(m => m.t === "state" && m.game && m.round !== first.round); assert.equal(second.game.progress.done, 0); assert.equal(second.game.phase, "reveal");
    a.send({ t: "input", round: first.round, seq: 99, input: { x: 1, y: 0 } }); await new Promise(r => setTimeout(r, 50)); assert.equal(room.players.get(0).seq, -1);
  } finally { for (const p of peers) p.ws.terminate(); await server.close(); }
});
