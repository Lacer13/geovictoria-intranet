import { distance } from "./rules.js";
import { canSeeOnMap, getWorkshopMap } from "./maps.js";

// A plan contains public geometry and the viewer's own objectives only.
export function workshopPlan(game) {
  const map = getWorkshopMap(game.mapId);
  return {
    map,
    position: { x: game.self.x, y: game.self.y },
    tasks: game.self.tasks.map(task => ({ ...map.stations.find(s => s.id === task.id), done: task.done })),
    panels: game.sabotage ? map.reactors.map(panel => ({ ...panel, done: game.sabotage.repaired.includes(panel.id) })) : [],
  };
}

export function lobbyGuidance(players, selfId, hostId) {
  const missing = Math.max(0, 4 - players.length);
  if (missing) return `Falta${missing === 1 ? "" : "n"} ${missing} persona${missing === 1 ? "" : "s"} para empezar. Comparte la invitación.`;
  const disconnected = players.filter(p => !p.connected).length;
  if (disconnected) return `Esperando que ${disconnected} persona${disconnected === 1 ? " recupere" : "s recuperen"} la conexión.`;
  if (!players.find(p => p.id === selfId)?.ready) return "Confirma «Estoy listo» cuando quieras empezar.";
  const pending = players.filter(p => !p.ready).length;
  if (pending) return `Falta${pending === 1 ? "" : "n"} ${pending} persona${pending === 1 ? "" : "s"} por confirmar «Estoy listo».`;
  return selfId === hostId ? "¡El equipo está listo! Ya puedes iniciar la partida." : "¡El equipo está listo! Esperando que quien organiza inicie la partida.";
}

export function workshopObjective(game, pinned, connected = true) {
  if (!connected) return { title: "Recuperando conexión", hint: "La ronda continúa. Espera a reconectar para actuar.", target: null };
  const map = getWorkshopMap(game.mapId), me = game.self;
  if (me.channel) return { title: "Quédate quieto", hint: "Moverte cancela el trabajo de esta estación.", target: null };
  if (game.sabotage && me.alive) {
    const target = map.reactors.filter(r => !game.sabotage.repaired.includes(r.id)).sort((a, b) => distance(me, a) - distance(me, b))[0];
    const near = target && distance(me, target) <= 64 && canSeeOnMap(map, me, target);
    return { title: target?.name || "Energía restaurada", hint: near ? "Panel al alcance. Pulsa Reparar · E." : "Abre el plano y busca el panel pendiente. La energía tiene prioridad.", target };
  }
  const pending = me.tasks.filter(t => !t.done);
  const task = pending.find(t => t.id === pinned) || pending[0];
  const target = task && map.stations.find(s => s.id === task.id);
  if (!target) return { title: me.role === "infiltrator" ? "Tu coartada está completa" : "¡Terminaste tus tareas!", hint: !me.alive ? "El equipo sigue jugando. Puedes recorrer el taller como apoyo." : me.role === "infiltrator" ? "Observa al equipo y elige cuándo sabotear." : "Observa, comparte pistas en una reunión y ayuda a reparar la energía.", target: null };
  const near = distance(me, target) <= 64 && canSeeOnMap(map, me, target);
  return { title: `${!me.alive ? "Apoyo" : me.role === "infiltrator" ? "Coartada" : "Tarea"}: ${target.name}`, hint: near ? "Estación al alcance. Pulsa Trabajar · E." : `Ve a ${target.area}. Consulta los pasillos en el plano para encontrar el camino.`, target };
}
