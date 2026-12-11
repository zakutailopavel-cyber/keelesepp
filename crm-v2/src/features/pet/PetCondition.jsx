import { BookOpenCheck, Check, Dumbbell, Utensils } from 'lucide-react';
import { CONDITIONS, LOW_CONDITION, MAX_CONDITION, changeMessage, conditionHint } from './petCondition.js';

const TODAY = [
  { key: 'harjuta', et: 'Harjuta', ru: 'практика', Icon: Dumbbell },
  { key: 'homework', et: 'Kodutöö', ru: 'домашка', Icon: BookOpenCheck },
  { key: 'words', et: 'Toida sõnadega', ru: 'покорми словами', Icon: Utensils },
];

/**
 * The pet's condition 1–9 under its room (petCondition.js): the bar „Seisund 7/9”, one hint forward (in a low state 1–4:
 * one clear way to help), and three marks of
 * what was done today. A change since the last visit shows once: up with a flash, down without any reproach.
 */
export default function PetCondition({ name, condition, done = {}, change = '', readOnly = false }) {
  const { level } = condition;
  const hint = conditionHint(condition);
  const message = changeMessage(change, name, level);
  const low = level <= LOW_CONDITION;
  const steps = Array.from({ length: MAX_CONDITION }, (_, i) => i + 1);
  const label = CONDITIONS[level];
  return (
    <section className={`pet-cond is-${level}${low ? ' is-low' : ''}`} aria-label={`Seisund ${level}/${MAX_CONDITION}`}>
      {message ? (
        <p className={`pet-cond__news is-${change}`} role="status">
          <strong>{message.et}</strong> <small lang="ru">{message.ru}</small>
        </p>
      ) : null}
      <div className="pet-cond__head">
        <strong>Seisund {level}/{MAX_CONDITION} · {label.et}</strong>
        <small lang="ru">{label.ru}</small>
      </div>
      <div className="pet-cond__bar" role="meter" aria-valuemin={1} aria-valuemax={MAX_CONDITION} aria-valuenow={level} aria-label={`Seisund ${level} üheksast`}>
        {steps.map((n) => <i key={n} className={n <= level ? 'is-on' : undefined} />)}
      </div>
      {readOnly ? null : <p className={`pet-cond__hint${low ? ' is-help' : ''}`}>{hint.et} <small lang="ru">{hint.ru}</small></p>}
      <ul className="pet-cond__today" aria-label="Täna">
        {TODAY.map(({ key, et, ru, Icon }) => (
          <li key={key} className={done[key] ? 'is-done' : undefined}>
            <span className="pet-cond__icon"><Icon size={18} aria-hidden="true" />{done[key] ? <Check className="pet-cond__tick" size={12} strokeWidth={3} aria-hidden="true" /> : null}</span>
            <span><b>{et}</b><small lang="ru">{ru}</small></span>
            <span className="sr-only">{done[key] ? 'täna tehtud' : 'täna veel tegemata'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
