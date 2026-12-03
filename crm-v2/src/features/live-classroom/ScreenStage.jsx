import { Maximize, Minimize, Minus, Plus, Scan } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MIN_ZOOM, clampZoom, fitScales, scrollForZoom, startZoom, stepZoom } from './screenFit.js';

const fullscreenElement = () => globalThis.document?.fullscreenElement || globalThis.document?.webkitFullscreenElement || null;

/** „Ekraan / Tahvel”: what the main area shows while the other side shares its screen. */
export function StageToggle({ view, onChange }) {
  return <div className="lr-seg" role="group" aria-label="Põhivaade">
    <button type="button" aria-pressed={view === 'screen'} className={view === 'screen' ? 'is-on' : ''} onClick={() => onChange('screen')}>Ekraan</button>
    <button type="button" aria-pressed={view === 'board'} className={view === 'board' ? 'is-on' : ''} onClick={() => onChange('board')}>Tahvel</button>
  </div>;
}

/**
 * The other side's shared screen over the board (owner 2026-11-04): it stays mounted while the share lasts, so switching
 * to „Tahvel” and back does not restart the picture. On a smaller screen it opens filled to the stage's width (owner
 * 2026-12-03: on a 1366×768 laptop the teacher's wide screen fitted whole was too small to read); − / + and Ctrl + wheel
 * zoom (1×–4×), the wheel and a drag move around, a double click zooms in there and back, „Kogu ekraan” shows it whole.
 */
export default function ScreenStage({ stream, name, visible }) {
  const sectionRef = useRef(null);
  const scrollRef = useRef(null);
  const videoRef = useRef(null);
  const [full, setFull] = useState(false);
  const [videoSize, setVideoSize] = useState(null);
  const [box, setBox] = useState(null);
  // null: the starting zoom (startZoom) until the viewer zooms
  const [chosen, setChosen] = useState(null);
  const drag = useRef(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.srcObject !== stream) video.srcObject = stream || null;
    video.play?.()?.catch?.(() => {});
  }, [stream]);
  // the picture's own size (it changes when the other side resizes the window it shares)
  useEffect(() => {
    const video = videoRef.current;
    if (!video?.addEventListener) return undefined;
    const read = () => { if (video.videoWidth && video.videoHeight) setVideoSize((current) => (current?.w === video.videoWidth && current?.h === video.videoHeight ? current : { w: video.videoWidth, h: video.videoHeight })); };
    read();
    video.addEventListener('loadedmetadata', read);
    video.addEventListener('resize', read);
    return () => { video.removeEventListener('loadedmetadata', read); video.removeEventListener('resize', read); };
  }, [stream]);
  useEffect(() => {
    const node = scrollRef.current;
    if (!node || !globalThis.ResizeObserver) return undefined;
    const measure = () => setBox((current) => (current?.w === node.clientWidth && current?.h === node.clientHeight ? current : { w: node.clientWidth, h: node.clientHeight }));
    measure();
    const observer = new globalThis.ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const change = () => setFull(Boolean(fullscreenElement()) && fullscreenElement() === sectionRef.current);
    globalThis.document?.addEventListener?.('fullscreenchange', change);
    globalThis.document?.addEventListener?.('webkitfullscreenchange', change);
    return () => {
      globalThis.document?.removeEventListener?.('fullscreenchange', change);
      globalThis.document?.removeEventListener?.('webkitfullscreenchange', change);
    };
  }, []);

  const scales = fitScales(videoSize, box);
  const zoom = chosen ?? startZoom(scales);
  const sized = scales ? { width: Math.round(videoSize.w * scales.base * zoom), height: Math.round(videoSize.h * scales.base * zoom) } : null;
  const zoomRef = useRef(zoom);
  useLayoutEffect(() => { zoomRef.current = zoom; }, [zoom]);
  // a new zoom keeps the point under the cursor (or the stage's middle) in its place
  const zoomTo = (next, point) => {
    const node = scrollRef.current;
    const from = zoomRef.current;
    const to = clampZoom(next);
    setChosen(to);
    if (!node || to === from) return;
    const px = point ? point.x : node.clientWidth / 2;
    const py = point ? point.y : node.clientHeight / 2;
    const scroll = scrollForZoom({ left: node.scrollLeft, top: node.scrollTop, px, py, from, to });
    globalThis.requestAnimationFrame?.(() => { node.scrollLeft = scroll.left; node.scrollTop = scroll.top; });
  };
  const zoomToRef = useRef(zoomTo);
  useLayoutEffect(() => { zoomToRef.current = zoomTo; });
  // Ctrl + wheel (and a trackpad pinch) zooms the picture, not the page
  useEffect(() => {
    const node = scrollRef.current;
    if (!node?.addEventListener) return undefined;
    const wheel = (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = node.getBoundingClientRect();
      zoomToRef.current(zoomRef.current * (event.deltaY < 0 ? 1.1 : 1 / 1.1), { x: event.clientX - rect.left, y: event.clientY - rect.top });
    };
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, []);
  const pointIn = (event) => { const rect = scrollRef.current.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; };
  const down = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const node = scrollRef.current;
    drag.current = { x: event.clientX, y: event.clientY, left: node.scrollLeft, top: node.scrollTop };
    node.setPointerCapture?.(event.pointerId);
  };
  const move = (event) => {
    const start = drag.current;
    if (!start) return;
    const node = scrollRef.current;
    node.scrollLeft = start.left - (event.clientX - start.x);
    node.scrollTop = start.top - (event.clientY - start.y);
  };
  const up = () => { drag.current = null; };

  const toggleFull = () => {
    const doc = globalThis.document;
    if (fullscreenElement()) { (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc)?.catch?.(() => {}); return; }
    const section = sectionRef.current;
    const request = section?.requestFullscreen || section?.webkitRequestFullscreen;
    // iPhone Safari has no element full screen: the video's own full-screen player is the fallback
    if (request) request.call(section)?.catch?.(() => {});
    else videoRef.current?.webkitEnterFullscreen?.();
  };
  const bigger = zoom > MIN_ZOOM + 0.01;
  return <section ref={sectionRef} className={`lr-screen ${visible ? '' : 'is-hidden'}`} aria-label={`${name} jagab ekraani`} aria-hidden={!visible || undefined}>
    <div ref={scrollRef} className={`lr-screen__scroll${sized ? ' is-sized' : ''}${bigger ? ' is-zoomed' : ''}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onDoubleClick={(event) => zoomTo(bigger ? MIN_ZOOM : Math.max(2, startZoom(scales)), pointIn(event))}>
      <video ref={videoRef} autoPlay playsInline muted style={sized || undefined} />
    </div>
    <div className="lr-screen__bar">
      <span>{name} jagab ekraani</span>
      <div className="lr-screen__zoom" role="group" aria-label="Suurendus">
        <button type="button" onClick={() => zoomTo(stepZoom(zoom, -1))} disabled={!bigger} aria-label="Vähenda" title="Vähenda"><Minus size={15} aria-hidden="true" /></button>
        <output aria-live="polite">{Math.round(zoom * 100)}%</output>
        <button type="button" onClick={() => zoomTo(stepZoom(zoom, 1))} disabled={zoom >= 4} aria-label="Suurenda" title="Suurenda (Ctrl + hiireratas)"><Plus size={15} aria-hidden="true" /></button>
        <button type="button" className="lr-screen__whole" onClick={() => zoomTo(MIN_ZOOM)} aria-pressed={!bigger} title="Näita kogu ekraani"><Scan size={15} aria-hidden="true" /><span>Kogu ekraan</span></button>
      </div>
      <button type="button" className="lr-screen__full" onClick={toggleFull} aria-label={full ? 'Välju täisekraanist' : 'Täisekraan'} title={full ? 'Välju täisekraanist' : 'Täisekraan'}>
        {full ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />}
      </button>
    </div>
  </section>;
}
