import { memo } from "react";

// Static room dressing is shared with camera feeds and never adds collisions.
export const RoomDressing = memo(function RoomDressing({zone:z,theme}) {
  const cool=theme==="aurora",green=theme==="nebula",trim=green?"#c4dbb3":cool?"#d0dfec":"#ecd2a7";
  return <g transform={`translate(${z.x},${z.y})`} aria-hidden="true" pointerEvents="none">
    <path d={`M22 80V${z.h-28}H${z.w-28}`} stroke="#223e39" strokeOpacity=".25" strokeWidth="6" fill="none"/>
    <path d={`M23 80V${z.h-30}H${z.w-28}`} stroke={trim} strokeOpacity=".35" strokeWidth="2" fill="none"/>
    <path d={`M${z.w-158} 39h119v34h-119Z`} fill={green?"#749e91":cool?"#203f59":"#644c3d"} stroke={trim} strokeWidth="3"/>
    {cool?<><path d={`M${z.w-150} 44l32 23m16-23l29 23m15-23l11 8`} stroke="#b4d5e9" strokeOpacity=".25" strokeWidth="4"/>{[0,1,2,3,4].map(i=><circle key={i} cx={z.w-145+i*23} cy={49+(i%2)*13} r={i%2?1.4:2} fill="#cce9ef"/>)}</>
    :green?<><path d={`M${z.w-118} 40v33m39-33v33M${z.w-156} 55h117`} stroke="#d5ead1" strokeOpacity=".7" strokeWidth="2"/><path d={`M${z.w-150} 43l27 25m25-25l27 25`} stroke="#e8f4dc" strokeOpacity=".25" strokeWidth="5"/></>
    :<><path d={`M${z.w-145} 50h37m-37 9h53m12-9h24m-24 9h15`} stroke="#e7d4ac" strokeWidth="2" strokeOpacity=".6"/><circle cx={z.w-51} cy="55" r="7" fill="#9fbfa4"/></>}
    <g transform={`translate(${z.w-88},${z.h-49})`}><rect x="-35" y="-8" width="70" height="15" rx="3" fill="#354c46" fillOpacity=".35"/>{[-24,-12,0,12,24].map(x=><path key={x} d={`M${x} -4v7`} stroke={trim} strokeOpacity=".4" strokeWidth="3"/>)}</g>
    {green?<><path d={`M30 ${z.h-58}h95m-72-7v13m26-13v13m26-13v13`} stroke="#5a7d6a" strokeWidth="3"/><path d={`M${z.w-28} 90v${z.h-180}`} stroke="#bad4c5" strokeOpacity=".5" strokeWidth="4"/><text x={z.w-55} y="98" textAnchor="middle" fontSize="9" fill="#294e42">BIO</text></>
    :cool?<><path d="M142 82h29v25h-29Zm8 5h17m-17 6h17m-17 6h17" fill="#6a858b" stroke="#b8ccd0" strokeWidth="2"/><text x={z.w-50} y="95" textAnchor="middle" fontSize="9" fill="#284950">SECTOR {z.number}</text></>
    :<><path d="M126 80h40v23h-40Zm7 6h26m-26 8h19" fill="#a58a67" stroke="#e4c89b" strokeWidth="2"/><circle cx="132" cy="85" r="2" fill="#3e5c50"/></>}
    {z.id==="luces"&&[0,1,2,3,4].map(i=><g key={i} transform={`translate(${z.w/2-45+i*22},${z.h-44})`}><path d="M0-10V0" stroke="#4e655d" strokeWidth="2"/><circle r="5" fill={i%2?"#dcbaa2":"#e9d491"} stroke="#6e7964" strokeWidth="2"/></g>)}
    {z.id==="regalos"&&<g transform={`translate(${z.w-55},${z.h/2+30})`}><path d="M-20-22L17-11L8 18L-25 5Z" fill="#e5c393" fillOpacity=".75"/><path d="M-5-17L-12 12M-23-5L13 4" stroke="#a57473" strokeWidth="3"/></g>}
    {z.id==="energia"&&<path d={`M${z.w/2+76} ${z.h/2+22}h45v${z.h/2-70}m-37-${z.h/2-70}h29v${z.h/2-62}`} fill="none" stroke="#9f8e57" strokeOpacity=".5" strokeWidth="4"/>}
    {z.id==="envios"&&<g transform={`translate(${z.w-121},${z.h-107})`}><rect width="90" height="42" fill="none" stroke="#e5cd8e" strokeWidth="3" strokeDasharray="10 6"/><text x="45" y="27" fill="#59664f" fontSize="14" textAnchor="middle">DESPACHO</text></g>}
    {z.id==="antena"&&<path d={`M${z.w-52} 116q-23-26-46 0m10 8q13-16 26 0m-13 6v10`} fill="none" stroke={trim} strokeWidth="3" strokeOpacity=".6"/>}
    {z.id==="faro"&&<circle cx={z.w/2} cy={z.h/2} r="86" fill="none" stroke={trim} strokeOpacity=".24" strokeWidth="3" strokeDasharray="3 12"/>}
    {z.id==="archivo"&&<g transform={`translate(${z.w-65},${z.h/2+32})`}><path d="M-17-12L12-18L19 14L-10 20Z" fill="#d9d5b5" stroke="#939778"/><path d="M-10-5L7-9M-8 2L9-2M-6 9L6 6" stroke="#7b897d" strokeWidth="2"/></g>}
  </g>;
});

export const CameraFixture = memo(function CameraFixture({camera:c,active=false}) {
  return <g className={`workshop-camera ${active?"is-watching":""}`} transform={`translate(${c.x},${c.y})`} aria-hidden="true">
    <ellipse cy="13" rx="25" ry="8" fill="#071e28" fillOpacity=".35"/><path d="M0-29v13h-15" stroke="#334b54" strokeWidth="8" fill="none"/><path d="M0-29v13h-15" stroke="#a6b9b7" strokeWidth="3" fill="none"/>
    <path d="M-25-13H13L23-5V9H-25Z" fill="#d2d9c6" stroke="#35515c" strokeWidth="3"/><rect x="-17" y="-8" width="23" height="12" rx="3" fill="#587282"/><path d="M9-9L25-17V10L9 4Z" fill="#435c68" stroke="#bed7d1" strokeWidth="2"/>
    <circle className="camera-pilot" cx="-18" cy="-6" r="4" fill={active?"#ff655b":"#88b8b0"} stroke="#273f4c" strokeWidth="1.5"/>
    <rect x="-35" y="23" width="70" height="20" rx="5" fill="#233c43"/><text y="37" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f1e0ac">CAM {String(c.number).padStart(2,"0")}</text>
  </g>;
});
