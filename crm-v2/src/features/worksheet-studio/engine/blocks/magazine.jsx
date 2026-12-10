import { Line, Md } from '../ui.jsx';
import { norm, splitList } from '../schema.js';
import { Text, Area, Num, Rows } from '../../editor/fields.jsx';
import { WrittenMeta, useWrittenStyle } from '../writtenStyle.jsx';

// Blocks from the owner's Miro worksheet samples (2026-12-03, docs/TEXTBOOK_VISUAL_STYLE.md „Moodne”): an e-mail window,
// a personal form (Isikuankeet), the end-of-lesson summary with faces and marking the parts of a letter. Open tasks
// leave the judgement to the teacher; only the letter parts are scored.

const lines = (value) => String(value || '').split('\n').map((x) => x.trim()).filter(Boolean);
const wordCount = (value) => (String(value || '').trim() ? String(value).trim().split(/\s+/).length : 0);

export const email = {
  type: 'email', label: 'E-kiri (aken)', group: 'Kõne ja kirjutamine', icon: 'Mail', task: true, width: 'full', tone: 'white',
  create: () => ({ title: 'Kirjuta e-kiri sõbrale.', instruction: 'Kirjuta 6–8 lauset oma hobidest.', to: 'sober@näide.ee', subject: 'Minu hobid ja vaba aeg', studentSubject: false, greeting: 'Tere!', minWords: 50, maxWords: 90, lines: 7 }),
  answerKeys: (data) => [...(data.studentSubject ? ['subject'] : []), 'text'],
  View: ({ data, ctx }) => {
    const text = ctx.get('text') || '';
    const count = wordCount(text);
    const rows = Number(data.lines) || 7;
    const inRange = count >= (Number(data.minWords) || 0) && (!Number(data.maxWords) || count <= Number(data.maxWords));
    const written = useWrittenStyle() && (ctx.interactive || ctx.review);
    return (
      <div className="ws-mail">
        <div className="ws-mail-bar" aria-hidden="true"><i /><i /><i /></div>
        <div className="ws-mail-row"><span>Saaja:</span><b>{data.to}</b></div>
        <div className="ws-mail-row"><span>Teema:</span>{data.studentSubject
          ? <Line interactive={ctx.interactive} value={ctx.get('subject')} onChange={(v) => ctx.set('subject', v)} width="100%" label="Kirja teema" />
          : <b>{data.subject}</b>}</div>
        <div className="ws-mail-body">
          {data.greeting ? <p className="ws-mail-greeting">{data.greeting}</p> : null}
          <textarea className="ws-ruled" style={{ minHeight: `calc(7.4mm * ${rows})` }} readOnly={!ctx.interactive} tabIndex={ctx.interactive ? 0 : -1} value={text}
            onChange={(e) => ctx.set('text', e.target.value)} aria-label="Kirja tekst" spellCheck={false} />
        </div>
        <div className="ws-mail-foot">
          {written ? <WrittenMeta parts={[`${count} sõna`, Number(data.minWords) > 0 ? `eesmärk ${data.minWords}${Number(data.maxWords) ? `–${data.maxWords}` : '+'}` : '']} />
            : (ctx.interactive || ctx.review) && Number(data.minWords) > 0
            ? <span className={`ws-pill ${inRange ? 'ok' : 'warn'}`}>Sõnu: {count} / {data.minWords}{Number(data.maxWords) ? `–${data.maxWords}` : '+'}</span>
            : <span />}
          <span className="ws-mail-send" aria-hidden="true">Saada</span>
        </div>
      </div>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Text label="Saaja" value={data.to} onChange={(to) => set({ to })} />
      <label className="ed-check"><input type="checkbox" checked={!!data.studentSubject} onChange={(e) => set({ studentSubject: e.target.checked })} /> Teema kirjutab õpilane</label>
      {!data.studentSubject && <Text label="Teema" value={data.subject} onChange={(subject) => set({ subject })} />}
      <Text label="Pöördumine (valikuline)" value={data.greeting} onChange={(greeting) => set({ greeting })} />
      <div className="ed-row"><Num label="Min sõnu" value={data.minWords} min={0} max={400} onChange={(minWords) => set({ minWords })} /><Num label="Max sõnu" value={data.maxWords} min={0} max={600} onChange={(maxWords) => set({ maxWords })} /></div>
      <Num label="Ridu lehel" value={data.lines} max={20} onChange={(v) => set({ lines: v })} />
      <Num label="Soovituslik aeg, min (0 = pole)" value={data.minutes} min={0} max={240} onChange={(v) => set({ minutes: v })} />
    </>
  ),
};

export const ankeet = {
  type: 'ankeet', label: 'Ankeet (isikuandmed)', group: 'Kõne ja kirjutamine', icon: 'IdCard', task: true, width: 'half', tone: 'blue',
  create: () => ({ title: 'Täida ankeet.', instruction: 'Kirjuta enda andmed.', heading: 'ISIKUANKEET', fields: 'Eesnimi\nPerekonnanimi\nVanus\nElukoht\nKeeled\nHobid' }),
  answerKeys: (data) => lines(data.fields).map((_, i) => String(i)),
  View: ({ data, ctx }) => (
    <div className="ws-ankeet">
      {data.heading ? <div className="ws-ankeet-head">{data.heading}</div> : null}
      {lines(data.fields).map((field, i) => (
        <label key={i} className="ws-ankeet-row"><span><Md text={field} />:</span>
          <Line interactive={ctx.interactive} value={ctx.get(String(i))} onChange={(v) => ctx.set(String(i), v)} width="100%" label={field} /></label>
      ))}
    </div>
  ),
  Editor: ({ data, set }) => (
    <>
      <Text label="Pealkiri vormil" value={data.heading} onChange={(heading) => set({ heading })} />
      <Area label="Väljad (iga rida eraldi)" rows={7} value={data.fields} onChange={(fields) => set({ fields })} />
    </>
  ),
};

const FACES = [['good', '🙂', 'Hästi'], ['ok', '😐', 'Nii ja naa'], ['hard', '🙁', 'Raske']];

export const summary = {
  type: 'summary', label: 'Kokkuvõte (näod)', group: 'Kõne ja kirjutamine', icon: 'Smile', task: true, width: 'full', tone: 'sky',
  create: () => ({ title: 'Kokkuvõte', instruction: 'Kirjuta 3 asja, mida täna õppisid. Kuidas läks?', lines: 3, faces: true }),
  answerKeys: (data) => [...Array.from({ length: Number(data.lines) || 0 }, (_, i) => String(i)), ...(data.faces ? ['mood'] : [])],
  View: ({ data, ctx }) => (
    <div className={`ws-summary ${data.faces ? 'has-faces' : ''}`}>
      <ol className="ws-summary-lines">
        {Array.from({ length: Number(data.lines) || 0 }, (_, i) => (
          <li key={i}><Line interactive={ctx.interactive} value={ctx.get(String(i))} onChange={(v) => ctx.set(String(i), v)} width="100%" label={`Kokkuvõte ${i + 1}`} /></li>
        ))}
      </ol>
      {data.faces ? (
        <div className="ws-summary-faces" role="radiogroup" aria-label="Kuidas läks?">
          {FACES.map(([value, face, label]) => (
            <button key={value} type="button" role="radio" aria-checked={ctx.get('mood') === value} aria-label={label} title={label}
              className={ctx.get('mood') === value ? 'on' : ''} disabled={!ctx.interactive} onClick={() => ctx.set('mood', ctx.get('mood') === value ? '' : value)}>{face}</button>
          ))}
        </div>
      ) : null}
    </div>
  ),
  evidence: (data, get) => ({ mood: get('mood') || '' }),
  Editor: ({ data, set }) => (
    <>
      <Num label="Ridu" value={data.lines} min={0} max={8} onChange={(v) => set({ lines: v })} />
      <label className="ed-check"><input type="checkbox" checked={!!data.faces} onChange={(e) => set({ faces: e.target.checked })} /> Näod (🙂 😐 🙁)</label>
    </>
  ),
};

export const letterparts = {
  type: 'letterparts', label: 'Kirja osad (märgi)', group: 'Kõne ja kirjutamine', icon: 'ListChecks', task: true, width: 'full', tone: 'cream',
  create: () => ({
    title: 'Leia kirja osad.', instruction: 'Märgi iga lõigu juurde, mis osa see on.',
    labels: 'pöördumine, sissejuhatus, põhiosa, lõpetus, allkiri',
    rows: [
      { text: 'Tere, Mari!', part: 'pöördumine' },
      { text: 'Aitäh kirja eest! Mul on hea meel, et sul läheb hästi.', part: 'sissejuhatus' },
      { text: 'Vabal ajal käin ma trennis ja loen palju. Nädalavahetusel kohtun sõpradega.', part: 'põhiosa' },
      { text: 'Kirjuta varsti! Ootan sinu vastust.', part: 'lõpetus' },
      { text: 'Sinu Kärt', part: 'allkiri' },
    ],
  }),
  View: ({ data, ctx }) => {
    const labels = splitList(data.labels);
    return (
      <div className="ws-letterparts">
        <div className="ws-letterparts-bank">{labels.map((label) => <span key={label}>{label}</span>)}</div>
        <div className="ws-letterparts-letter">
          {(data.rows || []).map((row, i) => {
            const key = String(i);
            const state = ctx.state(key);
            return (
              <div key={i} className="ws-letterparts-row">
                <p><Md text={row.text} /></p>
                {ctx.interactive ? (
                  <select className={`ws-sel ${state ? 'is-' + state : ''}`} value={ctx.get(key) ?? ''} onChange={(e) => ctx.set(key, e.target.value)} aria-label={`Kirja osa ${i + 1}`}>
                    <option value="">–</option>{labels.map((label) => <option key={label} value={label}>{label}</option>)}
                  </select>
                ) : <span className={`ws-letterparts-answer ${state ? 'is-' + state : ''}`}>{ctx.get(key) || ''}</span>}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
  answers: (data) => (data.rows || []).map((row, i) => ({ key: String(i), accept: [row.part] })),
  score: (data, get) => (data.rows || []).map((row, i) => ({ key: String(i), ok: norm(get(String(i))) === norm(row.part) })),
  Editor: ({ data, set }) => (
    <>
      <Text label="Osade nimed (komaga)" value={data.labels} onChange={(labels) => set({ labels })} hint="Õpilane valib nende seast." />
      <Rows label="Kirja lõigud" rows={data.rows || []} onChange={(rows) => set({ rows })} make={() => ({ text: '', part: '' })} addLabel="Lisa lõik"
        render={(row, patch) => <><Area label="Tekst" rows={2} value={row.text} onChange={(text) => patch({ text })} /><Text label="Õige osa" value={row.part} onChange={(part) => patch({ part })} /></>} />
    </>
  ),
};

export const magazineBlocks = { email, ankeet, summary, letterparts };
