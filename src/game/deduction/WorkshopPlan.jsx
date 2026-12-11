import { workshopPlan } from "./orientation.js";
import { useState } from "react";
import { roomVisual } from "./workshopVisuals.js";

export default function WorkshopPlan({ game, pinned, onSelect, onClose, practice = false }) {
  const { map, position, tasks, panels, communicationsDown } = workshopPlan(game);
  const [choice,setChoice]=useState(null),groups=[];
  for(const task of tasks){let group=groups.find(g=>g.x===task.x&&g.y===task.y);if(!group){group={x:task.x,y:task.y,area:task.area,tasks:[]};groups.push(group);}group.tasks.push(task);}
  const selected=groups.find(g=>`${g.x}:${g.y}`===choice);
  return <section className="workshop-plan" aria-labelledby="workshop-plan-title">
    <header><span className="deduction-eyebrow">Salas y objetivos propios</span><h2 id="workshop-plan-title">Plano · {map.name}</h2><p>{practice ? "La práctica está en pausa mientras consultas el plano." : "La ronda continúa mientras consultas el plano."} Elige una tarea para marcarla.</p></header>
    <div className="workshop-plan-canvas" style={{ aspectRatio: `${map.width} / ${map.height}` }}>
      <svg viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-label="Pasillos, salas, mesa de reunión y tu ubicación">
        {map.floors.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#819784"/>)}
        {map.zones.map(zone => <rect key={zone.id} x={zone.x+8} y={zone.y+8} width={zone.w-16} height={zone.h-16} rx="20" fill={roomVisual(zone.id).color}/>)}
        {map.zones.map(zone => <text key={`label-${zone.id}`} x={zone.x+zone.w/2} y={zone.y+38} textAnchor="middle" fontSize="29" fontWeight="600" fill="#344a40">{zone.label}</text>)}
        {map.walls.map((wall, i) => <rect key={i} x={wall.x} y={wall.y} width={wall.w} height={wall.h} fill="#5d6d60"/>)}
        <circle cx={map.meeting.x} cy={map.meeting.y} r="44" fill="#a8c0ad"/><text x={map.meeting.x} y={map.meeting.y+85} textAnchor="middle" fontSize="32" fill="#e6e8c7">Reunión</text>
        {panels.map(panel => <g key={panel.id}><circle cx={panel.x} cy={panel.y} r="30" fill={panel.done ? "#94d59b" : "#f5a08d"}/><text x={panel.x} y={panel.y+10} textAnchor="middle" fontSize="32" fill="#132b2d">{panel.done ? "✓" : "!"}</text></g>)}
        {game.mode!=="pursuit"&&map.discovery?.cameras.map(c=><g key={`cam-${c.id}`}><circle cx={c.x} cy={c.y} r="28" fill="#213e3c" stroke="#ffdfa5" strokeWidth="5"/><text x={c.x} y={c.y+10} textAnchor="middle" fontSize="26" fill="#fff0c9">{c.number}</text></g>)}
        <circle cx={position.x} cy={position.y} r="29" fill="#8fe6ff" stroke="#112e3c" strokeWidth="8"/>
        <text x={position.x} y={position.y-42} textAnchor="middle" fontSize="36" fontWeight="700" fill="#a8edff" stroke="#112e3c" strokeWidth="10" paintOrder="stroke">Tú</text>
      </svg>
      {map.discovery&&game.mode!=="pursuit"&&<button className="workshop-plan-task workshop-plan-console" style={{left:`${map.discovery.terminal.x/map.width*100}%`,top:`${map.discovery.terminal.y/map.height*100}%`}} aria-pressed={pinned==="console"} onClick={()=>onSelect("console")}>Cámaras · Consola</button>}
      {groups.map(group => <button key={`${group.x}:${group.y}`} className={`workshop-plan-task ${group.tasks.every(t=>t.done) ? "is-done" : ""}`} style={{ left: `clamp(42px, ${group.x/map.width*100}%, calc(100% - 42px))`, top: `${group.y/map.height*100}%` }} aria-pressed={group.tasks.some(t=>t.id===pinned)} aria-label={`${group.area}: ${group.tasks.length>1?`${group.tasks.length} tareas`:group.tasks[0].done?"terminada":"marcar tarea"}`} onClick={()=>group.tasks.length===1?onSelect(group.tasks[0].id):setChoice(`${group.x}:${group.y}`)}><span aria-hidden="true">{group.tasks.every(t=>t.done)?"✓":"◇"}</span>{group.area==="Comunicaciones"?"Antena":group.area}{group.tasks.length>1?` (${group.tasks.length})`:""}</button>)}
    </div>
    <div className="workshop-plan-legend"><span>● Tú</span>{map.discovery&&game.mode!=="pursuit"&&<span>1–3 Cámaras · Consola en plaza</span>}<span>◇ Tarea pendiente</span><span>✓ Terminada</span>{panels.length > 0 && <span>! Panel pendiente</span>}</div>
    {selected&&<div className="workshop-plan-choices" role="group" aria-label={`Tareas en ${selected.area}`}><strong>Elige qué hacer en {selected.area}</strong>{selected.tasks.map(task=><button key={task.id} onClick={()=>onSelect(task.id)}>{task.route?(task.id==="envios"?"Entrega de regalos":"Señal para el faro"):task.name} · {task.detail}</button>)}</div>}
    {communicationsDown&&<p className="comms-offline">Objetivos desconectados. La antena marcada con ! permite recuperar la señal.</p>}
    <button className="deduction-button" onClick={onClose}>Volver al recorrido</button><small className="workshop-plan-privacy">Solo ves tu ubicación y tus tareas. Las posiciones del equipo se descubren recorriendo el taller.</small>
  </section>;
}
