import { useEffect, useState } from "react";
import { Check, Shield, Vote } from "lucide-react";
import { AREA_CHARACTERS } from "../roster.js";
import { useReducedWorkshopMotion } from "./useReducedWorkshopMotion.js";

export function WorkshopVerdict({ game, rehearsal=false }) {
  const verdict=game.lastVerdict,reduced=useReducedWorkshopMotion();
  const [age]=useState(()=>Math.max(0,game.time-(verdict.resolvedAt??game.time)));
  const [revealed,setRevealed]=useState(reduced||age>=1.8);
  useEffect(()=>{
    if(reduced||age>=1.8){setRevealed(true);return;}
    const timer=setTimeout(()=>setRevealed(true),(1.8-age)*1000);
    return()=>clearTimeout(timer);
  },[age,reduced]);
  const person=game.roster.find(p=>p.id===verdict.expelled),expelled=!!person;
  const infiltrator=verdict.expelledRole==="infiltrator",guardian=verdict.expelledRole==="guardian";
  const ending=verdict.roundEnds??(infiltrator||game.roster.filter(p=>p.alive).length<=2);
  const message=!expelled?"Nadie fue expulsado":infiltrator?`${person.name} era un infiltrado`:guardian?`${person.name} no era el infiltrado`:"El servidor está confirmando su rol";
  const rows=[...game.roster.map(p=>({id:p.id,name:p.name})),{id:"skip",name:"Omitir voto"}].map(p=>({...p,count:verdict.votes.filter(v=>v.target===p.id).length})).filter(p=>p.count);
  return <section className={`deduction-role-card workshop-verdict verdict-scene ${expelled?"has-expulsion":"no-expulsion"} ${infiltrator?"found-infiltrator":""} ${reduced?"is-reduced":""}`} style={{"--verdict-offset":`${-age}s`}} aria-labelledby="verdict-scene-title">
    <span className="deduction-eyebrow">{rehearsal?"Escena de ejemplo · Tu práctica se conserva":"Votación cerrada · El equipo decidió"}</span>
    <h2 id="verdict-scene-title">{expelled?`${person.name} sale del taller`:"Nadie sale del taller"}</h2>
    <div className="verdict-scene-window">
      {expelled?<svg viewBox="0 0 640 230" role="img" aria-label={`${person.name} cruza el portal de señales y pasa a modo apoyo`}>
        <defs><linearGradient id="verdict-window-light" x2="1" y2="1"><stop stopColor="#203c49"/><stop offset="1" stopColor="#132a31"/></linearGradient></defs>
        <rect width="640" height="230" rx="20" fill="url(#verdict-window-light)"/>
        {[ [42,49],[106,176],[186,32],[274,185],[340,43],[417,184],[574,38],[596,168] ].map(([x,y],i)=><g key={x} className="verdict-spark" style={{animationDelay:`${i*.17}s`}} stroke={i%2?"#b5dfcd":"#e9cd98"} strokeWidth="2"><path d={`M${x-4} ${y}h8M${x} ${y-4}v8`}/></g>)}
        <path d="M48 198H592M48 32H592" stroke="#a6c0b2" strokeOpacity=".12" strokeWidth="2"/>
        <g transform="translate(510,115)" className="verdict-portal"><ellipse rx="57" ry="86" fill="#83bfc0" fillOpacity=".13" stroke="#a2d4cf" strokeWidth="3"/><ellipse rx="44" ry="70" fill="#10272f" stroke="#e3c48e" strokeWidth="7"/><ellipse rx="31" ry="55" fill="#244752" stroke="#a9d8d2" strokeOpacity=".35" strokeWidth="2"/></g>
        <g transform="translate(130,132)"><g className="verdict-traveller"><image href={AREA_CHARACTERS.find(c=>c.id===person.character)?.thumbnail} x="-82" y="-106" width="164" height="164"/></g></g>
        <path className="verdict-trail" d="M95 132H445" stroke="#f3cf8c" strokeWidth="3" strokeDasharray="5 13" strokeLinecap="round"/>
      </svg>:<div className="verdict-safe-scene"><span><Shield size={45}/><Check size={24}/></span><strong>{verdict.tie?"Las pistas no fueron suficientes":"El equipo sigue unido"}</strong><p>{verdict.tie?"Hubo empate en la votación.":verdict.votes.length?"Se decidió omitir la expulsión.":"No se recibieron votos."}</p></div>}
    </div>
    <div className={`verdict-role-reveal ${revealed?"is-revealed":""}`} role="status"><span className="verdict-role-icon">{expelled?<Vote size={20}/>:<Shield size={20}/>}</span><div><h3>{expelled&&!revealed?"Votación confirmada":message}</h3><p>{expelled&&!revealed?"La señal cruza el portal del taller…":!expelled?"Sigan observando y compartan nuevas pistas.":infiltrator?ending?"¡Descubrieron al último infiltrado! El taller está a salvo.":`Descubrieron a un infiltrado. Quedan ${verdict.infiltratorsRemaining} en el taller.`:guardian?ending?"Era un guardián. La ronda termina tras esta votación.":"Era un guardián. Sus tareas todavía pueden ayudar al equipo.":"Espera la confirmación de la partida."}</p></div></div>
    <details className="verdict-vote-details"><summary>Ver resultado y votos</summary><div className="meeting-results" aria-label="Distribución de votos">{rows.map(row=><div key={row.id}><span>{row.name}</span><strong>{row.count}</strong><progress value={row.count} max={Math.max(1,verdict.votes.length)} aria-label={`Votos por ${row.name}`}/></div>)}</div><ul className="deduction-vote-record">{verdict.votes.map(v=><li key={v.id}>{game.roster.find(p=>p.id===v.id)?.name} → {v.target==="skip"?"Omitir":game.roster.find(p=>p.id===v.target)?.name}</li>)}</ul></details>
    <small className="verdict-next">{ending?"Resultado de la ronda": "Volvemos al mapa"} en {game.countdown} s</small>
  </section>;
}
