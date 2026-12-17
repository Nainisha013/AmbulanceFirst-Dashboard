import React, { useState } from 'react';
import { Activity, CheckCircle, Wifi, Database, Server, RefreshCw, Shield, AlertTriangle } from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';

export const SystemStatusPage: React.FC = () => {
  const { config, lastUpdatedText, refreshData } = usePrototype();
  const [isTesting, setIsTesting] = useState(false);

  const handleTestPing = () => {
    setIsTesting(true);
    setTimeout(() => {
      setIsTesting(false);
      refreshData();
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">Operational System Status</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Diagnostic verification of telemetry feeds, client network reachability, and master schema.
          </p>
        </div>

        <button
          onClick={handleTestPing}
          disabled={isTesting}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D9DDE5] text-[#111827] text-[13px] font-medium rounded-[8px] hover:bg-[#F9FAFB] transition-colors shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 stroke-[1.5] ${isTesting ? 'animate-spin text-[#1565F0]' : ''}`} />
          <span>Ping Operational Services</span>
        </button>
      </div>

      {/* Connectivity Check Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Network Connectivity */}
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs flex flex-col justify-between h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#6B7280]">
              {config.features.systemHealthEndpoint ? 'Backend Health API' : 'Client-Side Reachability'}
            </span>
            <Wifi className="w-4 h-4 text-[#15803D]" />
          </div>
          <div>
            <div className="text-[18px] font-semibold text-[#111827] flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
              <span>Operational</span>
            </div>
            <div className="text-[11px] text-[#6B7280] mt-0.5">
              {config.features.systemHealthEndpoint ? 'Health endpoint 200 OK' : 'Label: Client-side check'}
            </div>
          </div>
          <div className="text-[11px] text-[#15803D] font-medium">Latency: ~28ms</div>
        </div>

        {/* Card 2: Last Sync */}
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs flex flex-col justify-between h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#6B7280]">Cache Synchronization</span>
            <Activity className="w-4 h-4 text-[#1565F0]" />
          </div>
          <div>
            <div className="text-[18px] font-semibold text-[#111827]">{lastUpdatedText}</div>
            <div className="text-[11px] text-[#6B7280] mt-0.5">Auto-polling every 30s</div>
          </div>
          <div className="text-[11px] text-[#1565F0] font-medium">Telemetry In-Sync</div>
        </div>

        {/* Card 3: App Build & Version */}
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs flex flex-col justify-between h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#6B7280]">Build Target</span>
            <Server className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <div>
            <div className="text-[18px] font-semibold text-[#111827] font-mono">v2.4.1-rc3</div>
            <div className="text-[11px] text-[#6B7280] mt-0.5">Release 2026.10-LTS</div>
          </div>
          <div className="text-[11px] text-[#7C3AED] font-medium">Branch: main (Clean)</div>
        </div>

        {/* Card 4: Access Governance */}
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs flex flex-col justify-between h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#6B7280]">Access Governance</span>
            <Shield className="w-4 h-4 text-[#15803D]" />
          </div>
          <div>
            <div className="text-[18px] font-semibold text-[#111827]">Active Enforcement</div>
            <div className="text-[11px] text-[#6B7280] mt-0.5">Role Boundary: Admin</div>
          </div>
          <div className="text-[11px] text-[#15803D] font-medium">No privilege bypass</div>
        </div>
      </div>

      {/* Security Statement Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-3 text-[13px]">
        <h3 className="text-[15px] font-semibold text-[#111827]">Governance &amp; Privacy Safeguards</h3>
        <p className="text-[#6B7280] leading-relaxed">
          The Ambulance First Admin module operates strictly in oversight and master configuration capacity. In accordance with healthcare data protection guidelines, clinical notes, patient diagnostics, and internal database connection strings are never exposed in administrative telemetry.
        </p>
        <div className="pt-2 text-[11px] font-mono text-[#8B8E96]">
          Client fingerprint: browser-verified · Timezone: Asia/Kolkata (IST)
        </div>
      </div>
    </div>
  );
};
