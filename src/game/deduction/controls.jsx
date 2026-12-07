import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Settings2 } from "lucide-react";
import { createJoystickInput, readTouchSettings, saveTouchSettings, TOUCH_MEDIA } from "./touchControls.js";

export function DeductionOverlay({ children, label, onClose, className="" }) {
  const ref = useRef(null), closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const node = ref.current, previous = document.activeElement, root = node.closest(".deduction");
    // A toolbar popup can make a clipped fullscreen parent scroll sideways.
    // Keep dialogs anchored to the game viewport instead of that stale offset.
    if(root?.classList.contains("deduction-match"))root.scrollTo({left:0,top:0,behavior:"instant"});
    node.focus({ preventScroll: true });
    const trap = event => {
      if (event.key === "Escape" && closeRef.current) { event.preventDefault(); event.stopPropagation(); closeRef.current(); return; }
      if (event.key !== "Tab") return;
      const items = [...node.querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,a[href]")].filter(n => n.getClientRects().length);
      if (!items.length) { event.preventDefault(); return; }
      const index = items.indexOf(document.activeElement);
      if (index === -1 || event.shiftKey && index === 0 || !event.shiftKey && index === items.length - 1) { event.preventDefault(); (event.shiftKey ? items.at(-1) : items[0]).focus(); }
    };
    node.addEventListener("keydown", trap);
    return () => {
      node.removeEventListener("keydown", trap);
      const fallback = root?.querySelector(".practice-options>summary,.deduction-role-toggle");
      const target = previous?.isConnected && previous !== document.body && !previous.disabled && previous.getClientRects().length ? previous : fallback;
      target?.focus({ preventScroll: true });
    };
  }, []);
  return <div className={`deduction-overlay ${className}`} ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>;
}
const noop = () => {};

function useInputReset(reset, disabled) {
  const latest = useRef(reset); latest.current = reset;
  useEffect(() => {
    const clear = () => latest.current();
    window.addEventListener("blur", clear);
    window.addEventListener("resize", clear);
    document.addEventListener("visibilitychange", clear);
    return () => { clear(); window.removeEventListener("blur", clear); window.removeEventListener("resize", clear); document.removeEventListener("visibilitychange", clear); };
  }, []);
  useEffect(() => { if (disabled) latest.current(); }, [disabled]);
}

export function DirectionPad({ pointers, onChange = noop, disabled = false }) {
  const owned = useRef(new Set());
  const release = id => { if (owned.current.delete(id)) { pointers.current.delete(id); onChange(); } };
  useInputReset(() => { for (const id of owned.current) pointers.current.delete(id); owned.current.clear(); onChange(); }, disabled);
  const press = (id, x, y) => { if (!disabled) { owned.current.add(id); pointers.current.set(id, { x, y }); onChange(); } };
  return <div className="deduction-dpad" role="group" aria-label="Mover al guardián">{[["up", ArrowUp, 0, -1], ["left", ArrowLeft, -1, 0], ["down", ArrowDown, 0, 1], ["right", ArrowRight, 1, 0]].map(([id, Icon, x, y]) => <button type="button" disabled={disabled} key={id} className={`direction-${id}`} aria-label={`Mover ${id === "up" ? "arriba" : id === "down" ? "abajo" : id === "left" ? "a la izquierda" : "a la derecha"}`} onPointerDown={e => { if (e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); press(e.pointerId, x, y); }} onPointerUp={e => release(e.pointerId)} onPointerCancel={e => release(e.pointerId)} onLostPointerCapture={e => release(e.pointerId)} onKeyDown={e => { if ([" ", "Enter"].includes(e.key)) { e.preventDefault(); press(id, x, y); } }} onKeyUp={() => release(id)} onBlur={() => release(id)}><Icon size={19} aria-hidden="true"/></button>)}</div>;
}

export function WorkshopJoystick({ pointers, onChange = noop, disabled = false }) {
  const base = useRef(null), knob = useRef(null), changed = useRef(onChange), control = useRef(null), hintId = useId();
  changed.current = onChange;
  if (!control.current) control.current = createJoystickInput(pointers.current, () => changed.current(), vector => {
    if (knob.current) knob.current.style.transform = `translate(${vector.knobX}px, ${vector.knobY}px)`;
  });
  const reset = () => {
    const id = control.current.reset();
    if (id !== null && base.current?.hasPointerCapture(id)) base.current.releasePointerCapture(id);
  };
  useInputReset(reset, disabled);
  return <div className="workshop-stick-group">
    <button type="button" ref={base} className="workshop-stick" disabled={disabled} aria-label="Joystick de movimiento" aria-describedby={hintId}
      onPointerDown={e => {
        if (disabled || e.button !== 0) return;
        e.preventDefault(); const rect = e.currentTarget.getBoundingClientRect();
        if (control.current.start(e.pointerId, e.clientX, e.clientY, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, radius: rect.width * .30 })) e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e => { if (!disabled && control.current.move(e.pointerId, e.clientX, e.clientY)) e.preventDefault(); }}
      onPointerUp={e => control.current.end(e.pointerId)} onPointerCancel={e => control.current.end(e.pointerId)} onLostPointerCapture={e => control.current.end(e.pointerId)} onBlur={reset}>
      <ArrowUp className="stick-up" size={13} aria-hidden="true"/><ArrowRight className="stick-right" size={13} aria-hidden="true"/><ArrowDown className="stick-down" size={13} aria-hidden="true"/><ArrowLeft className="stick-left" size={13} aria-hidden="true"/>
      <span className="workshop-stick-knob" ref={knob}/>
    </button>
    <small id={hintId}>Arrastra para moverte</small>
  </div>;
}

// Kept separate from detection so the real touch UI can be exercised in a
// development harness without enabling it in a narrow desktop window.
export function TouchMovementControls({ pointers, onChange = noop, disabled = false, settingsOpen, onSettingsChange, practice = false, localBots = false }) {
  const root = useRef(null);
  const [settings, setSettings] = useState(() => { try { return readTouchSettings(localStorage); } catch { return readTouchSettings(null); } });
  useEffect(() => { if (disabled && settingsOpen) onSettingsChange(false); }, [disabled, settingsOpen, onSettingsChange]);
  useEffect(() => {
    const footer = root.current?.closest(".deduction-controls");
    if (!footer) return;
    footer.dataset.touchSide = settings.side;
    return () => { delete footer.dataset.touchSide; };
  }, [settings.side]);
  const update = (key, value) => {
    const next = { ...settings, [key]: value }; setSettings(next);
    try { saveTouchSettings(localStorage, next); } catch { /* Optional preference. */ }
  };
  return <div ref={root} className={`workshop-touch-controls touch-size-${settings.size}`}>
    {settings.mode === "joystick" ? <WorkshopJoystick pointers={pointers} onChange={onChange} disabled={disabled || settingsOpen}/> : <DirectionPad pointers={pointers} onChange={onChange} disabled={disabled || settingsOpen}/>}
    <button type="button" className="workshop-touch-settings" disabled={disabled} onClick={() => onSettingsChange(true)} aria-label="Controles" aria-haspopup="dialog"><Settings2 size={16} aria-hidden="true"/><span>Controles</span></button>
    {settingsOpen && <DeductionOverlay label="Controles táctiles" onClose={() => onSettingsChange(false)}><section className="deduction-role-card workshop-touch-options">
      <span className="deduction-eyebrow">A tu comodidad</span><h2>Controles táctiles</h2><p>Elige cómo mover a tu guardián. Tus ajustes se guardan en este dispositivo.</p>
      <label>Movimiento<select value={settings.mode} onChange={e => update("mode", e.target.value)}><option value="joystick">Joystick · arrastrar</option><option value="dpad">Cruceta · botones</option></select></label>
      <label>Lado de la pantalla<select value={settings.side} onChange={e => update("side", e.target.value)}><option value="left">Izquierda</option><option value="right">Derecha</option></select></label>
      <label>Tamaño<select value={settings.size} onChange={e => update("size", e.target.value)}><option value="normal">Normal</option><option value="large">Grande</option></select></label>
      <p className="workshop-touch-online-note">{practice ? "La práctica está en pausa mientras ajustas los controles." : localBots ? "Los bots siguen jugando mientras ajustas los controles. Usa Pausa para detener la partida." : "En línea, la ronda continúa mientras ajustas los controles."}</p><button className="deduction-button" onClick={() => onSettingsChange(false)}>Listo, volver al mapa</button>
    </section></DeductionOverlay>}
  </div>;
}

export function MovementControls(props) {
  const { settingsOpen, onSettingsChange } = props;
  const [touch, setTouch] = useState(() => typeof matchMedia === "function" && matchMedia(TOUCH_MEDIA).matches);
  useEffect(() => {
    const media = matchMedia(TOUCH_MEDIA), changed = () => setTouch(media.matches);
    changed(); media.addEventListener("change", changed);
    return () => media.removeEventListener("change", changed);
  }, []);
  useEffect(() => { if (!touch && settingsOpen) onSettingsChange(false); }, [touch, settingsOpen, onSettingsChange]);
  return touch ? <TouchMovementControls {...props}/> : null;
}
