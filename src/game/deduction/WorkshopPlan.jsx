import { workshopPlan } from "./orientation.js";

export default function WorkshopPlan({ game, pinned, onSelect, onClose, practice = false }) {
  const { map, position, tasks, panels } = workshopPlan(game);
  return <section className="workshop-plan" aria-labelledby="workshop-plan-title">
    <header><span className="deduction-eyebrow">Salas y objetivos propios</span><h2 id="workshop-plan-title">Plano · {map.name}</h2><p>{practice ? "La práctica está en pausa mientras consultas el plano." : "La ronda continúa mientras consultas el plano."} Elige una tarea para marcarla.</p></header>
    <div className="workshop-plan-canvas" style={{ aspectRatio: `${map.width} / ${map.height}` }}>
      <svg viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-label="Pasillos, salas, mesa de reunión y tu ubicación">
        {map.floors.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#365361"/>)}
        {map.zones.map(zone => <rect key={zone.id} x={zone.x+8} y={zone.y+8} width={zone.w-16} height={zone.h-16} rx="20" fill={zone.color} fillOpacity=".6"/>)}
        {map.zones.map(zone => <text key={`label-${zone.id}`} x={zone.x+zone.w/2} y={zone.y+38} textAnchor="middle" fontSize="29" fontWeight="600" fill={zone.accent}>{zone.label}</text>)}
        {map.walls.map((wall, i) => <rect key={i} x={wall.x} y={wall.y} width={wall.w} height={wall.h} fill="#b1c3c0"/>)}
        <circle cx={map.meeting.x} cy={map.meeting.y} r="44" fill="#a8c0ad"/><text x={map.meeting.x} y={map.meeting.y+85} textAnchor="middle" fontSize="32" fill="#e6e8c7">Reunión</text>
        {panels.map(panel => <g key={panel.id}><circle cx={panel.x} cy={panel.y} r="30" fill={panel.done ? "#94d59b" : "#f5a08d"}/><text x={panel.x} y={panel.y+10} textAnchor="middle" fontSize="32" fill="#132b2d">{panel.done ? "✓" : "!"}</text></g>)}
        <circle cx={position.x} cy={position.y} r="29" fill="#8fe6ff" stroke="#112e3c" strokeWidth="8"/>
        <text x={position.x} y={position.y-42} textAnchor="middle" fontSize="36" fontWeight="700" fill="#a8edff" stroke="#112e3c" strokeWidth="10" paintOrder="stroke">Tú</text>
      </svg>
      {tasks.map(task => <button key={task.id} className={`workshop-plan-task ${task.done ? "is-done" : ""}`} style={{ left: `clamp(42px, ${task.x/map.width*100}%, calc(100% - 42px))`, top: `${task.y/map.height*100}%` }} aria-pressed={pinned === task.id} aria-label={`${task.area}: ${task.done ? "terminada" : "marcar tarea"}`} onClick={() => onSelect(task.id)}><span aria-hidden="true">{task.done ? "✓" : "◇"}</span>{task.area === "Comunicaciones" ? "Antena" : task.area}</button>)}
    </div>
    <div className="workshop-plan-legend"><span>● Tú</span><span>◇ Tarea pendiente</span><span>✓ Terminada</span>{panels.length > 0 && <span>! Panel pendiente</span>}</div>
    <button className="deduction-button" onClick={onClose}>Volver al recorrido</button><small className="workshop-plan-privacy">Solo ves tu ubicación y tus tareas. Las posiciones del equipo se descubren recorriendo el taller.</small>
  </section>;
}
