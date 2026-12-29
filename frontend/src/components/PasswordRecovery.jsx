import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function PasswordRecovery({ token, initialEmail, onBack, onReset }) {
  const { t } = useLanguage();
  const resetting = token !== null;
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (pending) return;
    setError('');
    setStatus('');
    if (resetting && password !== confirmation) {
      setError('Passwords do not match.');
      return;
    }
    setPending(true);
    try {
      const action = resetting ? 'reset-password' : 'forgot-password';
      const response = await fetch('/api/auth/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resetting ? { token, password } : { email: email.trim() }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Password recovery is temporarily unavailable.');
      } else if (resetting) {
        onReset();
      } else {
        setStatus(result.message);
      }
    } catch {
      setError('Password recovery is temporarily unavailable.');
    } finally {
      setPending(false);
    }
  };

  const fieldClass = 'mt-1 block w-full border border-slate-200 bg-white px-3 py-2.5 text-sm';
  return (
    <section className="mx-auto w-full max-w-lg px-4 py-10">
      <form className="auth-panel space-y-4 rounded-xl border bg-white p-6" onSubmit={submit}>
        <h1 className="font-display text-3xl">{t(resetting ? 'Choose a new password' : 'Reset your password')}</h1>
        <p className="text-sm text-slate-600">{t(resetting ? 'Use at least 8 characters.' : 'Enter the email you used to register.')}</p>
        {resetting ? (
          <>
            <label className="block text-sm font-semibold">{t('New password')}
              <input className={fieldClass} type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <label className="block text-sm font-semibold">{t('Confirm new password')}
              <input className={fieldClass} type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
            </label>
          </>
        ) : (
          <label className="block text-sm font-semibold">{t('Email Address')}
            <input className={fieldClass} type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
        )}
        {error && <p role="alert" className="text-sm text-rose-700">{t(error)}</p>}
        {status && <p role="status" className="text-sm text-emerald-800">{t(status)}</p>}
        <button type="submit" disabled={pending} className="stitch-button stitch-primary w-full disabled:opacity-60">
          {t(pending ? 'Please wait…' : resetting ? 'Update password' : 'Send reset link')}
        </button>
        <button type="button" disabled={pending} onClick={onBack} className="text-sm font-semibold text-sky-700 hover:underline">{t('Back to sign in')}</button>
      </form>
    </section>
  );
}
