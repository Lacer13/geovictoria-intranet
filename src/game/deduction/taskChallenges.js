export const SCENARIO_TASKS_VERSION = 1;
const types = { luces: "wires", regalos: "sort", energia: "power", envios: "sequence", antena: "signal", faro: "align", archivo: "stamp" };
export function beginChallenge(station, player, time) {
  const seed = (player.id + Math.floor(time * 10)) % 4;
  const type = station.challenge || types[station.id], total = ["wires","sequence","stars"].includes(type) ? 4 : 3;
  return { station: station.id, type, seed, step: 0, total, attempt: `${player.id}:${time.toFixed(3)}:${player.taskAttempts = (player.taskAttempts || 0) + 1}`, nextAt: time + .15, feedback: "" };
}
function expected(c) {
  if(c.type === "gears") return (c.seed+c.step)%4;
  if(c.type === "stars") return (c.seed+c.step*5)%6;
  if(c.type === "seeds") return (c.seed+c.step)%3;
  if(c.type === "power") return [2,4,3][c.step];
  if(c.type === "signal") return [3,7,5][c.step] + c.seed;
  if(c.type === "align") return (c.seed + c.step * 2) % 8;
  if(c.type === "sort") return (c.seed + c.step) % 3;
  if(c.type === "stamp") return (c.seed + c.step * 2) % 4;
  return (c.seed + c.step * 3) % 4;
}
export function advanceChallenge(c, action, time) {
  if (action.attempt !== c.attempt || action.step !== c.step || !Number.isInteger(action.value) || time + 1e-8 < c.nextAt) return false;
  c.nextAt = time + .15;
  if (action.value !== expected(c)) { c.feedback = "Revisa el objetivo e inténtalo otra vez."; return true; }
  c.step++; c.feedback = "¡Correcto!"; return true;
}
export function challengeView(c) { return c ? { station:c.station,type:c.type,step:c.step,total:c.total,attempt:c.attempt,target:expected(c),seed:c.seed,feedback:c.feedback,repairKind:c.repairKind || null,taskId:c.taskId || null } : null; }
