import { useEffect, useRef, useState } from 'react';
import { askConfirm } from '../../../components/ui/ConfirmHost.jsx';
import {
  BUNKERS, CARD_KINDS, DECKS, EVENTS, KIND_INFO, PUNKER_ID, SABOTAGES, SPEAK_PHRASES, TALK_PHRASES, VOTE_PHRASE, END_PHRASE, WORLDS, WORLD_MOVES,
  cardOf, sabotageOf, worldMoveOf,
} from './punkerData.js';
import {
  PUNKER_STEPS, bonusUsed, breakableKinds, bunkerFate, bunkerOf, canReply, cardLine, countAnswers, eventOf, hiddenKinds, openableKinds,
  punkerError, punkerView, randomEvent, roundsFor, sabotageLeft, seatsFor, setOf, swapLeader, swapTally, wmCanStart, wmReplyId, worldOf,
} from './punker.js';
import { allowedTargets, isVote, voteOpen } from './rollimang.js';
import { OPEN_MS, TALK_MS, minutes, openDone, prepHint, punkerSpeakMs, roundLeftMs, wmHolds } from './punkerTempo.js';

// „Punker” screens (owner mockup 2026-12-20, printimiseks/rollimang-makett/punker-makett.html): the teacher's screen is
// dark „concrete”, the student's phone light, the outside world dark, „Punkri saatus” light. A student's screen only
// ever gets the public doc (open cards), his own 6 cards and his own move.

const COLORS = ['#e53935', '#0e93b8', '#7c3aed', '#ea580c', '#16a34a', '#2347e6', '#db2777', '#0d9488', '#9333ea', '#ca8a04', '#4f46e5', '#dc2626'];
function Avatar({ uid, players, names, out = false }) {
  const index = Math.max(0, players.indexOf(uid));
  return <span className="pk-av" style={{ background: out ? '#6b7280' : COLORS[index % COLORS.length] }} aria-hidden="true">{String(names[uid] || '?').charAt(0).toUpperCase()}</span>;
}

// the room's „Rollimäng” timer (ms left) or null
const roomLeft = (timer) => (timer?.countdown?.label === 'Rollimäng' ? timer.remainingMs : null);
/** „voor 2/3 · ~8 min” — the round and the time left in it with the default timers (punkerTempo.js) */
const roundLabel = (game, timer) => `voor ${game.round}/${roundsFor(game.playerUids.length)}${['open', 'speak', 'talk', 'vote', 'revote'].includes(game.phase) && !game.result ? ` · ~${minutes(roundLeftMs(game, roomLeft(timer) || 0))} min` : ''}`;

// a short buzz + beep on the phone: the student's turn to speak, or a new world move on the screen (owner 2026-12-20)
let beeper = null;
function nudge() {
  try { globalThis.navigator?.vibrate?.([160, 80, 160]); } catch { /* no vibration */ }
  try {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    beeper = beeper || new Context();
    if (beeper.state === 'suspended') beeper.resume?.().catch?.(() => {});
    const tone = beeper.createOscillator();
    const gain = beeper.createGain();
    const at = beeper.currentTime;
    tone.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);
    tone.connect(gain).connect(beeper.destination);
    tone.start(at);
    tone.stop(at + 0.26);
  } catch { /* no sound */ }
}
// nudges once for every new cue (not for the one already there when the screen opens)
function useNudge(cue) {
  const last = useRef(cue);
  useEffect(() => {
    if (!cue || cue === last.current) { last.current = cue || last.current; return; }
    last.current = cue;
    nudge();
  }, [cue]);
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

// ---------------- „Välismaailma käigud” (owner 2026-12-20) ----------------

const fill = (text, name) => String(text).replace('{nimi}', name || '…');
const bribeGift = (game, uid) => cardOf(game.opened?.[uid]?.pagas)?.et || '';

/** The running world move on every screen (the teacher's stage and every phone). */
export function WorldMoveBanner({ game, names }) {
  const wm = game.wm;
  const move = wm ? worldMoveOf(wm.kind) : null;
  if (!wm || !move || wm.round !== game.round) return null;
  const by = names[wm.by] || '…';
  const who = names[wm.who] || '…';
  const count = countAnswers(wm.answers);
  let head = '';
  let line = '';
  let ru = '';
  let tone = '';
  if (wm.kind === 'kuulujutt') {
    head = `Kuulujutt · ${by}`; line = `„${fill(move.hint, who)}”  →  ${who}: kaitse end 30 sekundit — „See ei ole tõsi, sest …”`; ru = `${who}, защищайся 30 секунд: «Это неправда, потому что…»`;
  } else if (wm.kind === 'koputus') {
    head = `Koputus uksele · ${by}`;
    if (wm.step === 'speak') { line = `${by} koputab: „Laske mind sisse! Mul on …” (1 minut)`; ru = 'Стук в дверь: выбывший просится обратно (1 минута).'; }
    else if (wm.step === 'vote') { line = `Punker hääletab: kas lasete ${by} sisse? · ${Object.keys(wm.answers).length} häält`; ru = 'Бункер голосует: впустить его?'; }
    else if (wm.step === 'swap') { line = `Punker lasi ${by} sisse (jah ${wm.tally?.jah || 0} · ei ${wm.tally?.ei || 0}). Kes läheb tema asemel välja? · ${Object.keys(wm.answers).length} häält`; ru = 'Его впустили. Кто выйдет вместо него? Мест в бункере столько же.'; }
    else if (wm.out) { line = `${by} tuli punkrisse tagasi, ${names[wm.out] || '…'} läks välja.`; ru = 'Он вернулся в бункер, другой игрок вышел.'; tone = 'is-done'; }
    else { line = `Punker ei lasknud ${by} sisse (jah ${wm.tally?.jah || 0} · ei ${wm.tally?.ei || 0}).`; ru = 'Бункер его не впустил.'; tone = 'is-done'; }
  } else if (wm.kind === 'sabotaaz') {
    const sabotage = sabotageOf(wm.item);
    head = `Saboteerimine · ${by}`; tone = 'is-bad';
    if (wm.step === 'run') { line = `„${sabotage?.et || '…'}!” — Lahendage probleem! (1 minut)`; ru = `${sabotage?.ru || ''}. Решите проблему за минуту!`; }
    else if (wm.step === 'break') { line = 'Probleem jäi lahendamata — üks kasulik kaart läheb katki.'; ru = 'Проблему не решили — одна полезная карта сломается.'; }
    else if (wm.hit) { line = `Probleem jäi lahendamata: ${names[wm.hit.uid] || '…'} kaart „${cardOf(game.opened[wm.hit.uid]?.[wm.hit.kind])?.et || '…'}” on katki.`; ru = 'Карта сломана и не засчитывается в финале.'; }
    else { line = '✅ Punker lahendas probleemi!'; ru = 'Бункер решил проблему!'; tone = 'is-done'; }
  } else if (wm.kind === 'altkaemaks') {
    const gift = bribeGift(game, wm.by);
    const answer = wm.answers[wm.who];
    head = `Altkäemaks · ${by} → ${who}`; line = `„Kui sa hääletad … vastu, siis ma annan sulle oma …”${gift ? ` (näiteks: ${gift})` : ''}${answer ? `  ·  ${who}: ${answer === 'jah' ? 'Nõus' : 'Ei ole nõus'}` : ''}`; ru = `${who} отвечает: согласен или нет, и почему.`;
  } else if (wm.kind === 'valeuudis') {
    head = `Raadiouudis · ${by}`;
    line = `${worldOf(game.world).fake || '„Raadio teatab, et … olevat …”'} · usume ${count.usume || 0} · ei usu ${count.ei || 0}`;
    ru = 'Радио сообщает новость. Верите?';
    if (wm.step === 'reveal') { line = `❗ See oli vale! ${worldOf(game.world).fake || ''} (usus ${count.usume || 0} · ei usu ${count.ei || 0})`; ru = 'Это была ложь!'; tone = 'is-done'; }
  } else if (wm.kind === 'yhine') {
    head = `Ühine hääl · välismaailm`; line = 'Selles voorus annab välismaailm hääletusel ühe ühise hääle. Leppige valjusti kokku!'; ru = 'В этом раунде внешний мир даёт на голосовании один общий голос. Договоритесь вслух!';
  }
  return <div className={`pk-wm ${tone}`} role="status" aria-label="Välismaailma käik"><span className="pk-wm__ic" aria-hidden="true">{move.icon}</span><div><b>{head}</b><p>{line}</p><small>{ru}</small></div></div>;
}

/** A student's part in the running move: his task or his answer buttons. */
function WorldMoveMine({ rm, game, me, names }) {
  const wm = game.wm;
  if (!wm || wm.round !== game.round) return null;
  const move = worldMoveOf(wm.kind);
  const { busy, actions, myReply } = rm;
  const answer = (value, label, extra = '') => <button type="button" key={value} className={`rm-btn ${myReply === value ? 'is-primary' : 'is-ghost'} ${extra}`} aria-pressed={myReply === value} disabled={busy} onClick={() => actions.reply(value)}>{label}</button>;
  if (wm.by === me && wm.step !== 'swap') {
    const task = {
      kuulujutt: `Ütle valjusti: „${fill(move.hint, names[wm.who])}” — mõtle midagi naljakat, aga viisakat.`,
      koputus: wm.step === 'speak' ? 'Räägi 1 minut: „Laske mind sisse! Mul on … Ma oskan …”' : 'Oota punkri otsust.',
      sabotaaz: 'Vaata, kuidas punker probleemi lahendab. Võid segada küsimustega: „Aga kui …?”',
      altkaemaks: `Ütle ${names[wm.who] || '…'}-le: „Kui sa hääletad … vastu, siis ma annan sulle oma …”`,
      valeuudis: `Loe raadiouudist: ${worldOf(game.world).fake || '„Raadio teatab, et … olevat …”'} — räägi kindlalt, et kõik usuksid!`,
      yhine: 'Hääletuse ajal leppige teistega kokku ja üks teist vajutab.',
    }[wm.kind];
    return <div className="pk-task is-me"><b>{move.icon} Sinu käik käib!</b><span>{task}</span><span className="rm-ru">{move.hintRu}</span></div>;
  }
  if (wm.kind === 'kuulujutt' && wm.who === me) {
    return <div className="pk-task is-me"><b>🗣️ Sinu kohta levib kuulujutt!</b><span>Kaitse end 30 sekundit: „See ei ole tõsi, sest …”</span><span className="rm-ru">Защищайся 30 секунд: «Это неправда, потому что…»</span></div>;
  }
  if (wm.kind === 'altkaemaks' && wm.who === me && wm.step === 'run') {
    return <div className="pk-task is-me"><b>💰 {names[wm.by]} pakub sulle altkäemaksu!</b><span>Kas oled nõus? Põhjenda valjusti: „Ma olen nõus / ei ole nõus, sest …”</span>
      <div className="pk-row">{answer('jah', 'Nõus')}{answer('ei', 'Ei ole nõus')}</div><span className="rm-ru">Согласен? Обоснуй вслух.</span></div>;
  }
  if (wm.kind === 'koputus' && wm.step === 'vote' && canReply(game, me, 'jah')) {
    return <div className="pk-task is-me"><b>🚪 Kas lasete {names[wm.by]} punkrisse tagasi?</b><span>Põhjenda: „Ma arvan, et … sest …”</span>
      <div className="pk-row">{answer('jah', 'Jah, laseme sisse')}{answer('ei', 'Ei')}</div><span className="rm-ru">Впустить его обратно? Мест не станет больше: кто-то выйдет.</span></div>;
  }
  if (wm.kind === 'koputus' && wm.step === 'swap' && game.alive.includes(me)) {
    const targets = game.alive.filter((uid) => uid !== wm.by && uid !== me);
    return <div className="pk-task is-me"><b>Kes läheb {names[wm.by]} asemel välja?</b>
      <div className="pk-row">{targets.map((uid) => answer(uid, names[uid] || '…'))}</div><span className="rm-ru">Кто выйдет из бункера вместо него?</span></div>;
  }
  if (wm.kind === 'valeuudis' && wm.step === 'run' && game.alive.includes(me)) {
    return <div className="pk-task is-me"><b>📻 Kas usute raadiot?</b><span>„Ma usun / ei usu, sest …”</span>
      <div className="pk-row">{answer('usume', 'Usume')}{answer('ei', 'Ei usu')}</div><span className="rm-ru">Верите радио? Почему?</span></div>;
  }
  return null;
}

/** The phone of a player who is out: his ONE move of this round (and „Ühine hääl” in the vote). */
function WorldPicker({ rm, game, me, names }) {
  const { busy, actions, myPick, myJoint } = rm;
  const [kind, setKind] = useState('');
  const [who, setWho] = useState('');
  const [item, setItem] = useState('');
  const used = game.wmUsed?.[me] === game.round;
  if (game.joint === game.round && ['vote', 'revote'].includes(game.phase) && !game.result) {
    const pool = (game.candidates.length ? game.candidates : game.alive);
    return <div className="pk-task is-pick"><b>🤝 Ühine hääl: keda punkrisse EI võeta?</b><span>Leppige valjusti kokku — üks teist vajutab. Viimane vajutus loeb.</span>
      <div className="pk-row">{pool.map((uid) => <button type="button" key={uid} className={`rm-btn ${myJoint === uid ? 'is-primary' : 'is-ghost'}`} aria-pressed={myJoint === uid} disabled={busy} onClick={() => actions.joint(uid)}>{names[uid] || '…'}</button>)}</div>
      <span className="rm-ru">Общий голос: договоритесь вслух, кто-то один нажимает.</span></div>;
  }
  if (!wmCanStart(game)) return null;
  const chosen = myPick ? worldMoveOf(myPick.kind) : null;
  if (used) return <div className="pk-task is-pick"><b>✓ Sinu käik ({chosen?.et || '…'}) on käivitatud.</b><span>Järgmises voorus saad uue käigu.</span></div>;
  const move = worldMoveOf(kind);
  const ready = move && (!move.target || game.alive.includes(who)) && (move.id !== 'sabotaaz' || sabotageOf(item));
  const send = async () => { if (await actions.worldPick({ kind, who: move.target ? who : '', item: move.id === 'sabotaaz' ? item : '' })) { setKind(''); setWho(''); setItem(''); } };
  return <div className="pk-task is-pick">
    <b>🌍 Sinu käik selles voorus (vali üks)</b>
    {chosen ? <span className="pk-chosen">✓ Valitud: {chosen.icon} {chosen.et}{myPick.who ? ` → ${names[myPick.who] || '…'}` : ''}{myPick.item ? ` · ${sabotageOf(myPick.item)?.et}` : ''}. Õpetaja käivitab selle. Võid veel muuta.</span> : <span>Vali käik — õpetaja käivitab selle kõigi ekraanil.</span>}
    <div className="pk-moves" role="group" aria-label="Välismaailma käik">{WORLD_MOVES.map((item2) => {
      const off = item2.once && !sabotageLeft(game, me);
      return <button type="button" key={item2.id} className={`pk-mv ${kind === item2.id ? 'is-sel' : ''}`} aria-pressed={kind === item2.id} disabled={busy || off} onClick={() => { setKind(item2.id); setWho(''); setItem(''); }}>
        <span aria-hidden="true">{item2.icon}</span><b>{item2.et}</b><small>{off ? 'juba kasutatud' : item2.ru}</small></button>;
    })}</div>
    {move ? <p className="pk-hint">„{fill(move.hint, names[who])}”<span className="rm-ru">{move.hintRu.replace('{nimi}', names[who] || '…')}</span></p> : null}
    {move?.target ? <div className="pk-row" role="group" aria-label="Kellele?">{game.alive.map((uid) => <button type="button" key={uid} className={`rm-btn ${who === uid ? 'is-primary' : 'is-ghost'}`} aria-pressed={who === uid} onClick={() => setWho(uid)}>{names[uid] || '…'}</button>)}</div> : null}
    {move?.id === 'sabotaaz' ? <div className="pk-sabs" role="group" aria-label="Mida sa tegid?">{SABOTAGES.map((entry) => <button type="button" key={entry.id} className={`pk-sab ${item === entry.id ? 'is-sel' : ''}`} aria-pressed={item === entry.id} onClick={() => setItem(entry.id)}>{entry.icon} {entry.et}<small>{entry.ru}</small></button>)}</div> : null}
    {move ? <button type="button" className="rm-btn is-primary" disabled={busy || !ready} onClick={send}>Saada õpetajale: {move.et}</button> : null}
  </div>;
}

/** The teacher's panel: every outside player's pick, „▶ Käivita”, and the steps of the running move. */
function WorldPanel({ rm, game, names }) {
  const { busy, actions, picks } = rm;
  const outside = game.playerUids.filter((uid) => !game.alive.includes(uid));
  const [victim, setVictim] = useState('');
  const wm = game.wm && game.wm.round === game.round ? game.wm : null;
  if (!outside.length && !wm) return null;
  const canStart = wmCanStart(game) && (!wm || ['done', 'reveal'].includes(wm.step) || ['kuulujutt', 'altkaemaks', 'yhine'].includes(wm.kind));
  let control = null;
  if (wm) {
    const count = countAnswers(wm.answers);
    const close = <button type="button" className="rm-btn is-ghost" disabled={busy} onClick={actions.closeWorldMove}>Sulge</button>;
    if (wm.kind === 'koputus' && wm.step === 'speak') control = <button type="button" className="rm-btn is-white" disabled={busy} onClick={actions.knockVote}>🗳 Hääletus: kas lasta sisse?</button>;
    else if (wm.kind === 'koputus' && wm.step === 'vote') control = <><p className="pk-small is-light">jah {count.jah || 0} · ei {count.ei || 0} ({Object.keys(wm.answers).length}/{game.alive.length})</p><button type="button" className="rm-btn is-white" disabled={busy} onClick={actions.closeKnock}>Lõpeta hääletus</button></>;
    else if (wm.kind === 'koputus' && wm.step === 'swap') {
      const leader = swapLeader(game);
      control = <><p className="pk-small is-light">Kes läheb välja? Vajuta nimele (enamus või sinu valik):</p>
        <div className="pk-row">{swapTally(game).map((row) => <button type="button" key={row.uid} className={`rm-btn ${row.uid === leader ? 'is-white' : 'is-ghost'}`} disabled={busy} onClick={() => actions.swapOut(row.uid)}>{names[row.uid]} · {row.count}</button>)}</div></>;
    } else if (wm.kind === 'sabotaaz' && wm.step === 'run') control = <div className="pk-row"><button type="button" className="rm-btn is-white" disabled={busy} onClick={() => actions.sabotage(true)}>✅ Lahendatud</button><button type="button" className="rm-btn is-ghost" disabled={busy} onClick={() => actions.sabotage(false)}>❌ Ei lahendatud</button></div>;
    else if (wm.kind === 'sabotaaz' && wm.step === 'break') {
      const target = game.alive.includes(victim) ? victim : '';
      const kinds = target ? breakableKinds(game, target) : [];
      control = <><p className="pk-small is-light">Vali mängija ja tema avatud kasulik kaart — see läheb katki:</p>
        <div className="pk-row" role="group" aria-label="Kelle kaart?">{game.alive.map((uid) => <button type="button" key={uid} className={`rm-btn ${target === uid ? 'is-white' : 'is-ghost'}`} aria-pressed={target === uid} disabled={!breakableKinds(game, uid).length} onClick={() => setVictim(uid)}>{names[uid]}</button>)}</div>
        {target ? <div className="pk-row" role="group" aria-label="Milline kaart?">{kinds.map((kind) => <button type="button" key={kind} className="rm-btn is-ghost" disabled={busy} onClick={async () => { if (await actions.breakCard(target, kind)) setVictim(''); }}>💥 {cardOf(game.opened[target][kind])?.et}</button>)}</div> : null}
        {game.alive.every((uid) => !breakableKinds(game, uid).length) ? <><p className="pk-small is-light">Kellelgi pole avatud kasulikku kaarti.</p>{close}</> : null}</>;
    } else if (wm.kind === 'valeuudis' && wm.step === 'run') control = <><p className="pk-small is-light">usume {count.usume || 0} · ei usu {count.ei || 0}</p><button type="button" className="rm-btn is-white" disabled={busy} onClick={actions.revealFake}>❗ See oli vale!</button></>;
    else if (wm.kind === 'altkaemaks') control = <><p className="pk-small is-light">{names[wm.who]}: {wm.answers[wm.who] ? (wm.answers[wm.who] === 'jah' ? 'Nõus' : 'Ei ole nõus') : 'mõtleb …'}</p>{close}</>;
    else control = close;
  }
  return <div className="rm-glass pk-wpanel">
    <div className="pk-k">🌍 Välismaailma käigud · voor {game.round}</div>
    {wm ? <div className="pk-wnow"><b>{worldMoveOf(wm.kind)?.icon} Käib: {worldMoveOf(wm.kind)?.et} ({names[wm.by]})</b>{control}</div> : null}
    {outside.map((uid) => {
      const pick = picks[uid];
      const move = pick ? worldMoveOf(pick.kind) : null;
      // his move of this round was started, but a later joint vote replaced the pick in his actions doc
      const spent = !pick && game.wmUsed?.[uid] === game.round;
      return <div key={uid} className="pk-wrow"><span><b>{names[uid]}</b> · {move ? `${move.icon} ${move.et}${pick.who ? ` → ${names[pick.who] || '…'}` : ''}${pick.item ? ` · ${sabotageOf(pick.item)?.et}` : ''}` : spent ? '✓ käik tehtud' : <i>valib …</i>}</span>
        {pick && !pick.used ? <button type="button" className="rm-btn is-white" disabled={busy || !canStart} onClick={() => actions.worldMove(pick)}>▶ Käivita</button> : pick?.used ? <span className="pk-tag is-g">käivitatud</span> : null}</div>;
    })}
    {!wmCanStart(game) && outside.length ? <p className="pk-small is-light">Käike saab käivitada „Ava kaart”, „Kõne” ja „Arutelu” ajal.</p> : null}
    {game.joint === game.round ? <p className="pk-small is-light">🤝 Ühine hääl: {rm.joint ? names[rm.joint] : 'ootab hääletust'}</p> : null}
  </div>;
}

// ---------------- setup ----------------

export function PunkerSetup({ rm, players, names }) {
  const [world, setWorld] = useState('');
  const [bunker, setBunker] = useState('');
  const [deck, setDeck] = useState('tavaline');
  const count = players.length;
  const absurd = (item) => (setOf(item) === 'absurdne' ? ' 🤪' : '');
  const problem = punkerError(count);
  return <div className="rm-setup">
    <h2>🛖 Punker</h2>
    <p className="rm-muted">B2 · {count} mängijat: {players.map((uid) => names[uid]).join(', ') || '—'}. Punkris on kohti {seatsFor(count)} / {count}-st. Igaühel 6 salajast kaarti.</p>
    <div className="rm-glass">
      <div className="rm-ptitle">Kaardipakk</div>
      <div className="rm-storypick" role="group" aria-label="Kaardipakk">
        {DECKS.map((item) => <button type="button" key={item.id} className={deck === item.id ? 'is-sel' : ''} aria-pressed={deck === item.id} onClick={() => setDeck(item.id)}>{item.icon} {item.et}</button>)}
        <button type="button" className={!deck ? 'is-sel' : ''} aria-pressed={!deck} onClick={() => setDeck('')}>🎲 Juhuslik pakk</button>
      </div>
      <p className="rm-muted pk-small">{deck === 'absurdne' ? 'Naljakad kaardid: „kana nimega Kalju”, „endine kosmonaut (lendas 4 minutit)” …' : deck ? 'Tavalised kaardid: amet, vanus, tervis, hobi, pagas, fakt.' : 'Pakk valitakse juhuslikult.'} „🎲 Juhuslik” katastroof ja punker tulevad sama paki komplektist.<span className="rm-ru">{deck === 'absurdne' ? 'Абсурдная колода со смешными картами.' : 'Колода: обычная, абсурдная или случайная.'}</span></p>
    </div>
    <div className="rm-glass">
      <div className="rm-ptitle">Katastroof</div>
      <div className="rm-storypick">
        <button type="button" className={!world ? 'is-sel' : ''} aria-pressed={!world} onClick={() => setWorld('')}>🎲 Juhuslik</button>
        {WORLDS.map((item) => <button type="button" key={item.id} className={world === item.id ? 'is-sel' : ''} aria-pressed={world === item.id} onClick={() => setWorld(item.id)}>{item.icon} {item.title}{absurd(item)}</button>)}
      </div>
    </div>
    <div className="rm-glass">
      <div className="rm-ptitle">Punker</div>
      <div className="rm-storypick">
        <button type="button" className={!bunker ? 'is-sel' : ''} aria-pressed={!bunker} onClick={() => setBunker('')}>🎲 Juhuslik</button>
        {BUNKERS.map((item) => <button type="button" key={item.id} className={bunker === item.id ? 'is-sel' : ''} aria-pressed={bunker === item.id} onClick={() => setBunker(item.id)}>{item.title}{absurd(item)}</button>)}
      </div>
    </div>
    {problem ? <p className="rm-error" role="alert">{problem}</p> : null}
    <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={Boolean(problem) || rm.busy} onClick={() => rm.actions.start({ scenarioId: PUNKER_ID, world, bunker, deck })}>🃏 Jaga kaardid ja alusta</button></div>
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
        {speaking === uid ? <span className="pk-tag is-g">räägib</span> : out ? <span className="pk-tag">välismaailm</span> : game.phase === 'open' && openDone(game, uid) ? <span className="pk-tag is-g">✓</span> : null}</div>
      <div className="pk-cards">
        {open.map((kind) => <div key={kind} className={`pk-c ${game.broken[uid]?.[kind] ? 'is-broken' : ''}`}><span className="pk-t">{KIND_INFO[kind].et}</span><span className="pk-cv">{cardOf(game.opened[uid][kind])?.et}</span>{game.broken[uid]?.[kind] ? <b className="pk-katki">katki</b> : null}</div>)}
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
          <button type="button" className="rm-btn is-ghost" disabled={rm.busy} onClick={() => rm.actions.start({ scenarioId: PUNKER_ID, deck: game.deck })}>Uus mäng</button></div> : null}
      </div>
    </div>
    {teacher && rm.notes.length ? <div className="pk-review"><strong>Märkmed tagasisideks ({rm.notes.length})</strong>{rm.notes.map((note) => <p key={note.id}><span className={`rm-k is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span>{note.text}</p>)}</div> : null}
    {!teacher && game.review.length ? <div className="pk-review"><strong>Tagasiside</strong>{game.review.map((note) => <p key={note.id}><span className={`rm-k is-${note.kind}`}>{note.kind === 'viga' ? 'VIGA' : 'HEA'}</span>{note.text}</p>)}</div> : null}
  </div>;
}

// ---------------- teacher ----------------

/** „⚡ Automaatne” and „+30 s” (the teacher's panel): what the game does by itself in this step. */
function AutoBar({ rm, game, timer }) {
  const { auto, actions, busy } = rm;
  const running = roomLeft(timer) !== null;
  let text = '';
  if (wmHolds(game)) text = '⏸ Ootab, kuni välismaailma käik lõpeb.';
  else if (game.phase === 'open') text = 'Kõne algab ise, kui kõik on avanud või aeg on täis.';
  else if (game.phase === 'speak') text = 'Aeg täis → järgmine kõneleja; pärast viimast algab arutelu.';
  else if (game.phase === 'talk') text = 'Aeg täis → hääletus.';
  else if (voteOpen(game)) text = game.joint === game.round ? 'Ühine hääl: hääletus lõpeb, kui aeg on täis.' : 'Lõpeb ise, kui kõik on hääletanud (või aeg on täis).';
  return <div className="pk-auto">
    <button type="button" className={`pk-autosw ${auto ? 'is-on' : ''}`} aria-pressed={auto} onClick={() => actions.setAuto(!auto)}>⚡ Automaatne · {auto ? 'sees' : 'väljas'}</button>
    {running ? <button type="button" className="rm-btn is-ghost pk-more" disabled={busy} onClick={actions.more}>+30 s</button> : null}
    {auto && text ? <small className="pk-small is-light">{text}</small> : null}
  </div>;
}

export function PunkerTeacher({ rm, players, names, timer }) {
  const { game, busy, actions } = rm;
  if (game.phase === 'end') return <div className="pk-end"><Fate game={game} names={names} players={players} teacher rm={rm} /></div>;
  const who = game.queue[game.speaker];
  const left = roomLeft(timer) ?? (who ? punkerSpeakMs(game, who) : 0);
  const after = game.queue.slice(game.speaker + 1);
  const nextLiving = after.find((uid) => game.alive.includes(uid));
  const world = after.filter((uid) => !game.alive.includes(uid));
  const waiting = game.alive.filter((uid) => !openDone(game, uid));
  const auto = <AutoBar rm={rm} game={game} timer={timer} />;
  const open = voteOpen(game);
  const goSpeak = async () => {
    if (waiting.length && !(await askConfirm(`Kõik pole kaarti avanud (${waiting.map((uid) => names[uid]).join(', ')}). Avan neile järgmise kaardi ise?`))) return;
    await actions.speak();
  };
  let panel = null;
  if (game.phase === 'open') {
    panel = <><div className="rm-glass"><div className="pk-k">Ava kaart · {roundLabel(game, timer)}</div>
      <div className="pk-timer">{game.alive.length - waiting.length}/{game.alive.length}</div>
      <p className="pk-small is-light">⏱ {mmss(roomLeft(timer) ?? OPEN_MS)} · {game.round === 1 ? 'Esimeses voorus avab igaüks oma ameti.' : 'Igaüks avab oma telefonis ühe kaardi.'}{waiting.length ? ` Ootan: ${waiting.map((uid) => names[uid]).join(', ')}` : ' Kõik on avanud.'}</p>{auto}</div>
      <EventPicker rm={rm} />
      <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={goSpeak}>🎤 Kõne</button></div></>;
  } else if (game.phase === 'speak') {
    panel = <><div className="rm-glass"><div className="pk-k">Kõne · {who ? `${names[who]}${game.alive.includes(who) ? '' : ' (välismaailm)'}` : 'kõik on rääkinud'} · {roundLabel(game, timer)}</div>
      <div className="pk-timer">{who ? mmss(left) : '—'}</div>
      <p className="pk-small is-light">{who && !game.alive.includes(who) ? '📻 Raadiouudis 30 s + raske küsimus punkrile' : ''}{nextLiving ? `Järgmine: ${names[nextLiving]}` : ''}{world.length ? ` · siis Välismaailm (${world.map((uid) => names[uid]).join(', ')}, 30 s)` : ''}</p>{auto}</div>
      <Notes rm={rm} /><EventPicker rm={rm} />
      <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.talk}>💬 Arutelu</button>
        <button type="button" className="rm-btn is-ghost" disabled={busy || !who} onClick={actions.next}>Järgmine kõneleja</button></div></>;
  } else if (game.phase === 'talk') {
    panel = <><div className="rm-glass"><div className="pk-k">Arutelu · {roundLabel(game, timer)}</div><div className="pk-timer">{mmss(roomLeft(timer) ?? TALK_MS)}</div>
      <p className="pk-small is-light">Kes on punkris kasulik ja kes mitte? {TALK_PHRASES.join(' · ')}</p>{auto}</div>
      <Notes rm={rm} /><EventPicker rm={rm} />
      <div className="rm-cta"><button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.punkerVote}>🗳 Hääletus</button></div></>;
  } else if (isVote(game.phase)) {
    const reasons = Object.values(rm.votes).filter((item) => item.text);
    const out = game.result?.outUid;
    panel = <><div className="rm-glass"><div className="pk-k">{game.phase === 'revote' ? 'Uus hääletus · viik' : 'Hääletus · salajane'}</div>
      <div className="pk-timer">{open ? Object.keys(rm.votes).length : game.voted}/{game.alive.length + (game.result?.outUid ? 1 : 0)}</div>
      <p className="pk-small is-light">Keda punkrisse EI võeta? {game.candidates.length ? `Valik: ${game.candidates.map((uid) => names[uid]).join(', ')}` : ''}{open && roomLeft(timer) !== null ? ` · ⏱ ${mmss(roomLeft(timer))}` : ''}</p>
      {reasons.length ? <div className="pk-reasons">{reasons.map((item) => <p key={item.uid}><b>{names[item.uid]}:</b> {item.text}</p>)}</div> : null}{open ? auto : null}</div>
      {game.result ? <div className="pk-result" role="status">{out ? `${names[out]} jääb punkrist välja → Välismaailm` : 'Viik — keegi ei lahku'}</div> : null}
      <Notes rm={rm} />
      <div className="rm-cta">{open ? <button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.closeVote}>Lõpeta hääletus</button>
        : <button type="button" className="rm-btn is-primary" disabled={busy} onClick={actions.nextRound}>🃏 Järgmine voor</button>}
        <button type="button" className="rm-btn is-ghost" disabled={busy} onClick={async () => { if (await askConfirm('Lõpetada mäng ja näidata punkri saatust?')) await actions.endPunker(); }}>Punkri saatus</button></div></>;
  }
  return <div className="rm-main">
    <div className="rm-stage"><EventBanner game={game} /><WorldMoveBanner game={game} names={names} /><WorldCards game={game} /><PlayerCards game={game} players={players} names={names} /></div>
    <aside className="rm-panel"><WorldPanel rm={rm} game={game} names={names} />{panel}</aside>
  </div>;
}

// ---------------- student ----------------

function MyCards({ rm, game, me, pick = '', onPick = null, choosable = [] }) {
  return <div className="pk-mine">{CARD_KINDS.map((kind) => {
    const card = cardOf(rm.myCards[kind]);
    const open = Boolean(game.opened[me]?.[kind]);
    const can = choosable.includes(kind);
    const body = <><span className="pk-mc__ic" aria-hidden="true">{KIND_INFO[kind].icon}</span><span className="pk-mc__tx"><span className="pk-mc__tt">{KIND_INFO[kind].et}</span><span className="pk-mc__v">{card?.et || '…'}</span><span className="pk-mc__ru">{card?.ru}</span></span>
      <span className={`pk-mc__st ${open ? '' : 'is-closed'}`}>{game.broken[me]?.[kind] ? 'katki' : open ? 'avatud' : pick === kind ? 'valitud' : '🔒 peidus'}</span></>;
    return onPick && can ? <button type="button" key={kind} className={`pk-mc is-btn ${pick === kind ? 'is-pick' : ''}`} aria-pressed={pick === kind} onClick={() => onPick(kind)}>{body}</button>
      : <div key={kind} className={`pk-mc ${open ? 'is-open' : ''} ${game.broken[me]?.[kind] ? 'is-broken' : ''} ${onPick && !open ? 'is-off' : ''}`}>{body}</div>;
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
  const wm = game.wm && game.wm.round === game.round ? game.wm : null;
  const myTurn = game.phase === 'speak' && game.queue[game.speaker] === me;
  useNudge(myTurn ? `speak:${game.game}:${game.round}:${game.speaker}` : wm ? `wm:${wmReplyId(wm)}` : '');
  const prep = prepHint(game, me, names);
  // a new step, his turn or „you are next”: the phone scrolls to it (he may have opened a card at the bottom)
  const top = useRef(null);
  const cue = useRef(null);
  const focus = `${game.phase}:${game.round}:${myTurn}:${Boolean(prep?.soon)}`;
  useEffect(() => { (cue.current || top.current)?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); }, [focus]);
  const prepBox = prep ? <div ref={cue} className={`pk-task pk-prep ${prep.soon ? 'is-soon' : ''}`} role="status"><b>⏳ {prep.line}</b><span>Valmis algus: {prep.ready}</span><span className="rm-ru">{prep.ru}</span></div> : null;
  if (view === 'watch') return <div className="rm-solo"><h2 className="rm-h">Mäng käib</h2><p className="rm-muted">Sa ei ole selles mängus. Kuula ja märgi üles head laused.</p></div>;
  if (view === 'end') {
    const out = !game.alive.includes(me);
    return <div className="rm-solo is-wide">
      {out ? <div className="pk-task is-light"><b>🗳 Välismaailm hääletab: kas punkri valik oli õige?</b>
        <div className="pk-row">{['jah', 'ei'].map((answer) => <button type="button" key={answer} className={`rm-btn ${rm.myFate === answer ? 'is-primary' : 'is-ghost'}`} aria-pressed={rm.myFate === answer} disabled={busy} onClick={() => actions.fate(answer)}>{answer === 'jah' ? 'Jah, õige' : 'Ei, vale'}</button>)}</div></div> : null}
      <Fate game={game} names={names} players={players} />
    </div>;
  }
  const status = <div className="pk-small" ref={top}>Punker · {roundLabel(game, timer)} · {view === 'world' ? 'sina oled' : game.phase === 'speak' && game.queue[game.speaker] === me ? <b>sinu kord</b> : isVote(game.phase) ? 'hääletus' : PUNKER_STEPS.find((step) => step.id === game.phase)?.label.toLowerCase()}</div>;
  if (view === 'world') {
    const world = worldOf(game.world);
    const speaking = game.phase === 'speak' && game.queue[game.speaker] === me;
    return <div className="rm-solo pk-world">{status}
      <h3 className="pk-h3">🌍 Välismaailm</h3>
      <p className="pk-small is-light">Sa ei pääsenud punkrisse, aga mäng jätkub! Igas voorus:<span className="rm-ru">Ты не попал в бункер, но игра продолжается! Каждый раунд:</span></p>
      <EventBanner game={game} />
      <WorldMoveBanner game={game} names={names} />
      <WorldMoveMine rm={rm} game={game} me={me} names={names} />
      <WorldPicker rm={rm} game={game} me={me} names={names} />
      {prepBox}
      {speaking ? <div ref={cue} className="pk-turn">🎙 Sinu kord · {mmss(roomLeft(timer) ?? punkerSpeakMs(game, me))}</div> : null}
      <div className="pk-task is-dim"><b>📻 Raadiouudis (30 s)</b><span>Räägi, mis väljas toimub. Kasuta kaudset kõneviisi: {world.radio}</span><span className="rm-ru">Расскажи, что происходит снаружи, в косвенном наклонении: «…olevat…».</span></div>
      <div className="pk-task is-dim"><b>❓ Raske küsimus punkrile</b><span>„Mida te teeksite, kui …?” — punker peab vastama. Näiteks: {world.question}</span><span className="rm-ru">Задай бункеру трудный вопрос — бункер должен ответить.</span></div>
      <div className="pk-task is-dim"><b>🗳 Lõpus</b><span>Välismaailm hääletab: kas punkri valik oli õige?</span></div>
    </div>;
  }
  const speaking = game.phase === 'speak' && game.queue[game.speaker] === me;
  const done = openDone(game, me);
  const allOpen = hiddenKinds(game, me).length === 0;
  const canBonus = ['speak', 'talk'].includes(game.phase) && !bonusUsed(game, me) && hiddenKinds(game, me).length > 0;
  const choosable = game.phase === 'open' && !done ? openableKinds(game, me) : canBonus ? hiddenKinds(game, me) : [];
  const targets = allowedTargets({ uid: me, alive: game.alive, phase: game.phase, candidates: game.candidates });
  if (view === 'vote') {
    const out = game.result?.outUid;
    return <div className="rm-solo">{status}
      <WorldMoveBanner game={game} names={names} />
      <WorldMoveMine rm={rm} game={game} me={me} names={names} />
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
    <WorldMoveBanner game={game} names={names} />
    <WorldMoveMine rm={rm} game={game} me={me} names={names} />
    {speaking ? <div ref={cue} className="pk-turn" role="status">🎙 Sinu kord · {mmss(roomLeft(timer) ?? punkerSpeakMs(game, me))}</div> : null}
    {prepBox}
    <h3 className="pk-h3">Minu kaardid</h3>
    {game.phase === 'open' ? <p className="pk-small">{allOpen ? '✓ Kõik sinu kaardid on avatud. Oota kõnet.' : done ? '✓ Kaart on avatud. Oota kõnet.' : game.round === 1 ? 'Esimeses voorus avad oma ameti. Puuduta kaarti ja vajuta „Ava kaart”.' : 'Vali üks kaart, mille avad kõigile.'}<span className="rm-ru">{done ? 'Карта открыта. Жди речи.' : 'Выбери одну карту, которую откроешь всем.'}</span></p> : null}
    <MyCards rm={rm} game={game} me={me} pick={pick} onPick={choosable.length ? setPick : null} choosable={choosable} />
    {choosable.includes(pick) ? <button type="button" className="rm-btn is-primary" disabled={busy} onClick={async () => { if (await actions.open(pick)) setPick(''); }}>{game.phase === 'open' ? `🃏 Ava kaart: ${KIND_INFO[pick].et}` : `+ Boonus: ava ${KIND_INFO[pick].et.toLowerCase()}`}</button> : null}
    {game.phase === 'speak' || game.phase === 'talk' ? <div className="pk-task">
      <b>{game.phase === 'speak' ? '🎤 1 minut: miks peab sind punkrisse võtma?' : '💬 Arutelu: kes on punkris kasulik?'}</b>
      <span>{game.phase === 'speak' ? (speaking ? `Sinu kord · ${mmss(roomLeft(timer) ?? punkerSpeakMs(game, me))}. ` : `Räägib ${names[game.queue[game.speaker]] || '…'}. `) : ''}Kasuta avatud kaarte.{canBonus ? ' Kui tahad, ava veel üks (+ boonus).' : ''}</span>
      <div className="pk-phr">{(game.phase === 'speak' ? SPEAK_PHRASES : TALK_PHRASES).map((text) => <span key={text}>{text}</span>)}</div></div> : null}
    {game.phase === 'speak' || game.phase === 'talk' ? <p className="pk-small">{game.phase === 'speak' ? 'Почему тебя надо взять в бункер? Опирайся на открытые карты.' : 'Кто полезен в бункере, а кто нет? Спорь вежливо.'}</p> : null}
    {game.phase === 'talk' ? <OthersOpen game={game} me={me} names={names} players={players} /> : null}
  </div>;
}
