import { useEffect, useState } from 'react';
import { financeApi } from '../../services/firebase/financeApi.js';
import { normalizePriceList } from './priceList.js';

// The price list in force (Hinnakiri 2027): accountingSettings/priceList through financeApi /price-list (administrator
// and bookkeeper). Until it arrives — and when it cannot be read — the owner's decided values stand (priceList.js
// DEFAULT_PRICE_LIST), the same ones the server prices invoices with when nothing is stored.
// → { priceList, saved, loading, error, reload }
export function usePriceList({ api = financeApi, enabled = true } = {}) {
  const [state, setState] = useState({ priceList: normalizePriceList(null), saved: false, loading: enabled, error: '' });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    Promise.resolve()
      .then(() => api.priceList())
      .then((result) => { if (alive) setState({ priceList: normalizePriceList(result?.priceList), saved: Boolean(result?.saved), updatedAt: result?.updatedAt || '', updatedByName: result?.updatedByName || '', loading: false, error: '' }); })
      .catch((error) => { if (alive) setState((current) => ({ ...current, loading: false, error: error?.message || 'Hinnakirja ei saanud lugeda.' })); });
    return () => { alive = false; };
  }, [api, enabled, turn]);
  return { ...state, reload: () => setTurn((value) => value + 1) };
}
