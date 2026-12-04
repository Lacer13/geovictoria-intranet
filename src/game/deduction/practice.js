import { DEDUCTION_CHARACTERS, PLAYER_COLORS, deductionAction, distance, stepWorkshopPlayers, validDeductionInput } from "./rules.js";
import { getWorkshopMap } from "./maps.js";
import { challengeView } from "./taskChallenges.js";
import { createWorkshopTask } from "./workshopTasks.js";
import { clearSabotage, expireNoncriticalSabotage, sabotageSight, sabotageView, startSabotage } from "./workshopSabotage.js";
import { discoveryView, expireDiscovery } from "./workshopDiscovery.js";

export function createPractice({ name = "", character = "tecnoia", mapId = "boreal" } = {}) {
  const map = getWorkshopMap(mapId);
  return {
    practice: true, mapId: map.id, phase: "playing", time: 0, playTime: 0, sabotage: null,
    players: [{ id: 0, name: name.trim().slice(0, 24) || "Explorador", character: DEDUCTION_CHARACTERS.includes(character) ? character : "tecnoia", color: PLAYER_COLORS[0], role: "guardian", alive: true, moving: false, x: map.meeting.x, y: map.meeting.y, channel: null, tasks: map.stations.map(s => createWorkshopTask(s.id,map)) }],
  };
}

export function stepPractice(g, input = { x: 0, y: 0 }, dt = .05) {
  if (!Number.isFinite(dt) || dt <= 0 || dt > .25) return;
  g.time += dt; g.playTime += dt;
  expireNoncriticalSabotage(g);
  stepWorkshopPlayers(g, { 0: validDeductionInput(input) ? input : { x: 0, y: 0 } }, dt);
}

// Keep timers tied to elapsed visible time even when rendering is throttled.
// Only replay a short movement window, so a stalled frame cannot teleport us.
export function advancePracticeFrame(g, input, elapsed) {
  if (!Number.isFinite(elapsed) || elapsed <= 0) return;
  let movement = Math.min(.25, elapsed);
  while (movement > 1e-8) {
    const dt = Math.min(.05, movement);
    stepPractice(g, input, dt);
    movement -= dt;
  }
  const remainder = Math.max(0, elapsed - .25);
  g.time += remainder; g.playTime += remainder;
  expireNoncriticalSabotage(g);
  expireDiscovery(g);
}

export function practiceAction(g, kind, values = {}) {
  if(kind==="practiceRole") {
    if(!g.practice||!["guardian","infiltrator"].includes(values.role))return false;
    const p=g.players[0];p.role=values.role;p.puzzle=null;p.channel=null;p.travel=null;p.investigation=null;p.moving=false;return true;
  }
  if (["task", "repair", "taskStep", "cancelTask", "inspect", "closeInspection", "passage", "gardenGate"].includes(kind)) return deductionAction(g, 0, { kind, ...values });
  if (kind === "sabotage") return startSabotage(g,getWorkshopMap(g.mapId),values.sabotageKind);
  if (kind === "cancelSabotage") { clearSabotage(g); return true; }
  return false;
}

export function practiceView(g, limitedVision = true) {
  const map = getWorkshopMap(g.mapId), p = g.players[0], station = map.stations.find(s => distance(p, s) <= 90);
  return {
    mapId: map.id, phase: "playing", time: g.time, self: { ...structuredClone(p), puzzle: challengeView(p.puzzle) }, roster: [{ id: 0, name: p.name, character: p.character, color: p.color }],
    discovery: discoveryView(g,p,limitedVision?sabotageSight(g):Infinity),
    players: [{ id: 0, x: p.x, y: p.y, alive: true, moving: p.moving, facing: p.facing || 1, working: !!(p.channel || p.puzzle) }], bodies: [], signalEvents: [],
    vision: limitedVision ? sabotageSight(g) : Math.hypot(map.width, map.height),
    sabotage: sabotageView(g), closedDoors:[...(g.sabotage?.closedDoors || [])],
    progress: { done: p.tasks.filter(t => t.done).length, total: p.tasks.length },
    area: station?.area || (distance(p, map.meeting) < 100 ? "Plaza del equipo" : "Pasillos del taller"),
  };
}
