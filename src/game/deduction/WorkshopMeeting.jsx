import { useEffect, useRef, useState } from "react";
import { Check, MessageCircle, Vote } from "lucide-react";
import { AREA_CHARACTERS } from "../roster.js";
import { createDeduction, deductionAction, deductionView, stepDeduction } from "./rules.js";
import WorkshopReport from "./WorkshopReport.jsx";
import { WorkshopVerdict } from "./WorkshopVerdict.jsx";
export { WorkshopVerdict } from "./WorkshopVerdict.jsx";
import { getWorkshopMap } from "./maps.js";

const portrait = id => AREA_CHARACTERS.find(c=>c.id===id)?.thumbnail;
export default function WorkshopMeeting({ game, act, connected=true, onLeave, onPause, rehearsal=false }) {
  const [vote,setVote]=useState(null),[target,setTarget]=useState(""),[area,setArea]=useState(getWorkshopMap(game.mapId).stations[0].id);
  const [panel,setPanel]=useState("conversation");
  const heading=useRef(null),feed=useRef(null),meeting=game.meeting,live=game.roster.filter(p=>p.alive),caller=game.roster.find(p=>p.id===meeting.caller);
  const reporting=meeting.kind==="report"&&meeting.introRemaining>0;
  const discussing=meeting.discussionRemaining>0,canVote=game.self.alive&&!discussing&&!meeting.hasVoted&&connected;
  const canMessage=game.self.alive&&connected&&!meeting.messageIn, selected=live.find(p=>p.id===vote);
  useEffect(()=>{ if(feed.current) feed.current.scrollTop=feed.current.scrollHeight; },[meeting.messages.length]);
  useEffect(()=>{if(!discussing)setPanel("voting");},[discussing]);
  useEffect(()=>{if(!reporting)heading.current?.focus({preventScroll:true});},[reporting]);
  if(reporting)return <WorkshopReport game={game} rehearsal={rehearsal} onPause={onPause}/>;
  return <section className="deduction-meeting workshop-meeting" aria-labelledby="deduction-meeting-title">
    <header><span className="deduction-eyebrow">{rehearsal?"Ensayo · participantes de ejemplo":"Hablemos antes de votar"}</span><h2 ref={heading} tabIndex={-1} id="deduction-meeting-title">{meeting.kind==="report"?"Se reportó un personaje desconectado":"Reunión del equipo"}</h2>{onPause&&<button className="bot-meeting-pause" onClick={onPause}>Pausar partida con bots</button>}<p><strong>{caller.name}</strong> {meeting.kind==="report"?`encontró a ${game.roster.find(p=>p.id===meeting.body)?.name} desconectado en ${meeting.reportArea}.`:"convocó una reunión en la plaza."}</p></header>
    <ol className="meeting-phases" aria-label="Etapas de la reunión"><li className={discussing?"is-current":"is-complete"}><MessageCircle size={16}/>1. Conversar</li><li className={!discussing?"is-current":""}><Vote size={16}/>2. Votar</li><li>3. Resultado</li></ol>
    <div className="meeting-clock"><strong>{discussing?"Compartan lo que vieron":"Elijan con la información del equipo"}</strong><span>{discussing?meeting.discussionRemaining:game.countdown} s</span></div>
    {!connected&&<p className="deduction-notice" role="status">Recuperando conexión. La ronda continúa; espera a reconectar para votar.</p>}
    {!game.self.alive&&<p className="deduction-notice">Puedes observar. Tu voto y tus mensajes ya no están activos; al volver al mapa puedes terminar tus tareas.</p>}
    <div className="meeting-tabs" role="group" aria-label="Vista de la reunión"><button aria-pressed={panel==="conversation"} onClick={()=>setPanel("conversation")}>Conversación · {meeting.messages.length}</button><button aria-pressed={panel==="voting"} onClick={()=>setPanel("voting")}>{discussing?"Quiénes participan":"Votación"} · {meeting.votesCast}/{meeting.eligible}</button></div>
    <div className="meeting-layout" data-panel={panel}><div className="meeting-voting">
      <h3>{discussing?"¿Quién estaba contigo?":"Tu voto"}</h3><p className="meeting-stage-help">{discussing?"Primero conversamos. Los votos se habilitarán al terminar esta cuenta atrás.":meeting.hasVoted?"Voto recibido. Espera al resto del equipo; los resultados se mostrarán juntos.":"Selecciona una persona u omite el voto y luego confirma. Puedes cambiar la selección antes de enviarla."}</p>
      <div className="deduction-votes" role="group" aria-label="Elegir voto">{live.map(p=><button key={p.id} disabled={!canVote} aria-pressed={vote===p.id} onClick={()=>setVote(p.id)} className={vote===p.id?"is-selected":""}><img src={portrait(p.character)} alt=""/><span><strong>{p.name}{p.id===game.self.id?" (tú)":""}</strong><small>{meeting.votedIds?.includes(p.id)?"Voto enviado":discussing?"Conversando":"Por votar"}</small></span>{vote===p.id&&<Check size={18}/>}</button>)}</div>
      <button className="meeting-skip" disabled={!canVote} aria-pressed={vote==="skip"} onClick={()=>setVote("skip")}>Omitir voto · No tengo pistas suficientes {vote==="skip"&&<Check size={16}/>}</button>
      <div className="deduction-vote-confirm meeting-confirm"><button className="deduction-button" disabled={!canVote||vote===null} onClick={()=>act("vote",{target:vote})}>{meeting.hasVoted?"Voto enviado":discussing?"Espera a la votación":vote==="skip"?"Confirmar omisión":selected?`Confirmar voto por ${selected.name}`:"Selecciona tu voto"}</button><span>{meeting.votesCast}/{meeting.eligible} votos enviados</span><progress value={meeting.votesCast} max={meeting.eligible} aria-label="Votos recibidos"/></div>
    </div><div className="meeting-conversation">
      <h3>Conversación del equipo</h3><div ref={feed} className="deduction-message-feed" role="log" aria-label="Mensajes de la reunión" aria-live="polite">{meeting.messages.length?meeting.messages.map((m,i)=><p key={`${i}-${m.id}-${m.text}`}><strong>{game.roster.find(p=>p.id===m.id)?.name}</strong><span>{m.text}</span></p>):<p className="meeting-empty">Cuenta dónde estabas y a quién viste. Una sospecha necesita una explicación.</p>}</div>
      {game.self.alive&&<div className="deduction-quick-messages"><button disabled={!canMessage} onClick={()=>act("message",{phrase:"tasks"})}>Estaba haciendo tareas</button><button disabled={!canMessage} onClick={()=>act("message",{phrase:"skip"})}>Me faltan pistas</button><label>Zona<select value={area} onChange={e=>setArea(e.target.value)}>{getWorkshopMap(game.mapId).stations.map(s=><option key={s.id} value={s.id}>{s.area}</option>)}</select></label><button disabled={!canMessage} onClick={()=>act("message",{phrase:"area",station:area})}>Decir dónde estaba</button><label>Persona<select value={target} onChange={e=>setTarget(e.target.value)}><option value="">Elige a alguien</option>{live.filter(p=>p.id!==game.self.id).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><button disabled={!canMessage||target===""} onClick={()=>act("message",{phrase:"with",target:Number(target)})}>Estaba con esa persona</button><button disabled={!canMessage||target===""} onClick={()=>act("message",{phrase:"suspect",target:Number(target)})}>Sospecho de esa persona</button><small>{meeting.messageIn?`Espera ${meeting.messageIn} s para otro mensaje.`:"Los mensajes son afirmaciones de cada persona; no confirman su rol ni su ubicación."}</small></div>}
    </div></div><button className="deduction-text-button" onClick={onLeave}>{rehearsal?"Terminar ensayo y volver al mapa":"Salir de esta ronda"}</button>
  </section>;
}

function rehearsalModel(name,character,mapId,report=false) {
  const g=createDeduction([{id:0,name:name||"Tú",character},{id:1,name:"Ejemplo azul",character:"conectia"},{id:2,name:"Ejemplo verde",character:"armonia"},{id:3,name:"Ejemplo dorado",character:"cierreia"}],3,mapId);
  g.phase="playing";g.time=30;g.playTime=25;if(report){const spot=getWorkshopMap(mapId).stations.find(s=>s.id==="regalos");Object.assign(g.players[0],{x:spot.x,y:spot.y});g.players[1].alive=false;g.bodies=[{id:1,x:g.players[0].x,y:g.players[0].y}];deductionAction(g,0,{kind:"report"});}else deductionAction(g,0,{kind:"meeting"});
  return g;
}
export function MeetingRehearsal({name,character,mapId,onClose,startWithReport=false}) {
  const model=useRef(null);if(!model.current)model.current=rehearsalModel(name,character,mapId,startWithReport);
  const [game,setGame]=useState(()=>deductionView(model.current,0));
  const refresh=()=>setGame(deductionView(model.current,0));
  useEffect(()=>{const timer=setInterval(()=>{if(!document.hidden){stepDeduction(model.current,{},.25);setGame(deductionView(model.current,0));}},250);return()=>clearInterval(timer);},[]);
  const act=(kind,values)=>{
    const g=model.current;
    if(deductionAction(g,0,{kind,...values})&&kind==="vote") for(const id of [1,2,3]) deductionAction(g,id,{kind:"vote",target:"skip"});
    refresh();
  };
  const preview=kind=>{
    const g=rehearsalModel(name,character,mapId);model.current=g;
    while(g.time<g.meeting.discussionUntil)stepDeduction(g,{},.25);
    for(const id of [0,1,2,3])deductionAction(g,id,{kind:"vote",target:kind==="infiltrator"?3:kind==="guardian"?1:id<2?1:3});
    refresh();
  };
  const examples=<details className="rehearsal-scenes"><summary>Ver escenas de expulsión</summary><div><button onClick={()=>preview("infiltrator")}>Expulsar al infiltrado de ejemplo</button><button onClick={()=>preview("guardian")}>Expulsar a un guardián de ejemplo</button><button onClick={()=>preview("tie")}>Ver un empate de ejemplo</button></div></details>;
  return <div className="meeting-rehearsal">{game.phase==="meeting"?<><WorkshopMeeting game={game} act={act} onLeave={onClose} rehearsal/><div className="rehearsal-actions" hidden={game.meeting.introRemaining>0}>{game.meeting.discussionRemaining>0&&<button className="rehearsal-next deduction-button" onClick={()=>{while(model.current.time<model.current.meeting.discussionUntil)stepDeduction(model.current,{},.25);refresh();}}>Ensayar votación ahora</button>}{examples}</div></>:game.phase==="verdict"?<WorkshopVerdict game={game} rehearsal/>:<section className="deduction-role-card"><h2>Ensayo terminado</h2><p>Los participantes y votos eran ejemplos. Tu recorrido y tus tareas no cambiaron.</p>{examples}<button className="deduction-button" onClick={onClose}>Volver al recorrido</button></section>}</div>;
}
