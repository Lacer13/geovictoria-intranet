import test from "node:test";
import assert from "node:assert/strict";
import { createJoystickInput, joystickVector, readTouchSettings, saveTouchSettings } from "../src/game/deduction/touchControls.js";
import { workshopInput } from "../src/game/deduction/motion.js";
import { createPractice, stepPractice } from "../src/game/deduction/practice.js";
import { stepWorkshopPlayers, validDeductionInput } from "../src/game/deduction/rules.js";
import WebSocket from "ws";
import { createArenaServer } from "../server/arena.mjs";

const bounds = { x: 100, y: 100, radius: 30 };
const input = map => workshopInput(new Set(), map);

test("thumb dead zone stops accidental drift and invalid geometry fails closed", () => {
  for (const point of [[0,0], [2,2], [3.6,0]]) {
    const v = joystickVector(...point, 30);
    assert.ok(Math.hypot(v.x, v.y) < 1e-15);
  }
  for (const args of [[NaN,1,30],[1,Infinity,30],[1,1,0],[1,1,-1]]) assert.deepEqual(joystickVector(...args), { x:0,y:0,knobX:0,knobY:0 });
});

test("radial speed increases gently and a diagonal or out-of-bounds drag never exceeds full speed", () => {
  let previous = 0;
  for (const offset of [4,8,16,22,30,80]) {
    const v = joystickVector(offset,0,30);
    assert.ok(v.x >= previous && v.x <= 1); previous = v.x;
    assert.ok(Math.abs(v.knobX) <= 30);
  }
  const diagonal = joystickVector(300,300,30);
  assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y) - 1) < 1e-12);
  assert.ok(Math.abs(Math.hypot(diagonal.knobX,diagonal.knobY) - 30) < 1e-12);
});

test("only the owning finger moves or releases the joystick; other actions keep their input", () => {
  const map = new Map([["other",{ x:0,y:-1 }]]), stick = createJoystickInput(map);
  assert.equal(stick.start(7,130,100,bounds),true);
  assert.equal(stick.start(8,70,100,bounds),false);
  assert.equal(stick.move(8,70,100),false);
  assert.equal(stick.end(8),false);
  assert.equal(input(map).x,1);
  assert.equal(stick.end(7),true);
  assert.deepEqual([...map.keys()],["other"]);
  assert.deepEqual(input(map),{x:0,y:-1});
});

test("release, cancellation and suspension stop immediately and require a new press", () => {
  const map = new Map(), frames = [], sends = [], stick = createJoystickInput(map, () => sends.push(input(map)), v => frames.push(v));
  stick.start(1,130,100,bounds); assert.equal(input(map).x,1);
  assert.equal(stick.reset(),1); assert.deepEqual(input(map),{x:0,y:0});
  assert.equal(stick.move(1,130,100),false);
  assert.equal(stick.end(1),false);
  assert.deepEqual(frames.at(-1),{knobX:0,knobY:0});
  assert.deepEqual(sends.at(-1),{x:0,y:0});
  stick.start(2,70,100,bounds); assert.equal(input(map).x,-1);
  stick.end(2); assert.deepEqual(input(map),{x:0,y:0});
});

test("returning the thumb to the centre sends neutral without lifting the finger", () => {
  const map = new Map(), stick = createJoystickInput(map);
  stick.start(1,130,100,bounds); stick.move(1,101,101);
  assert.deepEqual(input(map),{x:0,y:0});
  stick.move(1,100,70); assert.deepEqual(input(map),{x:0,y:-1});
});

test("analog input uses identical movement in practice and the authoritative simulation", () => {
  const a = createPractice(), b = structuredClone(a), map = new Map(), stick = createJoystickInput(map);
  stick.start(1,118,112,bounds);
  const vector = input(map); assert.equal(validDeductionInput(vector),true);
  for (let i=0;i<12;i++) { stepPractice(a,vector); stepWorkshopPlayers(b,{0:vector},.05); }
  assert.equal(a.players[0].x,b.players[0].x); assert.equal(a.players[0].y,b.players[0].y);
  const position = { x:a.players[0].x,y:a.players[0].y };
  stick.end(1); for (let i=0;i<6;i++) stepPractice(a,input(map));
  assert.deepEqual({x:a.players[0].x,y:a.players[0].y},position); assert.equal(a.players[0].moving,false);
});

test("touch preferences survive reload; blocked storage and malformed data stay usable", () => {
  let stored = "not-json";
  const storage = { getItem: () => stored, setItem: (_, value) => { stored = value; } };
  const defaults = {mode:"joystick",side:"left",size:"normal"};
  assert.deepEqual(readTouchSettings(storage),defaults);
  saveTouchSettings(storage,{mode:"dpad",side:"right",size:"large"});
  assert.deepEqual(readTouchSettings(storage),{mode:"dpad",side:"right",size:"large"});
  stored = '{"mode":"unknown","side":true,"size":999}'; assert.deepEqual(readTouchSettings(storage),defaults);
  assert.deepEqual(readTouchSettings(null),defaults); assert.doesNotThrow(() => saveTouchSettings(null,defaults));
});

test("four-player server accepts analog joystick movement and acknowledges a neutral release", async () => {
  const server = createArenaServer(), peers = [];
  await new Promise(r => server.server.listen(0,"127.0.0.1",r));
  const wait = async (peer, predicate) => {
    const until = Date.now()+4000;
    while (Date.now()<until) { const m=peer.messages.find(predicate); if(m) return m; await new Promise(r=>setTimeout(r,10)); }
    throw Error("Missing joystick server acknowledgement");
  };
  try {
    for (let i=0;i<4;i++) {
      const ws = new WebSocket(`ws://127.0.0.1:${server.server.address().port}/deduccion`,{origin:"http://127.0.0.1:5187"}), peer = {ws,messages:[]}; peers.push(peer);
      ws.on("message",raw=>peer.messages.push(JSON.parse(raw.toString())));
      await new Promise((resolve,reject)=>{ws.once("open",resolve);ws.once("error",reject);});
      const code = i ? (await wait(peers[0],m=>m.t==="joined")).code : null;
      ws.send(JSON.stringify({t:i?"join":"create",code,name:`Touch ${i}`,character:"tecnoia",mapId:"boreal"}));
      await wait(peer,m=>m.t==="joined"); ws.send(JSON.stringify({t:"ready",ready:true}));
    }
    await wait(peers[0],m=>m.t==="state"&&m.players.length===4&&m.players.every(p=>p.ready));
    peers[0].ws.send(JSON.stringify({t:"start"}));
    await wait(peers[0],m=>m.t==="state"&&m.game);
    const joined = await wait(peers[0],m=>m.t==="joined"); server.deductionRooms.get(joined.code).game.phase="playing";
    const initial = await wait(peers[0],m=>m.t==="state"&&m.game?.phase==="playing"), map = new Map(); let seq=0;
    const stick = createJoystickInput(map,()=>peers[0].ws.send(JSON.stringify({t:"input",round:initial.round,seq:seq++,input:input(map)})));
    stick.start(1,122,100,bounds);
    const moved = await wait(peers[0],m=>m.t==="state"&&m.inputAck===0);
    assert.ok(moved.game.self.x>initial.game.self.x); assert.equal(moved.game.self.y,initial.game.self.y);
    stick.end(1);
    const stopped = await wait(peers[0],m=>m.t==="state"&&m.inputAck===1);
    const later = await wait(peers[0],m=>m.t==="state"&&m.inputAck===1&&m.game.time>stopped.game.time+.15);
    assert.equal(later.game.self.x,stopped.game.self.x); assert.equal(later.game.players.find(p=>p.id===later.game.self.id).moving,false);
  } finally { for(const peer of peers) peer.ws.terminate(); await server.close(); }
});
