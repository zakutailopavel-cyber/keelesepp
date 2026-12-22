// Small drawn parts shared by the „Räägi” screens (the mockup's icons, Liis, the voice-message wave).
export const LIIS = '/raagi/liis.svg';

export function Check({ size = 26, color = '#1F5FD1', className = '' }) {
  return <svg className={className} width={size} height={size * 0.82} viewBox="0 0 30 24" aria-hidden="true"><path d="M3 13 L11 20 L27 3" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export function Speaker({ color = '#111' }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>;
}
export function Mic({ color = '#0B0C0E', w = 30, h = 38, stroke = 2.4 }) {
  return <svg width={w} height={h} viewBox="0 0 30 38" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" aria-hidden="true"><rect x="8" y="2" width="14" height="22" rx="7" fill={color} /><path d="M2 18a13 13 0 0 0 26 0M15 31v5" /></svg>;
}
export function Play({ color = '#fff' }) {
  return <svg width="13" height="15" viewBox="0 0 14 16" aria-hidden="true"><path d="M2 1.5l11 6.5-11 6.5z" fill={color} /></svg>;
}
export function Close() {
  return <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}
export function Cast() {
  return <svg width="20" height="18" viewBox="0 0 24 22" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 16a5 5 0 0 1 5 5M2 12a9 9 0 0 1 9 9M2 3h20v16h-7" /></svg>;
}
export function Slower() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /><path d="M12 8v4l2.5 2" /></svg>;
}
export function Ticks({ color = '#fff' }) {
  return <svg width="17" height="10" viewBox="0 0 17 10" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 5.5l3 3L10.5 1.5M7 8.5l7-7" /></svg>;
}
export function BackChevron() {
  return <svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" stroke="#1F5FD1" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export function Keyboard() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8a8f98" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8" /></svg>;
}
export function ScoreRing() {
  return <svg width="92" height="92" viewBox="0 0 92 92" style={{ position: 'absolute' }} aria-hidden="true"><path d="M48 6 C74 6 88 26 86 48 C84 72 66 88 44 86 C20 84 6 66 8 44 C10 22 26 4 52 8" fill="none" stroke="#1F5FD1" strokeWidth="2.6" strokeLinecap="round" /></svg>;
}

// a voice message wave: deterministic bars from a seed, `played` of them dark
export function Wave({ n = 28, played = n, seed = 3, h = 22 }) {
  const bars = [];
  let x = seed;
  for (let i = 0; i < n; i += 1) {
    x = (x * 9301 + 49297) % 233280;
    const r = x / 233280;
    const v = Math.max(3, Math.round((0.25 + 0.75 * Math.abs(Math.sin(i * 0.55 + seed)) * r + 0.15) * h));
    bars.push(<i key={i} className={i >= played ? 'o' : ''} style={{ height: Math.min(h, v) }} />);
  }
  return <span className="rg-wave" style={{ height: h }} aria-hidden="true">{bars}</span>;
}

