// All raised objects stay inside the solid furniture already shared with the server.
// Room markings are painted on the floor and never add invisible collisions.
export function RoomMarkings({ zone, theme }) {
  const x = zone.x + zone.w / 2, y = zone.y + zone.h / 2;
  return <g aria-hidden="true" pointerEvents="none">
    <rect x={zone.x+20} y={zone.y+64} width={zone.w-40} height={zone.h-88} rx="12" fill="none" stroke={zone.accent} strokeOpacity=".18" strokeWidth="2"/>
    <path d={`M${zone.x+32} ${zone.y+zone.h-38}h44m-22-8v16M${zone.x+zone.w-76} ${zone.y+zone.h-38}h44m-22-8v16`} stroke={zone.accent} strokeOpacity=".4" strokeWidth="3"/>
    <circle cx={x} cy={y} r="83" fill="none" stroke={zone.accent} strokeOpacity=".14" strokeWidth="2" strokeDasharray="4 10"/>
    {theme === "aurora" ? <g fill="none" stroke={zone.accent} strokeOpacity=".35"><circle cx={zone.x+62} cy={zone.y+zone.h-86} r="27"/><ellipse cx={zone.x+62} cy={zone.y+zone.h-86} rx="40" ry="12" transform={`rotate(-25 ${zone.x+62} ${zone.y+zone.h-86})`}/><path d={`M${zone.x+96} ${zone.y+zone.h-105}l6-10m-3 5h-7`} strokeWidth="3"/></g>
      : theme === "nebula" ? <g fill="none" stroke={zone.accent} strokeWidth="3" strokeOpacity=".35"><path d={`M${zone.x+60} ${zone.y+zone.h-62}v-46m0 24q-36-4-28-27q29-5 28 27m0-8q32-4 27-28q-29-1-27 28`}/></g>
      : <g stroke={zone.accent} strokeOpacity=".3" strokeWidth="3" fill="none"><path d={`M${zone.x+36} ${zone.y+zone.h-70}h48v-28h25m-61 28v-18`}/><circle cx={zone.x+109} cy={zone.y+zone.h-98} r="5"/><circle cx={zone.x+48} cy={zone.y+zone.h-88} r="4"/></g>}
  </g>;
}

export { WorkshopFurniture } from "./WorkshopFurnishings.jsx";
