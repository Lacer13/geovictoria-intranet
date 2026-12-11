import { useState, useEffect } from "react";
import WorkshopCameraFeed from "./WorkshopCameraFeed.jsx";
import { CameraFixture } from "./WorkshopScenery.jsx";
import { BookOpen, DoorOpen, ScanLine, X } from "lucide-react";
import { DeductionOverlay } from "./controls.jsx";
import { discoveryGuide, nearestDiscovery, DISCOVERY } from "./workshopDiscovery.js";
import { mapForGame } from "./maps.js";
import { communicationsDown } from "./workshopSabotage.js";
import "./workshopDiscovery.css";

export function DiscoveryAction({game,act,disabled=false}) {
  const target=nearestDiscovery(game),d=game.discovery;
  if(!target||!d)return null;
  const console=target.kind==="console", Icon=console?ScanLine:BookOpen;
  const range=Math.hypot(target.x-game.self.x,target.y-game.self.y)<=DISCOVERY.range;
  const allowed=target.kind!=="books"||game.self.role==="infiltrator";
  const cooldown=console?d.inspectIn:d.travelIn;
  const title=console?"Ver cámaras · G":target.kind==="belt"?"Usar cinta":"Abrir estantería";
  const hint=!allowed?"Solo el infiltrado puede abrirlo":!range?"Acércate un poco más":console&&communicationsDown(game)?"Repara las comunicaciones":cooldown?`Recarga · ${cooldown} s`:console?"Pulsa G o toca aquí":`${mapForGame(game).discovery.passages.find(t=>t.id===target.target)?.area} · G`;
  return <button className="discovery-context" disabled={disabled||!allowed||!range||!!cooldown||console&&communicationsDown(game)} onClick={()=>act(console?"inspect":"passage",{id:target.id})}><Icon size={19}/><span>{title}<small>{hint}</small></span></button>;
}

export function DiscoveryInspection({game,act,connected=true,practice=false}) {
  const inspection=game.discovery?.inspection,map=mapForGame(game);
  const [tab,setTab]=useState("cameras");
  const inspecting=!!inspection;
  useEffect(()=>setTab("cameras"),[inspecting]);
  if(!inspection)return null;
  const close=()=>act("closeInspection");
  const gate=game.discovery.gate;
  return <DeductionOverlay label="Consola de investigación" onClose={close}><section className="discovery-panel">
    <header><div><span className="deduction-eyebrow">{map.name} · Información limitada</span><h2>{inspection.mode==="cameras"?"Cámaras del mapa":"Sensores de ocupación"}</h2></div><button className="discovery-close" onClick={close} aria-label="Cerrar consola"><X size={20}/></button></header>
    <p>La ronda continúa. Tu guardián permanece en la consola. <strong>{inspection.remaining} s</strong></p>
    {practice&&<p className="discovery-note">Práctica individual: estás solo. En una sala verás únicamente lo que registren estos sensores o cámaras.</p>}
    {!inspection.offline&&<div className="camera-view-tabs" role="group" aria-label="Tipo de consulta"><button aria-pressed={tab==="cameras"} onClick={()=>setTab("cameras")}>Cámaras · {inspection.feeds?.length||0} salas</button><button aria-pressed={tab==="sensors"} onClick={()=>setTab("sensors")}>Sensores · Sin nombres</button></div>}
    {inspection.offline?<div className="discovery-offline" role="status"><ScanLine size={30}/><h3>Sin comunicaciones</h3><p>La consola no recibe información. Repara la antena para recuperar la señal.</p></div>:tab==="sensors"?<div className="discovery-sensors">{inspection.rooms.map(room=><article key={room.id}><ScanLine size={24}/><h3>{room.name}</h3><strong>{room.count}</strong><span>{room.count===1?"persona activa":"personas activas"}</span></article>)}</div>:<div className="discovery-cameras">{inspection.feeds.map(feed=><WorkshopCameraFeed key={feed.id} feed={feed} map={map}/>)}</div>}
    {map.discovery.gateId&&game.self.role==="infiltrator"&&<div className="discovery-gate"><DoorOpen size={24}/><div><h3>Compuerta del invernadero</h3><p>{gate.remaining?`Galería este cerrada · abre en ${gate.remaining} s`:"Cierra la galería este 10 segundos. Siempre queda otra ruta."}</p><button className="deduction-button" disabled={!connected||inspection.offline||inspection.gateBusy||gate.cooldown>0||!!gate.remaining} onClick={()=>act("gardenGate")}>{gate.remaining?"Compuerta cerrada":inspection.gateBusy?"Hay alguien en el paso":gate.cooldown?`Recarga · ${gate.cooldown} s`:"Cerrar compuerta 10 s"}</button></div></div>}
    <p className="discovery-note">Los sensores no identifican personas. Solo las salas señalizadas tienen cámara; las paredes y la iluminación limitan lo que se ve. El piloto rojo indica que alguien observa.</p><button className="deduction-button secondary" onClick={close}>Volver al recorrido</button>
  </section></DeductionOverlay>;
}

export function DiscoveryTravel({game}) {
  const travel=game.discovery?.travel;
  return travel?<div className="discovery-travel" role="status"><BookOpen size={30}/><strong>{travel.kind==="belt"?"Cinta en marcha":"Abriendo el pasadizo…"}</strong><span>Destino: {travel.destination}</span><progress max={1.2} value={1.2-travel.remaining} aria-label="Recorriendo el pasadizo"/></div>:null;
}

export function DiscoveryHelp({game,onClose,onVisit}) {
  const map=mapForGame(game);
  return <DeductionOverlay label="Secretos y herramientas del mapa" onClose={onClose}><section className="discovery-panel"><header><div><span className="deduction-eyebrow">Explora y descubre</span><h2>Secretos de {map.name}</h2></div><button className="discovery-close" onClick={onClose} aria-label="Cerrar guía del mapa"><X size={20}/></button></header><p>{onVisit?"En práctica puedes acercarte directamente a cada mecanismo para probarlo.":"Busca estos mecanismos en el escenario. Acércate y usa el botón contextual o la tecla G."}</p><div className="discovery-guide">{discoveryGuide(map).map(item=><article key={item.id}><h3>{item.title}</h3><p>{item.text}</p>{onVisit&&<button className="deduction-button secondary" onClick={()=>onVisit(item.target,item.infiltratorOnly?"infiltrator":null)}>{item.infiltratorOnly?"Ensayar como infiltrado: ":"Probar "}{item.title}</button>}</article>)}</div><p className="discovery-note">Solo el infiltrado puede usar las estanterías secretas y cerrar la compuerta. Cámaras, sensores y cinta de traslado están disponibles para ambos roles.</p><button className="deduction-button" onClick={onClose}>Volver al mapa</button></section></DeductionOverlay>;
}

export function DiscoveryMapArt({game}) {
  const map=mapForGame(game),features=map.discovery;
  if(!features)return null;
  const opened=id=>game.discovery?.effects?.some(e=>e.id===id);
  return <g className="discovery-map-art" aria-hidden="true">
    {features.cameras.map(c=><CameraFixture key={c.id} camera={c} active={game.discovery?.cameraSignals?.some(s=>s.id===c.id&&s.active)}/>)}
    <g transform={`translate(${features.terminal.x},${features.terminal.y})`}>{game.mode!=="pursuit"&&<><circle r="54" fill="none" stroke="#f6d895" strokeWidth={game.self&&Math.hypot(game.self.x-features.terminal.x,game.self.y-features.terminal.y)<=72?5:2} strokeDasharray="6 6"/>{game.self&&Math.hypot(game.self.x-features.terminal.x,game.self.y-features.terminal.y)<=110&&<text y="-65" textAnchor="middle" fill="#fff1be" stroke="#173932" strokeWidth="5" paintOrder="stroke" fontSize="18">G · Ver cámaras</text>}</>}<ellipse cy="25" rx="34" ry="10" fill="#0005"/><path d="M-34 22V-25L-25-36H25L34-25V22Z" fill="#294d49" stroke="#d3c293" strokeWidth="3"/><rect x="-25" y="-27" width="50" height="32" rx="4" fill="#8cd9bf"/><path d="M-17-10H-5L0-21L8-3L13-10H20" stroke="#225d4a" strokeWidth="3" fill="none"/><path d="M-21 13H20" stroke="#efd29b" strokeWidth="5"/><text y="52" textAnchor="middle" fill="#e9d9a9" fontSize="14">{features.terminal.mode==="cameras"?"Cámaras":"Sensores"}</text></g>
    {features.passages.map(t=><g key={t.id} transform={`translate(${t.x},${t.y})`}><ellipse cy="29" rx="40" ry="12" fill="#0005"/>{t.kind==="books"?<><rect x="-35" y="-40" width="70" height="65" rx="5" fill="#0c2528"/><g className={`discovery-bookcase ${opened(t.id)?"is-open":""}`}><rect x="-35" y="-40" width="70" height="65" rx="5" fill="#9b704c" stroke="#e1c394" strokeWidth="3"/>{[-20,0,20].map((y,i)=><g key={y}><path d={`M-30 ${y+3}H30`} stroke="#543d34" strokeWidth="4"/>{[-24,-11,2,15].map((x,j)=><rect key={x} x={x} y={y-13} width="9" height="15" rx="1" fill={["#8bc6b0","#e4ae80","#b5a8d1","#e8d49e"][(i+j)%4]}/>)}</g>)}<circle cx="28" cy="-7" r="3" fill="#fff1b0"/></g></>:<><rect x="-43" y="-29" width="86" height="55" rx="10" fill="#425758" stroke="#d5b17b" strokeWidth="3"/>{[-26,-13,0,13,26].map(x=><path key={x} d={`M${x} -22V19`} stroke="#a5bab1" strokeWidth="5"/>)}<path d="M-12-4H13M5-12L14-4L5 4" stroke="#ffe2a3" strokeWidth="4" fill="none"/>{opened(t.id)&&<circle r="33" fill="none" stroke="#c3ecbf" strokeWidth="4"/>}</>}<text y="53" textAnchor="middle" fill="#eee0bd" fontSize="14">{t.kind==="books"?"Estantería":"Cinta"}</text></g>)}
  </g>;
}
