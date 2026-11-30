import { useEffect, useId, useState } from "react";
import { AREA_CHARACTERS } from "../roster.js";
import { REACTORS, STATIONS, WALLS } from "./rules.js";

const zones = [
  { x: 32, y: 32, w: 276, h: 252, color: "#525c8a", accent: "#b8c1f0", label: "LUCES", number: "01" },
  { x: 350, y: 32, w: 296, h: 207, color: "#3e6964", accent: "#a2e3c6", label: "ENERGÍA", number: "02" },
  { x: 690, y: 32, w: 278, h: 252, color: "#4c6487", accent: "#a6cdf3", label: "COMUNICACIONES", number: "03" },
  { x: 32, y: 332, w: 276, h: 276, color: "#775057", accent: "#f2b4b1", label: "REGALOS", number: "04" },
  { x: 350, y: 408, w: 296, h: 200, color: "#77623f", accent: "#e9ca8a", label: "ENVÍOS", number: "05" },
  { x: 690, y: 332, w: 278, h: 276, color: "#526573", accent: "#aed4df", label: "FARO", number: "06" },
];

function StationArt({ id, active, done }) {
  const glow = done ? "#abdfac" : active ? "#f5d78c" : "#a5bcb9";
  return <g aria-hidden="true">
    <ellipse cx="0" cy="35" rx="55" ry="12" fill="#061b2760"/>
    <path d="M-46-26H46V29L34 39H-46Z" fill="#172f40" stroke="#abc5ca" strokeOpacity=".45" strokeWidth="2"/>
    <path d="M46-26L56-36V19L46 29Z" fill="#102330"/>
    <path d="M-46-26L-36-36H56L46-26Z" fill="#577887"/>
    <rect x="-37" y="-20" width="74" height="39" rx="7" fill="#0d2632" stroke={glow} strokeWidth="2"/>
    {id === "luces" && <g stroke={glow} fill={glow}><path d="M-25-10V0M0-10V0M25-10V0"/><circle cx="-25" cy="7" r="6"/><circle cy="7" r="6"/><circle cx="25" cy="7" r="6"/></g>}
    {id === "energia" && <g fill="none" stroke={glow} strokeWidth="3"><rect x="-23" y="-12" width="46" height="24" rx="4"/><path d="M-8 0H8M0-7V7M26-5V5"/></g>}
    {id === "antena" && <g stroke={glow} strokeWidth="2" fill="none"><circle cy="5" r="5"/><path d="M-16-4Q0-23 16-4M-25-12Q0-38 25-12M0 10V17"/></g>}
    {id === "regalos" && <g stroke={glow} strokeWidth="2" fill="#774555"><rect x="-20" y="-10" width="40" height="28" rx="2"/><path d="M0-10V18M-20-2H20M0-10C-26-34-24 0 0-10C26-34 24 0 0-10" fill="none"/></g>}
    {id === "envios" && <g stroke={glow} strokeWidth="2" fill="none"><path d="M-25-12H4V12H-25ZM4-3H17L25 5V12H4"/><circle cx="-16" cy="14" r="5"/><circle cx="16" cy="14" r="5"/></g>}
    {id === "faro" && <g stroke={glow} strokeWidth="2" fill="none"><path d="M-13 17L-8-8H8L13 17ZM-14-8V-19H14V-8ZM-18-19L0-29L18-19M-19-13H-30M19-13H30"/><path d="M-7 5H7"/></g>}
    <circle cx="-28" cy="29" r="3" fill={glow}/><path d="M-18 29H22" stroke="#62888c" strokeWidth="3"/>
    {done && <g><circle cx="44" cy="-30" r="14" fill="#b7e3af"/><path d="M37-30L42-25L51-35" stroke="#193f32" strokeWidth="3" fill="none"/></g>}
  </g>;
}

export default function WorkshopMap({ game, pinned, overview = false }) {
  const me = game.self, roster = game.roster, id = useId().replaceAll(":", ""), floor = `${id}-floor`, vision = `${id}-vision`, light = `${id}-light`, sight = `${id}-sight`;
  const [portraitCamera, setPortraitCamera] = useState(() => matchMedia("(max-width: 720px) and (orientation: portrait)").matches);
  useEffect(() => { const media = matchMedia("(max-width: 720px) and (orientation: portrait)"), change = () => setPortraitCamera(media.matches); media.addEventListener("change", change); return () => media.removeEventListener("change", change); }, []);
  const close = portraitCamera && !overview, width = close ? 560 : 1000, height = close ? 420 : 640;
  const x = Math.max(0, Math.min(1000 - width, me.x - width / 2)), y = Math.max(0, Math.min(640 - height, me.y - height / 2));
  return <svg className="deduction-map" viewBox={`${x} ${y} ${width} ${height}`} style={{ "--map-ratio": width / height }} role="img" aria-label="Mapa del taller con seis zonas: Luces, Energía y Comunicaciones al norte; Regalos, Envíos y Faro al sur. Plaza del equipo en el centro.">
    <defs>
      <pattern id={floor} width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#b7cfdf" strokeWidth=".7" opacity=".12"/></pattern>
      <radialGradient id={light}><stop stopColor="#ecda9e" stopOpacity=".16"/><stop offset="1" stopColor="#ecda9e" stopOpacity="0"/></radialGradient>
      <radialGradient id={sight}><stop offset=".84" stopColor="black"/><stop offset="1" stopColor="white"/></radialGradient>
      <mask id={vision}><rect width="1000" height="640" fill="white"/><circle cx={me.x} cy={me.y} r={game.vision} fill={`url(#${sight})`}/></mask>
    </defs>
    <rect x="18" y="26" width="964" height="604" rx="30" fill="#050f1d"/>
    <rect x="20" y="20" width="960" height="600" rx="28" fill="#23384b" stroke="#63859a" strokeWidth="4"/>
    {zones.map(zone => <g key={zone.number} aria-hidden="true"><rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="16" fill={zone.color} fillOpacity=".48" stroke={zone.accent} strokeOpacity=".16"/><path d={`M${zone.x + 18} ${zone.y + 13}h${zone.w - 36}`} stroke={zone.accent} strokeOpacity=".65" strokeWidth="3"/><text x={zone.x + 16} y={zone.y + 34} fontSize="12" fontWeight="700" letterSpacing="2" fill={zone.accent}>{zone.number} · {zone.label}</text></g>)}
    <rect x="24" y="24" width="952" height="592" rx="25" fill={`url(#${floor})`}/>
    <path d="M125 307H875M498 240V408" fill="none" stroke="#8395a2" strokeOpacity=".14" strokeWidth="32"/>
    <path d="M125 307H875M498 240V408" fill="none" stroke="#c7d1b6" strokeOpacity=".32" strokeWidth="2" strokeDasharray="8 12"/>
    <g aria-hidden="true" fill="#8ebdd0" fillOpacity=".28" stroke="#b6dce7" strokeOpacity=".4">
      <rect x="67" y="49" width="59" height="11" rx="4"/><rect x="169" y="49" width="59" height="11" rx="4"/><rect x="737" y="49" width="59" height="11" rx="4"/><rect x="839" y="49" width="59" height="11" rx="4"/>
    </g>
    <g aria-hidden="true" fill="#293b47" stroke="#729094" strokeWidth="2"><rect x="49" y="377" width="41" height="54" rx="5"/><path d="M54 385H85M54 398H85M54 412H85"/><rect x="233" y="521" width="49" height="52" rx="4"/><path d="M235 538H280M257 524V572"/><rect x="733" y="546" width="58" height="33" rx="5"/><path d="M740 554H783M740 566H783"/></g>
    {STATIONS.map(station => { const task = me.tasks.find(t => t.id === station.id), active = task && !task.done; return <g key={station.id} transform={`translate(${station.x},${station.y})`} className={pinned === station.id ? "is-pinned" : ""}>
      <ellipse cy="10" rx="90" ry="80" fill={`url(#${light})`} aria-hidden="true"/>
      {pinned === station.id && <ellipse cy="8" rx="70" ry="61" fill="none" stroke="#ffe3a2" strokeWidth="3" strokeDasharray="6 5"/>}
      <StationArt id={station.id} active={active} done={task?.done}/>
      <rect x="-70" y="46" width="140" height="24" rx="8" fill="#122738" fillOpacity=".9"/>
      <text y="63" textAnchor="middle" fontSize="15" fontWeight="600" fill={task?.done ? "#bee8b4" : "#e4e8df"}>{station.area}</text>
    </g>; })}
    {WALLS.map((wall, i) => <g key={i} aria-hidden="true"><rect x={wall.x + 5} y={wall.y + 7} width={wall.w} height={wall.h} rx="5" fill="#07151d" fillOpacity=".6"/><rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} rx="5" fill="#637d89"/><path d={`M${wall.x + 3} ${wall.y + 4}v${wall.h - 8}`} stroke="#b4c9c5" strokeOpacity=".6" strokeWidth="3"/></g>)}
    <g aria-hidden="true"><ellipse cx="500" cy="330" rx="66" ry="48" fill="#0b202d"/><ellipse cx="500" cy="317" rx="65" ry="48" fill="#426271" stroke="#95b4b5" strokeWidth="3"/><ellipse cx="500" cy="310" rx="48" ry="32" fill="#233e51"/><path d="M482 310H518M500 292V328" stroke="#adbea4" strokeWidth="2"/><circle cx="500" cy="310" r="12" fill="#e0c57c"/><text x="500" y="393" textAnchor="middle" fontSize="13" letterSpacing="2" fill="#d1dccb">PLAZA DEL EQUIPO</text></g>
    {game.sabotage && REACTORS.map(r => <g key={r.id}><circle cx={r.x} cy={r.y} r="25" fill={game.sabotage.repaired.includes(r.id) ? "#4b9968" : "#ac424e"} stroke="#f2d4a5" strokeWidth="3"/><text x={r.x} y={r.y + 7} textAnchor="middle" fontSize="22" fill="white">{game.sabotage.repaired.includes(r.id) ? "✓" : "!"}</text></g>)}
    <rect width="1000" height="640" fill="#06121dfa" mask={`url(#${vision})`} pointerEvents="none"/>
    {game.bodies.map(b => { const owner = roster.find(p => p.id === b.id); return <g key={b.id}><circle cx={b.x} cy={b.y} r="23" fill="#422d40" stroke={owner.color} strokeWidth="3"/><text x={b.x} y={b.y + 7} textAnchor="middle" fill="#f5d7a6" fontSize="22">!</text><text x={b.x} y={b.y + 42} textAnchor="middle" fill="#efdcbd" fontSize="15">Señal perdida</text></g>; })}
    {game.players.map(p => { const member = roster.find(m => m.id === p.id); return <g key={p.id} className={`deduction-actor ${p.moving ? "is-moving" : ""} ${!p.alive ? "is-ghost" : ""}`} transform={`translate(${p.x},${p.y})`}>
      <ellipse cy="23" rx="27" ry="11" fill="#0005"/>
      <circle r="27" fill="none" stroke={member.color} strokeWidth={p.id === me.id ? 4 : 2}/>
      <image href={AREA_CHARACTERS.find(c => c.id === member.character)?.thumbnail} x="-31" y="-43" width="62" height="68" className="deduction-portrait"/>
      <text y="44" textAnchor="middle" fill={member.color} fontSize="16" fontWeight="700" stroke="#0b2b25" strokeWidth="4" paintOrder="stroke">{member.name}{p.id === me.id ? " · tú" : ""}</text>
    </g>; })}
  </svg>;
}
