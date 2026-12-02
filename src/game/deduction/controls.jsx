import { useEffect, useRef } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";

export function DeductionOverlay({ children, label, onClose }) {
  const ref = useRef(null), closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const node = ref.current, previous = document.activeElement;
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
    return () => { node.removeEventListener("keydown", trap); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <div className="deduction-overlay" ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>;
}
export function DirectionPad({ pointers, onChange = () => {} }) {
  return <div className="deduction-dpad" aria-label="Mover al guardián">{[["up", ArrowUp, 0, -1], ["left", ArrowLeft, -1, 0], ["down", ArrowDown, 0, 1], ["right", ArrowRight, 1, 0]].map(([id, Icon, x, y]) => <button key={id} className={`direction-${id}`} aria-label={`Mover ${id === "up" ? "arriba" : id === "down" ? "abajo" : id === "left" ? "a la izquierda" : "a la derecha"}`} onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); pointers.current.set(e.pointerId, { x, y }); onChange(); }} onPointerUp={e => { pointers.current.delete(e.pointerId); onChange(); }} onPointerCancel={e => { pointers.current.delete(e.pointerId); onChange(); }} onLostPointerCapture={e => { pointers.current.delete(e.pointerId); onChange(); }} onKeyDown={e => { if ([" ", "Enter"].includes(e.key)) { e.preventDefault(); pointers.current.set(id, { x, y }); onChange(); } }} onKeyUp={() => { pointers.current.delete(id); onChange(); }} onBlur={() => { pointers.current.delete(id); onChange(); }}><Icon size={19}/></button>)}</div>;
}
