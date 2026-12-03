import { canSeeOnMap } from "./maps.js";
export function ambientVisible(map, viewer, item, radius) {
  const centre={x:item.x+item.w/2,y:item.y+item.h/2};
  if(Math.hypot(centre.x-viewer.x,centre.y-viewer.y)>radius+50)return false;
  // The closest exterior edge does not let the solid object occlude itself.
  const edge={x:Math.max(item.x-2,Math.min(item.x+item.w+2,viewer.x)),y:Math.max(item.y-2,Math.min(item.y+item.h+2,viewer.y))};
  return canSeeOnMap(map,viewer,edge);
}
