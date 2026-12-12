import { useCallback, useRef } from 'react';
import { playEstonian } from '../vocabulary/wordAudio.js';
import { readAloudText } from './liveBlockMenu.js';
import './liveBlockMenu.css';

// What the teacher's block menu leaves on the learner's sheet in the lesson (owner 2026-12-12): the fields are written by
// homework.js (setWorksheetLiveFocus spot, setWorksheetBlockFlag, readWorksheetBlockAloud), staff only.
//   „Fookus siia”  liveFocus.spot → the other tasks are dimmed (the task itself is lit by focusId as before)
//   „Lukusta”      liveLocked     → the task is greyed and takes no answers (DocWorksheetPlayer's setAnswer)
//   „Märkus”       liveNotes      → a sticky over the task's edge (it never pushes the task, owner 2026-11-04)
export function liveBlockMarks({ doc, focusId = '', spot = false, locked = [], notes = null }) {
  const classes = {};
  const badges = {};
  const add = (id, name) => { classes[id] = classes[id] ? `${classes[id]} ${name}` : name; };
  const ids = (doc?.blocks || []).map((block) => block.id);
  if (spot && focusId && ids.includes(focusId)) ids.filter((id) => id !== focusId).forEach((id) => add(id, 'is-live-dim'));
  (locked || []).filter((id) => ids.includes(id)).forEach((id) => {
    add(id, 'is-live-locked');
    badges[id] = <span key={`${id}-lock`} className="ws-live-lock" role="note">🔒 Õpetaja avab selle ülesande</span>;
  });
  Object.entries(notes || {}).filter(([id, note]) => ids.includes(id) && note?.text).forEach(([id, note]) => {
    badges[id] = <span key={`${id}-note`} className="ws-live-sticky" role="note"><b>✍ Õpetaja:</b> {note.text}{badges[id] ? <em> · 🔒 lukus</em> : null}</span>;
  });
  return { classes: Object.keys(classes).length ? classes : null, badges: Object.keys(badges).length ? badges : null };
}

/**
 * „Loe ette”: returns `read(liveRead, doc)` — called with every new copy of the assignment; a request newer than the one
 * seen when the sheet opened is read aloud once on this device (the stored word audio or the browser's Estonian voice,
 * vocabulary/wordAudio.js; no live speech service is called).
 */
export function useLiveReadAloud(initial, play = playEstonian) {
  const seen = useRef(initial?.at || '');
  return useCallback((liveRead, doc) => {
    if (!liveRead?.at || liveRead.at === seen.current) return;
    seen.current = liveRead.at;
    const block = (doc?.blocks || []).find((entry) => entry.id === liveRead.blockId);
    const text = readAloudText(block);
    if (text) play(text);
  }, [play]);
}
