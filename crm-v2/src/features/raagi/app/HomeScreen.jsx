// Screen 1 „Avaleht” (mockup 1-avaleht.png): today's topic, the last lesson's note, the three formats.
import { useNavigate } from 'react-router-dom';
import { FORMATS, TOPIC_IDS, topicById } from '../content/topics.js';
import { FORMAT_NAMES } from '../staff/staffSummary.js';
import { useState } from 'react';
import { Check, LIIS, Wave } from './parts.jsx';
import Liis from './liis/Liis.jsx';
import { useHello } from './liis/hooks.js';
import { WEEKDAYS, ddmm, greeting, spanParts } from './text.js';

function LessonNote({ note }) {
  if (!note) return null;
  const p = spanParts(note.said, note.corrected, note.span);
  return (
    <div className="rg-sync">
      <span className="rg-mono rg-blue">{note.label}</span>
      <p>Õpetaja märkis: „{p.before ? `${p.before} ` : ''}<s>{p.wrong}</s>” → <b>{p.right || note.corrected}</b>. Harjutame täna ka seda.</p>
    </div>
  );
}

const PREVIEWS = {
  vihik: (p) => (
    <div className="pv pv-v" aria-hidden="true">
      <div className="rg-serif" style={{ position: 'absolute', left: 14, top: 4, font: "400 21px/22px 'Instrument Serif'", whiteSpace: 'nowrap' }}>{p.vihik[0]}</div>
      <div className="rg-hand" style={{ position: 'absolute', left: 14, top: 30, font: '600 22px/22px Caveat', transform: 'rotate(-2deg)', whiteSpace: 'nowrap' }}>{p.vihik[1]}</div>
      <div className="rg-serif" style={{ position: 'absolute', left: 14, top: 58, font: "400 21px/22px 'Instrument Serif'", whiteSpace: 'nowrap' }}>{p.vihik[2]}</div>
    </div>
  ),
  kone: (p) => (
    <div className="pv pv-k" aria-hidden="true">
      <img src={LIIS} alt="" style={{ position: 'absolute', width: 170, left: 8, top: -44 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 34, background: 'var(--k)', color: '#fff', font: '500 12.5px Geist', padding: '9px 12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.kone}</div>
    </div>
  ),
  vestlus: (p) => (
    <div className="pv pv-c" aria-hidden="true">
      <div className="rg-mini" style={{ left: 10, top: 12, background: '#fff', borderBottomLeftRadius: 4, display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--blue)', display: 'inline-block' }} /><Wave n={14} seed={4} h={14} /></div>
      <div className="rg-mini" style={{ right: 10, top: 46, background: 'var(--blue)', color: '#fff', borderBottomRightRadius: 4, whiteSpace: 'nowrap' }}>{p.vestlus}</div>
      <div className="rg-mini" style={{ left: 10, top: 80, background: '#fff', color: 'var(--blue)', fontWeight: 600, padding: '3px 9px' }}>✓ Õige</div>
    </div>
  ),
};

// the topic picker: only the topics the learner has reached in his lessons (profile.open), in course order
function TopicPicker({ open, current, onPick, doneTopics }) {
  if (open.length < 2) return null;
  return (
    <nav className="rg-topics" aria-label="Teemad">
      <span className="rg-mono rg-ink">Teemad</span>
      <div className="rg-topic-row">
        {open.map((id) => {
          const t = topicById(id).TOPIC;
          return (
            <button key={id} type="button" className={`rg-topic${id === current ? ' on' : ''}`} aria-pressed={id === current} onClick={() => onPick(id)}>
              <span className="n">{TOPIC_IDS.indexOf(id) + 1}</span>{t.title}{doneTopics.has(id) ? <Check size={11} color={id === current ? '#fff' : 'var(--blue)'} /> : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default function HomeScreen({ profile, provider, onSignOut, topic, setTopic }) {
  const navigate = useNavigate();
  const [now] = useState(() => Date.now());
  const hello = useHello();
  const TOPIC = topic.TOPIC;
  const mine = profile.today.filter((s) => (s.topicId || 'tutvumine') === topic.id);
  const done = new Set(mine.map((s) => s.format));
  const doneTopics = new Set(profile.today.map((s) => s.topicId || 'tutvumine'));
  return (
    <main className="rg rg-home rg-safe-top">
      <div className="rg-top">
        <span className="rg-mono rg-ink">KeeleSepp · Räägi</span>
        <span className="rg-mono">{WEEKDAYS[new Date(now).getDay()]}, {ddmm(now)}</span>
        <span className="rg-mono rg-ink">{profile.level}</span>
      </div>
      <section className="rg-hero">
        <div className="rg-liis-blob" aria-hidden="true">
          <svg width="180" height="170" viewBox="0 0 180 170"><path d="M96 6 C150 6 176 46 172 92 C168 140 130 166 84 164 C36 162 6 128 8 84 C10 40 46 6 96 6 Z" fill="#E6EEFD" /></svg>
          <Liis hello={hello} />
        </div>
        <div className="rg-greet">
          <div className="rg-mono rg-blue">{greeting(now)} Täna:</div>
          <h1>{TOPIC.title === 'Tutvumine' ? <>Tutvu&shy;mine</> : TOPIC.title}</h1>
          <p>{TOPIC.subtitle}</p>
        </div>
        <div className="rg-say">{TOPIC.invite}</div>
      </section>
      <TopicPicker open={profile.open || ['tutvumine']} current={topic.id} onPick={setTopic} doneTopics={doneTopics} />
      <LessonNote note={profile.note} />
      <div className="rg-fmt-h"><span className="rg-mono rg-ink">Vali formaat</span><span className="rg-mono">soovitatud: 1 → 2 → 3</span></div>
      {FORMATS.map((f) => (
        <button key={f.id} type="button" className="rg-fmt" onClick={() => navigate(`/raagi/${f.id}`)} aria-label={`${f.n}. ${f.name}: ${f.desc}, ${f.minutes} min${done.has(f.id) ? ' — tehtud täna' : ''}`}>
          <span className="t">
            <span className="n">{f.n}{done.has(f.id) ? <span className="rg-done"><Check size={10} color="#fff" /> tehtud</span> : null}</span>
            <b>{f.name}</b>
            <span className="d">{f.desc}<br />{f.minutes} min{f.extra ? ` · ${f.extra}` : ''}</span>
          </span>
          {PREVIEWS[f.id](TOPIC.preview)}
        </button>
      ))}
      <div className="rg-foot">
        <button type="button" className="rg-link" onClick={() => navigate('/raagi/tulemus')} disabled={!mine.length} style={{ opacity: mine.length ? 1 : 0.4 }}><u>Tänane tulemus</u></button>
        <button type="button" className="rg-link" onClick={onSignOut}><u>Logi välja</u></button>
      </div>
      {profile.recent?.length ? (
        <section className="rg-recent" aria-label="Viimased korrad">
          <div className="rg-mono rg-ink">Viimased korrad</div>
          {profile.recent.map((r) => (
            <div key={r.id || r.startedAt} className="rg-recent-row">
              <span className="rg-mono">{ddmm(Date.parse(r.startedAt))}</span>
              <span>{FORMAT_NAMES[r.format] || r.format}</span>
              <span className="s">{r.summary}</span>
              <b>{r.format === 'vihik' ? `${r.ok}/${r.total}` : `${r.score}/10`}</b>
            </div>
          ))}
        </section>
      ) : null}
      <p className="rg-demo">
        {profile.demo ? 'Proovirežiim: tulemusi ei salvestata. ' : ''}
        Liis: {provider?.id === 'mac' ? 'kooli arvuti kuulab sinu kõnet' : 'kõnetuvastus tuleb peagi — pärast salvestust vali, mida ütlesid'}.
      </p>
    </main>
  );
}
