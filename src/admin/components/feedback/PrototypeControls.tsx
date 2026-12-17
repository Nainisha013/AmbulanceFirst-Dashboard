import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePrototype } from '../../lib/prototypeContext';
import {
  Sliders,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Shield,
  Smartphone,
  ArrowLeft,
  Pill,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { ViewState, CrewScenario } from '../../types';

export const PrototypeControls: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const {
    config,
    setViewState,
    setRole,
    setCrewScenario,
    setSignedInAdmin,
    setPortalPreviewType,
    setPortalLinkState,
    toggleFeature,
  } = usePrototype();
  const navigate = useNavigate();
  const location = useLocation();

  const isCrewApp = location.pathname.startsWith('/crew');
  const isVerifyPortal = location.pathname.startsWith('/verify');
  const viewStates: ViewState[] = ['normal', 'loading', 'empty', 'error', 'stale', 'partial'];

  const crewScenarios: { value: CrewScenario; label: string }[] = [
    { value: 'normal', label: 'Normal (ALS AMB-007, Due)' },
    { value: 'draft', label: 'Draft in progress (14/50)' },
    { value: 'submitted', label: 'Already submitted' },
    { value: 'network_failure', label: 'Network failure on submit' },
    { value: 'nicu', label: 'NICU vehicle (AMB-029)' },
    { value: 'oxygen_only', label: 'Oxygen-only (AMB-030)' },
    { value: 'unknown_level', label: 'Unknown level (Blocked)' },
  ];

  // Map preview token based on type & state
  const getPreviewToken = () => {
    const typeTokens: Record<string, string> = {
      Driver: 'tok_drv_suresh_01',
      Ambulance: 'tok_amb_007',
      Doctor: 'tok_doc_priya_01',
      Nurse: 'tok_nur_rekha_01',
    };
    const base = typeTokens[config.portalPreviewType] || 'tok_drv_suresh_01';
    if (config.portalLinkState === 'expired') return 'tok_expired_999';
    if (config.portalLinkState === 'revoked') return 'tok_revoked_888';
    if (config.portalLinkState === 'invalid') return 'tok_invalid_000';
    if (config.portalLinkState === 'submitted') return 'tok_submitted_777';
    if (config.portalLinkState === 'correction') return 'tok_correction_666';
    if (config.portalLinkState === 'network_failure') return 'tok_neterr_555';
    return base;
  };

  const handleOpenPortalPreview = () => {
    const token = getPreviewToken();
    window.open(`${window.location.origin}/#/verify/${token}`, '_blank');
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 select-none">
      <div className="bg-[#111318] text-white rounded-[14px] shadow-[0_12px_32px_rgba(0,0,0,0.35)] border border-[#23242B] overflow-hidden text-[12px] transition-all">
        {/* Collapsed Pill Button */}
        <div className="flex items-center">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2.5 px-3.5 py-2 hover:bg-[#23242B] transition-colors font-medium text-[#E5E7EB]"
          >
            <Sliders className="w-4 h-4 text-[#2ED88A]" />
            <span>Prototype Controls</span>
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#23242B] text-[10px] text-[#A1A1AA] uppercase tracking-wider font-mono">
              {config.signedInAdmin} · {isCrewApp ? 'Crew' : isVerifyPortal ? 'Portal' : config.viewState}
            </span>
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-[#9CA3AF]" />
            )}
          </button>

          {/* Quick toggle between Admin and Verification Queue */}
          <div className="pr-2 border-l border-[#23242B] pl-2 flex items-center gap-1.5">
            <button
              onClick={() => navigate('/admin/verification')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#23242B] hover:bg-[#2E3038] text-[11px] text-[#FBBF24] font-medium"
              title="Verification Queue (Update 2)"
            >
              <Shield className="w-3 h-3" />
              <span>Queue (11)</span>
            </button>
          </div>
        </div>

        {/* Expanded Panel */}
        {isExpanded && (
          <div className="p-4 w-[370px] border-t border-[#23242B] space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Signed-in Admin: Separation of Duties */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider">
                  Signed-In Admin Identity
                </span>
                <span className="text-[10px] text-[#2ED88A]">Separation of Duties</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSignedInAdmin('Admin A')}
                  className={`px-3 py-1.5 rounded-[6px] font-medium text-[11px] transition-colors border ${
                    config.signedInAdmin === 'Admin A'
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-[#1C1E24] text-[#E5E7EB] border-[#2B2D35] hover:bg-[#282B33]'
                  }`}
                >
                  Admin A (Registrar)
                </button>
                <button
                  type="button"
                  onClick={() => setSignedInAdmin('Admin B')}
                  className={`px-3 py-1.5 rounded-[6px] font-medium text-[11px] transition-colors border ${
                    config.signedInAdmin === 'Admin B'
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-[#1C1E24] text-[#E5E7EB] border-[#2B2D35] hover:bg-[#282B33]'
                  }`}
                >
                  Admin B (Approver)
                </button>
              </div>
              <p className="text-[10.5px] text-[#9CA3AF] mt-1.5 leading-tight">
                An admin who registered an application cannot record the final decision. Switch to Admin B to approve records registered by Admin A.
              </p>
            </div>

            {/* Verification Portal Preview Launcher */}
            <div className="p-3 bg-[#1C1E24] rounded-[10px] border border-[#2B2D35] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#E5E7EB] flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#2ED88A]" />
                  <span>Public Verification Portal Preview</span>
                </span>
                <span className="text-[10px] text-[#9CA3AF]">Mobile View</span>
              </div>

              {/* Recipient Type */}
              <div className="grid grid-cols-4 gap-1">
                {(['Driver', 'Ambulance', 'Doctor', 'Nurse'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setPortalPreviewType(t)}
                    className={`px-1.5 py-1 rounded-[4px] text-[10px] font-medium transition-colors border ${
                      config.portalPreviewType === t
                        ? 'bg-[#2ED88A] text-[#111827] border-[#2ED88A]'
                        : 'bg-[#14151A] text-[#9CA3AF] border-[#2B2D35]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Link State */}
              <div>
                <label className="block text-[10px] text-[#8B8E96] mb-1">Simulated Link State:</label>
                <select
                  value={config.portalLinkState}
                  onChange={(e) => setPortalLinkState(e.target.value as any)}
                  className="w-full px-2 py-1 rounded-[6px] bg-[#14151A] text-[#E5E7EB] border border-[#2B2D35] text-[11px] focus:outline-none focus:border-[#2ED88A]"
                >
                  <option value="valid">Valid (Active link, OTP 123456)</option>
                  <option value="expired">Expired link state</option>
                  <option value="revoked">Revoked link state</option>
                  <option value="invalid">Invalid token (404)</option>
                  <option value="submitted">Already submitted</option>
                  <option value="correction">Correction mode (with reviewer findings)</option>
                  <option value="network_failure">Network failure on submission</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleOpenPortalPreview}
                className="w-full py-1.5 bg-[#2ED88A] text-[#111827] font-semibold rounded-[6px] hover:bg-[#28C27B] text-[11px] flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <span>Launch Portal in New Window</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>

            {/* Crew App Switcher */}
            <div className="p-2.5 bg-[#1C1E24] rounded-[8px] border border-[#2B2D35] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#E11D48]" />
                <span className="text-[12px] font-medium text-white">
                  {isCrewApp ? 'Currently in Crew App' : 'Medicine Audit Crew App'}
                </span>
              </div>
              <button
                onClick={() => navigate(isCrewApp ? '/admin/dashboard' : '/crew/home')}
                className="px-2.5 py-1 rounded-[6px] bg-[#23242B] text-[#E5E7EB] text-[11px] font-medium hover:bg-[#2E3038]"
              >
                {isCrewApp ? 'Back to Admin' : 'Open Crew View'}
              </button>
            </div>

            {/* Crew Scenario Dropdown */}
            <div>
              <div className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider mb-2">
                Crew Audit Scenario
              </div>
              <select
                value={config.crewScenario}
                onChange={(e) => setCrewScenario(e.target.value as any)}
                className="w-full px-3 py-1.5 rounded-[6px] bg-[#1C1E24] text-[#E5E7EB] border border-[#2B2D35] text-[12px] focus:outline-none focus:border-[#2ED88A]"
              >
                {crewScenarios.map((sc) => (
                  <option key={sc.value} value={sc.value}>
                    {sc.label}
                  </option>
                ))}
              </select>
            </div>

            {/* View State Selector */}
            <div>
              <div className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider mb-2">
                Simulated View State
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {viewStates.map((state) => (
                  <button
                    key={state}
                    onClick={() => setViewState(state)}
                    className={`px-2 py-1.5 rounded-[6px] capitalize text-[11px] font-medium transition-colors border ${
                      config.viewState === state
                        ? 'bg-[#2ED88A] text-[#111827] border-[#2ED88A]'
                        : 'bg-[#1C1E24] text-[#E5E7EB] border-[#2B2D35] hover:bg-[#282B33]'
                    }`}
                  >
                    {state}
                  </button>
                ))}
              </div>
            </div>

            {/* Feature Availability Toggles */}
            <div>
              <div className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider mb-2">
                Feature Availability Toggles
              </div>
              <div className="space-y-1.5">
                {[
                  { key: 'verificationWorkflow', label: 'Verification Workflow (Update 2)' },
                  { key: 'medicineAuditSource', label: 'Medicine Audit Source (Update 1)' },
                  { key: 'globalSearch', label: 'Global Search' },
                  { key: 'financeSources', label: 'Finance Verified Sources' },
                  { key: 'pricingDrafts', label: 'Pricing Draft Editing' },
                  { key: 'auditSource', label: 'Audit Log Source' },
                  { key: 'exceptionsSource', label: 'Operational Exceptions Queue' },
                ].map(({ key, label }) => {
                  const isChecked = config.features[key as keyof typeof config.features];
                  return (
                    <label
                      key={key}
                      className="flex items-center justify-between p-2 rounded-[6px] bg-[#1C1E24] hover:bg-[#23242B] cursor-pointer text-[#E5E7EB]"
                    >
                      <span className="text-[12px]">{label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(isChecked)}
                        onChange={() => toggleFeature(key as keyof typeof config.features)}
                        className="w-4 h-4 rounded text-[#2ED88A] bg-[#2B2D35] border-[#4B5563] focus:ring-0"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-[#23242B] text-[11px] text-[#8B8E96]">
              Ambulance First · Prototype simulation layer.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
