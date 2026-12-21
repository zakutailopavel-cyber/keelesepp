/* global MediaRecorder, Blob */
import { useEffect, useRef, useState } from 'react';
import { Mic, RotateCcw, Square, Volume2 } from 'lucide-react';
import { playEstonian } from '../vocabulary/wordAudio.js';

export const SAY_MAX_SECONDS = 20;

// „Ütle valjusti” of a „Vea ring” set (engine/errorLoop.js): the learner hears the right sentence, records it (≤ 20 s),
// listens to himself and goes on with „Saada”. Nothing is graded here — the take goes to the parent (`onTake`), which
// stores it; the teacher (later the school Mac) listens. `recorderFactory` for tests.
export default function SayAloud({ sentence, onTake, disabled = false, recorderFactory }) {
  const [recorder, setRecorder] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [take, setTake] = useState(null);
  const [error, setError] = useState('');
  const timer = useRef(null);
  useEffect(() => () => { globalThis.clearInterval(timer.current); if (take?.url) URL.revokeObjectURL(take.url); }, [take]);

  const start = async () => {
    setError('');
    try {
      const stream = await globalThis.navigator.mediaDevices.getUserMedia({ audio: true });
      const next = recorderFactory ? recorderFactory(stream) : new MediaRecorder(stream);
      const chunks = [];
      const started = Date.now();
      next.ondataavailable = (event) => { if (event.data?.size) chunks.push(event.data); };
      next.onstop = () => {
        stream.getTracks?.().forEach((track) => track.stop());
        globalThis.clearInterval(timer.current);
        const type = String(next.mimeType || 'audio/webm').split(';')[0];
        const blob = new Blob(chunks, { type });
        const got = { blob, type, url: URL.createObjectURL(blob), seconds: Math.max(1, Math.round((Date.now() - started) / 1000)) };
        setTake(got);
        setRecorder(null);
        onTake?.(got);
      };
      next.start();
      setRecorder(next);
      setTake(null);
      onTake?.(null);
      setSeconds(0);
      timer.current = globalThis.setInterval(() => {
        const passed = Math.round((Date.now() - started) / 1000);
        setSeconds(passed);
        if (passed >= SAY_MAX_SECONDS && next.state !== 'inactive') next.stop();
      }, 250);
    } catch {
      setError('Mikrofon ei ole lubatud. Luba see brauseri aadressiribalt. · Разреши микрофон в браузере.');
    }
  };

  return <div className="pr-say" aria-label="Ütle valjusti">
    <div className="pr-say__sentence">
      <p lang="et">{sentence}</p>
      <button type="button" className="pr-say__hear" onClick={() => playEstonian(sentence)} aria-label="Kuula õiget lauset"><Volume2 size={20} aria-hidden="true" /></button>
    </div>
    <div className="pr-say__row">
      {recorder
        ? <button type="button" className="pr-say__mic is-on" onClick={() => recorder.stop()} aria-label="Lõpeta salvestamine"><Square size={26} aria-hidden="true" /></button>
        : <button type="button" className="pr-say__mic" onClick={start} disabled={disabled} aria-label={take ? 'Salvesta uuesti' : 'Alusta salvestamist'}>{take ? <RotateCcw size={26} aria-hidden="true" /> : <Mic size={28} aria-hidden="true" />}</button>}
      <span className="pr-say__time" aria-live="polite">{recorder ? `● ${seconds} s` : take ? `Salvestatud · ${take.seconds} s` : 'Vajuta 🎙 ja ütle lause'}</span>
    </div>
    {take && !recorder ? <audio controls src={take.url} aria-label="Sinu salvestus" /> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
  </div>;
}
