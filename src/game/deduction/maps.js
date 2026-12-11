import { WALLS, STATIONS, REACTORS } from "./legacyMap.js";

const MAP_STATIONS = [...STATIONS, { id: "archivo", name: "Sellar registros", area: "Archivo", icon: "▤" }];
const colors = ["#7169a2", "#a26274", "#518a7d", "#a68b52", "#527da3", "#588d9c", "#82684e"];
const accents = ["#c9b6ef", "#efbdc8", "#a5e0c2", "#f1d399", "#b5dafa", "#b4e9eb", "#edcfae"];
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const rect = (x, y, w, h) => ({ x, y, w, h });
function perimeter(floors, width, height) {
  const size = 40, cols = width / size, rows = height / size;
  const has = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && floors.some(r => inside({ x: x * size + 20, y: y * size + 20 }, r));
  const lines = new Map();
  const add = (axis, constant, start) => { const key = `${axis}:${constant}`; if (!lines.has(key)) lines.set(key, []); lines.get(key).push(start); };
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (has(x, y)) {
    if (!has(x, y - 1)) add("h", y * size, x * size);
    if (!has(x, y + 1)) add("h", (y + 1) * size, x * size);
    if (!has(x - 1, y)) add("v", x * size, y * size);
    if (!has(x + 1, y)) add("v", (x + 1) * size, y * size);
  }
  const walls = [];
  for (const [key, starts] of lines) {
    const [axis, value] = key.split(":"), constant = Number(value); starts.sort((a, b) => a - b);
    let from = starts[0], end = from + size;
    const flush = () => walls.push(axis === "h" ? rect(from - 5, constant - 5, end - from + 10, 10) : rect(constant - 5, from - 5, 10, end - from + 10));
    for (const next of starts.slice(1)) { if (next === end) end += size; else { flush(); from = next; end = next + size; } } flush();
  }
  return walls;
}
function makeMap({ id, name, description, width, height, theme, rooms, corridors, meeting }) {
  const zones = rooms.map((r, i) => ({ ...r, id: MAP_STATIONS[i].id, label: MAP_STATIONS[i].area, color: colors[i], accent: accents[i], number: String(i + 1).padStart(2, "0") }));
  const floors = [...rooms, ...corridors];
  const obstacles = rooms.flatMap((r, i) => [
    { ...rect(r.x+r.w-154,r.y+60,110,58), kind: i === 4 || i === 5 ? "balcony" : i === 3 ? "conveyor" : "desk", room: MAP_STATIONS[i].id, station: MAP_STATIONS[i].id },
    { ...rect(r.x+r.w-115,r.y+126,34,32), kind: "chair", room: MAP_STATIONS[i].id },
    { ...rect(r.x+34,r.y+92,78,44), kind:id==="nebula"?"planter":id==="aurora"?"equipment":"storage", room: MAP_STATIONS[i].id },
  ]);
  const doors = id === "boreal" ? [{...rect(920,440,160,12),id:"north",name:"Paso norte"},{...rect(1380,560,12,160),id:"east",name:"Paso este"}]
    : id === "aurora" ? [{...rect(1080,900,160,12),id:"south",name:"Paso sur"},{...rect(1560,640,12,160),id:"east",name:"Galería este"}]
    : [{...rect(1280,800,12,160),id:"east",name:"Galería este"},{...rect(880,1160,160,12),id:"south",name:"Paso sur"}];
  const walls = [...perimeter(floors, width, height), ...obstacles];
  const endpoint = (zoneIndex, key, kind, target) => ({ id: key, kind, target, area: zones[zoneIndex].label, x: rooms[zoneIndex].x + 76, y: rooms[zoneIndex].y + rooms[zoneIndex].h - 74 });
  const passages = [endpoint(6,"books-archive","books","books-lights"),endpoint(0,"books-lights","books","books-archive")];
  if (id === "boreal") passages.push(endpoint(1,"belt-gifts","belt","belt-shipping"),endpoint(3,"belt-shipping","belt","belt-gifts"));
  const discovery = { terminal: { id:"console", name:"Consola de cámaras", area:"Plaza del equipo", x:meeting.x+105, y:meeting.y, mode:"cameras" }, passages,
    rooms: (id==="boreal"?[0,3,5]:[2,4,6]).map(i=>zones[i].id),
    cameras: (id==="nebula"?[2,4,6]:[0,3,5]).map((i,n)=>({id:zones[i].id,name:zones[i].label,number:n+1,x:rooms[i].x+rooms[i].w/2,y:rooms[i].y+72,range:280})),
    gateId: id==="nebula"?doors[0].id:null };
  return { id, name, description, width, height, theme, zones, floors, corridors, walls, obstacles, doors, meeting, discovery, interactive: true,
    stations: MAP_STATIONS.map((s, i) => ({ ...s, ...(s.id==="archivo"?{challenge:id==="boreal"?"gears":id==="aurora"?"stars":"seeds",name:id==="boreal"?"Sincronizar archivador":id==="aurora"?"Trazar constelación":"Conservar semillas"}:{}), x: rooms[i].x + rooms[i].w - 136, y: rooms[i].y + 162, workbench: obstacles.find(o=>o.station===s.id) })),
    reactors: [{ id: "norte", name: "Panel norte", x: meeting.x, y: meeting.y - 90 }, { id: "sur", name: "Panel sur", x: meeting.x, y: meeting.y + 90 }],
  };
}
const legacy = { id: "clasico", name: "Taller original", description: "El recorrido compacto de la primera versión.", width: 1000, height: 640, theme: "boreal", interactive: false, walls: WALLS, stations: STATIONS, reactors: REACTORS, meeting: { x: 500, y: 320 }, floors: [rect(20, 20, 960, 600)], zones: [] };
export const WORKSHOP_MAPS = [
  makeMap({ id: "boreal", name: "Taller Boreal", description: "Sensores del taller y una cinta de traslado entre Regalos y Envíos.", width: 2000, height: 1280, theme: "boreal", meeting: { x: 1000, y: 640 },
    rooms: [rect(120,80,400,320),rect(120,840,440,320),rect(800,80,400,320),rect(800,880,400,320),rect(1480,120,400,320),rect(1480,840,400,320),rect(80,440,440,360)],
    corridors: [rect(240,560,1520,160),rect(280,240,160,800),rect(920,240,160,800),rect(1600,280,160,760),rect(280,240,1480,120),rect(320,960,1400,120),rect(800,520,400,280)],
  }),
  makeMap({ id: "aurora", name: "Estación Aurora", description: "Observa tres salas desde las cámaras y descubre la estantería secreta.", width: 2320, height: 1440, theme: "aurora", meeting: { x: 1160, y: 720 },
    rooms: [rect(120,120,520,360),rect(80,960,480,320),rect(920,80,480,320),rect(960,1080,560,240),rect(1720,160,480,400),rect(1760,1000,440,320),rect(120,560,520,320)],
    corridors: [rect(320,360,160,840),rect(1920,400,160,800),rect(1160,640,920,160),rect(400,240,1640,120),rect(320,1160,1760,120),rect(1080,800,160,200),rect(400,920,840,120),rect(1000,560,320,320)],
  }),
  makeMap({ id: "nebula", name: "Jardín Nébula", description: "Invernaderos con sensores y una compuerta temporal para cambiar de ruta.", width: 1920, height: 1680, theme: "nebula", meeting: { x: 960, y: 840 },
    rooms: [rect(80,80,480,360),rect(80,680,400,360),rect(1200,80,560,360),rect(200,1240,480,320),rect(1320,640,480,400),rect(1160,1280,560,280),rect(680,80,360,360)],
    corridors: [rect(360,280,160,1160),rect(1400,280,160,1160),rect(400,240,1120,160),rect(360,800,1200,160),rect(400,1360,1120,120),rect(880,840,160,600),rect(760,640,400,400)],
  }),
];
export const WORKSHOP_VERSION = 7;
export const isWorkshopMap = id => id === "clasico" || WORKSHOP_MAPS.some(m => m.id === id);
export const getWorkshopMap = (id = "clasico") => WORKSHOP_MAPS.find(m => m.id === id) || legacy;
const gateMaps = new Map();
export function mapForGame(game) {
  const map = getWorkshopMap(game?.mapId), ids = [...(game?.closedDoors || game?.sabotage?.closedDoors || []), ...(game?.discovery?.gate?.closedIds || (game?.discoveryGate ? [game.discoveryGate.id] : []))];
  const doors = (map.doors || []).filter(d => ids.includes(d.id));
  if (!doors.length) return map;
  const key = `${map.id}:${doors.map(d=>d.id).join(",")}`;
  if (!gateMaps.has(key)) gateMaps.set(key, { ...map, walls: [...map.walls,...doors], closedDoors: doors });
  return gateMaps.get(key);
}
export function canStandOnMap(map, x, y, radius = 18) {
  return x >= radius + 20 && x <= map.width - radius - 20 && y >= radius + 20 && y <= map.height - radius - 20 && !map.walls.some(w => x > w.x - radius && x < w.x + w.w + radius && y > w.y - radius && y < w.y + w.h + radius) && map.floors.some(r => inside({ x, y }, r));
}
// Inactive support can cross walls, furniture and doors, but stays inside the map.
export function canMoveOnMap(map, x, y, alive = true) {
  if (alive) return canStandOnMap(map, x, y);
  return Number.isFinite(x) && Number.isFinite(y) && x >= 38 && x <= map.width - 38 && y >= 38 && y <= map.height - 38;
}
function hitWall(a, b, wall) {
  let from = 0, to = 1;
  for (const [position, delta, low, high] of [[a.x,b.x-a.x,wall.x,wall.x+wall.w],[a.y,b.y-a.y,wall.y,wall.y+wall.h]]) {
    if (Math.abs(delta) < 1e-10) { if (position < low || position > high) return false; }
    else { let t0 = (low-position)/delta, t1 = (high-position)/delta; if (t0>t1) [t0,t1]=[t1,t0]; from=Math.max(from,t0);to=Math.min(to,t1);if(from>to)return false; }
  }
  return to > .001 && from < .999;
}
export function canSeeOnMap(map, a, b) { return !map.walls.some(w => hitWall(a, b, w)); }
export function visionPolygon(map, p, radius) {
  const points = [];
  for (let i=0;i<144;i++) {
    const angle=i*Math.PI/72, dx=Math.cos(angle),dy=Math.sin(angle); let nearest=radius;
    for(const wall of map.walls){
      let nearX=-Infinity,farX=Infinity,nearY=-Infinity,farY=Infinity;
      if(Math.abs(dx)<1e-9){if(p.x<wall.x||p.x>wall.x+wall.w)continue;}
      else{const a=(wall.x-p.x)/dx,b=(wall.x+wall.w-p.x)/dx;nearX=Math.min(a,b);farX=Math.max(a,b);}
      if(Math.abs(dy)<1e-9){if(p.y<wall.y||p.y>wall.y+wall.h)continue;}
      else{const a=(wall.y-p.y)/dy,b=(wall.y+wall.h-p.y)/dy;nearY=Math.min(a,b);farY=Math.max(a,b);}
      const entry=Math.max(nearX,nearY),exit=Math.min(farX,farY);
      if(exit>=Math.max(0,entry)&&entry>=0)nearest=Math.min(nearest,entry);
    }
    points.push(`${(p.x+dx*nearest).toFixed(1)},${(p.y+dy*nearest).toFixed(1)}`);
  }
  return points.join(" ");
}
