// „Rakenda alates 1.01.2027” (finance/priceTransition.js): moves the ticked cards to the price list, one plan per
// transaction. Each transaction reads the plan again and writes only the fields of nextPlanFields():
//   - a plan that is already on the list is skipped (pressing the button twice writes nothing the second time);
//   - a plan somebody changed after the preview was loaded is skipped („muudetud vahepeal”), never overwritten;
//   - a missing plan is never created, nothing is ever deleted; the replaced price stays in priceHistory.
// Only an administrator (firestore.rules studentRevenuePlans). The activityLog entry carries no price.
import { collection, doc, runTransaction } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { normalizeRevenuePlan } from './revenuePlans.js';
import { normalizePriceList } from '../../features/finance/priceList.js';
import { isOnList, listTarget, nextPlanFields } from '../../features/finance/priceTransition.js';

const clean = (value) => String(value ?? '').trim();

export const RESULT_LABELS = {
  applied: 'rakendatud',
  already: 'juba hinnakirjas',
  changed: 'muudetud vahepeal — vaata üle ja proovi uuesti',
  missing: 'hind puudub — plaani ei loodud',
  skipped: 'ei rakendatud',
  error: 'viga',
};

export const priceTransitionService = {
  // rows: the previewed rows to apply (transitionRows), priceList: the list they were previewed with
  // → [{ studentId, studentName, status: 'applied' | 'already' | 'changed' | 'missing' | 'skipped' | 'error', message }]
  async apply({ rows = [], priceList = null } = {}, user) {
    if (!user?.roles?.includes('admin')) throw new Error('Ainult administraator saab hindu rakendada.');
    const list = normalizePriceList(priceList);
    const actor = { name: user.displayName || user.email || '', uid: user.uid };
    const { db } = requireFirebaseClient();
    const results = [];
    for (const row of rows) {
      const result = (status, message = RESULT_LABELS[status]) => results.push({ studentId: row.studentId, studentName: row.studentName, status, message });
      if (!row?.studentId || !row.applicable) { result('skipped'); continue; }
      try {
        const reference = doc(db, 'studentRevenuePlans', row.studentId);
        const status = await runTransaction(db, async (transaction) => {
          const snapshot = await transaction.get(reference);
          if (!snapshot.exists()) return 'missing';
          const plan = normalizeRevenuePlan(snapshot.id, snapshot.data());
          if (!plan.lessonPriceCents) return 'missing';
          if (isOnList(plan, listTarget(row.subjects, plan, list), list)) return 'already';
          if (clean(plan.updatedAt) !== clean(row.planUpdatedAt)) return 'changed';
          const updatedAt = new Date().toISOString();
          const fields = nextPlanFields(row, plan, list, actor, updatedAt);
          // mergeFields: only these fields are replaced, everything else in the plan stays as it is
          transaction.set(reference, fields, { mergeFields: Object.keys(fields) });
          transaction.set(doc(collection(db, 'activityLog')), {
            type: 'finance.revenue_plan_updated',
            label: `${row.studentName || 'Õpilane'}: hinnakiri rakendatud`,
            byUid: user.uid,
            byName: actor.name || 'Administraator',
            byRole: 'admin',
            createdAt: updatedAt,
            date: updatedAt.slice(0, 10),
            // no price, rate or terms here (the same rule as revenuePlansService.save)
            meta: { studentId: row.studentId, studentName: row.studentName || '', source: 'price_list_transition', priceListValidFrom: list.validFrom },
          });
          return 'applied';
        });
        result(status);
      } catch (error) {
        result('error', `viga: ${error?.message || 'salvestamine ebaõnnestus'}`);
      }
    }
    return results;
  },
};
