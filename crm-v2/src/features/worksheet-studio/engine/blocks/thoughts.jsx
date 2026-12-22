/* eslint-disable react-refresh/only-export-components -- block definitions are plain objects that carry View/Editor components */
import { Line, Md } from '../ui.jsx';
import { Text, Select, Rows } from '../../editor/fields.jsx';

// „Mõttemullid” (owner 2026-12-22): a character's ideas as thought clouds (or speech bubbles) stacked beside a
// half-width picture — „Loe mõttemullid ja aita Martinil otsustada, mida täna teha.” Each bubble's tail points
// towards the picture (`side`: left = the picture stands left of the block). A bubble can be left for the learner:
// `write: true` turns it into a writing line (its text, if any, is the sentence start), answered like any open task.

export const THOUGHT_STYLES = [['thought', 'Mõttemull (pilv)'], ['speech', 'Jutumull']];
export const THOUGHT_SIDES = [['left', 'Pilt on vasakul (saba vasakule)'], ['right', 'Pilt on paremal (saba paremale)']];
export const MIN_BUBBLES = 2;
export const MAX_BUBBLES = 6;

const LETTERS = 'ABCDEF';
export const thoughtBubbles = (data) => (Array.isArray(data?.bubbles) ? data.bubbles : []).slice(0, MAX_BUBBLES);
// the answer key of a writing bubble is its place in the list
const writeKeys = (data) => thoughtBubbles(data).map((b, i) => (b?.write ? String(i) : null)).filter(Boolean);

function BubbleTools({ data, index, patch }) {
  const bubbles = thoughtBubbles(data);
  const bubble = bubbles[index] || {};
  const change = (next) => patch({ bubbles: next });
  const stop = (e) => e.stopPropagation();
  return (
    <span className="ws-thought-tools" data-noedit="" onPointerDown={stop} onDoubleClick={stop}>
      <button type="button" aria-pressed={Boolean(bubble.write)} title={bubble.write ? 'Mull on õpilase kirjutada — tee tekstiks' : 'Jäta see mull õpilasele kirjutada'}
        onClick={(e) => { stop(e); change(bubbles.map((b, i) => (i === index ? { ...b, write: !b.write } : b))); }}>{bubble.write ? 'Tekst' : '✎'}</button>
      {bubbles.length > MIN_BUBBLES ? (
        <button type="button" aria-label={`Kustuta mull ${index + 1}`} title="Kustuta mull"
          onClick={(e) => { stop(e); change(bubbles.filter((_, i) => i !== index)); }}>×</button>
      ) : null}
    </span>
  );
}

export const thoughts = {
  type: 'thoughts', label: 'Mõttemullid', group: 'Teemad', icon: 'MessageCircle', task: true, width: 'half', tone: 'white',
  create: () => ({
    title: 'Mida Martin täna teeb?',
    instruction: 'Loe mõttemullid ja aita Martinil otsustada, mida täna teha.',
    who: 'Martin', side: 'left', style: 'thought', letters: true,
    bubbles: [
      { text: 'Võib-olla lähen pärast kooli trenni.' },
      { text: 'Ma võiksin sõbraga kinno minna.' },
      { text: 'Aga homme on kontrolltöö, pean õppima.' },
    ],
  }),
  answerKeys: (data) => writeKeys(data),
  View: ({ data, ctx }) => {
    const bubbles = thoughtBubbles(data);
    const style = data.style === 'speech' ? 'speech' : 'thought';
    const side = data.side === 'right' ? 'right' : 'left';
    const letters = data.letters !== false && bubbles.length > 1;
    return (
      <div className={`ws-thoughts is-${style} tail-${side}`}>
        {data.who ? <div className="ws-thoughts-who" data-edit="who">{data.who}</div> : null}
        <ol className="ws-thoughts-list">
          {bubbles.map((bubble, i) => (
            <li key={i} className={`ws-thought${bubble.write ? ' is-write' : ''}`}>
              {letters ? <span className="ws-thought-mark" aria-hidden="true">{LETTERS[i]}</span> : null}
              <div className="ws-thought-body">
                {bubble.text ? <span className="ws-thought-text" data-edit={`bubbles.${i}.text`}><Md text={bubble.text} /></span> : null}
                {bubble.write ? (
                  <Line interactive={ctx.interactive} value={ctx.get(String(i))} onChange={(v) => ctx.set(String(i), v)} state={ctx.state(String(i))}
                    width="100%" label={`${data.who || 'Mõttemull'} ${letters ? LETTERS[i] : i + 1}`} />
                ) : null}
              </div>
              {ctx.patch ? <BubbleTools data={data} index={i} patch={ctx.patch} /> : null}
              <span className="ws-thought-tail" aria-hidden="true"><i /><i /></span>
            </li>
          ))}
        </ol>
      </div>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <div className="ed-row">
        <Text label="Kes mõtleb / räägib" value={data.who} onChange={(who) => set({ who })} placeholder="Martin" />
        <Select label="Mulli kuju" value={data.style === 'speech' ? 'speech' : 'thought'} onChange={(style) => set({ style })} options={THOUGHT_STYLES} />
      </div>
      <Select label="Kuhu saba näitab" value={data.side === 'right' ? 'right' : 'left'} onChange={(side) => set({ side })} options={THOUGHT_SIDES} />
      <label className="ed-check"><input type="checkbox" checked={data.letters !== false} onChange={(e) => set({ letters: e.target.checked })} /> Tähed mullide ees (A, B, C …)</label>
      <Rows label={`Mullid (${MIN_BUBBLES}–${MAX_BUBBLES})`} rows={thoughtBubbles(data)} max={MAX_BUBBLES} addLabel="Lisa mull" make={() => ({ text: '', write: false })}
        onChange={(rows) => set({ bubbles: rows.length >= MIN_BUBBLES ? rows : [...rows, ...Array.from({ length: MIN_BUBBLES - rows.length }, () => ({ text: '', write: false }))] })}
        render={(row, patch) => (
          <>
            <input className="ed-input" placeholder={row.write ? 'Lause algus (valikuline): Ma arvan, et …' : 'Mõte: Võib-olla lähen trenni.'} value={row.text || ''} onChange={(e) => patch({ text: e.target.value })} aria-label="Mulli tekst" />
            <label className="ed-check"><input type="checkbox" checked={Boolean(row.write)} onChange={(e) => patch({ write: e.target.checked })} /> Õpilane kirjutab (tühi rida mullis)</label>
          </>
        )} />
      <span className="ed-hint">Pane plokk poole laiusega pildi kõrvale. Lehel: topeltklõps mullil muudab teksti, „✎” jätab mulli õpilasele, „×” kustutab.</span>
    </>
  ),
};

export const thoughtBlocks = { thoughts };
