import { useRef, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthProvider';
import { L } from '../i18n/L';
import { en } from '../i18n/translate';
import { usePageTitle } from '../lib/usePageTitle';
import { useTheme } from '../theme/theme';
import { Icon } from '../ui/Icon';

function signInError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 401) return 'Phone number or PIN is wrong. Check both and try again.';
    if (err.status === 429) {
      const min = err.retryAfterSec ? Math.max(1, Math.ceil(err.retryAfterSec / 60)) : null;
      return min ? `Too many wrong tries. Try again in ${min} minute${min === 1 ? '' : 's'}.` : 'Too many wrong tries. Try again later.';
    }
    return err.message;
  }
  return 'Could not sign in. Try again.';
}

export function SignInPage() {
  usePageTitle(en('signIn'));
  const { status, notice, signIn } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const errRef = useRef<HTMLDivElement>(null);

  if (status === 'signedIn') return <Navigate to={from} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (phone.replace(/\D/g, '').length < 10) { setError('Enter the 10 digit phone number you use at the godown.'); return; }
    if (!/^\d{4,6}$/.test(pin)) { setError('PIN is 4 to 6 digits.'); return; }
    setBusy(true);
    setError(null);
    try {
      await signIn(phone, pin);
      navigate(from, { replace: true });
    } catch (err) {
      setError(signInError(err));
      setPin('');
      requestAnimationFrame(() => errRef.current?.focus());
    } finally {
      setBusy(false);
    }
  }

  const themeLabel = theme === 'dark' ? en('lightTheme') : en('darkTheme');
  return (
    <div className="signin">
      <header className="signin-band">
        <div><b>BolStock</b><span lang="hi">बोलस्टॉक</span></div>
        <button type="button" className="iconbtn" onClick={toggle} aria-pressed={theme === 'dark'} aria-label={themeLabel} title={themeLabel}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </header>
      <main id="main" className="signin-card">
        <h1><L k="signIn" place="heading" stack /></h1>
        <p className="text-muted mt-1 mb-4">Use the phone number and PIN the owner gave you.</p>
        {notice && !error && <div className="notice mb-4" role="status">{notice}</div>}
        {error && <div ref={errRef} tabIndex={-1} className="notice bad mb-4" role="alert"><Icon name="alert" />{error}</div>}
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <div className="field">
            <label htmlFor="phone"><L k="phone" place="column" /></label>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210"
              value={phone} onChange={(e) => setPhone(e.target.value)} aria-describedby="phone-hint" required />
            <span id="phone-hint" className="hint">10 digits. +91 is optional.</span>
          </div>
          <div className="field">
            <label htmlFor="pin"><L k="pin" place="column" /></label>
            <input id="pin" name="pin" type="password" inputMode="numeric" autoComplete="current-password" maxLength={6}
              value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} aria-describedby="pin-hint" required />
            <span id="pin-hint" className="hint">4 to 6 digits.</span>
          </div>
          <button type="submit" className="btn primary big" disabled={busy}>
            {busy ? 'Signing in…' : <span><L k="signIn" place="action" /></span>}
          </button>
        </form>
      </main>
    </div>
  );
}
