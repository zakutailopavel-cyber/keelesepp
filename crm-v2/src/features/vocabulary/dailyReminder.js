// The daily reminder for „Päeva 5 minutit” (owner 2026-10-23): the student adds a repeating event to the calendar of
// his own phone — the phone reminds him every day at the time he chose and the event opens today's cards. Nothing is
// sent from the CRM and nothing about the student is in the file (only the page address).
import { localDate } from '../../utils/localDate.js';

export const REMINDER_TIMES = ['07:30', '12:00', '16:00', '18:00', '19:00', '20:00', '21:00'];
const pad = (value) => String(value).padStart(2, '0');
const stamp = (date) => `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;

export function dailyReminderIcs({ time = '19:00', url = '', today = localDate(), now = new Date() } = {}) {
  const [hours, minutes] = /^\d{2}:\d{2}$/.test(time) ? time.split(':') : ['19', '00'];
  const day = today.replaceAll('-', '');
  // a floating local time: the reminder stays at 19:00 wherever the phone is
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KeeleSepp//Paeva 5 minutit//ET', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:keelesepp-paeva-5-minutit-${hours}${minutes}@keelesepp`, `DTSTAMP:${stamp(now)}`,
    `DTSTART:${day}T${hours}${minutes}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    'SUMMARY:KeeleSepp: Täna', `DESCRIPTION:Ava „Täna” ja vajuta „Alusta tänast”: ${url}`, ...(url ? [`URL:${url}`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:KeeleSepp: Täna', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

// the browser's memory of the chosen time, and the download itself — shared by „Seaded” (DailyReminder.jsx) and the end
// of the day in „Harjuta” (owner 2026-11-28)
export const REMINDER_STORE = 'keelesepp.dailyReminder';
export const REMINDER_FILE = 'keelesepp-paeva-5-minutit.ics';
export function savedReminderTime() { try { return globalThis.localStorage?.getItem(REMINDER_STORE) || ''; } catch { return ''; } }
export function rememberReminderTime(time) { try { globalThis.localStorage?.setItem(REMINDER_STORE, time); } catch { /* private mode */ } }
export function downloadIcs(name, text) {
  const blob = new globalThis.Blob([text], { type: 'text/calendar;charset=utf-8' });
  const href = globalThis.URL.createObjectURL(blob);
  const link = Object.assign(globalThis.document.createElement('a'), { href, download: name });
  globalThis.document.body.append(link);
  link.click();
  link.remove();
  globalThis.setTimeout(() => globalThis.URL.revokeObjectURL(href), 1000);
}
