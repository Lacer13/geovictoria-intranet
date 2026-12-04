// Presentation only. Shared by floors, task cards and map previews.
export const ROOM_VISUALS = {
  luces: { color: "#bab6d1", accent: "#716298", pale: "#dfd9f1", material: "tile" },
  regalos: { color: "#d5a47e", accent: "#b56860", pale: "#f6d8c5", material: "wood" },
  energia: { color: "#9ebdaf", accent: "#477b69", pale: "#c9ecda", material: "tile" },
  envios: { color: "#d8b47d", accent: "#9a743c", pale: "#f5dfb1", material: "wood" },
  antena: { color: "#a1bdcb", accent: "#547d95", pale: "#d2e7f6", material: "tile" },
  faro: { color: "#a6c6bd", accent: "#4b827c", pale: "#ccece2", material: "tile" },
  archivo: { color: "#c6a58b", accent: "#8c6958", pale: "#f0dcc7", material: "wood" },
};
export const roomVisual = id => ROOM_VISUALS[id] || ROOM_VISUALS.energia;
