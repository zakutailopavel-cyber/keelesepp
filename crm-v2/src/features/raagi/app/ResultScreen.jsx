// „Tulemus” (mockup 5-tulemus.png): the day over all three formats — score, what went well, what to fix, when we
// repeat, and that the teacher sees it (only when it was really saved).
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { rulesOf } from '../content/topics.js';
import { dayResult } from '../engine/session.js';
import { FORMAT_NAMES } from '../staff/staffSummary.js';
import { Check, ScoreRing } from './parts.jsx';
import { ddmm, spanParts } from './text.js';

export default function ResultScreen({ profile, topic }) {
  const { TOPIC } = topic;
  const RULES = rulesOf(topic.id);
  const today = profile.today.filter((s) => (s.topicId || 'tutvumine') === topic.id);
  const navigate = useNavigate();
  const { state } = useLocation();
  const day = dayResult(today);
  const saved = state ? state.saved : !profile.demo && today.length > 0;
  const staff = String(profile.studentId || '').startsWith('staff-'); // an admin learning without a card
  const [again] = useState(() => Date.now() + 2 * 86400000);
  const formats = ['vihik', 'kone', 'vestlus'].filter((f) => day.formats.includes(f)).map((f) => FORMAT_NAMES[f]);
  return (
    <main className="rg rg-paper" style={{ paddingBottom: 40 }}>
      <header className="rg-rh rg-safe-top">
        <button type="button" className="l" onClick={() => navigate('/raagi')} aria-label="Avalehele">{TOPIC.title} — Tulemus</button>
        <span className="rg-mono">{ddmm()} · {day.minutes} min</span>
      </header>
      <div className="rg-score" aria-label={`Tulemus ${day.score} kümnest`}><ScoreRing /><b>{day.score}/10</b></div>
      <section className="rg-vt">
        <div className="rg-line title">Tubli töö!</div>
        <div className="rg-line ru">{formats.join(' · ') || '—'}</div>
        {day.wins.length ? <div className="rg-line" style={{ fontSize: 20 }}><span className="rg-mono rg-ink" style={{ fontSize: 11 }}>Õnnestus</span></div> : null}
        {day.wins.map((w) => <div key={w} className="rg-line" style={{ fontSize: 22 }}><Check className="rg-ok" size={24} />{w}</div>)}
        {day.errors.length ? <div className="rg-line" style={{ fontSize: 20 }}><span className="rg-mono rg-ink" style={{ fontSize: 11 }}>Paranda</span></div> : null}
        {day.errors.map((e) => {
          const p = spanParts(e.said, e.corrected, e.span);
          return (
            <div key={`${e.said}${e.corrected}`} className={`rg-line rg-fix${`${p.before} ${p.wrong} ${p.right}`.length > 24 ? ' long' : ''}`}>
              <span>{p.before ? `${p.before} ` : ''}<span className="rg-circ" style={{ borderWidth: 2.2, padding: '0 5px' }}>{p.wrong || e.said}</span></span>
              <span className="to">→ {p.right || e.corrected}</span>
            </div>
          );
        })}
        {day.rules.length ? <div className="rg-line ru" style={{ fontSize: 13 }}>{day.rules.map((r) => RULES[r].et).join(' · ')}</div> : null}
        {!day.wins.length && !day.errors.length ? <div className="rg-line ru">Täna veel ühtegi harjutust. · Сегодня ещё нет занятий.</div> : null}
      </section>
      <div className="rg-card">
        <div className="rg-mono rg-blue">Kordame ülehomme · {ddmm(again)}</div>
        <div className="big">{TOPIC.next.et}</div>
        <div className="ru">{TOPIC.next.ru}</div>
      </div>
      <div style={{ margin: '22px 20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, background: '#fff', padding: '6px 0' }}>
        <div className="rg-sent">
          {saved ? <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1F5FD1" /><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
          <span>
            {saved ? (staff ? 'Salvestatud' : 'Saadetud õpetajale') : profile.demo ? 'Proovirežiim' : 'Ei saanud saata'}
            <small>{saved ? (staff ? 'avalehel „Viimased korrad”' : 'näeb seda enne järgmist tundi') : profile.demo ? 'tulemus jääb ainult siia seadmesse' : 'tulemus on selles seadmes alles'}</small>
          </span>
        </div>
        <button type="button" className="rg-next" onClick={() => navigate('/raagi')} style={{ width: 120 }}><span>Valmis</span><span>→</span></button>
      </div>
    </main>
  );
}
