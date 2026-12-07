import { memo } from "react";
import { Unplug } from "lucide-react";
import WorkshopGuardian from "./WorkshopGuardian.jsx";

// A fixed final pose: no timer, painter registration or looping animation.
const restingPose=Object.freeze({pose:"defeat",seconds:2});

export default memo(function WorkshopDisconnectedGuardian({character,color="#a7bfb0",name,compact=false}) {
  return <g className="workshop-disconnected-guardian" role="img" aria-label={name?`${name}: personaje desconectado`:"Personaje desconectado"} pointerEvents="none">
    <title>{name?`${name} · Desconectado`:"Personaje desconectado"}</title>
    <ellipse cy="15" rx={compact?30:36} ry="13" fill="#203b36" fillOpacity=".5" stroke={color} strokeWidth="2" strokeDasharray="4 5"/>
    {character?<g transform="translate(-7,7) rotate(-62)" opacity=".68"><WorkshopGuardian character={character} motion={restingPose} size={compact?68:80}/></g>:<g transform="translate(-7,3) rotate(-20)" opacity=".7"><rect x="-23" y="-25" width="46" height="35" rx="11" fill="#a7bbb0" stroke="#405e56" strokeWidth="3"/><path d="M-14-10h9m10 0h9M-7 0H7" stroke="#405e56" strokeWidth="3"/><path d="M-12-27v-5m24 5v-5" stroke="#a7bbb0" strokeWidth="4"/></g>}
    <g transform="translate(29,-8)"><circle r="14" fill="#3e4b48" stroke="#ead5ac" strokeWidth="2"/><Unplug x="-9" y="-9" width="18" height="18" color="#ffe4b2" strokeWidth="2.2"/></g>
    {name&&<text y="-43" textAnchor="middle" fontSize="14" fontWeight="600" fill={color} stroke="#203c35" strokeWidth="4" paintOrder="stroke">{name}</text>}
    <rect x="-66" y="35" width="132" height="25" rx="8" fill="#2c403a" stroke="#c6b999" strokeWidth="1.5"/>
    <text y="53" textAnchor="middle" fontSize={compact?17:15} fontWeight="700" fill="#fff0cc">Desconectado</text>
  </g>;
});
