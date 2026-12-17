import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  Copy,
  ExternalLink,
  Shield,
  Smartphone,
  Stethoscope,
  Headphones,
} from 'lucide-react';
import { StaffMember, VerificationApplication, VerificationLink } from '../../types';
import { usePrototype } from '../../lib/prototypeContext';
import { LinkCard } from '../../components/verification/LinkCard';

export const StaffResultPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = usePrototype();

  const staff: StaffMember = location.state?.staffMember || {
    id: 'STF-201',
    name: 'Dr. Priya Nambiar',
    email: 'priya.n@ambulancefirst.org',
    phone: '+91 98451 99201',
    role: 'Doctor',
    employeeId: 'DOC-2026-008',
    status: 'Invited',
    verificationStatus: 'AWAITING_DOCUMENTS',
    qualificationsComplete: false,
    qualificationsProgress: 20,
    registrationNumber: 'KMC-78912-MD',
    specialty: 'Emergency Medicine & Critical Care',
    joinedDate: '30 Oct 2026',
    applicationId: 'APP-2026-00103',
  };

  const application: VerificationApplication | undefined = location.state?.application;
  const link: VerificationLink | undefined = location.state?.link;
  const isClinical = location.state?.isClinical ?? (staff.role === 'Doctor' || staff.role === 'Nurse');

  const token = link?.token || 'mock-doc-token-123';
  const portalUrl = `${window.location.origin}/#/verify/${token}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText?.(portalUrl);
    showToast({
      type: 'info',
      title: 'Link Copied',
      message: 'Secure link copied to clipboard.',
    });
  };

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-6">
      {/* Confirmation Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-7 shadow-xs text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[#DDF3E4] text-[#15803D] flex items-center justify-center mx-auto border border-[#BBF7D0]">
          <CheckCircle2 className="w-8 h-8 stroke-[1.5]" />
        </div>

        <div>
          <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider">
            {isClinical ? 'VERIFICATION APPLICATION DISPATCHED · ADM-S49' : 'OPERATOR ACCOUNT PROVISIONED'}
          </span>
          <h1 className="text-[20px] font-semibold text-[#111827] mt-1">
            {isClinical ? `${staff.role} Verification Link Generated` : 'Operator Profile Created'}
          </h1>
          <p className="text-[13px] text-[#6B7280] max-w-md mx-auto mt-1">
            {isClinical
              ? `A single-use verification link has been dispatched via mock SMS and email to ${staff.name}.`
              : `Direct system invitation email sent to ${staff.email}.`}
          </p>
        </div>

        {/* Summary card */}
        <div className="p-4 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] text-left text-[13px] space-y-2 max-w-md mx-auto">
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Staff Member:</span>
            <span className="font-semibold text-[#111827]">{staff.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Role:</span>
            <span className="font-medium text-[#111827] flex items-center gap-1.5">
              {staff.role === 'Doctor' && <Stethoscope className="w-3.5 h-3.5 text-[#2563EB]" />}
              {staff.role === 'Nurse' && <Stethoscope className="w-3.5 h-3.5 text-[#0D9488]" />}
              {staff.role === 'Operator' && <Headphones className="w-3.5 h-3.5 text-[#6B7280]" />}
              {staff.role}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Employee ID:</span>
            <span className="font-mono text-[#111827]">{staff.employeeId}</span>
          </div>
          {isClinical && application && (
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Application ID:</span>
              <span className="font-mono font-semibold text-[#2563EB]">{application.id}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#6B7280]">Status:</span>
            <span className="font-medium text-[#B45309] bg-[#FFF1DC] px-2 py-0.5 rounded-[4px] text-[11px]">
              {isClinical ? 'Awaiting Documents' : 'Invited'}
            </span>
          </div>
        </div>

        {/* If clinical, show the active LinkCard component */}
        {isClinical && link && application && (
          <div className="text-left max-w-md mx-auto pt-2">
            <LinkCard link={link} applicationId={application.id} />
          </div>
        )}

        <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
          {isClinical ? (
            <>
              <button
                onClick={() => window.open(portalUrl, '_blank')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#111318] hover:bg-[#23242B] rounded-[8px]"
              >
                <Smartphone className="w-4 h-4 stroke-[1.5]" />
                <span>Open Verification Portal as Recipient</span>
                <ExternalLink className="w-3 h-3 ml-1" />
              </button>
              <Link
                to={application ? `/admin/verification/${application.id}` : '/admin/verification'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB]"
              >
                <Shield className="w-4 h-4 stroke-[1.5]" />
                <span>Open Review Workspace</span>
              </Link>
            </>
          ) : (
            <button
              onClick={handleCopyLink}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB]"
            >
              <Copy className="w-4 h-4 stroke-[1.5]" />
              <span>Copy Invitation Link</span>
            </button>
          )}

          <Link
            to="/admin/staff"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#6B7280] hover:text-[#111827]"
          >
            <span>Return to Staff Directory</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
