import { useEffect, useState } from "react";
import { Bot, Shield, Eye, Shuffle } from "lucide-react";
import { DeductionOverlay } from "./controls.jsx";
import { getWorkshopMap } from "./maps.js";

export default function BotMatchSetup({mapId,onStart,onClose}) {
  const [role,setRole]=useState("guardian"),[count,setCount]=useState(6),[specialRoles,setSpecialRoles]=useState(false),[infiltrators,setInfiltrators]=useState(1);
  useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=previous;};},[]);
  return <DeductionOverlay label="Preparar partida con bots" className="bot-setup-overlay" onClose={onClose}><section className="bot-match-setup">
    <span className="deduction-eyebrow"><Bot size={16}/> Juega a tu ritmo</span><h2>Un misterio para ti</h2><p>Explora {getWorkshopMap(mapId).name} con guardianes automáticos. Hacen tareas, investigan señales, sabotean y votan.</p>
    <fieldset><legend>¿Qué papel quieres jugar?</legend><div className="bot-role-picker">{[["guardian",Shield,"Guardián","Cumple misiones y descubre al infiltrado."],["infiltrator",Eye,"Infiltrado","Engaña al equipo y sabotea el taller."],["random",Shuffle,"Sorpresa","Descubre tu rol al comenzar."]].map(([value,Icon,title,hint])=><button type="button" key={value} aria-pressed={role===value} onClick={()=>setRole(value)}><Icon size={23}/><strong>{title}</strong><span>{hint}</span></button>)}</div></fieldset>
    <label>Tamaño del equipo<select value={count} onChange={e=>(()=>{const n=Number(e.target.value);setCount(n);if(n<7)setInfiltrators(1);})()}><option value={4}>Tú y 3 bots</option><option value={6}>Tú y 5 bots</option><option value={8}>Tú y 7 bots</option><option value={10}>Tú y 9 bots</option><option value={12}>Tú y 11 bots</option><option value={15}>Tú y 14 bots</option></select></label>
    <label>Infiltrados<select value={infiltrators} onChange={e=>{const n=Number(e.target.value);setInfiltrators(n);if(n===2&&count<7)setCount(8);}}><option value={1}>1 infiltrado</option><option value={2}>2 infiltrados · Al menos 7 personas</option></select></label><label className="workshop-optional-setting"><input type="checkbox" checked={specialRoles} onChange={e=>setSpecialRoles(e.target.checked)}/> Activar Vigía y Técnico</label><small>Habilidades al azar entre los guardianes. El personaje no cambia el rol.</small><p className="bot-setup-note">Puedes pausar la partida. No necesitas una sala ni conexión al servidor; las puntuaciones no se guardan.</p><button className="deduction-button" onClick={()=>onStart({role,count,specialRoles,infiltrators})}><Bot size={18}/>Comenzar partida con bots</button><button className="deduction-text-button" onClick={onClose}>Volver</button>
  </section></DeductionOverlay>;
}
