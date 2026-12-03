// The other side's shared screen on a smaller screen (owner 2026-12-03, a photo of a 1366×768 laptop: the teacher's wide
// screen fitted whole was a strip in the middle, too small to read). Sizes here are relative to the picture fitted whole
// (zoom 1 = the whole screen visible): the stage opens filled to its width when that makes the picture clearly bigger,
// and the viewer can zoom from 1× to 4× and move around.

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
// fill the width at the start only when the picture grows by at least this much (else bands at the sides are thin)
export const FILL_WIDTH_FROM = 1.15;

const round = (value) => Math.round(value * 100) / 100;

/** base: pixels of the stage per pixel of the picture when fitted whole; width / height: the zooms that fill them. */
export function fitScales(video, box) {
  if (!video?.w || !video?.h || !box?.w || !box?.h) return null;
  const byWidth = box.w / video.w;
  const byHeight = box.h / video.h;
  const base = Math.min(byWidth, byHeight);
  return { base, width: byWidth / base, height: byHeight / base };
}

export const clampZoom = (zoom) => round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(zoom) || MIN_ZOOM)));

// the zoom the stage opens with: the picture over the whole width when it has wide empty bands at its sides
export const startZoom = (scales) => (scales && scales.width >= FILL_WIDTH_FROM ? clampZoom(scales.width) : MIN_ZOOM);

export const stepZoom = (zoom, direction) => clampZoom(direction > 0 ? zoom * 1.25 : zoom / 1.25);

// the scroll that keeps the point under the cursor (px, py inside the stage) in its place when the zoom changes
export function scrollForZoom({ left, top, px, py, from, to }) {
  const k = to / from;
  return { left: Math.max(0, (left + px) * k - px), top: Math.max(0, (top + py) * k - py) };
}
