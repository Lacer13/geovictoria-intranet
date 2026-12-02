import { useEffect, useId, useMemo, useState } from "react";
import WorkshopGuardian from "./WorkshopGuardian.jsx";
import { useReducedWorkshopMotion } from "./useReducedWorkshopMotion.js";
import { guardianMotion } from "./guardianMotion.js";
import { mapForGame, visionPolygon } from "./maps.js";
import { RoomMarkings, WorkshopFurniture } from "./WorkshopDecor.jsx";
import { MeetingTable } from "./WorkshopFurnishings.jsx";
import { pendingTaskTargets } from "./workshopTasks.js";
import { communicationsDown, repairTargets } from "./workshopSabotage.js";
import { useWorkshopFrame } from "./useWorkshopFrame.js";

const zones = [
  { x: 32, y: 32, w: 276, h: 252, color: "#525c8a", accent: "#b8c1f0", label: "LUCES", number: "01" },
  { x: 350, y: 32, w: 296, h: 207, color: "#3e6964", accent: "#a2e3c6", label: "ENERGÍA", number: "02" },
  { x: 690, y: 32, w: 278, h: 252, color: "#4c6487", accent: "#a6cdf3", label: "COMUNICACIONES", number: "03" },
  { x: 32, y: 332, w: 276, h: 276, color: "#775057", accent: "#f2b4b1", label: "REGALOS", number: "04" },
  { x: 350, y: 408, w: 296, h: 200, color: "#77623f", accent: "#e9ca8a", label: "ENVÍOS", number: "05" },
  { x: 690, y: 332, w: 278, h: 276, color: "#526573", accent: "#aed4df", label: "FARO", number: "06" },
];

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
  const map = mapForGame(game), STATIONS = map.stations, REACTORS = repairTargets(map,game.sabotage), WALLS = map.walls;
  const targets = communicationsDown(game) ? [] : pendingTaskTargets(map,game.self.tasks);
  const me = game.self, roster = game.roster, id = useId().replaceAll(":", ""), floor = `${id}-floor`, vision = `${id}-vision`, light = `${id}-light`, sight = `${id}-sight`, radial = `${id}-radial`;
  const [portraitCamera, setPortraitCamera] = useState(() => matchMedia("(max-width: 720px) and (orientation: portrait)").matches);
  useEffect(() => { const media = matchMedia("(max-width: 720px) and (orientation: portrait)"), change = () => setPortraitCamera(media.matches); media.addEventListener("change", change); return () => media.removeEventListener("change", change); }, []);
  const frame = useWorkshopFrame(game, { motion, readInput, round, ackSeq, practice, enabled, overview, portraitCamera, ambient:ambient&&!reduced });
  const width = overview ? map.width : portraitCamera ? 560 : 840, height = overview ? map.height : portraitCamera ? 420 : 560;
  const lit = game.vision >= Math.hypot(map.width, map.height);
  const playerX = me.x, playerY = me.y;
  const polygon = useMemo(()=>lit ? null : visionPolygon(map, { x: playerX, y: playerY }, game.vision), [map, playerX, playerY, game.vision, lit]);
  const x = Math.max(0, Math.min(map.width - width, me.x - width / 2)), y = Math.max(0, Math.min(map.height - height, me.y - height / 2));
  return <svg ref={frame.svg} className="deduction-map" viewBox={`${x} ${y} ${width} ${height}`} style={{ "--map-ratio": width / height }} role="img" aria-label={`Mapa ${map.name}. Consulta la vista general para localizar las salas y los pasillos.`}>
    <defs>
      <pattern id={floor} width={map.theme === "nebula" ? 48 : 32} height={map.theme === "nebula" ? 48 : 32} patternUnits="userSpaceOnUse">{map.theme === "nebula" ? <path d="M0 12H48M0 36H48M12 0V12M36 12V36M12 36V48" fill="none" stroke="#b6d3bb" strokeWidth="1" opacity=".13"/> : map.theme === "aurora" ? <path d="M8 0H24L32 16L24 32H8L0 16Z" fill="none" stroke="#bdb9e5" strokeWidth=".8" opacity=".16"/> : <path d="M32 0H0V32M4 4H8M24 28H28" fill="none" stroke="#b7cfdf" strokeWidth=".7" opacity=".16"/>}</pattern>
      <radialGradient id={light}><stop stopColor="#ecda9e" stopOpacity=".16"/><stop offset="1" stopColor="#ecda9e" stopOpacity="0"/></radialGradient>
      <radialGradient id={sight}><stop offset=".84" stopColor="black"/><stop offset="1" stopColor="white"/></radialGradient>
      <mask ref={node => { frame.fog.current[0]=node; }} id={vision} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}><rect width={map.width} height={map.height} fill="white"/>{lit ? <rect width={map.width} height={map.height} fill="black"/> : <polygon ref={frame.vision} points={polygon} fill="black"/>}</mask>
      <mask ref={node => { frame.fog.current[1]=node; }} id={radial} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}><rect width={map.width} height={map.height} fill="white"/><circle ref={frame.sight} cx={me.x} cy={me.y} r={game.vision} fill={`url(#${sight})`}/></mask>
      <clipPath id={`${id}-visible`}>{lit ? <rect width={map.width} height={map.height}/> : <polygon ref={frame.clip} points={polygon}/>}</clipPath>
      <clipPath id={`${id}-confirmed`}>{lit ? <rect width={map.width} height={map.height}/> : <polygon points={polygon}/>}</clipPath>
    </defs>
    <rect width={map.width} height={map.height} fill={map.theme === "nebula" ? "#09251f" : "#091b2d"}/>
    {map.floors.map((r,i)=><g key={i} aria-hidden="true"><rect x={r.x} y={r.y} width={r.w} height={r.h} fill={map.theme === "nebula" ? "#264b43" : map.theme === "aurora" ? "#343a59" : "#273e51"}/><rect x={r.x} y={r.y} width={r.w} height={r.h} fill={`url(#${floor})`}/></g>)}
    {(map.zones.length ? map.zones : zones).map(zone => <g key={zone.number} aria-hidden="true"><rect x={zone.x+8} y={zone.y+8} width={zone.w-16} height={zone.h-16} rx="16" fill={zone.color} fillOpacity=".5"/><path d={`M${zone.x+24} ${zone.y+20}h${zone.w-48}`} stroke={zone.accent} strokeOpacity=".7" strokeWidth="4"/><text x={zone.x+24} y={zone.y+46} fontSize="18" fontWeight="700" letterSpacing="2" fill={zone.accent}>{zone.number} · {zone.label}</text></g>)}
    {map.zones.map(zone => <RoomMarkings key={zone.id} zone={zone} theme={map.theme}/>)}
    {map.corridors?.map((r,i)=><path key={i} d={r.w>r.h ? `M${r.x+30} ${r.y+r.h/2}h${r.w-60}` : `M${r.x+r.w/2} ${r.y+30}v${r.h-60}`} stroke="#c3d9bb" strokeWidth="2" strokeOpacity=".2" strokeDasharray="8 16" aria-hidden="true"/>)}
    {STATIONS.map(station => { const task = me.tasks.find(t => t.id === station.id), active = targets.some(t=>t.id===station.id); return <g key={station.id} transform={`translate(${station.x},${station.y})`} className={!communicationsDown(game) && pinned === station.id ? "is-pinned" : ""}>
      <ellipse cy="10" rx="90" ry="80" fill={`url(#${light})`} aria-hidden="true"/>
      {pinned === station.id && <ellipse cy="8" rx="70" ry="61" fill="none" stroke="#ffe3a2" strokeWidth="3" strokeDasharray="6 5"/>}
      <StationArt id={station.id} active={active} done={task?.done}/>
      <rect x="-70" y="46" width="140" height="24" rx="8" fill="#122738" fillOpacity=".9"/>
      <text y="63" textAnchor="middle" fontSize="15" fontWeight="600" fill={task?.done ? "#bee8b4" : "#e4e8df"}>{station.area}</text>
    </g>; })}
    {WALLS.map((wall, i) => <g key={i} aria-hidden="true"><rect x={wall.x + 5} y={wall.y + 7} width={wall.w} height={wall.h} rx="5" fill="#07151d" fillOpacity=".6"/><rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} rx="5" fill="#637d89"/><path d={`M${wall.x + 3} ${wall.y + 4}v${wall.h - 8}`} stroke="#b4c9c5" strokeOpacity=".6" strokeWidth="3"/></g>)}

    <MeetingTable meeting={map.meeting} theme={map.theme}/>
    {map.doors?.map(door=><g key={door.id} aria-hidden="true"><rect x={door.x} y={door.y} width={door.w} height={door.h} fill={game.closedDoors?.includes(door.id)?"#aa6655":"#d6c59b"} opacity={game.closedDoors?.includes(door.id)?1:.35}/>{game.closedDoors?.includes(door.id)&&<text x={door.x+door.w/2} y={door.y-12} textAnchor="middle" fontSize="13" fill="#ffd3a5">Paso cerrado · {game.sabotage?.remaining}s</text>}</g>)}
    {game.sabotage && REACTORS.map(r => <g key={r.id}>{pinned === r.id && <circle cx={r.x} cy={r.y} r="37" fill="none" stroke="#ffe3a2" strokeWidth="3" strokeDasharray="6 5"/>}<circle cx={r.x} cy={r.y} r="25" fill={game.sabotage.repaired.includes(r.id) ? "#4b9968" : "#ac424e"} stroke="#f2d4a5" strokeWidth="3"/><text x={r.x} y={r.y + 7} textAnchor="middle" fontSize="22" fill="white">{game.sabotage.repaired.includes(r.id) ? "✓" : "!"}</text></g>)}
    <rect ref={node => { frame.fog.current[2]=node; }} x={x} y={y} width={width} height={height} fill="#06121dfd" mask={`url(#${vision})`} pointerEvents="none"/>
    <rect ref={node => { frame.fog.current[3]=node; }} x={x} y={y} width={width} height={height} fill="#06121df0" mask={`url(#${radial})`} pointerEvents="none"/>
    {map.obstacles?.map((item,i) => <WorkshopFurniture key={i} item={item} theme={map.theme} registry={frame.ambient}/>)}
    <g clipPath={`url(#${id}-confirmed)`}><g clipPath={`url(#${id}-visible)`}>
    {game.bodies.map(b => { const owner = roster.find(p => p.id === b.id); return <g key={b.id}><circle cx={b.x} cy={b.y} r="23" fill="#422d40" stroke={owner.color} strokeWidth="3"/><text x={b.x} y={b.y + 7} textAnchor="middle" fill="#f5d7a6" fontSize="22">!</text><text x={b.x} y={b.y + 42} textAnchor="middle" fill="#efdcbd" fontSize="15">Señal perdida</text></g>; })}
    {game.players.map(p => { const member = roster.find(m => m.id === p.id); return <g key={p.id} ref={node => { if (node) frame.actors.current.set(p.id,node); else frame.actors.current.delete(p.id); }} className={`deduction-actor ${p.moving ? "is-moving" : ""} ${!p.alive ? "is-ghost" : ""}`} transform={`translate(${p.x},${p.y})`}>
      <ellipse cy="23" rx="27" ry="11" fill="#0005"/>
      <circle r="27" fill="none" stroke={member.color} strokeWidth={p.id === me.id ? 4 : 2}/>
      <WorkshopGuardian character={member.character} motion={guardianMotion(p, events, game.time || 0)} reduced={reduced} facing={p.facing} size={84} register={frame.register} playerId={p.id}/>
      <text y="44" textAnchor="middle" fill={member.color} fontSize="16" fontWeight="700" stroke="#0b2b25" strokeWidth="4" paintOrder="stroke">{member.name}{p.id === me.id ? " · tú" : ""}</text>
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
