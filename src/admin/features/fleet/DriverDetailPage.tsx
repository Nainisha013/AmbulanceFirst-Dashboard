// ADM-S48: Driver Detail Page with Verification and Vehicle Eligibility Tabs
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Car,
  FileText,
  Calendar,
  Lock,
  ExternalLink,
} from 'lucide-react';
import { verificationStore, maskIdentifier } from '../../data/verificationStore';
import { usePrototype } from '../../lib/prototypeContext';
import { Driver } from '../../types';
import { LinkCard } from '../../components/verification/LinkCard';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';

export const DriverDetailPage: React.FC = () => {
  const { driverId } = useParams<{ driverId: string }>();
  const { config, showToast } = usePrototype();

  const [activeTab, setActiveTab] = useState<'profile' | 'verification' | 'eligibility' | 'activity'>('verification');
  const [showReverifyModal, setShowReverifyModal] = useState(false);
  const [reverifyReason, setReverifyReason] = useState('Annual credential renewal');

  const driver: Driver =
    verificationStore.getDriver(driverId || 'DRV-00101') ||
    verificationStore.getDrivers()[0];

  const app = verificationStore.getApplication(driver.applicationId);

  const handleRequestReverification = () => {
    showToast({
      type: 'info',
      title: 'Re-Verification Initiated',
      message: `New application created for ${driver.name}. Previous approval records retained.`,
    });
    setShowReverifyModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/fleet?tab=drivers"
            className="p-1.5 text-[#6B7280] hover:text-[#111827] bg-white border border-[#ECEEF3] rounded-[8px]"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-[20px] font-semibold text-[#111827]">
                {driver.name}
              </h1>
              <span className="font-mono text-[13px] text-[#6B7280]">{driver.id}</span>
              <span
                className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold ${
                  driver.verificationStatus === 'APPROVED'
                    ? 'bg-[#DDF3E4] text-[#15803D]'
                    : driver.verificationStatus === 'CORRECTION_REQUIRED'
                    ? 'bg-[#FEE2E2] text-[#B91C1C]'
                    : 'bg-[#E9EFFC] text-[#1D4ED8]'
                }`}
              >
                {driver.verificationStatus}
              </span>
            </div>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Operating base: {driver.preferredLocation} · {driver.employmentRelationship}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowReverifyModal(true)}
            className="px-3.5 py-2 text-[12px] font-semibold text-[#111827] bg-white border border-[#D9DDE5] hover:bg-[#F9FAFB] rounded-[8px] transition-colors shadow-xs"
          >
            Request Re-Verification...
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[#ECEEF3] text-[13px]">
        {[
          { key: 'verification', label: 'Verification & Credentials' },
          { key: 'eligibility', label: 'Vehicle Class Eligibility' },
          { key: 'profile', label: 'Driver Profile' },
          { key: 'activity', label: 'Dispatch Activity' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            className={`pb-3 font-semibold transition-colors relative ${
              activeTab === t.key
                ? 'text-[#111827] border-b-2 border-[#111827]'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* VERIFICATION TAB */}
      {activeTab === 'verification' && (
        <div className="space-y-6">
          {app && <LinkCard applicationId={app.id} link={app.link} />}

          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF3]">
              <div>
                <h3 className="text-[15px] font-semibold text-[#111827]">
                  Driver Document Verification Checklist
                </h3>
                <span className="text-[12px] text-[#6B7280]">
                  {driver.documentsProgress.accepted} of {driver.documentsProgress.total} documents approved
                </span>
              </div>

              {app && (
                <Link
                  to={`/admin/verification/${app.id}`}
                  className="px-3.5 py-1.5 text-[12px] font-semibold text-[#1565F0] bg-[#EEF4FF] hover:bg-[#DBEAFE] rounded-[6px]"
                >
                  Open Review Workspace →
                </Link>
              )}
            </div>

            <div className="divide-y divide-[#ECEEF3] text-[13px]">
              {[
                { label: 'Commercial Driving Licence (Both sides)', status: 'Accepted', num: driver.licenceNumberMasked },
                { label: 'Identity Verification Document', status: 'Accepted', num: 'Aadhaar ••••4120' },
                { label: 'Medical Fitness Certificate (Form 1A)', status: 'Accepted', num: 'Certified 2026' },
                { label: 'Emergency Vehicle Driver Training', status: 'Accepted', num: 'CERT-EM-2024' },
                { label: 'First Aid / CPR Training Certificate', status: 'Accepted', num: 'St John Ambulance' },
                { label: 'Background Police Verification', status: 'Accepted', num: 'Cleared 2026' },
              ].map((row, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-[#111827]">{row.label}</div>
                    <div className="text-[11px] text-[#6B7280] font-mono">{row.num}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#DDF3E4] text-[#15803D]">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VEHICLE ELIGIBILITY TAB */}
      {activeTab === 'eligibility' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-[14px] border border-[#ECEEF3] shadow-xs space-y-2">
            <h3 className="text-[15px] font-semibold text-[#111827]">
              Vehicle-Specific Dispatch Eligibility
            </h3>
            <p className="text-[12px] text-[#6B7280]">
              A driver verified generally by the platform is evaluated per vehicle for gross vehicle weight (GVW) and licence endorsement match. One driver profile is reused across multiple vehicles.
            </p>
          </div>

          <div className="bg-white rounded-[14px] border border-[#ECEEF3] overflow-hidden shadow-xs">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#ECEEF3] bg-[#F9FAFB] text-[#8B8E96] font-medium">
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Tier / Level</th>
                  <th className="py-3 px-4">GVW &amp; Chassis</th>
                  <th className="py-3 px-4">Licence Match</th>
                  <th className="py-3 px-4">Driver Lane Result</th>
                  <th className="py-3 px-4">Verified By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF3]">
                <tr className="hover:bg-[#F9FAFB]">
                  <td className="py-3 px-4 font-mono font-bold text-[#111827]">
                    <Link to="/admin/fleet/AMB-007" className="text-[#1565F0] hover:underline">
                      AMB-007
                    </Link>
                  </td>
                  <td className="py-3 px-4">ALS</td>
                  <td className="py-3 px-4 text-[12px]">3,490 kg (Tempo Traveller)</td>
                  <td className="py-3 px-4 text-[#15803D] font-semibold">Match</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-[#DDF3E4] text-[#15803D] text-[11px] font-semibold">
                      DRIVER_VERIFIED
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[12px] text-[#6B7280]">Admin A (27 Oct)</td>
                </tr>

                <tr className="hover:bg-[#F9FAFB]">
                  <td className="py-3 px-4 font-mono font-bold text-[#111827]">
                    <Link to="/admin/fleet/AMB-024" className="text-[#1565F0] hover:underline">
                      AMB-024
                    </Link>
                  </td>
                  <td className="py-3 px-4">ICU Heavy</td>
                  <td className="py-3 px-4 text-[12px]">4,500 kg (Heavy Chassis)</td>
                  <td className="py-3 px-4 text-[#B91C1C] font-semibold">
                    No Match (Requires HMV)
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-semibold">
                      NOT_ELIGIBLE_FOR_THIS_VEHICLE
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[12px] text-[#6B7280]">Compliance Rule</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-4 text-[13px]">
          <h3 className="text-[15px] font-semibold text-[#111827]">Driver Profile Master</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[#8B8E96] block text-[11px]">Full Name:</span>
              <span className="font-semibold text-[#111827]">{driver.name}</span>
            </div>
            <div>
              <span className="text-[#8B8E96] block text-[11px]">Contact Mobile:</span>
              <span className="font-mono text-[#111827]">{driver.mobileMasked}</span>
            </div>
            <div>
              <span className="text-[#8B8E96] block text-[11px]">Licence Number:</span>
              <span className="font-mono text-[#111827]">{driver.licenceNumberMasked}</span>
            </div>
            <div>
              <span className="text-[#8B8E96] block text-[11px]">Licence Validity:</span>
              <span className="text-[#111827]">{driver.licenceExpiry}</span>
            </div>
            <div>
              <span className="text-[#8B8E96] block text-[11px]">Licence Classes:</span>
              <span className="font-medium text-[#111827]">{driver.licenceClasses.join(', ')}</span>
            </div>
            <div>
              <span className="text-[#8B8E96] block text-[11px]">Relationship:</span>
              <span className="text-[#111827]">{driver.employmentRelationship}</span>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVITY TAB */}
      {activeTab === 'activity' && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-3 text-[12px]">
          <h3 className="text-[14px] font-semibold text-[#111827]">Driver Operational Activity</h3>
          <div className="p-3 bg-[#F8FAFC] rounded-[8px] border border-[#ECEEF3]">
            Currently active on duty with vehicle AMB-007. No safety incidents or licence restrictions recorded.
          </div>
        </div>
      )}

      {/* Reverification Modal */}
      <ConfirmDialog
        isOpen={showReverifyModal}
        onClose={() => setShowReverifyModal(false)}
        onConfirm={handleRequestReverification}
        title="Request Re-Verification for Driver?"
        description="This will issue a new verification link to refresh documents (e.g. expiring licence or medical certificate). The driver's existing approval remains visible during re-evaluation."
        confirmLabel="Issue Re-Verification Link"
      />
    </div>
  );
};
