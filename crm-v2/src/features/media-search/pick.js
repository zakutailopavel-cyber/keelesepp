/* global File */
// A chosen search result as the sheet builder needs it: a file to upload (or our own picture as it is) and its credit.

/** The caption under the picture on the sheet and the full credit kept in the block. Own pictures keep theirs. */
export function creditOf(item) {
  if (item.own) return { caption: /^(Foto|Ikoon|Pilt): /.test(item.credit || '') ? item.credit : '', credit: item.credit || '', source: item.sourceUrl || '' };
  // Unsplash asks for its own wording („Photo by X on Unsplash”), the link carries its utm parameters
  if (item.source === 'unsplash' && item.credit) return { caption: item.credit.slice(0, 200), credit: item.credit, source: item.sourceUrl || '' };
  const label = item.vector ? 'Ikoon' : 'Foto';
  return { caption: `${label}: ${item.author || 'tundmatu autor'} · ${item.license || 'vaba litsents'}`.slice(0, 200), credit: item.credit || '', source: item.sourceUrl || '' };
}

/** Download an internet result into a File (the upload makes our own copy; SVG icons stay SVG). */
export async function fileOf(item, { fetcher = globalThis.fetch, FileCtor = File } = {}) {
  const response = await fetcher(item.full);
  if (!response?.ok) throw new Error('Pilti ei saanud alla laadida.');
  const blob = await response.blob();
  const type = blob.type || (item.vector ? 'image/svg+xml' : 'image/jpeg');
  const ext = type.includes('svg') ? 'svg' : type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg';
  const name = `${item.source}-${String(item.id).split(':').pop()}`.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 80);
  return new FileCtor([blob], `${name}.${ext}`, { type });
}

/** The bank tags of a picture chosen in a search: the Estonian words and the English ones it was found by. */
export const searchTags = (estonian, english) => [estonian, english].map((value) => String(value || '').trim().toLocaleLowerCase('et')).filter(Boolean);
