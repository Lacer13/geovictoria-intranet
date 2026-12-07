export const TASK_SYMBOLS=["▲","●","◆","★"];
export const WIRE_ORDER=[2,0,3,1];
export const TASK_COLORS=["#9bcae7","#edca83","#c0a7dc","#9fd3ac"];
export function completedWires(puzzle){const seed=(puzzle.target-puzzle.step*3+400)%4;return Array.from({length:puzzle.step},(_,i)=>(seed+i*3)%4);}
export function dropTarget(point,targets){
  if(!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
  return targets.find(t=>point.x>=t.left&&point.x<=t.right&&point.y>=t.top&&point.y<=t.bottom)?.value??null;
}
export function dragPoint(point,rect){return {x:Math.max(0,Math.min(100,(point.x-rect.left)/Math.max(1,rect.width)*100)),y:Math.max(0,Math.min(224,(point.y-rect.top)/Math.max(1,rect.height)*224))};}
