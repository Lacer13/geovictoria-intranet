import { memo } from "react";

// Each machine is contained in the existing solid workbench footprint.
export const WorkshopStationArt = memo(function WorkshopStationArt({ id, w, h, theme }) {
  const trim=theme==="boreal"?"#edd0a0":theme==="nebula"?"#bad5ab":"#c8d9ed";
  const top=theme==="boreal"?"#947052":theme==="nebula"?"#597d69":"#677d99";
  return <g className={`workshop-station-art station-${id}`}>
    <rect y="6" width={w} height={h-6} rx="6" fill="#17313b"/>
    <rect width={w} height={h-9} rx="6" fill={top} stroke={trim} strokeWidth="2"/>
    <path d={`M5 ${h-12}H${w-5}M8 ${h-7}v7M${w-8} ${h-7}v7`} stroke="#263c3b" strokeWidth="3"/>
    {theme==="boreal"?<g stroke="#e5c389" strokeWidth="1" opacity=".6"><path d={`M5 ${h-6}h20m6 0h7m42 0h22`}/><circle cx="73" cy={h-6} r="2"/></g>:theme==="aurora"?<path d={`M6 ${h-6}h18l4-3h24l4 3h46`} stroke="#badce8" strokeWidth="1.5" fill="none"/>:<path d={`M7 ${h-6}h94m-85-2v4m20-4v4m20-4v4m20-4v4m20-4v4`} stroke="#c5d6a2" strokeWidth="1.2"/>}
    {id==="luces"&&<>
      <rect x="9" y="6" width="64" height="35" rx="4" fill="#29454a" stroke="#b8d0c5"/>
      {[0,1,2].map(i=><g key={i} transform={`translate(${21+i*20},14)`}><circle className="workshop-ambient-motion ambient-star" r="5" fill={["#f4cb81","#b6debc","#a9cfee"][i]}/><path d="M0 9v11" stroke="#142d38" strokeWidth="7"/><path d="M-4 12h8" stroke="#edf0d4" strokeWidth="4"/></g>)}
      <path d="M82 11h18m-18 9h12m-12 10h18" stroke="#eed6a1" strokeWidth="3"/><circle cx="90" cy="39" r="4" fill="#c2e2c1"/>
    </>}
    {id==="regalos"&&<>
      <path d="M7 9H61L69 39H15Z" fill="#e9d4aa"/>
      <path d="M20 17L42 23V43L20 37Z" fill="#bc6074" stroke="#7d3e51"/><path d="M42 23L57 15V35L42 43Z" fill="#864254"/>
      <path d="M20 17L34 10L57 15L42 23Z" fill="#e99b9a" stroke="#ffe0b6"/>
      <path d="M29 20L34 21V40L29 39ZM48 20L52 18V38L48 40Z" fill="#f6d693"/><path d="M24 15L29 13L53 18L48 20ZM29 20L44 12L49 14L34 22Z" fill="#ffe8b0"/>
      <path d="M37 15C19-1 24-3 37 10C43-4 57 2 37 15Z" fill="#f4d494" stroke="#ffefbf" strokeWidth="1.4"/>
      <ellipse cx="88" cy="12" rx="10" ry="5" fill="#eac596" stroke="#6f5748" strokeWidth="2"/><ellipse cx="88" cy="12" rx="4" ry="2" fill="#6f5748"/>
      <path d="M76 31L86 24L91 32L81 39Z" fill="#f6e9cd"/><path d="M96 27l-8 14m2-5l9 5" stroke="#d4d6cb" strokeWidth="2"/>
    </>}
    {id==="energia"&&<>
      <rect x="11" y="9" width="63" height="33" rx="9" fill="#304f4a" stroke="#b8d2ad" strokeWidth="2"/>
      <ellipse cx="19" cy="25" rx="8" ry="15" fill="#45695a" stroke="#9cbd9c"/>
      <path d="M40 13L32 27H42L37 38L55 21H44L48 13Z" fill="#f3d288"/>
      <rect x="80" y="7" width="20" height="23" rx="3" fill="#153641" stroke="#b8d2ad"/><path d="M83 19h13m-10-5l4 5l-2 6" stroke="#d9c78d" strokeWidth="2" fill="none"/>
      <path d="M75 35h21v9" stroke="#c1b06f" strokeWidth="3" fill="none"/>
    </>}
    {id==="envios"&&<>
      <rect x="7" y="10" width="94" height="29" rx="5" fill="#233f45" stroke="#a9c0b6"/>
      {[15,30,45,60,75,90].map(x=><path key={x} className="workshop-ambient-motion ambient-belt" d={`M${x} 14v21`} stroke="#92ac9e" strokeWidth="3" strokeDasharray="3 4"/>)}
      <g className="workshop-ambient-motion ambient-parcel"><path d="M39 16L59 20V37L39 32Z" fill="#b9885b"/><path d="M59 20L71 14V30L59 37Z" fill="#805b47"/><path d="M39 16L51 10L71 14L59 20Z" fill="#e2bd86"/><path d="M48 13L66 17M49 19v16" stroke="#f6dda6" strokeWidth="3"/></g>
      <path d="M17 43H40m39 0h16" stroke="#e4c886" strokeWidth="3"/>
    </>}
    {id==="antena"&&<>
      <ellipse cx="36" cy="39" rx="23" ry="7" fill="#203f47"/><path d="M36 37V17" stroke="#bfd2cf" strokeWidth="6"/>
      <path d="M14 8Q32 42 59 10Z" fill="#b8d4d5" stroke="#e0ece0" strokeWidth="2"/><path d="M22 12Q33 27 49 13M36 19L46 5" fill="none" stroke="#6f97a0" strokeWidth="2"/><circle cx="47" cy="5" r="3" fill="#f0d097"/>
      <rect x="72" y="12" width="28" height="27" rx="4" fill="#193847" stroke="#b0cbcb"/><path className="workshop-ambient-motion ambient-monitor" d="M77 24h3l3-6l5 14l5-9h3" fill="none" stroke="#aad7bc" strokeWidth="2"/>
    </>}
    {id==="faro"&&<>
      <ellipse cx="48" cy="42" rx="25" ry="5" fill="#203f47"/><path d="M30 40L35 17H58L65 40Z" fill="#c6d3c3" stroke="#63888b" strokeWidth="2"/>
      <path d="M37 39L40 19H48L47 40Z" fill="#849d99"/>
      <rect x="30" y="7" width="34" height="14" rx="3" fill="#254e59" stroke="#d6dec4" strokeWidth="2"/><path d="M27 7L47 1L68 7Z" fill="#658588"/>
      <rect x="38" y="10" width="17" height="8" rx="2" fill="#f1d697"/><g className="workshop-ambient-motion ambient-beacon"><path d="M69 10L101 5V25L69 19Z" fill="#f2d59a" fillOpacity=".22"/><path d="M73 14H96" stroke="#f5dfa3" strokeOpacity=".4"/></g>
      <circle cx="86" cy="36" r="8" fill="#2f5357" stroke="#c6d7bf"/><path d="M86 36l5-3" stroke="#f2d59a" strokeWidth="2"/>
    </>}
    {id==="archivo"&&theme!=="boreal"&&theme!=="aurora"&&theme!=="nebula"&&<>
      <rect x="8" y="6" width="26" height="37" rx="3" fill="#6d4c4b" stroke="#dbb89a"/><path d="M15 9v31M21 12h8m-8 7h8" stroke="#e0c9aa" strokeWidth="2"/>
      <path d="M42 9L69 12L65 40L39 36Z" fill="#f1e6c9" stroke="#bca782"/><path d="M46 16l16 2m-17 5l16 2m-17 5l11 2" stroke="#9b9c83" strokeWidth="2"/>
      <ellipse cx="87" cy="38" rx="13" ry="5" fill="#213f44"/><rect x="78" y="29" width="18" height="7" rx="2" fill="#d6b785"/><path d="M84 29V18H91V29" fill="#6e8278" stroke="#b6c2a9" strokeWidth="2"/><circle cx="87" cy="14" r="6" fill="#d7c69b" stroke="#566f67" strokeWidth="2"/>
    </>}
    {id==="archivo"&&theme==="boreal"&&<g fill="#6d8271" stroke="#e7cca0" strokeWidth="3"><circle cx="30" cy="25" r="17"/><circle cx="65" cy="25" r="12"/><path d="M30 11v28m-14-14h28M65 15v20m-10-10h20"/><rect x="87" y="10" width="13" height="30" rx="3"/></g>}
    {id==="archivo"&&theme==="aurora"&&<g><rect x="7" y="5" width="96" height="39" rx="5" fill="#17384d" stroke="#b6d3de"/><path d="M20 28L42 14L66 34L88 16" fill="none" stroke="#d7c08c" strokeWidth="2"/>{[[20,28],[42,14],[66,34],[88,16]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="#f4ddb0"/>)}</g>}
    {id==="archivo"&&theme==="nebula"&&<g>{[0,1,2].map(n=><g key={n} transform={`translate(${14+n*33},10)`}><path d="M0 19h22l-4 15H4Z" fill="#a37b63" stroke="#e1c59a"/><path d="M11 19V2M11 12Q-3 13 1 3Q11 1 11 12M11 8Q25 9 22 0Q12 0 11 8" fill="#8eb78b" stroke="#c8dfb3" strokeWidth="1.5"/></g>)}</g>}
  </g>;
});
