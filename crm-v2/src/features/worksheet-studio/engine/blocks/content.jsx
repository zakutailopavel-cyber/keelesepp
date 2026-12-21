 
import { Photo, Md, Bulb, Speech } from '../ui.jsx';
import { splitList } from '../schema.js';
import { altText } from '../image.js';
import { Text, Area, ImagePick, Select, Rows } from '../../editor/fields.jsx';
import { FigureFlow } from '../FloatFigure.jsx';
import { frameClass, shapeAspect } from '../figureFloat.js';
import { FrameFields, TextFigureFields } from '../../editor/FigureFields.jsx';
import { NoticeScheme, SchemeField } from '../../../grammar-rules/NoticeScheme.jsx';
import { schemeRuleForNotice } from '../../../grammar-rules/sheetScheme.js';


// `data.instruction` (optional, owner 2026-12-21): a „Juhis” line at the top, drawn like a task's instruction, then
// the heading and the text — a main text the class works with in the tasks after it. A block without it looks as before.
const textHead = (data) => (data.instruction || data.heading ? (
  <>
    {data.instruction ? <p className="ws-text-instr"><Md text={data.instruction} /></p> : null}
    {data.heading ? <h4>{data.heading}</h4> : null}
  </>
) : null);

export const text = {
  type: 'text', label: 'Tekst / juhis', group: 'Kujundus', icon: 'Type', task: false, width: 'full', tone: 'white',
  create: () => ({ heading: '', text: 'Kirjuta siia selgitus või juhis.' }),
  // `data.figures` (optional, older: `data.figure`): pictures the text wraps around, each before paragraph `at` (figureFloat.js)
  View: ({ data, ctx }) => (
    <FigureFlow className="ws-textblock" heading={textHead(data)} paragraphs={String(data.text || '').split(/\n{2,}/)} data={data} patch={ctx?.patch || null} />
  ),
  Editor: ({ data, set }) => (
    <>
      <Text label="Juhis (algus, valikuline)" value={data.instruction} onChange={(v) => set({ instruction: v })} hint="nt „Loe teksti.”; *kaldkiri* tärnide vahel" />
      <Text label="Pealkiri (valikuline)" value={data.heading} onChange={(v) => set({ heading: v })} />
      <Area label="Tekst" rows={6} value={data.text} onChange={(v) => set({ text: v })} hint="*kaldkiri* tärnide vahel; tühi rida = uus lõik" />
      <TextFigureFields data={data} set={set} />
    </>
  ),
};

// „Põhitekst” (owner 2026-12-21: a main text beside a picture — instruction first, then the text the class works with):
// only a palette entry. It makes a plain `text` block (saveAs), half the sheet wide, with the instruction filled in, so
// everything that knows the text block (pictures in the text, the gates, the media bank) knows it too.
export const pohitekst = {
  ...text,
  type: 'pohitekst', saveAs: 'text', label: 'Põhitekst', group: 'Tekst ja heli', icon: 'FileText', width: 'half',
  create: () => ({ instruction: 'Loe teksti.', heading: 'Pealkiri', text: 'Kirjuta siia põhitekst.' }),
};

// a box for the teacher (its title starts „Õpetajale”, e.g. the kids' lesson plan): on the white sheet it keeps a blue
// edge so it never reads as a task (owner 2026-12-13)
export const teacherBox = (title) => /^\s*Õpetajale\b/i.test(String(title || ''));

export const notice = {
  type: 'notice', label: 'Märka! (näited)', group: 'Kujundus', icon: 'Lightbulb', task: false, width: 'half', tone: 'white',
  create: () => ({ title: 'Märka!', lines: 'Ma ärkan tavaliselt kell 7.\nMa söön lõunat päeval.' }),
  // the rule's scheme from the grammar catalogue next to the box (grammar-rules/sheetScheme.js): found at render time
  // from the box's own words, so nothing is stored; `data.schemeOff` hides it, `data.schemeRule` picks it by hand
  View: ({ data, ctx }) => {
    const rule = schemeRuleForNotice(data, { level: ctx?.level });
    const lines = String(data.lines || '').split('\n').filter(Boolean).map((l, i) => <div key={i}><Md text={l} /></div>);
    if (!rule) return <aside className={`ws-notice ${teacherBox(data.title) ? 'is-teacher' : ''}`}><b><Bulb />{data.title}</b>{lines}</aside>;
    return (
      <aside className={`ws-notice has-scheme ${teacherBox(data.title) ? 'is-teacher' : ''}`}>
        <div className="ws-notice__main"><b><Bulb />{data.title}</b>{lines}</div>
        <NoticeScheme rule={rule} print={Boolean(ctx?.print)} />
      </aside>
    );
  },
  Editor: ({ data, set, meta }) => (
    <>
      <Text label="Pealkiri" value={data.title} onChange={(v) => set({ title: v })} />
      <Area label="Näitelaused (iga rida eraldi)" rows={5} value={data.lines} onChange={(v) => set({ lines: v })} />
      <SchemeField data={data} set={set} level={meta?.level} />
    </>
  ),
};

export const tip = {
  type: 'tip', label: 'Vihje', group: 'Kujundus', icon: 'MessageCircle', task: false, width: 'half', tone: 'white',
  create: () => ({ title: 'Kasuta erinevaid ajamarkereid:', text: 'hommikul, päeval, õhtul, tavaliselt, enne, pärast.' }),
  View: ({ data }) => (
    <div className={`ws-tip ${teacherBox(data.title) ? 'is-teacher' : ''}`}><Speech /><div><b>{data.title}</b><br /><Md text={data.text} /></div></div>
  ),
  Editor: ({ data, set }) => (
    <>
      <Text label="Pealkiri" value={data.title} onChange={(v) => set({ title: v })} />
      <Area label="Tekst" value={data.text} onChange={(v) => set({ text: v })} />
    </>
  ),
};

export const image = {
  type: 'image', label: 'Foto / illustratsioon', group: 'Pildid', icon: 'Image', task: false, width: 'half', tone: 'white',
  create: () => ({ img: null, aspect: '4:3', caption: '', bubble: '' }),
  View: ({ data }) => (
    <figure className={`ws-figure ${frameClass(data)}`}>
      <Photo img={data.img} aspect={shapeAspect(data.shape, data.aspect)} alt={altText(data)}>
        {data.bubble && <div className="ws-bubble">{data.bubble}</div>}
      </Photo>
      {data.caption && <figcaption>{data.caption}</figcaption>}
    </figure>
  ),
  Editor: ({ data, set }) => (
    <>
      <ImagePick value={data.img} aspect={data.aspect} onChange={(img) => set({ img })} onAspect={(aspect) => set({ aspect })} />
      <Text label="Allkiri (valikuline)" value={data.caption} onChange={(v) => set({ caption: v })} />
      <Text label="Alt-tekst" value={data.alt} onChange={(v) => set({ alt: v })} placeholder={altText({ caption: data.caption }) || 'Mida pildil näha on?'}
        hint="Pildi kirjeldus ekraanilugejale. Tühjana kasutatakse allkirja." />
      <Text label="Jutumull (valikuline)" value={data.bubble} onChange={(v) => set({ bubble: v })} placeholder="Minu päev algab kell …" />
      <FrameFields value={data} set={set} />
    </>
  ),
};

// A vocabulary list given line by line with a dash before the translation („aus, ausa, ausat – честный”) is shown as a
// table: the word's forms in columns, then the translation. Any other list keeps the old flowing columns.
const VOCAB_DASH = /\s+[–—-]\s+/;
export const vocabRows = (words) => {
  const lines = String(words || '').split('\n').map((x) => x.trim()).filter(Boolean);
  if (!lines.length || !lines.some((l) => VOCAB_DASH.test(l))) return null;
  return lines.map((line) => {
    const m = line.match(VOCAB_DASH);
    const left = m ? line.slice(0, m.index) : line;
    const translation = m ? line.slice(m.index + m[0].length).trim() : '';
    return { forms: left.split(',').map((x) => x.trim()).filter(Boolean), translation };
  });
};
const vocabFormCount = (words) => Math.max(1, ...(vocabRows(words) || []).map((r) => r.forms.length));

export const vocab = {
  type: 'vocab', label: 'Sõnavara', group: 'Kujundus', icon: 'BookA', task: false, width: 'full', tone: 'cream',
  create: () => ({ title: 'Sõnavara', words: 'hommikul, päeval, õhtul, öösel, tavaliselt, enne, pärast', columns: '4' }),
  View: ({ data }) => (
    <div className="ws-vocab">
      <h4>{data.title}</h4>
      {vocabRows(data.words) ? (
        // „sõbralik, sõbraliku, sõbralikku – дружелюбный”: one line = one word, forms left to right, then the translation
        <table className="ws-vocab-rows">
          <tbody>
            {vocabRows(data.words).map((row, i) => (
              <tr key={i}>
                {row.forms.map((f, j) => <td key={j} className={j === 0 ? 'is-base' : ''}>{f}</td>)}
                {Array.from({ length: vocabFormCount(data.words) - row.forms.length }, (_, j) => <td key={`e${j}`} />)}
                <td className="ws-vocab-tr">{row.translation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="ws-vocab-cols" style={{ columns: Number(data.columns) || 4 }}>
          {splitList(data.words).map((w, i) => <div key={i}>{w}</div>)}
        </div>
      )}
    </div>
  ),
  Editor: ({ data, set }) => (
    <>
      <Text label="Pealkiri" value={data.title} onChange={(v) => set({ title: v })} />
      <Area label="Sõnad (komaga või iga rida eraldi; rida „vorm, vorm, vorm – tõlge” annab tabeli)" rows={5} value={data.words} onChange={(v) => set({ words: v })} />
      <Select label="Veerge" value={data.columns} onChange={(v) => set({ columns: v })} options={[['2', '2'], ['3', '3'], ['4', '4']]} />
    </>
  ),
};

// A mini picture dictionary: 3–5 small square pictures with the word under each (art/wordStrips.js puts it before the
// tasks that use the words). `hidden`: not in the block picker; the sheet builder adds it, a teacher can change or
// delete it.
export const wordstrip = {
  type: 'wordstrip', label: 'Sõnad piltidega', group: 'Pildid', icon: 'Images', task: false, width: 'full', tone: 'white', hidden: true,
  create: () => ({ artFor: 'words', items: [] }),
  View: ({ data }) => (
    <ul className="ws-wordstrip" aria-label="Sõnad piltidega">
      {(data.items || []).map((item) => (
        <li key={item.id || item.word}>
          <Photo img={item.img} aspect="1:1" alt={item.alt || item.word} />
          <span>{item.word}</span>
        </li>
      ))}
    </ul>
  ),
  Editor: ({ data, set }) => (
    <Rows label="Sõnad" rows={data.items || []} onChange={(items) => set({ items })} make={() => ({ word: '', img: null, alt: '' })} addLabel="Lisa sõna" max={5}
      render={(row, patch) => (
        <>
          <ImagePick label="" value={row.img} aspect="1:1" onChange={(img) => patch({ img })} allowAspect={false} word={row.word || ''} />
          <input className="ed-input" placeholder="Sõna" value={row.word} onChange={(e) => patch({ word: e.target.value, alt: e.target.value })} />
        </>
      )} />
  ),
};
