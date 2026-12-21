// The text a learner reads on a sheet (solved task sentences, reading passages, text blocks), for EKI's text evaluation
// and the level checker (wordLevels.js).
import { BLOCKS } from '../engine/registry.js';
import { measureBlock } from './didacticCheck.js';

const strip = (s) => String(s || '').replace(/[*_=]+|\{\/?\w+\}/g, '').trim();

// per block: [{ blockId, text }] (blocks without learner text are left out)
export function sheetTextParts(doc) {
  const out = [];
  for (const b of doc?.blocks || []) {
    const parts = [];
    if (b.type === 'reading') parts.push(strip(b.data?.passageTitle), strip(b.data?.passage));
    else if (b.type === 'text') parts.push(strip(b.data?.text || b.data?.body));
    else if (BLOCKS[b.type]?.task) parts.push(...measureBlock(b).sentences.map(strip));
    const text = parts.filter(Boolean).join('\n').trim();
    if (text) out.push({ blockId: b.id, text });
  }
  return out;
}

export function sheetText(doc) {
  const parts = [];
  for (const b of doc?.blocks || []) {
    if (b.type === 'reading') parts.push(strip(b.data?.passage));
    else if (b.type === 'text') parts.push(strip(b.data?.text || b.data?.body));
    else if (BLOCKS[b.type]?.task) parts.push(...measureBlock(b).sentences.map(strip));
  }
  return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}
