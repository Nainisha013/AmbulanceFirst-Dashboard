// Mobile-first Public Verification Portal Shell (No Admin Chrome)
import React from 'react';
import { Outlet, useLocation, useParams, Link } from 'react-router-dom';
import { ShieldCheck, Lock, ExternalLink } from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';

export const PortalLayout: React.FC = () => {
  const { config } = usePrototype();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#F4F5F8] text-[#111827] flex flex-col font-sans antialiased">
      {/* Top Mobile Brand Bar */}
      <header className="bg-[#111318] text-white px-4 py-3 shrink-0 sticky top-0 z-40 shadow-sm">
        <div className="max-w-[480px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[6px] bg-[#0E9F5F] flex items-center justify-center font-bold text-white text-[13px] tracking-tight">
              AF
            </div>
            <div>
              <div className="text-[13px] font-semibold tracking-tight leading-tight">
                Ambulance First
              </div>
              <div className="text-[10px] text-[#9CA3AF] tracking-wide">
                Document Verification Portal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#232631] text-[#9CA3AF] text-[10px] font-medium border border-[#374151]">
              <Lock className="w-2.5 h-2.5" />
              <span>Encrypted Session</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Form Body (Centered max 480px) */}
      <main className="flex-1 w-full max-w-[480px] mx-auto px-4 py-5 flex flex-col justify-between">
        <Outlet />
      </main>

      {/* Portal Footer */}
      <footer className="w-full max-w-[480px] mx-auto px-4 py-4 text-center text-[11px] text-[#6B7280] space-y-1">
        <div>Ambulance First Healthcare Operations Platform</div>
        <div className="text-[10px] text-[#9CA3AF]">
          Documents submitted are used strictly for regulatory compliance, credentialing, and transport authorization.
        </div>
      </footer>
    </div>
  );
};
