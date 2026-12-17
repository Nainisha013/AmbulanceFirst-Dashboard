import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ambulance, CheckCircle2, Clock, AlertCircle, ArrowRight, History, Play } from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';
import { auditStore } from '../../data/auditStore';

export const CrewHomePage: React.FC = () => {
  const { config } = usePrototype();
  const navigate = useNavigate();

  let vehicleId = 'AMB-007';
  let level = 'ALS';
  let driverName = 'Ravi K.';
  let role = 'Driver';
  let status: 'Due' | 'In progress' | 'Submitted' = 'Due';
  let progressText = '0 / 50 checked';

  if (config.crewScenario === 'draft') {
    status = 'In progress';
    progressText = '14 / 50 checked · Saved 10:42';
  } else if (config.crewScenario === 'submitted') {
    status = 'Submitted';
  } else if (config.crewScenario === 'nicu') {
    vehicleId = 'AMB-029';
    level = 'NICU';
    driverName = 'Anita S.';
    role = 'EMT';
  } else if (config.crewScenario === 'oxygen_only') {
    vehicleId = 'AMB-030';
    level = 'Oxygen-only';
    driverName = 'Suresh Kumar';
    role = 'Driver';
  } else if (config.crewScenario === 'unknown_level') {
    vehicleId = 'AMB-099';
    level = '—';
  }

  const amb = auditStore.getAmbulance(vehicleId);

  return (
    <div className="space-y-4">
      {/* Greeting */}
      <div>
        <h1 className="text-[18px] font-semibold text-[#111827]">
          Good morning, {driverName}
        </h1>
        <p className="text-[12px] text-[#6B7280]">
          Signed in as {role} · Shift active
        </p>
      </div>

      {/* Assigned Vehicle Card */}
      <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3] shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[10px] bg-[#F1F5FD] text-[#1E40AF] flex items-center justify-center">
              <Ambulance className="w-5 h-5 stroke-[1.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[15px] text-[#111827]">{vehicleId}</span>
                <span className="px-2 py-0.5 rounded-[4px] bg-[#E9EFFC] text-[#1D4ED8] font-semibold text-[11px]">
                  {level}
                </span>
              </div>
              <div className="text-[11px] text-[#6B7280]">
                {amb?.registrationNumber || 'KA-01-MJ-4412'} · {amb?.baseStation || 'Bengaluru Central Hub'}
              </div>
            </div>
          </div>

          <span className="px-2 py-0.5 rounded-[4px] bg-[#DDF3E4] text-[#15803D] text-[11px] font-medium">
            Available
          </span>
        </div>

        <div className="text-[11px] text-[#6B7280] pt-2.5 border-t border-[#ECEEF3] flex items-center justify-between">
          <span>Odometer: {amb?.mileageKm.toLocaleString('en-IN') || '42,150'} KM</span>
          <span>Last audit: {amb?.lastAuditDate || 'Today'}</span>
        </div>
      </div>

      {/* Medicine Audit Action Card */}
      <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3] shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-[#111827]">Today's Medicine Audit</h2>
          {status === 'Submitted' ? (
            <span className="px-2 py-0.5 rounded-[4px] bg-[#DDF3E4] text-[#15803D] text-[11px] font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Submitted
            </span>
          ) : status === 'In progress' ? (
            <span className="px-2 py-0.5 rounded-[4px] bg-[#FFF1DC] text-[#B45309] text-[11px] font-medium flex items-center gap-1">
              <Clock className="w-3 h-3" /> In Progress
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-[4px] bg-[#FDE3E3] text-[#B91C1C] text-[11px] font-medium flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Due for Shift
            </span>
          )}
        </div>

        <p className="text-[12px] text-[#6B7280] leading-relaxed">
          {status === 'Submitted'
            ? 'Audit submitted at 08:52 IST. Admin and dispatch team have received your inventory check.'
            : status === 'In progress'
            ? `Audit in progress (${progressText}). You can continue where you left off.`
            : 'Verify baseline and conditional medicines and consumables before departure.'}
        </p>

        {status === 'Due' && (
          <Link
            to="/crew/audit/start"
            className="w-full py-3 px-4 rounded-[10px] bg-[#111318] hover:bg-[#23242B] text-white text-[14px] font-medium flex items-center justify-center gap-2 transition-colors min-h-[44px]"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Medicine Audit</span>
          </Link>
        )}

        {status === 'In progress' && (
          <div className="space-y-2">
            <Link
              to="/crew/audit/draft/check"
              className="w-full py-3 px-4 rounded-[10px] bg-[#111318] hover:bg-[#23242B] text-white text-[14px] font-medium flex items-center justify-center gap-2 transition-colors min-h-[44px]"
            >
              <span>Continue Audit ({progressText})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {status === 'Submitted' && (
          <div className="space-y-2">
            <Link
              to="/crew/audit/AUD-2026-00411"
              className="w-full py-2.5 px-4 rounded-[10px] bg-white border border-[#D9DDE5] text-[#111827] text-[13px] font-medium flex items-center justify-center gap-2 transition-colors min-h-[44px]"
            >
              <span>View Submitted Audit</span>
            </Link>
            <Link
              to="/crew/audit/start?mode=correction"
              className="w-full py-2 px-3 text-[#1565F0] text-[12px] font-medium text-center block hover:underline"
            >
              Start a corrected audit
            </Link>
          </div>
        )}
      </div>

      {/* History Link */}
      <div className="pt-2">
        <Link
          to="/crew/audit/history"
          className="flex items-center justify-between p-3.5 bg-white rounded-[10px] border border-[#ECEEF3] text-[13px] font-medium text-[#111827] hover:bg-[#F8FAFC]"
        >
          <div className="flex items-center gap-2.5">
            <History className="w-4 h-4 text-[#6B7280]" />
            <span>Past Audits for this Vehicle</span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#9CA3AF]" />
        </Link>
      </div>
    </div>
  );
};

export const CrewStartPage: React.FC = () => {
  const { config } = usePrototype();
  const navigate = useNavigate();

  let vehicleId = 'AMB-007';
  let level: any = 'ALS';

  if (config.crewScenario === 'nicu') {
    vehicleId = 'AMB-029';
    level = 'NICU';
  } else if (config.crewScenario === 'oxygen_only') {
    vehicleId = 'AMB-030';
    level = 'Oxygen-only';
  } else if (config.crewScenario === 'unknown_level') {
    vehicleId = 'AMB-099';
    level = '—';
  }

  // Count items for this level
  let totalItems = 50;
  let baselineItems = 42;
  let conditionalItems = 8;

  if (level === 'BLS') {
    totalItems = 23;
    baselineItems = 23;
    conditionalItems = 0;
  } else if (level === 'NICU') {
    totalItems = 43;
    baselineItems = 0;
    conditionalItems = 43;
  } else if (level === 'Oxygen-only') {
    totalItems = 3;
    baselineItems = 3;
    conditionalItems = 0;
  }

  const handleBegin = () => {
    navigate(`/crew/audit/new/check`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-[18px] font-semibold text-[#111827]">Start Vehicle Audit</h1>
        <Link to="/crew/home" className="text-[12px] text-[#1565F0] hover:underline">
          Cancel
        </Link>
      </div>

      {level === '—' ? (
        /* Blocked state for unknown level */
        <div className="p-5 bg-[#FEF2F2] rounded-[12px] border border-[#FDE3E3] text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[#B91C1C] mx-auto" />
          <h2 className="text-[15px] font-semibold text-[#991B1B]">
            Ambulance Level Not Configured
          </h2>
          <p className="text-[12px] text-[#B91C1C] leading-relaxed">
            This vehicle's operational level is not set in the fleet registry. You cannot proceed with a checklist. Contact Admin to set vehicle level.
          </p>
          <Link
            to="/crew/home"
            className="inline-block mt-2 px-4 py-2 bg-[#991B1B] text-white text-[12px] font-medium rounded-[8px]"
          >
            Back to Home
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-[12px] p-5 border border-[#ECEEF3] shadow-xs space-y-4 text-[13px]">
          {/* Vehicle info */}
          <div className="p-3 bg-[#F8FAFC] rounded-[8px] border border-[#ECEEF3] flex items-center justify-between">
            <div>
              <span className="text-[11px] text-[#6B7280] block">Vehicle &amp; Level</span>
              <span className="font-mono font-bold text-[#111827] text-[15px]">{vehicleId}</span>
              <span className="ml-2 px-2 py-0.5 rounded bg-[#E9EFFC] text-[#1D4ED8] font-semibold text-[11px]">
                {level}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-[#6B7280] block">Checklist Size</span>
              <span className="font-semibold text-[#111827]">{totalItems} items</span>
            </div>
          </div>

          {level === 'NICU' && (
            <div className="p-3 bg-[#EEF4FF] border border-[#BFDBFE] rounded-[8px] text-[12px] text-[#1D4ED8]">
              <strong>NICU Notice:</strong> No proposed baseline items are defined for NICU. You will see conditional and neonatal-specific items only. Pending clinical review.
            </div>
          )}

          {/* Breakdown */}
          <div className="space-y-2 text-[12px]">
            <div className="font-semibold text-[#111827]">Items on this checklist:</div>
            <ul className="space-y-1 text-[#6B7280]">
              <li>• <strong>{baselineItems} baseline items:</strong> core emergency stock</li>
              {conditionalItems > 0 && (
                <li>• <strong>{conditionalItems} conditional items:</strong> transfer- or neonatal-specific</li>
              )}
            </ul>
          </div>

          {/* Legend */}
          <div className="p-3 bg-[#F9FAFB] rounded-[8px] space-y-2 text-[11px] border border-[#ECEEF3]">
            <div className="font-semibold text-[#111827]">Marking Instructions:</div>
            <div className="flex items-start gap-2">
              <span className="px-1.5 py-0.5 rounded bg-[#DDF3E4] text-[#15803D] font-bold">Present ✓</span>
              <span className="text-[#6B7280]">Item is on board in valid packaging.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="px-1.5 py-0.5 rounded bg-[#FDE3E3] text-[#B91C1C] font-bold">Absent ✕</span>
              <span className="text-[#6B7280]">Item is missing, depleted, or unverified.</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleBegin}
              className="w-full py-3.5 px-4 rounded-[10px] bg-[#111318] hover:bg-[#23242B] text-white text-[14px] font-medium flex items-center justify-center gap-2 min-h-[44px] shadow-xs"
            >
              <span>Begin Audit ({totalItems} Items)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
