import { memo } from "react";
import { roomVisual } from "./workshopVisuals.js";
import { RoomDressing } from "./WorkshopScenery.jsx";

export const RoomSurface = memo(function RoomSurface({zone,theme,id}) {
  const style=roomVisual(zone.id),material=theme==="aurora"?"tile":style.material;
  return <g>
    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} fill={style.color}/>
    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} fill={`url(#${id}-${material})`}/>
    <rect x={zone.x+17} y={zone.y+17} width={zone.w-34} height={zone.h-34} rx="12" fill="none" stroke={style.accent} strokeWidth="4" strokeOpacity=".3"/>
    <rect x={zone.x+24} y={zone.y+23} width={Math.min(zone.w-48,zone.label.length*10+38)} height="31" rx="8" fill={style.accent}/>
    <text x={zone.x+40} y={zone.y+45} fontSize="17" fontWeight="700" fill="#fff6e4">{zone.label}</text>
    <rect x={zone.x+zone.w/2-84} y={zone.y+zone.h/2-70} width="168" height="144" rx="28" fill={style.accent} fillOpacity=".13"/>
    <path d={`M${zone.x+zone.w/2-60} ${zone.y+zone.h/2+61}h120`} stroke={style.accent} strokeOpacity=".3" strokeWidth="3"/>
  </g>;
});

export function FloorMaterials({ id }) {
  return <>
    <pattern id={`${id}-wood`} width="160" height="64" patternUnits="userSpaceOnUse">
      <path d="M0 0H160M0 32H160M0 64H160M54 0V32M122 32V64" fill="none" stroke="#765744" strokeOpacity=".3" strokeWidth="2"/>
      <path d="M0 3H160M0 35H160" stroke="#ffe4bb" strokeOpacity=".25" strokeWidth="2"/>
      <path d="M10 17Q30 12 46 17M70 49Q91 44 110 49M80 14H128M8 48H37" stroke="#805d45" strokeOpacity=".12" fill="none" strokeWidth="2"/>
    </pattern>
    <pattern id={`${id}-tile`} width="112" height="112" patternUnits="userSpaceOnUse">
      <path d="M0 0H112V112H0Z" fill="none" stroke="#48635f" strokeOpacity=".22" strokeWidth="3"/>
      <path d="M4 108V4H108" fill="none" stroke="#f7eedb" strokeOpacity=".25" strokeWidth="2"/>
      <path d="M52 0L56 4L60 0M0 52L4 56L0 60" fill="#435958" fillOpacity=".2"/>
    </pattern>
    <pattern id={`${id}-walkway`} width="96" height="96" patternUnits="userSpaceOnUse">
      <path d="M0 0H96V96H0Z" stroke="#314f4b" strokeOpacity=".3" strokeWidth="2" fill="none"/>
      <path d="M4 92V4H92" stroke="#d3dcc1" strokeOpacity=".15" fill="none" strokeWidth="2"/>
    </pattern>
  </>;
}

export const WorkshopFloor = memo(function WorkshopFloor({ map, id }) {
  const corridor = map.theme === "nebula" ? "#7f9d86" : map.theme === "aurora" ? "#8b9e9e" : "#8b9c8c";
  return <g aria-hidden="true" pointerEvents="none">
    <rect width={map.width} height={map.height} fill={map.theme==="aurora"?"#677e88":map.theme==="nebula"?"#72907a":"#748879"}/>
    {map.floors.map((r,i)=><g key={i}><rect x={r.x} y={r.y} width={r.w} height={r.h} fill={corridor}/><rect x={r.x} y={r.y} width={r.w} height={r.h} fill={`url(#${id}-walkway)`}/></g>)}
    {map.zones.map(zone=><g key={zone.id}><RoomSurface zone={zone} theme={map.theme} id={id}/><RoomDressing zone={zone} theme={map.theme}/></g>)}
    <g transform={`translate(${map.meeting.x},${map.meeting.y})`}>
      <circle r="115" fill="#c49b6d" stroke="#f4d8a2" strokeWidth="6"/>
      <circle r="103" fill={`url(#${id}-wood)`}/>
      <circle r="88" fill="none" stroke="#755a43" strokeWidth="2" strokeOpacity=".35"/>
      {[0,90,180,270].map(angle=><path key={angle} transform={`rotate(${angle})`} d="M-5-109L0-115L5-109L0-103Z" fill="#f5dfa9"/>)}
    </g>
  </g>;
});

export function MapPreview({ map }) {
  return <svg viewBox={`0 0 ${map.width} ${map.height}`} aria-hidden="true" className="workshop-map-preview">
    {map.floors.map((r,i)=><rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx="10" fill="#768e80"/>)}
    {map.zones.map(zone=><rect key={zone.id} x={zone.x+6} y={zone.y+6} width={zone.w-12} height={zone.h-12} rx="24" fill={roomVisual(zone.id).color} stroke={roomVisual(zone.id).pale} strokeWidth="8"/>)}
    <circle cx={map.meeting.x} cy={map.meeting.y} r="85" fill="#dfbd83" stroke="#ffe3ab" strokeWidth="10"/>
  </svg>;
}
