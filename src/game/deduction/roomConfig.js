export const CHARACTER_CHOICE_VERSION = 1;
export const DEDUCTION_ROOM_CODE_VERSION = 2;
export const DEDUCTION_ROOM_CODE_EXAMPLE = "7A7B7";
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const DEDUCTION_ROOM_CODE_COUNT = letters.length ** 2;

export function normalizeDeductionRoomCode(value) {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

export function isDeductionRoomCode(value) {
  return typeof value === "string" && /^7[A-Z]7[A-Z]7$/.test(value);
}

export function deductionCodeFromHash(hash) {
  const code = normalizeDeductionRoomCode(String(hash || "").replace(/^#deduccion=/, ""));
  return isDeductionRoomCode(code) ? code : "";
}

export function nextDeductionRoomCode(occupied, startIndex) {
  for (let offset = 0; offset < DEDUCTION_ROOM_CODE_COUNT; offset++) {
    const index = (startIndex + offset) % DEDUCTION_ROOM_CODE_COUNT;
    const code = `7${letters[Math.floor(index / letters.length)]}7${letters[index % letters.length]}7`;
    if (!occupied.has(code)) return code;
  }
  return null;
}
