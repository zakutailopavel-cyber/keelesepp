import { collection, doc, writeBatch } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { scheduleService } from './schedule.js';

// „Lõpeta õpe” (features/students/leave): the calendar part and the staff activity lines. The money part runs on the
// server (financeApi /students/leave/settle), the logins through /accounts/status, the archive through students.
export const studentLeaveService = {
  // a weekly series gets the last day as its end (the old end stays on the entry for an undo, as „Lõpeta sari”);
  // a one-off lesson after the last day, or a series that starts later, becomes „Tühistatud”. Never a delete.
  // Repeating it changes nothing: an entry that already ends on or before the last day is left alone.
  async endScheduleEntry(action, lastDay, user, scheduleApi = scheduleService) {
    const entry = action?.entry;
    if (!entry?.id || !/^\d{4}-\d{2}-\d{2}$/.test(lastDay || '')) throw new Error('Kalendrikirjet ei saa lõpetada.');
    if (action.kind === 'end') {
      if (entry.endDate && entry.endDate <= lastDay) return { id: entry.id, changed: false };
      await scheduleApi.patch(entry.id, { endDate: lastDay, seriesEndedAt: new Date().toISOString(), seriesEndedBy: user?.displayName || user?.email || '', seriesEndedPreviousEndDate: entry.endDate || '', seriesEndedReason: 'Õppe lõpetamine' });
      return { id: entry.id, changed: true };
    }
    if (entry.status === 'Tühistatud') return { id: entry.id, changed: false };
    const { occurrenceDate: _date, occurrenceId: _id, ...current } = entry;
    await scheduleApi.cancel(entry.id, current);
    return { id: entry.id, changed: true };
  },
  // one staff line in activityLog (students.* — teachers may read it; amounts stay in the server's finance.* line)
  async log({ type, label, meta = {}, user }) {
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    const createdAt = new Date().toISOString();
    batch.set(doc(collection(db, 'activityLog')), {
      type, label: String(label).slice(0, 300), byUid: user?.uid || '', byName: user?.displayName || user?.email || 'Administraator', byRole: 'admin', createdAt, date: createdAt.slice(0, 10), meta,
    });
    await batch.commit();
  },
};
