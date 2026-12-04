import { addDoc, collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { normalizeEntry } from '../../features/finance/firmDays.js';

// ownerFinanceEntries (owner 2026-12-04, „Firma kuu”): the owner's own income / cost / cash lines. The owner only
// (rules: superAdmin). A line is never deleted — „Eemalda” marks it void.
export const ownerFinanceEntriesService = {
  async listForMonth(month) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'ownerFinanceEntries'), where('month', '==', month)));
    return snapshot.docs.map((item) => normalizeEntry({ id: item.id, ...item.data() }));
  },
  async add(values, user) {
    const { db } = requireFirebaseClient();
    const entry = normalizeEntry(values);
    if (!entry.date || !entry.label || !entry.amountCents) throw new Error('Kuupäev, nimetus ja summa on vajalikud.');
    const data = { date: entry.date, month: entry.date.slice(0, 7), label: entry.label, amountCents: entry.amountCents, kind: entry.kind, method: entry.method, scope: entry.scope, void: false, createdAt: new Date().toISOString(), createdByUid: user.uid };
    const ref = await addDoc(collection(db, 'ownerFinanceEntries'), data);
    return normalizeEntry({ id: ref.id, ...data });
  },
  async remove(id, user) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'ownerFinanceEntries', id), { void: true, voidedAt: new Date().toISOString(), voidedByUid: user.uid });
  },
};
