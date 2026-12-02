import { useEffect, useState } from "react";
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

export default function WorkshopGuardian({ character: id, motion, reduced = false, facing = 1, size = 80 }) {
  const character = AREA_CHARACTERS.find(c => c.id === id) || AREA_CHARACTERS[0];
  const [atlas, setAtlas] = useState(null), [failure, setFailure] = useState(0);
  useEffect(() => {
    let active = true; setAtlas(null); setFailure(0);
    if (character.animation?.version === 2) loadAtlas(character).then(value => { if (active) setAtlas(value); });
    return () => { active = false; };
  }, [character]);
  const frame = guardianFrame(character.id, motion, failure === 0 ? atlas : null, reduced);
  return <g className="workshop-guardian" transform={`scale(${facing < 0 ? -1 : 1},1)`} aria-hidden="true">
    {failure >= 2 ? <image href={character.thumbnail} x={-size/2} y={-size*.65} width={size} height={size}/>
      : <svg x={-size/2} y={-size*.65} width={size} height={size} viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`} overflow="hidden" data-pose={motion.pose}>
        <image href={frame.image} width={frame.sheetWidth} height={frame.sheetHeight} onError={() => setFailure(atlas && failure === 0 ? 1 : 2)}/>
      </svg>}
  </g>;
}
