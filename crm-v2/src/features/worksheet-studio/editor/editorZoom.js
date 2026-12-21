/* global localStorage */
// The editor's zoom (owner 2026-12-21: „масштаба в редакторе нет”): how big the A4 page is drawn on this screen. A view
// setting of the teacher's browser, never part of the sheet (the sheet's own text size is meta.textSize, textSize.js).
// 100 % is the A4 page at its real size (the 270 mm design canvas × 210/270); „Mahuta laiusesse” ('fit') fills the
// canvas's width as before.
export const A4_SCALE = 210 / 270;
export const ZOOM_STEPS = [50, 67, 75, 90, 100, 110, 125, 150, 175, 200];
export const ZOOM_FIT = 'fit';
const KEY = 'ks-studio-zoom';
const MIN = ZOOM_STEPS[0];
const MAX = ZOOM_STEPS[ZOOM_STEPS.length - 1];

const clampPct = (value) => Math.min(MAX, Math.max(MIN, Math.round(value)));
// 'fit' or a percent 50…200 (anything else is 'fit')
export function normalizeZoom(value) {
  if (value === ZOOM_FIT || value === null || value === undefined || value === '') return ZOOM_FIT;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? clampPct(n) : ZOOM_FIT;
}

export function readEditorZoom() {
  try { return normalizeZoom(localStorage.getItem(KEY)); } catch { return ZOOM_FIT; }
}
export function rememberEditorZoom(zoom) {
  try {
    const value = normalizeZoom(zoom);
    if (value === ZOOM_FIT) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(value));
  } catch { /* storage may be disabled */ }
}

// the width-filling scale (useFitScale / the studio's canvas) as a percent of the real A4 size
export const fitPercent = (fitScale) => Math.round((fitScale / A4_SCALE) * 100);
// the percent shown for a zoom
export const zoomPercent = (zoom, fitScale) => (normalizeZoom(zoom) === ZOOM_FIT ? fitPercent(fitScale) : normalizeZoom(zoom));
// the CSS zoom of the 270 mm canvas
export const zoomScale = (zoom, fitScale) => (normalizeZoom(zoom) === ZOOM_FIT ? fitScale : (normalizeZoom(zoom) / 100) * A4_SCALE);

// „+” / „−”: the next step up or down from what is shown now (from 'fit' too)
export function zoomStep(zoom, fitScale, direction) {
  const now = zoomPercent(zoom, fitScale);
  if (direction > 0) return ZOOM_STEPS.find((step) => step > now) ?? MAX;
  return [...ZOOM_STEPS].reverse().find((step) => step < now) ?? MIN;
}
