export { WALLS, STATIONS, REACTORS } from "./legacyMap.js";
import { getWorkshopMap, mapForGame, isWorkshopMap, canMoveOnMap, canSeeOnMap } from "./maps.js";
import { beginChallenge, advanceChallenge, challengeView } from "./taskChallenges.js";
import { recordSignalLoss, signalEventsFor, SIGNAL_EFFECT_SECONDS } from "./signalEvents.js";
import { createWorkshopTask, pendingTaskTargets, completeWorkshopTask } from "./workshopTasks.js";
import { clearSabotage, expireNoncriticalSabotage, repairTargets, sabotageKind, sabotageSight, sabotageView, startSabotage } from "./workshopSabotage.js";
import { clearDiscovery, discoveryAction, discoveryView, expireDiscovery } from "./workshopDiscovery.js";
import { meetingMessage } from "./meetingMessages.js";
import { assignSpecialRoles, clearTracking, expireSpecialRoles, specialRoleAction, specialRoleView } from "./specialRoles.js";
import { MAX_WORKSHOP_PLAYERS, minimumPlayers } from "./matchConfig.js";
import { workshopMode } from "./pursuitMode.js";
export const VERDICT_REVEAL_VERSION = 1;
export const REPORT_SCENE_VERSION = 1;
export const SUPPORT_MOTION_VERSION = 1;
export const REPORT_INTRO_SECONDS = 3;
export const DEDUCTION = Object.freeze({ minPlayers: 4, maxPlayers: MAX_WORKSHOP_PLAYERS, width: 1000, height: 640, radius: 18, speed: 150, reveal: 5, discussion: 20, voting: 25, verdict: 5, task: 2.5, killCooldown: 25, sabotageCooldown: 40, critical: 45, emergencyCooldown: 30, duration: 480 });
export const DEDUCTION_CHARACTERS = ["tecnoia", "ordenia", "balance", "conectia", "norte", "cierreia", "festivia", "aliania", "prisma", "armonia", "radaria", "agilia"];
export const PLAYER_COLORS = ["#83c9f0", "#f0c76c", "#f292a3", "#8ed5aa", "#c4a3ef", "#eea66f", "#7ee0d5", "#d4df80", "#f0aee2", "#92abe5", "#e8d8be", "#92cf5c", "#e07973", "#b5c7ca", "#b89574"];
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const participant = (g, id) => g.players.find(p => p.id === id);
const near = (p, targets, range = 64, map = getWorkshopMap()) => targets.filter(t => distance(p, t) <= range && canSeeOnMap(map, p, t)).sort((a, b) => distance(p, a) - distance(p, b))[0];
const spawn = (i, count, mapId) => ({ x: getWorkshopMap(mapId).meeting.x + Math.cos(i * 2 * Math.PI / count) * (count > 4 ? 100 : 65), y: getWorkshopMap(mapId).meeting.y + Math.sin(i * 2 * Math.PI / count) * (count > 4 ? 85 : 55) });
export function validDeductionInput(v) { return !!v && typeof v === "object" && Object.keys(v).length === 2 && ["x", "y"].every(k => Number.isFinite(v[k]) && Math.abs(v[k]) <= 1); }
export function createDeduction(players, infiltratorIndex, mapId = "clasico", options = {}) {
  const indices=Array.isArray(infiltratorIndex)?infiltratorIndex:[infiltratorIndex];
  if(![1,2].includes(indices.length)||players.length<minimumPlayers(indices.length)||players.length>MAX_WORKSHOP_PLAYERS||players.some(p=>!Number.isInteger(p.id)||p.id<0||p.id>=MAX_WORKSHOP_PLAYERS)||indices.some(i=>!Number.isInteger(i)||i<0||i>=players.length)||new Set(indices).size!==indices.length||new Set(players.map(p=>p.id)).size!==players.length)throw Error("Equipo no válido: de 4 a 15 personas, o al menos 7 con dos infiltrados.");
  if (!isWorkshopMap(mapId)) throw Error("Mapa desconocido.");
  const stations = getWorkshopMap(mapId).stations;
  const game = { mode:workshopMode(options.mode,indices.length,options.specialRoles??false), mapId, infiltratorCount:indices.length, phase: "reveal", time: 0, playTime: 0, phaseEndsAt: DEDUCTION.reveal, players: players.map((p, i) => ({ id: p.id, name: p.name, character: p.character, color: PLAYER_COLORS[p.id], ...spawn(i, players.length, mapId), alive: true, moving: false, role: indices.includes(i) ? "infiltrator" : "guardian", tasks: Array.from({ length: 3 }, (_, j) => createWorkshopTask(stations[(i + j * 2) % stations.length].id, getWorkshopMap(mapId))), channel: null, emergencyUsed: false, killAt: DEDUCTION.reveal + 15, sabotageAt: DEDUCTION.reveal + 20, messageAt: 0 })), bodies: [], sabotage: null, meeting: null, lastVerdict: null, nextEmergencyAt: DEDUCTION.reveal, winner: null, reason: null };
  assignSpecialRoles(game, options);
  if(game.mode==="pursuit")game.players.filter(p=>p.role==="infiltrator").forEach(p=>{p.tasks=[];});
  return game;
}
export function finishDeduction(g, winner, reason) { if (g.phase === "finished") return; g.phase = "finished"; clearTracking(g); clearDiscovery(g); g.winner = winner; g.reason = reason; for (const p of g.players) { p.channel = null; p.puzzle = null; p.moving = false; } }
export function deductionProgress(g) { const tasks = g.players.filter(p => p.role === "guardian").flatMap(p => p.tasks); return { done: tasks.filter(t => t.done).length, total: tasks.length }; }
function checkWinner(g) {
  if (g.phase === "finished") return;
  if(g.mode==="pursuit"){
    if(!g.players.some(p=>p.alive&&p.role==="guardian"))return finishDeduction(g,"infiltrator","caught");
    const tasks=deductionProgress(g);if(tasks.done===tasks.total)finishDeduction(g,"guardians","tasks");return;
  }
  const infiltrators=g.players.filter(p=>p.alive&&p.role==="infiltrator").length;
  if(!infiltrators)return finishDeduction(g,"guardians","vote");
  if(g.players.filter(p=>p.alive&&p.role==="guardian").length<=infiltrators)return finishDeduction(g,"infiltrator","numbers");
  const tasks = deductionProgress(g); if (tasks.done === tasks.total) finishDeduction(g, "guardians", "tasks");
}
function startMeeting(g, p, body) {
  clearTracking(g);
  clearDiscovery(g);
  if (g.sabotage && sabotageKind(g) !== "energy") clearSabotage(g);
  g.signalEvents = [];
  const introUntil=g.time+(body?REPORT_INTRO_SECONDS:0);
  g.phase = "meeting"; g.phaseEndsAt = introUntil + DEDUCTION.discussion + DEDUCTION.voting;
  const area = body && getWorkshopMap(g.mapId).zones.find(z=>body.x>=z.x&&body.x<=z.x+z.w&&body.y>=z.y&&body.y<=z.y+z.h)?.label;
  g.meeting = { startedAt: g.time, introUntil, caller: p.id, kind: body ? "report" : "emergency", body: body?.id ?? null, reportArea: body ? area || "Pasillos del taller" : null, discussionUntil: introUntil + DEDUCTION.discussion, votes: {}, messages: [] };
  for (const member of g.players) { member.channel = null; member.puzzle = null; member.moving = false; }
}
function resolveMeeting(g) {
  const counts = new Map();
  for (const target of Object.values(g.meeting.votes)) counts.set(target, (counts.get(target) || 0) + 1);
  const ranked = [...counts].sort((a, b) => b[1] - a[1]);
  const expelled = ranked.length && ranked[0][0] !== "skip" && (ranked.length === 1 || ranked[0][1] > ranked[1][1]) ? Number(ranked[0][0]) : null;
  if (expelled !== null) participant(g, expelled).alive = false;
  g.lastVerdict = { expelled, expelledRole: expelled === null ? null : participant(g, expelled).role, resolvedAt: g.time, roundEnds:!g.players.some(p=>p.alive&&p.role==="infiltrator")||g.players.filter(p=>p.alive&&p.role==="guardian").length<=g.players.filter(p=>p.alive&&p.role==="infiltrator").length, infiltratorsRemaining:g.players.filter(p=>p.alive&&p.role==="infiltrator").length, votes: Object.entries(g.meeting.votes).map(([id, target]) => ({ id: Number(id), target })), tie: ranked.length > 1 && ranked[0][1] === ranked[1][1] };
  g.bodies = []; g.phase = "verdict"; g.phaseEndsAt = g.time + DEDUCTION.verdict;
  g.nextEmergencyAt = g.phaseEndsAt + DEDUCTION.emergencyCooldown;
  for (const [i, p] of g.players.entries()) { Object.assign(p, spawn(i, g.players.length, g.mapId)); p.killAt = g.phaseEndsAt + 12; p.sabotageAt = Math.max(p.sabotageAt, g.phaseEndsAt + 15); }
}
export function deductionAction(g, id, action) {
  const map = mapForGame(g);
  const p = participant(g, id); if (!p || !action || typeof action.kind !== "string" || g.phase === "finished") return false;
  if (g.phase === "meeting") {
    if (!p.alive || !g.meeting || g.time + 1e-8 < (g.meeting.introUntil || 0)) return false;
    if (action.kind === "vote") {
      if (g.time < g.meeting.discussionUntil || Object.hasOwn(g.meeting.votes, id) || !(action.target === "skip" || Number.isInteger(action.target) && participant(g, action.target)?.alive)) return false;
      g.meeting.votes[id] = action.target;
      if (Object.keys(g.meeting.votes).length === g.players.filter(m => m.alive).length) resolveMeeting(g);
      return true;
    }
    if (action.kind === "message" && g.time >= p.messageAt) {
      const text=meetingMessage(map,g.players,id,action);
      if(!text)return false;
      p.messageAt = g.time + 2; g.meeting.messages.push({ id: p.id, text }); g.meeting.messages = g.meeting.messages.slice(-16); return true;
    }
    return false;
  }
  if (g.phase !== "playing") return false;
  if(g.mode==="pursuit"&&["report","meeting","sabotage","repair","ability","inspect","passage","gardenGate"].includes(action.kind))return false;
  const ability=specialRoleAction(g,p,action); if(ability!==null)return ability;
  const discovered=discoveryAction(g,p,action);
  if(discovered!==null)return discovered;
  if(p.investigation||p.travel)return false;
  if (action.kind === "task") {
    if (p.channel || p.puzzle) return false;
    const station = near(p, pendingTaskTargets(map,p.tasks).filter(s=>action.taskId === undefined || s.taskId === action.taskId), 64, map);
    if (!station) return false;
    if (map.interactive) { p.puzzle = { ...beginChallenge(station, p, g.time), taskId: station.taskId }; return true; }
    p.channel = { station: station.taskId, end: g.time + DEDUCTION.task, x: p.x, y: p.y }; return true;
  }
  if (action.kind === "cancelTask") { p.puzzle = null; return true; }
  if (action.kind === "taskStep") {
    if (p.puzzle?.repairKind) {
      if (!p.alive || !g.sabotage || p.puzzle.repairKind !== sabotageKind(g) || p.puzzle.repairSerial !== g.sabotage.serial) return false;
      const panel = repairTargets(map,g.sabotage).find(r=>r.id===p.puzzle.station);
      if (!panel || distance(p,panel)>64 || !canSeeOnMap(map,p,panel) || !advanceChallenge(p.puzzle,action,g.time)) return false;
      if (p.puzzle.step===p.puzzle.total) clearSabotage(g);
      return true;
    }
    const station = map.stations.find(s => s.id === p.puzzle?.station);
    const task = p.tasks.find(t=>t.id===p.puzzle?.taskId&&!t.done);
    if (!task || !station || distance(p, station) > 64 || !canSeeOnMap(map, p, station) || !advanceChallenge(p.puzzle, action, g.time)) return false;
    if (p.puzzle.step === p.puzzle.total) { completeWorkshopTask(task); p.puzzle = null; if (!g.practice) checkWinner(g); }
    return true;
  }
  if (!p.alive) return false;
  if (action.kind === "repair" && g.sabotage) {
    if (p.puzzle || p.channel) return false;
    const reactor = near(p, repairTargets(map,g.sabotage), 64, map);
    if (!reactor) return false;
    const kind = sabotageKind(g);
    if (kind !== "energy") { p.puzzle={ ...beginChallenge({...reactor,challenge:kind==="lights"?"wires":"signal"},p,g.time),repairKind:kind,repairSerial:g.sabotage.serial }; return true; }
    g.sabotage.repaired.push(reactor.id); if (g.sabotage.repaired.length === 2) clearSabotage(g); return true;
  }
  if (action.kind === "sabotage" && p.role === "infiltrator" && !g.sabotage && g.time >= p.sabotageAt && startSabotage(g,map,action.sabotageKind)) { p.sabotageAt = g.time + DEDUCTION.sabotageCooldown; return true; }
  if (action.kind === "eliminate" && p.role === "infiltrator" && g.time >= p.killAt) {
    const target = near(p, g.players.filter(m => m.id !== id && m.alive && m.role !== "infiltrator"), 66, map);
    if (!target) return false;
    recordSignalLoss(g, p, target, map);
    target.alive = false; target.channel = null; target.puzzle = null; g.bodies.push({ id: target.id, x: target.x, y: target.y }); p.killAt = g.time + DEDUCTION.killCooldown; checkWinner(g); return true;
  }
  if (action.kind === "report") { const body = near(p, g.bodies, 80, map); if (!body) return false; startMeeting(g, p, body); return true; }
  if (action.kind === "meeting" && !g.sabotage && !p.emergencyUsed && g.time >= g.nextEmergencyAt && distance(p, map.meeting) <= 85) { p.emergencyUsed = true; startMeeting(g, p); return true; }
  return false;
}
export function stepDeduction(g, inputs = {}, dt = .05) {
  if (g.phase === "finished" || !Number.isFinite(dt) || dt <= 0 || dt > .25) return;
  g.time += dt;
  if (g.phase === "reveal" || g.phase === "verdict") { if (g.time + 1e-8 >= g.phaseEndsAt) { const wasVerdict=g.phase === "verdict"; g.phase = "playing"; if (wasVerdict) checkWinner(g); } return; }
  if (g.phase === "meeting") { if (g.time + 1e-8 >= g.phaseEndsAt) resolveMeeting(g); return; }
  if (g.phase !== "playing") return;
  g.playTime += dt;
  expireNoncriticalSabotage(g);
  stepWorkshopPlayers(g, inputs, dt);
  checkWinner(g);
  if (g.phase === "finished") return;
  if (g.sabotage && sabotageKind(g)==="energy" && g.playTime + 1e-8 >= g.sabotage.endsAt) finishDeduction(g, "infiltrator", "sabotage");
  else if (g.playTime >= DEDUCTION.duration) finishDeduction(g, g.mode==="pursuit"?"guardians":"infiltrator", g.mode==="pursuit"?"survival":"time");
}
export function deductionView(g, id) {
  const p = participant(g, id); if (!p) return null;
  const map = mapForGame(g);
  const introRemaining=Math.min(REPORT_INTRO_SECONDS,Math.max(0,(g.meeting?.introUntil||0)-g.time));
  const publicPhase = ["meeting", "verdict", "finished"].includes(g.phase), vision = !p.alive || publicPhase ? Infinity : g.mode==="pursuit"&&p.role==="infiltrator"?420:sabotageSight(g);
  return { mode:g.mode||"classic", activeGuardians:g.mode==="pursuit"?g.players.filter(p=>p.alive&&p.role==="guardian").length:null, mapId: map.id, infiltratorCount:g.infiltratorCount||1, phase: g.phase, time: g.time, countdown: Math.max(0, Math.ceil(g.phaseEndsAt - g.time)), remaining: Math.max(0, Math.ceil(DEDUCTION.duration - g.playTime)), progress: deductionProgress(g), winner: g.winner, reason: g.reason,
    discovery: discoveryView(g,p,vision),
    self: { allies:p.role==="infiltrator"?g.players.filter(m=>m.role==="infiltrator"&&m.id!==id).map(m=>m.id):[], special: specialRoleView(g,p), puzzle: challengeView(p.puzzle), id, role: p.role, alive: p.alive, x: p.x, y: p.y, tasks: p.tasks.map(t => ({ ...t })), channel: p.channel ? { station: p.channel.station, remaining: Math.max(0, p.channel.end - g.time) } : null, killIn: Math.max(0, Math.ceil(p.killAt - g.time)), sabotageIn: Math.max(0, Math.ceil(p.sabotageAt - g.time)), meetingIn: Math.max(0, Math.ceil(g.nextEmergencyAt - g.time)), emergencyUsed: p.emergencyUsed },
    roster: g.players.map(m => ({ id: m.id, name: m.name, character: m.character, color: m.color, ...(publicPhase ? { alive: m.alive } : {}), ...(g.phase === "finished" || g.mode==="pursuit" ? { role: m.role } : {}) })),
    signalEvents: signalEventsFor(g, p, map),
    players: g.players.filter(m => (m.alive || m.id === id) && distance(m, p) <= vision && (!p.alive || publicPhase || canSeeOnMap(map, p, m))).map(m => ({ id: m.id, x: m.x, y: m.y, moving: m.moving, alive: m.alive, facing: m.facing || 1, working: !!(m.channel || m.puzzle) })),
    bodies: g.bodies.filter(b => distance(b, p) <= vision && (!p.alive || publicPhase || canSeeOnMap(map, p, b))).map(b => ({ ...b })), vision: Number.isFinite(vision) ? vision : Math.hypot(map.width, map.height),
    closedDoors: [...(g.sabotage?.closedDoors || [])], sabotage: sabotageView(g),
    meeting: g.phase === "meeting" ? { startedAt: g.meeting.startedAt, introRemaining:introRemaining<1e-8?0:introRemaining, caller: g.meeting.caller, kind: g.meeting.kind, body: g.meeting.body, reportArea:g.meeting.reportArea, discussionRemaining: Math.max(0, Math.ceil(g.meeting.discussionUntil - g.time - 1e-8)), messageIn:Math.max(0,Math.ceil(p.messageAt-g.time)), votedIds:Object.keys(g.meeting.votes).map(Number), votesCast: Object.keys(g.meeting.votes).length, hasVoted: Object.hasOwn(g.meeting.votes, id), eligible: g.players.filter(m => m.alive).length, messages: g.meeting.messages.map(m => ({ ...m })) } : null,
    lastVerdict: g.lastVerdict ? structuredClone(g.lastVerdict) : null };
}

// Shared movement and task timing keep practice aligned with the online workshop.
export function stepWorkshopPlayers(g, inputs = {}, dt = .05) {
  expireSpecialRoles(g);
  expireDiscovery(g);
  const map = mapForGame(g);
  if (g.signalEvents?.length) g.signalEvents = g.signalEvents.filter(e => g.time - e.at < SIGNAL_EFFECT_SECONDS);
  for (const p of g.players) {
    if(p.investigation||p.travel){p.moving=false;continue;}
    const input = validDeductionInput(inputs[p.id]) ? inputs[p.id] : { x: 0, y: 0 }, length = Math.max(1, Math.hypot(input.x, input.y));
    const dx = input.x / length * DEDUCTION.speed * dt, dy = input.y / length * DEDUCTION.speed * dt;
    p.moving = !!(dx || dy);
    if (dx) p.facing = dx < 0 ? -1 : 1;
    if (canMoveOnMap(map, p.x + dx, p.y, p.alive)) p.x += dx;
    if (canMoveOnMap(map, p.x, p.y + dy, p.alive)) p.y += dy;
    if (p.moving) p.puzzle = null;
    if (p.channel) {
      if (distance(p, p.channel) > 5 || p.moving) p.channel = null;
      else if (g.time + 1e-8 >= p.channel.end) { p.tasks.find(t => t.id === p.channel.station).done = true; p.channel = null; }
    }
  }
}
