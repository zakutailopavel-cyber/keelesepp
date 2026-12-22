import { useState } from 'react';
import { LIIS } from './parts.jsx';

// sign in with the school account (the same as in the CRM); no registration here — the app is for pilot learners
export function LoginScreen({ onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await onSignIn(email.trim(), password); } catch { setError('Sisselogimine ei õnnestunud. Kontrolli e-posti ja parooli. · Не удалось войти.'); setBusy(false); }
  };
  return (
    <main className="rg rg-gate rg-safe-top">
      <div className="rg-top"><span className="rg-mono rg-ink">KeeleSepp · Räägi</span></div>
      <h1>Räägi<br />Liisiga</h1>
      <p>Logi sisse oma KeeleSepa kontoga. · Войдите со своей учётной записью KeeleSepp.</p>
      <form onSubmit={submit}>
        <label htmlFor="rg-email">E-post</label>
        <input id="rg-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="rg-pass">Parool</label>
        <input id="rg-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error ? <div className="err" role="alert">{error}</div> : null}
        <div className="row"><button type="submit" className="rg-next" disabled={busy}><span>{busy ? 'Ootan…' : 'Logi sisse'}</span><span>→</span></button></div>
      </form>
      <img src={LIIS} alt="" style={{ width: 180, display: 'block', margin: '36px 0 0 auto' }} />
    </main>
  );
}

// signed in, but the app is not open for this account: says nothing about who it is for
export function ClosedScreen({ onSignOut }) {
  return (
    <main className="rg rg-gate rg-safe-top">
      <div className="rg-top"><span className="rg-mono rg-ink">KeeleSepp · Räägi</span></div>
      <h1>See leht ei ole avatud</h1>
      <p>Küsi oma õpetajalt. · Эта страница пока закрыта.</p>
      <div className="row"><button type="button" className="rg-link" onClick={onSignOut}><u>Logi välja</u></button></div>
    </main>
  );
}
