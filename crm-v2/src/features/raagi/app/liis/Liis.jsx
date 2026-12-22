// Liis, alive (docs/RAAGI_APP.md „Elav Liis”): the same black-line drawing as public/raagi/liis.svg, cut into layers
// so CSS can move them cheaply — body, head (hair, face, glasses: the hand-drawn wobble filter stays on these still
// layers), the changing face parts (brows, eyes, mouth: small and unfiltered), a waving hand, a ✓ and „…” sign and a
// listening ring. The app says what is happening (props + the voice/mic bus of media.js); liisState.js decides the
// look; this file only writes data-attributes and two CSS variables (--m mouth, --mic ring). No React render per frame.
import { useEffect, useId, useRef } from 'react';
import { onLiisSignal } from '../media.js';
import { liisView, mouthOpen, nextBlink } from './liisState.js';
import { useLiisSpeaking, useReducedMotion } from './hooks.js';
import './liis.css';

const HEAD = 'translate(0 20) rotate(-4 200 220)';

export default function Liis({ listening = false, thinking = false, reaction = null, done = false, hello = false, className = '', label = '' }) {
  const fid = `lw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const root = useRef(null);
  const reduced = useReducedMotion();
  const speaking = useLiisSpeaking();
  const view = liisView({ speaking, listening, thinking, reaction, done, hello }, { reduced });

  // mouth + mic level → CSS variables, straight on the element
  useEffect(() => onLiisSignal((m) => {
    const el = root.current;
    if (!el) return;
    if ('voice' in m) {
      const open = mouthOpen(m.voice);
      el.dataset.meter = open === null ? 'off' : 'on';
      el.style.setProperty('--m', String(open ?? 0));
    }
    if ('mic' in m) {
      el.dataset.mic = m.mic === null ? 'off' : 'on';
      el.style.setProperty('--mic', String(m.mic ?? 0));
    }
  }), []);

  // natural blinks: a timer, not an animation loop
  useEffect(() => {
    if (!view.blink) return undefined;
    let t = 0;
    let t2 = 0;
    const shut = () => {
      const el = root.current;
      if (!el) return;
      el.dataset.blink = '1';
      t2 = globalThis.setTimeout(() => { if (root.current) root.current.dataset.blink = '0'; }, 140);
    };
    const plan = () => {
      const b = nextBlink();
      t = globalThis.setTimeout(() => {
        shut();
        if (b.double) globalThis.setTimeout(shut, 320);
        plan();
      }, b.delay);
    };
    plan();
    return () => { globalThis.clearTimeout(t); globalThis.clearTimeout(t2); };
  }, [view.blink]);

  return (
    <div ref={root} className={`liis ${className}`} data-state={view.state} data-face={view.face} data-gesture={view.gesture || 'none'}
      data-motion={view.motion} data-live-mouth={view.liveMouth ? '1' : '0'} data-meter="off" data-mic="off" data-blink="0"
      role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : 'true'}>
      <span className="lv-ring" />
      <div className="lv-fig">
        <svg className="lv-l lv-body" viewBox="0 0 400 500" aria-hidden="true">
          <defs><filter id={fid} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="2.2" /></filter></defs>
          <g filter={`url(#${fid})`} stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M44 500 C48 404 92 352 162 326 L200 344 L238 326 C308 352 352 404 356 500 Z" fill="#E7E8EC" />
            <path d="M162 326 C174 346 188 354 200 354 C212 354 226 346 238 326 L254 500 L146 500 Z" fill="#fff" />
            <path d="M162 326 C156 380 148 440 140 500 M238 326 C244 380 252 440 260 500" fill="none" strokeWidth="3.2" />
            <path d="M150 336 C146 392 138 446 128 500 M250 336 C254 392 262 446 272 500" fill="none" strokeWidth="1.6" />
            <path d="M98 412 C104 446 106 474 104 500 M302 412 C296 446 294 474 296 500" fill="none" strokeWidth="2.2" />
            <g fill="#111" stroke="none"><circle cx="143" cy="420" r="3.2" /><circle cx="136" cy="462" r="3.2" /></g>
            <path d="M182 270 L180 318 C190 334 210 334 220 318 L218 270 Z" fill="#fff" />
            <path d="M178 330 L195 432 M222 330 L205 432" fill="none" stroke="#1F5FD1" strokeWidth="8" />
            <rect x="183" y="428" width="34" height="22" rx="4" fill="#1F5FD1" strokeWidth="2.4" />
            <path d="M191 437 L209 437 M191 443 L203 443" stroke="#fff" strokeWidth="2" />
          </g>
        </svg>
        <div className="lv-head">
          <div className="lv-anim">
            <svg className="lv-l lv-headart" viewBox="0 0 400 500" aria-hidden="true">
              <g filter={`url(#${fid})`} stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <g transform={HEAD}>
                  <path d="M152 118 C116 136 108 190 114 236 C118 262 126 280 140 290 C146 280 150 270 154 262 C162 270 170 272 176 266 L176 160 Z" fill="#111" />
                  <path d="M248 118 C284 136 292 190 286 236 C282 262 274 280 262 292 C256 282 252 272 248 262 C240 270 232 272 226 266 L226 160 Z" fill="#111" />
                  <path d="M140 128 C170 98 232 98 262 130 L250 170 L152 170 Z" fill="#111" />
                  <path d="M152 178 C148 232 166 276 200 288 C234 276 252 232 248 178 C247 152 232 140 200 140 C168 140 153 152 152 178 Z" fill="#fff" />
                  <path d="M146 200 C138 150 168 118 210 118 C250 120 264 154 254 204 C250 178 240 162 226 154 C214 172 186 190 146 200 Z" fill="#111" />
                  <g fill="none" stroke="#fff" strokeWidth="1.6" opacity=".9">
                    <path d="M124 212 C122 186 128 160 142 142" /><path d="M276 216 C280 190 276 164 262 146" /><path d="M160 176 C176 168 192 160 206 150" />
                  </g>
                  <path d="M248 206 C258 200 264 212 260 224 C257 234 250 236 247 232" fill="#fff" strokeWidth="2.6" />
                  <path d="M252 214 C255 216 255 222 252 226" fill="none" strokeWidth="1.6" />
                  <g fill="none" strokeWidth="2.6"><circle cx="177" cy="213" r="17" /><circle cx="223" cy="213" r="17" />
                    <path d="M194 211 C197 207 203 207 206 211 M160 209 L150 205 M240 209 L250 205" /></g>
                  <path d="M201 225 C197 237 196 243 204 244" fill="none" strokeWidth="2.3" />
                  <g fill="#1F5FD1" strokeWidth="1.4"><circle cx="252" cy="240" r="3.4" /></g>
                </g>
              </g>
            </svg>
            <svg className="lv-l lv-face" viewBox="0 0 400 500" aria-hidden="true">
              <g transform={HEAD} stroke="#111" strokeLinecap="round" strokeLinejoin="round" fill="none">
                <path className="lv-brow lv-bl" d="M163 191 C170 185 180 184 189 187" strokeWidth="3" />
                <path className="lv-brow lv-br" d="M211 187 C220 184 230 185 237 191" strokeWidth="3" />
                <g className="lv-eyes-open">
                  <path d="M169 214 C172 208 182 208 185 214 M215 214 C218 208 228 208 231 214" strokeWidth="2.4" />
                  <g className="lv-pupils" stroke="none">
                    <circle cx="177" cy="215.5" r="4.3" fill="#111" /><circle cx="223" cy="215.5" r="4.3" fill="#111" />
                    <circle cx="178.6" cy="214" r="1.4" fill="#fff" /><circle cx="224.6" cy="214" r="1.4" fill="#fff" />
                  </g>
                </g>
                <path className="lv-eyes-shut" d="M168 215 C172 219 182 219 186 215 M214 215 C218 219 228 219 232 215" strokeWidth="2.4" />
                {/* mouths: one shows at a time (data-face); the talking one opens with --m */}
                <g className="lv-mouth lv-m-rest">
                  <path d="M183 258 C193 269 208 269 218 257" strokeWidth="2.8" />
                  <path d="M189 262 C197 266 205 266 212 262" strokeWidth="1.3" />
                </g>
                <g className="lv-mouth lv-m-talk">
                  <path className="lv-jaw" d="M185 258 C194 261 207 261 216 257 C213 278 189 279 185 258 Z" fill="#111" strokeWidth="2.4" />
                  <path d="M184 258 C194 261 207 261 217 256" strokeWidth="2.6" />
                  <path className="lv-teeth" d="M190 260 C197 262 204 262 211 259.5" stroke="#fff" strokeWidth="2" />
                </g>
                <path className="lv-mouth lv-m-smile" d="M181 255 C192 262 209 262 220 254 C214 272 188 273 181 255 Z" fill="#fff" strokeWidth="2.6" />
                <path className="lv-mouth lv-m-listen" d="M187 259 C195 265 206 265 214 258" strokeWidth="2.6" />
                <path className="lv-mouth lv-m-think" d="M193 263 C199 261 205 261 211 264" strokeWidth="2.6" />
                <path className="lv-mouth lv-m-hmm" d="M187 263 C193 259 199 264 205 261 C209 259 212 260 215 262" strokeWidth="2.6" />
              </g>
            </svg>
          </div>
        </div>
        <svg className="lv-l lv-hand" viewBox="0 0 400 500" aria-hidden="true">
          <g transform="translate(-22 -150)" stroke="#111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M324 640 L330 426 C332 416 356 416 360 426 L370 640 Z" fill="#E7E8EC" />
            <path d="M329 432 C338 438 350 438 360 432" fill="none" strokeWidth="2" />
            <path d="M332 420 C326 404 325 392 327 382 C321 376 313 366 316 359 C319 353 328 359 334 368 L334 336 C334 330 343 330 343 336 L344 362 L346 328 C346 322 356 322 356 328 L356 362 L358 334 C358 328 367 328 367 334 L366 366 L369 348 C369 342 378 343 377 349 L374 382 C373 400 368 412 360 420 Z" fill="#fff" />
          </g>
        </svg>
      </div>
      <span className="lv-sign lv-check"><svg viewBox="0 0 30 24" aria-hidden="true"><path d="M5 13 L12 19 L25 5" /></svg></span>
      <span className="lv-sign lv-dots"><i /><i /><i /></span>
    </div>
  );
}
