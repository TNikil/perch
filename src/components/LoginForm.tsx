'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Mode = 'password' | 'link';

export default function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<Mode>('password');
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const redirectTo = () => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function withPassword(e: React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    const sb = createClient();
    if (creating) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo() } });
      setBusy(false);
      if (error) return setError(error.message);
      if (!data.session) return setSent(`We sent a confirmation link to ${email}. Open it to finish creating your account.`);
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) { setBusy(false); return setError(error.message); }
    }
    location.assign(next); // full reload so the server sees the new session
  }

  async function magic(e: React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo() } });
    setBusy(false);
    if (error) setError(error.message); else setSent(`We sent a sign-in link to ${email}. Open it on this device to continue.`);
  }

  async function google() {
    const { error } = await createClient().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo() } });
    if (error) setError(error.message);
  }

  if (sent) return <p role="status" className="border-l-4 border-palm bg-white p-4 font-medium">{sent}</p>;

  const tab = (on: boolean) => `-mb-px border-b-4 pb-2 font-display text-lg font-bold ${on ? 'border-turmeric' : 'border-transparent text-slate hover:text-ink'}`;
  return (
    <div className="grid gap-5">
      <div role="group" className="flex gap-6 border-b border-line">
        <button type="button" aria-pressed={mode === 'password'} onClick={() => { setMode('password'); setError(''); }} className={tab(mode === 'password')}>Password</button>
        <button type="button" aria-pressed={mode === 'link'} onClick={() => { setMode('link'); setError(''); }} className={tab(mode === 'link')}>Email link</button>
      </div>

      <form onSubmit={mode === 'password' ? withPassword : magic} className="grid gap-3">
        <div><label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></div>
        {mode === 'password' && (
          <div><label className="label" htmlFor="password">Password</label>
            <div className="relative">
              <input id="password" type={showPw ? 'text' : 'password'} required minLength={6} autoComplete={creating ? 'new-password' : 'current-password'}
                value={password} onChange={(e) => setPassword(e.target.value)} className="field !pr-16" />
              <button type="button" onClick={() => setShowPw(!showPw)} aria-pressed={showPw} aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 px-3 text-sm font-semibold text-sapphire hover:underline">{showPw ? 'Hide' : 'Show'}</button>
            </div></div>
        )}
        <button className="btn" disabled={busy}>
          {mode === 'link' ? 'Email me a sign-in link' : creating ? 'Create account' : 'Sign in'}
        </button>
        {mode === 'password' && (
          <button type="button" onClick={() => { setCreating(!creating); setError(''); }} className="text-left text-sm font-semibold text-sapphire underline underline-offset-2">
            {creating ? 'I already have an account' : 'Create an account'}
          </button>
        )}
      </form>

      {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}

      <p className="text-center text-sm text-slate">or</p>
      <button onClick={google} className="btn-ghost !justify-center !py-3">Continue with Google</button>
    </div>
  );
}
