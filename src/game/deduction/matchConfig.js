export const GROUPS_VERSION = 1;
export const MAX_WORKSHOP_PLAYERS = 15;
export function infiltratorCount(value = 1) {
  if (![1,2].includes(value)) throw Error("Elige uno o dos infiltrados.");
  return value;
}
export const minimumPlayers = (count = 1) => infiltratorCount(count) === 2 ? 7 : 4;
export function chooseInfiltrators(size, count, randomIndex) {
  if (!Number.isInteger(size) || size < minimumPlayers(count) || size > MAX_WORKSHOP_PLAYERS) throw Error("Equipo no válido.");
  const indices=Array.from({length:size},(_,i)=>i);
  for(let i=0;i<count;i++) {
    const offset=randomIndex(size-i);
    if (!Number.isInteger(offset) || offset<0 || offset>=size-i) throw Error("Selección de roles no válida.");
    const j=i+offset;[indices[i],indices[j]]=[indices[j],indices[i]];
  }
  return indices.slice(0,count);
}
