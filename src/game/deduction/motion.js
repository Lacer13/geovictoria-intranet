import { DEDUCTION } from "./rules.js";
import { canSeeOnMap, canStandOnMap, canMoveOnMap, mapForGame } from "./maps.js";

const neutral = () => ({ x: 0, y: 0 });
const same = (a, b) => a.x === b.x && a.y === b.y;
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const point = p => ({ x: p.x, y: p.y });
export const MOTION = Object.freeze({ interpolation: 100, correction: 80, prediction: 350, stale: 250 });

export function workshopInput(keys, pointers) {
  let x = Number(keys.has("right")) - Number(keys.has("left"));
  let y = Number(keys.has("down")) - Number(keys.has("up"));
  for (const p of pointers.values()) { x += p.x; y += p.y; }
  return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
}

// Cosmetic prediction only. Game actions continue to use the server's positions.
export function moveVisualPoint(map, from, input, milliseconds, alive = true) {
  const p = point(from), length = Math.max(1, Math.hypot(input.x, input.y));
  let left = Math.max(0, Math.min(MOTION.prediction, milliseconds));
  while (left > 0) {
    const step = Math.min(10, left), dx = input.x / length * DEDUCTION.speed * step / 1000, dy = input.y / length * DEDUCTION.speed * step / 1000;
    if (canMoveOnMap(map, p.x + dx, p.y, alive)) p.x += dx;
    if (canMoveOnMap(map, p.x, p.y + dy, alive)) p.y += dy;
    left -= step;
  }
  return p;
}

export function createWorkshopMotion() {
  let snapshot = null, at = 0, key = null, enabled = false, practice = false, ack = null;
  let commands = [], intents = [], previous = new Map(), displayed = null, correction = neutral();
  function intent(input, now) {
    const v = { x: Number.isFinite(input?.x) ? Math.max(-1, Math.min(1, input.x)) : 0, y: Number.isFinite(input?.y) ? Math.max(-1, Math.min(1, input.y)) : 0 };
    if (!intents.length || !same(intents.at(-1).input, v)) intents.push({ at: now, input: v });
    while (intents.length > 1 && intents[1].at < now - 500) intents.shift();
    return v;
  }
  function predicted(now) {
    if (!snapshot) return null;
    if (!enabled || !practice && !Number.isSafeInteger(ack)) return point(snapshot.self);
    const from = practice ? at : commands[0]?.at ?? Math.max(at, intents.at(-1)?.at ?? at);
    const start = from, end = Math.min(now, from + MOTION.prediction, at + MOTION.stale);
    let p = point(snapshot.self), cursor = start, input = neutral();
    for (const value of intents) {
      if (value.at <= start) { input = value.input; continue; }
      if (value.at > end) break;
      p = moveVisualPoint(mapForGame(snapshot), p, input, value.at - cursor, snapshot.self.alive);
      cursor = value.at; input = value.input;
    }
    return moveVisualPoint(mapForGame(snapshot), p, input, Math.max(0, end - cursor), snapshot.self.alive);
  }
  return {
    sent({ seq, input }, now) {
      intent(input, now);
      if (Number.isSafeInteger(seq)) commands.push({ seq, at: now });
      commands = commands.filter(c => c.at >= now - 500).slice(-24);
    },
    receive(game, options = {}, now = 0) {
      const nextKey = `${options.round ?? "practice"}:${game.mapId}:${game.self.id}:${game.self.alive}:${game.phase}`;
      const reset = nextKey !== key || !snapshot || now - at > MOTION.stale || gap(snapshot.self, game.self) > 90 || !!options.enabled !== enabled || !!options.practice !== practice || game.time < snapshot.time;
      previous = new Map(game.players.map(p => [p.id, reset ? p : displayed?.players.find(old => old.id === p.id) ?? p]));
      snapshot = game; at = now; key = nextKey; enabled = !!options.enabled; practice = !!options.practice;
      ack = Number.isSafeInteger(options.ackSeq) ? options.ackSeq : null;
      commands = reset ? [] : commands.filter(c => c.seq > ack && c.at >= now - MOTION.stale);
      if (reset) { intents = []; displayed = null; correction = neutral(); }
      const target = predicted(now);
      correction = !reset && displayed && gap(displayed.self, target) < 60 ? { x: displayed.self.x - target.x, y: displayed.self.y - target.y } : neutral();
    },
    sample(input, now) {
      if (!snapshot) return null;
      const current = intent(enabled ? input : neutral(), now), map = mapForGame(snapshot);
      if (enabled && now - at > MOTION.stale && displayed) return { ...displayed, moving: false, stale: true };
      const raw = predicted(now), decay = Math.exp(-(now - at) / MOTION.correction);
      let self = { x: raw.x + correction.x * decay, y: raw.y + correction.y * decay };
      if (!canMoveOnMap(map, self.x, self.y, snapshot.self.alive) || snapshot.self.alive && !canSeeOnMap(map, raw, self)) self = raw;
      const blend = Math.max(0, Math.min(1, (now - at) / MOTION.interpolation));
      const moving = enabled && !!(current.x || current.y);
      const players = snapshot.players.map(p => {
        if (p.id === snapshot.self.id) return { ...p, ...self, moving, facing: current.x ? Math.sign(current.x) : p.facing };
        const old = previous.get(p.id) ?? p;
        let next = enabled && canSeeOnMap(map, old, p) ? { ...p, x: old.x + (p.x - old.x) * blend, y: old.y + (p.y - old.y) * blend } : p;
        if (!canStandOnMap(map,next.x,next.y)) next = p;
        return { ...next, visible: !snapshot.self.alive || gap(self, next) <= snapshot.vision && canSeeOnMap(map, self, next) };
      });
      displayed = { self, players, moving, stale: false, seconds: snapshot.time + (enabled ? Math.min(MOTION.prediction, now - at) / 1000 : 0) };
      return displayed;
    },
    reset() { snapshot = null; commands = []; intents = []; previous.clear(); displayed = null; key = null; },
  };
}
