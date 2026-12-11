import { canSeeOnMap, canStandOnMap, mapForGame } from "./maps.js";

export const DISCOVERY = Object.freeze({ range:72, observation:12, observationCooldown:8, travel:1.2, travelCooldown:12, gate:10, gateCooldown:25 });
export const CAMERA_CONSOLE_VERSION = 1;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const offline=g=>g.sabotage?.kind==="communications";
const usable=(map,p,target)=>target && gap(p,target)<=DISCOVERY.range && canSeeOnMap(map,p,target);
const fieldBusy=p=>p.puzzle || p.channel || p.travel || p.investigation;
const gateOccupied=(g,door)=>g.players.some(m=>m.alive&&m.x>door.x-24&&m.x<door.x+door.w+24&&m.y>door.y-24&&m.y<door.y+door.h+24);

export function cameraConsoleStatus(game,connected=true) {
  const target=mapForGame(game).discovery?.terminal,p=game.self;
  if(!target||game.mode==="pursuit")return {target:null,ready:false,hint:"No disponible en esta modalidad"};
  const inRange=gap(p,target)<=DISCOVERY.range&&canSeeOnMap(mapForGame(game),p,target);
  const hint=!connected?"Esperando conexión":!p.alive?"Solo participantes activos":game.phase!=="playing"?"Disponible al volver al mapa":p.puzzle||p.channel||game.discovery?.travel||game.discovery?.inspection?"Termina la interacción actual":!inRange?"Consola en la plaza del equipo":offline(game)?"Repara las comunicaciones":game.discovery?.inspectIn?`Recarga · ${game.discovery.inspectIn} s`:"Ver cámaras · G o toca el botón";
  return {target,inRange,ready:connected&&p.alive&&game.phase==="playing"&&inRange&&!offline(game)&&!game.discovery?.inspectIn&&!p.puzzle&&!p.channel&&!game.discovery?.travel&&!game.discovery?.inspection,hint};
}

export function nearestDiscovery(game) {
  const map=mapForGame(game),me=game.self,features=map.discovery;
  if(!features || !me.alive || game.phase!=="playing" || game.mode==="pursuit") return null;
  const targets=[{...features.terminal,kind:"console"},...features.passages];
  if(cameraConsoleStatus(game).inRange)return targets[0];
  return targets.filter(t=>gap(me,t)<=110&&canSeeOnMap(map,me,t)).sort((a,b)=>gap(me,a)-gap(me,b))[0] || null;
}

function effect(g,id) {
  g.discoveryEffects=[...(g.discoveryEffects||[]).filter(e=>e.until>g.time),{id,until:g.time+1.6}].slice(-12);
}

// null means this action belongs to the existing task/meeting rules.
export function discoveryAction(g,p,action) {
  if(!["inspect","closeInspection","passage","gardenGate"].includes(action.kind)) return null;
  const map=mapForGame(g),f=map.discovery;
  if(!f || g.phase!=="playing" || !p.alive) return false;
  if(action.kind==="closeInspection") { p.investigation=null;return true; }
  if(action.kind==="inspect") {
    if(fieldBusy(p)||g.time<(p.inspectAt||0)||!usable(map,p,f.terminal)||offline(g)) return false;
    p.investigation={endsAt:g.time+DISCOVERY.observation};p.inspectAt=g.time+DISCOVERY.observation+DISCOVERY.observationCooldown;p.moving=false;return true;
  }
  if(action.kind==="passage") {
    const from=f.passages.find(t=>t.id===action.id),to=f.passages.find(t=>t.id===from?.target);
    if(fieldBusy(p)||!from||!to||from.kind==="books"&&p.role!=="infiltrator"||g.time<(p.travelAt||0)||!usable(map,p,from)||!canStandOnMap(map,to.x,to.y)) return false;
    p.travel={from:from.id,to:to.id,endsAt:g.time+DISCOVERY.travel};p.travelAt=g.time+DISCOVERY.travel+DISCOVERY.travelCooldown;p.moving=false;effect(g,from.id);return true;
  }
  if(action.kind==="gardenGate") {
    if(p.role!=="infiltrator"||!f.gateId||!p.investigation||!usable(map,p,f.terminal)||offline(g)||g.discoveryGate||g.time<(g.gateAt||0)) return false;
    const door=map.doors.find(d=>d.id===f.gateId);
    // A closing gate must never overlap a participant or trap them inside it.
    if(gateOccupied(g,door)) return false;
    g.discoveryGate={id:door.id,endsAt:g.time+DISCOVERY.gate};g.gateAt=g.time+DISCOVERY.gateCooldown;return true;
  }
  return false;
}

export function clearDiscovery(g) {
  for(const p of g.players){p.investigation=null;p.travel=null;}
  g.discoveryGate=null;g.discoveryEffects=[];
}

export function expireDiscovery(g) {
  if(g.discoveryGate?.endsAt<=g.time)g.discoveryGate=null;
  g.discoveryEffects=(g.discoveryEffects||[]).filter(e=>e.until>g.time);
  const map=mapForGame(g),f=map.discovery;
  for(const p of g.players){
    if(!p.alive || g.phase!=="playing") {p.travel=null;p.investigation=null;continue;}
    if(p.travel&&f?.passages.find(t=>t.id===p.travel.from)?.kind==="books"&&p.role!=="infiltrator")p.travel=null;
    if(p.investigation && (!f||p.investigation.endsAt<=g.time||!usable(map,p,f.terminal)))p.investigation=null;
    if(p.travel && p.travel.endsAt<=g.time){
      const target=f?.passages.find(t=>t.id===p.travel.to);
      if(target&&canStandOnMap(map,target.x,target.y)){p.x=target.x;p.y=target.y;effect(g,target.id);}
      p.travel=null;
    }
  }
}

export function discoveryView(g,p,vision=280) {
  const map=mapForGame(g),f=map.discovery;
  if(!f)return null;
  const active=g.phase==="playing"&&p.alive;
  const watched=!offline(g)&&g.players.some(m=>m.alive&&m.investigation?.endsAt>g.time&&usable(map,m,f.terminal));
  let inspection=null;
  if(active&&p.investigation&&p.investigation.endsAt>g.time&&usable(map,p,f.terminal)){
    inspection={mode:f.terminal.mode,remaining:Math.max(0,Math.ceil(p.investigation.endsAt-g.time)),offline:offline(g)};
    if(!inspection.offline){
      if(f.gateId&&p.role==="infiltrator")inspection.gateBusy=gateOccupied(g,map.doors.find(d=>d.id===f.gateId));
      inspection.rooms=f.rooms.map(id=>{
        const z=map.zones.find(z=>z.id===id);
        return{id,name:z.label,count:g.players.filter(m=>m.alive&&m.x>=z.x&&m.x<=z.x+z.w&&m.y>=z.y&&m.y<=z.y+z.h).length};
      });
      inspection.feeds=f.cameras.map(camera=>{
        const range=g.sabotage?.kind==="lights"?90:camera.range;
        const visible=m=>cameraSees(map,camera,m,range);
        return{...camera,range,players:g.players.filter(m=>m.alive&&visible(m)).map(m=>({id:m.id,x:m.x,y:m.y,name:m.name,character:m.character,color:m.color})),bodies:(g.bodies||[]).filter(visible).map(b=>{
          const owner=g.players.find(m=>m.id===b.id);
          return{x:b.x,y:b.y,...(owner?{character:owner.character,color:owner.color}:{})};
        })};
      });
    }
  }
  return {
    cameraSignals:active&&watched?f.cameras.filter(c=>gap(p,c)<=vision&&canSeeOnMap(map,p,c)).map(c=>({id:c.id,active:true})):[],
    inspection,inspectIn:Math.max(0,Math.ceil((p.inspectAt||0)-g.time)),travelIn:Math.max(0,Math.ceil((p.travelAt||0)-g.time)),
    travel:active&&p.travel?{kind:f.passages.find(t=>t.id===p.travel.from)?.kind,destination:f.passages.find(t=>t.id===p.travel.to)?.area,remaining:Math.max(0,p.travel.endsAt-g.time)}:null,
    gate:{closedIds:g.discoveryGate?[g.discoveryGate.id]:[],remaining:g.discoveryGate?Math.max(0,Math.ceil(g.discoveryGate.endsAt-g.time)):0,cooldown:Math.max(0,Math.ceil((g.gateAt||0)-g.time))},
    effects:active?(g.discoveryEffects||[]).filter(e=>{const t=f.passages.find(t=>t.id===e.id);return t&&e.until>g.time&&gap(p,t)<=vision&&canSeeOnMap(map,p,t);}).map(e=>({id:e.id})):[],
  };
}

export function cameraSees(map,camera,point,range=camera.range) {
  const room=map.zones.find(z=>z.id===camera.id);
  return !!room&&point.x>=room.x&&point.x<=room.x+room.w&&point.y>=room.y&&point.y<=room.y+room.h&&gap(point,camera)<=range&&canSeeOnMap(map,camera,point);
}

export function discoveryGuide(map) {
  if(!map.discovery)return [];
  return [
    {id:"console",title:"Consola de cámaras y sensores",text:`Está en la plaza del equipo, a la derecha de la mesa. Acércate y pulsa G o toca Ver cámaras. Vigila ${map.discovery.cameras.map(c=>c.name).join(", ")}; las demás salas no tienen cámara. El piloto rojo avisa cuando alguien observa. También puedes consultar sensores sin nombres ni roles.`,target:map.discovery.terminal},
    {id:"books",title:"La estantería secreta",text:"Solo el infiltrado puede abrir los libros ocultos de Archivo y Luces para viajar entre ambas salas.",target:map.discovery.passages[0],infiltratorOnly:true},
    ...(map.theme==="boreal"?[{id:"belt",title:"Cinta de traslado",text:"Viaja entre Regalos y Envíos con la cinta del taller. Comparte la recarga de 12 segundos con los pasadizos.",target:map.discovery.passages.find(t=>t.kind==="belt")}]:[]),
    ...(map.theme==="nebula"?[{id:"gate",title:"Compuerta del invernadero",text:"Solo el infiltrado puede cerrar la galería este desde la consola durante 10 segundos. Hay otra ruta y la compuerta se abre sola.",target:map.discovery.terminal,infiltratorOnly:true}]:[]),
  ];
}
