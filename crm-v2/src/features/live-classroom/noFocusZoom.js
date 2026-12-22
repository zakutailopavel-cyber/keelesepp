// iPhone / iPad Safari zooms the whole page in when a field or a <select> with text under 16 px gets the focus, and
// it stays zoomed after the choice. In the lesson room (a fixed, full-screen layout) that left the teacher's phone with
// the top bar cut at the right and the board area empty or shifted (owner 2026-12-22, iPhone landscape: the
// „Varasemad tunnid” picker is 12.8 px). While the room is open the viewport gets `maximum-scale=1`: Safari then does
// not zoom on focus, while the user's own pinch zoom still works (iOS ignores maximum-scale for pinching since iOS 10).
// Other browsers are left alone (on Android maximum-scale would block pinch zoom). Restored when the room closes.

export function isAppleTouch(nav = globalThis.navigator) {
  if (!nav) return false;
  const ua = String(nav.userAgent || '');
  // iPadOS reports itself as a Mac; a Mac has no touch points
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && Number(nav.maxTouchPoints) > 1);
}

export function withMaximumScale(content) {
  const parts = String(content || '').split(',').map((part) => part.trim()).filter((part) => part && !/^maximum-scale\s*=/i.test(part));
  return [...parts, 'maximum-scale=1'].join(', ');
}

// returns the undo function (nothing to undo outside Apple touch devices or without the meta tag)
export function holdNoFocusZoom(doc = globalThis.document, nav = globalThis.navigator) {
  if (!isAppleTouch(nav)) return () => {};
  const meta = doc?.querySelector?.('meta[name="viewport"]');
  if (!meta) return () => {};
  const before = meta.getAttribute('content') || '';
  meta.setAttribute('content', withMaximumScale(before));
  return () => { meta.setAttribute('content', before); };
}
