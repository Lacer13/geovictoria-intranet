import { useEffect, useRef, useState } from "react";
import { Check, MessageCircle, Vote } from "lucide-react";
import { AREA_CHARACTERS } from "../roster.js";
import { createDeduction, deductionAction, deductionView, stepDeduction } from "./rules.js";
import WorkshopReport from "./WorkshopReport.jsx";
import { WorkshopVerdict } from "./WorkshopVerdict.jsx";
export { WorkshopVerdict } from "./WorkshopVerdict.jsx";
import { getWorkshopMap } from "./maps.js";

import { MEETING_PHRASES, meetingMessage } from "./meetingMessages.js";

const portrait = id => AREA_CHARACTERS.find(c=>c.id===id)?.thumbnail;

function MeetingFeed({ game }) {
  const feed=useRef(null),messages=game.meeting.messages,lastMessage=messages.at(-1)?.text;
  useEffect(()=>{if(feed.current)feed.current.scrollTop=feed.current.scrollHeight;},[messages.length,lastMessage]);
  return <div ref={feed} className="deduction-message-feed" role="log" aria-label="Mensajes de la reunión" aria-live="polite">
    {messages.length?messages.map((m,i)=><p key={`${i}-${m.id}-${m.text}`}><strong>{game.roster.find(p=>p.id===m.id)?.name}</strong><span>{m.text}</span></p>):<p className="meeting-empty">¿Dónde estabas? ¿Con quién? Comparte una pista antes de votar.</p>}
  </div>;
}

function MeetingComposer({ game, act, connected }) {
  const [phrase,setPhrase]=useState("tasks"),[target,setTarget]=useState(""),[area,setArea]=useState("");
  const definition=MEETING_PHRASES.find(p=>p.id===phrase),person=definition.person;
  const draft={phrase,...(person&&target!==""?{target:Number(target)}:{}),...(definition.area?{station:area}:{})};
  const preview=meetingMessage(getWorkshopMap(game.mapId),game.roster,game.self.id,draft);
  const canSend=connected&&!game.meeting.messageIn&&!!preview;
  return <form className="meeting-composer" onSubmit={e=>{e.preventDefault();if(canSend)act("message",draft);}}>
    <label>Tu mensaje<select value={phrase} onChange={e=>setPhrase(e.target.value)}>
      {MEETING_PHRASES.filter(p=>p.person!=="inactive"||game.roster.some(member=>!member.alive)).map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
    </select></label>
    {definition.area&&<label>Sala<select value={area} onChange={e=>setArea(e.target.value)}><option value="">Elige una sala</option>{getWorkshopMap(game.mapId).stations.map(s=><option key={s.id} value={s.id}>{s.area}</option>)}</select></label>}
    {person&&<label>Persona<select value={target} onChange={e=>setTarget(e.target.value)}><option value="">Elige a alguien</option>{game.roster.filter(p=>p.id!==game.self.id&&(person==="any"||person==="active"&&p.alive||person==="inactive"&&!p.alive)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
    <button className="deduction-button" type="submit" disabled={!canSend}>{game.meeting.messageIn?`Enviar en ${game.meeting.messageIn} s`:"Enviar mensaje"}</button>
    {preview&&<output className="meeting-message-preview">Se enviará: {preview}</output>}
    <small>Son afirmaciones del equipo, no pruebas verificadas.</small>
  </form>;
}

export default function WorkshopMeeting({ game, act, connected=true, onLeave, onPause, rehearsal=false }) {
  const [vote,setVote]=useState(null);
  const heading=useRef(null),section=useRef(null),meeting=game.meeting;
  const live=game.roster.filter(p=>p.alive),caller=game.roster.find(p=>p.id===meeting.caller);
  const reporting=meeting.kind==="report"&&meeting.introRemaining>0;
  const discussing=meeting.discussionRemaining>0,canVote=game.self.alive&&!discussing&&!meeting.hasVoted&&connected;
  const selected=live.find(p=>p.id===vote);
  useEffect(()=>{if(!reporting){section.current?.scrollTo({top:0,behavior:"instant"});heading.current?.focus({preventScroll:true});}},[reporting,discussing,meeting.hasVoted]);
  if(reporting)return <WorkshopReport game={game} rehearsal={rehearsal} onPause={onPause}/>;
  return <section ref={section} className="deduction-meeting workshop-meeting meeting-focused" aria-labelledby="deduction-meeting-title">
    <header><span className="deduction-eyebrow">{rehearsal?"Ensayo · participantes de ejemplo":"Reunión del equipo"}</span>
      <h2 ref={heading} tabIndex={-1} id="deduction-meeting-title">{discussing?"Compartan sus pistas":meeting.hasVoted?"Tu voto está enviado":"¿Quién es el infiltrado?"}</h2>
      <p><strong>{caller?.name||"El equipo"}</strong> {meeting.kind==="report"?`reportó a ${game.roster.find(p=>p.id===meeting.body)?.name||"un guardián"} en ${meeting.reportArea}.`:"convocó la reunión."}</p>
    </header>
    <ol className="meeting-phases" aria-label="Etapas de la reunión"><li className={discussing?"is-current":"is-complete"} aria-current={discussing?"step":undefined}><MessageCircle size={16}/>1. Conversar</li><li className={!discussing?"is-current":""} aria-current={!discussing?"step":undefined}><Vote size={16}/>2. Votar</li><li>3. Resultado</li></ol>
    <div className="meeting-clock"><strong>{discussing?"La votación comienza en":meeting.hasVoted?"Esperando al equipo":"Tiempo para votar"}</strong><span role="timer" aria-live="off">{discussing?meeting.discussionRemaining:game.countdown} s</span></div>
    {!connected&&<p className="deduction-notice" role="status">Recuperando conexión. Espera para enviar mensajes o votar.</p>}
    {!game.self.alive&&<p className="deduction-notice">Estás en modo apoyo: puedes observar. Al volver al mapa, tus tareas siguen contando.</p>}
    {discussing?<div className="meeting-discussion-stage">
      <MeetingFeed game={game}/>
      {game.self.alive&&<MeetingComposer game={game} act={act} connected={connected}/>}
    </div>:<div className="meeting-vote-stage">
      {meeting.hasVoted?<div className="meeting-vote-received" role="status"><Check size={26} aria-hidden="true"/><strong>Voto recibido</strong><p>Los resultados aparecerán para todos cuando termine la votación.</p></div>:game.self.alive?<>
        <p className="meeting-stage-help">Elige una persona u omite el voto. Luego confirma.</p>
        <div className="deduction-votes" role="group" aria-label="Elegir voto">{live.map(p=><button key={p.id} disabled={!canVote} aria-pressed={vote===p.id} onClick={()=>setVote(p.id)} className={vote===p.id?"is-selected":""} style={{"--voter-color":p.color}}><img src={portrait(p.character)} alt=""/><span><strong>{p.name}{p.id===game.self.id?" (tú)":""}</strong><small>{meeting.votedIds?.includes(p.id)?"Voto enviado":""}</small></span>{vote===p.id&&<Check size={18} aria-hidden="true"/>}</button>)}</div>
        <button className="meeting-skip" disabled={!canVote} aria-pressed={vote==="skip"} onClick={()=>setVote("skip")}>Omitir voto · Me faltan pistas {vote==="skip"&&<Check size={16}/>}</button>
        <div className="deduction-vote-confirm meeting-confirm"><button className="deduction-button" disabled={!canVote||vote===null||vote!=="skip"&&!selected} onClick={()=>act("vote",{target:vote})}>{vote==="skip"?"Confirmar omisión":selected?`Confirmar voto por ${selected.name}`:"Selecciona tu voto"}</button></div>
      </>:null}
      <div className="meeting-vote-progress"><span>{meeting.votesCast} de {meeting.eligible} votos recibidos</span><progress value={meeting.votesCast} max={meeting.eligible} aria-label="Votos recibidos"/></div>
      <details className="meeting-message-history"><summary>Revisar conversación · {meeting.messages.length}</summary><MeetingFeed game={game}/></details>
    </div>}
    <details className="meeting-options"><summary>Opciones de la partida</summary>{onPause&&<button className="bot-meeting-pause" onClick={onPause}>Pausar partida con bots</button>}<button className="deduction-text-button" onClick={onLeave}>{rehearsal?"Terminar ensayo y volver al mapa":"Salir de esta ronda"}</button></details>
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
