import { canSeeOnMap } from "./maps.js";
import { sabotageSight } from "./workshopSabotage.js";

export const SIGNAL_EFFECT_SECONDS = 2.2;
const within = (a, b, radius) => Math.hypot(a.x - b.x, a.y - b.y) <= radius;

export function recordSignalLoss(game, actor, target, map) {
  const radius = sabotageSight(game);
  const witnesses = game.players.filter(p => p.alive && within(p, actor, radius) && within(p, target, radius) && canSeeOnMap(map, p, actor) && canSeeOnMap(map, p, target)).map(p => p.id);
  const event = { id: `signal-${target.id}`, actor: actor.id, target: target.id, x: target.x, y: target.y, actorX: actor.x, actorY: actor.y, at: game.time, witnesses };
  game.signalEvents = [...(game.signalEvents || []).filter(e => game.time - e.at < SIGNAL_EFFECT_SECONDS), event].slice(-8);
}

export function signalEventsFor(game, viewer, map) {
  if (!["playing", "finished"].includes(game.phase)) return [];
  const radius = sabotageSight(game);
  return (game.signalEvents || []).filter(event => {
    if (game.time - event.at >= SIGNAL_EFFECT_SECONDS) return false;
    if (viewer.id === event.actor || viewer.id === event.target) return true;
    return game.phase === "playing" && viewer.alive && event.witnesses.includes(viewer.id) && within(viewer, event, radius) && canSeeOnMap(map, viewer, event) && within(viewer, { x: event.actorX, y: event.actorY }, radius) && canSeeOnMap(map, viewer, { x: event.actorX, y: event.actorY });
  }).map(event => ({ id: event.id, actor: event.actor, target: event.target, x: event.x, y: event.y, actorX: event.actorX, actorY: event.actorY, age: Math.max(0, game.time - event.at), perspective: viewer.id === event.target ? "victim" : viewer.id === event.actor ? "actor" : "witness" }));
}

// Baseline the first personalized snapshot, including reconnects, instead of
// replaying effects that happened before this connection was established.
export function receiveSignalEvents(receipt, snapshot) {
  const key = `${snapshot.round}:${snapshot.game?.self.id}`;
  const events = snapshot.game?.signalEvents || [];
  if (!receipt || receipt.key !== key) return { receipt: { key, seen: events.map(e => e.id) }, reaction: null };
  const unseen = events.filter(e => !receipt.seen.includes(e.id));
  const reaction = unseen.find(e => e.perspective === "victim") || unseen.find(e => e.perspective === "actor") || null;
  return { receipt: { key, seen: [...new Set([...receipt.seen, ...events.map(e => e.id)])].slice(-8) }, reaction };
}
