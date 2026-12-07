import { useEffect, useRef, useState } from "react";
import { Check, Hand, PackageCheck, Zap } from "lucide-react";
import { TASK_SYMBOLS as symbols, TASK_COLORS as colors, WIRE_ORDER, completedWires, dropTarget, dragPoint } from "./taskManipulation.js";

function targetsIn(nodes){return nodes.filter(Boolean).map(n=>({...n.getBoundingClientRect().toJSON(),value:Number(n.dataset.drop)}));}

export function WireBoard({puzzle,blocked,submit}){
  const root=useRef(null),ends=useRef([]),pointer=useRef(null),dragged=useRef(false);
  const [selected,setSelected]=useState(null),[drag,setDrag]=useState(null),[hint,setHint]=useState("");
  const complete=completedWires(puzzle);
  useEffect(()=>{setSelected(null);setDrag(null);setHint("");pointer.current=null;dragged.current=false;},[puzzle.attempt,puzzle.step]);
  const choose=i=>{if(blocked||dragged.current){dragged.current=false;return;}setSelected(i);setHint(i===puzzle.target?"Ahora elige el mismo símbolo a la derecha.":"Conecta primero el símbolo indicado en la ficha.");};
  const start=(e,i)=>{if(blocked||complete.includes(i)||e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pointer.current={id:e.pointerId,source:i,x:e.clientX,y:e.clientY};dragged.current=false;setSelected(i);setDrag(dragPoint({x:e.clientX,y:e.clientY},root.current.getBoundingClientRect()));};
  const move=e=>{const p=pointer.current;if(p?.id!==e.pointerId)return;dragged.current||=Math.hypot(e.clientX-p.x,e.clientY-p.y)>5;setDrag(dragPoint({x:e.clientX,y:e.clientY},root.current.getBoundingClientRect()));};
  const end=(e,cancelled=false)=>{const p=pointer.current;if(p?.id!==e.pointerId)return;pointer.current=null;setDrag(null);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(cancelled)return;
    const target=dropTarget({x:e.clientX,y:e.clientY},targetsIn(ends.current));
    if(target!==null&&p.source===puzzle.target)submit(target);
    else if(dragged.current)setHint(target===null?"Suelta el cable sobre un terminal de la derecha.":"Conecta primero el símbolo indicado en la ficha.");
  };
  return <div className="mission-wire-puzzle"><p>Conecta <strong style={{color:colors[puzzle.target]}}>{symbols[puzzle.target]}</strong> con su pareja. Arrastra el cable o selecciona ambos extremos.</p>
    <div className="mission-wire-board" ref={root}>
      <svg viewBox="0 0 100 224" preserveAspectRatio="none" aria-hidden="true">{complete.map(n=><path key={n} d={`M0 ${n*56+28} C43 ${n*56+28} 57 ${WIRE_ORDER.indexOf(n)*56+28} 100 ${WIRE_ORDER.indexOf(n)*56+28}`} stroke={colors[n]} vectorEffect="non-scaling-stroke"/>)}{drag&&selected!==null&&<path className="wire-in-hand" d={`M0 ${selected*56+28} C40 ${selected*56+28} ${drag.x-20} ${drag.y} ${drag.x} ${drag.y}`} stroke={colors[selected]} vectorEffect="non-scaling-stroke"/>}</svg>
      <div className="wire-terminals">{symbols.map((s,i)=><button key={s} className={complete.includes(i)?"is-connected":""} style={{"--wire-color":colors[i]}} disabled={blocked||complete.includes(i)} aria-pressed={selected===i} aria-label={`Terminal izquierdo ${s}${complete.includes(i)?" conectado":""}`} onClick={()=>choose(i)} onPointerDown={e=>start(e,i)} onPointerMove={move} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}>{s}{complete.includes(i)&&<Check size={12}/>}</button>)}</div>
      <div className="wire-terminals">{WIRE_ORDER.map(i=><button key={i} ref={n=>{ends.current[i]=n;}} data-drop={i} style={{"--wire-color":colors[i]}} className={complete.includes(i)?"is-connected":""} disabled={blocked||complete.includes(i)} aria-label={`Terminal derecho ${symbols[i]}${complete.includes(i)?" conectado":""}`} onClick={()=>{if(selected===puzzle.target)submit(i);else setHint("Primero selecciona el cable indicado a la izquierda.");}}>{symbols[i]}{complete.includes(i)&&<Check size={12}/>}</button>)}</div>
    </div><small className="mission-control-hint" role="status">{hint||"Cada conexión queda encendida al confirmarse."}</small>
  </div>;
}

function ParcelArt({symbol,color}){
  const surfaces=color==="#9bcae7"?["#b9d6e4","#779fae","#4c7288"]:color==="#edca83"?["#e8b5b7","#bf7d88","#96596a"]:["#cab8e0","#9a82b7","#6e5b8d"];
  return <svg viewBox="0 0 150 130" aria-hidden="true">
    <ellipse cx="78" cy="115" rx="53" ry="9" fill="#102b2440"/>
    <path d="M25 42L82 62V114L25 94Z" fill={surfaces[1]} stroke="#755a45" strokeWidth="1.2"/>
    <path d="M82 62L130 40V92L82 114Z" fill={surfaces[2]} stroke="#755a45" strokeWidth="1.2"/>
    <path d="M25 42L73 20L130 40L82 62Z" fill={surfaces[0]} stroke="#f8ddb0" strokeWidth="1.2"/>
    <path d="M25 47L82 67L130 45" fill="none" stroke="#77583e" strokeOpacity=".55" strokeWidth="2"/>
    <path d="M50 51L58 54V106L50 103Z" fill="#f4d58f"/>
    <path d="M103 53L111 49V101L103 105Z" fill="#e5bb70"/>
    <path d="M98 29L106 32L58 54L50 51ZM52 29L45 33L103 53L111 49Z" fill="#ffe8b2" stroke="#edcd90" strokeWidth=".8"/>
    <path d="M54 54V104M107 54V101" stroke="#fff0be" strokeWidth="1.4" strokeOpacity=".6"/>
    <ellipse cx="78" cy="43" rx="25" ry="6" fill="#7c5c3c" fillOpacity=".2"/>
    <g transform="translate(78,40)">
      <path d="M-2 0L-15 12L-13 4L-20 6L-8-3ZM2 0L17 11L14 3L21 5L8-3Z" fill="#e7bd72" stroke="#f9dc9a" strokeWidth=".9"/>
      <path d="M0 0C-6-18-30-17-24-5C-20 2-8 3 0 0Z" fill="#f4cf83" stroke="#ffebba" strokeWidth="1.7"/>
      <path d="M0 0C7-18 30-16 25-4C21 2 9 3 0 0Z" fill="#f4cf83" stroke="#ffebba" strokeWidth="1.7"/>
      <path d="M-4-2Q-14-10-23-7M4-2Q15-11 24-6" stroke="#b9894e" strokeWidth="1.2" fill="none"/>
      <ellipse cy="-1" rx="5.5" ry="4.5" fill="#ffe7a6" stroke="#c49a59" strokeWidth="1"/>
      <path d="M-2-3Q0-4 3-2" stroke="#fff5ce" strokeWidth="1.4" fill="none"/>
    </g>
    <path d="M30 63L45 68V89L30 84Z" fill="#fff0d5" stroke="#e4cda9" strokeWidth=".8"/>
    <text x="37.5" y="80" fontSize="14" fontWeight="700" textAnchor="middle" fill="#254637" transform="rotate(18 37.5 80)">{symbol}</text>
  </svg>;
}

export function GiftSorter({puzzle,blocked,submit}){
  const bins=useRef([]),pointer=useRef(null),dragged=useRef(false);
  const [selected,setSelected]=useState(false),[drag,setDrag]=useState(null),[hint,setHint]=useState("");
  useEffect(()=>{setSelected(false);setDrag(null);setHint("");pointer.current=null;dragged.current=false;},[puzzle.attempt,puzzle.step]);
  const start=e=>{if(blocked||e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY};dragged.current=false;setSelected(true);};
  const move=e=>{const p=pointer.current;if(p?.id!==e.pointerId)return;dragged.current||=Math.hypot(e.clientX-p.x,e.clientY-p.y)>5;if(dragged.current)setDrag({x:e.clientX,y:e.clientY});};
  const end=(e,cancelled=false)=>{const p=pointer.current;if(p?.id!==e.pointerId)return;pointer.current=null;setDrag(null);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(cancelled){setSelected(false);return;}const target=dropTarget({x:e.clientX,y:e.clientY},targetsIn(bins.current));if(target!==null)submit(target);else if(dragged.current)setHint("Suelta el paquete dentro de uno de los contenedores.");};
  return <div className="mission-gift-puzzle"><p>Lleva el paquete <strong>{symbols[puzzle.target]}</strong> a su contenedor. Puedes arrastrarlo o seleccionarlo y tocar el destino.</p>
    <div className="gift-worktop"><span className="gift-worktop-label"><Hand size={15}/>Mesa de embalaje</span><button className="gift-to-sort" disabled={blocked} aria-label={`Seleccionar paquete ${symbols[puzzle.target]}`} aria-pressed={selected} onClick={()=>{if(dragged.current){dragged.current=false;return;}setSelected(true);setHint("Elige el contenedor con el mismo símbolo.");}} onPointerDown={start} onPointerMove={move} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}><ParcelArt symbol={symbols[puzzle.target]} color={colors[puzzle.target]}/></button><span className="gift-shipping-count"><PackageCheck size={16}/>{puzzle.step}/{puzzle.total} clasificados</span></div>
    <div className="mission-gift-bins">{symbols.slice(0,3).map((symbol,i)=><button ref={n=>{bins.current[i]=n;}} data-drop={i} style={{"--bin-color":colors[i]}} key={symbol} disabled={blocked} onClick={()=>{if(selected)submit(i);else setHint("Selecciona primero el paquete de la mesa.");}} aria-label={`Contenedor ${symbol}`}><span>{symbol}</span><small>Contenedor</small></button>)}</div>
    {drag&&<div className="gift-drag-preview" style={{left:drag.x,top:drag.y}} aria-hidden="true"><ParcelArt symbol={symbols[puzzle.target]} color={colors[puzzle.target]}/></div>}
    <small className="mission-control-hint" role="status">{hint||"Los símbolos también distinguen los destinos sin depender del color."}</small>
  </div>;
}

export function PowerRegulator({puzzle,blocked,submit}){
  const [level,setLevel]=useState(0);
  useEffect(()=>setLevel(0),[puzzle.attempt,puzzle.step]);
  const aligned=level===puzzle.target;
  return <div className="mission-power-puzzle"><p>Mueve la palanca hasta el <strong>nivel {puzzle.target}</strong>. Después fija el regulador.</p>
    <div className="power-machine"><div className="power-cells" aria-label="Reguladores del generador">{[0,1,2].map((n)=><div key={n} className={n<puzzle.step?"is-powered":n===puzzle.step?"is-current":""}><Zap size={19}/><span>{n<puzzle.step?<Check size={22}/>:n+1}</span><small>{n<puzzle.step?"Estable":n===puzzle.step?"Ajustando":"En espera"}</small></div>)}</div>
      <div className="power-control"><div className={`power-lever ${aligned?"is-aligned":""}`}>
        <div className="power-lever-track"><span className="power-target-mark" style={{bottom:`${puzzle.target/5*100}%`}}/><span className="power-lever-handle" style={{bottom:`${level/5*100}%`}}/><input type="range" aria-label="Nivel del regulador" min="0" max="5" step="1" value={level} disabled={blocked} onChange={e=>setLevel(Number(e.target.value))}/></div>
        <div className="power-scale">{[5,4,3,2,1,0].map(n=><span key={n} className={n===puzzle.target?"is-target":""}>{n}{n===puzzle.target&&<span>Objetivo</span>}</span>)}</div>
      </div><output aria-live="polite">Nivel {level}<small>{aligned?"Listo para fijar":"Mueve la palanca hasta la marca"}</small></output></div>
    </div><div className="task-adjust"><button disabled={blocked||level===0} onClick={()=>setLevel(v=>v-1)} aria-label="Reducir ajuste">−</button><button disabled={blocked||level===5} onClick={()=>setLevel(v=>v+1)} aria-label="Aumentar ajuste">+</button></div><button className="deduction-button" disabled={blocked} onClick={()=>submit(level)}>Fijar regulador</button>
  </div>;
}
