export const MEETING_MESSAGES_VERSION = 1;
export const MEETING_PHRASES = Object.freeze([
  {id:"tasks",label:"Estaba haciendo tareas"},
  {id:"area",label:"Decir dónde estaba",area:true},
  {id:"seen",label:"Vi a alguien en una sala",person:"any",area:true},
  {id:"with",label:"Estaba con alguien",person:"active"},
  {id:"withArea",label:"Estaba con alguien en una sala",person:"active",area:true},
  {id:"alone",label:"Estaba a solas en una sala",area:true},
  {id:"found",label:"Dónde encontré un personaje desconectado",person:"inactive",area:true},
  {id:"where",label:"Preguntar dónde estaba alguien",person:"active"},
  {id:"suspect",label:"Sospecho de alguien",person:"active"},
  {id:"skip",label:"Me faltan pistas"},
]);

// These are claims made by a player, never verified observations or hidden data.
export function meetingMessage(map,roster,selfId,action) {
  const phrase=MEETING_PHRASES.find(p=>p.id===action?.phrase);
  if(!phrase)return null;
  const target=Number.isInteger(action.target)?roster.find(p=>p.id===action.target&&p.id!==selfId):null;
  const station=map.stations.find(s=>s.id===action.station);
  if(phrase.area&&!station)return null;
  if(phrase.person&&(!target||phrase.person==="active"&&!target.alive||phrase.person==="inactive"&&target.alive))return null;
  switch(phrase.id){
    case "tasks":return "Estaba completando tareas.";
    case "area":return `Estaba en ${station.area}.`;
    case "seen":return `Vi a ${target.name} en ${station.area}.`;
    case "with":return `Estaba con ${target.name}.`;
    case "withArea":return `Estaba con ${target.name} en ${station.area}.`;
    case "alone":return `Estaba a solas en ${station.area}.`;
    case "found":return `Encontré a ${target.name} desconectado en ${station.area}.`;
    case "where":return `¿Dónde estabas, ${target.name}?`;
    case "suspect":return `Sospecho de ${target.name}.`;
    case "skip":return "Prefiero omitir el voto; faltan pistas.";
    default:return null;
  }
}
