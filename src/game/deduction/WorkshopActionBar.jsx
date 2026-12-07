import { Flag, Radio, TriangleAlert, Wrench } from "lucide-react";
import { distance } from "./rules.js";
import { mapForGame } from "./maps.js";
import { EliminateButton } from "./WorkshopActions.jsx";
import { DiscoveryAction } from "./WorkshopDiscovery.jsx";

export default function WorkshopActionBar({ game, connected, objective, interaction, closeBody, solving, act, children }) {
  const me=game.self,playing=connected&&game.phase==="playing",map=mapForGame(game);
  const taskLabel=me.channel?`Trabajando… ${Math.ceil(me.channel.remaining)} s`:interaction?.label||"Trabajar · E";
  const meetingLabel=me.emergencyUsed?"Reunión usada":me.meetingIn>0?`Reunión · ${me.meetingIn}s`:"Reunión · M";
  const meetingHint=me.emergencyUsed?"Una reunión por persona":game.sabotage?"Repara la falla primero":me.meetingIn>0?"Esperando la recarga":distance(me,map.meeting)>85?"Ve a la mesa central":"Mesa al alcance · M";
  return <footer className="deduction-controls">
    {children}
    <div className="deduction-context-actions">
      <DiscoveryAction game={game} act={act} disabled={!playing||solving}/>
      <button className="deduction-button workshop-primary-action" aria-label={taskLabel} disabled={!playing||!interaction||!!me.channel||solving} onClick={()=>act("task")}><Wrench size={19}/><span>{taskLabel}<small>{me.channel?"Quédate en la estación":interaction?interaction.hint:objective.target?"Acércate a una estación pendiente":"Sin estación al alcance"}</small></span></button>
      <button aria-label="Reportar · R" disabled={!playing||!closeBody} onClick={()=>act("report")}><Flag size={18}/><span>Reportar<small>{!me.alive?"Solo guardianes activos":closeBody?"Personaje desconectado · R":"Busca un personaje desconectado · R"}</small></span></button>
      <button aria-label={meetingLabel} disabled={!playing||!me.alive||me.emergencyUsed||me.meetingIn>0||!!game.sabotage||distance(me,map.meeting)>85} onClick={()=>act("meeting")}><Radio size={18}/><span>{meetingLabel}<small>{!me.alive?"Solo guardianes activos":meetingHint}</small></span></button>
      {me.role==="infiltrator"&&me.alive&&<><EliminateButton game={game} connected={connected} onClick={()=>act("eliminate")}/><button className="deduction-danger" aria-label={me.sabotageIn?`Sabotear · ${me.sabotageIn}s`:"Sabotear · F"} disabled={!playing||me.sabotageIn>0||!!game.sabotage} onClick={()=>act("sabotage")}><TriangleAlert size={18}/><span>Sabotear<small>{me.sabotageIn?`Recarga · ${me.sabotageIn} s`:game.sabotage?"Ya hay una falla activa":"Elige una falla · F"}</small></span></button></>}
    </div>
    <small className="deduction-keyboard-help">WASD o flechas · Moverte</small>
  </footer>;
}
