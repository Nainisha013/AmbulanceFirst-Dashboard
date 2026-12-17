import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePrototype } from '../../lib/prototypeContext';
import { signIn } from '../../lib/authService';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('meera.nair@ambulancefirst.org');
  const [password, setPassword] = useState(import.meta.env.DEV ? 'Ambulance#2026' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorScenario, setErrorScenario] = useState<'none' | 'credentials' | 'network' | 'role'>('none');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const { login, showToast } = usePrototype();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage('Verifying your credentials…');

    // Gap A1: credentials are actually checked. "Bad Pass" appends a deliberate
    // suffix so the failure path can be exercised without knowing the real password.
    const attemptPassword = errorScenario === 'credentials' ? `${password}~invalid` : password;

    const result = await signIn(email, attemptPassword, {
      simulateNetworkFailure: errorScenario === 'network',
    });

    setStatusMessage(null);
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.message);
      return;
    }

    login(result.account);
    showToast({
      type: 'success',
      title: 'Authenticated successfully',
      message: `Welcome back, ${result.account.name}.`,
    });
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#E6E9EF] flex flex-col items-center justify-center p-6 select-none">
      <div className="bg-white rounded-[14px] p-8 max-w-[400px] w-full border border-[#ECEEF3] shadow-[0_8px_24px_rgba(17,24,39,0.08)]">
        {/* Brand Mark */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-[12px] bg-[#2ED88A] flex items-center justify-center mb-3 text-[#14151A] shadow-xs">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v16m-8-8h16" />
            </svg>
          </div>
          <h1 className="text-[20px] font-semibold text-[#111827] tracking-tight">
            Ambulance First
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Admin Management &amp; Oversight Workspace
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[8px] flex items-start gap-2.5 text-[12px] text-[#B91C1C]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="leading-snug">{errorMessage}</div>
          </div>
        )}

        {statusMessage && (
          <div className="mb-4 p-3 bg-[#EEF4FF] border border-[#BFDBFE] rounded-[8px] flex items-center gap-2 text-[12px] text-[#1D4ED8]">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <div>{statusMessage}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-[13px] rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="name@ambulancefirst.org"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[13px] font-medium text-[#111827]">
                Password
              </label>
              <span
                className="text-[11px] text-[#9CA3AF] cursor-not-allowed"
                title="Self-service recovery not available in Admin workspace"
              >
                Forgot password?
              </span>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-[13px] rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB] pr-10"
                placeholder="Enter workspace password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#111827]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-2.5 px-4 rounded-[8px] bg-[#111318] text-white text-[13px] font-medium hover:bg-[#23242B] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <span>Sign in to Admin</span>
            )}
          </button>
        </form>

        {/* Development-only credential hint. A release build shows no credentials. */}
        {import.meta.env.DEV && (
          <p className="mt-4 text-[11px] text-[#8B8E96] leading-relaxed">
            Prototype accounts: meera.nair@ambulancefirst.org / Ambulance#2026 (full access),
            priya.menon@ambulancefirst.org / Register#2026 (registrar, cannot publish pricing).
          </p>
        )}

        {/* Prototype login scenario switcher for testing error states */}
        <div className="mt-6 pt-4 border-t border-[#ECEEF3] text-center">
          <span className="text-[11px] text-[#8B8E96] block mb-1.5">
            Test Sign-in Scenarios (Prototype):
          </span>
          <div className="flex items-center justify-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => { setErrorScenario('none'); setErrorMessage(null); }}
              className={`px-2 py-0.5 rounded ${errorScenario === 'none' ? 'bg-[#2ED88A]/20 text-[#15803D] font-medium' : 'text-[#6B7280]'}`}
            >
              Normal
            </button>
            <span className="text-[#D1D5DB]">·</span>
            <button
              type="button"
              onClick={() => { setErrorScenario('credentials'); setErrorMessage(null); }}
              className={`px-2 py-0.5 rounded ${errorScenario === 'credentials' ? 'bg-[#FDE3E3] text-[#B91C1C] font-medium' : 'text-[#6B7280]'}`}
            >
              Bad Pass
            </button>
            <span className="text-[#D1D5DB]">·</span>
            <button
              type="button"
              onClick={() => { setErrorScenario('network'); setErrorMessage(null); }}
              className={`px-2 py-0.5 rounded ${errorScenario === 'network' ? 'bg-[#FDE3E3] text-[#B91C1C] font-medium' : 'text-[#6B7280]'}`}
            >
              Network Fail
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
