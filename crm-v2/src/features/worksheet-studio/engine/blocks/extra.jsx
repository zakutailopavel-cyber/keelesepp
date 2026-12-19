/* eslint-disable react-refresh/only-export-components -- block definitions are plain objects that carry View/Editor components */
import { useRef, useState } from 'react';
import { Line, Md } from '../ui.jsx';
import { gapWidth } from '../gapWidth.js';
import { norm, groupItems, splitList } from '../schema.js';
import { useAssets } from '../assets.jsx';
import { sameMeaningWords } from '../readingMatch.js';
import { Text, Area, Rows, SentenceInput } from '../../editor/fields.jsx';
import { SpeakPanel } from '../../editor/Speak.jsx';
import VoiceRecorder, { canRecord } from '../../editor/VoiceRecorder.jsx';
import { Mic } from 'lucide-react';
import { AudioBar } from '../ui.jsx';
import { ListenAudio, ListenTranscript } from '../ListenTranscript.jsx';
import { playLimit } from '../metaKeys.js';
import { FigureFlow } from '../FloatFigure.jsx';
import { TextFigureFields } from '../../editor/FigureFields.jsx';

// Second wave: dialogue, reading, listening, table and sorting into groups.

// Shared gap syntax: "Ma [elan|olen] Tallinnas."
const parts = (s) => String(s || '').split(/(\[[^\]]*\])/g).map((p) => (p.startsWith('[') ? { gap: p.slice(1, -1).split('|').map((x) => x.trim()) } : { text: p }));
function GapText({ text, ctx, prefix, width = '24mm' }) {
  let gi = -1;
  return parts(text).map((p, i) => {
    if (!p.gap) return <Md key={i} text={p.text} />;
    gi += 1;
    const key = `${prefix}.${gi}`;
    return <Line key={i} interactive={ctx.interactive} value={ctx.get(key)} onChange={(v) => ctx.set(key, v)} state={ctx.state(key)} width={gapWidth(p.gap, width)} label="Lünk" className="ws-gapline" />;
  });
}
const gapKeys = (text, prefix) => parts(text).filter((p) => p.gap).map((p, gi) => ({ key: `${prefix}.${gi}`, accept: p.gap }));
const scoreGaps = (items, get) => items.map(({ key, accept }) => ({ key, ok: accept.map(norm).includes(norm(get(key))) }));

// ---------- dialogue ----------
export const dialogue = {
  type: 'dialogue', label: 'Dialoog (jutumullid)', group: 'Teemad', icon: 'MessagesSquare', task: true, width: 'half', tone: 'green',
  create: () => ({ title: 'Täida dialoog.', instruction: 'Kirjuta puuduvad sõnad.', speakerA: 'Mari', speakerB: 'Jaan', lines: [{ who: 'A', text: 'Tere! Mis kell sa [ärkad]?' }, { who: 'B', text: 'Ma ärkan [tavaliselt] kell seitse.' }] }),
  View: ({ data, ctx }) => (
    <div className="ws-dialog">
      {data.audio?.src ? <AudioBar audio={data.audio} interactive={ctx.interactive || ctx.review} label="Kuula dialoogi" /> : null}
      {(data.lines || []).map((l, i) => (
        <div key={i} className={`ws-say ${l.who === 'B' ? 'b' : 'a'}`}>
          <span className="ws-who">{l.who === 'B' ? data.speakerB : data.speakerA}</span>
          <div className="ws-sayb" data-edit={`lines.${i}.text`}><GapText text={l.text} ctx={ctx} prefix={`${i}`} /></div>
        </div>
      ))}
    </div>
  ),
  answers: (data) => (data.lines || []).flatMap((l, i) => gapKeys(l.text, `${i}`)),
  score: (data, get) => scoreGaps((data.lines || []).flatMap((l, i) => gapKeys(l.text, `${i}`)), get),
  example: (data) => Object.fromEntries(gapKeys(data.lines?.[0]?.text, '0').map(({ key, accept }) => [key, accept[0]])),
  Editor: ({ data, set }) => (
    <>
      <div className="ed-row"><Text label="Kõneleja A" value={data.speakerA} onChange={(v) => set({ speakerA: v })} /><Text label="Kõneleja B" value={data.speakerB} onChange={(v) => set({ speakerB: v })} /></div>
      <Rows label="Repliigid (lünk nurksulgudes)" rows={data.lines || []} onChange={(lines) => set({ lines })} make={() => ({ who: 'A', text: '' })} addLabel="Lisa repliik"
        render={(row, patch) => (
          <div className="ed-row">
            <select className="ed-input small" value={row.who} onChange={(e) => patch({ who: e.target.value })}><option value="A">{data.speakerA || 'A'}</option><option value="B">{data.speakerB || 'B'}</option></select>
            <SentenceInput value={row.text} placeholder="Tere! Kuidas [läheb]?" ariaLabel="Repliik" onChange={(text) => patch({ text })} />
          </div>
        )} />
      <AudioPick value={data.audio} onChange={(audio) => set({ audio })} />
      <SpeakPanel type="dialogue" data={data} set={set} roles={[['voiceA', data.speakerA || 'A'], ['voiceB', data.speakerB || 'B']]} />
    </>
  ),
};

// ---------- reading ----------
// reading checks understanding, not the case ending (owner 2026-10-27: a full right sentence was marked wrong):
// open reading answers vs a model answer: key words in any case / inside a compound, ≥ 70 % of them (owner 2026-11-04)
export { sameMeaningWords };

export const reading = {
  type: 'reading', label: 'Lugemine + küsimused', group: 'Tekst ja heli', icon: 'BookOpenText', task: true, width: 'full', tone: 'cream',
  create: () => ({ title: 'Loe teksti.', instruction: 'Vasta küsimustele.', passageTitle: 'Mari päev', passage: 'Mari ärkab tavaliselt kell seitse. Hommikul ta joob kohvi ja läheb tööle.', questions: 'Mis kell Mari ärkab? [kell seitse|seitse|7]\nMida Mari hommikul joob? [kohvi]', lineWidth: 'wide' }),
  View: ({ data, ctx }) => (
    <div className="ws-reading">
      {data.audio?.src ? <AudioBar audio={data.audio} interactive={ctx.interactive || ctx.review} label="Kuula teksti" /> : null}
      <FigureFlow className="ws-passage" heading={data.passageTitle ? <h4>{data.passageTitle}</h4> : null} paragraphs={String(data.passage || '').split(/\n{2,}/).filter((p) => p.trim())} data={data} patch={ctx.patch || null} offset={data.figureFrom || 0} last={data.figureLast !== false} />
      <ol className="ws-rq" start={(ctx.start || 0) + 1}>
        {String(data.questions || '').split('\n').filter((q) => q.trim()).map((q, i) => {
          const m = q.match(/^(.*?)\s*\[([^\]]*)\]\s*$/);
          const question = m ? m[1] : q;
          return (
            <li key={i}><div className="ws-q" data-edit={`questions#${i}`}><Md text={question} /></div>
              <Line interactive={ctx.interactive} value={ctx.get(`${i}`)} onChange={(v) => ctx.set(`${i}`, v)} state={ctx.state(`${i}`)} width="100%" label={`Vastus ${i + 1}`} />
            </li>
          );
        })}
      </ol>
    </div>
  ),
  answers: (data) => String(data.questions || '').split('\n').filter((q) => q.trim()).map((q, i) => {
    const m = q.match(/\[([^\]]*)\]\s*$/);
    return m ? { key: `${i}`, accept: m[1].split('|').map((x) => x.trim()) } : null;
  }).filter(Boolean),
  score: (data, get) => String(data.questions || '').split('\n').filter((q) => q.trim()).map((q, i) => {
    const m = q.match(/\[([^\]]*)\]\s*$/);
    if (!m) return null; // open question: teacher reviews
    const acc = m[1].split('|').map(norm);
    const v = norm(get(`${i}`));
    return { key: `${i}`, ok: !!v && acc.some((a) => v === a || v.includes(a) || sameMeaningWords(a, v)) };
  }).filter(Boolean),
  Editor: ({ data, set }) => (
    <>
      <Text label="Teksti pealkiri" value={data.passageTitle} onChange={(v) => set({ passageTitle: v })} />
      <Area label="Tekst" rows={8} value={data.passage} onChange={(v) => set({ passage: v })} hint="Tühi rida = uus lõik." />
      <TextFigureFields type="reading" data={data} set={set} />
      <AudioPick value={data.audio} onChange={(audio) => set({ audio })} />
      <SpeakPanel type="reading" data={data} set={set} />
      <Area label="Küsimused (iga rida eraldi)" rows={5} value={data.questions} onChange={(v) => set({ questions: v })} hint="Õige vastus rea lõpus nurksulgudes: Mis kell? [seitse|7]. Ilma sulgudeta küsimust hindab õpetaja." />
    </>
  ),
};

// ---------- listening ----------
// the text of the recording: the teacher sees it always, the learner after checking or when the teacher shows it
export const TRANSCRIPT_HINT = 'Iga repliik eraldi real, kõneleja ees: „Grete: Tere!”. Õpetaja näeb teksti alati; õpilane pärast vastuste kontrolli või kui õpetaja tunnis näitab.';
export function AudioPick({ value, onChange }) {
  const input = useRef(null);
  const assets = useAssets();
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  return (
    <div className="ed-field">
      <span className="ed-label">Helifail</span>
      {value?.src ? <audio controls src={value.src} /> : <span className="ed-hint">Heli puudub.</span>}
      {value?.recorded ? <span className="ed-hint">Õpetaja salvestatud hääl.</span> : null}
      <div className="ed-row">
        <button type="button" className="ed-btn" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Laadin…' : value?.src ? 'Vaheta heli' : 'Lisa heli'}</button>
        {canRecord() ? <button type="button" className="ed-btn ghost" aria-expanded={recording} onClick={() => setRecording(!recording)}><Mic size={13} aria-hidden="true" /> Salvesta hääl</button> : null}
        {value?.src && <button type="button" className="ed-btn ghost" onClick={() => onChange(null)}>Eemalda</button>}
      </div>
      {recording ? <VoiceRecorder onSave={(audio) => { onChange(audio); setRecording(false); }} onClose={() => setRecording(false)} /> : null}
      <input ref={input} type="file" accept="audio/*" aria-label="Helifail" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); try { onChange(await assets.audio(f)); } finally { setBusy(false); } }} />
    </div>
  );
}
// the exam's „heard twice”: the learner's player gives the recording `plays` times, without pause or seeking
export function PlaysFields({ data, set }) {
  return (
    <>
      <label className="ed-check"><input type="checkbox" checked={Boolean(data.lockPlays)} onChange={(e) => set({ lockPlays: e.target.checked, ...(e.target.checked && !data.plays ? { plays: 2 } : {}) })} /> Eksami kuulamine: salvestust saab kuulata ainult määratud arv kordi (ilma pausi ja kerimiseta)</label>
      {data.lockPlays ? (
        <div className="ed-row">
          <Text label="Mitu korda" value={String(data.plays ?? 2)} onChange={(v) => set({ plays: Math.max(1, Math.min(5, Number(v) || 1)) })} />
          <Text label="Paus kuulamiste vahel (s)" value={String(data.playGap ?? 10)} onChange={(v) => set({ playGap: Math.max(0, Math.min(60, Number(v) || 0)) })} />
        </div>
      ) : null}
    </>
  );
}

export const listening = {
  type: 'listening', label: 'Kuulamine + küsimused', group: 'Tekst ja heli', icon: 'Headphones', task: true, width: 'half', tone: 'sky',
  create: () => ({ title: 'Kuula.', instruction: 'Kuula ja täida laused.', audio: null, sentences: 'Mari ärkab kell [seitse|7].\nTa joob [kohvi].', transcript: '' }),
  View: ({ data, ctx, id }) => (
    <div className="ws-listen">
      {data.partOf ? null : data.audio?.src ? <ListenAudio id={id} audio={data.audio} interactive={ctx.interactive || ctx.review} label="Kuula" limit={ctx.interactive ? playLimit(data, ctx) : null} /> : <div className="ws-hint">Helifail puudub.</div>}
      <ListenTranscript id={id} type="listening" data={data} ctx={ctx} />
      <ol className="ws-gaps" start={(ctx.start || 0) + (ctx.numFrom ?? 1)}>{String(data.sentences || '').split('\n').filter((l) => l.trim()).map((l, i) => <li key={i} data-edit={`sentences#${i}`}><GapText text={l} ctx={ctx} prefix={`${i}`} /></li>)}</ol>
    </div>
  ),
  answers: (data) => String(data.sentences || '').split('\n').filter((l) => l.trim()).flatMap((l, i) => gapKeys(l, `${i}`)),
  score: (data, get) => scoreGaps(String(data.sentences || '').split('\n').filter((l) => l.trim()).flatMap((l, i) => gapKeys(l, `${i}`)), get),
  example: (data) => Object.fromEntries(gapKeys(String(data.sentences || '').split('\n').find((l) => l.trim()), '0').map(({ key, accept }) => [key, accept[0]])),
  Editor: ({ data, set }) => (
    <>
      <AudioPick value={data.audio} onChange={(audio) => set({ audio })} />
      <PlaysFields data={data} set={set} />
      <Area label="Laused (lünk nurksulgudes)" rows={5} value={data.sentences} onChange={(v) => set({ sentences: v })} />
      <Area label="Kuulamise tekst" rows={3} value={data.transcript} onChange={(v) => set({ transcript: v })} hint={TRANSCRIPT_HINT} />
      <SpeakPanel type="listening" data={data} set={set} />
    </>
  ),
};

// ---------- table ----------
// A cell is free text, a whole-cell answer „[õige]” (key „row.col”) or text with answers inside it
// („siin ei [viibita]”, keys „row.col.n”) — the inline form reads like a gap sentence.
const WHOLE_CELL = /^\[(.*)\]$/;
const INLINE_GAP = /\[([^\]]*)\]/g;
const tableRows = (data) => String(data.rows || '').split('\n').filter((r) => r.trim()).map((r) => r.split('|').map((c) => c.trim()));
function cellParts(cell) {
  const parts = [];
  let last = 0;
  let n = 0;
  for (const m of cell.matchAll(INLINE_GAP)) {
    if (m.index > last) parts.push({ text: cell.slice(last, m.index) });
    parts.push({ gap: n++, accept: m[1] });
    last = m.index + m[0].length;
  }
  if (last < cell.length) parts.push({ text: cell.slice(last) });
  return parts;
}
export const table = {
  type: 'table', label: 'Tabel', group: 'Grammatika ja sõnavara', icon: 'Table', task: true, width: 'full', tone: 'blue',
  create: () => ({ title: 'Täida tabel.', instruction: '', headers: 'Nimetav, Omastav, Osastav', rows: 'maja | [maja] | [maja]\nkool | [kooli] | [kooli]', }),
  View: ({ data, ctx }) => {
    const heads = splitList(data.headers);
    const rows = tableRows(data);
    const input = (key, width) => <Line interactive={ctx.interactive} value={ctx.get(key)} onChange={(v) => ctx.set(key, v)} state={ctx.state(key)} width={width} label="Lahter" />;
    // a table of text only (a price list, a timetable): on a wide screen column it stays a grid (sheetFlow.css)
    const isStatic = rows.length > 0 && rows.every((r) => heads.every((_, ci) => (r[ci] || '') !== '' && !(r[ci] || '').includes('[')));
    return (
      <table className={`ws-table${isStatic ? ' is-static' : ''}`}>
        <thead><tr>{heads.map((h, i) => <th key={i}><Md text={h} /></th>)}</tr></thead>
        <tbody>{rows.map((r, ri) => (
          // data-edit: in the constructor a tap / double click on a row edits its source line („a | [b] | c”) in place
          <tr key={ri} data-edit={`rows#${ri}`}>{heads.map((_, ci) => {
            const c = r[ci] || '';
            const key = `${ri}.${ci}`;
            // data-label: the column's name, shown above the cell when a phone stacks the table
            if (WHOLE_CELL.test(c) || c === '') return <td key={ci} data-label={heads[ci]}>{input(key, '100%')}</td>;
            if (!c.includes('[')) return <td key={ci} data-label={heads[ci]}><Md text={c} /></td>;
            return <td key={ci} data-label={heads[ci]}>{cellParts(c).map((p, pi) => (p.text !== undefined ? <Md key={pi} text={p.text} /> : <span key={pi}>{input(`${key}.${p.gap}`, `${Math.max(5, p.accept.split('/')[0].length + 2)}ch`)}</span>))}</td>;
          })}</tr>
        ))}</tbody>
      </table>
    );
  },
  answers: (data) => tableRows(data).flatMap((r, ri) => r.flatMap((c, ci) => {
    const whole = c.match(WHOLE_CELL);
    if (whole) return [{ key: `${ri}.${ci}`, accept: whole[1].split('/').map((x) => x.trim()) }];
    return cellParts(c).filter((p) => p.gap !== undefined).map((p) => ({ key: `${ri}.${ci}.${p.gap}`, accept: p.accept.split('/').map((x) => x.trim()) }));
  })),
  score: (data, get) => tableRows(data).flatMap((r, ri) => r.flatMap((c, ci) => {
    const ok = (key, accept) => ({ key, ok: accept.split('/').map(norm).includes(norm(get(key))) });
    const whole = c.match(WHOLE_CELL);
    if (whole) return [ok(`${ri}.${ci}`, whole[1])];
    return cellParts(c).filter((p) => p.gap !== undefined).map((p) => ok(`${ri}.${ci}.${p.gap}`, p.accept));
  })),
  Editor: ({ data, set }) => (
    <>
      <Text label="Veergude pealkirjad (komaga)" value={data.headers} onChange={(v) => set({ headers: v })} />
      <Area label="Read (lahtrid | märgiga)" rows={6} value={data.rows} onChange={(v) => set({ rows: v })} hint="Täidetav lahter: [õige vastus] (mitu: [a/b]) või lünk teksti sees: siin ei [viibita]. Tühi lahter on vaba vastus." />
    </>
  ),
};

// ---------- sort into groups ----------
export const categorize = {
  type: 'categorize', label: 'Sorteeri gruppidesse', group: 'Grammatika ja sõnavara', icon: 'Columns3', task: true, width: 'half', tone: 'peach',
  create: () => ({ title: 'Sorteeri sõnad.', instruction: 'Kirjuta iga sõna õigesse gruppi.', groups: [{ name: 'Hommikul', words: 'ärkan, söön hommikusööki' }, { name: 'Õhtul', words: 'vaatan filmi, lähen magama' }] }),
  View: ({ data, ctx, id }) => {
    const groups = data.groups || [];
    // words shown in a stable mixed order (alphabetical), learner assigns each to a group
    const all = groups.flatMap((g) => groupItems(g)).sort((a, b) => a.localeCompare(b, 'et'));
    const pick = ctx.focus?.[id];
    return (
      <div className="ws-cat">
        <div className="ws-bank">{all.map((w, i) => {
          const placed = ctx.get(`w${i}`);
          return (
            <span key={i} className={`ws-bank-w ${pick === `w${i}` ? 'sel' : ''} ${placed ? 'placed' : ''}`} role={ctx.interactive ? 'button' : undefined} tabIndex={ctx.interactive ? 0 : -1}
              onClick={() => ctx.interactive && ctx.setFocus(id, `w${i}`)}>{w}</span>
          );
        })}</div>
        {ctx.interactive && <div className="ws-hint">Klõpsa sõnal, siis grupil. Vale sõna võtad tagasi, kui klõpsad sellel grupis.</div>}
        <div className="ws-cat-groups" style={{ gridTemplateColumns: `repeat(${Math.min(groups.length, 4)}, 1fr)` }}>
          {groups.map((g, gi) => (
            <div key={gi} className="ws-cat-g" onClick={() => { if (ctx.interactive && pick) { ctx.set(pick, String(gi)); ctx.setFocus(id, undefined); } }}>
              <b>{g.name}</b>
              <div className="ws-cat-list">
                {all.map((w, i) => (ctx.get(`w${i}`) === String(gi) ? <span key={i} className={`ws-cat-item ${ctx.state(`w${i}`) ? 'is-' + ctx.state(`w${i}`) : ''}`}
                  // a placed word goes back to the bank on click (a wrong choice can be undone)
                  role={ctx.interactive ? 'button' : undefined} tabIndex={ctx.interactive ? 0 : -1} title={ctx.interactive ? 'Klõpsa, et sõna tagasi võtta' : undefined}
                  onClick={(e) => { if (!ctx.interactive) return; e.stopPropagation(); ctx.set(`w${i}`, ''); }}
                  onKeyDown={(e) => { if (ctx.interactive && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); ctx.set(`w${i}`, ''); } }}>{w}</span> : null))}
                {!ctx.interactive && Array.from({ length: Math.max(3, groupItems(g).length) }).map((_, k) => <div key={k} className="ws-cat-line" />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  },
  answers: (data) => {
    const groups = data.groups || [];
    const all = groups.flatMap((g) => groupItems(g).map((w) => ({ w, name: g.name }))).sort((a, b) => a.w.localeCompare(b.w, 'et'));
    return all.map((x, i) => ({ key: `w${i}`, accept: [`${x.w} → ${x.name}`] }));
  },
  // the stored answer is the group's number
  answerText: (data, key, value) => (data.groups || [])[Number(value)]?.name || '',
  score: (data, get) => {
    const groups = data.groups || [];
    const all = groups.flatMap((g, gi) => groupItems(g).map((w) => ({ w, gi }))).sort((a, b) => a.w.localeCompare(b.w, 'et'));
    return all.map((x, i) => ({ key: `w${i}`, ok: get(`w${i}`) === String(x.gi) }));
  },
  Editor: ({ data, set }) => (
    <Rows label="Grupid" rows={data.groups || []} onChange={(groups) => set({ groups })} make={() => ({ name: '', words: '' })} addLabel="Lisa grupp" max={4}
      render={(row, patch) => (
        <>
          <input className="ed-input" placeholder="Grupi nimi" value={row.name} onChange={(e) => patch({ name: e.target.value })} />
          <textarea className="ed-input" rows={2} placeholder={row.lines ? 'üks lause reale' : 'sõnad komaga'} value={row.words} onChange={(e) => patch({ words: e.target.value })} />
        </>
      )} />
  ),
};

// ---------- word order ----------
// the phone's tap alternative to typing a whole sentence: a tapped word goes to the end of the answer, a used word
// tapped again leaves it; the answer stays the same plain sentence, still free to edit
function TapWords({ words, value, onChange }) {
  const written = String(value || '').split(/\s+/).filter(Boolean);
  const left = [...written];
  const used = words.map((w) => { const at = left.indexOf(w); if (at < 0) return false; left.splice(at, 1); return true; });
  const toggle = (w, on) => {
    if (!on) { onChange([...written, w].join(' ')); return; }
    const at = written.lastIndexOf(w);
    onChange(written.filter((_, n) => n !== at).join(' '));
  };
  return words.map((w, k) => <button type="button" key={k} className={`ws-chip ${used[k] ? 'is-used' : ''}`} aria-pressed={used[k]} onClick={() => toggle(w, used[k])}>{w}</button>);
}
const scramble = (sentence) => {
  const w = String(sentence || '').replace(/[.!?]$/, '').split(/\s+/).filter(Boolean);
  // deterministic shuffle so print and screen match: rotate by half, then reverse pairs
  const r = [...w.slice(Math.ceil(w.length / 2)), ...w.slice(0, Math.ceil(w.length / 2))];
  return r.length > 1 && r.join(' ') === w.join(' ') ? r.reverse() : r;
};
export const wordorder = {
  type: 'wordorder', label: 'Sõnajärg (moodusta lause)', group: 'Grammatika ja sõnavara', icon: 'ArrowDownUp', task: true, width: 'half', tone: 'sky',
  create: () => ({ title: 'Moodusta lause.', instruction: 'Pane sõnad õigesse järjekorda.', sentences: 'Ma ärkan tavaliselt kell seitse.\nÕhtul ma vaatan filmi.' }),
  View: ({ data, ctx }) => (
    <ol className="ws-order" start={(ctx.start || 0) + (ctx.numFrom ?? 1)}>
      {String(data.sentences || '').split('\n').filter((l) => l.trim()).map((s, i) => (
        <li key={i}>
          <div className="ws-chips" data-edit={`sentences#${i}`} title="Topeltklõps: muuda õiget lauset">{ctx.flow && ctx.interactive ? <TapWords words={scramble(s)} value={ctx.get(`${i}`)} onChange={(v) => ctx.set(`${i}`, v)} /> : scramble(s).map((w, k) => <span key={k} className="ws-chip">{w}</span>)}</div>
          <Line interactive={ctx.interactive} value={ctx.get(`${i}`)} onChange={(v) => ctx.set(`${i}`, v)} state={ctx.state(`${i}`)} width="100%" label={`Lause ${i + 1}`} />
        </li>
      ))}
    </ol>
  ),
  answers: (data) => String(data.sentences || '').split('\n').filter((l) => l.trim()).map((s, i) => ({ key: `${i}`, accept: [s.trim()] })),
  score: (data, get) => String(data.sentences || '').split('\n').filter((l) => l.trim()).map((s, i) => ({ key: `${i}`, ok: norm(get(`${i}`)) === norm(s) })),
  example: (data) => { const first = String(data.sentences || '').split('\n').find((l) => l.trim()); return first ? { 0: first.trim() } : {}; },
  Editor: ({ data, set }) => (
    <Area label="Õiged laused (iga rida eraldi)" rows={6} value={data.sentences} onChange={(v) => set({ sentences: v })} hint="Sõnad segatakse lehel automaatselt." />
  ),
};

export const extraBlocks = { dialogue, reading, listening, table, categorize, wordorder };
