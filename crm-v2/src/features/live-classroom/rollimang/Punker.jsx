import { useState } from 'react';
import { askConfirm } from '../../../components/ui/ConfirmHost.jsx';
import { BUNKERS, CARD_KINDS, EVENTS, KIND_INFO, PUNKER_ID, SPEAK_PHRASES, TALK_PHRASES, VOTE_PHRASE, END_PHRASE, WORLDS, cardOf } from './punkerData.js';
import {
  PUNKER_STEPS, bonusUsed, bunkerFate, bunkerOf, cardLine, eventOf, hiddenKinds, openableKinds, openedThisRound, punkerError, punkerView,
  randomEvent, seatsFor, worldOf,
} from './punker.js';
import { allowedTargets, isVote, speakMs, voteOpen } from './rollimang.js';

// „Punker” screens (owner mockup 2026-12-20, printimiseks/rollimang-makett/punker-makett.html): the teacher's screen is
// dark „concrete”, the student's phone light, the outside world dark, „Punkri saatus” light. A student's screen only
// ever gets the public doc (open cards), his own 6 cards and his own move.

const COLORS = ['#e53935', '#0e93b8', '#7c3aed', '#ea580c', '#16a34a', '#2347e6', '#db2777', '#0d9488', '#9333ea', '#ca8a04', '#4f46e5', '#dc2626'];
function Avatar({ uid, players, names, out = false }) {
  const index = Math.max(0, players.indexOf(uid));
  return <span className="pk-av" style={{ background: out ? '#6b7280' : COLORS[index % COLORS.length] }} aria-hidden="true">{String(names[uid] || '?').charAt(0).toUpperCase()}</span>;
}

const mmss = (ms) => { const seconds = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; };
const bold = (text) => String(text).split(/\*\*(.+?)\*\*/).map((part, index) => (index % 2 ? <b key={index}>{part}</b> : <span key={index}>{part}</span>));

export function PunkerSteps({ phase }) {
  const at = isVote(phase) ? 'vote' : phase;
  return <ol className="rm-steps" aria-label="Mängu faas">{PUNKER_STEPS.map((step) => <li key={step.id} className={step.id === at ? 'is-on' : ''} aria-current={step.id === at ? 'step' : undefined}><span aria-hidden="true">{step.icon}</span> {step.label}</li>)}</ol>;
}

function EventBanner({ game }) {
  const event = game.event && game.event.round === game.round ? eventOf(game.event.id) : null;
  if (!event) return null;
  return <div className="pk-event" role="status"><span aria-hidden="true">{event.icon}</span><div><b>Sündmus: {event.et}</b><small>{event.ru}</small></div></div>;
}

// ---------------- setup ----------------

export function PunkerSetup({ rm, players, names }) {
  const [world, setWorld] = useState('');
  const [bunker, setBunker] = useState('');
  const count = players.length;
  const problem = punkerError(count);
  return <div className="rm-setup">
    <h2>🛖 Punker</h2>
    <p className="rm-muted">B2 · {count} mängijat: {players.map((uid) => names[uid]).join(', ') || '—'}. Punkris on kohti {seatsFor(count)} / {count}-st. Igaühel 6 salajast kaarti.</p>
    <div className="rm-glass">
      <div className="rm-ptitle">Katastroof</div>
      <div className="rm-storypick">
        <button type="button" className={!world ? 'is-sel' : ''} aria-pressed={!world} onClick={() => setWorld('')}>🎲 Juhuslik</button>
        {WORLDS.map((item) => <button type="button" key={item.id} className={world === item.id ? 'is-sel' : ''} aria-pressed={world === item.id} onClick={() => setWorld(item.id)}>{item.icon} {item.title}</button>)}
      </div>
    </div>
    <div className="rm-glass">
      <div className="rm-ptitle">Punker</div>
      <div className="rm-storypick">
        <button type="button" className={!bunker ? 'is-sel' : ''} aria-pressed={!bunker} onClick={() => setBunker('')}>🎲 Juhuslik</button>
        {BUNKERS.map((item) => <button type="button" key={item.id} className={bunker === item.id ? 'is-sel' : ''} aria-pressed={bunker === item.id} onClick={() => setBunker(item.id)}>{item.title}</button>)}
      </div>
    </div>
    {problem ? <p className="rm-error" role="alert">{problem}</p> : null}
    <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={Boolean(problem) || rm.busy} onClick={() => rm.actions.start({ scenarioId: PUNKER_ID, world, bunker })}>🃏 Jaga kaardid ja alusta</button></div>
  </div>;
}

// ---------------- the shared pieces ----------------

function WorldCards({ game }) {
  const world = worldOf(game.world);
  const bunker = bunkerOf(game.bunker);
  return <div className="pk-cat">
    <div className="rm-glass"><div className="pk-k">Katastroof</div><h2 className="pk-h2">{world.icon} {world.title}</h2><p className="pk-p">{bold(world.text)}</p><span className="rm-ru">{world.ru}</span></div>
    <div className="rm-glass"><div className="pk-k">Punker</div><p className="pk-p">{bunker.title}. {bunker.text}</p>
      <div className="pk-stats"><div><b>{game.seats}</b>kohta</div><div><b>{bunker.food}</b>toitu</div><div className="is-warn"><b>⚠</b>{bunker.warn}</div></div></div>
  </div>;
}

function PlayerCards({ game, players, names }) {
  const speaking = game.phase === 'speak' ? game.queue[game.speaker] : '';
  return <div className="pk-players">{players.map((uid) => {
    const out = !game.alive.includes(uid);
    const open = CARD_KINDS.filter((kind) => game.opened[uid]?.[kind]);
    const hidden = CARD_KINDS.filter((kind) => !game.opened[uid]?.[kind]);
    return <div key={uid} className={`pk-pl ${out ? 'is-out' : ''} ${speaking === uid ? 'is-speak' : ''}`}>
      <div className="pk-ph"><Avatar uid={uid} players={players} names={names} out={out} />{names[uid]}
        {speaking === uid ? <span className="pk-tag is-g">räägib</span> : out ? <span className="pk-tag">välismaailm</span> : game.phase === 'open' && openedThisRound(game, uid) ? <span className="pk-tag is-g">✓</span> : null}</div>
      <div className="pk-cards">
        {open.map((kind) => <div key={kind} className="pk-c"><span className="pk-t">{KIND_INFO[kind].et}</span>{cardOf(game.opened[uid][kind])?.et}</div>)}
        {hidden.map((kind) => <div key={kind} className="pk-c is-h">🔒 {KIND_INFO[kind].et.toLowerCase()}</div>)}
        {out ? <div className="pk-small">kõik kaardid avatud</div> : null}
      </div>
    </div>;
  })}</div>;
}

function Notes({ rm }) {
  const [text, setText] = useState('');
  const add = async (kind) => { if (await rm.actions.note(kind, text)) setText(''); };
  return <div className="rm-glass">
    <div className="pk-k">Märkmed · ainult õpetaja</div>
    {rm.notes.slice(-6).map((note) => <div key={note.id} className="pk-note"><span className={`pk-n is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span><span className={`pk-n is-${note.kind}`}>{note.text}</span></div>)}
    <input className="pk-input" aria-label="Märge" placeholder="∗ma olen kasulik punkris → punkrile" value={text} maxLength={300} onChange={(event) => setText(event.target.value)} />
    <div className="pk-note"><button type="button" className="rm-btn is-ghost" disabled={!text.trim() || rm.busy} onClick={() => add('hea')}>+ HEA</button><button type="button" className="rm-btn is-ghost" disabled={!text.trim() || rm.busy} onClick={() => add('viga')}>+ VIGA</button></div>
  </div>;
}

function EventPicker({ rm }) {
  const [id, setId] = useState(() => randomEvent());
  const event = eventOf(id);
  return <div className="rm-glass">
    <div className="pk-k">Sündmus voorus</div>
    <p className="pk-small is-light">{event.icon} {event.et}</p>
    <div className="pk-row">
      <select aria-label="Sündmus" className="pk-input" value={id} onChange={(item) => setId(item.target.value)}>{EVENTS.map((item) => <option key={item.id} value={item.id}>{item.et}</option>)}</select>
      <button type="button" className="rm-btn is-ghost" aria-label="Juhuslik sündmus" onClick={() => setId(randomEvent(id))}>🎲</button>
    </div>
    <button type="button" className="rm-btn is-white" disabled={rm.busy} onClick={() => rm.actions.event(id)}>Saada sündmus</button>
  </div>;
}

function Fate({ game, names, players, teacher = false, rm = null }) {
  const fate = bunkerFate(game, names);
  return <div className="pk-fate">
    <header className="pk-fate__bar"><strong>Punkri saatus</strong><span>· mäng läbi · kõik kaardid avatud</span></header>
    <div className="pk-fin">
      <div className="pk-box"><h3>🛖 Punkris</h3>
        {fate.inside.map((item) => <div key={item.uid} className="pk-li"><Avatar uid={item.uid} players={players} names={names} /><span>{names[item.uid]} · {cardLine(game, item.uid, ['amet', 'vanus', 'tervis', 'pagas'])}</span>{item.tag ? <b className="pk-ok">{item.tag}</b> : null}</div>)}
        <p className="pk-story">📜 <b>{fate.years} hiljem:</b> {fate.lines.join(' ')}</p></div>
      <div className="pk-box"><h3>🌍 Välismaailm</h3>
        {fate.outside.map((item) => <div key={item.uid} className="pk-li"><Avatar uid={item.uid} players={players} names={names} /><span>{names[item.uid]} · {cardLine(game, item.uid, ['amet', 'hobi', 'pagas'])}</span>{item.wrong ? <b className="pk-no">vale valik?</b> : null}</div>)}
        <p className="pk-story"><b>Arutelu (5 min):</b> Kas grupp valis õigesti? Keda oleksite võtnud teie? → {END_PHRASE} (tingiv minevik)<span className="rm-ru">Правильно ли выбрала группа? Кого взяли бы вы? «Если бы мы взяли…, то…»</span></p>
        <p className="pk-small">Välismaailma hääl „Kas valik oli õige?”: jah {game.fate.jah} · ei {game.fate.ei}</p>
        {teacher ? <div className="pk-row">
          {rm.notes.length ? <button type="button" className="rm-btn is-primary" disabled={rm.busy} onClick={rm.actions.shareReview}>Näita märkmeid kõigile</button> : null}
          <button type="button" className="rm-btn is-ghost" disabled={rm.busy} onClick={() => rm.actions.start({ scenarioId: PUNKER_ID })}>Uus mäng</button></div> : null}
      </div>
    </div>
    {teacher && rm.notes.length ? <div className="pk-review"><strong>Märkmed tagasisideks ({rm.notes.length})</strong>{rm.notes.map((note) => <p key={note.id}><span className={`rm-k is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span>{note.text}</p>)}</div> : null}
    {!teacher && game.review.length ? <div className="pk-review"><strong>Tagasiside</strong>{game.review.map((note) => <p key={note.id}><span className={`rm-k is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span>{note.text}</p>)}</div> : null}
  </div>;
}

// ---------------- teacher ----------------

export function PunkerTeacher({ rm, players, names, timer }) {
  const { game, busy, actions } = rm;
  if (game.phase === 'end') return <div className="pk-end"><Fate game={game} names={names} players={players} teacher rm={rm} /></div>;
  const who = game.queue[game.speaker];
  const left = timer?.countdown?.label === 'Rollimäng' ? timer.remainingMs : (who ? speakMs(game, who) : 0);
  const after = game.queue.slice(game.speaker + 1);
  const nextLiving = after.find((uid) => game.alive.includes(uid));
  const world = after.filter((uid) => !game.alive.includes(uid));
  const waiting = game.alive.filter((uid) => !openedThisRound(game, uid));
  const open = voteOpen(game);
  const goSpeak = async () => {
    if (waiting.length && !(await askConfirm(`Kõik pole kaarti avanud (${waiting.map((uid) => names[uid]).join(', ')}). Avan neile järgmise kaardi ise?`))) return;
    await actions.speak();
  };
  let panel = null;
  if (game.phase === 'open') {
    panel = <><div className="rm-glass"><div className="pk-k">Ava kaart · voor {game.round}</div>
      <div className="pk-timer">{game.alive.length - waiting.length}/{game.alive.length}</div>
      <p className="pk-small is-light">{game.round === 1 ? 'Esimeses voorus avab igaüks oma ameti.' : 'Igaüks avab oma telefonis ühe kaardi.'}{waiting.length ? ` Ootan: ${waiting.map((uid) => names[uid]).join(', ')}` : ' Kõik on avanud.'}</p></div>
      <EventPicker rm={rm} />
      <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={goSpeak}>🎤 Kõne</button></div></>;
  } else if (game.phase === 'speak') {
    panel = <><div className="rm-glass"><div className="pk-k">Kõne · {who ? `${names[who]}${game.alive.includes(who) ? '' : ' (välismaailm)'}` : 'kõik on rääkinud'}</div>
      <div className="pk-timer">{who ? mmss(left) : '—'}</div>
      <p className="pk-small is-light">{who && !game.alive.includes(who) ? '📻 Raadiouudis 30 s + raske küsimus punkrile' : ''}{nextLiving ? `Järgmine: ${names[nextLiving]}` : ''}{world.length ? ` · siis Välismaailm (${world.map((uid) => names[uid]).join(', ')}, 30 s)` : ''}</p></div>
      <Notes rm={rm} /><EventPicker rm={rm} />
      <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.talk}>💬 Arutelu</button>
        <button type="button" className="rm-btn is-ghost" disabled={busy || !who} onClick={actions.next}>Järgmine kõneleja</button></div></>;
  } else if (game.phase === 'talk') {
    panel = <><div className="rm-glass"><div className="pk-k">Arutelu · 3 min</div><div className="pk-timer">{timer?.countdown?.label === 'Rollimäng' ? mmss(timer.remainingMs) : '3:00'}</div>
      <p className="pk-small is-light">Kes on punkris kasulik ja kes mitte? {TALK_PHRASES.join(' · ')}</p></div>
      <Notes rm={rm} /><EventPicker rm={rm} />
      <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.punkerVote}>🗳 Hääletus</button></div></>;
  } else if (isVote(game.phase)) {
    const reasons = Object.values(rm.votes).filter((item) => item.text);
    const out = game.result?.outUid;
    panel = <><div className="rm-glass"><div className="pk-k">{game.phase === 'revote' ? 'Uus hääletus · viik' : 'Hääletus · salajane'}</div>
      <div className="pk-timer">{open ? Object.keys(rm.votes).length : game.voted}/{game.alive.length + (game.result?.outUid ? 1 : 0)}</div>
      <p className="pk-small is-light">Keda punkrisse EI võeta? {game.candidates.length ? `Valik: ${game.candidates.map((uid) => names[uid]).join(', ')}` : ''}</p>
      {reasons.length ? <div className="pk-reasons">{reasons.map((item) => <p key={item.uid}><b>{names[item.uid]}:</b> {item.text}</p>)}</div> : null}</div>
      {game.result ? <div className="pk-result" role="status">{out ? `${names[out]} jääb punkrist välja → Välismaailm` : 'Viik — keegi ei lahku'}</div> : null}
      <Notes rm={rm} />
      <div className="rm-cta">{open ? <button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.closeVote}>Lõpeta hääletus</button>
        : <button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.nextRound}>🃏 Järgmine voor</button>}
        <button type="button" className="rm-btn is-ghost" disabled={busy} onClick={async () => { if (await askConfirm('Lõpetada mäng ja näidata punkri saatust?')) await actions.endPunker(); }}>Punkri saatus</button></div></>;
  }
  return <div className="rm-main">
    <div className="rm-stage"><EventBanner game={game} /><WorldCards game={game} /><PlayerCards game={game} players={players} names={names} /></div>
    <aside className="rm-panel">{panel}</aside>
  </div>;
}

// ---------------- student ----------------

function MyCards({ rm, game, me, pick = '', onPick = null, choosable = [] }) {
  return <div className="pk-mine">{CARD_KINDS.map((kind) => {
    const card = cardOf(rm.myCards[kind]);
    const open = Boolean(game.opened[me]?.[kind]);
    const can = choosable.includes(kind);
    const body = <><span className="pk-mc__ic" aria-hidden="true">{KIND_INFO[kind].icon}</span><span className="pk-mc__tx"><span className="pk-mc__tt">{KIND_INFO[kind].et}</span><span className="pk-mc__v">{card?.et || '…'}</span><span className="pk-mc__ru">{card?.ru}</span></span>
      <span className={`pk-mc__st ${open ? '' : 'is-closed'}`}>{open ? 'avatud' : pick === kind ? 'valitud' : '🔒 peidus'}</span></>;
    return onPick && can ? <button type="button" key={kind} className={`pk-mc is-btn ${pick === kind ? 'is-pick' : ''}`} aria-pressed={pick === kind} onClick={() => onPick(kind)}>{body}</button>
      : <div key={kind} className={`pk-mc ${open ? 'is-open' : ''} ${onPick && !open ? 'is-off' : ''}`}>{body}</div>;
  })}</div>;
}

function OthersOpen({ game, me, names, players }) {
  const others = game.alive.filter((uid) => uid !== me);
  return <div className="pk-others"><div className="pk-k">Teiste avatud kaardid</div>
    {others.map((uid) => <div key={uid} className="pk-li"><Avatar uid={uid} players={players} names={names} /><span><b>{names[uid]}</b> · {cardLine(game, uid) || '—'}</span></div>)}</div>;
}

export function PunkerStudent({ rm, user, players, names, timer }) {
  const { game, busy, actions, myMove } = rm;
  const me = user.uid;
  const view = punkerView(game, me);
  const [pick, setPick] = useState('');
  const [why, setWhy] = useState('');
  if (view === 'watch') return <div className="rm-solo"><h2 className="rm-h">Mäng käib</h2><p className="rm-muted">Sa ei ole selles mängus. Kuula ja märgi üles head laused.</p></div>;
  if (view === 'end') {
    const out = !game.alive.includes(me);
    return <div className="rm-solo is-wide">
      {out ? <div className="pk-task is-light"><b>🗳 Välismaailm hääletab: kas punkri valik oli õige?</b>
        <div className="pk-row">{['jah', 'ei'].map((answer) => <button type="button" key={answer} className={`rm-btn ${rm.myFate === answer ? 'is-primary' : 'is-ghost'}`} aria-pressed={rm.myFate === answer} disabled={busy} onClick={() => actions.fate(answer)}>{answer === 'jah' ? 'Jah, õige' : 'Ei, vale'}</button>)}</div></div> : null}
      <Fate game={game} names={names} players={players} />
    </div>;
  }
  const status = <div className="pk-small">Punker · voor {game.round} · {view === 'world' ? 'sina oled' : game.phase === 'speak' && game.queue[game.speaker] === me ? <b>sinu kord</b> : isVote(game.phase) ? 'hääletus' : PUNKER_STEPS.find((step) => step.id === game.phase)?.label.toLowerCase()}</div>;
  if (view === 'world') {
    const world = worldOf(game.world);
    const speaking = game.phase === 'speak' && game.queue[game.speaker] === me;
    return <div className="rm-solo pk-world">{status}
      <h3 className="pk-h3">🌍 Välismaailm</h3>
      <p className="pk-small is-light">Sa ei pääsenud punkrisse, aga mäng jätkub! Igas voorus:<span className="rm-ru">Ты не попал в бункер, но игра продолжается! Каждый раунд:</span></p>
      <EventBanner game={game} />
      {speaking ? <div className="pk-turn">🎙 Sinu kord · {mmss(timer?.countdown?.label === 'Rollimäng' ? timer.remainingMs : 30_000)}</div> : null}
      <div className="pk-task is-dim"><b>📻 Raadiouudis (30 s)</b><span>Räägi, mis väljas toimub. Kasuta kaudset kõneviisi: {world.radio}</span><span className="rm-ru">Расскажи, что происходит снаружи, в косвенном наклонении: «…olevat…».</span></div>
      <div className="pk-task is-dim"><b>❓ Raske küsimus punkrile</b><span>„Mida te teeksite, kui …?” — punker peab vastama. Näiteks: {world.question}</span><span className="rm-ru">Задай бункеру трудный вопрос — бункер должен ответить.</span></div>
      <div className="pk-task is-dim"><b>🗳 Lõpus</b><span>Välismaailm hääletab: kas punkri valik oli õige?</span></div>
    </div>;
  }
  const speaking = game.phase === 'speak' && game.queue[game.speaker] === me;
  const done = openedThisRound(game, me);
  const canBonus = ['speak', 'talk'].includes(game.phase) && !bonusUsed(game, me) && hiddenKinds(game, me).length > 0;
  const choosable = game.phase === 'open' && !done ? openableKinds(game, me) : canBonus ? hiddenKinds(game, me) : [];
  const targets = allowedTargets({ uid: me, alive: game.alive, phase: game.phase, candidates: game.candidates });
  if (view === 'vote') {
    const out = game.result?.outUid;
    return <div className="rm-solo">{status}
      <h3 className="pk-h3">Keda punkrisse EI võeta?</h3>
      {voteOpen(game) ? <div className="pk-vote">{targets.map((uid) => <button type="button" key={uid} className={`pk-vb ${myMove === uid ? 'is-sel' : ''}`} aria-pressed={myMove === uid} disabled={busy} onClick={() => actions.act(uid, why)}>
        <Avatar uid={uid} players={players} names={names} />{names[uid]}</button>)}</div> : null}
      {game.result ? <div className="pk-result is-light" role="status">{out ? (out === me ? 'Sa jääd punkrist välja → Välismaailm' : `${names[out]} jääb punkrist välja`) : 'Viik — keegi ei lahku'}</div> : null}
      {voteOpen(game) ? <div className="pk-task"><b>Põhjenda ühe lausega (kohustuslik)</b><span>{myMove ? VOTE_PHRASE.replace('…', names[myMove]) : VOTE_PHRASE} — ütle valjusti.</span>
        <div className="pk-row"><input className="pk-input" aria-label="Põhjendus" placeholder="Võid ka kirjutada (valikuline)" value={why} maxLength={200} onChange={(event) => setWhy(event.target.value)} />
          <button type="button" className="rm-btn is-white" disabled={busy || !myMove || !why.trim()} onClick={() => actions.act(myMove, why.trim())}>Saada</button></div>
        {rm.myText ? <small>✓ Saadetud: „{rm.myText}”</small> : null}</div> : null}
      <p className="pk-small">Hääletus on salajane · {game.voted}/{game.alive.length} häält. Tulemus tuleb, kui õpetaja hääletuse lõpetab.<span className="rm-ru">Голосование тайное: кого НЕ берём в бункер? Обоснуй одним предложением.</span></p>
    </div>;
  }
  return <div className="rm-solo">{status}
    <EventBanner game={game} />
    <h3 className="pk-h3">Minu kaardid</h3>
    {game.phase === 'open' ? <p className="pk-small">{done ? '✓ Kaart on avatud. Oota kõnet.' : game.round === 1 ? 'Esimeses voorus avad oma ameti. Puuduta kaarti ja vajuta „Ava kaart”.' : 'Vali üks kaart, mille avad kõigile.'}<span className="rm-ru">{done ? 'Карта открыта. Жди речи.' : 'Выбери одну карту, которую откроешь всем.'}</span></p> : null}
    <MyCards rm={rm} game={game} me={me} pick={pick} onPick={choosable.length ? setPick : null} choosable={choosable} />
    {choosable.includes(pick) ? <button type="button" className="rm-btn is-primary" disabled={busy} onClick={async () => { if (await actions.open(pick)) setPick(''); }}>{game.phase === 'open' ? `🃏 Ava kaart: ${KIND_INFO[pick].et}` : `+ Boonus: ava ${KIND_INFO[pick].et.toLowerCase()}`}</button> : null}
    {game.phase === 'speak' || game.phase === 'talk' ? <div className="pk-task">
      <b>{game.phase === 'speak' ? '🎤 1 minut: miks peab sind punkrisse võtma?' : '💬 Arutelu: kes on punkris kasulik?'}</b>
      <span>{game.phase === 'speak' ? (speaking ? `Sinu kord · ${mmss(timer?.countdown?.label === 'Rollimäng' ? timer.remainingMs : 60_000)}. ` : `Räägib ${names[game.queue[game.speaker]] || '…'}. `) : ''}Kasuta avatud kaarte.{canBonus ? ' Kui tahad, ava veel üks (+ boonus).' : ''}</span>
      <div className="pk-phr">{(game.phase === 'speak' ? SPEAK_PHRASES : TALK_PHRASES).map((text) => <span key={text}>{text}</span>)}</div></div> : null}
    {game.phase === 'speak' || game.phase === 'talk' ? <p className="pk-small">{game.phase === 'speak' ? 'Почему тебя надо взять в бункер? Опирайся на открытые карты.' : 'Кто полезен в бункере, а кто нет? Спорь вежливо.'}</p> : null}
    {game.phase === 'talk' ? <OthersOpen game={game} me={me} names={names} players={players} /> : null}
  </div>;
}
