import { useEffect, useId, useRef, useState } from "react";
import { Archive, BatteryCharging, Check, ClipboardList, Gift, Lightbulb, Radio, Telescope, Truck } from "lucide-react";
import { taskDescription } from "./workshopTasks.js";
import { roomVisual } from "./workshopVisuals.js";

const TASK_ICONS = { luces:Lightbulb, regalos:Gift, energia:BatteryCharging, envios:Truck, antena:Radio, faro:Telescope, archivo:Archive };
export default function WorkshopTasks({ map, me, activeId, onSelect, communicationsDown, roleControl, mode="classic", practice=false }) {
  const current=useRef(null);
  const [expanded,setExpanded]=useState(false),cardsId=useId();
  useEffect(()=>{const node=current.current;if(node&&node.parentElement.scrollWidth>node.parentElement.clientWidth)node.scrollIntoView({block:"nearest",inline:"center",behavior:"instant"});},[activeId]);
  if(mode==="pursuit"&&me.role==="infiltrator")return <aside className="deduction-tasks workshop-task-list workshop-pursuit-objective" aria-label="Tu objetivo de persecución">{roleControl}<header className="workshop-task-heading"><h2>Persecución</h2></header><p>Desactiva a todos antes del final. Tu visión es más amplia, pero las paredes siguen ocultando a quienes escapan.</p><small>Q o Desactivar · Sin misiones, sabotajes ni reuniones.</small></aside>;
  const done=me.tasks.filter(t=>t.done).length;
  return <aside className={`deduction-tasks workshop-task-list ${practice?"practice-tasks":""}`} data-expanded={expanded} aria-label={practice?"Tareas para explorar":"Tus misiones"}>
    {roleControl}
    <button className="workshop-mission-toggle" aria-expanded={expanded} aria-controls={cardsId} onClick={()=>setExpanded(v=>!v)}><ClipboardList size={17}/>{expanded?"Cerrar misiones":"Misiones"}<span>{done}/{me.tasks.length}</span></button>
    <header className="workshop-task-heading"><ClipboardList size={18}/><h2>{practice?"Tu recorrido":me.role==="infiltrator"?"Tu coartada":"Tus misiones"}</h2><span>{done}/{me.tasks.length}</span></header>
    {communicationsDown?<p className="comms-offline">Sin señal. Repara la antena para recuperar tus misiones.</p>:<div id={cardsId} className="workshop-task-cards">{me.tasks.map(task=>{
      const info=taskDescription(map,task),Icon=TASK_ICONS[task.id]||ClipboardList,visual=roomVisual(task.id),active=activeId===task.id&&!task.done;
      return <button ref={active?current:null} key={task.id} className={`workshop-task-card ${active?"is-pinned":""} ${task.done?"is-done":""}`} aria-pressed={active} onClick={()=>{onSelect(task.id);setExpanded(false);}} style={{"--task-color":visual.pale,"--task-accent":visual.accent}}>
        <span className="workshop-task-icon">{task.done?<Check size={18}/>:<Icon size={18}/>}</span>
        <span className="workshop-task-copy"><strong>{info.title}</strong><small>{info.detail}</small>{active&&<em>Siguiendo esta misión</em>}</span>
      </button>;
    })}</div>}
    <small className="workshop-task-note">{practice?"Elige una misión para ver su destino. Puedes probarlas en cualquier orden.":!me.alive?"Atraviesa paredes. Tus tareas cuentan para ganar.":me.role==="infiltrator"?"Tus coartadas no suman al progreso del equipo.":"El equipo gana al completar todas sus misiones."}</small>
  </aside>;
}
