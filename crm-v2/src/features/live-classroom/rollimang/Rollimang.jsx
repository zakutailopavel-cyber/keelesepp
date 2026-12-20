import { useEffect, useState } from 'react';
import { DEFAULT_SCENARIO, scenarioOf } from './scenarios.js';
import { PUNKER_ID } from './punkerData.js';
import { askConfirm } from '../../../components/ui/ConfirmHost.jsx';
import {
  DEFAULT_RULES, STEPS, allowedTargets, defaultPlan, ghostTask, isVote, planError, speakMs, storiesFor, storyHeadline, storyParts, studentView,
  tallyVotes, voteOpen,
} from './rollimang.js';
import { PunkerSetup, PunkerSteps, PunkerStudent, PunkerTeacher } from './Punker.jsx';
import { isPunker, punkerTitle, punkerView } from './punker.js';
import './rollimang.css';

// „Rollimäng” over the group room's board (owner mockup v2, 2026-12-20): night = dark with stars, day = light. The
// teacher's screen (stage + panel) and the student's (one column, phone first). A student's screen only ever gets the
// public game doc, his own role and his own move (useRollimang.js).

const COLORS = ['#e11d48', '#0891b2', '#7c3aed', '#ea580c', '#16a34a', '#2347e6', '#db2777', '#0d9488', '#9333ea', '#ca8a04', '#4f46e5', '#dc2626'];
const ROLE_ORDER = ['maffia', 'komissar', 'arst', 'ajakirjanik'];
const PLAN_LABEL = { maffia: 'Maffia', komissar: 'Komissar', arst: 'Arst', ajakirjanik: 'Ajakirjanik' };

function Avatar({ uid, players, names, small = false }) {
  const index = Math.max(0, players.indexOf(uid));
  return <span className={`rm-av ${small ? 'is-small' : ''}`} style={{ background: COLORS[index % COLORS.length] }} aria-hidden="true">{String(names[uid] || '?').charAt(0).toUpperCase()}</span>;
}

function Steps({ phase }) {
  const at = isVote(phase) ? 'vote' : phase;
  return <ol className="rm-steps" aria-label="Mängu faas">{STEPS.map((step) => <li key={step.id} className={step.id === at ? 'is-on' : ''} aria-current={step.id === at ? 'step' : undefined}><span aria-hidden="true">{step.icon}</span> {step.label}</li>)}</ol>;
}

function RulesSheet({ scenario, onClose }) {
  return <div className="rm-rules" role="dialog" aria-label="Reeglid">
    <div className="rm-rules__card">
      <header><strong>📜 Reeglid · {scenario.title}</strong><button type="button" className="rm-btn is-ghost" onClick={onClose}>Sulge</button></header>
      <ol>{scenario.rules.map((rule) => <li key={rule.title}><b>{rule.title}</b><p>{rule.et}</p><p className="rm-ru">{rule.ru}</p></li>)}</ol>
    </div>
  </div>;
}

function StoryCard({ game, scenario, names, compact = false }) {
  const story = scenario.stories.find((item) => item.id === game.morning?.storyId);
  if (!story) return null;
  const name = names[game.morning.nameUid] || '';
  const outRole = game.morning.kind === 'victim' ? scenario.roles[game.revealed[game.morning.nameUid]] : null;
  return <article className={`rm-story ${compact ? 'is-compact' : ''}`}>
    <div className="rm-story__img"><small>Hommik · {story.title}</small><strong>{storyHeadline(game.morning.kind, name)}</strong><span className="rm-story__ill" aria-hidden="true">{story.icon}</span></div>
    <div className="rm-story__tx">
      <p>{storyParts(story.text, name).map((part, index) => (part.clue ? <b key={index}>{part.text}</b> : <span key={index}>{part.text}</span>))}</p>
      {outRole ? <p className="rm-story__role">{name} oli <b>{outRole.name.toLowerCase()}</b> {outRole.icon}</p> : null}
      <p className="rm-q">❓ {story.question}</p>
    </div>
  </article>;
}

function Speaker({ game, names, timer, teacher, onNext, busy, me = '' }) {
  const who = game.queue[game.speaker];
  if (!who) return <div className="rm-speaker"><div><strong>Kõik on rääkinud</strong><small>Vaba arutelu, siis hääletus.</small></div></div>;
  const ghost = !game.alive.includes(who);
  const total = speakMs(game, who);
  const left = timer?.countdown?.label === 'Rollimäng' ? timer.remainingMs : total;
  const share = Math.max(0, Math.min(1, left / total));
  const seconds = Math.ceil(left / 1000);
  return <div className={`rm-speaker ${who === me ? 'is-me' : ''}`}>
    <div className="rm-ring" style={{ '--p': `${share * 100}%` }}><span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span></div>
    <div className="rm-speaker__who">
      <strong>{who === me ? 'Sinu kord!' : `Räägib ${names[who] || ''}`}{ghost ? ' 👻' : ''}</strong>
      <small>{ghost ? 'Vaim · 30 s · kommentaar: kes valetab?' : '1 minut · alibi + keda kahtlustad ja miks'}</small>
      <span className="rm-queue">{game.queue.slice(game.speaker + 1).map((uid, index) => <i key={uid}>{index === 0 ? 'järgmine: ' : ''}{names[uid]}{game.alive.includes(uid) ? '' : ' 👻'}</i>)}</span>
    </div>
    {teacher ? <button type="button" className="rm-btn is-white" disabled={busy} onClick={onNext}>Järgmine ▸</button> : null}
  </div>;
}

function Phrases({ scenario, compact = false }) {
  const items = compact ? scenario.phrases.flatMap((group) => group.items.slice(0, 1)) : scenario.phrases.flatMap((group) => group.items.slice(0, 2));
  return <div className="rm-phr">{items.map((text) => <span key={text}>{text}</span>)}</div>;
}

function VoteBars({ game, names, players }) {
  const counts = game.result ? game.tally : null;
  const rows = counts ? Object.entries(counts).map(([uid, count]) => ({ uid, count, voters: Object.keys(game.votes).filter((voter) => game.votes[voter] === uid) })).sort((a, b) => b.count - a.count)
    : tallyVotes(game.votes, game.alive, game.candidates);
  const total = Math.max(1, game.alive.length);
  if (game.rules.vote === 'secret' && !game.result) return <p className="rm-muted">Hääletus on salajane · {game.voted}/{game.alive.length} häält</p>;
  return <div className="rm-votes">{rows.map((row) => <div key={row.uid} className="rm-vrow">
    <div className="rm-vrow__h"><span>{names[row.uid]}</span><span>{row.count}</span></div>
    <div className="rm-vbar"><i style={{ width: `${Math.round((row.count / total) * 100)}%` }} /></div>
    {row.voters.length ? <div className="rm-voters">{row.voters.map((voter) => <Avatar key={voter} uid={voter} players={players} names={names} small />)}</div> : null}
  </div>)}</div>;
}

function VoteResult({ game, names, scenario }) {
  if (!game.result) return null;
  const { outUid, role, tie } = game.result;
  const info = scenario.roles[role];
  return <div className="rm-reveal" role="status">
    <div className="rm-conf" aria-hidden="true" />
    <div className="rm-reveal__ic" aria-hidden="true">{outUid ? info?.icon : '⚖️'}</div>
    <div className="rm-reveal__big">{outUid ? `${names[outUid]} oli ${info?.name.toLowerCase() || role}!` : tie ? 'Viik — keegi ei lahku' : 'Keegi ei lahku'}</div>
    {game.winner ? <div className="rm-reveal__sub">{game.winner === 'linn' ? 'Linn võitis 🎉' : 'Maffia võitis 🕶️'}</div> : null}
  </div>;
}

function EndScreen({ game, names, scenario, players }) {
  return <div className="rm-end">
    <div className="rm-reveal"><div className="rm-conf" aria-hidden="true" /><div className="rm-reveal__ic" aria-hidden="true">{game.winner === 'maffia' ? '🕶️' : '🏙️'}</div>
      <div className="rm-reveal__big">{game.winner === 'maffia' ? 'Maffia võitis!' : 'Linn võitis!'}</div>
      <div className="rm-reveal__sub">{game.winner === 'maffia' ? 'Мафия победила' : 'Город победил'}</div></div>
    <ul className="rm-roles-list">{players.map((uid) => {
      const info = scenario.roles[game.revealed[uid]];
      return <li key={uid} className={game.alive.includes(uid) ? '' : 'is-out'}><Avatar uid={uid} players={players} names={names} /><span>{names[uid]}</span><b>{info ? `${info.icon} ${info.name}` : '—'}</b></li>;
    })}</ul>
    {game.review.length ? <div className="rm-review"><strong>Tagasiside</strong>{game.review.map((note) => <p key={note.id}><span className={`rm-k is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span>{note.text}</p>)}</div> : null}
  </div>;
}

const scenarioOfKind = (kind) => scenarioOf(kind === 'punker' ? PUNKER_ID : DEFAULT_SCENARIO);

// ---------------- teacher ----------------

function Setup({ rm, players, names }) {
  const count = players.length;
  const [plan, setPlan] = useState(() => defaultPlan(count));
  const [rules, setRules] = useState(DEFAULT_RULES);
  const problem = planError(plan, count);
  const change = (role, delta) => setPlan((current) => ({ ...current, [role]: Math.max(0, Math.min(role === 'maffia' ? 3 : 1, current[role] + delta)) }));
  const linlane = count - ROLE_ORDER.reduce((sum, role) => sum + plan[role], 0);
  return <div className="rm-setup">
    <h2>🎭 Maffia · Tallinna vanalinna öö</h2>
    <p className="rm-muted">B2 · {count} mängijat: {players.map((uid) => names[uid]).join(', ') || '—'}. Õpetaja on juht ja näeb kõiki rolle.</p>
    <div className="rm-glass">
      <div className="rm-ptitle">Rollid</div>
      {ROLE_ORDER.map((role) => <div key={role} className="rm-plan-row"><span>{PLAN_LABEL[role]}</span>
        <button type="button" className="rm-btn is-ghost" aria-label={`${PLAN_LABEL[role]} vähem`} onClick={() => change(role, -1)}>−</button>
        <b>{plan[role]}</b>
        <button type="button" className="rm-btn is-ghost" aria-label={`${PLAN_LABEL[role]} rohkem`} onClick={() => change(role, 1)}>+</button></div>)}
      <div className="rm-plan-row"><span>Linlane</span><b>{Math.max(0, linlane)}</b></div>
    </div>
    <div className="rm-glass">
      <div className="rm-ptitle">Reeglid</div>
      <label className="rm-check"><input type="checkbox" checked={!rules.doctorRepeat} onChange={(event) => setRules({ ...rules, doctorRepeat: !event.target.checked })} /> Arst ei saa sama inimest kaks ööd järjest päästa</label>
      <label className="rm-check"><input type="checkbox" checked={rules.vote === 'secret'} onChange={(event) => setRules({ ...rules, vote: event.target.checked ? 'secret' : 'open' })} /> Salajane hääletus (muidu avalik)</label>
      <label className="rm-check"><input type="checkbox" checked={rules.tie === 'revote'} onChange={(event) => setRules({ ...rules, tie: event.target.checked ? 'revote' : 'none' })} /> Viigi korral uus hääletus (muidu keegi ei lahku)</label>
    </div>
    {problem ? <p className="rm-error" role="alert">{problem}</p> : null}
    <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={Boolean(problem) || rm.busy} onClick={() => rm.actions.start({ plan, rules })}>🎭 Jaga rollid ja alusta ööd</button></div>
  </div>;
}

function Tiles({ game, players, names, roles, scenario, showRoles }) {
  const speaking = game.phase === 'day' ? game.queue[game.speaker] : '';
  return <div className="rm-tiles">{players.map((uid) => {
    const out = !game.alive.includes(uid);
    const role = scenario.roles[showRoles ? roles[uid] : game.revealed[uid]];
    return <div key={uid} className={`rm-tile ${out ? 'is-out' : ''} ${speaking === uid ? 'is-speak' : ''}`}>
      <span className="rm-tile__nm">{names[uid]}{speaking === uid ? ' 🎙' : ''}</span>
      <Avatar uid={uid} players={players} names={names} />
      {role && !out ? <span className={`rm-tile__rl ${role.id === 'maffia' ? 'is-m' : ''}`}>{role.name}</span> : null}
      {out ? <span className="rm-tile__out">vaim{role ? ` · ${role.name.toLowerCase()}` : ''}</span> : null}
    </div>;
  })}</div>;
}

function NightChoices({ rm, names }) {
  const { night, roles, game } = rm;
  if (!night) return null;
  const actor = (role) => night.actors.find((uid) => roles[uid] === role);
  const maffia = night.actors.filter((uid) => roles[uid] === 'maffia');
  const picks = maffia.map((uid) => night.moves[uid]?.target).filter(Boolean);
  const doctor = actor('arst');
  const komissar = actor('komissar');
  return <div className="rm-glass">
    <div className="rm-ptitle">Öö valikud · näeb ainult õpetaja</div>
    <div className="rm-act"><span className="rm-ri">🕶️</span><span className="rm-act__t">Maffia → <b>{names[night.target] || '…'}</b>{maffia.length > 1 ? <small> ({maffia.map((uid) => `${names[uid]}: ${names[night.moves[uid]?.target] || '…'}`).join(', ')})</small> : null}</span><span className={`rm-st ${night.target ? 'is-b' : ''}`}>{night.target ? 'valitud' : 'ootab'}</span></div>
    {maffia.length > 1 && new Set(picks).size > 1 ? <label className="rm-override">Maffia ühine valik:
      <select value={rm.override} onChange={(event) => rm.actions.setOverride(event.target.value)}>
        <option value="">enamus / viimane valik</option>
        {[...new Set(picks)].map((uid) => <option key={uid} value={uid}>{names[uid]}</option>)}
      </select></label> : null}
    {doctor ? <div className="rm-act"><span className="rm-ri">🩺</span><span className="rm-act__t">Arst → <b>{names[night.moves[doctor]?.target] || '…'}</b></span><span className={`rm-st ${night.saved ? 'is-g' : night.moves[doctor] ? 'is-b' : ''}`}>{night.saved ? 'päästetud' : night.moves[doctor] && !night.heal ? 'sama kui eile' : night.moves[doctor] ? 'valitud' : 'ootab'}</span></div> : null}
    {komissar ? <div className="rm-act"><span className="rm-ri">🔎</span><span className="rm-act__t">Komissar → <b>{names[night.checked] || '…'}</b></span><span className={`rm-st ${night.checked ? 'is-g' : ''}`}>{night.checked ? (night.checkIsMaffia ? '„maffia”' : '„ei ole maffia”') : 'ootab'}</span></div> : null}
    {game.round > 0 && !night.actors.length ? <p className="rm-muted">Öösel pole kellelgi tööd.</p> : null}
  </div>;
}

function Notes({ rm }) {
  const [kind, setKind] = useState('viga');
  const [text, setText] = useState('');
  const add = async (event) => { event.preventDefault(); if (await rm.actions.note(kind, text)) setText(''); };
  return <div className="rm-notes">
    <div className="rm-ptitle">Märkmed tagasisideks</div>
    {rm.notes.slice(-8).map((note) => <div key={note.id} className="rm-note"><span className={`rm-k is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span>{note.text}</div>)}
    <form className="rm-note-form" onSubmit={add}>
      <select aria-label="Märkme liik" value={kind} onChange={(event) => setKind(event.target.value)}><option value="viga">VIGA</option><option value="hea">HEA</option></select>
      <input aria-label="Märge" placeholder="„ta olevad” → olevat" value={text} maxLength={300} onChange={(event) => setText(event.target.value)} />
      <button type="submit" className="rm-btn is-outline" disabled={!text.trim() || rm.busy}>+ Märge</button>
    </form>
  </div>;
}

function TeacherGame({ rm, players, names, timer }) {
  const { game, scenario, roles, night, busy, actions } = rm;
  const [story, setStory] = useState('');
  const kind = night ? (night.victim ? 'victim' : night.saved ? 'saved' : 'quiet') : 'quiet';
  const fit = storiesFor(scenario, kind);
  const seconds = Math.ceil((timer?.remainingMs || 0) / 1000);
  const goMorning = async () => {
    if (!night.ready && !(await askConfirm(`Kõik pole veel valinud (${night.done}/${night.actors.length}). Kas hommik ikkagi?`))) return;
    await actions.morning(fit.some((item) => item.id === story) ? story : '');
    setStory('');
  };
  const journalist = players.find((uid) => roles[uid] === 'ajakirjanik' && game.alive.includes(uid));
  const ghosts = players.filter((uid) => !game.alive.includes(uid));
  const voters = Object.keys(rm.votes);

  let stage = null;
  let panel = null;
  if (game.phase === 'night') {
    stage = <><div className="rm-stars" aria-hidden="true" /><div className="rm-moon" aria-hidden="true">🌙</div><h2>Linn jääb magama…</h2>
      <p className="rm-lead">Kaamerad on välja lülitatud. Igaüks teeb valiku <b>oma ekraanil</b>. Voor {game.round} · {game.alive.length} mängijat alles.</p>
      <div className="rm-glass-row">
        <div className="rm-glass"><div className="rm-ptitle">Ootame</div><div className="rm-big"><b>{night?.done || 0}/{night?.actors.length || 0}</b><span>{night?.ready ? 'valikut tehtud · võib hommikusse minna' : `ootan: ${night?.waiting.map((uid) => names[uid]).join(', ')}`}</span></div></div>
        <div className="rm-glass"><div className="rm-ptitle">Taimer</div><div className="rm-big"><b>{timer?.active ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : '—'}</b></div></div>
      </div></>;
    panel = <><NightChoices rm={rm} names={names} />
      <div className="rm-glass"><div className="rm-ptitle">Hommiku lugu</div><div className="rm-storypick">
        <button type="button" className={!story ? 'is-sel' : ''} onClick={() => setStory('')}>🎲 Juhuslik</button>
        {fit.map((item) => <button type="button" key={item.id} className={story === item.id ? 'is-sel' : ''} onClick={() => setStory(item.id)}>{item.title}</button>)}
      </div></div>
      <div className="rm-cta"><button type="button" className="rm-btn is-white" disabled={busy} onClick={goMorning}>☀️ Hommik</button>
        {game.round === 1 && !Object.keys(night?.moves || {}).length ? <button type="button" className="rm-btn is-ghost" disabled={busy} onClick={() => actions.start({ plan: rm.game.counts, rules: game.rules })}>🔀 Uued rollid</button> : null}</div></>;
  } else if (game.phase === 'morning') {
    stage = <StoryCard game={game} scenario={scenario} names={names} />;
    panel = <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.day}>🗣 Päev</button></div>;
  } else if (game.phase === 'day') {
    stage = <><StoryCard game={game} scenario={scenario} names={names} compact /><Speaker game={game} names={names} timer={timer} teacher busy={busy} onNext={actions.next} /><Phrases scenario={scenario} /></>;
    panel = <><Notes rm={rm} /><div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.vote}>🗳 Hääletus</button></div></>;
  } else if (isVote(game.phase)) {
    const open = voteOpen(game);
    stage = <><h2 className="rm-h">{game.phase === 'revote' ? 'Uus hääletus: viik' : 'Kes on maffia?'}</h2>
      <p className="rm-muted">Hääletus on {game.rules.vote === 'open' ? 'avalik' : 'salajane'} · {open ? voters.length : game.voted}/{game.alive.length} häält{ghosts.length ? ` · vaimud (${ghosts.map((uid) => names[uid]).join(', ')}) annavad häälega ühe vihje` : ''}</p>
      {open ? <VoteBars game={{ ...game, votes: Object.fromEntries(voters.map((uid) => [uid, rm.votes[uid].target])), rules: { ...game.rules, vote: 'open' } }} names={names} players={players} /> : <VoteBars game={game} names={names} players={players} />}
      <VoteResult game={game} names={names} scenario={scenario} />
      {game.result && (journalist || ghosts.length) ? <p className="rm-task">📰 Uudis kaudses kõneviisis: {[journalist ? `${names[journalist]} (ajakirjanik, 2 min)` : '', ...ghosts.map((uid) => `${names[uid]} (vaim, 1 lause)`)].filter(Boolean).join(' · ')}</p> : null}</>;
    panel = <><Notes rm={rm} /><div className="rm-cta">
      {open ? <button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.closeVote}>Lõpeta hääletus</button>
        : <><button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.night}>🌙 Öö</button>{journalist || ghosts.length ? <button type="button" className="rm-btn is-outline" onClick={actions.news}>📰 Uudis · 2 min</button> : null}</>}
    </div></>;
  } else if (game.phase === 'end') {
    stage = <EndScreen game={game} names={names} scenario={scenario} players={players} />;
    panel = <><div className="rm-notes"><div className="rm-ptitle">Märkmed tagasisideks ({rm.notes.length})</div>
      {rm.notes.map((note) => <div key={note.id} className="rm-note"><span className={`rm-k is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span>{note.text}</div>)}</div>
      <div className="rm-cta">{rm.notes.length ? <button type="button" className="rm-btn is-outline" disabled={busy} onClick={actions.shareReview}>Näita märkmeid kõigile</button> : null}
        <button type="button" className="rm-btn is-primary" disabled={busy} onClick={() => actions.start({ plan: game.counts, rules: game.rules })}>🎭 Uus mäng</button></div></>;
  }
  return <div className="rm-main">
    <div className="rm-stage">{stage}</div>
    <aside className="rm-panel"><Tiles game={game} players={players} names={names} roles={roles} scenario={scenario} showRoles />{panel}</aside>
  </div>;
}

// ---------------- student ----------------

function RoleCard({ info, children }) {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    if (!shown) return undefined;
    const timer = globalThis.setTimeout(() => setShown(false), 5000);
    return () => globalThis.clearTimeout(timer);
  }, [shown]);
  return <button type="button" className={`rm-flip ${shown ? '' : 'is-hidden'}`} onClick={() => setShown(true)} aria-label={shown ? `Sinu roll: ${info.name}` : 'Sinu roll on peidus — puuduta, et näha'}>
    <span className="rm-flip__ey">Sinu roll · ainult sinule</span>
    {shown ? <><span className="rm-flip__ic" aria-hidden="true">{info.icon}</span><span className="rm-flip__rn">{info.name}</span><span className="rm-flip__ds">{info.et}</span><span className="rm-flip__ru">{info.ru}</span>{children}</>
      : <><span className="rm-flip__ic is-back" aria-hidden="true">?</span><span className="rm-flip__ds">Puuduta, et näha</span><span className="rm-flip__ru">Нажми, чтобы увидеть</span></>}
  </button>;
}

function Pick({ targets, players, names, chosen, me, onPick, busy }) {
  return <div className="rm-pick">{targets.map((uid) => <button type="button" key={uid} className={`rm-pk ${chosen === uid ? 'is-sel' : ''}`} aria-pressed={chosen === uid} disabled={busy} onClick={() => onPick(uid)}>
    <Avatar uid={uid} players={players} names={names} />{uid === me ? 'Sina' : names[uid]}{chosen === uid ? ' ✓' : ''}</button>)}</div>;
}

function StudentGame({ rm, user, players, names, timer }) {
  const { game, scenario, myRole, myMove, busy, actions } = rm;
  const me = user.uid;
  const view = studentView(game, me);
  const info = myRole ? scenario.roles[myRole.role] : null;
  if (view === 'watch') return <div className="rm-solo"><h2 className="rm-h">Mäng käib</h2><p className="rm-muted">Sa ei ole selles mängus. Kuula ja märgi üles head laused.</p></div>;
  if (view === 'end') return <div className="rm-solo"><EndScreen game={game} names={names} scenario={scenario} players={players} /></div>;
  const ghost = view === 'out';
  const targets = info ? allowedTargets({ role: myRole.role, uid: me, alive: game.alive, mates: myRole.mates, lastHeal: myRole.lastHeal, rules: game.rules, phase: game.phase, candidates: game.candidates }) : [];
  const nightJob = game.phase === 'night' && info?.night && !ghost;
  const lastCheck = myRole?.checks?.find((item) => item.round === game.round);
  return <div className="rm-solo">
    {ghost ? <div className="rm-ghost"><span aria-hidden="true">👻</span><strong>Sa oled vaim</strong><p>Sinu ülesanne: {ghostTask(game.phase).et}</p><p className="rm-ru">{ghostTask(game.phase).ru}</p></div>
      : info ? <RoleCard info={info}>
        {myRole.mates.length ? <span className="rm-flip__extra">Sinu kaaslased: {myRole.mates.map((uid) => names[uid]).join(', ')}</span> : null}
      </RoleCard> : <p className="rm-muted">Ootan oma rolli…</p>}
    {nightJob ? <>
      <div className="rm-choose">{info.ask}</div>
      <Pick targets={targets} players={players} names={names} chosen={myMove} me={me} busy={busy} onPick={actions.act} />
      {myRole.role === 'maffia' && Object.keys(myRole.pack).length ? <p className="rm-hint">Maffia valikud: {Object.entries(myRole.pack).filter(([uid]) => uid !== me).map(([uid, target]) => `${names[uid]} → ${names[target]}`).join(', ') || '—'}</p> : null}
      {myRole.role === 'arst' && myRole.lastHeal && !game.rules.doctorRepeat ? <p className="rm-hint">Eile päästsid: {names[myRole.lastHeal]} — täna teda ei saa.</p> : null}
      {lastCheck ? <p className="rm-check-res" role="status">🔎 {names[lastCheck.uid]}: <b>{lastCheck.maffia ? 'MAFFIA' : 'ei ole maffia'}</b></p> : null}
      <p className="rm-hint">{myMove ? '✓ Valik saadetud õpetajale. Võid veel muuta.' : 'Puuduta mängijat.'} Kaart peidab end 5 sekundi pärast — puuduta, et uuesti näha.</p>
    </> : null}
    {game.phase === 'night' && !nightJob && !ghost ? <p className="rm-hint">Linn magab. Sul pole öösel tööd — mõtle, mida päeval öelda. <span className="rm-ru">Город спит. Подумай, что скажешь днём.</span></p> : null}
    {myRole?.role === 'komissar' && myRole.checks.length && game.phase !== 'night' ? <p className="rm-hint">Sinu kontrollid: {myRole.checks.map((item) => `${names[item.uid]} — ${item.maffia ? 'maffia' : 'ei ole maffia'}`).join(' · ')}</p> : null}
    {['morning', 'day'].includes(game.phase) ? <StoryCard game={game} scenario={scenario} names={names} compact={game.phase === 'day'} /> : null}
    {game.phase === 'day' ? <><Speaker game={game} names={names} timer={timer} me={me} /><Phrases scenario={scenario} compact /></> : null}
    {isVote(game.phase) ? <>
      <h2 className="rm-h">{game.phase === 'revote' ? 'Uus hääletus' : 'Kes on maffia?'}</h2>
      <p className="rm-muted">Hääletus on {game.rules.vote === 'open' ? 'avalik' : 'salajane'} · {game.voted}/{game.alive.length} häält</p>
      {voteOpen(game) && !ghost ? <Pick targets={targets} players={players} names={names} chosen={myMove} me={me} busy={busy} onPick={actions.act} /> : null}
      <VoteBars game={game} names={names} players={players} />
      <VoteResult game={game} names={names} scenario={scenario} />
      {game.result && myRole?.role === 'ajakirjanik' && !ghost ? <p className="rm-task">📰 {scenario.journalistTask}<span className="rm-ru">Репортаж 2 минуты в косвенном наклонении.</span></p> : null}
      {game.result && !ghost ? <div className="rm-why"><b>Põhjenda ühe lausega</b><br />{scenario.voteTask}</div> : null}
    </> : null}
  </div>;
}

/** The whole game over the board. `onHide` → back to the board (the game goes on); the teacher's `onClose` ends it. */
export default function Rollimang({ rm, teacher, user, room, timer, onHide }) {
  const [rulesOpen, setRulesOpen] = useState(false);
  // a student closes the rules the teacher showed: they stay closed in this phase
  const [rulesSeenAt, setRulesSeenAt] = useState('');
  // the teacher's choice on the setup screen: Maffia or Punker
  const [setupKind, setSetupKind] = useState('maffia');
  const game = rm.game;
  const phaseKey = game ? `${game.game}:${game.round}:${game.phase}` : '';
  const members = room?.members || [];
  const names = Object.fromEntries(members.map((member) => [member.studentUid, member.studentName]));
  const live = game && !['off', 'setup'].includes(game.phase);
  const players = live ? game.playerUids : members.map((member) => member.studentUid);
  if (!teacher && !live) return null;
  const punker = live ? isPunker(game) : setupKind === 'punker';
  const night = live ? game.phase === 'night' : teacher && !punker;
  // Punker: the teacher's screen is dark „concrete”, the phone light, the outside world dark, the end light
  const theme = punker ? (live && game.phase === 'end' ? 'rm--day rm--pkend' : teacher || (live && punkerView(game, user?.uid) === 'world') ? 'rm--bunker' : 'rm--day') : night ? 'rm--night' : 'rm--day';
  const rulesScenario = punker ? scenarioOfKind('punker') : rm.scenario;
  // back to the board only when the game really closed (an error stays on screen)
  const close = async () => { if (await askConfirm('Lõpetada mäng ja minna tagasi tahvlile?') && await rm.actions.close()) onHide?.(); };
  const showRules = rulesOpen || (!teacher && game?.showRules && rulesSeenAt !== phaseKey);
  return <section className={`rm ${theme} ${teacher ? 'rm--teacher' : 'rm--student'}`} role="region" aria-label="Rollimäng">
    <header className="rm-bar">
      <div className="rm-title">{room?.title || 'Grupitund'} <span>· {live ? (punker ? punkerTitle(game) : `${rm.scenario.title} · voor ${game.round}`) : rulesScenario.title}</span></div>
      {live ? (punker ? <PunkerSteps phase={game.phase} /> : <Steps phase={game.phase} />) : null}
      <div className="rm-bar__btns">
        <button type="button" className="rm-btn is-ghost" onClick={() => setRulesOpen(true)}>📜 Reeglid</button>
        {teacher && live ? <button type="button" className={`rm-btn is-ghost ${game.showRules ? 'is-on' : ''}`} disabled={rm.busy} onClick={() => rm.actions.showRules(!game.showRules)}>{game.showRules ? 'Peida reeglid kõigilt' : 'Näita reegleid kõigile'}</button> : null}
        <button type="button" className="rm-btn is-ghost" onClick={onHide}>Tahvel</button>
        {teacher && live ? <button type="button" className="rm-btn is-ghost" onClick={close}>Lõpeta mäng</button> : null}
      </div>
    </header>
    {rm.error ? <p className="rm-error" role="alert">{rm.error} <button type="button" className="rm-btn is-ghost" onClick={rm.clearError}>OK</button></p> : null}
    <div className="rm-body">
      {teacher ? (live ? (punker ? <PunkerTeacher rm={rm} players={players} names={names} timer={timer} /> : <TeacherGame rm={rm} players={players} names={names} timer={timer} />) : <div className="rm-main"><div className="rm-stage">{punker ? null : <div className="rm-stars" aria-hidden="true" />}
          <div className="rm-kind" role="group" aria-label="Stsenaarium">
            <button type="button" className={setupKind === 'maffia' ? 'is-sel' : ''} aria-pressed={setupKind === 'maffia'} onClick={() => setSetupKind('maffia')}>🎭 Maffia</button>
            <button type="button" className={setupKind === 'punker' ? 'is-sel' : ''} aria-pressed={setupKind === 'punker'} onClick={() => setSetupKind('punker')}>🛖 Punker</button>
          </div>
          {punker ? <PunkerSetup key={players.length} rm={rm} players={players} names={names} /> : <Setup key={players.length} rm={rm} players={players} names={names} />}</div>
        <aside className="rm-panel"><div className="rm-glass"><div className="rm-ptitle">Kuidas mängida</div><p className="rm-muted">{punker ? 'Ava kaart → Kõne → Arutelu → Hääletus. Igaühel 6 salajast kaarti, punkris on kohti pooltele. Väljalangenu on „Välismaailm”.' : 'Öö → Hommik → Päev → Hääletus. Õpilased näevad ainult oma rolli. Väljas olija jääb mängu vaimuna.'}</p><button type="button" className="rm-btn is-ghost" onClick={() => setRulesOpen(true)}>📜 Loe reegleid</button></div></aside></div>)
        : punker ? <PunkerStudent rm={rm} user={user} players={players} names={names} timer={timer} /> : <StudentGame rm={rm} user={user} players={players} names={names} timer={timer} />}
    </div>
     {showRules ? <RulesSheet scenario={rulesScenario} onClose={() => { setRulesOpen(false); setRulesSeenAt(phaseKey); }} /> : null}
  </section>;
}
