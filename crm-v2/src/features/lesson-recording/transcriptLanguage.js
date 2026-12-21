// „Kakskeelne tuvastus” (2026-12-21): the student's speaking time per language in a lesson transcript.

// how long the student spoke in each language (ms; lines of a mixed phrase are a second reading of a Russian line's
// audio, not counted again) and the share in the language being learned — the Mac writes the same into
// analysis.speech.langMs (tools/lesson-transcriber lib.js speakingTime, „Kakskeelne tuvastus” 2026-12-21)
export function studentLanguageTime(transcript = [], lang = 'et') {
  let inLang = 0; let all = 0;
  for (const l of transcript) {
    if (l.speaker !== 'student' || l.mixed || !String(l.text || '').trim()) continue;
    const ms = Math.max(0, Number(l.endMs) - Number(l.startMs)) || 0;
    all += ms;
    if (l.lang === lang) inLang += ms;
  }
  return { inLang, all, share: all ? Math.round((inLang / all) * 100) : 0, known: transcript.some((l) => l.speaker === 'student' && l.lang) };
}
