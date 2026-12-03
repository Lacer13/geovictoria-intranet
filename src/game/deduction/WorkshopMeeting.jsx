import { useEffect, useRef, useState } from "react";
import { Check, MessageCircle, Vote } from "lucide-react";
import { AREA_CHARACTERS } from "../roster.js";
import { createDeduction, deductionAction, deductionView, stepDeduction } from "./rules.js";
import { getWorkshopMap } from "./maps.js";

const portrait = id => AREA_CHARACTERS.find(c=>c.id===id)?.thumbnail;
export default function WorkshopMeeting({ game, act, connected=true, onLeave, rehearsal=false }) {
  const [vote,setVote]=useState(null),[target,setTarget]=useState(""),[area,setArea]=useState(getWorkshopMap(game.mapId).stations[0].id);
  const [panel,setPanel]=useState("conversation");
  const feed=useRef(null),meeting=game.meeting,live=game.roster.filter(p=>p.alive),caller=game.roster.find(p=>p.id===meeting.caller);
  const discussing=meeting.discussionRemaining>0,canVote=game.self.alive&&!discussing&&!meeting.hasVoted&&connected;
  const canMessage=game.self.alive&&connected&&!meeting.messageIn, selected=live.find(p=>p.id===vote);
  useEffect(()=>{ if(feed.current) feed.current.scrollTop=feed.current.scrollHeight; },[meeting.messages.length]);
  useEffect(()=>{if(!discussing)setPanel("voting");},[discussing]);
  return <section className="deduction-meeting workshop-meeting" aria-labelledby="deduction-meeting-title">
    <header><span className="deduction-eyebrow">{rehearsal?"Ensayo · participantes de ejemplo":"Hablemos antes de votar"}</span><h2 id="deduction-meeting-title">{meeting.kind==="report"?"Se reportó una señal perdida":"Reunión del equipo"}</h2><p><strong>{caller.name}</strong> {meeting.kind==="report"?`reportó la señal de ${game.roster.find(p=>p.id===meeting.body)?.name} en ${meeting.reportArea}.`:"convocó una reunión en la plaza."}</p></header>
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

export function WorkshopVerdict({ game, rehearsal=false }) {
  const verdict=game.lastVerdict,rows=[...game.roster.map(p=>({id:p.id,name:p.name})),{id:"skip",name:"Omitir voto"}].map(p=>({...p,count:verdict.votes.filter(v=>v.target===p.id).length})).filter(p=>p.count);
  return <section className="deduction-role-card workshop-verdict"><span className="deduction-eyebrow">{rehearsal?"Resultado de ejemplo":"El equipo decidió"}</span><h2>{verdict.expelled===null?"Nadie sale del taller":`${game.roster.find(p=>p.id===verdict.expelled)?.name} perdió su señal`}</h2><p>{verdict.tie?"Hubo empate. Sigan buscando pistas.":verdict.expelled===null?"El equipo decidió seguir investigando.":"Su rol seguirá en secreto hasta el final."}</p><div className="meeting-results" aria-label="Distribución de votos">{rows.map(row=><div key={row.id}><span>{row.name}</span><strong>{row.count}</strong><progress value={row.count} max={Math.max(1,verdict.votes.length)} aria-label={`Votos por ${row.name}`}/></div>)}</div><details><summary>Ver quién votó por quién</summary><ul className="deduction-vote-record">{verdict.votes.map(v=><li key={v.id}>{game.roster.find(p=>p.id===v.id)?.name} → {v.target==="skip"?"Omitir":game.roster.find(p=>p.id===v.target)?.name}</li>)}</ul></details><strong>Volvemos al mapa en {game.countdown} s</strong></section>;
}

function rehearsalModel(name,character,mapId) {
  const g=createDeduction([{id:0,name:name||"Tú",character},{id:1,name:"Ejemplo azul",character:"conectia"},{id:2,name:"Ejemplo verde",character:"armonia"},{id:3,name:"Ejemplo dorado",character:"cierreia"}],3,mapId);
  g.phase="playing";g.time=30;g.playTime=25;deductionAction(g,0,{kind:"meeting"});
  return g;
}
export function MeetingRehearsal({name,character,mapId,onClose}) {
  const model=useRef(null);if(!model.current)model.current=rehearsalModel(name,character,mapId);
  const [game,setGame]=useState(()=>deductionView(model.current,0));
  const refresh=()=>setGame(deductionView(model.current,0));
  useEffect(()=>{const timer=setInterval(()=>{if(!document.hidden){stepDeduction(model.current,{},.25);setGame(deductionView(model.current,0));}},250);return()=>clearInterval(timer);},[]);
  const act=(kind,values)=>{
    const g=model.current;
    if(deductionAction(g,0,{kind,...values})&&kind==="vote") for(const id of [1,2,3]) deductionAction(g,id,{kind:"vote",target:"skip"});
    refresh();
  };
  return <div className="meeting-rehearsal">{game.phase==="meeting"?<><WorkshopMeeting game={game} act={act} onLeave={onClose} rehearsal/>{game.meeting.discussionRemaining>0&&<button className="rehearsal-next deduction-button" onClick={()=>{while(model.current.time<model.current.meeting.discussionUntil)stepDeduction(model.current,{},.25);refresh();}}>Ensayar votación ahora</button>}</>:game.phase==="verdict"?<WorkshopVerdict game={game} rehearsal/>:<section className="deduction-role-card"><h2>Ensayo terminado</h2><p>Los participantes y votos eran ejemplos. Tu recorrido y tus tareas no cambiaron.</p><button className="deduction-button" onClick={onClose}>Volver al recorrido</button></section>}</div>;
}
