import WorkshopCharacterPicker from "./WorkshopCharacterPicker.jsx";
import WorkshopMatchGuide, { MatchGuideButton } from "./WorkshopMatchGuide.jsx";
import WorkshopCameraGuide, { CameraConsoleButton } from "./WorkshopCameraGuide.jsx";
import { CAMERA_CONSOLE_VERSION } from "./workshopDiscovery.js";
import { PURSUIT_VERSION } from "./pursuitMode.js";
import { GROUPS_VERSION, minimumPlayers } from "./matchConfig.js";
import { SPECIAL_ROLES, SPECIAL_ROLES_VERSION, roleAbilityTarget } from "./specialRoles.js";
import { SCENARIO_TASKS_VERSION } from "./taskChallenges.js";
import { MEETING_MESSAGES_VERSION } from "./meetingMessages.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, DoorOpen, Eye, Map as MapIcon, Pause, Play, Bot, BookOpen } from "lucide-react";
import { AREA_CHARACTERS } from "../roster.js";
import { arenaEndpoint, connectArena } from "../arenaConnection.js";
import { readPlayerName, savePlayerName } from "../scoreboard.js";
import { PLAYER_COLORS, distance, VERDICT_REVEAL_VERSION, REPORT_SCENE_VERSION, SUPPORT_MOTION_VERSION } from "./rules.js";
import { DeductionOverlay, MovementControls } from "./controls.jsx";
import WorkshopMap from "./WorkshopMap.jsx";
import { DiscoveryHelp, DiscoveryInspection, DiscoveryTravel } from "./WorkshopDiscovery.jsx";
import { nearestDiscovery } from "./workshopDiscovery.js";
import PracticeWorkshop from "./PracticeWorkshop.jsx";
import BotMatchSetup from "./BotMatchSetup.jsx";
import { connectWorkshopBots } from "./botConnection.js";
import { WORKSHOP_VERSION, mapForGame, canSeeOnMap } from "./maps.js";
import TaskPanel from "./TaskPanel.jsx";
import WorkshopMeeting, { WorkshopVerdict } from "./WorkshopMeeting.jsx";
import WorkshopTasks from "./WorkshopTasks.jsx";
import WorkshopEntry from "./WorkshopEntry.jsx";
import WorkshopActionBar from "./WorkshopActionBar.jsx";
import { communicationsDown, repairTargets } from "./workshopSabotage.js";
import { SabotagePicker, SabotageBanner, MissionCargo } from "./WorkshopActions.jsx";
import { useWorkshopAmbience } from "./useWorkshopAmbience.js";
import WorkshopPlan from "./WorkshopPlan.jsx";
import { DEDUCTION_ROOM_CODE_VERSION, CHARACTER_CHOICE_VERSION, deductionCodeFromHash, isDeductionRoomCode, normalizeDeductionRoomCode } from "./roomConfig.js";
import { createWorkshopMotion, workshopInput } from "./motion.js";
import { receiveSignalEvents } from "./signalEvents.js";
import { GhostGuide, SignalLossScene } from "./SignalReaction.jsx";
import { lobbyGuidance, workshopObjective, workshopInteraction } from "./orientation.js";
import "./deduction.css";
import "./workshopTheme.css";

const sessionKey = "geo_deduction_session_v1";
function readSession() { try { const s = JSON.parse(sessionStorage.getItem(sessionKey)); return isDeductionRoomCode(s?.code) && /^[a-f0-9]{64}$/.test(s?.token) ? s : null; } catch { return null; } }
function endpoint() { const arena = arenaEndpoint(); return arena ? arena.replace(/\/arena$/, "/deduccion") : null; }
const portrait = id => AREA_CHARACTERS.find(c => c.id === id)?.thumbnail;
const fmt = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function DeductionGame() {
  const [reaction, setReaction] = useState(null);
  const [entryIntent,setEntryIntent]=useState(null);
  const [cameraHelp,setCameraHelp]=useState(false);
  const [guideShown,setGuideShown]=useState(false);
  const [mode,setMode]=useState("classic");
  const [infiltrators,setInfiltrators]=useState(1);
  const [specialRoles,setSpecialRoles]=useState(false);
  const [botSetup,setBotSetup]=useState(false);
  const [discoveryHelp,setDiscoveryHelp]=useState(false);
  const [sabotagePicker,setSabotagePicker]=useState(false);
  const [ambient,toggleAmbient]=useWorkshopAmbience();
  const receipt = useRef(null), blockedInput = useRef(false);
  const [practice, setPractice] = useState(false), [mapId, setMapId] = useState("boreal"), [planShown, setPlanShown] = useState(false), [touchSettingsOpen, setTouchSettingsOpen] = useState(false);
  const [name, setName] = useState(readPlayerName), [character, setCharacter] = useState("tecnoia"), [code, setCode] = useState(() => deductionCodeFromHash(location.hash));
  const [state, setState] = useState(null), [selfId, setSelfId] = useState(null), [status, setStatus] = useState("idle"), [error, setError] = useState(""), [saved, setSaved] = useState(readSession), [copied, setCopied] = useState(false), [roleShown, setRoleShown] = useState(false), [pinned, setPinned] = useState(null), [leaving, setLeaving] = useState(false);
  const resultHeading = useRef(null), connection = useRef(null), latest = useRef(null), keys = useRef(new Set()), pointers = useRef(new Map()), mounted = useRef(true), pendingAttempt = useRef(0);
  const motion = useRef(null);
  if (!motion.current) motion.current = createWorkshopMotion();
  const readInput = useCallback(() => latest.current?.game?.phase !== "playing" || latest.current?.paused || document.hidden || blockedInput.current ? { x: 0, y: 0 } : workshopInput(keys.current, pointers.current), []);
  const flushInput = () => connection.current?.flushInputs();
  const map = mapForGame(state?.game || {mapId:state?.mapId || mapId}), STATIONS = map.stations;
  const game = state?.game, me = game?.self, active = game && game.phase !== "finished", connected = status === "connected", url = endpoint(), solving = !!me?.puzzle || !!game?.discovery?.inspection || !!game?.discovery?.travel;
  const pursuit=game?.mode==="pursuit";
  const signalScene = reaction?.perspective === "victim" || reaction?.perspective === "actor";
  const localBots=!!state?.localBots,paused=localBots&&state.paused;
  blockedInput.current = paused || leaving || solving || planShown || signalScene || touchSettingsOpen || sabotagePicker || cameraHelp || discoveryHelp || guideShown;
  useEffect(()=>{if(game?.discovery?.inspection&&pinned==="console")setPinned(null);},[game?.discovery?.inspection,pinned]);
  useEffect(() => { if (!reaction) return; const timer = setTimeout(() => setReaction(null), 2200); return () => clearTimeout(timer); }, [reaction]);
  useEffect(() => { if (game?.phase === "finished" && !signalScene) { window.scrollTo({ top: 0, behavior: "instant" }); resultHeading.current?.focus({ preventScroll: true }); } }, [game?.phase, signalScene]);
  const neutral = () => { keys.current.clear(); pointers.current.clear(); connection.current?.flushInputs(); };
  const act = (action, values = {}) => {
    const current=latest.current?.game;if(!current||status!=="connected"||latest.current.paused)return;
    if(current.mode==="pursuit"&&["report","meeting","sabotage","ability","interact"].includes(action))return;
    if(action==="sabotage"&&values.sabotageKind===undefined){if(current.phase==="playing"&&current.self.alive&&current.self.role==="infiltrator"&&!current.sabotage&&!current.self.sabotageIn)setSabotagePicker(true);return;}
    if(action==="interact"){const target=nearestDiscovery(current);if(!target)return;values={id:target.id};action=target.kind==="console"?"inspect":"passage";}
    if(action==="ability"&&current.self.special?.id==="watcher"){const target=roleAbilityTarget(current);if(!target)return;values={target:target.id};}
    if(action==="task"){const interaction=workshopInteraction(current,pinned);if(!interaction)return;action=interaction.kind;values=interaction.taskId?{...values,taskId:interaction.taskId}:values;}
    connection.current?.send({t:"act",round:latest.current.round,action,...values});
  };
  const actionRef = useRef(act); actionRef.current = act;
  const closeConnection = useCallback(() => { mounted.current = false; pendingAttempt.current++; connection.current?.close(); }, []);
  useEffect(() => { mounted.current = true; return closeConnection; }, [closeConnection]);
  useEffect(() => {
    neutral();
    if (!active || game.phase !== "playing" || !connected || paused || leaving || solving || planShown || signalScene || touchSettingsOpen || sabotagePicker || cameraHelp || discoveryHelp || guideShown) return;
    const moveKeys = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
    const down = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.closest?.("input,select,textarea,[contenteditable=true]")) return; if(e.code==="Escape"&&localBots){e.preventDefault();neutral();connection.current?.send({t:"pause",paused:true});return;} if (moveKeys[e.code]) { e.preventDefault(); keys.current.add(moveKeys[e.code]); connection.current?.flushInputs(); } else if (!e.repeat && { KeyE: "task", KeyR: "report", KeyM: "meeting", KeyQ: "eliminate", KeyF: "sabotage", KeyG: "interact", KeyH: "ability" }[e.code]) { e.preventDefault(); actionRef.current({ KeyE: "task", KeyR: "report", KeyM: "meeting", KeyQ: "eliminate", KeyF: "sabotage", KeyG: "interact", KeyH: "ability" }[e.code]); } };
    const up = e => { keys.current.delete(moveKeys[e.code]); connection.current?.flushInputs(); };
    const clear = () => { neutral(); connection.current?.flushInputs(); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", clear); document.addEventListener("visibilitychange", clear);
    return () => { neutral(); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", clear); document.removeEventListener("visibilitychange", clear); };
  }, [active, game?.phase, connected, paused, localBots, leaving, solving, planShown, signalScene, touchSettingsOpen, sabotagePicker, cameraHelp, discoveryHelp, guideShown]);
  useEffect(()=>{
    if(!localBots)return;
    const hidden=()=>{if(document.hidden){keys.current.clear();pointers.current.clear();connection.current?.send({t:"pause",paused:true});}};
    document.addEventListener("visibilitychange",hidden);return()=>document.removeEventListener("visibilitychange",hidden);
  },[localBots]);
  useEffect(() => { setEntryIntent(null); setGuideShown(false); setCameraHelp(false); setDiscoveryHelp(false); setRoleShown(false); setPinned(null); setLeaving(false); setPlanShown(false); setSabotagePicker(false); setTouchSettingsOpen(false); setReaction(null); }, [state?.round]);
  useEffect(() => { if (game?.phase !== "playing") { setGuideShown(false); setCameraHelp(false); setDiscoveryHelp(false); setPlanShown(false); setSabotagePicker(false); } }, [game?.phase]);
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
      if (healthData.verdictRevealVersion !== VERDICT_REVEAL_VERSION) throw Error("Las nuevas escenas de votación se están actualizando. Prueba de nuevo en unos minutos; puedes verlas en práctica.");
      if (healthData.reportSceneVersion !== REPORT_SCENE_VERSION) throw Error("Las escenas de reporte se están actualizando. Puedes jugar con bots mientras terminan de publicarse.");
      if (healthData.supportMotionVersion !== SUPPORT_MOTION_VERSION) throw Error("El modo apoyo se está actualizando. Puedes jugar con bots mientras se habilita esta versión en línea.");
      if (healthData.meetingMessagesVersion !== MEETING_MESSAGES_VERSION) throw Error("Las nuevas pistas se están actualizando. Puedes probar las reuniones en práctica o jugar con bots.");
      if (healthData.characterChoiceVersion !== CHARACTER_CHOICE_VERSION) throw Error("La elección de personajes se está actualizando. Puedes probar el taller con bots.");
      if (healthData.cameraConsoleVersion !== CAMERA_CONSOLE_VERSION) throw Error("Las cámaras de los tres mapas se están actualizando. Puedes probarlas en solitario o con bots.");
      if (healthData.pursuitVersion !== PURSUIT_VERSION) throw Error("La nueva modalidad se está actualizando. Puedes probarla con bots.");
      if (healthData.groupsVersion !== GROUPS_VERSION) throw Error("Las salas ampliadas se están actualizando. Puedes jugar con bots mientras se habilitan.");
      if (healthData.specialRolesVersion !== SPECIAL_ROLES_VERSION) throw Error("Los roles opcionales se están actualizando. Puedes probarlos con bots.");
      if (healthData.scenarioTasksVersion !== SCENARIO_TASKS_VERSION) throw Error("Las misiones por escenario se están actualizando. Puedes probarlas en práctica o con bots.");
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
    if (!recovery) client.send({ t: type, name, character, mapId, mode, specialRoles, infiltrators, code: normalizeDeductionRoomCode(code) });
    client.startInputs(readInput, (message, at) => motion.current.sent(message, at));
  };
  const beginBots = options => {
    pendingAttempt.current++;connection.current?.close();neutral();motion.current.reset();receipt.current=null;setReaction(null);setError("");setBotSetup(false);setSelfId(0);setStatus("connected");savePlayerName(name);
    const client=connectWorkshopBots({name,character,mapId,...options,seed:crypto.getRandomValues(new Uint32Array(1))[0]},data=>{
      const received=receiveSignalEvents(receipt.current,data);receipt.current=received.receipt;
      if(received.reaction){keys.current.clear();pointers.current.clear();setPlanShown(false);setSabotagePicker(false);setReaction(received.reaction);}
      latest.current=data;setState(data);
    });connection.current=client;client.startInputs(readInput);
  };
  const leave = () => { const wasLocal=latest.current?.localBots;pendingAttempt.current++; connection.current?.send({ t: "leave" }); connection.current?.close(); connection.current = null; neutral(); latest.current = null; setState(null); setSelfId(null); if(!wasLocal)setSaved(null);setStatus("idle"); setError(""); setLeaving(false); setReaction(null); receipt.current = null; if(!wasLocal)try { sessionStorage.removeItem(sessionKey); } catch { /* Optional. */ } };
  const invite = async () => { const link = new URL(location.href); link.hash = `deduccion=${state.code}`; try { await navigator.clipboard.writeText(link.href); setCopied(true); } catch { setError(`Comparte el código ${state.code}.`); } };
  const isHost = state && state.host === selfId;
  const ownMember = state?.players.find(p => p.id === selfId);
  const interaction = game && workshopInteraction(game,pinned,connected);
  const objective = game && workshopObjective(game, pinned, connected);
  if (practice) return <PracticeWorkshop name={name} character={character} mapId={mapId} onExit={() => setPractice(false)}/>;
  return <section className={`deduction ${active || signalScene ? "deduction-match" : ""}`} aria-label="Sabotaje en el taller">
    {!state && <WorkshopEntry mode={mode} setMode={value=>{setMode(value);if(value==="pursuit"){setInfiltrators(1);setSpecialRoles(false);}}} infiltrators={infiltrators} setInfiltrators={setInfiltrators} specialRoles={specialRoles} setSpecialRoles={setSpecialRoles} name={name} setName={setName} character={character} onChooseCharacter={()=>setEntryIntent("choose")} mapId={mapId} setMapId={setMapId} code={code} setCode={setCode} connecting={status==="connecting"} online={!!url} saved={saved} onBots={()=>setBotSetup(true)} onCreate={()=>setEntryIntent("create")} onJoin={()=>{if(!isDeductionRoomCode(normalizeDeductionRoomCode(code))){setError("Escribe el código con el formato 7A7B7.");return;}setEntryIntent("join");}} onResume={()=>begin("resume",saved)} onPractice={()=>{pendingAttempt.current++;connection.current?.close();connection.current=null;setStatus("idle");setError("");setPractice(true);}}/>}
    {entryIntent&&<WorkshopCharacterPicker intent={entryIntent} name={name} setName={setName} character={character} setCharacter={setCharacter} code={normalizeDeductionRoomCode(code)} onClose={()=>{if(entryIntent==="lobby"&&ownMember)setCharacter(ownMember.character);setEntryIntent(null);}} onContinue={()=>{const intent=entryIntent;setEntryIntent(null);if(intent==="lobby")connection.current?.send({t:"character",character});else if(intent==="create"||intent==="join")begin(intent);}}/>}
    {botSetup && !state && <BotMatchSetup mapId={mapId} onClose={()=>setBotSetup(false)} onStart={beginBots}/>}
    {state && !game && <div className="deduction-lobby"><header><span className="deduction-eyebrow">Tu equipo se está reuniendo</span><h1>Sala <span className="deduction-code">{state.code}</span></h1><p>{state.mode==="pursuit"?"Persecución":"Clásico"} · {map.name} · {state.players.length}/15 participantes · Mínimo {minimumPlayers(state.infiltrators)} · {state.mode==="pursuit"?"Un perseguidor conocido":`${state.infiltrators||1} infiltrado${state.infiltrators===2?"s":""}`}{state.specialRoles?" · Roles especiales activados":""}</p><button className="deduction-button secondary" onClick={invite}><Copy size={17}/>{copied ? "Invitación copiada" : "Copiar invitación"}</button></header><div className="deduction-roster">{state.players.map(p => <article key={p.id} className={p.ready&&p.connected?"is-ready":""} style={{ "--player-color": PLAYER_COLORS[p.id] }}><img src={portrait(p.character)} alt=""/><strong>{p.name}</strong><span>{!p.connected ? "Reconectando…" : p.ready ? "Listo ✓" : "Preparándose"}{p.id === state.host ? " · Organiza" : ""}</span></article>)}</div><div className="deduction-lobby-actions"><button className="deduction-button secondary" disabled={!connected} onClick={()=>{setCharacter(ownMember?.character||character);setEntryIntent("lobby");}}>Cambiar personaje</button><button className={`deduction-button ${ownMember?.ready?"secondary":""}`} disabled={!connected} onClick={() => connection.current.send({ t: "ready", ready: !ownMember?.ready })}>{ownMember?.ready ? "Dejar de estar listo" : "Estoy listo"}</button>{isHost && <button className="deduction-button" disabled={!connected || state.players.length < minimumPlayers(state.infiltrators) || !state.players.every(p => p.ready && p.connected)} onClick={() => connection.current.send({ t: "start" })}>Iniciar partida</button>}<button className="deduction-text-button" onClick={leave}>Salir de la sala</button></div><div className="workshop-lobby-progress"><span>{state.players.filter(p=>p.ready&&p.connected).length} listos de {state.players.length}</span><progress value={state.players.filter(p=>p.ready&&p.connected).length} max={Math.max(minimumPlayers(state.infiltrators),state.players.length)} aria-label="Participantes listos"/></div><p role="status">{lobbyGuidance(state.players, selfId, state.host,minimumPlayers(state.infiltrators))}</p></div>}
    {active && <><header className="deduction-hud"><div><strong>{pursuit?"Persecución en el taller":"Sabotaje en el taller"}</strong><small>{map.name} · {localBots?`${state.players.length-1} bots`:"Sala "+state.code} · {fmt(game.remaining)} · {localBots?"Partida individual":status === "reconnecting" ? "Reconectando…" : "En línea"}</small></div><div className="deduction-team-progress">{communicationsDown(game)?<span>Progreso sin señal</span>:<><span title="Al completar las tareas de todos los guardianes, también en modo apoyo, el equipo gana.">Tareas para ganar</span><progress max={game.progress.total} value={game.progress.done} aria-label="Tareas del equipo"/><strong>{game.progress.done}/{game.progress.total}</strong></>}</div>{localBots&&<button className="bot-pause-button" aria-label="Pausar partida con bots" onClick={()=>{neutral();connection.current.send({t:"pause",paused:true});}}><Pause size={17}/><span>Pausa</span></button>}<MatchGuideButton disabled={game.phase!=="playing"||solving||leaving||paused} onOpen={()=>{neutral();setGuideShown(true);}}/><button className="deduction-ambient-toggle" aria-label={ambient?"Reducir ambiente animado":"Activar ambiente animado"} aria-pressed={ambient} onClick={toggleAmbient}>✧</button><button className="deduction-exit" aria-label={localBots?"Salir de la partida con bots":"Salir de la sala"} onClick={() => setLeaving(true)}><DoorOpen size={20}/></button></header>
      <SabotageBanner game={game}/>
      {pursuit&&<div className="workshop-pursuit-status"><span>Perseguidor: <strong>{game.roster.find(p=>p.role==="infiltrator")?.name}</strong></span><span>{game.activeGuardians} guardianes activos · Misiones o resistir hasta el final</span></div>}
      {!me.alive && <GhostGuide/>}
      <div className="deduction-objective"><div><strong>{objective.title}</strong><span>{objective.hint}</span></div><div className="discovery-hud-tools"><CameraConsoleButton game={game} connected={connected&&!paused} blocked={solving||leaving||paused} onUse={()=>{neutral();act("inspect");}} onInfo={()=>{neutral();setCameraHelp(true);}}/>{!pursuit&&<button aria-label="Secretos del mapa" disabled={game.phase!=="playing"||solving||leaving} onClick={()=>{neutral();setDiscoveryHelp(true);}}><BookOpen size={17}/><span>Secretos del mapa</span></button>}<button disabled={game.phase !== "playing" || solving || leaving} onClick={() => { neutral(); setPlanShown(true); }}><MapIcon size={17}/> Plano</button></div></div>
      <div className="deduction-play-area"><WorkshopTasks mode={game.mode} map={map} me={me} activeId={objective.taskId} communicationsDown={communicationsDown(game)} onSelect={id=>setPinned(p=>p===id?null:id)} roleControl={<button className="deduction-role-toggle" onClick={()=>setRoleShown(s=>!s)}><Eye size={16}/>{roleShown?me.role==="infiltrator"?pursuit?"Perseguidor":`Infiltrado${me.allies?.length?" · Equipo: "+game.roster.filter(p=>me.allies.includes(p.id)).map(p=>p.name).join(", "):""}`:SPECIAL_ROLES[me.special?.id]?.name||"Eres guardián":"Mostrar mi rol"}</button>}/><div className="deduction-map-space">{objective.target && <span className="deduction-compass">{objective.target.area || objective.target.name} · {(() => { const target = objective.target, dx = target.x - me.x, dy = target.y - me.y; return distance(target, me) <= 64 && canSeeOnMap(map, me, target) ? "Al alcance" : Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "→" : "←" : dy > 0 ? "↓" : "↑"; })()}</span>}<WorkshopMap game={game} pinned={objective.target?.id} motion={motion.current} readInput={readInput} round={state.round} practice={localBots} ackSeq={state.motionVersion === 1 ? state.inputAck : null} enabled={connected && !paused && !leaving && !solving && !planShown && !signalScene && !touchSettingsOpen && !sabotagePicker && !cameraHelp && !discoveryHelp && !guideShown} ambient={ambient}/></div></div>
      <MissionCargo game={game}/><WorkshopActionBar game={game} connected={connected&&!paused} objective={objective} interaction={interaction} solving={solving} act={act}><MovementControls pointers={pointers} onChange={flushInput} localBots={localBots} disabled={!connected || paused || game.phase !== "playing" || leaving || solving || planShown || signalScene || sabotagePicker || cameraHelp || discoveryHelp || guideShown} settingsOpen={touchSettingsOpen} onSettingsChange={setTouchSettingsOpen}/></WorkshopActionBar>
      {cameraHelp&&!paused&&game.phase==="playing"&&!leaving&&<WorkshopCameraGuide game={game} onClose={()=>setCameraHelp(false)} onGuide={()=>{setPinned("console");setCameraHelp(false);}}/>}
      {guideShown&&!paused&&game.phase==="playing"&&!leaving&&<WorkshopMatchGuide settings={state} onClose={()=>setGuideShown(false)}/>}
      {discoveryHelp && !paused && game.phase==="playing" && !leaving && <DiscoveryHelp game={game} onClose={()=>setDiscoveryHelp(false)}/>}
      {!leaving && !paused && <DiscoveryInspection game={game} act={act} connected={connected}/>}
      <DiscoveryTravel game={game}/>
      {sabotagePicker && !paused && game.phase === "playing" && !leaving && <SabotagePicker onClose={()=>setSabotagePicker(false)} onSelect={kind=>{act("sabotage",{sabotageKind:kind});setSabotagePicker(false);}}/>}
      {planShown && !paused && game.phase === "playing" && !leaving && <DeductionOverlay label="Plano del taller" onClose={() => setPlanShown(false)}><WorkshopPlan game={game} pinned={pinned} onSelect={id => { setPinned(id); setPlanShown(false); }} onClose={() => setPlanShown(false)}/></DeductionOverlay>}
      {me.puzzle && !paused && game.phase === "playing" && !leaving && <DeductionOverlay label="Misión interactiva" onClose={()=>act("cancelTask")}><TaskPanel puzzle={me.puzzle} station={STATIONS.find(s=>s.id===me.puzzle.station)||repairTargets(map,game.sabotage).find(s=>s.id===me.puzzle.station)} connected={connected} send={values=>act("taskStep",values)} close={()=>act("cancelTask")} exit={()=>setLeaving(true)}/></DeductionOverlay>}
      {game.phase === "reveal" && !paused && !leaving && <DeductionOverlay label={pursuit?"Tu papel en persecución":"Tu rol secreto"}><section className={`deduction-role-card ${me.role === "infiltrator" ? "is-infiltrator" : ""}`}><img src={portrait(state.players.find(p => p.id === me.id).character)} alt=""/><span>{pursuit?"En esta modalidad el perseguidor es conocido":"Tu rol es secreto"}</span><h2>{me.role === "infiltrator" ? pursuit?"Eres el perseguidor":"Eres el infiltrado" : "Eres un guardián"}</h2><p>{pursuit?me.role==="infiltrator"?"Encuentra y desactiva a todos los guardianes antes del final. Tienes visión más amplia, sin sabotajes ni reuniones.":"Escapa del perseguidor conocido. El equipo gana al terminar todas las tareas o resistir ocho minutos. Como apoyo, tus tareas siguen contando.":me.role === "infiltrator" ? "Gana su confianza, simula tareas y sabotea el taller sin ser descubierto." : "Completa tus tres tareas, observa al equipo y encuentra al infiltrado."}</p>{!!me.allies?.length&&<p>Tu equipo: {game.roster.filter(p=>me.allies.includes(p.id)).map(p=>p.name).join(", ")}. No puedes desactivarlos.</p>}{me.special&&<p><b>{SPECIAL_ROLES[me.special.id].name}</b> · {SPECIAL_ROLES[me.special.id].description}</p>}<strong>Comenzamos en {game.countdown}</strong></section></DeductionOverlay>}
      {game.phase === "meeting" && !paused && !leaving && <DeductionOverlay label="Reunión del equipo"><WorkshopMeeting key={game.meeting.startedAt} game={game} act={act} connected={connected} onPause={localBots?()=>{neutral();connection.current.send({t:"pause",paused:true});}:undefined} onLeave={() => setLeaving(true)}/></DeductionOverlay>}
      {game.phase === "verdict" && !paused && !leaving && <DeductionOverlay label="Resultado de la votación"><WorkshopVerdict game={game}/></DeductionOverlay>}
      {paused&&<DeductionOverlay label="Partida con bots en pausa"><section className="deduction-role-card"><Bot size={34}/><h2>Tu partida está en pausa</h2><p>Los bots, las misiones y el reloj esperan contigo.</p><button className="deduction-button" onClick={()=>connection.current.send({t:"pause",paused:false})}><Play size={17}/>Continuar partida</button><button className="deduction-text-button" onClick={leave}>Salir de la partida con bots</button></section></DeductionOverlay>}
      {leaving && !paused && <DeductionOverlay label="Confirmar salida"><section className="deduction-role-card"><h2>¿Salir de esta ronda?</h2><p>{localBots?"Puedes empezar otra partida con bots cuando quieras. Este avance se perderá.":"Salir terminará esta ronda para el grupo. Podrán organizar otra en la misma sala."}</p><button className="deduction-button" onClick={() => setLeaving(false)}>Seguir jugando</button><button className="deduction-text-button" onClick={leave}>Confirmar salida</button></section></DeductionOverlay>}
    </>}
    {reaction && signalScene && game && !paused && !leaving && ["playing","finished"].includes(game.phase) && <SignalLossScene pursuit={pursuit} event={reaction} roster={game.roster} onContinue={() => setReaction(null)}/>}
    {game?.phase === "finished" && !signalScene && <div className="deduction-result"><span className="deduction-eyebrow">{pursuit?"Persecución terminada":"El secreto sale a la luz"}</span><h1 ref={resultHeading} tabIndex={-1}>{game.winner === "guardians" ? "¡El taller está a salvo!" : game.winner === "infiltrator" ? pursuit?"El perseguidor encontró al equipo":"El infiltrado tomó el taller" : "La ronda terminó por una salida"}</h1><p>{({ caught:"Todos los guardianes pasaron a modo apoyo.", survival:"El equipo resistió hasta que terminó el reloj.", tasks: "El equipo completó todas sus tareas.", vote: "El equipo descubrió al infiltrado.", numbers: "Los infiltrados alcanzaron en número a los guardianes activos.", sabotage: "La energía no se reparó a tiempo.", time: "Pasaron ocho minutos de exploración.", abandon: "Una persona salió o no pudo reconectarse en 30 segundos. Pueden organizar otra ronda." })[game.reason]}</p><div className="deduction-roster">{game.roster.map(p => <article key={p.id} className={p.role === "infiltrator" ? "is-infiltrator" : ""}><img src={portrait(p.character)} alt=""/><strong>{p.name}</strong><span>{p.role === "infiltrator" ? pursuit?"Perseguidor":"Infiltrado" : "Guardián"}</span></article>)}</div>{!pursuit&&<details className="deduction-final-votes"><summary>Ver la última votación</summary>{game.lastVerdict ? <ul>{game.lastVerdict.votes.map(v => <li key={v.id}>{game.roster.find(p => p.id === v.id).name} → {v.target === "skip" ? "Omitir" : game.roster.find(p => p.id === v.target).name}</li>)}</ul> : <p>Esta ronda terminó sin votación.</p>}</details>}<div className="deduction-lobby-actions">{isHost ? <button className="deduction-button" disabled={!connected} onClick={() => connection.current.send({ t: "reset" })}>{localBots?"Jugar otra con bots":"Volver a la sala y jugar otra"}</button> : <p>Quien organiza puede preparar otra ronda.</p>}<button className="deduction-text-button" onClick={leave}>{localBots?"Volver al inicio":"Salir de la sala"}</button></div></div>}
    {status === "connecting" && <p className="deduction-notice" role="status">Preparando la conexión… El primer arranque puede tardar cerca de un minuto.</p>}
    {status === "reconnecting" && <p className="deduction-notice" role="status">Intentando recuperar la sala. La ronda continúa; tienes hasta 30 segundos para volver.</p>}
    {status === "offline" && state && <div className="deduction-notice" role="alert">Se perdió la conexión. {saved && <button onClick={() => begin("resume", saved)}>Intentar recuperar la sala</button>}<button onClick={leave}>Volver al inicio</button></div>}
    {error && <p className="deduction-notice" role="alert">{error}</p>}
  </section>;
}
