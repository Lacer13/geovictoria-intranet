import { distance } from "./rules.js";
import { canSeeOnMap, mapForGame } from "./maps.js";
import { taskDescription } from "./workshopTasks.js";
import { communicationsDown, repairTargets, sabotageKind } from "./workshopSabotage.js";

// Public geometry plus the viewer's own objectives. Never another player's route.
export function workshopPlan(game) {
  const map = mapForGame(game), down = communicationsDown(game);
  return { map, position:{x:game.self.x,y:game.self.y},
    tasks:down ? [] : game.self.tasks.map(task=>({ ...taskDescription(map,task).target, id:task.id, done:task.done, route:task.route, detail:taskDescription(map,task).detail })),
    panels:game.sabotage&&(game.sabotage.kind||"energy")==="energy"?map.reactors.map(panel=>({...panel,done:game.sabotage.repaired.includes(panel.id)})):repairTargets(map,game.sabotage).map(panel=>({...panel,done:false})), communicationsDown:down };
}
export function lobbyGuidance(players, selfId, hostId, minimum=4) {
  const missing = Math.max(0,minimum-players.length);
  if(missing) return `Falta${missing===1?"":"n"} ${missing} persona${missing===1?"":"s"} para empezar. Comparte la invitación.`;
  const disconnected=players.filter(p=>!p.connected).length;
  if(disconnected) return `Esperando que ${disconnected} persona${disconnected===1?" recupere":"s recuperen"} la conexión.`;
  if(!players.find(p=>p.id===selfId)?.ready) return "Confirma «Estoy listo» cuando quieras empezar.";
  const pending=players.filter(p=>!p.ready).length;
  if(pending) return `Falta${pending===1?"":"n"} ${pending} persona${pending===1?"":"s"} por confirmar «Estoy listo».`;
  return selfId===hostId ? "¡El equipo está listo! Ya puedes iniciar la partida." : "¡El equipo está listo! Esperando que quien organiza inicie la partida.";
}
export function eliminationStatus(game, connected = true) {
  if (!connected) return { ready: false, hint: "Esperando conexión" };
  const me = game.self;
  if (game.phase !== "playing") return { ready: false, hint: "Disponible al volver al mapa" };
  if (!me.alive || me.role !== "infiltrator") return { ready: false, hint: "Solo para el infiltrado activo" };
  if (me.killIn > 0) return { ready: false, hint: `Recarga · ${me.killIn} s` };
  const map = mapForGame(game);
  const nearby = game.players.some(p => p.id !== me.id && p.alive && !(me.allies||[]).includes(p.id) && distance(me, p) <= 66 && canSeeOnMap(map, me, p));
  return { ready: nearby, hint: nearby ? "Al alcance · Pulsa Q o haz clic" : "Acércate a un guardián visible" };
}
export function reportStatus(game, connected = true, blocked = false) {
  if(game.mode==="pursuit")return {ready:false,hint:"Persecución no tiene reportes"};
  if (!connected) return { ready: false, hint: "Esperando conexión" };
  if (game.phase !== "playing") return { ready: false, hint: "Disponible al volver al mapa" };
  if (!game.self.alive) return { ready: false, hint: "Solo guardianes activos" };
  if (blocked) return { ready: false, hint: "Cierra el panel para reportar" };
  const map = mapForGame(game), me = game.self;
  const ready = game.bodies.some(body => distance(me, body) <= 80 && canSeeOnMap(map, me, body));
  return { ready, hint: ready ? "Personaje al alcance" : "Acércate a un personaje desconectado" };
}
export function workshopObjective(game, pinned, connected=true) {
  if(!connected) return {title:"Recuperando conexión",hint:"La ronda continúa. Espera a reconectar para actuar.",target:null};
  const map=mapForGame(game),me=game.self;
  if(game.mode==="pursuit"&&me.role==="infiltrator")return {title:"Encuentra al equipo",hint:"Tu rol es conocido. Desactiva con Q o toca el botón. Debes encontrar a todos antes del final.",target:null};
  if(me.channel) return {title:"Quédate quieto",hint:"Moverte cancela el trabajo de esta estación.",target:null};
  if(game.sabotage && me.alive && sabotageKind(game)!=="doors") {
    const target=repairTargets(map,game.sabotage).sort((a,b)=>distance(me,a)-distance(me,b))[0], near=target&&distance(me,target)<=64&&canSeeOnMap(map,me,target);
    return {title:target?.name||"Reparación terminada",hint:near?"Panel al alcance. Pulsa Reparar · E.":communicationsDown(game)?"La antena está marcada en el plano. Repara la señal para recuperar los objetivos.":"Abre el plano y busca el panel pendiente. La reparación tiene prioridad.",target,action:"Reparar",repair:true};
  }
  if(communicationsDown(game)) return {title:"Sin comunicación",hint:"Puedes seguir con tus tareas, pero los objetivos están desconectados.",target:null};
  if(pinned==="console"&&me.alive&&map.discovery&&game.mode!=="pursuit")return {title:"Cámaras · Consola en la plaza",hint:"Ve a la consola, a la derecha de la mesa. Pulsa G en computadora o toca Ver cámaras. Puedes trabajar en otras estaciones durante el recorrido.",target:map.discovery.terminal};
  const pending=me.tasks.filter(t=>!t.done),task=pending.find(t=>t.id===pinned)||pending[0];
  if(!task) return {title:me.role==="infiltrator"?"Tu coartada está completa":"¡Terminaste tus tareas!",hint:!me.alive?"Puedes atravesar paredes. Espera al equipo: sus tareas también cuentan para ganar.":me.role==="infiltrator"?"Observa al equipo y elige cuándo sabotear.":game.mode==="pursuit"?"Escapa mientras el equipo termina sus misiones o resistan hasta que termine el reloj.":"Faltan las tareas del equipo para ganar. Observa y ayuda a reparar.",target:null};
  const description=taskDescription(map,task),target=description.target,near=distance(me,target)<=64&&canSeeOnMap(map,me,target);
  return {title:`${!me.alive?"Apoyo":me.role==="infiltrator"?"Coartada":"Tarea"}: ${description.title}`,hint:near?`${description.action} · E. ${task.route?description.detail:"Estación al alcance."}`:`${task.route?description.detail+". ":""}Ve a ${target.area}. Consulta los pasillos en el plano para encontrar el camino.`,target,taskId:task.id,action:description.action};
}

// A pinned mission guides the route; proximity determines what can be done here.
export function workshopInteraction(game, pinned, connected=true) {
  if(!connected || game.phase!=="playing" || game.mode==="pursuit"&&game.self.role==="infiltrator")return null;
  const map=mapForGame(game),me=game.self;
  if(me.channel||me.puzzle||game.discovery?.travel||game.discovery?.inspection)return null;
  const inReach=target=>target&&distance(me,target)<=64&&canSeeOnMap(map,me,target);
  if(me.alive&&game.sabotage){
    const target=repairTargets(map,game.sabotage).filter(inReach).sort((a,b)=>distance(me,a)-distance(me,b))[0];
    if(target)return{kind:"repair",target,label:"Reparar · E",hint:target.name};
  }
  const nearby=me.tasks.filter(t=>!t.done).map(task=>({task,description:taskDescription(map,task)})).filter(item=>inReach(item.description.target));
  const picked=nearby.find(item=>item.task.id===pinned)||nearby.sort((a,b)=>distance(me,a.description.target)-distance(me,b.description.target))[0];
  if(!picked)return null;
  const {task,description}=picked;
  return{kind:"task",taskId:task.id,target:description.target,label:`${description.action==="Trabajar"?description.title:description.action} · E`,hint:`${description.target.area} · ${description.title}`};
}
