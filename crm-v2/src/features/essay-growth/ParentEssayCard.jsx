import { useEffect, useMemo, useState } from 'react';
import { essayResultsService } from '../../services/firebase/essayResults.js';
import EssayGrowthCard from './EssayGrowthCard.jsx';
import { essayGrowthView } from './essayGrowthView.js';
import { nativeGrade } from './essayScore.js';

// „Kirjandi areng” in the family's cabinet: read-only, Estonian with a small Russian line, ONLY the results the admin
// released, and only for a child learning Estonian as a mother tongue. Nothing at all until something is released.
export default function ParentEssayCard({ records = [], service = essayResultsService }) {
  const ids = records.filter((r) => nativeGrade(r)).map((r) => r.id).filter(Boolean);
  const key = ids.join('|');
  const [state, setState] = useState({ key: '', items: [] });
  useEffect(() => {
    if (!key) return undefined;
    let alive = true;
    Promise.resolve().then(() => service.listReleased(key.split('|'))).then((items) => { if (alive) setState({ key, items: (items || []).filter((r) => r.released === true) }); })
      .catch(() => { if (alive) setState({ key, items: [] }); });
    return () => { alive = false; };
  }, [key, service]);
  const items = useMemo(() => (state.key === key ? state.items : []), [state, key]);
  const view = useMemo(() => essayGrowthView(items), [items]);
  if (!key || !view) return null;
  const newest = [...items].sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.releasedAt || '').localeCompare(String(a.releasedAt || '')))
    .find((r) => Array.isArray(r.goals));
  const goals = (newest?.goals || []).filter((g) => g && g.text).slice(0, 4).map((g, i) => ({ id: `${i}-${g.text}`, state: g.state, text: g.text }));
  return <EssayGrowthCard view={view} goals={goals} ru />;
}
