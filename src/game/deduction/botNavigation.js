import { canStandOnMap, canSeeOnMap } from "./maps.js";

const SIZE = 40, graphs = new WeakMap();
const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);

// Navigation uses the same solid footprints as a player, including closed doors.
export function canWalkBetween(map, a, b) {
  const steps=Math.max(1,Math.ceil(gap(a,b)/8));
  for(let i=0;i<=steps;i++) if(!canStandOnMap(map,a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;
  return true;
}
function graphFor(map) {
  if(graphs.has(map))return graphs.get(map);
  const nodes=new Map();
  for(let y=20;y<map.height;y+=SIZE)for(let x=20;x<map.width;x+=SIZE)if(canStandOnMap(map,x,y))nodes.set(`${x}:${y}`,{x,y,key:`${x}:${y}`,edges:[]});
  for(const p of nodes.values())for(const [dx,dy] of [[SIZE,0],[0,SIZE],[-SIZE,0],[0,-SIZE]]){
    const q=nodes.get(`${p.x+dx}:${p.y+dy}`);
    if(q&&canWalkBetween(map,p,q))p.edges.push(q);
  }
  const graph=[...nodes.values()];graphs.set(map,graph);return graph;
}

export function botRoute(map, from, target, range=42) {
  if(gap(from,target)<=range&&canSeeOnMap(map,from,target))return [];
  if(canWalkBetween(map,from,target))return [{x:target.x,y:target.y}];
  const graph=graphFor(map);
  const starts=graph.filter(n=>gap(n,from)<=75&&canWalkBetween(map,from,n));
  const goals=new Set(graph.filter(n=>gap(n,target)<=range&&canSeeOnMap(map,n,target)).map(n=>n.key));
  if(!starts.length||!goals.size)return null;
  const open=new Map(starts.map(n=>[n.key,n])),cost=new Map(starts.map(n=>[n.key,gap(n,from)])),parent=new Map();
  while(open.size){
    let current,score=Infinity;
    for(const n of open.values()){const value=cost.get(n.key)+gap(n,target);if(value<score){current=n;score=value;}}
    open.delete(current.key);
    if(goals.has(current.key)){
      const path=[current];let previous=parent.get(current.key);
      while(previous){path.unshift(previous);previous=parent.get(previous.key);}
      const result=[];let anchor=from;
      while(path.length){let end=path.length-1;while(end>0&&!canWalkBetween(map,anchor,path[end]))end--;anchor=path[end];result.push({x:anchor.x,y:anchor.y});path.splice(0,end+1);}
      return result;
    }
    for(const next of current.edges){const value=cost.get(current.key)+SIZE;if(value<(cost.get(next.key)??Infinity)){cost.set(next.key,value);parent.set(next.key,current);open.set(next.key,next);}}
  }
  return null;
}

export function botDirection(map, self, target, brain, range=42) {
  if(!target)return {x:0,y:0};
  if(gap(self,target)<=range&&canSeeOnMap(map,self,target))return {x:0,y:0};
  const key=`${target.x.toFixed(0)}:${target.y.toFixed(0)}:${range}`;
  if(brain.routeMap!==map||brain.routeKey!==key||!brain.route?.length){brain.route=botRoute(map,self,target,range)||[];brain.routeMap=map;brain.routeKey=key;}
  while(brain.route.length&&gap(self,brain.route[0])<10)brain.route.shift();
  const waypoint=brain.route[0];if(!waypoint)return {x:0,y:0};
  // Replan when a changed door or a stale waypoint blocks the real position.
  if(!canWalkBetween(map,self,waypoint)){brain.route=null;return {x:0,y:0};}
  const d=gap(self,waypoint);return {x:(waypoint.x-self.x)/Math.max(40,d),y:(waypoint.y-self.y)/Math.max(40,d)};
}
