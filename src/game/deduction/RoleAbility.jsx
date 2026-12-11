import { Radar, Wrench } from "lucide-react";
import { SPECIAL_ROLES, roleAbilityTarget } from "./specialRoles.js";
import { canSeeOnMap, mapForGame } from "./maps.js";
import { repairTargets } from "./workshopSabotage.js";

export default function RoleAbility({game,connected,solving,act}) {
  const me=game.self,special=me.special,definition=SPECIAL_ROLES[special?.id];
  if (!definition || !me.alive) return null;
  const target=roleAbilityTarget(game),map=mapForGame(game),beacon=special.beacon;
  const repairable=["lights","communications"].includes(game.sabotage?.kind)&&repairTargets(map,game.sabotage).some(p=>Math.hypot(me.x-p.x,me.y-p.y)<=64&&canSeeOnMap(map,me,p));
  const enabled=connected&&!solving&&game.phase==="playing"&&!special.cooldown&&(special.id==="watcher"?!!target&&game.sabotage?.kind!=="communications":repairable);
  const name=target&&game.roster.find(p=>p.id===target.id)?.name;
  const Icon=special.id==="watcher"?Radar:Wrench;
  const dx=beacon?beacon.x-me.x:0,dy=beacon?beacon.y-me.y:0;
  const direction=Math.hypot(dx,dy)<64?"Cerca de ti":Math.abs(dx)>Math.abs(dy)?dx>0?"Hacia la derecha →":"Hacia la izquierda ←":dy>0?"Hacia abajo ↓":"Hacia arriba ↑";
  return <button className="workshop-role-ability" title={definition.description} disabled={!enabled} onClick={()=>act("ability")} aria-label={`${definition.action} · H`}><Icon size={19}/><span>{definition.action}<small>{beacon?`${beacon.name} · ${direction} · ${beacon.remaining} s`:special.cooldown?`Recarga · ${special.cooldown} s`:special.id==="watcher"?name?`${name} · H`:"Acércate a alguien":"Luces o antena · Junto al panel · H"}</small></span></button>;
}
