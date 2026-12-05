import { doc, getDoc, setDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { normalizeOwnerFinance } from '../../features/finance/firmMonth.js';

// ownerFinance/settings (owner 2026-12-04, „Firma kuu”): the owner's own cost lines, which teachers he pays in cash and
// the bank balance he typed in; for „Minu raha” his own monthly costs and his own money now. Rules: the owner (super admin e-mail) only — no admin, no accountant.
export const ownerFinanceService = {
  async get() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'ownerFinance', 'settings'));
    return normalizeOwnerFinance(snapshot.exists() ? snapshot.data() : {});
  },
  async save(values, user) {
    const { db } = requireFirebaseClient();
    const clean = normalizeOwnerFinance(values);
    const value = {
      extraCosts: clean.extraCosts,
      cashTeachers: clean.cashTeachers,
      ...(clean.bankBalanceCents === null ? {} : { bankBalanceCents: clean.bankBalanceCents, bankBalanceDate: clean.bankBalanceDate }),
      personalCosts: clean.personalCosts,
      ...(clean.personalBalanceCents === null ? {} : { personalBalanceCents: clean.personalBalanceCents, personalBalanceDate: clean.personalBalanceDate }),
      ...(clean.personalBankCents === null ? {} : { personalBankCents: clean.personalBankCents, personalBankDate: clean.personalBankDate }),
      ...(clean.personalCashCents === null ? {} : { personalCashCents: clean.personalCashCents }),
      updatedAt: new Date().toISOString(),
      updatedByUid: user.uid,
    };
    await setDoc(doc(db, 'ownerFinance', 'settings'), value);
    return normalizeOwnerFinance(value);
  },
};
