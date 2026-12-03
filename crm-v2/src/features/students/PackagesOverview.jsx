import { Coins, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card, EmptyState, Input, LoadingState } from '../../components/ui/index.js';
import { invoicesService } from '../../services/firebase/invoices.js';
import { lessonTokensService } from '../../services/firebase/lessonTokens.js';
import { revenuePlansService } from '../../services/firebase/revenuePlans.js';
import { studentsService } from '../../services/firebase/students.js';
import { filterPackageRows, PACKAGE_STATUS, packageOverviewCounts, packageOverviewRows } from './packagesOverview.js';
import './packagesOverview.css';

const FILTERS = [['', 'Kõik', 'all'], ['low', 'Hakkab lõppema', 'low'], ['empty', 'Otsas', 'empty'], ['unpaid', 'Arve tasumata', 'unpaid']];

/** „Tunnipaketid” on Õpilased (owner 2026-12-03, mockup 1): every card on lesson packages and its lessons left. Admin only. */
export default function PackagesOverview({ students: studentsApi = studentsService, plans: plansApi = revenuePlansService, tokens = lessonTokensService, invoices: invoicesApi = invoicesService }) {
  const [data, setData] = useState({ loading: true, error: '', rows: [] });
  const [status, setStatus] = useState('');
  const [format, setFormat] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([
      studentsApi.list({ exhaustive: true, status: 'active' }),
      plansApi.list(),
      tokens.listCountedPackages(),
      tokens.listOwed(),
      invoicesApi.list().catch(() => []),
    ]).then(([students, plans, packages, owed, invoices]) => {
      if (alive) setData({ loading: false, error: '', rows: packageOverviewRows({ students: students.items || students, plans, packages, owed, invoices }) });
    }).catch((caught) => { if (alive) setData({ loading: false, error: caught.message || 'Pakette ei saanud lugeda.', rows: [] }); });
    return () => { alive = false; };
  }, [studentsApi, plansApi, tokens, invoicesApi]);

  const counts = packageOverviewCounts(data.rows);
  const visible = useMemo(() => filterPackageRows(data.rows, { status, format, query }), [data.rows, status, format, query]);

  return (
    <Card className="packages-overview">
      <div className="packages-overview__filters">
        <div className="search-field"><Search size={18} /><Input aria-label="Otsi õpilast või lapsevanemat" placeholder="Otsi õpilast või lapsevanemat…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <div className="packages-overview__chips" role="group" aria-label="Olek">
          {FILTERS.map(([id, label, countKey]) => <button key={id || 'all'} type="button" aria-pressed={status === id} className={status === id ? 'is-on' : ''} onClick={() => setStatus(id)}>{label} {counts[countKey]}</button>)}
        </div>
        <div className="packages-overview__chips" role="group" aria-label="Vorm">
          {[['', 'Kõik'], ['individual', 'Individuaalne'], ['group', 'Grupp']].map(([id, label]) => <button key={id || 'all'} type="button" aria-pressed={format === id} className={format === id ? 'is-on' : ''} onClick={() => setFormat(id)}>{label}</button>)}
        </div>
      </div>
      {data.error ? <p className="form-error" role="alert">{data.error}</p> : null}
      {data.loading ? <LoadingState label="Loen tunnipakette…" /> : !visible.length ? <EmptyState title={data.rows.length ? 'Selle filtriga pakette pole' : 'Tunnipaketiga õpilasi pole'} description="Tunnipakett: õpilase kaart → Finantsid → Arveldus." action={<Coins size={28} />} /> : (
        <div className="packages-overview__table" role="table" aria-label="Tunnipaketid">
          <div className="packages-overview__row packages-overview__head" role="row"><span>Lapsevanem</span><span>Õpilane</span><span>Pakett</span><span>Õpetaja</span><span>Tunnid</span><span>Olek</span><span /></div>
          {visible.map((row) => {
            const tone = PACKAGE_STATUS[row.status];
            const share = row.bought ? Math.max(0, Math.min(1, row.left / row.bought)) : 0;
            return (
              <div key={row.key} className="packages-overview__row" role="row">
                <span>{row.payer ? <><strong>{row.payer}</strong><small>maksja</small></> : <small>õpilane maksab ise</small>}</span>
                <span><Link to={`/students/${row.student.id}`}>{row.student.name}</Link></span>
                <span>{row.label}</span>
                <span>{row.teacher ? row.teacher.split(' ')[0] : '—'}</span>
                <span>
                  <strong>{row.left} / {row.bought} alles</strong>
                  <i className={`packages-overview__bar is-${row.status}`}><b style={{ width: `${Math.round(share * 100)}%` }} /></i>
                  <small>{row.used} kasutatud{row.owed ? ` · ${row.owed} tundi võlgu` : ''}{row.unpaid.length ? ` · arve ${row.unpaid.map((item) => item.num).filter(Boolean).join(', ')} ootab (${row.unpaid.reduce((sum, item) => sum + item.credits, 0)} tundi)` : ''}</small>
                </span>
                <span><Badge tone={tone.tone}>{tone.label}</Badge></span>
                <span>{row.status === 'empty' || row.status === 'low' ? <Link className="button button--secondary button--sm" to="/finance?view=prepare#tunnipaketid">Arve</Link> : <Link className="button button--ghost button--sm" to={`/students/${row.student.id}`}>Ava</Link>}</span>
              </div>
            );
          })}
        </div>
      )}
      <p className="form-hint">Näevad ainult administraatorid: lapsevanemad ja õpilased tunnijääki ei näe. „Hakkab lõppema” = alles kuni 2 tundi. Arved: Finantsid → Arvete koostamine → „Tunnipaketi arved”.</p>
    </Card>
  );
}
