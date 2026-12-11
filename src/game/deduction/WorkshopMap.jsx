import { useEffect, useId, useMemo, useState } from "react";
import WorkshopGuardian from "./WorkshopGuardian.jsx";
import WorkshopDisconnectedGuardian from "./WorkshopDisconnectedGuardian.jsx";
import { useReducedWorkshopMotion } from "./useReducedWorkshopMotion.js";
import { guardianMotion } from "./guardianMotion.js";
import { mapForGame, visionPolygon } from "./maps.js";
import { WorkshopFurniture } from "./WorkshopDecor.jsx";
import { MeetingTable } from "./WorkshopFurnishings.jsx";
import { stationTaskState } from "./workshopTasks.js";
import { workshopInteraction } from "./orientation.js";
import { communicationsDown, repairTargets } from "./workshopSabotage.js";
import { useWorkshopFrame } from "./useWorkshopFrame.js";
import { FloorMaterials, WorkshopFloor } from "./WorkshopFloor.jsx";
import { workshopCamera } from "./camera.js";
import { WorkshopWalls } from "./WorkshopWalls.jsx";
import { DiscoveryMapArt } from "./WorkshopDiscovery.jsx";

function StationArt({ id, active, done }) {
  const glow = done ? "#abdfac" : active ? "#f5d78c" : "#a5bcb9";
  return <g aria-hidden="true">
    <ellipse cx="0" cy="35" rx="55" ry="12" fill="#061b2760"/>
    <path d="M-46-26H46V29L34 39H-46Z" fill="#172f40" stroke="#abc5ca" strokeOpacity=".45" strokeWidth="2"/>
    <path d="M46-26L56-36V19L46 29Z" fill="#102330"/>
    <path d="M-46-26L-36-36H56L46-26Z" fill="#577887"/>
    <rect x="-37" y="-20" width="74" height="39" rx="7" fill="#0d2632" stroke={glow} strokeWidth="2"/>
    {id === "luces" && <g stroke={glow} fill={glow}><path d="M-25-10V0M0-10V0M25-10V0"/><circle cx="-25" cy="7" r="6"/><circle cy="7" r="6"/><circle cx="25" cy="7" r="6"/></g>}
    {id === "energia" && <g fill="none" stroke={glow} strokeWidth="3"><rect x="-23" y="-12" width="46" height="24" rx="4"/><path d="M-8 0H8M0-7V7M26-5V5"/></g>}
    {id === "antena" && <g stroke={glow} strokeWidth="2" fill="none"><circle cy="5" r="5"/><path d="M-16-4Q0-23 16-4M-25-12Q0-38 25-12M0 10V17"/></g>}
    {id === "regalos" && <g stroke={glow} strokeWidth="2" fill="#774555"><rect x="-20" y="-10" width="40" height="28" rx="2"/><path d="M0-10V18M-20-2H20M0-10C-26-34-24 0 0-10C26-34 24 0 0-10" fill="none"/></g>}
    {id === "envios" && <g stroke={glow} strokeWidth="2" fill="none"><path d="M-25-12H4V12H-25ZM4-3H17L25 5V12H4"/><circle cx="-16" cy="14" r="5"/><circle cx="16" cy="14" r="5"/></g>}
    {id === "faro" && <g stroke={glow} strokeWidth="2" fill="none"><path d="M-13 17L-8-8H8L13 17ZM-14-8V-19H14V-8ZM-18-19L0-29L18-19M-19-13H-30M19-13H30"/><path d="M-7 5H7"/></g>}
    {id === "archivo" && <g stroke={glow} strokeWidth="2" fill="none"><path d="M-26-13H2V16H-26ZM-20-5H-4M-20 2H-4M-20 9H-9M12 10H30V17H12ZM17 10V-2H25V10Z"/><circle cx="21" cy="-7" r="7"/></g>}
    <circle cx="-28" cy="29" r="3" fill={glow}/><path d="M-18 29H22" stroke="#62888c" strokeWidth="3"/>
    {done && <g><circle cx="44" cy="-30" r="14" fill="#b7e3af"/><path d="M37-30L42-25L51-35" stroke="#193f32" strokeWidth="3" fill="none"/></g>}
  </g>;
}

export default function WorkshopMap({ game, pinned, overview = false, motion, readInput, round, ackSeq, practice = false, enabled = true, ambient = true }) {
  const reduced = useReducedWorkshopMotion();
  const events = game.signalEvents || [];
  const map = mapForGame(game), STATIONS = map.stations, REACTORS = repairTargets(map,game.sabotage);
  const interaction=workshopInteraction(game,pinned,enabled);
  const me = game.self, roster = game.roster, id = useId().replaceAll(":", ""), floor = `${id}-floor`, vision = `${id}-vision`, light = `${id}-light`, sight = `${id}-sight`, radial = `${id}-radial`;
  const [portraitCamera, setPortraitCamera] = useState(() => matchMedia("(max-width: 720px) and (orientation: portrait)").matches);
  useEffect(() => { const media = matchMedia("(max-width: 720px) and (orientation: portrait)"), change = () => setPortraitCamera(media.matches); media.addEventListener("change", change); return () => media.removeEventListener("change", change); }, []);
  const [viewport,setViewport]=useState(null);
  const frame = useWorkshopFrame(game, { motion, readInput, round, ackSeq, practice, enabled, overview, portraitCamera, ambient:ambient&&!reduced, viewport });
  useEffect(()=>{const node=frame.svg.current?.parentElement;if(!node)return;const observer=new ResizeObserver(([entry])=>setViewport({width:entry.contentRect.width,height:entry.contentRect.height}));observer.observe(node);return()=>observer.disconnect();},[frame.svg]);
  const {width,height}=workshopCamera(map,{overview,portraitCamera,viewport});
  const lit = game.vision >= Math.hypot(map.width, map.height);
  const playerX = me.x, playerY = me.y;
  const polygon = useMemo(()=>lit ? null : visionPolygon(map, { x: playerX, y: playerY }, game.vision), [map, playerX, playerY, game.vision, lit]);
  const x = Math.max(0, Math.min(map.width - width, me.x - width / 2)), y = Math.max(0, Math.min(map.height - height, me.y - height / 2));
  return <svg ref={frame.svg} className="deduction-map" viewBox={`${x} ${y} ${width} ${height}`} style={{ "--map-ratio": width / height }} role="img" aria-label={`Mapa ${map.name}. Consulta la vista general para localizar las salas y los pasillos.`}>
    <defs>
      <FloorMaterials id={floor}/>
      <filter id={`${id}-soft-fog`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
      <radialGradient id={light}><stop stopColor="#ecda9e" stopOpacity=".16"/><stop offset="1" stopColor="#ecda9e" stopOpacity="0"/></radialGradient>
      <radialGradient id={sight}><stop offset=".84" stopColor="black"/><stop offset="1" stopColor="white"/></radialGradient>
      <mask ref={node => { frame.fog.current[0]=node; }} id={vision} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}><rect width={map.width} height={map.height} fill="white"/>{lit ? <rect width={map.width} height={map.height} fill="black"/> : <polygon ref={frame.vision} points={polygon} fill="black" filter={`url(#${id}-soft-fog)`}/>}</mask>
      <mask ref={node => { frame.fog.current[1]=node; }} id={radial} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}><rect width={map.width} height={map.height} fill="white"/><circle ref={frame.sight} cx={me.x} cy={me.y} r={game.vision} fill={`url(#${sight})`}/></mask>
      <clipPath id={`${id}-visible`}>{lit ? <rect width={map.width} height={map.height}/> : <polygon ref={frame.clip} points={polygon}/>}</clipPath>
      <clipPath id={`${id}-confirmed`}>{lit ? <rect width={map.width} height={map.height}/> : <polygon points={polygon}/>}</clipPath>
    </defs>
    <WorkshopFloor map={map} id={floor}/>
    {STATIONS.map(station => { const down=communicationsDown(game),status=stationTaskState(map,me.tasks,station.id),active=!down&&status.active,done=!down&&status.done,near=interaction?.kind==="task"&&interaction.target.id===station.id,bench=station.workbench; return <g key={station.id} data-station={station.id} transform={`translate(${station.x},${station.y})`} className={!down && pinned === station.id ? "is-pinned" : ""}>
      <ellipse cy="10" rx="90" ry="80" fill={`url(#${light})`} aria-hidden="true"/>
      {pinned === station.id && <ellipse cy="8" rx="70" ry="61" fill="none" stroke="#ffe3a2" strokeWidth="3" strokeDasharray="6 5"/>}
      {bench?<>
        {active&&<rect x={bench.x-station.x-4} y={bench.y-station.y-4} width={bench.w+8} height={bench.h+8} rx="9" fill="none" stroke={near?"#fff0b9":"#f5d78c"} strokeWidth={near?4:2} strokeDasharray={near?undefined:"5 5"}/>}
        <circle r={near?24:19} fill={done?"#32644f":near?"#f2d08b":"#203c40"} stroke={done?"#b7dfb3":active?"#f5d78c":"#8ca9a2"} strokeWidth="2"/>
        <text y="7" textAnchor="middle" fill={near?"#233d35":"#f0e7ca"} fontSize="21" fontWeight="700">{done?"✓":near?"E":active?"!":"·"}</text>
      </>:<StationArt id={station.id} active={active} done={done}/>}
      <rect x="-70" y="46" width="140" height="24" rx="8" fill="#122738" fillOpacity=".9"/>
      <text y="63" textAnchor="middle" fontSize="15" fontWeight="600" fill={done ? "#bee8b4" : "#e4e8df"}>{near?"Usar · E":station.area}</text>
    </g>; })}
    <WorkshopWalls map={map}/>

    <MeetingTable meeting={map.meeting} theme={map.theme}/>
    {map.doors?.map(door=>{const garden=game.discovery?.gate?.closedIds.includes(door.id),closed=game.closedDoors?.includes(door.id)||garden;return <g key={door.id} aria-hidden="true"><rect x={door.x} y={door.y} width={door.w} height={door.h} fill={closed?"#aa6655":"#d6c59b"} opacity={closed?1:.35}/>{closed&&<text x={door.x+door.w/2} y={door.y-12} textAnchor="middle" fontSize="13" fill="#ffd3a5">Paso cerrado · {garden?game.discovery.gate.remaining:game.sabotage?.remaining}s</text>}</g>;})}
    {game.sabotage && REACTORS.map(r => <g key={r.id}>{pinned === r.id && <circle cx={r.x} cy={r.y} r="37" fill="none" stroke="#ffe3a2" strokeWidth="3" strokeDasharray="6 5"/>}<circle cx={r.x} cy={r.y} r="25" fill={game.sabotage.repaired.includes(r.id) ? "#4b9968" : "#ac424e"} stroke="#f2d4a5" strokeWidth="3"/><text x={r.x} y={r.y + 7} textAnchor="middle" fontSize="22" fill="white">{game.sabotage.repaired.includes(r.id) ? "✓" : "!"}</text></g>)}
    {map.obstacles?.map((item,i) => <WorkshopFurniture key={i} item={item} theme={map.theme} registry={frame.ambient}/>)}
    <rect ref={node => { frame.fog.current[2]=node; }} x={x} y={y} width={width} height={height} fill="#29483e" opacity=".46" mask={`url(#${vision})`} pointerEvents="none"/>
    <rect ref={node => { frame.fog.current[3]=node; }} x={x} y={y} width={width} height={height} fill="#29483e" opacity=".24" mask={`url(#${radial})`} pointerEvents="none"/>
    <g clipPath={`url(#${id}-confirmed)`}><g clipPath={`url(#${id}-visible)`}>
    <DiscoveryMapArt game={game}/>
    {game.bodies.map(b => { const owner = roster.find(p => p.id === b.id); return <g key={b.id} transform={`translate(${b.x},${b.y})`}><WorkshopDisconnectedGuardian character={owner?.character} color={owner?.color} name={owner?.name}/></g>; })}
    {game.players.map(p => { const member = roster.find(m => m.id === p.id); return <g key={p.id} ref={node => { if (node) frame.actors.current.set(p.id,node); else frame.actors.current.delete(p.id); }} className={`deduction-actor ${p.moving ? "is-moving" : ""} ${!p.alive ? "is-ghost" : ""}`} transform={`translate(${p.x},${p.y})`}>
      <ellipse cy="23" rx="27" ry="11" fill="#0005"/>
      {game.mode==="pursuit"&&member.role==="infiltrator"&&<g className="workshop-pursuer-mark"><circle r="38" fill="none" stroke="#ffc4a5" strokeWidth="3" strokeDasharray="7 5"/><path d="M-8-60L0-72L8-60Z" fill="#ffc4a5"/><text y="-80" textAnchor="middle" fill="#ffe6c8" fontSize="13" fontWeight="700">Perseguidor</text></g>}
      <circle r="27" fill="none" stroke={member.color} strokeWidth={p.id === me.id ? 4 : 2}/>
      <WorkshopGuardian character={member.character} motion={guardianMotion(p, events, game.time || 0)} reduced={reduced} facing={p.facing} size={84} register={frame.register} playerId={p.id}/>
      <text y="44" textAnchor="middle" fill={member.color} fontSize="16" fontWeight="700" stroke="#0b2b25" strokeWidth="4" paintOrder="stroke">{p.id===me.id&&game.bodies.some(b=>Math.hypot(p.x-b.x,p.y-b.y)<165)?"":`${member.name}${p.id===me.id?" · tú":""}`}</text>
    </g>; })}
    {events.map(event => <g key={event.id} className="signal-map-effect" aria-hidden="true">
      <path d={`M${event.actorX} ${event.actorY}L${event.x} ${event.y}`} stroke="#edb296" strokeWidth="5" strokeDasharray="5 7"/>
      <g transform={`translate(${event.x},${event.y})`}>
        <circle className="signal-map-ring" r="36" fill="none" stroke="#a8dfe5" strokeWidth="3"/>
        {!game.players.some(p => p.id === event.target) && <g className="signal-event-victim"><WorkshopGuardian character={roster.find(p => p.id === event.target)?.character} motion={guardianMotion({ id:event.target },[event])} reduced={reduced} size={84}/></g>}
      </g>
    </g>)}
    </g></g>
  </svg>;
}
