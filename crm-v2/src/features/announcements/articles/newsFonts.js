// the public site's fonts (Onest, Caveat for the handwritten notes) — loaded only when a news article opens
const HREF = 'https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&family=Caveat:wght@600&display=swap';
export function loadNewsFonts(doc = globalThis.document) {
  if (!doc?.head || doc.querySelector?.('link[data-news-fonts]')) return;
  const link = doc.createElement('link');
  link.rel = 'stylesheet';
  link.href = HREF;
  link.dataset.newsFonts = '1';
  doc.head.appendChild(link);
}
