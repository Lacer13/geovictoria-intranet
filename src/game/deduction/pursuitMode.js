export const PURSUIT_VERSION = 1;
export const WORKSHOP_MODES = Object.freeze([
  {id:"classic",name:"Clásico",description:"Roles secretos, misiones, sabotajes y votación. Descubran a los infiltrados o terminen todas las tareas."},
  {id:"pursuit",name:"Persecución",description:"Un perseguidor conocido. Escapen y completen las misiones o resistan ocho minutos. Sin reuniones, reportes, sabotajes ni habilidades especiales."},
]);
export function workshopMode(value = "classic", infiltrators = 1, specialRoles = false) {
  if (!WORKSHOP_MODES.some(m=>m.id===value)) throw Error("Elige una modalidad disponible.");
  if (value==="pursuit" && (infiltrators!==1 || specialRoles!==false)) throw Error("Persecución usa un perseguidor y no admite roles especiales.");
  return value;
}
