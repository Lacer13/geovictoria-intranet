import WorkshopCameraGuide, { CameraConsoleButton } from "./WorkshopCameraGuide.jsx";
import WorkshopMatchGuide, { MatchGuideButton } from "./WorkshopMatchGuide.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Compass, Map as MapIcon, Pause, Play, RotateCcw } from "lucide-react";
import { DeductionOverlay, MovementControls } from "./controls.jsx";
import WorkshopMap from "./WorkshopMap.jsx";
import WorkshopDisconnectedGuardian from "./WorkshopDisconnectedGuardian.jsx";
import { DiscoveryAction, DiscoveryHelp, DiscoveryInspection, DiscoveryTravel } from "./WorkshopDiscovery.jsx";
import { nearestDiscovery } from "./workshopDiscovery.js";
import { createWorkshopMotion, workshopInput } from "./motion.js";
import { distance } from "./rules.js";
import { mapForGame, canSeeOnMap } from "./maps.js";
import TaskPanel from "./TaskPanel.jsx";
import WorkshopPlan from "./WorkshopPlan.jsx";
import { SignalLossScene } from "./SignalReaction.jsx";
import { createPractice, practiceAction, practiceView, advancePracticeFrame } from "./practice.js";
import WorkshopTasks from "./WorkshopTasks.jsx";
import { communicationsDown, repairTargets } from "./workshopSabotage.js";
import { workshopObjective, workshopInteraction } from "./orientation.js";
import { SabotagePicker, SabotageBanner, MissionCargo } from "./WorkshopActions.jsx";
import { MeetingRehearsal } from "./WorkshopMeeting.jsx";
import { useWorkshopAmbience } from "./useWorkshopAmbience.js";

export default function PracticeWorkshop({ name, character, mapId, onExit }) {
  const model=useRef(null), keys=useRef(new Set()), pointers=useRef(new Map()), title=useRef(null), blockedInput=useRef(false);
  if(!model.current) model.current=createPractice({name,character,mapId});
  const [game,setGame]=useState(()=>practiceView(model.current,true));
  const [cameraHelp,setCameraHelp]=useState(false);
  const [guideShown,setGuideShown]=useState(false);
  const [discoveryHelp,setDiscoveryHelp]=useState(false);
  const [paused,setPaused]=useState(false),[planShown,setPlanShown]=useState(false),[touchSettingsOpen,setTouchSettingsOpen]=useState(false);
  const [overview,setOverview]=useState(false),[limitedVision,setLimitedVision]=useState(true),[pinned,setPinned]=useState("energia");
  const [signalDemo,setSignalDemo]=useState(false),[sabotagePicker,setSabotagePicker]=useState(false),[meetingDemo,setMeetingDemo]=useState(false);
  const [disconnectedDemo,setDisconnectedDemo]=useState(false);
  const [notice,setNotice]=useState("Acércate a cualquier estación con tareas pendientes. Seleccionar una misión solo marca el camino.");
  const [ambient,toggleAmbient]=useWorkshopAmbience();
  const demoEvent={id:"practice-signal",actor:signalDemo==="actor"?0:1,target:signalDemo==="actor"?1:0,age:0,perspective:signalDemo};
  const motion=useRef(null);if(!motion.current) motion.current=createWorkshopMotion();
  const solving=!!game.self.puzzle||!!game.discovery?.inspection||!!game.discovery?.travel, suspended=cameraHelp||paused||planShown||signalDemo||touchSettingsOpen||sabotagePicker||meetingDemo||discoveryHelp||disconnectedDemo||guideShown;
  blockedInput.current=suspended||solving;
  const readInput=useCallback(()=>document.hidden||blockedInput.current?{x:0,y:0}:workshopInput(keys.current,pointers.current),[]);
  const neutral=useCallback(()=>{keys.current.clear();pointers.current.clear();},[]);
  const refresh=useCallback(()=>setGame(practiceView(model.current,limitedVision)),[limitedVision]);
  const act=useCallback(()=>{
    const g=model.current,before=!!g.sabotage,interaction=workshopInteraction(practiceView(g,limitedVision),pinned);
    if(!interaction)return;
    practiceAction(g,interaction.kind,{taskId:interaction.taskId});
    if(before&&!g.sabotage) setNotice("¡Falla reparada! Puedes seguir explorando y completando rutas.");
    refresh();
  },[limitedVision,pinned,refresh]);
  useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{if(game.discovery?.inspection&&pinned==="console")setPinned(null);},[game.discovery?.inspection,pinned]);
  useEffect(()=>{refresh();},[refresh]);
  useEffect(()=>{
    if(suspended){neutral();return;}
    if(solving) neutral();
    const moves={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"};
    const down=e=>{
      if(solving||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.("input,select,textarea,[contenteditable=true]"))return;
      if(moves[e.code]){e.preventDefault();keys.current.add(moves[e.code]);}
      if(e.code==="KeyE"&&!e.repeat){e.preventDefault();act();}
      if(e.code==="KeyG"&&!e.repeat){e.preventDefault();const target=nearestDiscovery(practiceView(model.current,limitedVision));if(target){neutral();practiceAction(model.current,target.kind==="console"?"inspect":"passage",{id:target.id});refresh();}}
      if(e.code==="Escape"&&!e.repeat){e.preventDefault();setPaused(true);}
    };
    const up=e=>keys.current.delete(moves[e.code]);
    const suspend=()=>{neutral();setPaused(true);}, visibility=()=>{if(document.hidden)suspend();};
    let frame,previous=performance.now(),lastView=previous;
    const tick=now=>{
      const elapsed=Math.max(0,now-previous)/1000;previous=now;
      if(document.hidden){frame=requestAnimationFrame(tick);return;}
      advancePracticeFrame(model.current,solving?{x:0,y:0}:readInput(),elapsed);
      if(now-lastView>=90){refresh();lastView=now;}
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",suspend);document.addEventListener("visibilitychange",visibility);
    return()=>{cancelAnimationFrame(frame);neutral();window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",suspend);document.removeEventListener("visibilitychange",visibility);};
  },[suspended,solving,act,refresh,neutral,readInput,limitedVision]);

  const map=mapForGame(game),me=game.self,done=game.progress.done===game.progress.total,down=communicationsDown(game);
  const objective=workshopObjective(game,pinned),destination=objective.target,interaction=workshopInteraction(game,pinned);
  const inRange=destination&&distance(me,destination)<=64&&canSeeOnMap(map,me,destination);
  const direction=destination&&(inRange?"Estás cerca":Math.abs(destination.x-me.x)>Math.abs(destination.y-me.y)?destination.x>me.x?"→":"←":destination.y>me.y?"↓":"↑");
  const puzzleStation=map.stations.find(s=>s.id===me.puzzle?.station)||repairTargets(map,game.sabotage).find(s=>s.id===me.puzzle?.station);
  const restart=()=>{neutral();model.current=createPractice({name,character,mapId});setPinned("energia");setNotice("Práctica reiniciada. Puedes volver a probar las siete tareas y sus rutas.");refresh();};
  const closeOptions=e=>{const details=e.currentTarget.closest("details");details.open=false;details.querySelector("summary").focus();};
  const visit=()=>{if(destination){neutral();Object.assign(model.current.players[0],{x:destination.x,y:destination.y,puzzle:null,channel:null});refresh();setNotice(`Estás en ${destination.area||destination.name}. Este traslado solo existe en práctica.`);}};
  return <section className="deduction deduction-match deduction-practice" aria-label="Práctica individual del taller">
    <header className="deduction-hud"><div><h1 ref={title} tabIndex={-1} className="practice-title">Explora el taller</h1><small>{map.name} · Práctica: {me.role==="infiltrator"?"infiltrado":"guardián"} · Sin límite de tiempo · {limitedVision?"Visión limitada":"Taller iluminado"}</small></div><div className="deduction-team-progress"><span>{down?"Sin señal":"Tareas probadas"}</span>{!down&&<><progress max={game.progress.total} value={game.progress.done} aria-label="Tareas probadas"/><strong>{game.progress.done}/{game.progress.total}</strong></>}</div><MatchGuideButton disabled={suspended||solving} onOpen={()=>{neutral();setGuideShown(true);}}/><button className="deduction-exit" onClick={onExit} aria-label="Salir de práctica"><ArrowLeft size={20}/></button></header>
    <div className="practice-toolbar" aria-label="Opciones de práctica"><span className="practice-location"><Compass size={15}/>{game.area}</span><button onClick={()=>setOverview(v=>!v)} aria-pressed={overview}><MapIcon size={15}/>{overview?"Seguir personaje":"Vista general"}</button><button onClick={()=>{neutral();setPlanShown(true);}}><MapIcon size={15}/>Plano de tareas</button>
      <CameraConsoleButton game={game} blocked={suspended||solving} onUse={()=>{neutral();practiceAction(model.current,"inspect");refresh();}} onInfo={()=>{neutral();setCameraHelp(true);}}/>
      <button onClick={()=>{neutral();setDiscoveryHelp(true);}}>Secretos del mapa</button>

      <details className="practice-options"><summary>Más opciones</summary><div>
        <button onClick={e=>{setLimitedVision(v=>!v);closeOptions(e);}} aria-pressed={!limitedVision}>{limitedVision?"Iluminar todo":"Visión de partida"}</button>
        <button onClick={e=>{toggleAmbient();closeOptions(e);}} aria-pressed={ambient}>{ambient?"Reducir ambiente animado":"Activar ambiente animado"}</button>
        <button aria-pressed={me.role==="infiltrator"} onClick={e=>{neutral();practiceAction(model.current,"practiceRole",{role:me.role==="infiltrator"?"guardian":"infiltrator"});motion.current.reset();refresh();closeOptions(e);}}>Ensayar como {me.role==="infiltrator"?"guardián":"infiltrado"}</button>
        <button disabled={!!game.sabotage} onClick={e=>{neutral();setSabotagePicker(true);closeOptions(e);}}>Ensayar sabotajes</button>
        {game.sabotage&&<button onClick={e=>{practiceAction(model.current,"cancelSabotage");refresh();closeOptions(e);}}>Terminar ensayo de sabotaje</button>}
        <button onClick={e=>{neutral();setMeetingDemo(true);closeOptions(e);}}>Ensayar reunión y votos</button>
        <button onClick={e=>{neutral();setMeetingDemo("report");closeOptions(e);}}>Ver animación de reporte</button>
        <button onClick={e=>{neutral();setDisconnectedDemo(true);closeOptions(e);}}>Ver personaje desconectado</button>
        <button onClick={e=>{neutral();setSignalDemo("victim");closeOptions(e);}}>Ver animación de señal</button>
        <button onClick={e=>{neutral();setSignalDemo("actor");closeOptions(e);}}>Ver animación del infiltrado</button>
        <button disabled={!destination} onClick={e=>{visit();closeOptions(e);}}>Visitar tarea elegida</button>
        <button onClick={e=>{restart();closeOptions(e);}} aria-label="Reiniciar práctica"><RotateCcw size={15}/>Reiniciar práctica</button>
      </div></details><button onClick={()=>setPaused(true)} aria-label="Pausar práctica"><Pause size={15}/><span>Pausa</span></button>
    </div>
    <SabotageBanner game={game} practice/>
    <div className="practice-tip" role="status">{done?"¡Terminaste las siete tareas y sus entregas! Puedes seguir explorando.":notice}</div>
    <div className="deduction-play-area"><WorkshopTasks map={map} me={me} activeId={objective.taskId} onSelect={setPinned} communicationsDown={down} practice/>
      <div className="deduction-map-space">{destination&&<span className="deduction-compass">{destination.area||destination.name} · {direction}</span>}<WorkshopMap game={game} pinned={destination?.id} overview={overview} motion={motion.current} readInput={readInput} practice enabled={!suspended&&!solving} ambient={ambient}/></div>
    </div><MissionCargo game={game}/>
    <footer className="deduction-controls"><DiscoveryAction game={game} disabled={suspended||solving} act={(kind,values)=>{neutral();practiceAction(model.current,kind,values);refresh();}}/><MovementControls pointers={pointers} disabled={suspended||solving} settingsOpen={touchSettingsOpen} onSettingsChange={setTouchSettingsOpen} practice/><div className="practice-action"><button className="deduction-button" disabled={suspended||solving||!!me.channel||!interaction} onClick={act}>{me.channel?`Trabajando… ${Math.max(1,Math.ceil(me.channel.end-model.current.time))} s`:interaction?.label||"Trabajar · E"}</button><span>{interaction?interaction.hint:objective.hint}</span></div><small className="deduction-keyboard-help">WASD o flechas · Esc pausa</small></footer>
    {cameraHelp&&!paused&&<WorkshopCameraGuide game={game} onClose={()=>setCameraHelp(false)} onGuide={()=>{setPinned("console");setCameraHelp(false);setNotice("Sigue la guía hasta la consola de la plaza. Pulsa G o toca Ver cámaras.");}} onVisit={target=>{neutral();Object.assign(model.current.players[0],{x:target.x,y:target.y,puzzle:null,channel:null,investigation:null,travel:null});motion.current.reset();setCameraHelp(false);refresh();setNotice("Consola al alcance. Pulsa G o toca Ver cámaras para probarla.");}}/>}
    {guideShown&&!paused&&<WorkshopMatchGuide settings={{mapId}} practice onClose={()=>setGuideShown(false)}/>}
    {discoveryHelp&&!paused&&<DiscoveryHelp game={game} onClose={()=>setDiscoveryHelp(false)} onVisit={(target,role)=>{neutral();if(role)practiceAction(model.current,"practiceRole",{role});Object.assign(model.current.players[0],{x:target.x,y:target.y,puzzle:null,channel:null,investigation:null,travel:null});motion.current.reset();setDiscoveryHelp(false);refresh();setNotice("Mecanismo al alcance. Usa el botón contextual o G para probarlo.");}}/>}
    {!paused&&<DiscoveryInspection game={game} practice act={(kind,values)=>{practiceAction(model.current,kind,values);refresh();}}/>}
    <DiscoveryTravel game={game}/>
    {planShown&&!paused&&<DeductionOverlay label="Plano del taller" onClose={()=>setPlanShown(false)}><WorkshopPlan game={game} pinned={pinned} practice onSelect={id=>{setPinned(id);setPlanShown(false);}} onClose={()=>setPlanShown(false)}/></DeductionOverlay>}
    {me.puzzle&&!paused&&<DeductionOverlay label="Misión interactiva" onClose={()=>{practiceAction(model.current,"cancelTask");refresh();}}><TaskPanel puzzle={me.puzzle} station={puzzleStation} send={values=>{practiceAction(model.current,"taskStep",values);refresh();}} close={()=>{practiceAction(model.current,"cancelTask");refresh();}}/></DeductionOverlay>}
    {sabotagePicker&&<SabotagePicker practice onClose={()=>setSabotagePicker(false)} onSelect={kind=>{practiceAction(model.current,"sabotage",{sabotageKind:kind});refresh();setSabotagePicker(false);setNotice("Ensayo iniciado. Sigue el objetivo de reparación; en Más opciones puedes terminar el ensayo.");}}/>}
    {meetingDemo&&<DeductionOverlay label="Ensayo de reunión" onClose={()=>setMeetingDemo(false)}><MeetingRehearsal startWithReport={meetingDemo==="report"} name={name} character={character} mapId={mapId} onClose={()=>setMeetingDemo(false)}/></DeductionOverlay>}
    {disconnectedDemo&&<DeductionOverlay label="Demostración de personaje desconectado" onClose={()=>setDisconnectedDemo(false)}><section className="deduction-role-card"><span className="deduction-eyebrow">Ejemplo · Tu práctica se conserva</span><h2>Personaje desconectado</h2><svg viewBox="0 0 320 190" style={{width:"100%",height:190}} role="img" aria-label="Ejemplo de guardián inactivo con icono de desconexión y etiqueta Desconectado"><g transform="translate(160,85) scale(1.3)"><WorkshopDisconnectedGuardian character={character} color={me.color} name="Guardián de ejemplo"/></g></svg><p>Tras una desactivación, el personaje queda inmóvil en el mapa. Acércate y usa Reportar para reunir al equipo.</p><button className="deduction-button" onClick={()=>setDisconnectedDemo(false)}>Volver a la práctica</button></section></DeductionOverlay>}
    {signalDemo&&<SignalLossScene event={demoEvent} roster={[...game.roster,{id:1,name:"Guardián de ejemplo",character:character==="ordenia"?"conectia":"ordenia"}]} demo onContinue={()=>setSignalDemo(false)}/>}
    {paused&&!signalDemo&&<DeductionOverlay label="Práctica en pausa"><section className="deduction-role-card"><span className="deduction-eyebrow">A tu ritmo</span><h2>Práctica en pausa</h2><p>Tu recorrido está guardado mientras permanezcas aquí.</p><button className="deduction-button" onClick={()=>setPaused(false)}><Play size={17}/>Continuar explorando</button><button className="deduction-text-button" onClick={onExit}>Salir de práctica</button></section></DeductionOverlay>}
  </section>;
}
