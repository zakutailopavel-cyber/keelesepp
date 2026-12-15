import { useEffect, useState } from 'react';
import { revenuePlansService } from '../../services/firebase/revenuePlans.js';
import { studentsService } from '../../services/firebase/students.js';
import { payerIdOf } from '../finance/priceList.js';
import { usePriceList } from '../finance/usePriceList.js';
import BillingSettingsCard from './BillingSettingsCard.jsx';

// „Arveldus” with the price list (Hinnakiri 2027): loads the list in force and the other cards of the same parent
// account with their plans, so the card can say „hinnakirjast” and show the multi-course discount. Only the
// administrator and the bookkeeper get here (they may read every card and plan). The payer's cards are found the way
// the server finds them for an invoice: the cards whose linkedParentId is this card's parent account.
export default function BillingSettingsWithPricing({ student, plan, studentApi = studentsService, planApi = revenuePlansService, priceApi, ...props }) {
  const { priceList } = usePriceList(priceApi ? { api: priceApi } : {});
  const payerId = payerIdOf(student);
  const [payer, setPayer] = useState({ cards: [], plans: [] });
  useEffect(() => {
    let alive = true;
    Promise.resolve()
      .then(() => (payerId ? studentApi.listOwned(payerId) : []))
      .then(async (cards) => {
        const others = (cards || []).filter((card) => card.id !== student.id && String(card.linkedParentId || '').trim() === payerId);
        const plans = (await Promise.all(others.map((card) => planApi.get(card.id).catch(() => null)))).filter(Boolean);
        if (alive) setPayer({ cards: others, plans });
      })
      .catch(() => { if (alive) setPayer({ cards: [], plans: [] }); });
    return () => { alive = false; };
  }, [payerId, student.id, studentApi, planApi]);
  return <BillingSettingsCard student={student} plan={plan} priceList={priceList} payer={payer} {...props} />;
}
