import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, ShieldCheck, WifiOff } from 'lucide-react';
import { useAuth } from '../../../app/auth/AuthContext';
import { hasSupabaseConfig } from '../../../lib/supabase/client';

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const user = await signIn(username, password);
      const homePath = user.role === 'ADMIN'
        ? '/admin/dashboard'
        : user.role === 'UNASSIGNED'
          ? '/staff/access-denied'
          : '/ops/dashboard';
      const canReturnToRequestedPath = from && (
        user.role === 'ADMIN'
          ? from === '/admin' || from.startsWith('/admin/')
          : user.role === 'UNASSIGNED'
            ? false
            : from === '/ops' ||
              from.startsWith('/ops/') ||
              from === '/staff/customer-care' ||
              from.startsWith('/staff/customer-care/')
      );
      navigate(canReturnToRequestedPath ? from : homePath, { replace: true });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Unable to authenticate this operator.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 flex items-center justify-center">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl md:min-h-[500px] md:grid-cols-[0.9fr_1.1fr]">
        <section className="relative flex min-h-52 flex-col justify-between overflow-hidden bg-emerald-800 p-7 text-white sm:p-10 md:min-h-full">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5" aria-hidden="true" />
          <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full border-[36px] border-white/5" aria-hidden="true" />
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-lg">
              <span className="text-sm font-black">AF</span>
            </div>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">Ambulance First</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Staff Access</h1>
            <p className="mt-3 max-w-xs text-sm leading-6 text-emerald-100">
              One sign-in for Operations and Admin workspaces.
            </p>
          </div>
          <div className="relative mt-8 flex items-center gap-2 text-xs text-emerald-100">
            <ShieldCheck size={15} />
            <span>Operations &amp; Admin access</span>
          </div>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <LockKeyhole size={19} />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-slate-900">{hasSupabaseConfig ? 'Staff sign in' : 'Development demo sign in'}</h2>
              <p className="mt-1 text-sm text-slate-500">{hasSupabaseConfig ? 'Sign in with your configured staff account. Your role is supplied by the backend integration.' : 'Demo-only authentication. Production staff identity and roles must come from the backend.'}</p>
            </div>

            {!hasSupabaseConfig && (
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-700">
                <WifiOff size={12} />
                DEMO MODE
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label htmlFor="operator-username" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Username
                </label>
                <input
                  id="operator-username"
                  name="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                  placeholder="ops.agent, supervisor, or admin"
                />
              </div>
              <div>
                <label htmlFor="operator-password" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  id="operator-password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
                  placeholder="demo123"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Please wait…' : 'Sign in'}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </form>

            {!hasSupabaseConfig && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-5 text-slate-600">
                Development fixtures only: ops.agent, lahari, supervisor, admin (password: demo123). The selected role exists only for this browser session; production roles must come from the authenticated account.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
