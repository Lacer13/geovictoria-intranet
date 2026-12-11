import { randomBytes, randomInt } from "node:crypto";
import { isWorkshopMap } from "../src/game/deduction/maps.js";
import { DEDUCTION_ROOM_CODE_COUNT, isDeductionRoomCode, nextDeductionRoomCode, normalizeDeductionRoomCode } from "../src/game/deduction/roomConfig.js";
import { WebSocketServer, WebSocket } from "ws";
import { createDeduction, deductionAction, deductionView, finishDeduction, stepDeduction, validDeductionInput, DEDUCTION_CHARACTERS } from "../src/game/deduction/rules.js";

import { chooseInfiltrators, infiltratorCount, MAX_WORKSHOP_PLAYERS, minimumPlayers } from "../src/game/deduction/matchConfig.js";

import { workshopMode } from "../src/game/deduction/pursuitMode.js";

export function attachDeductionServer({ server, allowed, now = Date.now, roomLimit = 8 }) {
  const rooms = new Map(), clients = new Set(), grace = 30000;
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false });
  const send = (ws, data) => { if (ws?.readyState === WebSocket.OPEN) { if (ws.bufferedAmount > 262144) return ws.close(1013, "Connection too slow"); ws.send(JSON.stringify(data)); } };
  const fail = (ws, message) => send(ws, { t: "error", message });
  const connected = p => p.ws?.readyState === WebSocket.OPEN;
  const members = room => [...room.players.values()];
  const broadcast = room => {
    const players = members(room).map(p => ({ id: p.id, name: p.name, character: p.character, ready: p.ready, connected: connected(p) }));
    for (const p of members(room)) send(p.ws, { t: "state", motionVersion: 1, inputAck: p.appliedSeq ?? -1, mapId: room.mapId, mode:room.mode, specialRoles: room.specialRoles, infiltrators:room.infiltrators, code: room.code, round: room.round, host: room.host, players, game: room.game ? deductionView(room.game, p.id) : null });
  };
  const hostTransfer = room => { if (!room.players.has(room.host) || !connected(room.players.get(room.host))) room.host = members(room).find(connected)?.id ?? members(room)[0]?.id ?? null; };
  const bind = (ws, room, p) => {
    ws.room = room; ws.member = p; p.ws = ws; p.disconnectedAt = null; p.input = { x: 0, y: 0 };
    send(ws, { t: "joined", code: room.code, side: p.id, token: p.token, nextSeq: p.seq + 1, round: room.round }); broadcast(room);
  };
  const upgrade = (req, socket, head) => {
    if (req.url !== "/deduccion") return;
    if (!allowed(req.headers.origin) || clients.size >= 64) { socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n"); return; }
    wss.handleUpgrade(req, socket, head, ws => wss.emit("connection", ws));
  };
  server.on("upgrade", upgrade);
  wss.on("connection", ws => {
    clients.add(ws); ws.alive = true; ws.window = now(); ws.messages = 0;
    const deadline = setTimeout(() => { if (!ws.room) ws.close(1008, "Join timed out"); }, 10000); deadline.unref();
    ws.on("pong", () => { ws.alive = true; }); ws.on("error", () => {});
    ws.on("message", bytes => {
      if (now() - ws.window >= 1000) { ws.window = now(); ws.messages = 0; }
      if (++ws.messages > 60) return ws.close(1008, "Too many messages");
      let m; try { m = JSON.parse(bytes.toString()); } catch { return ws.close(1008, "Invalid message"); }
      if (!m || typeof m !== "object" || Array.isArray(m)) return ws.close(1008, "Invalid message");
      if (m.t === "ping") return send(ws, { t: "pong", at: m.at });
      if (!ws.room) {
        if (m.t === "resume") {
          const room = rooms.get(m.code), p = room && members(room).find(p => p.token === m.token);
          if (!p || connected(p) || p.disconnectedAt === null || now() - p.disconnectedAt > grace) return fail(ws, "La sala ya no se puede recuperar. Crea otra o usa su código.");
          return bind(ws, room, p);
        }
        if (!["create", "join"].includes(m.t)) return fail(ws, "Crea una sala o entra con su código.");
        const name = typeof m.name === "string" ? m.name.replace(/\s+/g, " ").trim() : "";
        if (name.length < 2 || name.length > 24 || [...name].some(c => c.codePointAt(0) < 32 || c.codePointAt(0) === 127) || !DEDUCTION_CHARACTERS.includes(m.character)) return fail(ws, "Escribe un alias de 2 a 24 caracteres y elige un guardián.");
        let room;
        if (m.t === "create") {
          try{workshopMode(m.mode,infiltratorCount(m.infiltrators),m.specialRoles??false);}catch(error){return fail(ws,error.message);}
          if (m.specialRoles !== undefined && typeof m.specialRoles !== "boolean") return fail(ws, "Roles especiales no válidos.");
          if (m.mapId !== undefined && !isWorkshopMap(m.mapId)) return fail(ws, "Elige un mapa disponible.");
          if (rooms.size >= roomLimit) return fail(ws, "Las salas están ocupadas. Intenta en unos minutos.");
          const code = nextDeductionRoomCode(rooms, randomInt(DEDUCTION_ROOM_CODE_COUNT));
          if (!code) return fail(ws, "Las salas están ocupadas. Intenta en unos minutos.");
          room = { mode:workshopMode(m.mode,infiltratorCount(m.infiltrators),m.specialRoles??false), infiltrators:infiltratorCount(m.infiltrators), specialRoles: m.specialRoles === true, mapId: m.mapId || "clasico", code, players: new Map(), host: 0, round: null, game: null, createdAt: now(), finishedAt: null }; rooms.set(code, room);
        } else {
          const code = normalizeDeductionRoomCode(m.code);
          if (!isDeductionRoomCode(code)) return fail(ws, "Escribe el código con el formato 7A7B7: 7, letra, 7, letra, 7.");
          room = rooms.get(code);
          if (!room || room.game || room.players.size >= MAX_WORKSHOP_PLAYERS) return fail(ws, "La sala no existe, ya comenzó o tiene 15 participantes.");
          if (members(room).some(p => p.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es"))) return fail(ws, "Ese alias ya está en la sala. Elige otro para distinguirte.");
        }
        let id = 0; while (room.players.has(id)) id++;
        const p = { id, name, character: m.character, ready: false, token: randomBytes(32).toString("hex"), seq: -1, input: { x: 0, y: 0 }, lastInput: 0, ws: null, disconnectedAt: null, lastAction: -Infinity };
        room.players.set(id, p); return bind(ws, room, p);
      }
      const room = ws.room, p = ws.member;
      if (!rooms.has(room.code) || room.players.get(p.id) !== p || p.ws !== ws) return;
      if (m.t === "leave") { ws.explicitLeave = true; ws.close(1000, "Left room"); return; }
      if(m.t==="character"&&!room.game){
        if(!DEDUCTION_CHARACTERS.includes(m.character))return fail(ws,"Elige un personaje disponible.");
        if(p.character!==m.character){p.character=m.character;p.ready=false;broadcast(room);}return;
      }
      if (m.t === "ready" && !room.game && typeof m.ready === "boolean") { p.ready = m.ready; broadcast(room); return; }
      if (m.t === "start" && room.host === p.id && !room.game) {
        const list = members(room);
        if (list.length < minimumPlayers(room.infiltrators) || !list.every(p => p.ready && connected(p))) return fail(ws, `Se necesitan de ${minimumPlayers(room.infiltrators)} a 15 personas conectadas y listas.`);
        room.round = randomBytes(8).toString("hex"); room.game = createDeduction(list, chooseInfiltrators(list.length,room.infiltrators,randomInt), room.mapId, {mode:room.mode,specialRoles:room.specialRoles,roleSeed:randomInt(0x100000000)}); room.finishedAt = null;
        for (const member of list) { member.ready = false; member.seq = -1; member.appliedSeq = -1; member.input = { x: 0, y: 0 }; }
        broadcast(room); return;
      }
      if (m.t === "reset" && room.host === p.id && room.game?.phase === "finished") {
        room.game = null; room.round = null; room.createdAt = now(); room.finishedAt = null;
        for (const member of members(room)) { member.ready = false; member.seq = -1; member.appliedSeq = -1; }
        broadcast(room); return;
      }
      if (!room.game || room.game.phase === "finished" || m.round !== room.round) return;
      if (m.t === "input") {
        if (!Number.isSafeInteger(m.seq) || m.seq <= p.seq || !validDeductionInput(m.input)) return;
        p.seq = m.seq; p.input = { ...m.input }; p.lastInput = now(); return;
      }
      if (m.t === "act" && (now() - p.lastAction >= 150 || m.action==="closeInspection" && room.game.players.find(member=>member.id===p.id)?.investigation)) {
        p.lastAction = now();
        if (deductionAction(room.game, p.id, { kind: m.action, id:m.id, target: m.target, phrase: m.phrase, station: m.station, attempt: m.attempt, step: m.step, value: m.value, taskId:m.taskId, sabotageKind:m.sabotageKind })) {
          if (["task","inspect","passage"].includes(m.action)) { p.input = { x: 0, y: 0 }; p.lastInput = 0; }
          broadcast(room);
        }
      }
    });
    ws.on("close", () => {
      clearTimeout(deadline); clients.delete(ws);
      const room = ws.room, p = ws.member;
      if (room && p?.ws === ws) {
        p.ws = null; p.ready = false; p.input = { x: 0, y: 0 }; p.disconnectedAt = now() - (ws.explicitLeave ? grace + 1 : 0);
        if (ws.explicitLeave && room.game && room.game.phase !== "finished") finishDeduction(room.game, null, "abandon");
        broadcast(room);
      }
    });
  });
  let previous = now(), accumulator = 0, frames = 0;
  const tick = setInterval(() => {
    const time = now(); accumulator += Math.min(250, Math.max(0, time - previous)); previous = time;
    while (accumulator >= 50) {
      accumulator -= 50;
      for (const room of rooms.values()) if (room.game?.phase !== "finished" && room.game) {
        const inputs = Object.fromEntries(members(room).map(p => [p.id, connected(p) && time - p.lastInput < 350 ? p.input : { x: 0, y: 0 }]));
        stepDeduction(room.game, inputs);
        for (const p of members(room)) p.appliedSeq = p.seq;
      }
    }
    frames++;
    for (const [code, room] of rooms) {
      for (const p of members(room)) if (!p.ws && p.disconnectedAt !== null && time - p.disconnectedAt > grace) {
        if (room.game && room.game.phase !== "finished") finishDeduction(room.game, null, "abandon");
        room.players.delete(p.id); hostTransfer(room);
      }
      if (room.game?.phase === "finished") room.finishedAt ??= time;
      if (!room.players.size || !room.game && time - room.createdAt > 900000 || room.finishedAt && time - room.finishedAt > 300000) {
        for (const p of members(room)) { send(p.ws, { t: "expired" }); p.ws?.close(1000, "Room expired"); } rooms.delete(code); continue;
      }
      if (frames % (room.game && room.game.phase !== "finished" ? 2 : 20) === 0) broadcast(room);
    }
  }, 50);
  tick.unref();
  const heartbeat = setInterval(() => { for (const ws of clients) { if (!ws.alive) ws.terminate(); else { ws.alive = false; ws.ping(); } } }, 20000); heartbeat.unref();
  return { rooms, close: async () => { clearInterval(tick); clearInterval(heartbeat); server.off("upgrade", upgrade); for (const ws of clients) ws.terminate(); await new Promise(resolve => wss.close(resolve)); } };
}
