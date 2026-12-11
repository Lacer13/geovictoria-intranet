import { Camera, Navigation, X } from "lucide-react";
import { DeductionOverlay } from "./controls.jsx";
import { mapForGame } from "./maps.js";
import { cameraConsoleStatus } from "./workshopDiscovery.js";

export function CameraConsoleButton({game,connected=true,blocked=false,onInfo,onUse}) {
  const status=cameraConsoleStatus(game,connected);
  if(!status.target)return null;
  return <button className={`camera-console-shortcut ${status.ready?"is-ready":""}`} disabled={blocked||!game.self.alive||game.phase!=="playing"} title={status.hint} onClick={()=>status.ready?onUse():onInfo()}><Camera size={17}/><span>{status.ready?"Ver cámaras · G":"Cámaras"}</span></button>;
}

export default function WorkshopCameraGuide({game,onClose,onGuide,onVisit}) {
  const map=mapForGame(game),features=map.discovery,status=cameraConsoleStatus(game);
  if(!features)return null;
  return <DeductionOverlay label="Dónde están y cómo usar las cámaras" onClose={onClose}><section className="discovery-panel camera-guide">
    <header><div><span className="deduction-eyebrow">{map.name} · Modo clásico</span><h2>Cámaras del mapa</h2></div><button className="discovery-close" aria-label="Cerrar guía de cámaras" onClick={onClose}><X size={20}/></button></header>
    <p>Se usan desde la <strong>consola de la plaza del equipo</strong>, a la derecha de la mesa central. Las cámaras de las salas solo indican qué zonas se vigilan.</p>
    <svg className="camera-guide-plan" viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-label="Consola en la plaza central y tres salas con cámaras">
      {map.floors.map((r,i)=><rect key={i} {...{x:r.x,y:r.y,width:r.w,height:r.h}} fill="#6b8b7e"/>)}
      {features.cameras.map(c=><g key={c.id}><circle cx={c.x} cy={c.y} r="60" fill="#213c41" stroke="#f4d79c" strokeWidth="8"/><text x={c.x} y={c.y+14} fontSize="40" fill="#ffe5b3" textAnchor="middle">{c.number}</text><text x={c.x} y={c.y+115} fontSize="42" fill="#fff1ce" textAnchor="middle">{c.name}</text></g>)}
      <circle cx={features.terminal.x} cy={features.terminal.y} r="65" fill="#f1d49a" stroke="#234744" strokeWidth="10"/><text x={features.terminal.x} y={features.terminal.y+18} fontSize="55" fill="#183c38" textAnchor="middle">G</text><text x={features.terminal.x} y={features.terminal.y+125} fontSize="44" fill="#ffe7ad" textAnchor="middle">Consola · Plaza</text>
    </svg>
    <ol className="camera-guide-steps"><li>Busca la consola marcada en el plano o activa la guía.</li><li>Acércate hasta que <strong>Ver cámaras</strong> se ilumine. En computadora pulsa <kbd>G</kbd>; en celular toca el botón.</li><li>Observa las tres salas o cambia a <strong>Sensores</strong>. Cierra la consola para volver a moverte.</li></ol>
    <p className="discovery-note">{features.cameras.map(c=>`CAM ${c.number}: ${c.name}`).join(" · ")}. Las paredes y la oscuridad limitan la imagen. El piloto rojo avisa cuando alguien observa. La ronda continúa: cada consulta dura 12 s y después hay 8 s de recarga.</p>
    <button className="deduction-button" disabled={!game.self.alive} onClick={onGuide}><Navigation size={17}/>Guiarme a la consola</button>
    {onVisit&&<button className="deduction-button secondary" onClick={()=>onVisit(features.terminal)}>Ir a consola para probar</button>}
    <p className="discovery-note">{status.hint}</p>
  </section></DeductionOverlay>;
}
