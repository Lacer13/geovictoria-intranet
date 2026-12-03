export const SABOTAGES = Object.freeze([
  { id: "energy", title: "Energía crítica", description: "Dos paneles. Si nadie los repara en 45 s, gana el infiltrado.", seconds: 45, critical: true },
  { id: "lights", title: "Luces apagadas", description: "Visión corta durante 30 s. Reconecta los circuitos del panel norte.", seconds: 30 },
  { id: "communications", title: "Comunicaciones caídas", description: "Oculta objetivos y progreso durante 35 s. Sintoniza la antena para recuperarlos.", seconds: 35 },
  { id: "doors", title: "Puerta bloqueada", description: "Cierra un paso durante 10 s. Busca otra ruta o espera a que se abra.", seconds: 10 },
]);
export const sabotageKind = game => game.sabotage?.kind || "energy";
export function sabotageSight(game) { return game.sabotage ? sabotageKind(game) === "lights" ? 110 : sabotageKind(game) === "energy" ? 145 : 280 : 280; }
export const communicationsDown = game => !!game.sabotage && sabotageKind(game) === "communications";
export function repairTargets(map, sabotage) {
  if (!sabotage) return [];
  const kind = sabotage.kind || "energy";
  if (kind === "doors") return [];
  if (kind === "communications") return [{ ...map.stations.find(s => s.id === "antena"), name: "Restablecer comunicaciones" }];
  return map.reactors.filter((r, i) => kind === "energy" || i === 0).filter(r => !sabotage.repaired.includes(r.id));
}
export function sabotageView(game) {
  const s = game.sabotage; if (!s) return null;
  const kind = s.kind || "energy", config = SABOTAGES.find(c => c.id === kind);
  return { kind, title: config.title, remaining: s.endsAt === undefined ? null : Math.max(0, Math.ceil(s.endsAt - game.playTime - 1e-8)), repaired: [...s.repaired], closedDoors: [...(s.closedDoors || [])], critical: !!config.critical };
}
export function startSabotage(game, map, kind = "energy") {
  const config = SABOTAGES.find(s => s.id === kind); if (!config || game.sabotage) return false;
  const doors = kind === "doors" ? (map.doors || []).filter(d => !game.players.some(p => p.alive && p.x > d.x - 35 && p.x < d.x+d.w+35 && p.y > d.y-35 && p.y < d.y+d.h+35)) : [];
  if (kind === "doors" && !doors.length) return false;
  game.sabotageCounter = (game.sabotageCounter || 0) + 1;
  game.sabotage = { kind, serial: game.sabotageCounter, endsAt: game.practice && kind !== "doors" ? undefined : game.playTime + config.seconds, repaired: [], closedDoors: kind === "doors" ? [doors[(game.sabotageCounter-1) % doors.length].id] : [] };
  return true;
}
export function clearSabotage(game) {
  game.sabotage = null;
  for (const p of game.players) if (p.puzzle?.repairKind) p.puzzle = null;
}
export function expireNoncriticalSabotage(game) {
  if (game.sabotage && sabotageKind(game) !== "energy" && game.playTime + 1e-8 >= game.sabotage.endsAt) clearSabotage(game);
}
