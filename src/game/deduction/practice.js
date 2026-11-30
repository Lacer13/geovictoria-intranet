import { DEDUCTION_CHARACTERS, PLAYER_COLORS, STATIONS, deductionAction, distance, stepWorkshopPlayers, validDeductionInput } from "./rules.js";

export function createPractice({ name = "", character = "tecnoia" } = {}) {
  return {
    phase: "playing", time: 0, playTime: 0, sabotage: null,
    players: [{ id: 0, name: name.trim().slice(0, 24) || "Explorador", character: DEDUCTION_CHARACTERS.includes(character) ? character : "tecnoia", color: PLAYER_COLORS[0], role: "guardian", alive: true, moving: false, x: 500, y: 320, channel: null, tasks: STATIONS.map(s => ({ id: s.id, done: false })) }],
  };
}

export function stepPractice(g, input = { x: 0, y: 0 }, dt = .05) {
  if (!Number.isFinite(dt) || dt <= 0 || dt > .25) return;
  g.time += dt; g.playTime += dt;
  stepWorkshopPlayers(g, { 0: validDeductionInput(input) ? input : { x: 0, y: 0 } }, dt);
}

export function practiceAction(g, kind) {
  if (kind === "task" || kind === "repair") return deductionAction(g, 0, { kind });
  if (kind === "sabotage" && !g.sabotage) { g.sabotage = { repaired: [] }; return true; }
  return false;
}

export function practiceView(g, limitedVision = true) {
  const p = g.players[0], station = STATIONS.find(s => distance(p, s) <= 64);
  return {
    phase: "playing", self: structuredClone(p), roster: [{ id: 0, name: p.name, character: p.character, color: p.color }],
    players: [{ id: 0, x: p.x, y: p.y, alive: true, moving: p.moving }], bodies: [],
    vision: limitedVision ? g.sabotage ? 145 : 280 : 1200,
    sabotage: g.sabotage ? { repaired: [...g.sabotage.repaired] } : null,
    progress: { done: p.tasks.filter(t => t.done).length, total: p.tasks.length },
    area: station?.area || (distance(p, { x: 500, y: 320 }) < 90 ? "Plaza del equipo" : "Pasillos del taller"),
  };
}
