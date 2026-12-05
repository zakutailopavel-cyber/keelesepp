import { collection, doc, getDocs, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { isBankCategory } from '../../features/finance/bankLines.js';

// ownerBankLines (owner 2026-12-05, „Pank ise arvutab”): every line of the firm's and the owner's own LHV statement.
// The owner only (rules: superAdmin). A line is never deleted; only its category can be set by the owner.
const FIELDS = ['scope', 'date', 'month', 'amountCents', 'counterparty', 'account', 'description', 'reference', 'archiveId'];

export const ownerBankLinesService = {
  async list(scope) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'ownerBankLines'), where('scope', '==', scope)));
    return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  },
  // lines already worked out by newBankLines (id, scope, month); 400 per batch
  async addMany(lines, user) {
    const { db } = requireFirebaseClient();
    const importedAt = new Date().toISOString();
    for (let start = 0; start < lines.length; start += 400) {
      const batch = writeBatch(db);
      lines.slice(start, start + 400).forEach((line) => {
        const data = Object.fromEntries(FIELDS.map((key) => [key, line[key] ?? '']));
        batch.set(doc(db, 'ownerBankLines', line.id), { ...data, category: '', categoryBy: 'auto', importedAt, importedByUid: user.uid });
      });
      await batch.commit();
    }
    return lines.length;
  },
  async setCategory(id, category, user) {
    if (!isBankCategory(category)) throw new Error('Tundmatu kategooria.');
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'ownerBankLines', id), { category, categoryBy: 'owner', categorizedAt: new Date().toISOString(), categorizedByUid: user.uid });
  },
};
