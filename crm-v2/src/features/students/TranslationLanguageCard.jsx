import { useState } from 'react';
import { Card } from '../../components/ui/index.js';
import {
  studentTranslationLanguage, TRANSLATION_LANGUAGE_HINT, TRANSLATION_LANGUAGE_LABEL, TRANSLATION_LANGUAGE_NATIVE, TRANSLATION_LANGUAGES,
} from '../curriculum/translationLanguage.js';
import { translationLanguageService } from '../../services/firebase/translationLanguage.js';
import './directions.css';

// „Tõlkekeel” (owner 2026-11-29, docs/TRANSLATION_LANGUAGE.md): the language of word translations on the learner's sheets.
// The same segmented control as „Vorm” in „Õppesuunad” (DirectionFormat.jsx, directions.css); saved at once.
export function TranslationLanguageSwitch({ name, value, onChange, disabled = false, labels = TRANSLATION_LANGUAGE_LABEL, legend = 'Tõlkekeel' }) {
  return <fieldset className="direction-format-switch" disabled={disabled}>
    <legend>{legend}</legend>
    <div role="radiogroup" aria-label={legend}>
      {TRANSLATION_LANGUAGES.map((code) => <label key={code} className={value === code ? 'is-active' : ''}>
        <input type="radio" name={name} value={code} checked={value === code} onChange={() => onChange(code)} />
        {labels[code]}
      </label>)}
    </div>
  </fieldset>;
}

function useLanguage(student, service, onChanged) {
  const [value, setValue] = useState(() => studentTranslationLanguage(student));
  const [state, setState] = useState({ busy: false, error: '', saved: false });
  const choose = async (code) => {
    if (code === value || state.busy) return;
    const before = value;
    setValue(code);
    setState({ busy: true, error: '', saved: false });
    try {
      await service.set(student.id, code);
      setState({ busy: false, error: '', saved: true });
      onChanged?.(code);
    } catch (error) {
      setValue(before);
      setState({ busy: false, error: error?.message || 'Ei salvestunud.', saved: false });
    }
  };
  return { value, state, choose };
}

/** Student card (teacher, admin): which language the learner's sheets translate words into. */
export default function TranslationLanguageCard({ student, canEdit = true, service = translationLanguageService, onChanged }) {
  const { value, state, choose } = useLanguage(student, service, onChanged);
  return (
    <Card aria-label="Tõlkekeel">
      <div className="section-heading"><div><span className="eyebrow">Töölehed</span><h2>Tõlkekeel</h2></div></div>
      <TranslationLanguageSwitch name={`translation-language-${student.id}`} value={value} onChange={choose} disabled={!canEdit || state.busy} legend="Sõnade tõlge" />
      <p className="form-hint">Sõnade tõlge tunni sõnakastides ja tõlkeülesanded. Kehtib uutele määratud lehtedele; alustatud lehed jäävad samaks.</p>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : state.saved ? <p className="form-hint" role="status">Salvestatud.</p> : null}
    </Card>
  );
}

/** The student's own cabinet („Kõik muu” → „Seaded”): the same choice, each language in its own name, the hint in it. */
export function StudentTranslationLanguage({ student, readOnly = false, service = translationLanguageService, onChanged }) {
  const { value, state, choose } = useLanguage(student, service, onChanged);
  const hint = TRANSLATION_LANGUAGE_HINT[value];
  return (
    <section className="sh-sections" aria-label="Seaded">
      <div className="sh-sections__head"><h2>Seaded</h2></div>
      <TranslationLanguageSwitch name={`my-translation-language-${student.id}`} value={value} onChange={choose} disabled={readOnly || state.busy} labels={TRANSLATION_LANGUAGE_NATIVE} />
      <p className="form-hint">Sõnade tõlge töölehtedel.{hint ? <span lang={value}> · {hint}</span> : null}</p>
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : state.saved ? <p className="form-hint" role="status">Salvestatud.</p> : null}
    </section>
  );
}
