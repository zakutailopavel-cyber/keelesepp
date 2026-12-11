// Playing a place of a lesson's recording (owner 2026-12-11, „▶ Kuula” at each learner error): one place for the
// rules used by „Hetked” (LessonMoments.jsx: marks and the time line) and by the error list (TranscriptView.jsx).
// The audio files are deleted after 60 days (tools/lesson-transcriber, `audioDeletedAt`): then nothing plays, the
// text and the marks stay. Staff only — the student's and parent's views never get these buttons.
import { useEffect, useRef, useState } from 'react';
import { MOMENT_LEAD_MS, segmentAt } from './lessonMoments.js';

// an error plays a little before it (what led to it) and stops by itself
export const ERROR_LEAD_MS = 2000;
export const ERROR_CLIP_MS = 8000;

/** the audio files of a (joined) lesson that can still be played; none after the 60-day deletion */
export function playableSegments(recording) {
  if (!recording || recording.audioDeletedAt) return [];
  return (Array.isArray(recording.segments) ? recording.segments : []).filter((s) => s?.path);
}

/** true when the error has a place in the lesson and there is audio to play it from */
export const canPlayAt = (ms, segments = []) => Number.isFinite(ms) && segments.length > 0;

/**
 * Where to play `ms` of the lesson: the file of `track` (or of the other track when that one has no file there), the
 * offset in it in seconds, `at` = the lesson time it starts from, and `until` (seconds in the file) when the clip has a
 * length. null when the lesson has no audio at all.
 */
export function clipAt(segments = [], ms = 0, { track = 'student', lead = MOMENT_LEAD_MS, length = 0 } = {}) {
  const from = Math.max(0, Math.round((Number(ms) || 0) - lead));
  // a classroom lesson has one track `room` (owner 2026-12-11): it plays whatever track the lesson has
  const found = segmentAt(segments, from, track) || segmentAt(segments, from, track === 'student' ? 'teacher' : 'student') || segmentAt(segments, from, 'room');
  if (!found) return null;
  const offset = found.offsetMs / 1000;
  return { path: found.segment.path, offset, at: from, track: found.segment.track, until: length > 0 ? offset + length / 1000 : null };
}

// one clip at a time in the whole page: a new one pauses any other recording player
let playing = null;
const claim = (audio) => {
  if (playing && playing !== audio) { try { playing.pause?.(); } catch { /* gone */ } }
  playing = audio;
};

/**
 * The player of one block: `play(ms, { id, track, lead, length })` loads the file (download URLs are cached per path),
 * seeks and plays; with `length` it pauses by itself. `playingId` = the id of the clip now playing; `stop()` pauses.
 * `service.audioUrl(path)` = services/firebase/lessonRecordings.js.
 */
export function useClipPlayer(service) {
  const audioRef = useRef(null);
  const urls = useRef({});
  const [source, setSource] = useState(null);
  const [playingId, setPlayingId] = useState('');
  const [failure, setFailure] = useState('');

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !source) return undefined;
    const onTime = () => { if (source.until !== null && audio.currentTime >= source.until) { try { audio.pause(); } catch { /* jsdom */ } } };
    const onPlay = () => { claim(audio); setPlayingId(source.id || ''); };
    const onPause = () => setPlayingId('');
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onPause);
    const seek = () => {
      try { audio.currentTime = source.offset; } catch { /* not loaded yet */ }
      try { audio.play?.()?.catch?.(() => setPlayingId('')); } catch { /* autoplay blocked: the controls stay */ }
    };
    let loading = false;
    if (audio.getAttribute('src') !== source.url) {
      audio.setAttribute('src', source.url);
      audio.addEventListener('loadedmetadata', seek, { once: true });
      loading = true;
      try { audio.load?.(); } catch { /* jsdom */ }
    } else seek();
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onPause);
      if (loading) audio.removeEventListener('loadedmetadata', seek);
    };
  }, [source]);

  const stop = () => { try { audioRef.current?.pause?.(); } catch { /* jsdom */ } setPlayingId(''); };

  const play = async (segments, ms, { id = '', ...options } = {}) => {
    const clip = clipAt(segments, ms, options);
    if (!clip || !service?.audioUrl) { setFailure('Selle koha heli ei ole.'); return; }
    setFailure('');
    try {
      if (!urls.current[clip.path]) urls.current[clip.path] = await service.audioUrl(clip.path);
      setPlayingId(id);
      setSource({ ...clip, id, url: urls.current[clip.path] });
    } catch {
      setPlayingId('');
      setFailure('Heli ei saanud avada. Salvestiste heli kustutatakse 60 päeva pärast; tekst ja hetked jäävad alles.');
    }
  };

  return { audioRef, source, playingId, failure, play, stop };
}
