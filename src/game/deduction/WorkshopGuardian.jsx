import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AREA_CHARACTERS } from "../roster.js";
import { validateAnimationAtlas } from "../spriteAtlas.js";
import { guardianFrame } from "./guardianMotion.js";
import { createGuardianPerformance } from "./guardianPerformance.js";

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

export default function WorkshopGuardian({ character: id, motion, reduced = false, facing = 1, size = 80, register, playerId, grounded=false }) {
  const character = AREA_CHARACTERS.find(c => c.id === id) || AREA_CHARACTERS[0];
  const [atlas, setAtlas] = useState(null), [failure, setFailure] = useState(0);
  const root = useRef(null), sprite = useRef(null), picture = useRef(null), latest = useRef(null);
  const body=useRef(null),shadow=useRef(null),work=useRef(null),actingModel=useRef(null);
  if(!actingModel.current||actingModel.current.character!==character.id)actingModel.current={character:character.id,model:createGuardianPerformance(character.personality)};
  useLayoutEffect(() => { latest.current = { motion }; }, [motion]);
  useEffect(() => {
    let active = true; setAtlas(null); setFailure(0);
    if (character.animation?.version === 2) loadAtlas(character).then(value => { if (active) setAtlas(value); });
    return () => { active = false; };
  }, [character]);
  useLayoutEffect(() => {
    if (!register) return;
    const put = (node, key, value) => { if (node && node.getAttribute(key) !== String(value)) node.setAttribute(key,String(value)); };
    return register(playerId, (now, visual, animate) => {
      if (!latest.current) return;
      const base = latest.current.motion;
      const pose = visual && ["idle","moving"].includes(base.pose) ? visual.moving ? "moving" : "idle" : base.pose;
      const acting=actingModel.current.model.sample(now,{...base,pose},{animate,reduced});
      put(body.current,"transform",acting.transform);put(shadow.current,"transform",`scale(${acting.shadow.toFixed(4)} 1)`);put(work.current,"opacity",acting.work.toFixed(3));put(root.current,"data-motion-state",pose);
      if(sprite.current&&failure<2){
        const current = guardianFrame(character.id, { pose, seconds:acting.seconds }, failure === 0 ? atlas : null, reduced);
        put(sprite.current,"viewBox",`${current.x} ${current.y} ${current.w} ${current.h}`);
        put(sprite.current,"data-pose",pose);
        put(picture.current,"href",current.image); put(picture.current,"width",current.sheetWidth); put(picture.current,"height",current.sheetHeight);
      }
      if (visual?.facing) put(root.current,"transform",`scale(${visual.facing < 0 ? -1 : 1},1)`);
    });
  }, [register, playerId, character, atlas, failure, reduced]);
  const frame = guardianFrame(character.id, motion, failure === 0 ? atlas : null, reduced);
  return <g ref={root} className="workshop-guardian" data-motion-state={motion.pose} transform={`scale(${facing < 0 ? -1 : 1},1)`} aria-hidden="true">
    {grounded&&<ellipse ref={shadow} cy="23" rx="27" ry="11" fill="#0005"/>}
    <g ref={body}>
    {failure >= 2 ? <image href={character.thumbnail} x={-size/2} y={-size*.65} width={size} height={size}/>
      : <svg ref={sprite} x={-size/2} y={-size*.65} width={size} height={size} viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`} overflow="hidden" data-pose={motion.pose}>
        <image ref={picture} href={frame.image} width={frame.sheetWidth} height={frame.sheetHeight} onError={() => setFailure(atlas && failure === 0 ? 1 : 2)}/>
      </svg>}
    </g>
    {motion.pose==="working"&&<g ref={work} className="guardian-work-cue"><rect x="-17" y="15" width="34" height="13" rx="6.5" fill="#173c38" stroke={character.accent} strokeWidth="1"/>{[-8,0,8].map(x=><circle key={x} cx={x} cy="21.5" r="2" fill="#edf0cf"/>)}</g>}
  </g>;
}
