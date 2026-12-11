import { useState } from "react";

const stars=[[48,44],[152,34],[248,82],[222,166],[108,180],[38,124]];

export function GearArchive({puzzle,blocked,submit}){
  const [angle,setAngle]=useState(0);
  return <div className="scenario-task"><p>Alinea la rueda del archivador con la marca dorada. Gira y confirma.</p>
    <svg viewBox="0 0 300 185" role="img" aria-label={`Objetivo ${puzzle.target*90} grados; rueda ${angle*90} grados`}>
      <rect x="30" y="12" width="240" height="158" rx="18" fill="#173f3a" stroke="#bdbfa0"/>
      <g transform="translate(150,90)"><circle r="60" fill="none" stroke="#6c8e7b" strokeWidth="11"/>
        {[0,1,2,3].map(n=><path key={n} d="M0-62V-72" stroke={n===puzzle.target?"#f5ce85":"#759b92"} strokeWidth="7" transform={`rotate(${n*90})`}/>)}
        <g transform={`rotate(${angle*90})`}><circle r="43" fill="#607e70" stroke="#d8c49a" strokeWidth="9"/><path d="M0 14V-43M-11-31L0-43L11-31" fill="none" stroke="#edf0d3" strokeWidth="6"/></g>
      </g>
    </svg><div className="scenario-adjust"><button disabled={blocked} aria-label="Girar rueda a la izquierda" onClick={()=>setAngle(a=>(a+3)%4)}>↶ Girar</button><strong>{angle*90}°</strong><button disabled={blocked} aria-label="Girar rueda a la derecha" onClick={()=>setAngle(a=>(a+1)%4)}>Girar ↷</button></div>
    <button className="deduction-button" disabled={blocked} onClick={()=>submit(angle)}>Confirmar rueda</button></div>;
}

export function StarArchive({puzzle,blocked,submit}){
  const path=Array.from({length:4},(_,i)=>(puzzle.seed+i*5)%6),done=path.slice(0,puzzle.step);
  return <div className="scenario-task"><p>Reconstruye la ruta del observatorio. Sigue las estrellas del manifiesto.</p>
    <ol className="scenario-sequence" aria-label="Ruta de estrellas">{path.map((n,i)=><li key={i} className={i<puzzle.step?"is-done":i===puzzle.step?"is-current":""}>{n+1}</li>)}</ol>
    <div className="scenario-starboard"><svg viewBox="0 0 300 210" aria-hidden="true"><rect width="300" height="210" rx="16" fill="#122e41"/>{done.length>1&&<polyline points={done.map(n=>stars[n].join(",")).join(" ")} fill="none" stroke="#efd18c" strokeWidth="3"/>}</svg>
      {stars.map(([x,y],i)=><button key={i} disabled={blocked} style={{left:`${x/3}%`,top:`${y/2.1}%`}} aria-label={`Estrella ${i+1}`} onClick={()=>submit(i)}><span aria-hidden="true">✦</span><strong>{i+1}</strong></button>)}
    </div><small>Puedes tocar una estrella o seleccionarla con Tab y Enter.</small></div>;
}

export function SeedArchive({puzzle,blocked,submit}){
  return <div className="scenario-task"><p>Activa el semillero indicado para conservar las semillas del jardín.</p>
    <strong className="scenario-target">Semillero {puzzle.target+1}</strong>
    <div className="scenario-seedbeds">{[0,1,2].map(n=><button key={n} disabled={blocked} onClick={()=>submit(n)} aria-label={`Regar semillero ${n+1}`}>
      <svg viewBox="0 0 100 120" aria-hidden="true"><path d="M18 77H82L73 113H27Z" fill="#9f7761" stroke="#d5bd93" strokeWidth="3"/><ellipse cx="50" cy="78" rx="32" ry="9" fill="#544c3e"/><path d="M50 77V34M50 59Q18 65 24 39Q48 38 50 59M50 46Q82 50 80 23Q56 25 50 46" fill="#7dab7a" stroke="#c0d5a0" strokeWidth="3"/><path d="M72 5Q92 29 73 31Q55 29 72 5" fill="#9fd3e1"/></svg>
      <strong>{n+1}</strong><span>Regar</span></button>)}</div><small>Identificación por número, además de color.</small></div>;
}
