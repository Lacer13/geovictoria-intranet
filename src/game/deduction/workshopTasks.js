import { getWorkshopMap } from "./maps.js";

const routes = {
  envios: { name: "Entrega de regalos", origin: "regalos", destination: "envios", item: "Paquete preparado", prepare: "Prepara el paquete", deliver: "Despacha el paquete" },
  antena: { name: "Señal para el faro", origin: "antena", destination: "faro", item: "Módulo sintonizado", prepare: "Sintoniza el módulo", deliver: "Instala el módulo" },
};
export function createWorkshopTask(id, map) {
  return { id, done: false, ...(map.interactive && routes[id] ? { route: true, stage: 0 } : {}) };
}
export function taskDestination(map, task) {
  const route = task.route && routes[task.id];
  return map.stations.find(s => s.id === (route ? task.stage === 1 ? route.destination : route.origin : task.id));
}
export function taskDescription(map, task) {
  const target = taskDestination(map, task), route = task.route && routes[task.id];
  return { target, title: route?.name || target?.name || task.id, detail: task.done ? "Terminada" : route ? `${task.stage === 1 ? "2/2 · Entregar" : "1/2 · Preparar"} · ${target.area}` : target?.area,
    action: route ? task.stage === 1 ? route.deliver : route.prepare : "Trabajar", cargo: route && task.stage === 1 && !task.done ? route.item : null };
}
export function pendingTaskTargets(map, tasks) {
  return tasks.filter(t => !t.done).map(task => ({ ...taskDestination(map, task), taskId: task.id }));
}
export function stationTaskState(map, tasks, stationId) {
  const active=tasks.some(task=>!task.done&&taskDestination(map,task)?.id===stationId);
  const completed=tasks.some(task=>task.done&&taskDestination(map,task)?.id===stationId || task.route&&task.stage===1&&routes[task.id]?.origin===stationId);
  return { active, done:!active&&completed };
}
export function completeWorkshopTask(task) {
  if (task.done) return false;
  if (task.route && task.stage === 0) task.stage = 1;
  else task.done = true;
  return true;
}
export function carriedItems(game) {
  const map = getWorkshopMap(game.mapId);
  return game.self.tasks.map(task => taskDescription(map, task).cargo).filter(Boolean);
}
