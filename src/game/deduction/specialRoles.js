import { mapForGame, canSeeOnMap } from "./maps.js";
import { clearSabotage, communicationsDown, repairTargets, sabotageKind, sabotageSight } from "./workshopSabotage.js";

export const SPECIAL_ROLES_VERSION = 1;
export const SPECIAL_ROLES = Object.freeze({
  watcher: { name: "Vigía", action: "Seguir señal", description: "Marca a alguien al alcance. Su señal te orienta durante 12 segundos; no revela su rol.", cooldown: 45 },
  technician: { name: "Técnico", action: "Reparación rápida", description: "Repara luces o comunicaciones al estar junto al panel. No repara energía crítica ni puertas.", cooldown: 60 },
});
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const available = (g,p) => g.phase === "playing" && p.alive && p.role === "guardian" && !p.puzzle && !p.channel && !p.travel && !p.investigation;

// The server supplies an independent random seed. Characters never affect roles.
export function assignSpecialRoles(g, { specialRoles = false, roleSeed = 1 } = {}) {
  if (typeof specialRoles !== "boolean" || !Number.isSafeInteger(roleSeed)) throw Error("Roles especiales no válidos.");
  g.specialRoles = specialRoles;
  if (!specialRoles) return;
  const eligible = g.players.filter(p=>p.role === "guardian");
  let seed = roleSeed >>> 0 || 1;
  for (let i=eligible.length-1;i>0;i--) { seed ^= seed<<13; seed ^= seed>>>17; seed ^= seed<<5; const j=(seed>>>0)%(i+1); [eligible[i],eligible[j]]=[eligible[j],eligible[i]]; }
  for (const [i,role] of ["watcher","technician"].entries()) if (eligible[i]) { eligible[i].specialRole=role; eligible[i].abilityAt=0; }
}
function trackedPlayer(g,p) {
  if (!available(g,p) || communicationsDown(g) || !p.tracking || g.playTime >= p.tracking.until) return null;
  return g.players.find(t=>t.id===p.tracking.target && t.alive) || null;
}
export function clearTracking(g) { for (const p of g.players) p.tracking=null; }
export function expireSpecialRoles(g) { for (const p of g.players) if (p.tracking && !trackedPlayer(g,p)) p.tracking=null; }

// Only this recipient gets the beacon; roster, cameras and other views never do.
export function specialRoleView(g,p) {
  const definition=SPECIAL_ROLES[p.specialRole];
  if (!definition || p.role!=="guardian") return null;
  const target=trackedPlayer(g,p);
  return { id:p.specialRole, cooldown:Math.max(0,Math.ceil((p.abilityAt||0)-g.playTime)),
    beacon:target?{id:target.id,name:target.name,x:target.x,y:target.y,remaining:Math.max(0,Math.ceil(p.tracking.until-g.playTime))}:null };
}
export function roleAbilityTarget(view) {
  const me=view.self,map=mapForGame(view);
  if (me.special?.id!=="watcher") return null;
  return view.players.filter(p=>p.id!==me.id&&p.alive&&distance(me,p)<=Math.min(140,view.vision)&&canSeeOnMap(map,me,p)).sort((a,b)=>distance(me,a)-distance(me,b)||a.id-b.id)[0] || null;
}
export function specialRoleAction(g,p,action) {
  if (action.kind!=="ability") return null;
  const definition=SPECIAL_ROLES[p.specialRole];
  if (!definition || !available(g,p) || g.playTime < (p.abilityAt||0)) return false;
  const map=mapForGame(g);
  if (p.specialRole === "watcher") {
    const target=g.players.find(t=>t.id===action.target&&t.id!==p.id&&t.alive);
    if (communicationsDown(g)||!target||distance(p,target)>Math.min(140,sabotageSight(g))||!canSeeOnMap(map,p,target)) return false;
    p.tracking={target:target.id,until:g.playTime+12};
  } else {
    if (!g.sabotage || !["lights","communications"].includes(sabotageKind(g)) || !repairTargets(map,g.sabotage).some(t=>distance(p,t)<=64&&canSeeOnMap(map,p,t))) return false;
    clearSabotage(g);
  }
  p.abilityAt=g.playTime+definition.cooldown;
  return true;
}
