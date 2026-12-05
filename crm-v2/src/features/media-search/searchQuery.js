// What a picture search asks for (owner 2026-12-04: „картинки всегда должны подходить”). A search started from a block
// already knows its word (a vocab tile, a picture row) or its caption, and the sheet knows its topic: the box is filled
// with that, in Estonian, and the English words actually sent to the open sources are shown so the teacher can fix them.
import { lookupImageWords } from './imageWords.js';

const MAX_WORDS = 6;
const tidy = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
// a caption that is only a credit line („Foto: … · CC BY”) says nothing about the picture
const isCredit = (value) => /^(foto|pilt|autor|allikas)\s*:/i.test(tidy(value)) || /\bCC[ -]?(BY|0)\b/.test(String(value || ''));
const shorten = (value) => tidy(value).replace(/[„“”"«»]/g, '').split(' ').slice(0, MAX_WORDS).join(' ');

/** The Estonian words a search from a block starts with: its word, else its caption, else the sheet topic. */
export function contextQuery({ word = '', caption = '', topic = '' } = {}) {
  if (tidy(word)) return shorten(word);
  if (tidy(caption) && !isCredit(caption)) return shorten(caption);
  return shorten(topic);
}

const CACHE_KEY = 'ks.imageSearch.en';
function readCache(storage) {
  try { return JSON.parse(storage?.getItem(CACHE_KEY) || '{}') || {}; } catch { return {}; }
}
function writeCache(storage, key, value) {
  try {
    const cache = readCache(storage);
    cache[key] = value;
    const keys = Object.keys(cache);
    for (const old of keys.slice(0, Math.max(0, keys.length - 300))) delete cache[old];
    storage?.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // a full or blocked storage only costs a second translation
  }
}

// English already: only latin letters and a word our list does not know as Estonian
const looksEnglish = (text) => /^[a-z0-9 '-]+$/i.test(text) && /\b(the|of|a|an|and|with|in|on)\b|ing\b|tion\b/i.test(text);

/**
 * Estonian (or Russian) words → the English sent to Openverse / Wikimedia / Iconify.
 * Our word list first, then the free MyMemory translator (only the search words are sent), cached in the browser.
 * Returns { english, via: 'list' | 'translator' | 'as-is' }.
 */
export async function toEnglish(text, { fetcher = globalThis.fetch, storage = globalThis.localStorage } = {}) {
  const words = tidy(text);
  if (!words) return { english: '', via: 'as-is' };
  const listed = lookupImageWords(words);
  if (listed) return { english: listed, via: 'list' };
  if (looksEnglish(words)) return { english: words.toLowerCase(), via: 'as-is' };
  const key = words.toLowerCase();
  const cached = readCache(storage)[key];
  if (cached) return { english: cached, via: 'translator' };
  try {
    const from = /[а-яё]/i.test(words) ? 'ru' : 'et';
    const response = await fetcher(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(words)}&langpair=${from}|en`);
    if (!response?.ok) return { english: words, via: 'as-is' };
    const data = await response.json();
    const translated = tidy(data?.responseData?.translatedText).toLowerCase().replace(/[.!?]+$/, '');
    if (!translated || /mymemory warning|invalid/i.test(translated)) return { english: words, via: 'as-is' };
    writeCache(storage, key, translated);
    return { english: translated, via: 'translator' };
  } catch {
    return { english: words, via: 'as-is' };
  }
}

// what the in-browser model compares each picture with; the distractors catch pictures of text, logos, documents and
// pictures not for a classroom
export const clipPrompt = (english) => `a photo of ${tidy(english)}`;
export const CLIP_DISTRACTORS = Object.freeze(['a photo of text', 'a logo', 'a document or a page of text', 'a chart or a diagram', 'a blurry photo', 'a photo of a naked person']);
