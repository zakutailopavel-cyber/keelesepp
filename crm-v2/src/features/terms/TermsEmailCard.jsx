import { FileCheck, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge, Button, Card, LoadingState } from '../../components/ui/index.js';
import { termsService } from '../../services/firebase/terms.js';
import { firebaseErrorMessage } from '../../utils/firebaseErrors.js';
import { CURRENT_TERMS_VERSION } from './termsVersions.js';

// Seaded → „Tingimuste kinnituskiri” (OFF until the administrator has seen a test e-mail and switches it on): after
// registration and after „Nõustun” in a consent announcement the account gets an e-mail with the accepted version,
// date and the whole text (VÕS § 55). Written only by the server (/terms/settings). docs/TERMS_VERSIONS.md.
export default function TermsEmailCard({ user, service = termsService }) {
  const [settings, setSettings] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let alive = true;
    service.getSettings().then((value) => { if (alive) setSettings(value); })
      .catch((err) => { if (alive) { setSettings({ confirmationEnabled: false }); setError(firebaseErrorMessage(err)); } });
    return () => { alive = false; };
  }, [service]);

  const toggle = async (confirmationEnabled) => {
    setBusy('save'); setError(''); setNotice('');
    try {
      setSettings(await service.saveSettings({ confirmationEnabled }));
      setNotice(confirmationEnabled ? 'Kinnituskiri on sees: iga uus nõustumine saab e-kirja.' : 'Kinnituskiri on välja lülitatud.');
    } catch (err) { setError(err.message || 'Salvestamine ebaõnnestus.'); } finally { setBusy(''); }
  };
  const sendTest = async () => {
    setBusy('test'); setError(''); setNotice('');
    try { await service.sendTest(); setNotice(`Proovikiri saadeti sinu aadressile ${user?.email || ''}.`); }
    catch (err) { setError(err.message || 'Proovikirja ei saanud saata.'); } finally { setBusy(''); }
  };

  return (
    <Card className="terms-email-card">
      <div className="settings-icon"><FileCheck /></div>
      <h2>Tingimuste kinnituskiri</h2>
      <p className="settings-copy">Pärast registreerimist ja „Nõustun” vajutamist uute tingimuste teates saab konto e-kirja: kinnitatud versioon (praegu {CURRENT_TERMS_VERSION}), kuupäev, kellaaeg ja tingimuste tekst. Kiri läheb ainult konto enda aadressile. Nõustumine salvestatakse alati, ka siis, kui kiri on väljas.</p>
      {!settings ? <LoadingState inline className="form-hint" label="Laen…" /> : <>
        <label className="learner-emails-card__toggle">
          <input type="checkbox" checked={settings.confirmationEnabled} disabled={busy === 'save'} onChange={(event) => toggle(event.target.checked)} aria-label="Tingimuste kinnituskiri" />
          <span><span className="learner-emails-card__title"><strong>Saada kinnituskiri</strong>{settings.confirmationEnabled ? <Badge tone="success">sees</Badge> : <Badge>väljas</Badge>}</span><small>Eesti ja vene keeles, tingimuste tekst kirja lõpus</small></span>
        </label>
        <div className="settings-profile-form"><Button variant="secondary" loading={busy === 'test'} onClick={sendTest}><Send size={16} /> Saada mulle proovikiri</Button></div>
      </>}
      {notice ? <p className="form-hint" role="status">{notice}</p> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </Card>
  );
}
