import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Compass, Map as MapIcon, Pause, Play, RotateCcw } from "lucide-react";
import { DeductionOverlay, MovementControls } from "./controls.jsx";
import WorkshopMap from "./WorkshopMap.jsx";
import { createWorkshopMotion, workshopInput } from "./motion.js";
import { distance } from "./rules.js";
import { getWorkshopMap, canSeeOnMap } from "./maps.js";
import TaskPanel from "./TaskPanel.jsx";
import WorkshopPlan from "./WorkshopPlan.jsx";
import { SignalLossScene } from "./SignalReaction.jsx";
import { createPractice, practiceAction, practiceView, stepPractice } from "./practice.js";

export default function PracticeWorkshop({ name, character, mapId, onExit }) {
  const model = useRef(null), keys = useRef(new Set()), pointers = useRef(new Map()), title = useRef(null);
  if (!model.current) model.current = createPractice({ name, character, mapId });
  const [game, setGame] = useState(() => practiceView(model.current, true)), [paused, setPaused] = useState(false), [planShown, setPlanShown] = useState(false), [touchSettingsOpen, setTouchSettingsOpen] = useState(false);
  const [overview, setOverview] = useState(false), [limitedVision, setLimitedVision] = useState(true), [pinned, setPinned] = useState("energia");
  const [notice, setNotice] = useState("Elige una tarea, sigue su dirección y acércate a su estación.");
  const [signalDemo, setSignalDemo] = useState(false);
  const [demoEvent] = useState({ id:"practice-signal", actor:1, target:0, age:0 });
  const motion = useRef(null);
  if (!motion.current) motion.current = createWorkshopMotion();
  const blockedInput = useRef(false);
  const readInput = useCallback(() => document.hidden || blockedInput.current ? { x:0, y:0 } : workshopInput(keys.current, pointers.current), []);
  const solving = !!game.self.puzzle;
  blockedInput.current = paused || planShown || signalDemo || solving || touchSettingsOpen;
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  const neutral = useCallback(() => { keys.current.clear(); pointers.current.clear(); }, []);
  const refresh = useCallback(() => setGame(practiceView(model.current, limitedVision)), [limitedVision]);
  const act = useCallback(() => {
    const repairing = !!model.current.sabotage;
    if (practiceAction(model.current, repairing ? "repair" : "task") && repairing && !model.current.sabotage) setNotice("¡Energía restaurada! Puedes seguir explorando las estaciones.");
    refresh();
  }, [refresh]);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (paused || planShown || signalDemo || touchSettingsOpen) { neutral(); return; }
    if (solving) neutral();
    const moveKeys = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
    const down = event => {
      if (solving) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.("input,select,textarea,[contenteditable=true]")) return;
      if (moveKeys[event.code]) { event.preventDefault(); keys.current.add(moveKeys[event.code]); }
      if (event.code === "KeyE" && !event.repeat) { event.preventDefault(); act(); }
      if (event.code === "Escape" && !event.repeat) { event.preventDefault(); setPaused(true); }
    };
    const up = event => keys.current.delete(moveKeys[event.code]);
    const suspend = () => { neutral(); setPaused(true); };
    const visibility = () => { if (document.hidden) suspend(); };
    let frame, previous = performance.now(), lastView = previous, accumulated = 0;
    const tick = now => {
      accumulated += Math.min(250, Math.max(0, now - previous)); previous = now;
      if (document.hidden) { frame = requestAnimationFrame(tick); return; }
      let changed = false;
      while (accumulated >= 50) { stepPractice(model.current, solving ? { x:0,y:0 } : readInput()); accumulated -= 50; changed = true; }
      if (changed && now - lastView >= 90) { refresh(); lastView = now; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", suspend); document.addEventListener("visibilitychange", visibility);
    return () => { cancelAnimationFrame(frame); neutral(); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", suspend); document.removeEventListener("visibilitychange", visibility); };
  }, [paused, planShown, signalDemo, touchSettingsOpen, act, refresh, neutral, solving, readInput]);

  const map = getWorkshopMap(game.mapId), STATIONS = map.stations, REACTORS = map.reactors;
  const me = game.self, done = game.progress.done === game.progress.total;
  const station = STATIONS.find(s => me.tasks.some(t => t.id === s.id && !t.done) && distance(me, s) <= 64 && canSeeOnMap(map, me, s));
  const reactor = game.sabotage && REACTORS.find(r => !game.sabotage.repaired.includes(r.id) && distance(me, r) <= 64 && canSeeOnMap(map, me, r));
  const destination = STATIONS.find(s => s.id === pinned);
  const direction = destination && (distance(destination, me) < 64 ? "Estás cerca" : Math.abs(destination.x - me.x) > Math.abs(destination.y - me.y) ? destination.x > me.x ? "→" : "←" : destination.y > me.y ? "↓" : "↑");
  const restart = () => { neutral(); model.current = createPractice({ name, character, mapId }); setPinned("energia"); setNotice(`Práctica reiniciada. Puedes volver a probar las ${STATIONS.length} tareas.`); refresh(); };
  const closeOptions = event => { event.currentTarget.closest("details").open = false; };

  return <section className="deduction deduction-match deduction-practice" aria-label="Práctica individual del taller">
    <header className="deduction-hud"><div><h1 ref={title} tabIndex={-1} className="practice-title">Explora el taller</h1><small>{map.name} · Sin límite de tiempo · {limitedVision ? "Visión limitada" : "Taller iluminado"}</small></div><div className="deduction-team-progress"><span>Tareas probadas</span><progress max={game.progress.total} value={game.progress.done} aria-label="Tareas probadas"/><strong>{game.progress.done}/{game.progress.total}</strong></div><button className="deduction-exit" onClick={onExit} aria-label="Salir de práctica"><ArrowLeft size={20}/></button></header>
    <div className="practice-toolbar" aria-label="Opciones de práctica">
      <span className="practice-location"><Compass size={15}/>{game.area}</span>
      <button onClick={() => setOverview(v => !v)} aria-pressed={overview}><MapIcon size={15}/>{overview ? "Seguir personaje" : "Vista general"}</button>
      <button onClick={() => { neutral(); setPlanShown(true); }}><MapIcon size={15}/>Plano de tareas</button>
      <details className="practice-options"><summary>Más opciones</summary><div>
        <button onClick={event => { setLimitedVision(v => !v); closeOptions(event); }} aria-pressed={limitedVision}>{limitedVision ? "Iluminar todo" : "Visión de partida"}</button>
        <button onClick={event => { neutral(); setSignalDemo(true); closeOptions(event); }}>Ver animación de señal</button>
        <button disabled={!!game.sabotage} onClick={event => { practiceAction(model.current, "sabotage"); setNotice("Ensayo de energía: acércate a los dos paneles centrales y pulsa Reparar. Sin cuenta atrás."); refresh(); closeOptions(event); }}>Ensayar reparación</button>
        <button onClick={event => { restart(); closeOptions(event); }} aria-label="Reiniciar práctica"><RotateCcw size={15}/> Reiniciar práctica</button>
        <button onClick={event => { const target=STATIONS.find(s=>s.id===pinned); if(target){neutral();Object.assign(model.current.players[0],{x:target.x,y:target.y,puzzle:null,channel:null});refresh();setNotice(`Estás en ${target.area}. Este traslado solo existe en práctica.`);}closeOptions(event); }}>Visitar tarea elegida</button>
      </div></details>
      <button onClick={() => setPaused(true)} aria-label="Pausar práctica"><Pause size={15}/><span>Pausa</span></button>
    </div>
    {game.sabotage && <div className="deduction-alert" role="status">Ensayo de energía · Paneles reparados: {game.sabotage.repaired.length}/2 · Sin límite de tiempo</div>}
    <div className="practice-tip" role="status">{done ? `¡Ya probaste las ${STATIONS.length} tareas! Sigue explorando o reinicia cuando quieras.` : notice}</div>
    <div className="deduction-play-area"><aside className="deduction-tasks practice-tasks" aria-label="Tareas para explorar"><h2>Tu recorrido</h2>{me.tasks.map(task => { const s = STATIONS.find(s => s.id === task.id); return <button key={task.id} className={pinned === task.id ? "is-pinned" : ""} aria-pressed={pinned === task.id} onClick={() => setPinned(task.id)}><span>{task.done ? "✓" : "◇"}</span><span>{s.name}<small>{task.done ? "Probada" : s.area}</small></span></button>; })}<small>Los números y colores distinguen las zonas. Las estaciones iluminadas tienen tareas pendientes.</small></aside>
      <div className="deduction-map-space">{destination && <span className="deduction-compass">{destination.area} · {direction}</span>}<WorkshopMap game={game} pinned={pinned} overview={overview} motion={motion.current} readInput={readInput} practice enabled={!paused && !planShown && !signalDemo && !solving && !touchSettingsOpen}/></div>
    </div>
    <footer className="deduction-controls"><MovementControls pointers={pointers} disabled={paused || planShown || signalDemo || solving} settingsOpen={touchSettingsOpen} onSettingsChange={setTouchSettingsOpen} practice/><div className="practice-action"><button className="deduction-button" disabled={paused || !!me.channel || !(game.sabotage ? reactor : station)} onClick={act}>{me.channel ? `Trabajando… ${Math.max(1, Math.ceil(me.channel.end - model.current.time))} s` : game.sabotage ? "Reparar panel · E" : "Trabajar · E"}</button><span>{me.channel ? "Quédate quieto para completar la tarea." : game.sabotage ? reactor ? "Panel al alcance. Pulsa Reparar." : "Busca los dos paneles con ! en el pasillo central." : station ? `${station.name}: pulsa Trabajar.` : "Acércate a una estación para activar su tarea."}</span></div><small className="deduction-keyboard-help">Flechas o WASD · E para actuar · Esc para pausar</small></footer>
    {planShown && !paused && <DeductionOverlay label="Plano del taller" onClose={() => setPlanShown(false)}><WorkshopPlan game={game} pinned={pinned} practice onSelect={id => { setPinned(id); setPlanShown(false); }} onClose={() => setPlanShown(false)}/></DeductionOverlay>}
    {me.puzzle && !paused && <DeductionOverlay label="Misión interactiva"><TaskPanel puzzle={me.puzzle} station={STATIONS.find(s=>s.id===me.puzzle.station)} send={values=>{ practiceAction(model.current,"taskStep",values); refresh(); }} close={()=>{ practiceAction(model.current,"cancelTask"); refresh(); }}/></DeductionOverlay>}
    {signalDemo && <SignalLossScene event={demoEvent} roster={[...game.roster,{ id:1,character:character === "ordenia" ? "conectia" : "ordenia" }]} demo onContinue={() => setSignalDemo(false)}/>}
    {paused && !signalDemo && <DeductionOverlay label="Práctica en pausa"><section className="deduction-role-card"><span className="deduction-eyebrow">A tu ritmo</span><h2>Práctica en pausa</h2><p>Tu recorrido está guardado mientras permanezcas aquí.</p><button className="deduction-button" onClick={() => setPaused(false)}><Play size={17}/> Continuar explorando</button><button className="deduction-text-button" onClick={onExit}>Salir de práctica</button></section></DeductionOverlay>}
  </section>;
}
