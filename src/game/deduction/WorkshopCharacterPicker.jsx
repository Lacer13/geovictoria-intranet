import { Check, X } from "lucide-react";
import { useEffect } from "react";
import { AREA_CHARACTERS } from "../roster.js";
import { DeductionOverlay } from "./controls.jsx";

export default function WorkshopCharacterPicker({intent,name,setName,character,setCharacter,code,onClose,onContinue}) {
  useEffect(()=>{const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=previous;};},[]);
  const selected=AREA_CHARACTERS.find(c=>c.id===character),entering=["create","join"].includes(intent);
  const title=entering?"Antes de entrar, elige tu personaje":"Elige tu personaje";
  return <DeductionOverlay label={title} className="workshop-character-overlay" onClose={onClose}><form className="workshop-character-picker" onSubmit={e=>{e.preventDefault();if(selected&&(!entering||name.trim().length>=2))onContinue();}}>
    <header><div><span className="deduction-eyebrow">{intent==="join"?`Sala ${code}`:intent==="lobby"?"Todavía no empieza la partida":"Tu guardián, tu elección"}</span><h2>{title}</h2></div><button type="button" className="discovery-close" aria-label="Cerrar elección de personaje" onClick={onClose}><X size={20}/></button></header>
    <p>Toca un personaje. Todos se mueven igual y tu elección no determina si serás guardián o infiltrado.</p>
    {entering&&<label>Tu alias<input value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={24} required autoComplete="nickname" placeholder="Cómo te verá el equipo"/></label>}
    <div className="workshop-character-grid" role="group" aria-label="Elegir entre los doce personajes">{AREA_CHARACTERS.map(c=><button type="button" key={c.id} aria-pressed={c.id===character} onClick={()=>setCharacter(c.id)} aria-label={`Elegir ${c.name}`}><img src={c.thumbnail} alt="" width="72" height="72"/><strong>{c.name}</strong><small>{c.area}</small>{c.id===character&&<Check size={17} className="character-choice-check" aria-hidden="true"/>}</button>)}</div>
    <footer><span role="status">Elegido: <strong>{selected?.name}</strong></span><button className="deduction-button" type="submit" disabled={!selected||entering&&name.trim().length<2}>{intent==="create"?"Crear sala":intent==="join"?"Entrar a la sala":intent==="lobby"?"Guardar personaje":"Usar personaje"} · {selected?.name}</button></footer>
    {intent==="lobby"&&<small>Si cambias el personaje, confirma «Estoy listo» otra vez.</small>}
  </form></DeductionOverlay>;
}
