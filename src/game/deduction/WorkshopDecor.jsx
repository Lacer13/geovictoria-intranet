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

export function WorkshopFurniture({ item, theme }) {
  const { x, y, w, h } = item;
  return <g transform={`translate(${x},${y})`} aria-hidden="true" pointerEvents="none">
    <rect x="3" y="5" width={w} height={h} rx="6" fill="#06141d" fillOpacity=".55"/>
    <rect width={w} height={h} rx="5" fill={theme === "nebula" ? "#567c65" : theme === "aurora" ? "#686989" : "#697b8b"} stroke="#b2cac1" strokeWidth="2"/>
    <path d={`M3 ${h-10}h${w-6}`} stroke="#0e2837" strokeWidth="6"/>
    {theme === "nebula" ? <g><rect x="7" y="6" width={w-14} height={h-20} rx="5" fill="#253f32"/>{[18,40,62].map((cx,i) => <g key={cx} transform={`translate(${cx},16)`}><path d="M0 9V-5" stroke="#bbd785" strokeWidth="2"/><ellipse cx="-4" cy={i%2 ? -1 : -4} rx="7" ry="4" transform="rotate(30)" fill="#85b986"/><ellipse cx="5" cy="-3" rx="7" ry="4" transform="rotate(-25)" fill="#bad891"/></g>)}</g>
      : theme === "aurora" ? <g><rect x="7" y="5" width={w-14} height={h-18} rx="4" fill="#172d4b" stroke="#a5c7dd"/>{[16,34,52,66].map((cx,i) => <circle key={cx} cx={cx} cy={11+i%2*9} r={i%2 ? 2 : 3} fill="#c2d7ed"/>)}<path d="M16 12L34 20L52 12L66 20" stroke="#839fd8" fill="none" strokeWidth="1"/></g>
      : <g><rect x="7" y="5" width="29" height={h-18} rx="3" fill="#102e39" stroke="#8ba9b6"/><path d="M12 20l5-7l5 5l7-8" fill="none" stroke="#b5debe" strokeWidth="2"/>{[45,56,67].map(cx => <g key={cx}><path d={`M${cx} 7v15`} stroke="#1a3542" strokeWidth="4"/><circle cx={cx} cy="14" r="3" fill="#e2c98d"/></g>)}</g>}
    <circle cx={w-7} cy={h-5} r="2" fill="#c9e0b2"/>
  </g>;
}
