import { spriteFrame, SPRITE_COLUMNS, SPRITE_ROWS, SPRITE_SIZE } from "../animation.js";
import { atlasFrame } from "../spriteAtlas.js";

export function guardianMotion(player, events = [], seconds = 0) {
  const hit = events.find(e => e.target === player.id);
  if (hit) return { pose: hit.age < .36 ? "damage" : "defeat", seconds: hit.age < .36 ? hit.age : hit.age - .36 };
  const action = events.find(e => e.actor === player.id && e.age < .6);
  if (action) return { pose: "power", seconds: action.age };
  if (player.working) return { pose: "working", seconds };
  return { pose: player.moving ? "moving" : "idle", seconds };
}

export function guardianFrame(character, motion, atlas = null, reduced = false) {
  // Working and pretending share the same neutral art, never the attack clip.
  const pose=motion.pose==="working"?"idle":motion.pose;
  if (atlas) {
    const frame = atlasFrame(atlas, pose, motion.seconds, reduced), page = atlas.pages[frame.page];
    return { ...frame, image: `/characters/${character}/${page.image}`, sheetWidth: page.width, sheetHeight: page.height };
  }
  const frame = spriteFrame(pose, motion.seconds, reduced);
  return { x: frame.x, y: frame.y, w: frame.width, h: frame.height, image: `/characters/${character}/sprites-v1.webp`, sheetWidth: SPRITE_SIZE * SPRITE_COLUMNS, sheetHeight: SPRITE_SIZE * SPRITE_ROWS };
}
