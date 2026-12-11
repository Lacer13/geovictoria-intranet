import "./workshopInteractions.css";
import { useEffect, useState } from "react";
import { Cable, FileCheck2, Gift, Radio, Telescope, Truck, X, Zap } from "lucide-react";
import { WireBoard, GiftSorter, PowerRegulator } from "./VisualTaskControls.jsx";
import { roomVisual } from "./workshopVisuals.js";

import { GearArchive, StarArchive, SeedArchive } from "./ScenarioTasks.jsx";

const symbols = ["▲", "●", "◆", "★"];
const titles = { gears:"Sincroniza el archivador de Boreal",stars:"Traza la constelación de Aurora",seeds:"Conserva las semillas de Nébula", wires: "Reconecta los circuitos", sort: "Clasifica los regalos", power: "Equilibra la energía", sequence: "Prepara la ruta de envíos", signal: "Sintoniza la antena", align: "Alinea el faro", stamp: "Verifica los registros del archivo" };
export default function TaskPanel({ puzzle, station, send, close, exit, connected = true }) {
  const [value, setValue] = useState(0), [pending, setPending] = useState(false), [settling,setSettling]=useState(true);
  useEffect(() => { setValue(0); setPending(false); setSettling(true); const timer=setTimeout(()=>setSettling(false),180);return()=>clearTimeout(timer); }, [puzzle.attempt,puzzle.step, puzzle.feedback]);
  useEffect(() => { if (pending) { const timer=setTimeout(()=>setPending(false),1200); return ()=>clearTimeout(timer); } }, [pending]);
  const submit = answer => { if (!pending && !settling && connected) { setPending(true); send({ attempt:puzzle.attempt,step:puzzle.step,value:answer }); } };
  const seed = (puzzle.target - puzzle.step * 3 + 400) % 4, blocked = pending || settling || !connected;
  const Icon=({wires:Cable,sort:Gift,power:Zap,sequence:Truck,signal:Radio,align:Telescope,stamp:FileCheck2})[puzzle.type]||Zap,visual=roomVisual(station?.id||puzzle.station);
  return <section className={`task-panel task-kind-${puzzle.type}`} style={{"--mission-accent":visual.accent,"--mission-pale":visual.pale}} aria-labelledby="task-panel-title">
    <header><div className="task-panel-header"><span className="task-panel-icon"><Icon size={25}/></span><div><span className="deduction-eyebrow">{station?.area||station?.name||"Taller"} · Misión interactiva</span><h2 id="task-panel-title">{titles[puzzle.type]}</h2></div><button className="task-panel-close" aria-label="Cerrar misión y volver al mapa" disabled={!connected} onClick={close}><X size={19}/></button></div><div className="task-panel-progress"><progress value={puzzle.step} max={puzzle.total} aria-label="Progreso de la misión"/><span>Paso {puzzle.step+1} de {puzzle.total}</span></div></header>
    {puzzle.type === "gears" && <GearArchive key={`${puzzle.attempt}:${puzzle.step}`} puzzle={puzzle} blocked={blocked} submit={submit}/>}
    {puzzle.type === "stars" && <StarArchive puzzle={puzzle} blocked={blocked} submit={submit}/>}
    {puzzle.type === "seeds" && <SeedArchive puzzle={puzzle} blocked={blocked} submit={submit}/>}
    {puzzle.type === "wires" && <WireBoard key={puzzle.attempt} puzzle={puzzle} blocked={blocked} submit={submit}/>}
    {puzzle.type === "sort" && <GiftSorter key={puzzle.attempt} puzzle={puzzle} blocked={blocked} submit={submit}/>}
    {puzzle.type === "power" && <PowerRegulator key={puzzle.attempt} puzzle={puzzle} blocked={blocked} submit={submit}/>}
    {puzzle.type === "stamp" && <><p>Revisa el documento y aplica el sello que aparece en su ficha.</p><div className="task-document"><span>Registro del taller</span><strong aria-label={`Sello solicitado ${symbols[puzzle.target]}`}>{symbols[puzzle.target]}</strong><small>Sello solicitado</small></div><div className="task-bins">{symbols.map((s,i)=><button key={s} disabled={blocked} onClick={()=>submit(i)}>Aplicar sello {s}</button>)}</div></>}
    {puzzle.type === "sequence" && <><p>Despacha los pedidos siguiendo el manifiesto de izquierda a derecha.</p><ol className="task-manifest">{Array.from({length:4},(_,i)=><li key={i} className={i<puzzle.step?'is-done':i===puzzle.step?'is-current':''}>{((seed+i*3)%4)+1}</li>)}</ol><div className="task-bins">{[0,1,2,3].map(n=><button key={n} disabled={blocked} onClick={()=>submit(n)}>Pedido {n+1}</button>)}</div></>}
    {puzzle.type === "signal" && <><p>Busca la frecuencia {900+puzzle.target*5} MHz.</p><div className={`task-meter ${value===puzzle.target?'is-aligned':''}`}><span>{900+value*5} MHz</span><div style={{width:`${value/10*100}%`}}/></div><label>Frecuencia de la antena<input type="range" min="0" max={10} value={value} onChange={e=>setValue(Number(e.target.value))} disabled={blocked}/></label><div className="task-adjust"><button disabled={blocked||value===0} onClick={()=>setValue(v=>v-1)} aria-label="Reducir ajuste">−</button><button disabled={blocked||value===10} onClick={()=>setValue(v=>v+1)} aria-label="Aumentar ajuste">+</button></div><button className="deduction-button" disabled={blocked} onClick={()=>submit(value)}>Confirmar ajuste</button></>}
    {puzzle.type === "align" && <><p>Orienta el haz hacia la marca dorada. Usa los botones para girar.</p><div className="task-dial"><span className="task-dial-target" style={{transform:`rotate(${puzzle.target*45}deg)`}}>◆</span><span className="task-dial-beam" style={{transform:`rotate(${value*45}deg)`}}>↑</span></div><span className="task-dial-reading">Objetivo {puzzle.target*45}° · Haz {value*45}°</span><div className="task-adjust"><button disabled={blocked} onClick={()=>setValue(v=>(v+7)%8)} aria-label="Girar a la izquierda">↶</button><button disabled={blocked} onClick={()=>setValue(v=>(v+1)%8)} aria-label="Girar a la derecha">↷</button></div><button className="deduction-button" disabled={blocked} onClick={()=>submit(value)}>Confirmar orientación</button></>}
    <p className={`task-feedback ${puzzle.feedback==="¡Correcto!"?"is-success":""}`} role="status">{!connected ? "Reconectando… Tu respuesta se habilitará al volver." : pending ? "Comprobando…" : puzzle.feedback || "Puedes tomarte tu tiempo."}</p>{!connected && exit && <button className="deduction-text-button" onClick={exit}>Salir de esta sala</button>}
  </section>;
}
