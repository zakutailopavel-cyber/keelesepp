import { BellRing } from 'lucide-react';
import { useState } from 'react';
import { dailyReminderIcs, downloadIcs, REMINDER_FILE, REMINDER_TIMES, rememberReminderTime, savedReminderTime as saved } from './dailyReminder.js';

// „Tuleta mulle iga päev meelde”: downloads a daily repeating calendar event (dailyReminder.js) for the phone. Since
// 2026-11-09 it lives in „Seaded” and opens „Täna” (the event keeps its UID, so adding it again replaces the old one).
export default function DailyReminder({ download = downloadIcs }) {
  const [time, setTime] = useState(() => saved() || '19:00');
  const [added, setAdded] = useState(() => Boolean(saved()));
  const add = () => {
    download(REMINDER_FILE, dailyReminderIcs({ time, url: `${globalThis.location?.origin || ''}/student` }));
    rememberReminderTime(time);
    setAdded(true);
  };
  return <div className="vd-reminder">
    <BellRing size={16} aria-hidden="true" />
    <span>{added ? `Meeldetuletus on kalendris kell ${time}.` : 'Tuleta mulle iga päev meelde'}</span>
    <select aria-label="Meeldetuletuse kellaaeg" value={time} onChange={(event) => setTime(event.target.value)}>
      {REMINDER_TIMES.map((value) => <option key={value} value={value}>{value}</option>)}
    </select>
    <button type="button" className="vw-btn" onClick={add}>{added ? 'Lisa uuesti' : 'Lisa telefoni kalendrisse'}</button>
  </div>;
}
