/* eslint-disable react-refresh/only-export-components -- block definitions are plain objects that carry View/Editor components */
import { Fragment } from 'react';
import { Photo, Line, Md, Clock } from '../ui.jsx';
import { gapWidth } from '../gapWidth.js';
import { norm, normFor, bankItems, splitList } from '../schema.js';
import { Text, Area, Select, ImagePick, Rows, SentenceInput } from '../../editor/fields.jsx';

// Task blocks: numbered cards with a title + instruction (drawn by the page), an answer area and scoring.
// ctx = { interactive, get(key), set(key, value), state(key) -> 'ok' | 'bad' | undefined }

// Same order on screen and on paper for a given block: shuffle seeded by the block id.
export function seededShuffle(list, seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = Math.abs(h) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------- gaps: "Ma ärkan [tavaliselt|hommikul] kell 7." ----------
const GAP = /\[([^\]]*)\]/g;
const gapParts = (s) => String(s || '').split(/(\[[^\]]*\])/g).map((p) => (p.startsWith('[') ? { gap: p.slice(1, -1).split('|').map((x) => x.trim()) } : { text: p }));

export const gaps = {
  type: 'gaps', label: 'Lüngad (+ sõnapank)', group: 'Grammatika ja sõnavara', icon: 'TextCursorInput', task: true, width: 'half', tone: 'blue',
  create: () => ({ title: 'Täienda laused.', instruction: 'Kasuta sobivat sõna.', bank: 'hommikul, päeval, õhtul', showBank: 'yes', sentences: 'Ma ärkan [hommikul] kell 7.\nMa söön lõunat [päeval].' }),
  View: ({ data, ctx, id }) => {
    const lines = String(data.sentences || '').split('\n').filter((l) => l.trim());
    const bank = bankItems(data);
    const keys = lines.flatMap((l, li) => gapParts(l).filter((p) => p.gap).map((_, gi) => `${li}.${gi}`));
    // on a phone: a tap on a bank word goes into the gap being typed in (the keyboard stays) or else the first empty one,
    // the next gap is ready after it; with no keyboard open none is opened, so the bank stays in sight
    const put = (w, event) => {
      if (!ctx.interactive) return;
      const typing = ctx.flow && event?.currentTarget?.closest?.('.ws-card')?.contains(globalThis.document?.activeElement) && globalThis.document.activeElement.matches?.('.ws-gapline');
      const chosen = keys.find((k) => k === ctx.focus?.[id]);
      const target = (chosen && (typing || !ctx.flow || !ctx.get(chosen)) ? chosen : '') || keys.find((k) => !ctx.get(k));
      if (!target) return;
      ctx.set(target, w);
      if (!ctx.flow) return;
      const next = keys.find((k) => k !== target && !ctx.get(k));
      ctx.setFocus(id, next);
      if (typing && next) event.currentTarget.closest('.ws-card').querySelectorAll('.ws-gapline')[keys.indexOf(next)]?.focus();
    };
    return (
      <>
        {data.showBank !== 'no' && bank.length > 0 && (
          <div className="ws-bank">{bank.map((w, i) => <span key={i} className={`ws-bank-w ${ctx.flow && keys.some((k) => ctx.get(k) === w) ? 'placed' : ''}`} role={ctx.interactive ? 'button' : undefined} tabIndex={ctx.interactive ? 0 : -1} onPointerDown={ctx.flow ? (e) => e.preventDefault() : undefined} onClick={(e) => put(w, e)} onKeyDown={(e) => e.key === 'Enter' && put(w, e)}>{w}</span>)}</div>
        )}
        <ol className="ws-gaps" start={(ctx.start || 0) + (ctx.numFrom ?? 1)}>
          {lines.map((l, li) => {
            let gi = -1;
            return (
              <li key={li} data-edit={`sentences#${li}`}>
                {gapParts(l).map((p, pi) => {
                  if (!p.gap) return <Fragment key={pi}><Md text={p.text} /></Fragment>;
                  gi += 1;
                  const key = `${li}.${gi}`;
                  return <Line key={pi} interactive={ctx.interactive} value={ctx.get(key)} onChange={(v) => ctx.set(key, v)} state={ctx.state(key)} onFocus={ctx.flow ? () => ctx.setFocus(id, key) : undefined} width={gapWidth(p.gap, '26mm')} label={`Lünk ${li + 1}`} className="ws-gapline" />;
                })}
              </li>
            );
          })}
        </ol>
      </>
    );
  },
  answers: (data) => String(data.sentences || '').split('\n').filter((l) => l.trim()).flatMap((l, li) => gapParts(l).filter((p) => p.gap).map((p, gi) => ({ key: `${li}.${gi}`, accept: p.gap }))),
  score: (data, get) => { const cmp = normFor(data); return gaps.answers(data).map(({ key, accept }) => ({ key, ok: accept.map(cmp).includes(cmp(get(key))) })); },
  // first sentence shown solved as an example ("Näide")
  example: (data) => Object.fromEntries(gaps.answers(data).filter(({ key }) => key.startsWith('0.')).map(({ key, accept }) => [key, accept[0]])),
  Editor: ({ data, set }) => (
    <>
      <Area label="Laused (lünk nurksulgudes)" rows={7} value={data.sentences} onChange={(v) => set({ sentences: v })} hint="Näide: Ma ärkan [tavaliselt|hommikul] kell 7. — mitu õiget vastust eralda |" />
      <Area label="Sõnapank" rows={2} value={data.bank} onChange={(v) => set({ bank: v })} hint="Sõnad komaga. Jäta tühjaks, kui panka pole vaja." />
      <Select label="Näita sõnapanka" value={data.showBank} onChange={(v) => set({ showBank: v })} options={[['yes', 'Jah'], ['no', 'Ei']]} />
    </>
  ),
};

// ---------- choice: options per question, correct marked with * ----------
const opts = (s) => String(s || '').split('\n').map((o) => o.trim()).filter(Boolean).map((o) => ({ text: o.replace(/^\*/, '').trim(), correct: o.startsWith('*') }));

export const choice = {
  type: 'choice', label: 'Valikvastused', group: 'Grammatika ja sõnavara', icon: 'ListChecks', task: true, width: 'half', tone: 'sky',
  create: () => ({ title: 'Vali õige vastus.', instruction: '', questions: [{ q: 'Mis kell sa ärkad?', options: '*Ma ärkan kell 7.\nMa ärkan kell 23.\nMa ärkan õhtul.' }] }),
  View: ({ data, ctx, id }) => (
    <ol className="ws-choice" start={(ctx.start || 0) + (ctx.numFrom ?? 1)}>
      {(data.questions || []).map((q, qi) => {
        const o = opts(q.options).map((opt, oi) => ({ ...opt, oi }));
        // options are mixed by default (the source often lists the right one first); the same order on screen and
        // on paper; `keepOrder` (inspector) shows them as written
        const shown = ctx.keepOrder ? o : seededShuffle(o, `${id}:${qi + (ctx.start || 0)}`);
        // the learner's copy (learnerSheet.js) has no marks: `multi` keeps the checkboxes of a several-answer question
        const multi = q.multi === true || o.filter((x) => x.correct).length > 1;
        return (
          <li key={qi}>
            <div className="ws-q"><Md text={q.q} /></div>
            <div className="ws-opts">
              {shown.map((opt) => {
                const oi = opt.oi;
                const key = `${qi}`;
                // the first option is index 0: `??`, not `||`, or picking it would show as nothing picked
                const cur = ctx.get(key) ?? (multi ? [] : '');
                const on = multi ? cur.includes(oi) : cur === oi;
                const toggle = () => ctx.set(key, multi ? (on ? cur.filter((x) => x !== oi) : [...cur, oi]) : oi);
                return (
                  <button type="button" key={oi} className={`ws-opt ${on ? 'on' : ''} ${ctx.state(key) && on ? 'is-' + ctx.state(key) : ''}`} aria-pressed={on} disabled={!ctx.interactive} onClick={toggle}>
                    <span className={multi ? 'ws-box' : 'ws-dot'} /><Md text={opt.text} />
                  </button>
                );
              })}
            </div>
          </li>
        );
      })}
    </ol>
  ),
  // the right answers as words (live lesson „Näita vastuseid”, the teacher's error list); several right ones joined by +
  answers: (data) => (data.questions || []).map((q, qi) => ({ key: `${qi}`, accept: [opts(q.options).filter((x) => x.correct).map((x) => x.text).join(' + ')] })).filter((a) => a.accept[0]),
  // the stored answer is the option's number (several: „0,2”): what the learner picked, in words
  answerText: (data, key, value) => {
    const o = opts(data.questions?.[Number(key)]?.options);
    return String(value ?? '').split(',').map((v) => (v.trim() === '' ? undefined : o[Number(v)]?.text)).filter(Boolean).join(' + ');
  },
  score: (data, get) => (data.questions || []).map((q, qi) => {
    const o = opts(q.options);
    const correct = o.map((x, i) => (x.correct ? i : -1)).filter((i) => i >= 0);
    const v = get(`${qi}`);
    // numeric sort: option 10 must not come before option 2
    const given = Array.isArray(v) ? [...v].sort((a, b) => a - b) : v === undefined || v === '' ? [] : [v];
    return { key: `${qi}`, ok: given.length === correct.length && given.every((g, i) => g === correct[i]) };
  }),
  example: (data) => {
    const correct = opts(data.questions?.[0]?.options).map((x, i) => (x.correct ? i : -1)).filter((i) => i >= 0);
    return correct.length ? { 0: correct.length > 1 ? correct : correct[0] } : {};
  },
  Editor: ({ data, set }) => (
    <Rows label="Küsimused" rows={data.questions || []} onChange={(questions) => set({ questions })} make={() => ({ q: '', options: '*\n' })} addLabel="Lisa küsimus"
      render={(row, patch) => (
        <>
          <input className="ed-input" placeholder="Küsimus" value={row.q} onChange={(e) => patch({ q: e.target.value })} />
          <textarea className="ed-input" rows={3} placeholder={'*õige vastus\nvale vastus'} value={row.options} onChange={(e) => patch({ options: e.target.value })} />
        </>
      )} />
  ),
};

// ---------- true / false ----------
export const truefalse = {
  type: 'truefalse', label: 'Õige / vale', group: 'Grammatika ja sõnavara', icon: 'CircleCheck', task: true, width: 'half', tone: 'green',
  create: () => ({ title: 'Õige või vale?', instruction: 'Märgi Õ või V.', statements: [{ text: 'Päeval on pime.', answer: 'false' }, { text: 'Hommikul ma ärkan.', answer: 'true' }] }),
  View: ({ data, ctx }) => (
    <div className="ws-tf">
      <div className="ws-tf-head"><span /><b>Õ</b><b>V</b></div>
      {(data.statements || []).map((s, i) => (
        <div className="ws-tf-row" key={i}>
          <span>{(ctx.start || 0) + i + (ctx.numFrom ?? 1)}. <span data-edit={`statements.${i}.text`}><Md text={s.text} /></span></span>
          {['true', 'false'].map((v) => (
            <button type="button" key={v} disabled={!ctx.interactive} className={`ws-tfbox ${ctx.get(`${i}`) === v ? 'on' : ''} ${ctx.get(`${i}`) === v && ctx.state(`${i}`) ? 'is-' + ctx.state(`${i}`) : ''}`} onClick={() => ctx.set(`${i}`, v)} aria-pressed={ctx.get(`${i}`) === v} aria-label={v === 'true' ? 'Õige' : 'Vale'} />
          ))}
        </div>
      ))}
    </div>
  ),
  answers: (data) => (data.statements || []).map((s, i) => ({ key: `${i}`, accept: [s.answer === 'true' ? 'Õige' : s.answer === 'false' ? 'Vale' : ''] })),
  answerText: (data, key, value) => ({ true: 'Õige', false: 'Vale' })[value] || '',
  score: (data, get) => (data.statements || []).map((s, i) => ({ key: `${i}`, ok: get(`${i}`) === s.answer })),
  example: (data) => (data.statements?.[0] ? { 0: data.statements[0].answer } : {}),
  Editor: ({ data, set }) => (
    <Rows label="Väited" rows={data.statements || []} onChange={(statements) => set({ statements })} make={() => ({ text: '', answer: 'true' })} addLabel="Lisa väide"
      render={(row, patch) => (
        <div className="ed-row">
          <SentenceInput value={row.text} placeholder="Väide" ariaLabel="Väide" onChange={(text) => patch({ text })} />
          <select className="ed-input small" value={row.answer} onChange={(e) => patch({ answer: e.target.value })}><option value="true">Õ</option><option value="false">V</option></select>
        </div>
      )} />
  ),
};

// a label of a native option cannot show the sheet's *emphasis*
export const plainText = (text) => String(text || '').replace(/\{\/?[a-z]+\}|[*~=]{1,3}|\{\{|\}\}/g, '').trim();

// ---------- match pairs (one-to-one) ----------
const rotate = (arr) => (arr.length > 2 ? [...arr.slice(2), ...arr.slice(0, 2)] : [...arr].reverse());
export const match = {
  type: 'match', label: 'Ühenda paarid', group: 'Grammatika ja sõnavara', icon: 'Link', task: true, width: 'half', tone: 'peach',
  create: () => ({ title: 'Ühenda.', instruction: 'Leia paar.', pairs: [{ left: 'hommikul', right: 'morning' }, { left: 'õhtul', right: 'evening' }, { left: 'öösel', right: 'night' }] }),
  // the questions are numbered, the answers lettered; the student writes the question's number in front of each answer
  // (owner 2026-10-21). Answers saved before that are letters per question (keys 0, 1, …) and still show and score so.
  View: ({ data, ctx }) => {
    const pairs = data.pairs || [];
    const right = rotate(pairs.map((p, i) => ({ text: p.right, i })));
    const letter = (k) => String.fromCharCode(65 + k);
    const legacy = pairs.some((_, i) => ctx.get(`${i}`));
    // on a phone the question list scrolls away: the option shows the number with its words (the value stays the number)
    const said = (value, text) => (ctx.flow ? `${value}. ${plainText(text)}` : undefined);
    const slot = (key, options, label, textOf = () => '') => (ctx.interactive ? (
      <select className={`ws-sel ${ctx.state(key) ? 'is-' + ctx.state(key) : ''}`} value={ctx.get(key) ?? ''} onChange={(e) => ctx.set(key, e.target.value)} aria-label={label}>
        <option value="">–</option>{options.map((value, n) => <option key={value} value={value} label={said(value, textOf(n))}>{value}</option>)}
      </select>
    ) : <span className={`ws-letterbox ${ctx.state(key) ? 'is-' + ctx.state(key) : ''}`}>{ctx.get(key) || ''}</span>);
    if (legacy) {
      return (
        <div className="ws-match is-legacy">
          <ol>{pairs.map((p, i) => <li key={i}>{slot(`${i}`, right.map((_, k) => letter(k)), `Paar ${i + 1}`, (n) => right[n].text)}<span><Md text={p.left} /></span></li>)}</ol>
          <ul>{right.map((r, k) => <li key={k}><b>{letter(k)}.</b> <Md text={r.text} /></li>)}</ul>
        </div>
      );
    }
    const numbers = pairs.map((_, i) => String(i + 1));
    return (
      <div className="ws-match">
        {ctx.interactive ? <div className="ws-hint">Kirjuta iga vastuse ette sobiva küsimuse number.</div> : null}
        <ol>{pairs.map((p, i) => <li key={i}><Md text={p.left} /></li>)}</ol>
        <ul>{right.map((r, k) => <li key={k}>{slot(`r${k}`, numbers, `Vastus ${letter(k)}`, (n) => pairs[n].left)}<span><b>{letter(k)}.</b> <Md text={r.text} /></span></li>)}</ul>
      </div>
    );
  },
  answers: (data) => {
    const pairs = data.pairs || [];
    const right = rotate(pairs.map((p, i) => ({ i })));
    return right.map((r, k) => ({ key: `r${k}`, accept: [`${r.i + 1}`] }));
  },
  // the answers are question numbers (older sheets: letters): both sides of the error list in words
  answerText: (data, key, value) => {
    const pairs = data.pairs || [];
    return /^r\d+$/.test(key) ? pairs[Number(value) - 1]?.left || '' : rotate(pairs.map((p) => p.right))[String(value).charCodeAt(0) - 65] || '';
  },
  expectedText: (data, key) => {
    const pairs = data.pairs || [];
    if (/^r\d+$/.test(key)) return pairs[rotate(pairs.map((p, i) => i))[Number(key.slice(1))]]?.left || '';
    return pairs[Number(key)]?.right || '';
  },
  score: (data, get) => {
    const pairs = data.pairs || [];
    const right = rotate(pairs.map((p, i) => ({ i })));
    if (pairs.some((_, i) => get(`${i}`))) return pairs.map((_, i) => ({ key: `${i}`, ok: get(`${i}`) === String.fromCharCode(65 + right.findIndex((r) => r.i === i)) }));
    return right.map((r, k) => ({ key: `r${k}`, ok: get(`r${k}`) === String(r.i + 1) }));
  },
  Editor: ({ data, set }) => (
    <Rows label="Paarid (paremad segatakse automaatselt)" rows={data.pairs || []} onChange={(pairs) => set({ pairs })} make={() => ({ left: '', right: '' })} addLabel="Lisa paar"
      render={(row, patch) => (
        <div className="ed-row">
          <input className="ed-input" placeholder="Vasak" value={row.left} onChange={(e) => patch({ left: e.target.value })} />
          <input className="ed-input" placeholder="Parem" value={row.right} onChange={(e) => patch({ right: e.target.value })} />
        </div>
      )} />
  ),
};

// ---------- many-to-many (open, teacher reviews) ----------
export const manymatch = {
  type: 'manymatch', label: 'Seosta (mitu vastust)', group: 'Grammatika ja sõnavara', icon: 'Shuffle', task: true, width: 'half', tone: 'green',
  create: () => ({ title: 'Millal sa teed neid tegevusi?', instruction: 'Ühenda tegevus sobiva ajaga. Mõned tegevused võivad sobida mitmesse aega.', left: 'ärkan\nsöön lõunat\nlähen magama', right: 'hommikul\npäeval\nõhtul' }),
  View: ({ data, ctx, id }) => {
    const L = String(data.left || '').split('\n').filter(Boolean);
    const R = String(data.right || '').split('\n').filter(Boolean);
    const active = ctx.focus?.[id];
    return (
      <div className="ws-many">
        {ctx.interactive && <div className="ws-hint">Klõpsa tegevusel, siis sobival ajal.</div>}
        <ol>{L.map((l, i) => (
          <li key={i} className={`${ctx.interactive ? 'pick' : ''} ${active === `${i}` ? 'sel' : ''}`} onClick={() => ctx.interactive && ctx.setFocus(id, `${i}`)}>
            {l}{(ctx.get(`${i}`) || []).length > 0 && <span className="ws-tags">{ctx.get(`${i}`).join(', ')}</span>}
          </li>
        ))}</ol>
        <ul>{R.map((r, k) => (
          <li key={k} className={ctx.interactive ? 'pick' : ''} onClick={() => {
            if (!ctx.interactive || active === undefined) return;
            const cur = ctx.get(active) || [];
            ctx.set(active, cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r]);
          }}>{r}</li>
        ))}</ul>
      </div>
    );
  },
  score: null, // several answers are acceptable: reviewed by the teacher
  Editor: ({ data, set }) => (
    <>
      <Area label="Vasak veerg (iga rida eraldi)" rows={6} value={data.left} onChange={(v) => set({ left: v })} />
      <Area label="Parem veerg (iga rida eraldi)" rows={6} value={data.right} onChange={(v) => set({ right: v })} />
    </>
  ),
};

// ---------- pictures: order / label / show ----------
export const pictures = {
  type: 'pictures', label: 'Pildid (järjekord / sildid)', group: 'Pildid', icon: 'LayoutGrid', task: true, width: 'half', tone: 'peach',
  create: () => ({ title: 'Pane pildid õigesse järjekorda.', instruction: 'Kirjuta numbrid piltide alla.', mode: 'order', columns: '4', aspect: '4:3', items: [{ img: null, caption: 'Ärkan.', answer: '1' }, { img: null, caption: 'Söön hommikusööki.', answer: '2' }] }),
  View: ({ data, ctx }) => (
    <div className="ws-pics" style={{ gridTemplateColumns: `repeat(${Number(data.columns) || 4}, 1fr)` }}>
      {(data.items || []).map((it, i) => (
        <div className="ws-pic" key={i}>
          <Photo img={it.img} aspect={data.aspect} alt={it.caption}>
            {data.mode === 'order' && (
              <input className={`ws-circ ${ctx.state(`${i}`) ? 'is-' + ctx.state(`${i}`) : ''}`} inputMode="numeric" maxLength={2} readOnly={!ctx.interactive} tabIndex={ctx.interactive ? 0 : -1}
                value={ctx.get(`${i}`) || ''} onChange={(e) => ctx.set(`${i}`, e.target.value.replace(/\D/g, ''))} aria-label={`Number: ${it.caption}`} />
            )}
          </Photo>
          {data.mode === 'label'
            ? <Line interactive={ctx.interactive} value={ctx.get(`${i}`)} onChange={(v) => ctx.set(`${i}`, v)} state={ctx.state(`${i}`)} width="100%" label={`Silt ${i + 1}`} />
            : it.caption && <div className="ws-cap">{it.caption}</div>}
        </div>
      ))}
    </div>
  ),
  score: (data, get) => (data.items || []).map((it, i) => (it.answer ? { key: `${i}`, ok: splitList(String(it.answer).replace(/\|/g, ',')).map(norm).includes(norm(get(`${i}`))) } : null)).filter(Boolean),
  Editor: ({ data, set }) => (
    <>
      <Select label="Ülesande tüüp" value={data.mode} onChange={(v) => set({ mode: v })} options={[['order', 'Järjekord (numbrid pildil)'], ['label', 'Kirjuta sõna pildi alla'], ['show', 'Ainult pildid']]} />
      <div className="ed-row">
        <Select label="Veerge" value={data.columns} onChange={(v) => set({ columns: v })} options={[['2', '2'], ['3', '3'], ['4', '4']]} />
        <Select label="Kuvasuhe" value={data.aspect} onChange={(v) => set({ aspect: v })} options={[['4:3', '4:3'], ['1:1', '1:1'], ['3:2', '3:2'], ['3:4', '3:4']]} />
      </div>
      <Rows label="Pildid" rows={data.items || []} onChange={(items) => set({ items })} make={() => ({ img: null, caption: '', answer: '' })} addLabel="Lisa pilt" max={12}
        render={(row, patch) => (
          <>
            <ImagePick label="" value={row.img} aspect={data.aspect} onChange={(img) => patch({ img })} allowAspect={false} word={row.caption || row.answer || ''} />
            <input className="ed-input" placeholder="Allkiri" value={row.caption} onChange={(e) => patch({ caption: e.target.value })} />
            <input className="ed-input" placeholder={data.mode === 'order' ? 'Õige number' : 'Õige sõna (mitu: a|b)'} value={row.answer} onChange={(e) => patch({ answer: e.target.value })} />
          </>
        )} />
    </>
  ),
};

// ---------- clock ----------
const EST = ['kaksteist', 'üks', 'kaks', 'kolm', 'neli', 'viis', 'kuus', 'seitse', 'kaheksa', 'üheksa', 'kümme', 'üksteist', 'kaksteist'];
export function clockAccept(t, extra = '') {
  const [h, m] = t.split(':').map(Number);
  const h12 = h % 12 || 12;
  const base = [t, `${h}:${String(m).padStart(2, '0')}`, `${h}.${String(m).padStart(2, '0')}`, `${h12}.${String(m).padStart(2, '0')}`, `${h12 + 12 === 24 ? 12 : h12 + 12}.${String(m).padStart(2, '0')}`];
  if (m === 0) base.push(String(h12), EST[h12], `kell on ${EST[h12]}`, `kell ${EST[h12]}`);
  if (m === 30) base.push(`pool ${EST[(h12 % 12) + 1]}`, `kell on pool ${EST[(h12 % 12) + 1]}`);
  return [...base, ...splitList(String(extra).replace(/\|/g, ','))];
}
export const clock = {
  type: 'clock', label: 'Kell (mis kell on?)', group: 'Teemad', icon: 'Clock', task: true, width: 'half', tone: 'blue',
  create: () => ({ title: 'Mis kell on?', instruction: 'Kirjuta, mis kell on. Kasuta fraasi *Kell on …*', columns: '3', items: [{ time: '07:00', extra: '' }, { time: '08:30', extra: '' }, { time: '12:00', extra: '' }] }),
  View: ({ data, ctx }) => (
    <div className="ws-clocks" style={{ gridTemplateColumns: `repeat(${Number(data.columns) || 3}, 1fr)` }}>
      {(data.items || []).map((it, i) => (
        <div className="ws-clockitem" key={i}>
          <Clock time={it.time} />
          <div className="ws-clockrow"><b>{i + 1}.</b><Line interactive={ctx.interactive} value={ctx.get(`${i}`)} onChange={(v) => ctx.set(`${i}`, v)} state={ctx.state(`${i}`)} width="100%" label={`Kell ${i + 1}`} /></div>
        </div>
      ))}
    </div>
  ),
  answers: (data) => (data.items || []).map((it, i) => ({ key: `${i}`, accept: [`Kell on ${clockAccept(it.time)[0]}`] })),
  score: (data, get) => (data.items || []).map((it, i) => {
    const acc = clockAccept(it.time, it.extra).map(norm);
    const v = norm(get(`${i}`));
    return { key: `${i}`, ok: !!v && (acc.includes(v) || acc.includes(v.replace(/^kell on /, '')) || acc.includes(v.replace(/^kell /, ''))) };
  }),
  example: (data) => (data.items?.[0] ? { 0: `Kell on ${clockAccept(data.items[0].time)[0]}.` } : {}),
  Editor: ({ data, set }) => (
    <>
      <Select label="Veerge" value={data.columns} onChange={(v) => set({ columns: v })} options={[['2', '2'], ['3', '3'], ['4', '4'], ['6', '6']]} />
      <Rows label="Kellad" rows={data.items || []} onChange={(items) => set({ items })} make={() => ({ time: '09:00', extra: '' })} addLabel="Lisa kell" max={12}
        render={(row, patch) => (
          <div className="ed-row">
            <input className="ed-input small" type="time" value={row.time} onChange={(e) => patch({ time: e.target.value })} />
            <input className="ed-input" placeholder="Lisavastused (a|b)" value={row.extra} onChange={(e) => patch({ extra: e.target.value })} />
          </div>
        )} />
    </>
  ),
};

export const taskBlocks = { gaps, choice, truefalse, match, manymatch, pictures, clock };
export { GAP };
