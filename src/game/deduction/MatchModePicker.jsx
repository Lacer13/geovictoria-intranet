import { WORKSHOP_MODES } from "./pursuitMode.js";
export default function MatchModePicker({mode,onChange}) {
  const chosen=WORKSHOP_MODES.find(m=>m.id===mode)||WORKSHOP_MODES[0];
  return <div className="workshop-mode-picker"><label>Modalidad<select value={mode} onChange={e=>onChange(e.target.value)}>{WORKSHOP_MODES.map(m=><option key={m.id} value={m.id}>{m.name}{m.id==="classic"?" · Misterio y votación":" · Escapar y hacer misiones"}</option>)}</select></label><p>{chosen.description}</p></div>;
}
