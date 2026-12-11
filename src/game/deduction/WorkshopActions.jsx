import { DeductionOverlay } from "./controls.jsx";
import { SABOTAGES, sabotageKind } from "./workshopSabotage.js";
import { carriedItems } from "./workshopTasks.js";
import { Flag, Zap } from "lucide-react";
import { useId } from "react";
import { eliminationStatus, reportStatus } from "./orientation.js";
export function ReportButton({ game, connected, blocked, onClick }) {
  const hintId = useId(), status = reportStatus(game, connected, blocked);
  return <div className="workshop-report-action">
    <button className={`deduction-report ${status.ready ? "is-ready" : ""}`} disabled={!status.ready} onClick={onClick} aria-label="Reportar personaje desconectado" aria-keyshortcuts="R" aria-describedby={hintId}>
      <span><Flag size={19} aria-hidden="true"/><strong>Reportar</strong><kbd aria-hidden="true">R</kbd></span>
      <small id={hintId}>{status.hint}<span className="report-keyboard-hint">{status.ready ? " · Pulsa R o haz clic" : " · Tecla R"}</span><span className="report-touch-hint">{status.ready ? " · Toca aquí" : ""}</span></small>
    </button>
    <span className="sr-only" role="status">{status.ready ? "Reporte disponible. Pulsa R o toca Reportar para reunir al equipo." : ""}</span>
  </div>;
}
export function EliminateButton({ game, connected, onClick }) {
  const hintId = useId(), status = eliminationStatus(game, connected);
  return <button className={`deduction-danger deduction-eliminate ${status.ready ? "is-ready" : ""}`} disabled={!status.ready} onClick={onClick} aria-label="Desactivar · Q" aria-describedby={hintId}>
    <span><Zap size={18} aria-hidden="true"/><strong>Desactivar</strong><kbd>Q</kbd></span>
    <small id={hintId}>{status.hint}</small>
  </button>;
}
export function SabotagePicker({onSelect,onClose,practice=false}) {
  return <DeductionOverlay label={practice?"Ensayar sabotajes":"Elegir sabotaje"} onClose={onClose}><section className="deduction-role-card sabotage-picker"><span className="deduction-eyebrow">{practice?"Práctica · sin riesgo para una sala":"Solo para el infiltrado"}</span><h2>{practice?"Prueba una falla del taller":"Elige tu sabotaje"}</h2><p>{practice?"Explora sus efectos y aprende a repararla. La práctica no termina por un sabotaje.":"Solo puede haber una falla activa. Tras usarla tendrás que esperar para volver a sabotear."}</p><div>{SABOTAGES.map(s=><button key={s.id} onClick={()=>onSelect(s.id)}><strong>{s.title}</strong><small>{s.description}</small>{practice&&s.id!=="doors"&&<span>Sin cuenta atrás en práctica</span>}</button>)}</div><button className="deduction-text-button" onClick={onClose}>Volver al mapa</button></section></DeductionOverlay>;
}
export function SabotageBanner({game,practice=false}) {
  const s=game.sabotage;if(!s)return null;
  const kind=sabotageKind(game);
  const text=kind==="energy"?`Reparen los dos paneles centrales (${s.repaired.length}/2).`:kind==="lights"?"Visión reducida. Reconecta los circuitos del panel norte.":kind==="communications"?"Objetivos y progreso desconectados. Sintoniza la antena.":"Un paso está bloqueado. Se abrirá automáticamente; hay rutas alternativas.";
  return <div className={`deduction-alert sabotage-banner kind-${kind}`} role="status"><strong>{practice?"Ensayo · ":""}{s.title||"Energía crítica"}</strong><span>{s.remaining===null?"Sin cuenta atrás":`${s.remaining} s`} · {text}</span></div>;
}
export function MissionCargo({game}) {
  const items=carriedItems(game);return items.length?<div className="mission-cargo" role="status"><span aria-hidden="true">▣</span><span>Llevas: {items.join(" · ")}. Continúa en la estación de entrega.</span></div>:null;
}
