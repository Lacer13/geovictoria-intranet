import { workshopCamera } from "./camera.js";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { createWorkshopMotion } from "./motion.js";
import { mapForGame, visionPolygon } from "./maps.js";
import { ambientVisible } from "./workshopAmbient.js";

const set = (node, name, value) => { if (node && node.getAttribute(name) !== String(value)) node.setAttribute(name, value); };
const still = () => ({ x: 0, y: 0 });

// One display loop updates the moving SVG layer without re-rendering the portal.
export function useWorkshopFrame(game, options) {
  const svg = useRef(null), actors = useRef(new Map()), vision = useRef(null), clip = useRef(null), sight = useRef(null), fog = useRef([]);
  const painters = useRef(new Set()), fallback = useRef(null), latest = useRef(null), lastSight = useRef(null);
  const ambient = useRef(new Map()), ambientAt=useRef(-Infinity);
  const measurement = useRef({ intervals: [], costs: [], last: null, printed: false, mode: null });
  if (!fallback.current) fallback.current = createWorkshopMotion();
  latest.current = { game, ...options, motion: options.motion || fallback.current };
  const register = useCallback((id, paint) => { const entry = { id, paint }; painters.current.add(entry); return () => painters.current.delete(entry); }, []);
  const draw = useCallback(now => {
    const started = import.meta.env.DEV ? performance.now() : 0;
    const current = latest.current;
    if (!current || document.hidden || !svg.current) return;
    const { game: snapshot, motion, enabled, overview, portraitCamera } = current;
    const pose = motion.sample(enabled ? (current.readInput || still)() : still(), now);
    if (!pose) return;
    const map = mapForGame(snapshot), {width,height}=workshopCamera(map,{overview,portraitCamera,viewport:current.viewport});
    if(now-ambientAt.current>=160) {
      ambientAt.current=now;
      for(const [node,item] of ambient.current) {
        const visible=snapshot.vision>=Math.hypot(map.width,map.height)||ambientVisible(map,pose.self,item.bounds,snapshot.vision);
        // Static architecture stays legible under the fog. Only ambient motion
        // depends on sight; actors and signals keep their strict visibility clip.
        set(node,"visibility","visible");
        const inCamera=Math.abs(item.x-pose.self.x)<width/2+100&&Math.abs(item.y-pose.self.y)<height/2+100;
        set(node,"data-running",visible&&inCamera&&!!current.ambient&&enabled&&!pose.stale&&!overview);
      }
    }
    const x = Math.max(0, Math.min(map.width - width, pose.self.x - width / 2)), y = Math.max(0, Math.min(map.height - height, pose.self.y - height / 2));
    set(svg.current, "viewBox", `${x} ${y} ${width} ${height}`);
    for (const node of fog.current) { set(node,"x",x); set(node,"y",y); set(node,"width",width); set(node,"height",height); }
    for (const p of pose.players) {
      const actor = actors.current.get(p.id);
      set(actor, "transform", `translate(${p.x},${p.y})`);
      set(actor, "visibility", p.visible === false ? "hidden" : "visible");
    }
    set(sight.current, "cx", pose.self.x); set(sight.current, "cy", pose.self.y);
    const previous = lastSight.current;
    if (snapshot.vision < Math.hypot(map.width, map.height) && (!previous || previous.map !== map.id || previous.vision !== snapshot.vision || (now - previous.at >= 32 && Math.hypot(previous.x-pose.self.x,previous.y-pose.self.y) >= .5))) {
      const polygon = visionPolygon(map, pose.self, snapshot.vision);
      set(vision.current, "points", polygon); set(clip.current, "points", polygon);
      lastSight.current = { map:map.id, vision:snapshot.vision, x:pose.self.x, y:pose.self.y, at:now };
    }
    for (const { id, paint } of painters.current) paint(now, pose.players.find(p => p.id === id), enabled && !pose.stale);
    if (import.meta.env.DEV) {
      const sample = measurement.current, mode = current.practice ? "practice" : "online";
      if (sample.mode !== mode) { sample.mode = mode; sample.intervals = []; sample.costs = []; sample.printed = false; sample.last = null; }
      if (!sample.printed && pose.moving && sample.last !== null && now > sample.last) {
        sample.intervals.push(now - sample.last); sample.costs.push(performance.now()-started);
        if (sample.intervals.length === 60) {
          const sorted = [...sample.intervals].sort((a,b)=>a-b), costs = [...sample.costs].sort((a,b)=>a-b);
          console.info("Workshop motion sample", JSON.stringify({ mode, frames:60, meanFrameMs:sample.intervals.reduce((a,b)=>a+b,0)/60, p95FrameMs:sorted[56],p95DrawMs:costs[56] }));
          sample.printed = true;
        }
      }
      sample.last = now;
    }
  }, []);
  useLayoutEffect(() => {
    const current = latest.current, now = performance.now();
    current.motion.receive(game, { round: current.round, ackSeq: current.ackSeq, enabled: !!current.enabled, practice: !!current.practice }, now);
    lastSight.current = null;ambientAt.current=-Infinity;
    draw(now);
  }, [game, options.round, options.ackSeq, options.enabled, options.practice, options.overview, options.portraitCamera, options.ambient, options.viewport, draw]);
  useEffect(() => {
    let frame;
    const visibility=()=>{ambientAt.current=-Infinity;if(document.hidden)for(const node of ambient.current.keys())set(node,"data-running",false);};
    const tick = now => { draw(now); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange",visibility);
    return () => {cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility);};
  }, [draw]);
  return { svg, actors, vision, clip, sight, fog, register, ambient };
}
