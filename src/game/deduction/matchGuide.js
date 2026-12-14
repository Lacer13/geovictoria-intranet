// Only room settings enter this guide; never player roles, tasks or positions.
export function matchGuideFacts({mode="classic",mapId="boreal",specialRoles=false,infiltrators=1}={},practice=false){
  const pursuit=mode==="pursuit";
  return {
    mapId,mode:practice?"Práctica individual":pursuit?"Persecución":"Clásico",
    guardianGoal:practice?"Explora y prueba las tareas sin límite de tiempo. Tu avance no se publica.":pursuit?"Completen todas las misiones o resistan ocho minutos. Las tareas de apoyo también cuentan.":"Completen todas las misiones, incluidas las de apoyo, o expulsen a todos los infiltrados.",
    rivalGoal:practice?null:pursuit?"El perseguidor es conocido. Debe desactivar a todos antes de que termine el reloj.":"Los infiltrados ganan al igualar a los guardianes activos, agotar el tiempo o provocar una falla crítica sin reparar.",
    roles:practice?[]:pursuit?[
      {name:"Guardianes",description:"Escapan y hacen misiones. Como apoyo pueden atravesar paredes y seguir trabajando."},
      {name:"Perseguidor",description:"Tiene más visión. No hay reuniones, sabotajes, cámaras ni pasadizos en esta modalidad."}
    ]:[
      {name:"Guardianes",description:"Trabajan, reparan, observan y votan. Como apoyo atraviesan paredes y sus tareas cuentan, pero no votan ni reportan."},
      {name:infiltrators===2?"2 infiltrados":"1 infiltrado",description:"Simulan tareas y sabotean. Sus coartadas no suman al progreso y pueden usar los pasadizos."},
      ...(specialRoles===true?[
        {name:"Vigía · opcional",description:"Sigue una señal visible durante 12 segundos; no revela el rol de la persona."},
        {name:"Técnico · opcional",description:"Repara luces o comunicaciones desde su panel. No evita la cooperación de energía crítica."}
      ]:[])
    ],
    controls:[{key:"WASD / flechas",action:"Moverte"},{key:"E",action:"Usar la estación al alcance, aunque tengas otra misión marcada"},
      ...(pursuit?[{key:"Q",action:"Desactivar a alguien al alcance, si eres el perseguidor"}]:[]),
      ...(!pursuit?[{key:"G",action:"Cámaras o pasadizo al alcance"}]:[]),
      ...(!practice&&!pursuit?[{key:"R",action:"Reportar un personaje desconectado cercano"},{key:"M",action:"Convocar reunión junto a la mesa"},{key:"Q / F",action:"Desactivar / sabotear, si eres infiltrado"},...(specialRoles===true?[{key:"H",action:"Usar tu habilidad opcional"}]:[])]:[])]
  };
}
