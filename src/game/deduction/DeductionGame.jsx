import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, DoorOpen, Eye, Map as MapIcon, Shield, Users } from "lucide-react";
import { AREA_CHARACTERS } from "../roster.js";
import { arenaEndpoint, connectArena } from "../arenaConnection.js";
import { readPlayerName, savePlayerName } from "../scoreboard.js";
import { PLAYER_COLORS, distance } from "./rules.js";
import { DeductionOverlay, MovementControls } from "./controls.jsx";
import WorkshopMap from "./WorkshopMap.jsx";
import PracticeWorkshop from "./PracticeWorkshop.jsx";
import { WORKSHOP_MAPS, WORKSHOP_VERSION, mapForGame, canSeeOnMap } from "./maps.js";
import TaskPanel from "./TaskPanel.jsx";
import WorkshopMeeting, { WorkshopVerdict } from "./WorkshopMeeting.jsx";
import { taskDescription } from "./workshopTasks.js";
import { communicationsDown, repairTargets } from "./workshopSabotage.js";
import { EliminateButton, SabotagePicker, SabotageBanner, MissionCargo } from "./WorkshopActions.jsx";
import { useWorkshopAmbience } from "./useWorkshopAmbience.js";
import WorkshopPlan from "./WorkshopPlan.jsx";
import { DEDUCTION_ROOM_CODE_VERSION, DEDUCTION_ROOM_CODE_EXAMPLE, deductionCodeFromHash, isDeductionRoomCode, normalizeDeductionRoomCode } from "./roomConfig.js";
import { createWorkshopMotion, workshopInput } from "./motion.js";
import { receiveSignalEvents } from "./signalEvents.js";
import { GhostGuide, SignalLossScene } from "./SignalReaction.jsx";
import { lobbyGuidance, workshopObjective } from "./orientation.js";
import "./deduction.css";

const sessionKey = "geo_deduction_session_v1";
function readSession() { try { const s = JSON.parse(sessionStorage.getItem(sessionKey)); return isDeductionRoomCode(s?.code) && /^[a-f0-9]{64}$/.test(s?.token) ? s : null; } catch { return null; } }
function endpoint() { const arena = arenaEndpoint(); return arena ? arena.replace(/\/arena$/, "/deduccion") : null; }
const portrait = id => AREA_CHARACTERS.find(c => c.id === id)?.thumbnail;
const fmt = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function DeductionGame() {
  const [reaction, setReaction] = useState(null);
  const [sabotagePicker,setSabotagePicker]=useState(false);
  const [ambient,toggleAmbient]=useWorkshopAmbience();
  const receipt = useRef(null), blockedInput = useRef(false);
  const [practice, setPractice] = useState(false), [mapId, setMapId] = useState("boreal"), [planShown, setPlanShown] = useState(false), [touchSettingsOpen, setTouchSettingsOpen] = useState(false);
  const [name, setName] = useState(readPlayerName), [character, setCharacter] = useState("tecnoia"), [code, setCode] = useState(() => deductionCodeFromHash(location.hash));
  const [state, setState] = useState(null), [selfId, setSelfId] = useState(null), [status, setStatus] = useState("idle"), [error, setError] = useState(""), [saved, setSaved] = useState(readSession), [copied, setCopied] = useState(false), [roleShown, setRoleShown] = useState(false), [pinned, setPinned] = useState(null), [leaving, setLeaving] = useState(false);
  const resultHeading = useRef(null), connection = useRef(null), latest = useRef(null), keys = useRef(new Set()), pointers = useRef(new Map()), mounted = useRef(true), pendingAttempt = useRef(0);
  const motion = useRef(null);
  if (!motion.current) motion.current = createWorkshopMotion();
  const readInput = useCallback(() => latest.current?.game?.phase !== "playing" || document.hidden || blockedInput.current ? { x: 0, y: 0 } : workshopInput(keys.current, pointers.current), []);
  const flushInput = () => connection.current?.flushInputs();
  const map = mapForGame(state?.game || {mapId:state?.mapId || mapId}), STATIONS = map.stations;
  const game = state?.game, me = game?.self, active = game && game.phase !== "finished", connected = status === "connected", url = endpoint(), solving = !!me?.puzzle;
  const signalScene = reaction?.perspective === "victim" || reaction?.perspective === "actor";
  blockedInput.current = leaving || solving || planShown || signalScene || touchSettingsOpen || sabotagePicker;
  useEffect(() => { if (!reaction) return; const timer = setTimeout(() => setReaction(null), 2200); return () => clearTimeout(timer); }, [reaction]);
  useEffect(() => { if (game?.phase === "finished" && !signalScene) { window.scrollTo({ top: 0, behavior: "instant" }); resultHeading.current?.focus({ preventScroll: true }); } }, [game?.phase, signalScene]);
  const neutral = () => { keys.current.clear(); pointers.current.clear(); connection.current?.flushInputs(); };
  const act = (action, values = {}) => {
    const current=latest.current?.game;if(!current||status!=="connected")return;
    if(action==="sabotage"&&values.sabotageKind===undefined){if(current.phase==="playing"&&current.self.alive&&current.self.role==="infiltrator"&&!current.sabotage&&!current.self.sabotageIn)setSabotagePicker(true);return;}
    if(action==="task"){const objective=workshopObjective(current,pinned);if(objective.repair)action="repair";else values={...values,taskId:objective.taskId};}
    connection.current?.send({t:"act",round:latest.current.round,action,...values});
  };
  const actionRef = useRef(act); actionRef.current = act;
  const closeConnection = useCallback(() => { mounted.current = false; pendingAttempt.current++; connection.current?.close(); }, []);
  useEffect(() => { mounted.current = true; return closeConnection; }, [closeConnection]);
  useEffect(() => {
    neutral();
    if (!active || game.phase !== "playing" || !connected || leaving || solving || planShown || signalScene || touchSettingsOpen || sabotagePicker) return;
    const moveKeys = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
    const down = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.closest?.("input,select,textarea,[contenteditable=true]")) return; if (moveKeys[e.code]) { e.preventDefault(); keys.current.add(moveKeys[e.code]); connection.current?.flushInputs(); } else if (!e.repeat && { KeyE: "task", KeyR: "report", KeyM: "meeting", KeyQ: "eliminate", KeyF: "sabotage" }[e.code]) { e.preventDefault(); actionRef.current({ KeyE: "task", KeyR: "report", KeyM: "meeting", KeyQ: "eliminate", KeyF: "sabotage" }[e.code]); } };
    const up = e => { keys.current.delete(moveKeys[e.code]); connection.current?.flushInputs(); };
    const clear = () => { neutral(); connection.current?.flushInputs(); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", clear); document.addEventListener("visibilitychange", clear);
    return () => { neutral(); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", clear); document.removeEventListener("visibilitychange", clear); };
  }, [active, game?.phase, connected, leaving, solving, planShown, signalScene, touchSettingsOpen, sabotagePicker]);
  useEffect(() => { setRoleShown(false); setPinned(null); setLeaving(false); setPlanShown(false); setSabotagePicker(false); setTouchSettingsOpen(false); setReaction(null); }, [state?.round]);
  useEffect(() => { if (game?.phase !== "playing") { setPlanShown(false); setSabotagePicker(false); } }, [game?.phase]);
  const begin = async (type, recovery = null) => {
    if (!url) return;
    if (type === "join" && !isDeductionRoomCode(normalizeDeductionRoomCode(code))) { setError("Escribe el código con el formato 7A7B7: 7, letra, 7, letra, 7."); return; }
    const attempt = ++pendingAttempt.current;
    connection.current?.close(); neutral(); setError(""); setStatus("connecting");
    try {
      const health = new URL(url); health.protocol = health.protocol === "wss:" ? "https:" : "http:"; health.pathname = "/health";
      const response = await fetch(health, { signal: AbortSignal.timeout(75000) });
      const healthData = await response.json();
      if (!response.ok || !healthData.modes?.includes("deduction") || healthData.workshopVersion !== WORKSHOP_VERSION) throw Error("Los mapas nuevos todavía están en vista previa. Puedes probarlos en solitario; las salas se habilitarán al actualizar el servidor.");
      if (healthData.signalEffectsVersion !== 1) throw Error("Las salas aún no tienen esta versión. Puedes explorar y ver la animación en solitario.");
      if (healthData.roomCodeVersion !== DEDUCTION_ROOM_CODE_VERSION) throw Error("Los códigos de sala se están actualizando. Intenta conectar de nuevo en unos minutos.");
    } catch (e) { if (mounted.current && attempt === pendingAttempt.current) { setError(e.name === "TimeoutError" ? "El servidor tardó en despertar. Intenta conectar otra vez." : e.message === "Failed to fetch" ? "No se pudo contactar al servidor. Revisa la conexión e inténtalo otra vez." : e.message); setStatus("offline"); } return; }
    if (!mounted.current || attempt !== pendingAttempt.current) return;
    const client = connectArena({ url, credential: recovery, inputHz: 20, reconnectMs: 29000, onStatus: value => { if (!mounted.current || attempt !== pendingAttempt.current) return; setStatus(value); if (value !== "connected") motion.current.reset(); }, onMessage: data => {
      if (!mounted.current || attempt !== pendingAttempt.current) return;
      if (data.t === "error") { setError(data.message); if (data.recoveryFailed) { setSaved(null); setState(null); latest.current = null; try { sessionStorage.removeItem(sessionKey); } catch { /* Optional recovery. */ } } return; }
      if (data.t === "expired") { client.close(); setStatus("offline"); setError("La sala terminó. Puedes crear otra."); setSaved(null); setState(null); latest.current = null; try { sessionStorage.removeItem(sessionKey); } catch { /* Optional recovery. */ } return; }
      if (data.t === "joined") { receipt.current = null; setReaction(null); setSelfId(data.side); const value = { code: data.code, token: data.token }; setCode(data.code); setSaved(value); savePlayerName(name); try { sessionStorage.setItem(sessionKey, JSON.stringify(value)); } catch { /* Optional recovery. */ } }
      if (data.t === "state") {
        const received = receiveSignalEvents(receipt.current, data); receipt.current = received.receipt;
        if (received.reaction) { neutral(); setPlanShown(false); setSabotagePicker(false); setTouchSettingsOpen(false); setReaction(received.reaction); }
        latest.current = data; setState(data);
      }
    } });
    connection.current = client;
    if (!recovery) client.send({ t: type, name, character, mapId, code: normalizeDeductionRoomCode(code) });
    client.startInputs(readInput, (message, at) => motion.current.sent(message, at));
  };
  const leave = () => { pendingAttempt.current++; connection.current?.send({ t: "leave" }); connection.current?.close(); connection.current = null; neutral(); latest.current = null; setState(null); setSelfId(null); setSaved(null); setStatus("idle"); setError(""); setLeaving(false); setReaction(null); receipt.current = null; try { sessionStorage.removeItem(sessionKey); } catch { /* Optional. */ } };
  const invite = async () => { const link = new URL(location.href); link.hash = `deduccion=${state.code}`; try { await navigator.clipboard.writeText(link.href); setCopied(true); } catch { setError(`Comparte el código ${state.code}.`); } };
  const isHost = state && state.host === selfId;
  const ownMember = state?.players.find(p => p.id === selfId);
  const closeTask = me && [workshopObjective(game,pinned).target].find(s=>s&&distance(me,s)<=64&&canSeeOnMap(map,me,s)), closeReactor = me && repairTargets(map,game.sabotage).find(r=>distance(me,r)<=64&&canSeeOnMap(map,me,r));
  const closeBody = me?.alive && game.bodies.some(b => distance(me, b) <= 80 && canSeeOnMap(map, me, b));
  const objective = game && workshopObjective(game, pinned, connected);
  if (practice) return <PracticeWorkshop name={name} character={character} mapId={mapId} onExit={() => setPractice(false)}/>;
  return <section className={`deduction ${active || signalScene ? "deduction-match" : ""}`} aria-label="Sabotaje en el taller">
    {!state && <><header className="deduction-intro"><span className="deduction-eyebrow">1 en práctica · 4–8 en línea</span><h1>Sabotaje en el taller</h1><p>Un infiltrado se esconde entre los guardianes. Completen las tareas, compartan pistas y decidan en quién confiar.</p><div className="deduction-how"><span><Shield size={19}/> Guardianes: terminar tareas o encontrar al infiltrado</span><span><Eye size={19}/> Infiltrado: confundir y sabotear sin ser descubierto</span></div></header>
      <div className="workshop-map-picker" role="group" aria-label="Elegir escenario">{WORKSHOP_MAPS.map(m => <button key={m.id} aria-pressed={mapId===m.id} onClick={()=>setMapId(m.id)}><span className={`map-thumb theme-${m.theme}`} aria-hidden="true">{m.zones.map(z=><i key={z.id} style={{left:`${z.x/m.width*100}%`,top:`${z.y/m.height*100}%`,width:`${z.w/m.width*100}%`,height:`${z.h/m.height*100}%`}}/>)}</span><strong>{m.name}</strong><small>{m.description}</small></button>)}</div><div className="deduction-entry"><div><h2>Tu lugar en el equipo</h2><label>Tu alias<input value={name} onChange={e => setName(e.target.value)} maxLength={24} autoComplete="nickname" placeholder="Cómo te verá el equipo"/></label><label>Guardián<select value={character} onChange={e => setCharacter(e.target.value)}>{AREA_CHARACTERS.map(c => <option key={c.id} value={c.id}>{c.name} · {c.area}</option>)}</select></label><div className="deduction-chosen"><img src={portrait(character)} alt=""/><p>Todos se mueven a la misma velocidad. El rol se asigna en secreto al empezar.</p></div></div><div><div className="deduction-practice-entry"><span className="deduction-eyebrow">Un jugador · Sin espera</span><h2>Conoce el taller a tu ritmo</h2><p>Explora el taller animado, prueba las rutas de entrega, los sabotajes y un ensayo de reunión. Sin sala ni rivales.</p><button className="deduction-button" disabled={status === "connecting"} onClick={() => { pendingAttempt.current++; connection.current?.close(); connection.current = null; setStatus("idle"); setError(""); setPractice(true); }}>Probar en solitario</button></div><h2>Juega con tu equipo</h2><p>Se necesitan cuatro personas conectadas para empezar; pueden entrar hasta ocho.</p><button className="deduction-button" disabled={!url || status === "connecting" || name.trim().length < 2} onClick={() => begin("create")}><Users size={18}/> Crear sala</button><label>Código de sala<input value={code} onChange={e => setCode(e.target.value.toUpperCase())} maxLength={5} placeholder={DEDUCTION_ROOM_CODE_EXAMPLE} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-describedby="deduction-room-format"/></label><p id="deduction-room-format">Cada sala tiene su código: 7, letra, 7, letra, 7. Por ejemplo, {DEDUCTION_ROOM_CODE_EXAMPLE}.</p><button className="deduction-button secondary" disabled={!url || status === "connecting" || name.trim().length < 2} onClick={() => begin("join")}>Entrar con código</button>{saved && <button className="deduction-text-button" disabled={status === "connecting"} onClick={() => begin("resume", saved)}>Recuperar mi sala anterior</button>}</div></div>
      <details className="deduction-rules"><summary>Cómo se juega</summary><ol><li>Cada persona elige un guardián y marca «Estoy listo». Quien creó la sala inicia con 4–8 participantes.</li><li>Los guardianes tienen tres tareas. Algunas son rutas: prepara un paquete o módulo en una sala y completa la entrega en otra. Sigue el objetivo y pulsa la acción al acercarte.</li><li>El infiltrado puede simular tareas, desactivar guardianes cercanos o elegir energía crítica, luces, comunicaciones o puertas. Solo la energía crítica termina la ronda si no se repara; las demás fallas expiran.</li><li>Reporta una señal perdida o convoca tu única reunión desde la mesa central. Conversen 20 segundos y voten durante los siguientes 25.</li><li>Si pierdes tu señal, puedes seguir terminando tareas, pero ya no votas ni envías mensajes. La ronda continúa aunque cambies de pestaña.</li></ol><p>Ganan los guardianes al completar todas sus tareas o expulsar al infiltrado. El infiltrado gana si queda solo un guardián activo, falla la reparación o pasan ocho minutos de exploración.</p></details>
    </>}
    {state && !game && <div className="deduction-lobby"><header><span className="deduction-eyebrow">Tu equipo se está reuniendo</span><h1>Sala <span className="deduction-code">{state.code}</span></h1><p>{map.name} · {state.players.length}/8 participantes · Mínimo 4 · Un infiltrado</p><button className="deduction-button secondary" onClick={invite}><Copy size={17}/>{copied ? "Invitación copiada" : "Copiar invitación"}</button></header><div className="deduction-roster">{state.players.map(p => <article key={p.id} style={{ "--player-color": PLAYER_COLORS[p.id] }}><img src={portrait(p.character)} alt=""/><strong>{p.name}</strong><span>{!p.connected ? "Reconectando…" : p.ready ? "Listo ✓" : "Preparándose"}{p.id === state.host ? " · Organiza" : ""}</span></article>)}</div><div className="deduction-lobby-actions"><button className="deduction-button" disabled={!connected} onClick={() => connection.current.send({ t: "ready", ready: !ownMember?.ready })}>{ownMember?.ready ? "Dejar de estar listo" : "Estoy listo"}</button>{isHost && <button className="deduction-button secondary" disabled={!connected || state.players.length < 4 || !state.players.every(p => p.ready && p.connected)} onClick={() => connection.current.send({ t: "start" })}>Iniciar partida</button>}<button className="deduction-text-button" onClick={leave}>Salir de la sala</button></div><p role="status">{lobbyGuidance(state.players, selfId, state.host)}</p></div>}
    {active && <><header className="deduction-hud"><div><strong>Sabotaje en el taller</strong><small>{map.name} · Sala {state.code} · {fmt(game.remaining)} · {status === "reconnecting" ? "Reconectando…" : "En línea"}</small></div><div className="deduction-team-progress">{communicationsDown(game)?<span>Progreso sin señal</span>:<><span>Tareas del equipo</span><progress max={game.progress.total} value={game.progress.done} aria-label="Tareas del equipo"/><strong>{game.progress.done}/{game.progress.total}</strong></>}</div><button className="deduction-ambient-toggle" aria-label={ambient?"Reducir ambiente animado":"Activar ambiente animado"} aria-pressed={ambient} onClick={toggleAmbient}>✧</button><button className="deduction-exit" aria-label="Salir de la sala" onClick={() => setLeaving(true)}><DoorOpen size={20}/></button></header>
      <SabotageBanner game={game}/>
      {!me.alive && <GhostGuide/>}
      <div className="deduction-objective"><div><strong>{objective.title}</strong><span>{objective.hint}</span></div><button disabled={game.phase !== "playing" || solving || leaving} onClick={() => { neutral(); setPlanShown(true); }}><MapIcon size={17}/> Plano</button></div>
      <div className="deduction-play-area"><aside className="deduction-tasks"><button className="deduction-role-toggle" onClick={() => setRoleShown(s => !s)}><Eye size={16}/>{roleShown ? me.role === "infiltrator" ? "Eres el infiltrado" : "Eres guardián" : "Mostrar mi rol"}</button><h2>{me.role === "infiltrator" ? "Tu coartada" : "Tus tareas"}</h2>{communicationsDown(game)?<p className="comms-offline">Sin señal. Repara la antena.</p>:me.tasks.map(t=>{const info=taskDescription(map,t);return <button key={t.id} className={pinned===t.id?"is-pinned":""} aria-pressed={pinned===t.id} onClick={()=>setPinned(p=>p===t.id?null:t.id)}><span>{t.done?"✓":t.route?"▣":"◇"}</span><span>{info.title}<small>{info.detail}</small></span></button>;})}<small>{!me.alive ? "Eres una señal de apoyo. Puedes terminar tus tareas." : me.role === "infiltrator" ? "Tus tareas simulan una coartada; no suman al equipo." : "Las estaciones doradas tienen tareas pendientes."}</small></aside><div className="deduction-map-space">{objective.target && <span className="deduction-compass">{objective.target.area || objective.target.name} · {(() => { const target = objective.target, dx = target.x - me.x, dy = target.y - me.y; return distance(target, me) <= 64 && canSeeOnMap(map, me, target) ? "Al alcance" : Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "→" : "←" : dy > 0 ? "↓" : "↑"; })()}</span>}<WorkshopMap game={game} pinned={objective.target?.id} motion={motion.current} readInput={readInput} round={state.round} ackSeq={state.motionVersion === 1 ? state.inputAck : null} enabled={connected && !leaving && !solving && !planShown && !signalScene && !touchSettingsOpen && !sabotagePicker} ambient={ambient}/></div></div>
      <MissionCargo game={game}/><footer className="deduction-controls"><MovementControls pointers={pointers} onChange={flushInput} disabled={!connected || game.phase !== "playing" || leaving || solving || planShown || signalScene || sabotagePicker} settingsOpen={touchSettingsOpen} onSettingsChange={setTouchSettingsOpen}/><div className="deduction-context-actions"><button className="deduction-button" disabled={!connected || game.phase !== "playing" || (objective.repair ? !closeReactor : !closeTask) || !!me.channel || solving} onClick={() => act("task")}>{me.channel ? `Trabajando… ${Math.ceil(me.channel.remaining)} s` : `${objective.action||"Trabajar"} · E`}</button><button disabled={!connected || game.phase !== "playing" || !closeBody} onClick={() => act("report")}>Reportar · R</button><button disabled={!connected || game.phase !== "playing" || !me.alive || me.emergencyUsed || me.meetingIn > 0 || !!game.sabotage || distance(me, map.meeting) > 85} onClick={() => act("meeting")}>{me.emergencyUsed ? "Reunión usada" : me.meetingIn > 0 ? `Reunión · ${me.meetingIn}s` : "Reunión · M"}</button>{me.role === "infiltrator" && me.alive && <><EliminateButton game={game} connected={connected} onClick={() => act("eliminate")}/><button className="deduction-danger" disabled={!connected || game.phase !== "playing" || me.sabotageIn > 0 || !!game.sabotage} onClick={() => act("sabotage")}>Sabotear{me.sabotageIn ? ` · ${me.sabotageIn}s` : " · F"}</button></>}</div><small className="deduction-keyboard-help">Flechas o WASD para moverte. Acércate a una estación o persona para actuar.</small></footer>
      {sabotagePicker && game.phase === "playing" && !leaving && <SabotagePicker onClose={()=>setSabotagePicker(false)} onSelect={kind=>{act("sabotage",{sabotageKind:kind});setSabotagePicker(false);}}/>}
      {planShown && game.phase === "playing" && !leaving && <DeductionOverlay label="Plano del taller" onClose={() => setPlanShown(false)}><WorkshopPlan game={game} pinned={pinned} onSelect={id => { setPinned(id); setPlanShown(false); }} onClose={() => setPlanShown(false)}/></DeductionOverlay>}
      {me.puzzle && game.phase === "playing" && !leaving && <DeductionOverlay label="Misión interactiva"><TaskPanel puzzle={me.puzzle} station={STATIONS.find(s=>s.id===me.puzzle.station)||repairTargets(map,game.sabotage).find(s=>s.id===me.puzzle.station)} connected={connected} send={values=>act("taskStep",values)} close={()=>act("cancelTask")} exit={()=>setLeaving(true)}/></DeductionOverlay>}
      {game.phase === "reveal" && !leaving && <DeductionOverlay label="Tu rol secreto"><section className={`deduction-role-card ${me.role === "infiltrator" ? "is-infiltrator" : ""}`}><img src={portrait(state.players.find(p => p.id === me.id).character)} alt=""/><span>Tu rol es secreto</span><h2>{me.role === "infiltrator" ? "Eres el infiltrado" : "Eres un guardián"}</h2><p>{me.role === "infiltrator" ? "Gana su confianza, simula tareas y sabotea el taller sin ser descubierto." : "Completa tus tres tareas, observa al equipo y encuentra al infiltrado."}</p><strong>Comenzamos en {game.countdown}</strong></section></DeductionOverlay>}
      {game.phase === "meeting" && !leaving && <DeductionOverlay label="Reunión del equipo"><WorkshopMeeting key={game.meeting.startedAt} game={game} act={act} connected={connected} onLeave={() => setLeaving(true)}/></DeductionOverlay>}
      {game.phase === "verdict" && !leaving && <DeductionOverlay label="Resultado de la votación"><WorkshopVerdict game={game}/></DeductionOverlay>}
      {leaving && <DeductionOverlay label="Confirmar salida"><section className="deduction-role-card"><h2>¿Salir de esta ronda?</h2><p>Salir terminará esta ronda para el grupo. Podrán organizar otra en la misma sala.</p><button className="deduction-button" onClick={() => setLeaving(false)}>Seguir jugando</button><button className="deduction-text-button" onClick={leave}>Confirmar salida</button></section></DeductionOverlay>}
    </>}
    {signalScene && game && !leaving && ["playing","finished"].includes(game.phase) && <SignalLossScene event={reaction} roster={game.roster} onContinue={() => setReaction(null)}/>}
    {game?.phase === "finished" && !signalScene && <div className="deduction-result"><span className="deduction-eyebrow">El secreto sale a la luz</span><h1 ref={resultHeading} tabIndex={-1}>{game.winner === "guardians" ? "¡El taller está a salvo!" : game.winner === "infiltrator" ? "El infiltrado tomó el taller" : "La ronda terminó por una salida"}</h1><p>{({ tasks: "El equipo completó todas sus tareas.", vote: "El equipo descubrió al infiltrado.", numbers: "Quedó un solo guardián activo.", sabotage: "La energía no se reparó a tiempo.", time: "Pasaron ocho minutos de exploración.", abandon: "Una persona salió o no pudo reconectarse en 30 segundos. Pueden organizar otra ronda." })[game.reason]}</p><div className="deduction-roster">{game.roster.map(p => <article key={p.id} className={p.role === "infiltrator" ? "is-infiltrator" : ""}><img src={portrait(p.character)} alt=""/><strong>{p.name}</strong><span>{p.role === "infiltrator" ? "Infiltrado" : "Guardián"}</span></article>)}</div><details className="deduction-final-votes"><summary>Ver la última votación</summary>{game.lastVerdict ? <ul>{game.lastVerdict.votes.map(v => <li key={v.id}>{game.roster.find(p => p.id === v.id).name} → {v.target === "skip" ? "Omitir" : game.roster.find(p => p.id === v.target).name}</li>)}</ul> : <p>Esta ronda terminó sin votación.</p>}</details><div className="deduction-lobby-actions">{isHost ? <button className="deduction-button" disabled={!connected} onClick={() => connection.current.send({ t: "reset" })}>Volver a la sala y jugar otra</button> : <p>Quien organiza puede preparar otra ronda.</p>}<button className="deduction-text-button" onClick={leave}>Salir de la sala</button></div></div>}
    {status === "connecting" && <p className="deduction-notice" role="status">Preparando la conexión… El primer arranque puede tardar cerca de un minuto.</p>}
    {status === "reconnecting" && <p className="deduction-notice" role="status">Intentando recuperar la sala. La ronda continúa; tienes hasta 30 segundos para volver.</p>}
    {status === "offline" && state && <div className="deduction-notice" role="alert">Se perdió la conexión. {saved && <button onClick={() => begin("resume", saved)}>Intentar recuperar la sala</button>}<button onClick={leave}>Volver al inicio</button></div>}
    {error && <p className="deduction-notice" role="alert">{error}</p>}
  </section>;
}
