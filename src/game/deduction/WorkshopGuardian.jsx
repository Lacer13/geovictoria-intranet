import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AREA_CHARACTERS } from "../roster.js";
import { validateAnimationAtlas } from "../spriteAtlas.js";
import { guardianFrame } from "./guardianMotion.js";

const manifests = new Map();
function loadAtlas(character) {
  if (!manifests.has(character.id)) manifests.set(character.id, (async () => {
    try {
      const response = await fetch(character.animation.metadata, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw Error("Animation unavailable");
      const atlas = validateAnimationAtlas(await response.json());
      if (atlas.character !== character.id || !atlas.productionReady || atlas.pages.some(p => !/^[a-zA-Z0-9_-]+\.webp$/.test(p.image))) throw Error("Invalid workshop animation");
      for (const pose of ["idle", "moving", "power", "damage", "defeat"]) if (!atlas.clips[pose]) throw Error("Missing animation");
      return atlas;
    } catch { manifests.delete(character.id); return null; }
  })());
  return manifests.get(character.id);
}

export default function WorkshopGuardian({ character: id, motion, reduced = false, facing = 1, size = 80, register, playerId }) {
  const character = AREA_CHARACTERS.find(c => c.id === id) || AREA_CHARACTERS[0];
  const [atlas, setAtlas] = useState(null), [failure, setFailure] = useState(0);
  const root = useRef(null), sprite = useRef(null), picture = useRef(null), latest = useRef(null);
  useLayoutEffect(() => { latest.current = { motion, at:performance.now() }; }, [motion]);
  useEffect(() => {
    let active = true; setAtlas(null); setFailure(0);
    if (character.animation?.version === 2) loadAtlas(character).then(value => { if (active) setAtlas(value); });
    return () => { active = false; };
  }, [character]);
  useLayoutEffect(() => {
    if (!register) return;
    const put = (node, key, value) => { if (node && node.getAttribute(key) !== String(value)) node.setAttribute(key,String(value)); };
    return register(playerId, (now, visual, animate) => {
      if (!latest.current || !sprite.current || failure >= 2) return;
      const base = latest.current.motion;
      const pose = visual && ["idle","moving"].includes(base.pose) ? visual.moving ? "moving" : "idle" : base.pose;
      const current = guardianFrame(character.id, { pose, seconds:base.seconds + (animate ? Math.max(0,now-latest.current.at)/1000 : 0) }, failure === 0 ? atlas : null, reduced);
      put(sprite.current,"viewBox",`${current.x} ${current.y} ${current.w} ${current.h}`);
      put(sprite.current,"data-pose",pose);
      put(picture.current,"href",current.image); put(picture.current,"width",current.sheetWidth); put(picture.current,"height",current.sheetHeight);
      if (visual?.facing) put(root.current,"transform",`scale(${visual.facing < 0 ? -1 : 1},1)`);
    });
  }, [register, playerId, character, atlas, failure, reduced]);
  const frame = guardianFrame(character.id, motion, failure === 0 ? atlas : null, reduced);
  return <g ref={root} className="workshop-guardian" transform={`scale(${facing < 0 ? -1 : 1},1)`} aria-hidden="true">
    {failure >= 2 ? <image href={character.thumbnail} x={-size/2} y={-size*.65} width={size} height={size}/>
      : <svg ref={sprite} x={-size/2} y={-size*.65} width={size} height={size} viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`} overflow="hidden" data-pose={motion.pose}>
        <image ref={picture} href={frame.image} width={frame.sheetWidth} height={frame.sheetHeight} onError={() => setFailure(atlas && failure === 0 ? 1 : 2)}/>
      </svg>}
  </g>;
}
