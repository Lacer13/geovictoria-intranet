import { useState } from "react";
import { CircleHelp, X } from "lucide-react";
import { DeductionOverlay } from "./controls.jsx";
import { getWorkshopMap } from "./maps.js";
import { matchGuideFacts } from "./matchGuide.js";
import "./workshopGuide.css";

export function MatchGuideButton({onOpen,disabled=false}){
  return <button className="workshop-match-guide-button" aria-label="Guía de esta partida" onClick={onOpen} disabled={disabled}><CircleHelp size={18}/><span>Guía</span></button>;
}

export default function WorkshopMatchGuide({settings,practice=false,onClose}){
  const [tab,setTab]=useState("goal"),facts=matchGuideFacts(settings,practice),map=getWorkshopMap(facts.mapId);
  const tabs=[{id:"goal",label:"Objetivo"},...(!practice?[{id:"roles",label:"Roles de la sala"}]:[]),{id:"controls",label:"Controles"}];
  return <DeductionOverlay label="Guía de esta partida" onClose={onClose}><section className="workshop-match-guide">
    <header><div><span className="deduction-eyebrow">{facts.mode} · {map.name}</span><h2>Tu partida, en breve</h2></div><button className="discovery-close" aria-label="Cerrar guía de la partida" onClick={onClose}><X size={20}/></button></header>
    <nav aria-label="Secciones de la guía">{tabs.map(item=><button key={item.id} aria-pressed={tab===item.id} onClick={()=>setTab(item.id)}>{item.label}</button>)}</nav>
    {tab==="goal"&&<div className="match-guide-content"><article><h3>{practice?"A tu ritmo":"Objetivo del equipo"}</h3><p>{facts.guardianGoal}</p></article>{facts.rivalGoal&&<article><h3>{settings.mode==="pursuit"?"Objetivo del perseguidor":"Objetivo del infiltrado"}</h3><p>{facts.rivalGoal}</p></article>}<p className="match-guide-tip">{settings.mode==="pursuit"?"El perseguidor se anuncia al comenzar. Las paredes siguen ocultando a quienes escapan.":"Ver a alguien trabajando no confirma su rol: un infiltrado también puede simular una tarea."}</p></div>}
    {tab==="roles"&&<div className="match-guide-content"><p>Estos son los roles habilitados. Sus titulares permanecen secretos en Clásico; el personaje elegido no decide el rol.</p>{facts.roles.map(role=><article key={role.name}><h3>{role.name}</h3><p>{role.description}</p></article>)}</div>}
    {tab==="controls"&&<div className="match-guide-content"><p>En celular usa el joystick y los botones del juego. Una acción se ilumina cuando está al alcance.</p><dl>{facts.controls.map(control=><div key={control.key}><dt><kbd>{control.key}</kbd></dt><dd>{control.action}</dd></div>)}</dl><p className="match-guide-tip">La misión marcada solo orienta: puedes hacer cualquier tarea pendiente al acercarte.</p></div>}
    <footer><small>{practice?"La práctica espera mientras consultas esta guía.":"La ronda sigue mientras lees. Vuelve al mapa para actuar."}</small><button className="deduction-button" onClick={onClose}>Volver al mapa</button></footer>
  </section></DeductionOverlay>;
}
