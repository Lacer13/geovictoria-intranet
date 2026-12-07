import { useId, useMemo } from "react";
import { Camera } from "lucide-react";
import { FloorMaterials, RoomSurface } from "./WorkshopFloor.jsx";
import { RoomDressing, CameraFixture } from "./WorkshopScenery.jsx";
import { WorkshopFurniture } from "./WorkshopFurnishings.jsx";
import { visionPolygon } from "./maps.js";
import { AREA_CHARACTERS } from "../roster.js";
import WorkshopDisconnectedGuardian from "./WorkshopDisconnectedGuardian.jsx";

export default function WorkshopCameraFeed({feed,map}) {
  const id=useId().replaceAll(":",""),zone=map.zones.find(z=>z.id===feed.id);
  const polygon=useMemo(()=>visionPolygon(map,{x:feed.x,y:feed.y},feed.range),[map,feed.x,feed.y,feed.range]);
  return <article><h3><Camera size={16}/>{feed.name}<span>CAM {feed.number} · En directo</span></h3>
    <svg viewBox={`${zone.x} ${zone.y} ${zone.w} ${zone.h}`} role="img" aria-label={`Cámara de ${feed.name}. Activos: ${feed.players.length}. Desconectados: ${feed.bodies.length}.`}>
      <defs><FloorMaterials id={id}/><mask id={`${id}-coverage`} maskUnits="userSpaceOnUse" x={zone.x} y={zone.y} width={zone.w} height={zone.h}><rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} fill="white"/><polygon points={polygon} fill="black"/></mask></defs>
      <RoomSurface zone={zone} theme={map.theme} id={id}/><RoomDressing zone={zone} theme={map.theme}/>
      {map.obstacles.filter(o=>o.room===zone.id).map((o,i)=><WorkshopFurniture key={i} item={o} theme={map.theme} staticView/>)}
      <CameraFixture camera={feed} active/>
      <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} fill="#29483e" opacity=".55" mask={`url(#${id}-coverage)`}/>
      {feed.bodies.map((b,i)=><g key={i} transform={`translate(${b.x},${b.y})`}><WorkshopDisconnectedGuardian character={b.character} color={b.color} compact/></g>)}
      {feed.players.map(p=><g key={p.id}><circle cx={p.x} cy={p.y} r="23" fill="#173e37" stroke={p.color} strokeWidth="3"/><image href={AREA_CHARACTERS.find(c=>c.id===p.character)?.thumbnail} x={p.x-24} y={p.y-32} width="48" height="48"/><text x={p.x} y={p.y+36} fontSize="19" fill="#fff5d9" textAnchor="middle" stroke="#102820" strokeWidth="4" paintOrder="stroke">{p.name}</text></g>)}
    </svg><p>{feed.players.length?`${feed.players.length} activos a la vista`:"Sin personas activas a la vista"}{feed.bodies.length?` · ${feed.bodies.length} ${feed.bodies.length===1?"personaje desconectado":"personajes desconectados"}`:""}</p>
  </article>;
}
