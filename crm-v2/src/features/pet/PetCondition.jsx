import { BookOpenCheck, Check, Dumbbell, Utensils } from 'lucide-react';
import { CONDITIONS, changeMessage, conditionHint } from './petCondition.js';

const TODAY = [
  { key: 'harjuta', et: 'Harjuta', ru: 'практика', Icon: Dumbbell },
  { key: 'homework', et: 'Kodutöö', ru: 'домашка', Icon: BookOpenCheck },
  { key: 'words', et: 'Toida sõnadega', ru: 'покорми словами', Icon: Utensils },
];

/**
 * The pet's condition 1–5 under its room (petCondition.js): the bar „Seisund 4/5”, one hint forward, and three marks of
 * what was done today. A change since the last visit shows once: up with a flash, down without any reproach.
 */
export default function PetCondition({ name, condition, done = {}, change = '', readOnly = false }) {
  const { level } = condition;
  const hint = conditionHint(condition);
  const message = changeMessage(change, name);
  const label = CONDITIONS[level];
  return (
    <section className={`pet-cond is-${level}`} aria-label={`Seisund ${level}/5`}>
      {message ? (
        <p className={`pet-cond__news is-${change}`} role="status">
          <strong>{message.et}</strong> <small lang="ru">{message.ru}</small>
        </p>
      ) : null}
      <div className="pet-cond__head">
        <strong>Seisund {level}/5 · {label.et}</strong>
        <small lang="ru">{label.ru}</small>
      </div>
      <div className="pet-cond__bar" role="meter" aria-valuemin={1} aria-valuemax={5} aria-valuenow={level} aria-label={`Seisund ${level} viiest`}>
        {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= level ? 'is-on' : undefined} />)}
      </div>
      {readOnly ? null : <p className="pet-cond__hint">{hint.et} <small lang="ru">{hint.ru}</small></p>}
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
