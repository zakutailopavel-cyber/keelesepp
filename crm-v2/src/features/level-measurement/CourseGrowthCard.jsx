import { Card, LoadingState } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { levelMeasurementsService } from '../../services/firebase/levelMeasurements.js';
import { courseGrowth, decimal, growthTone, signed } from './levelMeasurement.js';
import './levelMeasurement.css';

/**
 * „Kas kursus õpetab?” (owner 2026-11-29, admin only): per course (subject + level) how many learners were measured,
 * the average algus / keskel / lõpp out of 20 and the average growth (last measurement − algus). Read only.
 */
export default function CourseGrowthCard({ service = levelMeasurementsService }) {
  const state = useAsyncData(() => service.listAll(), [service]);
  const rows = courseGrowth(state.data || []);
  return <Card className="lm-card">
    <div className="section-heading"><div><span className="eyebrow">Ainult administraatorile · tasememõõt</span><h2>Kas kursus õpetab?</h2></div><small>keskmised punktid / 20</small></div>
    {state.loading && !state.data ? <LoadingState label="Laen tasememõõte…" /> : null}
    {state.error ? <p className="form-hint" role="alert">Tasememõõte ei saanud laadida.</p> : null}
    {!state.loading && !state.error && !rows.length ? <p className="form-hint">Tasememõõte veel pole. Õpetaja paneb need õpilase kaardil („Õpilase pilt” → „Tasememõõt” → „Hinda”).</p> : null}
    {rows.length ? <div className="lm-growth-scroll"><table className="lm-growth">
      <thead><tr><th scope="col">Kursus</th><th scope="col">Mõõdetud</th><th scope="col">Algus</th><th scope="col">Keskel</th><th scope="col">Lõpp</th><th scope="col">Kasv</th></tr></thead>
      <tbody>{rows.map((row) => <tr key={row.course}>
        <th scope="row">{row.course}</th>
        <td>{row.measured}</td>
        <td>{decimal(row.algus)}</td>
        <td>{decimal(row.keskel)}</td>
        <td>{decimal(row.lopp)}</td>
        <td className={`is-${growthTone(row.growth)}`}>{Number.isFinite(row.growth) ? <>{signed(row.growth)} <small>({row.grown})</small></> : 'ootab'}</td>
      </tr>)}</tbody>
    </table></div> : null}
    <p className="lm-note">Kasv = õpilase viimane mõõt miinus tema algus, keskmine nende õpilaste peale, kellel on mõlemad (sulgudes nende arv). „Ootab” — teist mõõtu veel pole.</p>
  </Card>;
}
