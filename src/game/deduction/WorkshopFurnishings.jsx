import { memo, useEffect, useRef } from "react";
import { WorkshopStationArt } from "./WorkshopStationArt.jsx";

function WrappedGift({ x, y, scale=1, mint=false }) {
  const top=mint?"#b1d4bd":"#e69a98",front=mint?"#6a9f89":"#bc6074",side=mint?"#3e6c60":"#864254";
  return <g transform={`translate(${x},${y}) scale(${scale})`}>
    <ellipse cx="16" cy="28" rx="17" ry="5" fill="#102e2b" fillOpacity=".35"/>
    <path d="M0 8L18 15V31L0 24Z" fill={front} stroke={side} strokeWidth=".8"/>
    <path d="M18 15L29 8V24L18 31Z" fill={side} stroke={side} strokeWidth=".8"/>
    <path d="M0 8L11 2L29 8L18 15Z" fill={top} stroke="#f4d6b5" strokeWidth=".8"/>
    <path d="M8 11L12 13V28L8 27ZM23 12L26 10V26L23 28Z" fill="#f4d290"/>
    <path d="M4 6L8 4L26 10L22 12ZM7 11L18 5L22 7L12 13Z" fill="#ffe5ad"/>
    <path d="M0 11L18 18L29 11" fill="none" stroke={side} strokeOpacity=".65" strokeWidth="1"/>
    <path d="M15 7C2-4 5-6 15 4C22-8 31-1 15 7Z" fill="#f5cf8d" stroke="#fff0c5" strokeWidth="1.1"/>
    <ellipse cx="15" cy="5" rx="2.5" ry="2" fill="#fff0c5"/>
    <path d="M4 16L8 18V22L4 20Z" fill="#fff0d5"/>
  </g>;
}

// Uses the existing solid 78×44 furniture footprint in every gift room.
function GiftPackingBench({ w, h, top, trim }) {
  return <g className="workshop-gift-bench">
    <rect y="5" width={w} height={h-5} rx="5" fill="#273e3d"/>
    <rect width={w} height={h-8} rx="5" fill={top} stroke={trim} strokeWidth="2"/>
    <path d={`M5 ${h-11}H${w-5}M7 ${h-7}v6M${w-7} ${h-7}v6`} stroke="#30463f" strokeWidth="3"/>
    <path d="M6 6H39L46 23L15 22Z" fill="#ede0bc" fillOpacity=".65"/>
    <WrappedGift x={7} y={3} scale={.9}/><WrappedGift x={43} y={9} scale={.8} mint/>
    <ellipse cx={w-10} cy="7" rx="6" ry="3" fill="#eacaa1" stroke="#765d48"/>
    <ellipse cx={w-10} cy="7" rx="2" ry="1" fill="#765d48"/>
  </g>;
}

export const WorkshopFurniture = memo(function WorkshopFurniture({ item, theme, registry, staticView=false }) {
  const node=useRef(null);
  useEffect(()=>{const el=node.current,items=registry?.current;if(!items||!el)return;items.set(el,{x:item.x+item.w/2,y:item.y+item.h/2,bounds:item});return()=>{items.delete(el);};},[item,registry]);
  const {x,y,w,h,kind}=item, warm=theme==="boreal",green=theme==="nebula",top=green?"#567c65":warm?"#967453":"#697895",trim=green?"#b3d6ac":warm?"#ead1a1":"#c9d7ed";
  return <g ref={node} visibility={staticView?"visible":"hidden"} data-running={staticView?false:undefined} transform={`translate(${x},${y})`} className={`workshop-furniture furniture-${kind}`} aria-hidden="true" pointerEvents="none">
    <rect x="4" y="6" width={w} height={h} rx={kind==="chair"?10:7} fill="#051622" fillOpacity=".5"/>
    {item.station?<WorkshopStationArt id={item.station} w={w} h={h} theme={theme}/>:item.room==="regalos"&&["storage","equipment","planter"].includes(kind)?<GiftPackingBench w={w} h={h} top={top} trim={trim}/>: ["storage","equipment","planter"].includes(kind)?<><rect width={w} height={h} rx="6" fill={top} stroke={trim} strokeWidth="2"/><path d={`M5 ${h-5}H${w-5}`} stroke="#253e39" strokeWidth="5"/>{kind==="planter"?<><rect x="6" y="5" width={w-12} height={h-14} rx="3" fill="#334b38"/>{[16,38,60].map((v,i)=><g key={v} transform={`translate(${v},17)`}><ellipse cx="-3" cy="-4" rx="8" ry="5" fill={i%2?"#b2cf8c":"#7da87d"}/><ellipse cx="4" cy="3" rx="8" ry="5" fill="#c2dca3"/><path d="M0-7V11" stroke="#5a7f54" strokeWidth="2"/></g>)}</>:kind==="equipment"?<>{[0,1,2].map(i=><g key={i} transform={`translate(${8+i*23},7)`}><rect width="18" height="25" rx="3" fill="#294351" stroke="#b1c9cc"/><path d="M4 6h10m-10 5h10m-10 5h7" stroke="#7598a3"/><circle cx="13" cy="20" r="2" fill="#a6d9bb"/></g>)}</>:<>{[0,1,2].map(i=><g key={i} transform={`translate(${7+i*23},7)`}><rect width="20" height="25" rx="2" fill={i%2?"#bea17a":"#9a7860"} stroke="#ebd0a0"/><path d="M10 0v25M0 10h20" stroke="#69533f" strokeWidth="2"/></g>)}</>}</>:kind==="chair"?<><path d={`M8 12V${h-3}M${w-8} 12V${h-3}`} stroke="#132c3a" strokeWidth="5"/><rect x="3" y="8" width={w-6} height={h-12} rx="8" fill={top} stroke={trim} strokeWidth="1.5"/><path d={`M7 15H${w-7}`} stroke={trim} strokeOpacity=".45"/><rect x="2" y="1" width={w-4} height="10" rx="5" fill={top} stroke={trim} strokeWidth="2"/></>
    :kind==="balcony"?<><rect width={w} height={h} rx="6" fill={top} stroke={trim} strokeWidth="2"/><path d={`M5 ${h-7}H${w-5}`} stroke="#172d39" strokeWidth="5"/>{[12,25,38].map(v=><path key={v} d={`M8 ${v}H${w-8}`} stroke={trim} strokeOpacity=".18"/>)}<rect x="6" y="6" width={w-12} height="18" rx="3" fill={green?"#143b36":"#1b2f54"}/>{[18,44,73,94].map((v,i)=><circle key={v} className="workshop-ambient-motion ambient-star" style={{animationDelay:`${i*.9}s`}} cx={v} cy={12+i%2*7} r={i%2?1:1.8} fill="#def7e5"/>)}<path d={`M3 4H${w-3}M12 3V20M${w-12} 3V20`} stroke={trim} strokeWidth="3"/><path d="M55 43l8-18l24-4l4 8l-23 6M66 34l-6 16m9-15l9 15" stroke="#bbc6cd" strokeWidth="3" fill="none"/><text x="9" y={h-10} fill={trim} fontSize="6" letterSpacing="1">MIRADOR</text></>
    :<><rect width={w} height={h} rx="7" fill="#183243"/><rect width={w} height={h-8} rx="6" fill={top} stroke={trim} strokeWidth="2"/><path d={`M7 ${h-4}v4M${w-7} ${h-4}v4`} stroke="#132b36" strokeWidth="4"/>
      {kind==="conveyor"?<><rect x="7" y="8" width={w-14} height={h-24} rx="4" fill="#263d45" stroke="#c5cbba"/>{[14,30,46,62,78,94].map(v=><path key={v} className="workshop-ambient-motion ambient-belt" d={`M${v} 12v${h-32}`} stroke="#92aa9c" strokeWidth="2" strokeDasharray="3 4"/>)}<g className="workshop-ambient-motion ambient-parcel"><rect x="41" y="13" width="24" height="19" rx="2" fill="#d3a46e" stroke="#f0d6a2"/><path d="M53 13v19M41 20h24" stroke="#866441" strokeWidth="2"/></g><circle cx="13" cy={h-14} r="2" fill="#a3dfb9"/></>
      :green?<><rect x="8" y="7" width={w-16} height={h-23} rx="5" fill="#233e34"/>{[24,54,84].map((v,i)=><g key={v} transform={`translate(${v},24)`}><path d="M0 12V-7" stroke="#bed58d" strokeWidth="2"/><g className="workshop-ambient-motion ambient-leaf" style={{animationDelay:`${i*.7}s`}}><ellipse cx="-5" cy="-4" rx="10" ry="5" transform="rotate(28)" fill="#8ebc84"/><ellipse cx="6" cy="1" rx="10" ry="5" transform="rotate(-30)" fill="#c0d99b"/></g></g>)}</>
      :<><path d="M17 39h37l-4-5H20Z" fill="#213d4d" stroke={trim}/><rect x="12" y="7" width="47" height="27" rx="3" fill="#153447" stroke={trim}/><path className="workshop-ambient-motion ambient-monitor" d="M17 25l7-9l7 6l7-10l7 8l8-3" fill="none" stroke="#b7efbd" strokeWidth="2"/><rect x="64" y="9" width="35" height="23" rx="4" fill="#293d4c"/><circle cx="75" cy="20" r="6" fill="none" stroke="#efcd88" strokeWidth="2"/><path d="M86 14h8m-8 6h6m-6 6h8" stroke="#a5d5d2" strokeWidth="2"/><path d="M17 43h37" stroke="#dcccad" strokeWidth="2"/></>}
    </>}
  </g>;
});

export const MeetingTable = memo(function MeetingTable({meeting,theme}) {
  const color=theme==="nebula"?"#679279":theme==="aurora"?"#7885a8":"#a58760";
  return <g aria-hidden="true" transform={`translate(${meeting.x},${meeting.y})`}><ellipse cy="13" rx="69" ry="48" fill="#051a28" fillOpacity=".6"/><ellipse cy="5" rx="65" ry="46" fill="#1b3541"/><ellipse cy="-4" rx="65" ry="46" fill={color} stroke="#cad5bb" strokeWidth="3"/><ellipse cy="-8" rx="54" ry="35" fill="#234653" stroke="#9fc3bc" strokeWidth="1.5"/><path d="M-36-8H36M0-32V16" stroke="#94b6a9" strokeWidth="1" strokeOpacity=".4"/><circle cy="-8" r="16" fill="#d8c17e" stroke="#f5e1ab" strokeWidth="2"/><circle cy="-8" r="8" fill="#82754c"/><path d="M-3-14v7h7" stroke="#fff4c9" strokeWidth="2" fill="none"/><text y="75" textAnchor="middle" fontSize="13" letterSpacing="2" fill="#d1dccb">PLAZA DEL EQUIPO</text></g>;
});
