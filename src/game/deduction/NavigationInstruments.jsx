import { useEffect, useRef, useState } from "react";
import { Check, Radio, RotateCcw, RotateCw } from "lucide-react";
import { beaconDirection, signalWave } from "./taskManipulation.js";

function InstrumentSteps({puzzle,label}){
  return <ol className="instrument-steps" aria-label={label}>{Array.from({length:puzzle.total},(_,n)=><li key={n} className={n<puzzle.step?"is-done":n===puzzle.step?"is-current":""}>{n<puzzle.step?<Check size={15}/>:n+1}<span>{n<puzzle.step?"Confirmado":n===puzzle.step?"En ajuste":"Pendiente"}</span></li>)}</ol>;
}

export function SignalTuner({puzzle,blocked,submit}){
  const [level,setLevel]=useState(0);
  useEffect(()=>setLevel(0),[puzzle.attempt,puzzle.step]);
  const aligned=level===puzzle.target,frequency=n=>900+n*5;
  return <div className={`navigation-instrument signal-tuner ${aligned?"is-aligned":""}`}>
    <p>Sintoniza <strong>{frequency(puzzle.target)} MHz</strong>. Las dos ondas coinciden al encontrar la señal.</p>
    <InstrumentSteps puzzle={puzzle} label="Canales de comunicaciones"/>
    <div className="radio-console">
      <div className="radio-display"><div className="radio-display-header"><span><Radio size={16}/>CANAL {puzzle.step+1}</span><strong>{frequency(level)} <small>MHz</small></strong></div>
        <svg viewBox="0 0 320 108" aria-hidden="true"><path d="M0 27H320M0 54H320M0 81H320M40 0V108M120 0V108M200 0V108M280 0V108" stroke="#91bda1" strokeOpacity=".15"/><polyline className="radio-reference-wave" points={signalWave(puzzle.target)}/><polyline className="radio-current-wave" points={signalWave(level)}/></svg>
        <div className="radio-legend"><span>┄ Objetivo</span><span>━ Tu señal</span></div>
      </div>
      <label className="radio-tuning-rail"><span>Frecuencia de la antena</span><input aria-label="Frecuencia de la antena" type="range" min="0" max="10" step="1" value={level} disabled={blocked} onChange={e=>setLevel(Number(e.target.value))}/><span className="radio-scale"><span>900</span><span>925</span><span>950 MHz</span></span></label>
      <div className="instrument-readout" role="status"><span className="radio-reception" aria-hidden="true">{[0,1,2,3,4].map(n=><i key={n} className={n<5-Math.min(5,Math.abs(level-puzzle.target))?"is-lit":""} style={{height:8+n*4}}/>)}</span>{aligned?"Señal encontrada · confirma el canal":`Objetivo ${frequency(puzzle.target)} MHz · ajusta la frecuencia`}</div>
    </div>
    <div className="instrument-controls"><button disabled={blocked||level===0} onClick={()=>setLevel(v=>v-1)} aria-label="Bajar frecuencia 5 MHz">− 5 MHz</button><button disabled={blocked||level===10} onClick={()=>setLevel(v=>v+1)} aria-label="Subir frecuencia 5 MHz">+ 5 MHz</button></div>
    <button className="deduction-button" disabled={blocked} onClick={()=>submit(level)}>Confirmar canal</button>
    <small>Arrastra el sintonizador, usa las flechas del teclado o los botones − y +. No necesitas mantener el pulso.</small>
  </div>;
}

export function BeaconOptics({puzzle,blocked,submit}){
  const [direction,setDirection]=useState(0),dial=useRef(null),pointer=useRef(null);
  useEffect(()=>{setDirection(0);pointer.current=null;},[puzzle.attempt,puzzle.step]);
  const aligned=direction===puzzle.target;
  const turn=e=>{if(blocked)return;const value=beaconDirection({x:e.clientX,y:e.clientY},dial.current.getBoundingClientRect());if(value!==null)setDirection(value);};
  const start=e=>{if(blocked||e.button!==0)return;e.preventDefault();pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);turn(e);};
  const end=e=>{if(pointer.current!==e.pointerId)return;pointer.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);};
  return <div className={`navigation-instrument beacon-optics ${aligned?"is-aligned":""}`}>
    <p>Dirige la luz hacia <strong>{puzzle.target*45}°</strong>, la baliza marcada con un rombo. Gira el haz o toca una dirección.</p>
    <InstrumentSteps puzzle={puzzle} label="Balizas del faro"/>
    <div className="beacon-housing"><div ref={dial} className="beacon-optic-dial">
      <svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="139" fill="#1c3941" stroke="#809e9c" strokeWidth="3"/><circle cx="150" cy="150" r="94" fill="#122f39" stroke="#6a9992" strokeDasharray="3 7"/>
        <g transform={`rotate(${direction*45} 150 150)`}><path d="M150 150L115 67Q150 51 185 67Z" fill={aligned?"#afdfb5":"#f2d08a"} opacity=".32"/><path d="M150 135V63" stroke={aligned?"#d6f2c5":"#ffe2a2"} strokeWidth="4"/><path d="M142 72L150 61L158 72" fill="none" stroke="#fff0bf" strokeWidth="3"/></g>
        <circle cx="150" cy="150" r="32" fill="#66878a" stroke="#c7d6bd" strokeWidth="4"/><circle cx="150" cy="150" r="19" fill="#d9c58d"/><path d="M141 154L150 137L159 154Z" fill="#4b685e"/>
      </svg>
      <div className="beacon-drag-surface" aria-hidden="true" onPointerDown={start} onPointerMove={e=>{if(pointer.current===e.pointerId)turn(e);}} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
      {Array.from({length:8},(_,n)=>{const angle=n*Math.PI/4;return <button key={n} className={`beacon-direction ${n===puzzle.target?"is-target":""}`} style={{left:`${50+40*Math.sin(angle)}%`,top:`${50-40*Math.cos(angle)}%`}} disabled={blocked} aria-pressed={direction===n} aria-label={`Orientar a ${n*45} grados${n===puzzle.target?", objetivo":""}`} onClick={()=>setDirection(n)}>{n===puzzle.target&&<span aria-hidden="true">◆</span>}{n*45}°</button>;})}
    </div><output className="instrument-readout" aria-live="polite">Haz {direction*45}° · {aligned?"Baliza alineada":"Busca el rombo"}</output></div>
    <div className="instrument-controls"><button disabled={blocked} onClick={()=>setDirection(v=>(v+7)%8)} aria-label="Girar faro a la izquierda"><RotateCcw size={17}/>45°</button><button disabled={blocked} onClick={()=>setDirection(v=>(v+1)%8)} aria-label="Girar faro a la derecha">45°<RotateCw size={17}/></button></div>
    <button className="deduction-button" disabled={blocked} onClick={()=>submit(direction)}>Confirmar baliza</button>
    <small>Puedes arrastrar el interior del dial o usar Tab y Enter en las direcciones. Solo cuenta al confirmar.</small>
  </div>;
}
