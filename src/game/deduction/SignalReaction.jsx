import { useEffect, useState } from "react";
import { DeductionOverlay } from "./controls.jsx";
import WorkshopGuardian from "./WorkshopGuardian.jsx";
import { useReducedWorkshopMotion } from "./useReducedWorkshopMotion.js";

export function SignalLossScene({ event, roster, onContinue, demo = false, pursuit = false }) {
  const reduced = useReducedWorkshopMotion(), [seconds, setSeconds] = useState(event.age || 0);
  useEffect(() => {
    if (reduced) return;
    const started = performance.now();
    const timer = setInterval(() => { const elapsed = (event.age || 0) + (performance.now() - started) / 1000; setSeconds(Math.min(2.2, elapsed)); if (elapsed >= 2.2) clearInterval(timer); }, 60);
    return () => clearInterval(timer);
  }, [event.age, reduced]);
  const actor = roster.find(p => p.id === event.actor), victim = roster.find(p => p.id === event.target);
  const attacking = event.perspective === "actor", heading = attacking ? "Señal desactivada" : "Tu señal se perdió";
  return <DeductionOverlay label={demo ? `Demostración · ${heading}` : heading} onClose={onContinue}>
    <section className={`signal-loss-scene ${reduced ? "is-reduced" : ""}`}>
      <span className="deduction-eyebrow">{demo ? "Demostración · Tu práctica se conserva" : "Interferencia detectada"}</span>
      <h2>{heading}</h2>
      <svg viewBox="0 0 480 190" className="signal-scene-art" aria-label={`${pursuit?"El perseguidor":"El infiltrado"} interfiere el dispositivo del guardián, que pasa a modo apoyo`} role="img">
        <path className="signal-scene-link" d="M170 98H212L226 76L243 117L256 94H310" fill="none" stroke="#efb290" strokeWidth="5"/>
        <g transform="translate(120,104)" className="signal-scene-actor"><WorkshopGuardian character={actor?.character} motion={{ pose: "power", seconds: Math.min(seconds, .6) }} reduced={reduced} size={144}/></g>
        <g transform="translate(354,104)" className="signal-scene-victim"><WorkshopGuardian character={victim?.character} motion={{ pose: seconds < .36 ? "damage" : "defeat", seconds: seconds < .36 ? seconds : seconds - .36 }} reduced={reduced} size={144}/></g>
        <g transform="translate(348,110)" className="signal-scene-rings" fill="none" stroke="#9bdddf"><circle r="62"/><circle r="76" strokeDasharray="8 12"/></g>
        <text x="120" y="183" textAnchor="middle" fill="#efc5ac" fontSize="15">{attacking ? pursuit?"Tú · Perseguidor":"Tú · Infiltrado" : pursuit?"Perseguidor":"Infiltrado"}</text><text x="354" y="183" textAnchor="middle" fill="#b5e2e2" fontSize="15">{demo && !attacking ? "Tu guardián" : "Modo apoyo"}</text>
      </svg>
      <p>{attacking ? `${victim?.name || "El guardián"} pasó a modo apoyo. Su señal queda en el mapa y puede ser reportada.` : demo ? "En una partida puedes seguir completando tus tareas como fantasma." : "Sigues en la partida como fantasma. Tus tareas todavía ayudan al equipo."}</p>
      <small>{attacking ? "Desactivar volverá a estar disponible al terminar la recarga. La ronda continúa." : "No puedes votar, reportar ni enviar pistas al equipo."}</small>
      <button className="deduction-button" onClick={onContinue}>{demo ? "Volver a la práctica" : attacking ? "Volver al taller" : "Seguir como apoyo"}</button>
    </section>
  </DeductionOverlay>;
}

export function GhostGuide() {
  return <details className="deduction-ghost-guide"><summary>Modo apoyo · Atraviesa paredes y termina tus tareas</summary><p>Puedes atravesar paredes, muebles y puertas para completar tus tareas. También cuentan para la victoria del equipo. Tu personaje solo es visible para ti. Ya no puedes votar, reportar, reparar paneles ni enviar mensajes al equipo.</p></details>;
}
