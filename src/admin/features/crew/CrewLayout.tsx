import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { usePrototype } from '../../lib/prototypeContext';
import { ToastContainer } from '../../components/feedback/ToastContainer';
import { PrototypeControls } from '../../components/feedback/PrototypeControls';
import { ArrowLeft, Ambulance, ShieldAlert } from 'lucide-react';

export const CrewLayout: React.FC = () => {
  const { config } = usePrototype();
  const navigate = useNavigate();

  // Determine active vehicle and crew based on scenario
  let vehicleId = 'AMB-007';
  let level = 'ALS';
  let driverName = 'Ravi K.';
  let role = 'Driver';

  if (config.crewScenario === 'nicu') {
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

  return (
    <div className="min-h-screen bg-[#F1F3F7] text-[#111827] flex flex-col items-center">
      {/* Mobile-first centered container */}
      <div className="w-full max-w-[480px] min-h-screen bg-white flex flex-col shadow-lg border-x border-[#ECEEF3] relative">
        {/* Top App Bar */}
        <header className="h-[56px] px-4 bg-[#14151A] text-white flex items-center justify-between sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[6px] bg-[#2ED88A] text-[#14151A] flex items-center justify-center font-bold">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 4v16m-8-8h16" />
              </svg>
            </div>
            <div>
              <span className="font-semibold text-[14px] text-white tracking-tight">
                Ambulance First
              </span>
              <span className="text-[10px] text-[#A1A1AA] block leading-none">
                Crew Audit App
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Vehicle & Level Chip */}
            <span className="px-2 py-0.5 rounded-[5px] bg-[#23242B] text-[#E5E7EB] text-[11px] font-mono font-medium">
              {vehicleId} · {level}
            </span>

            {/* Crew Avatar */}
            <div
              className="w-7 h-7 rounded-full bg-[#2ED88A] text-[#111827] flex items-center justify-center font-bold text-[11px]"
              title={`${driverName} (${role})`}
            >
              {driverName.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Clinical Disclaimer Notice */}
        <div className="bg-[#FFF8EB] px-3.5 py-1.5 border-b border-[#FDE68A] text-[11px] text-[#92400E] leading-tight shrink-0 flex items-center justify-between">
          <span>Candidate list for audit purposes. Not a certified formulary.</span>
        </div>

        {/* Content View */}
        <main className="flex-1 flex flex-col p-4 pb-24 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
      {/* Gap X17: prototype controls never ship in a release build. */}
      {import.meta.env.DEV && <PrototypeControls />}
    </div>
  );
};
