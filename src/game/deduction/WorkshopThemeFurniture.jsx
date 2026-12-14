import { memo } from "react";

// All relief and motion stays inside the existing 78×44 solid cabinet.
// Uses the parent's visibility/pause/reduced-motion gate; no extra display loop.
export const WorkshopThemeFurniture = memo(function WorkshopThemeFurniture({theme,room,w,h}){
  const garden=theme==="nebula",space=theme==="aurora";
  return <g data-theme-detail={theme} transform={`scale(${w/78} ${h/44})`}>
    <rect y="4" width="78" height="40" rx="5" fill={garden?"#354e43":space?"#263a51":"#584b3c"}/>
    <rect width="78" height="37" rx="5" fill={garden?"#88a48b":space?"#8296ac":"#bd996e"} stroke={garden?"#d2e3b7":space?"#d7e3ee":"#efd5a6"} strokeWidth="1.5"/>
    {garden?<>
      <rect x="5" y="5" width="68" height="28" rx="4" fill="#3c5545"/>
      {[0,1,2].map(n=><g key={n} transform={`translate(${17+n*22},22)`}><ellipse cy="7" rx="8" ry="3" fill="#263d35"/><path d="M-8 1H8L5 11H-5Z" fill={n%2?"#cfaa7c":"#a97a60"} stroke="#e8c89d"/><ellipse cy="1" rx="8" ry="3" fill="#5a5140"/><path d="M0 1V-12" stroke="#b6d394" strokeWidth="1.6"/><g className="workshop-ambient-motion ambient-leaf" style={{animationDelay:`${n*.6}s`}}><path d="M0-2Q-13-1-9-11Q0-12 0-2M0-6Q12-5 9-15Q0-16 0-6" fill={n%2?"#b8d697":"#84b694"} stroke="#d7e6b3" strokeWidth=".7"/>{room==="luces"&&<circle cy="-13" r="3" fill="#f1d997"/>}</g></g>)}
      <path d="M7 3H70M9 3V31M69 3V31" stroke="#cae1d4" opacity=".55" strokeWidth="1.7"/>
      <path d="M57 6L51 16M62 6L59 11" stroke="#eaf2dd" opacity=".4" strokeWidth="2"/>
      <circle className="workshop-ambient-motion ambient-star" cx="7" cy="39" r="1.8" fill="#c2e8bd"/><path d="M14 39H31" stroke="#accdb3" strokeWidth="1.5"/>
    </>:space?<>
      <rect x="5" y="5" width="42" height="28" rx="3" fill="#19394c" stroke="#c3dce0"/>
      <path d="M9 27h33M12 29V9M21 29V9M30 29V9M39 29V9" stroke="#588197" strokeWidth=".6"/>
      <ellipse className="workshop-ambient-motion ambient-orbit" cx="26" cy="19" rx="14" ry="6" fill="none" stroke="#92d3d2" strokeWidth="1.2"/>
      <path d="M13 24L21 12L33 25L40 14" stroke="#e9cd96" strokeWidth="1" fill="none"/>
      {[[13,24],[21,12],[33,25],[40,14]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.6" fill="#e2e8c7"/>)}
      {[0,1,2].map(n=><g key={n} transform={`translate(53 ${6+n*9})`}><rect width="19" height="7" rx="1.5" fill="#334f66" stroke="#b4c9d7" strokeWidth=".6"/><path d="M3 2h7M3 4h7" stroke="#8facbb" strokeWidth=".8"/><circle className="workshop-ambient-motion ambient-monitor" style={{animationDelay:`${n*.5}s`}} cx="15" cy="3.5" r="1.2" fill="#b9e4b7"/></g>)}
      <path d="M10 39H41M57 39H68" stroke="#d1d7c8" strokeWidth="1.5"/>
    </>:<>
      <rect x="5" y="4" width="41" height="29" rx="2" fill="#776044" stroke="#e0bc86"/>
      {[0,1,2,3].map(n=><path key={n} d={`M${11+n*9} 8v21`} stroke="#af936b" strokeWidth="1" strokeDasharray="1 3"/>)}
      <path d="M13 12l7 7m-4-12l4 4l-4 5l-5-4M27 8v19m-4-19h8M34 11l5 3l-5 12" stroke="#d6dfd0" strokeWidth="2.8" fill="none" strokeLinecap="round"/>
      <rect x="51" y="6" width="21" height="25" rx="3" fill="#42594c" stroke="#c3c7a0"/>
      <g transform="translate(61.5 18)"><g className="workshop-ambient-motion ambient-gear"><circle r="6" fill="none" stroke="#e3c68e" strokeWidth="2.5"/><path d="M0-9V9M-9 0H9M-6-6L6 6M-6 6L6-6" stroke="#e3c68e" strokeWidth="2"/></g><circle r="2" fill="#8a7858"/></g>
      <path d="M8 37H42M8 41H42" stroke="#6c523c" strokeWidth="1.5"/><path d="M20 38h14" stroke="#e9c995" strokeWidth="1.5"/>
      <circle cx="61" cy="37" r="2" fill="#d8dda2"/>
    </>}
  </g>;
});
