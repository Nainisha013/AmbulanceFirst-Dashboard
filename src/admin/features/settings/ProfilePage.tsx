import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Moon, Sun, LogOut, CheckCircle, Info } from 'lucide-react';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { usePrototype } from '../../lib/prototypeContext';

export const ProfilePage: React.FC = () => {
  const { logout, showToast } = usePrototype();
  const navigate = useNavigate();

  const [tableDensity, setTableDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [defaultPeriod, setDefaultPeriod] = useState<'7d' | '30d'>('7d');
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    showToast({
      type: 'success',
      title: 'Preferences Saved',
      message: 'Client UI density and default view periods updated.',
    });
  };

  const handleSignOut = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-[20px] font-semibold text-[#111827]">Administrator Profile &amp; Preferences</h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">
          Workspace credentials and local operational interface settings.
        </p>
      </div>

      {/* Identity Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-4">
        <h2 className="text-[15px] font-semibold text-[#111827]">Administrative Identity</h2>

        <div className="flex items-center gap-4 pb-4 border-b border-[#ECEEF3]">
          <div className="w-14 h-14 rounded-full bg-[#111318] text-white flex items-center justify-center font-bold text-[18px]">
            MN
          </div>
          <div>
            <div className="text-[16px] font-semibold text-[#111827]">Meera Nair</div>
            <div className="text-[13px] text-[#6B7280]">meera.nair@ambulancefirst.org</div>
            <div className="text-[11px] font-mono text-[#9CA3AF] mt-0.5">Clearance: Operational Admin (ADM-0901)</div>
          </div>
        </div>

        <div className="p-3.5 bg-[#F8FAFC] border border-[#ECEEF3] rounded-[10px] flex items-start gap-2.5 text-[12px] text-[#6B7280]">
          <Info className="w-4 h-4 text-[#1565F0] shrink-0 mt-0.5" />
          <span>
            <strong>Role Boundary Policy:</strong> Administrative clearance tiers are governed by the enterprise IAM policy. To request elevated permissions, contact the platform governance officer.
          </span>
        </div>
      </div>

      {/* UI Preferences Form */}
      <form onSubmit={handleSavePreferences} className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-5 text-[13px]">
        <h2 className="text-[15px] font-semibold text-[#111827]">Workspace Display Preferences</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Table Row Density
            </label>
            <select
              value={tableDensity}
              onChange={(e) => setTableDensity(e.target.value as any)}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="comfortable">Comfortable (46px standard row)</option>
              <option value="compact">Compact (36px high density)</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Default Dashboard Evaluation Window
            </label>
            <select
              value={defaultPeriod}
              onChange={(e) => setDefaultPeriod(e.target.value as any)}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="7d">Last 7 days (Operational default)</option>
              <option value="30d">Last 30 days (Monthly review)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111827] mb-1">
            Visual Theme
          </label>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-[8px] bg-[#F1F5FD] border border-[#BFDBFE] text-[#1D4ED8] font-medium text-[12px] flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5" />
              <span>Light Mode (Active Standard)</span>
            </div>
            <div className="px-3 py-1.5 rounded-[8px] bg-[#F3F4F6] text-[#9CA3AF] text-[12px] flex items-center gap-1.5 cursor-not-allowed">
              <Moon className="w-3.5 h-3.5" />
              <span>Dark Mode (Coming soon)</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#ECEEF3] flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-[#111318] hover:bg-[#23242B] text-white text-[13px] font-medium rounded-[8px] shadow-xs"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Session Management Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold text-[#111827]">Active Workspace Session</h3>
          <p className="text-[12px] text-[#6B7280] mt-0.5">
            Signed in from secure client container · Session expires in 7 hours
          </p>
        </div>

        <button
          onClick={() => setShowSignOutConfirm(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FDE3E3] rounded-[8px] hover:bg-[#FEE2E2] transition-colors"
        >
          <LogOut className="w-4 h-4 stroke-[1.5]" />
          <span>Sign Out</span>
        </button>
      </div>

      <ConfirmDialog
        isOpen={showSignOutConfirm}
        onClose={() => setShowSignOutConfirm(false)}
        onConfirm={handleSignOut}
        title="Sign Out of Session"
        description="Are you sure you want to end your current session? You will be returned to the administrator sign-in page."
        confirmLabel="Sign Out"
      />
    </div>
  );
};
