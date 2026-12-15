import { ArrowLeft, BarChart3, CalendarClock, CreditCard, FileDigit, Landmark, Mail, ScrollText, Tags, TrendingUp } from 'lucide-react';
import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import LinkpaySettings from '../payments/LinkpaySettings.jsx';
import PriceListSettings from './PriceListSettings.jsx';
import { PriceTransitionSection } from './PriceTransitionPanel.jsx';
import FinancePage from './FinancePage.jsx';
import FieSettings from './fie/FieSettings.jsx';
import { useIsOwner } from './fie/useIsOwner.js';
import { normalizeFinanceSettingsSection } from './financeSettingsNavigation.js';
import './financeSettings.css';

const sections = [
  { id: 'tuluprognoos', label: 'Arveldusreeglid', description: 'Õpilaste hinnad ja tuluprognoos', icon: BarChart3 },
  { id: 'perioodid', label: 'Perioodid', description: 'Kuu kontroll ja sulgemine', icon: CalendarClock },
  { id: 'numeratsioon', label: 'Numeratsioon', description: 'Arvenumbrite kontroll', icon: FileDigit },
  { id: 'ekirjad', label: 'E-kirjad', description: 'Saatmine ja tarneolek', icon: Mail },
  { id: 'kaardimaksed', label: 'Kaardimaksed', description: 'LHV LinkPay makselingid', icon: CreditCard },
  { id: 'audit', label: 'Audit', description: 'Muutmatu finantsajalugu', icon: ScrollText },
];
// „Hinnakiri” (owner 2026-12-13): the school's rates and the multi-course discount — only an administrator sees it
const priceListSection = { id: 'hinnakiri', label: 'Hinnakiri', description: 'Tunnihinnad ja mitme kursuse soodustus', icon: Tags };
// „Üleminek” (owner 2026-12-13): every card's present price → the list price, applied by the administrator's own press
const transitionSection = { id: 'uleminek', label: 'Üleminek', description: 'Uued hinnad hinnakirja algusest', icon: TrendingUp };
// the owner's own FIE (owner 2026-11-09): only the owner sees this section
const fieSection = { id: 'fie', label: 'FIE', description: 'Sinu FIE nimi ja konto', icon: Landmark };

export default function FinanceSettingsPage(props) {
  const isOwner = useIsOwner();
  const isAdmin = Boolean(useContext(AuthContext)?.user?.roles?.includes('admin'));
  const base = isAdmin ? [sections[0], priceListSection, transitionSection, ...sections.slice(1)] : sections;
  const shown = isOwner ? [...base, fieSection] : base;
  const [active, setActive] = useState(() => normalizeFinanceSettingsSection(window.location.hash.slice(1)));
  const select = (id) => {
    const next = normalizeFinanceSettingsSection(id);
    setActive(next);
    window.history.replaceState(null, '', `#${next}`);
  };
  return (
    <div className="page-content finance-settings-page">
      <header className="finance-settings-header">
        <div><span className="eyebrow">Finantsid</span><h1>Seaded</h1><p>Arvelduse reeglid, perioodid, e-kirjad ja kontrolljälg.</p></div>
        <Link className="button button--secondary" to="/finance"><ArrowLeft size={17} /> Tagasi kuu arveldusse</Link>
      </header>
      <nav className="finance-settings-nav" aria-label="Finantsseaded">
        {shown.map(({ id, label, description, icon: Icon }) => <button key={id} type="button" className={active === id ? 'is-active' : ''} aria-pressed={active === id} onClick={() => select(id)}><Icon size={19} /><span><strong>{label}</strong><small>{description}</small></span></button>)}
      </nav>
      <section className="finance-settings-content">{active === 'kaardimaksed' ? <LinkpaySettings /> : active === 'hinnakiri' ? (isAdmin ? <PriceListSettings /> : null) : active === 'uleminek' ? (isAdmin ? <PriceTransitionSection /> : null) : active === 'fie' ? (isOwner ? <FieSettings /> : null) : <FinancePage key={active} {...props} section={active} />}</section>
    </div>
  );
}
