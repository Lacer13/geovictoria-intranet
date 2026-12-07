import { memo } from "react";

// Low partitions use the original collision geometry. Furniture has its own art
// and is not painted a second time as a solid wall or black column.
export const WorkshopWalls=memo(function WorkshopWalls({map}){
  const palette=map.theme==="aurora"?["#c2d3d7","#819da8","#e5efeb"]:map.theme==="nebula"?["#bfd3ac","#789b7d","#e4ecc5"]:["#d4c19b","#aa8e66","#f5e4bc"];
  return <g className="workshop-low-walls" aria-hidden="true" pointerEvents="none">{map.walls.filter(w=>!w.kind&&!w.id).map((w,i)=><g key={i}>
    <rect x={w.x+2} y={w.y+3} width={w.w} height={w.h} rx="3" fill="#294b40" opacity=".22"/>
    <rect x={w.x} y={w.y} width={w.w} height={w.h} rx="3" fill={palette[1]} stroke={palette[1]} strokeWidth="1"/>
    <rect x={w.x+1} y={w.y} width={Math.max(2,w.w-2)} height={Math.max(2,w.h-3)} rx="2" fill={palette[0]}/>
    <path d={`M${w.x+2} ${w.y+2}H${w.x+w.w-2}`} stroke={palette[2]} strokeWidth="2" strokeLinecap="round"/>
  </g>)}</g>;
});
