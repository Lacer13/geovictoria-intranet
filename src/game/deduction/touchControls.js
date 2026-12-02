export const TOUCH_MEDIA = "(pointer: coarse)";
export const TOUCH_SETTINGS_KEY = "geo_workshop_touch_v1";
export const DEFAULT_TOUCH_SETTINGS = Object.freeze({ mode: "joystick", side: "left", size: "normal" });

export function touchSettings(value) {
  return {
    mode: value?.mode === "dpad" ? "dpad" : "joystick",
    side: value?.side === "right" ? "right" : "left",
    size: value?.size === "large" ? "large" : "normal",
  };
}
export function readTouchSettings(storage) {
  try { return touchSettings(JSON.parse(storage.getItem(TOUCH_SETTINGS_KEY))); }
  catch { return { ...DEFAULT_TOUCH_SETTINGS }; }
}
export function saveTouchSettings(storage, settings) {
  try { storage.setItem(TOUCH_SETTINGS_KEY, JSON.stringify(touchSettings(settings))); }
  catch { /* The controls still work when storage is unavailable. */ }
}

// Dead zone prevents tiny thumb movements from cancelling a task. Diagonal
// input is radial, so it can never be faster than a straight direction.
export function joystickVector(dx, dy, radius) {
  if (![dx, dy, radius].every(Number.isFinite) || radius <= 0) return { x: 0, y: 0, knobX: 0, knobY: 0 };
  const length = Math.hypot(dx, dy), fraction = Math.min(1, length / radius);
  if (!length) return { x: 0, y: 0, knobX: 0, knobY: 0 };
  const speed = Math.max(0, (fraction - .12) / .88);
  return { x: dx / length * speed, y: dy / length * speed, knobX: dx / length * fraction * radius, knobY: dy / length * fraction * radius };
}

// Own only this control's entry. A second finger can use action buttons while
// the first keeps moving; unrelated input survives cancellation of the stick.
export function createJoystickInput(pointers, onChange = () => {}, onVisual = () => {}) {
  const key = Symbol("workshop-joystick");
  let owner = null, geometry = null;
  const move = (id, x, y) => {
    if (id !== owner || !geometry) return false;
    const vector = joystickVector(x - geometry.x, y - geometry.y, geometry.radius);
    if (vector.x || vector.y) pointers.set(key, { x: vector.x, y: vector.y });
    else pointers.delete(key);
    onVisual(vector); onChange(); return true;
  };
  const reset = () => {
    const previous = owner;
    owner = null; geometry = null; pointers.delete(key);
    onVisual({ knobX: 0, knobY: 0 }); onChange(); return previous;
  };
  return {
    start(id, x, y, bounds) {
      if (owner !== null || !Number.isFinite(id) || !bounds || ![bounds.x, bounds.y, bounds.radius].every(Number.isFinite) || bounds.radius <= 0) return false;
      owner = id; geometry = bounds; return move(id, x, y);
    },
    move,
    end(id) { if (id !== owner) return false; reset(); return true; },
    reset,
  };
}
