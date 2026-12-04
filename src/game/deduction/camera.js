// Match the available map area instead of letterboxing a fixed camera.
export function workshopCamera(map, { overview = false, portraitCamera = false, viewport } = {}) {
  if (overview) return { width: map.width, height: map.height };
  if (!viewport || !Number.isFinite(viewport.width) || !Number.isFinite(viewport.height) || viewport.width <= 0 || viewport.height <= 0) return { width: portraitCamera ? 560 : 840, height: portraitCamera ? 420 : 560 };
  const ratio = viewport.width / viewport.height;
  let width = Math.min(portraitCamera ? 560 : 840, Math.max(440, 640 * ratio)), height = width / ratio;
  if (height < 320) { height = 320; width = height * ratio; }
  if (height > 900) { height = 900; width = height * ratio; }
  const fit = Math.min(1, map.width / width, map.height / height);
  return { width: width * fit, height: height * fit };
}
