import "./workshopInteractions.css";
import { Radio, Unplug, Flag } from "lucide-react";
import { AREA_CHARACTERS } from "../roster.js";
import { useReducedWorkshopMotion } from "./useReducedWorkshopMotion.js";
import { REPORT_INTRO_SECONDS } from "./rules.js";

const portrait=p=>AREA_CHARACTERS.find(c=>c.id===p?.character)?.thumbnail;
export default function WorkshopReport({game,rehearsal=false,onPause}){
  const reduced=useReducedWorkshopMotion(),meeting=game.meeting;
  const caller=game.roster.find(p=>p.id===meeting.caller),victim=game.roster.find(p=>p.id===meeting.body);
  return <section className={`workshop-report-scene ${reduced?"is-reduced":""}`} style={{"--report-age":`${-Math.max(0,REPORT_INTRO_SECONDS-meeting.introRemaining)}s`}} aria-labelledby="report-scene-title">
    <span className="deduction-eyebrow"><Radio size={16}/>{rehearsal?"Ensayo · participantes de ejemplo":"El taller recibe una alerta"}</span>
    <h2 id="report-scene-title">¡Personaje desconectado reportado!</h2>
    <div className="report-scene-stage" aria-hidden="true"><div className="report-scan-lines"/><div className="report-signal-trail"/><span className="report-scan-ring"/>
      <div className="report-lost-guardian"><img src={portrait(victim)} alt=""/><span><Unplug size={25}/></span></div>
      <div className="report-finder"><img src={portrait(caller)} alt=""/><span><Flag size={20}/></span></div>
      <span className="report-location-label">{meeting.reportArea}</span>
    </div>
    <div className="report-scene-message" role="status"><strong>{caller?.name} encontró a {victim?.name} desconectado.</strong><p>El equipo se reúne para compartir sus pistas.</p></div>
    <div className="report-scene-next"><Radio size={15}/><span>La conversación comienza en {Math.max(1,Math.ceil(meeting.introRemaining))} s</span></div>
    {onPause&&<button className="bot-meeting-pause" onClick={onPause}>Pausar partida con bots</button>}
  </section>;
}
