import { BookOpen, Camera, DoorOpen, ScanLine, X } from "lucide-react";
import { DeductionOverlay } from "./controls.jsx";
import { discoveryGuide, nearestDiscovery, DISCOVERY } from "./workshopDiscovery.js";
import { mapForGame } from "./maps.js";
import { communicationsDown } from "./workshopSabotage.js";
import { AREA_CHARACTERS } from "../roster.js";
import "./workshopDiscovery.css";

export function DiscoveryAction({game,act,disabled=false}) {
  const target=nearestDiscovery(game),d=game.discovery;
  if(!target||!d)return null;
  const console=target.kind==="console", Icon=console?ScanLine:BookOpen;
  const range=Math.hypot(target.x-game.self.x,target.y-game.self.y)<=DISCOVERY.range;
  const cooldown=console?d.inspectIn:d.travelIn;
  const title=console?"Investigar":target.kind==="belt"?"Usar cinta":"Abrir estantería";
  const hint=!range?"Acércate un poco más":console&&communicationsDown(game)?"Repara las comunicaciones":cooldown?`Recarga · ${cooldown} s`:console?"Consola al alcance · G":`${mapForGame(game).discovery.passages.find(t=>t.id===target.target)?.area} · G`;
  return <button className="discovery-context" disabled={disabled||!range||!!cooldown||console&&communicationsDown(game)} onClick={()=>act(console?"inspect":"passage",{id:target.id})}><Icon size={19}/><span>{title}<small>{hint}</small></span></button>;
}

export function DiscoveryInspection({game,act,connected=true,practice=false}) {
  const inspection=game.discovery?.inspection,map=mapForGame(game);
  if(!inspection)return null;
  const close=()=>act("closeInspection");
  const gate=game.discovery.gate;
  return <DeductionOverlay label="Consola de investigación" onClose={close}><section className="discovery-panel">
    <header><div><span className="deduction-eyebrow">{map.name} · Información limitada</span><h2>{inspection.mode==="cameras"?"Observatorio":"Sensores de ocupación"}</h2></div><button className="discovery-close" onClick={close} aria-label="Cerrar consola"><X size={20}/></button></header>
    <p>La ronda continúa. Tu guardián permanece en la consola. <strong>{inspection.remaining} s</strong></p>
    {practice&&<p className="discovery-note">Práctica individual: estás solo. En una sala verás únicamente lo que registren estos sensores o cámaras.</p>}
    {inspection.offline?<div className="discovery-offline" role="status"><ScanLine size={30}/><h3>Sin comunicaciones</h3><p>La consola no recibe información. Repara la antena para recuperar la señal.</p></div>:inspection.mode==="sensors"?<div className="discovery-sensors">{inspection.rooms.map(room=><article key={room.id}><ScanLine size={24}/><h3>{room.name}</h3><strong>{room.count}</strong><span>{room.count===1?"persona activa":"personas activas"}</span></article>)}</div>:<div className="discovery-cameras">{inspection.feeds.map(feed=><article key={feed.id}><h3><Camera size={16}/>{feed.name}<span>En directo</span></h3><svg viewBox={`${feed.x-feed.range} ${feed.y-feed.range} ${feed.range*2} ${feed.range*2}`} role="img" aria-label={`Cámara de ${feed.name}: ${feed.players.length} personas visibles`}>
      <rect x={feed.x-feed.range} y={feed.y-feed.range} width={feed.range*2} height={feed.range*2} fill="#102f2d"/>
      {map.floors.map((r,i)=><rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#466653"/>)}
      {map.walls.map((r,i)=><rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#c0b28a"/>)}
      {feed.bodies.map((b,i)=><g key={i}><circle cx={b.x} cy={b.y} r="15" fill="#e3ac7c"/><text x={b.x} y={b.y+7} textAnchor="middle" fill="#17292b" fontSize="22">!</text></g>)}
      {feed.players.map(p=><g key={p.id}><circle cx={p.x} cy={p.y} r="23" fill="#173e37" stroke={p.color} strokeWidth="3"/><image href={AREA_CHARACTERS.find(c=>c.id===p.character)?.thumbnail} x={p.x-24} y={p.y-32} width="48" height="48"/><text x={p.x} y={p.y+36} fontSize="19" fill="#fff5d9" textAnchor="middle" stroke="#102820" strokeWidth="4" paintOrder="stroke">{p.name}</text></g>)}
    </svg><p>{feed.players.length?`${feed.players.length} a la vista`:"Nadie a la vista"}{feed.bodies.length?" · Señal perdida detectada":""}</p></article>)}</div>}
    {map.discovery.gateId&&<div className="discovery-gate"><DoorOpen size={24}/><div><h3>Compuerta del invernadero</h3><p>{gate.remaining?`Galería este cerrada · abre en ${gate.remaining} s`:"Cierra la galería este 10 segundos. Siempre queda otra ruta."}</p><button className="deduction-button" disabled={!connected||inspection.offline||inspection.gateBusy||gate.cooldown>0||!!gate.remaining} onClick={()=>act("gardenGate")}>{gate.remaining?"Compuerta cerrada":inspection.gateBusy?"Hay alguien en el paso":gate.cooldown?`Recarga · ${gate.cooldown} s`:"Cerrar compuerta 10 s"}</button></div></div>}
    <p className="discovery-note">Los sensores no identifican personas. Las cámaras solo muestran su zona y respetan las paredes; no revelan roles.</p><button className="deduction-button secondary" onClick={close}>Volver al recorrido</button>
  </section></DeductionOverlay>;
}

export function DiscoveryTravel({game}) {
  const travel=game.discovery?.travel;
  return travel?<div className="discovery-travel" role="status"><BookOpen size={30}/><strong>{travel.kind==="belt"?"Cinta en marcha":"Abriendo el pasadizo…"}</strong><span>Destino: {travel.destination}</span><progress max={1.2} value={1.2-travel.remaining} aria-label="Recorriendo el pasadizo"/></div>:null;
}

export function DiscoveryHelp({game,onClose,onVisit}) {
  const map=mapForGame(game);
  return <DeductionOverlay label="Secretos y herramientas del mapa" onClose={onClose}><section className="discovery-panel"><header><div><span className="deduction-eyebrow">Explora y descubre</span><h2>Secretos de {map.name}</h2></div><button className="discovery-close" onClick={onClose} aria-label="Cerrar guía del mapa"><X size={20}/></button></header><p>{onVisit?"En práctica puedes acercarte directamente a cada mecanismo para probarlo.":"Busca estos mecanismos en el escenario. Acércate y usa el botón contextual o la tecla G."}</p><div className="discovery-guide">{discoveryGuide(map).map(item=><article key={item.id}><h3>{item.title}</h3><p>{item.text}</p>{onVisit&&<button className="deduction-button secondary" onClick={()=>onVisit(item.target)}>Probar {item.title}</button>}</article>)}</div><p className="discovery-note">Guardianes e infiltrado pueden usar las herramientas y pasadizos. Las estanterías tienen una recarga de 12 segundos y te dejan quieto mientras se abren.</p><button className="deduction-button" onClick={onClose}>Volver al mapa</button></section></DeductionOverlay>;
}

export function DiscoveryMapArt({game}) {
  const map=mapForGame(game),features=map.discovery;
  if(!features)return null;
  const opened=id=>game.discovery?.effects?.some(e=>e.id===id);
  return <g className="discovery-map-art" aria-hidden="true">
    <g transform={`translate(${features.terminal.x},${features.terminal.y})`}><ellipse cy="25" rx="34" ry="10" fill="#0005"/><path d="M-34 22V-25L-25-36H25L34-25V22Z" fill="#294d49" stroke="#d3c293" strokeWidth="3"/><rect x="-25" y="-27" width="50" height="32" rx="4" fill="#8cd9bf"/><path d="M-17-10H-5L0-21L8-3L13-10H20" stroke="#225d4a" strokeWidth="3" fill="none"/><path d="M-21 13H20" stroke="#efd29b" strokeWidth="5"/><text y="52" textAnchor="middle" fill="#e9d9a9" fontSize="14">{features.terminal.mode==="cameras"?"Cámaras":"Sensores"}</text></g>
    {features.passages.map(t=><g key={t.id} transform={`translate(${t.x},${t.y})`}><ellipse cy="29" rx="40" ry="12" fill="#0005"/>{t.kind==="books"?<><rect x="-35" y="-40" width="70" height="65" rx="5" fill="#0c2528"/><g className={`discovery-bookcase ${opened(t.id)?"is-open":""}`}><rect x="-35" y="-40" width="70" height="65" rx="5" fill="#9b704c" stroke="#e1c394" strokeWidth="3"/>{[-20,0,20].map((y,i)=><g key={y}><path d={`M-30 ${y+3}H30`} stroke="#543d34" strokeWidth="4"/>{[-24,-11,2,15].map((x,j)=><rect key={x} x={x} y={y-13} width="9" height="15" rx="1" fill={["#8bc6b0","#e4ae80","#b5a8d1","#e8d49e"][(i+j)%4]}/>)}</g>)}<circle cx="28" cy="-7" r="3" fill="#fff1b0"/></g></>:<><rect x="-43" y="-29" width="86" height="55" rx="10" fill="#425758" stroke="#d5b17b" strokeWidth="3"/>{[-26,-13,0,13,26].map(x=><path key={x} d={`M${x} -22V19`} stroke="#a5bab1" strokeWidth="5"/>)}<path d="M-12-4H13M5-12L14-4L5 4" stroke="#ffe2a3" strokeWidth="4" fill="none"/>{opened(t.id)&&<circle r="33" fill="none" stroke="#c3ecbf" strokeWidth="4"/>}</>}<text y="53" textAnchor="middle" fill="#eee0bd" fontSize="14">{t.kind==="books"?"Estantería":"Cinta"}</text></g>)}
  </g>;
}
