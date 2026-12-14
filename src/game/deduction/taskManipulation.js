export const TASK_SYMBOLS=["▲","●","◆","★"];
export const WIRE_ORDER=[2,0,3,1];
export const TASK_COLORS=["#9bcae7","#edca83","#c0a7dc","#9fd3ac"];
export function completedWires(puzzle){const seed=(puzzle.target-puzzle.step*3+400)%4;return Array.from({length:puzzle.step},(_,i)=>(seed+i*3)%4);}
export function dropTarget(point,targets){
  if(!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
  return targets.find(t=>point.x>=t.left&&point.x<=t.right&&point.y>=t.top&&point.y<=t.bottom)?.value??null;
}
export function dragPoint(point,rect){return {x:Math.max(0,Math.min(100,(point.x-rect.left)/Math.max(1,rect.width)*100)),y:Math.max(0,Math.min(224,(point.y-rect.top)/Math.max(1,rect.height)*224))};}

// Eight clockwise directions, starting north. Ignore the hub and invalid geometry.
export function beaconDirection(point,rect){
  if(![point.x,point.y,rect.left,rect.top,rect.width,rect.height].every(Number.isFinite)||rect.width<=0||rect.height<=0)return null;
  const x=(point.x-rect.left)/rect.width-.5,y=(point.y-rect.top)/rect.height-.5;
  if(Math.hypot(x,y)<.12)return null;
  return (Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8;
}
export function signalWave(level){
  return Array.from({length:81},(_,i)=>`${i*4},${54-Math.sin(i/80*Math.PI*(2+level/2))*25}`).join(" ");
}
