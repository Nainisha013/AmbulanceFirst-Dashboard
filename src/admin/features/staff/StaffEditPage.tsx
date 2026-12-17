import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Shield, CheckCircle, Loader2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { LoadingSkeleton } from '../../components/feedback/LoadingState';
import { usePrototype } from '../../lib/prototypeContext';
import { mockApi } from '../../data/mockApi';
import { StaffMember } from '../../types';

export const StaffEditPage: React.FC = () => {
  const { staffId } = useParams<{ staffId: string }>();
  const navigate = useNavigate();
  const { showToast } = usePrototype();

  const [member, setMember] = useState<StaffMember | null>(null);
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [showStatusConfirm, setShowStatusConfirm] = useState(false);
  const [statusToApply, setStatusToApply] = useState<'Active' | 'Suspended'>('Suspended');

  useEffect(() => {
    if (staffId) {
      mockApi.getStaffMember(staffId).then((data) => {
        if (data) {
          setMember(data);
          setPhone(data.phone);
        }
      });
    }
  }, [staffId]);

  if (!member) {
    return <LoadingSkeleton lines={4} />;
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      member.phone = phone;
      setIsSaving(false);
      showToast({
        type: 'success',
        title: 'Profile Updated',
        message: `Changes to ${member.name}'s contact information saved.`,
      });
      navigate(`/admin/staff/${member.id}`);
    }, 500);
  };

  const handleStatusChangeClick = (newStatus: 'Active' | 'Suspended') => {
    setConflictError(null);

    // Hard Rule check: Suspending driver with active assignment is blocked
    if (newStatus === 'Suspended' && member.assignedVehicleId) {
      setConflictError(
        `Active Assignment Conflict: Cannot suspend driver while assigned to vehicle ${member.assignedVehicleId}. Unassign vehicle in the fleet registry first.`
      );
      return;
    }

    setStatusToApply(newStatus);
    setShowStatusConfirm(true);
  };

  const handleConfirmStatusChange = async (reason?: string) => {
    try {
      await mockApi.updateStaffStatus(member.id, statusToApply, reason || 'Administrative action');
      member.status = statusToApply;
      showToast({
        type: 'success',
        title: 'Account Status Updated',
        message: `${member.name} is now ${statusToApply}. Recorded in audit log.`,
      });
    } catch (err: any) {
      setConflictError(err.message || 'Action failed.');
      throw err;
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to={`/admin/staff/${member.id}`}
          className="p-1.5 text-[#6B7280] hover:text-[#111827] bg-white border border-[#ECEEF3] rounded-[8px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">
            Edit Staff Profile: {member.name}
          </h1>
          <p className="text-[13px] text-[#6B7280]">
            Update contact details or manage authorization status.
          </p>
        </div>
      </div>

      {conflictError && (
        <div className="p-4 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[10px] flex items-start gap-3 text-[13px] text-[#B91C1C]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Operational Conflict:</strong> {conflictError}
          </div>
        </div>
      )}

      {/* Account Status Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111827]">Account Status &amp; Access</h2>
            <p className="text-[12px] text-[#6B7280]">
              Current administrative status determines whether this user can login or execute tasks.
            </p>
          </div>
          <StatusBadge kind="staff" value={member.status} />
        </div>

        <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#ECEEF3] flex flex-wrap items-center justify-between gap-3 text-[13px] mt-4">
          <div>
            <div className="font-medium text-[#111827]">
              {member.status === 'Active' ? 'Account is Currently Active' : 'Account is Suspended'}
            </div>
            <div className="text-[12px] text-[#6B7280]">
              {member.status === 'Active'
                ? 'Authorized for operations, duty rosters, and mobile app access.'
                : 'Access disabled. The staff member cannot log into any platform interface.'}
            </div>
          </div>

          <div>
            {member.status === 'Active' ? (
              <button
                type="button"
                onClick={() => handleStatusChangeClick('Suspended')}
                className="px-4 py-2 text-[13px] font-medium text-white bg-[#E5393B] hover:bg-[#DC2626] rounded-[8px] transition-colors shadow-xs"
              >
                Suspend Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStatusChangeClick('Active')}
                className="px-4 py-2 text-[13px] font-medium text-white bg-[#111318] hover:bg-[#23242B] rounded-[8px] transition-colors shadow-xs"
              >
                Reactivate Account
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSaveProfile} className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-5">
        <h2 className="text-[15px] font-semibold text-[#111827]">Contact Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Full Legal Name
            </label>
            <input
              type="text"
              disabled
              value={member.name}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#ECEEF3] bg-[#F3F4F6] text-[#6B7280] cursor-not-allowed"
              title="Legal identity locked after onboarding"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Work Email
            </label>
            <input
              type="email"
              disabled
              value={member.email}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#ECEEF3] bg-[#F3F4F6] text-[#6B7280] cursor-not-allowed"
              title="Identity email is immutable"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Contact Phone <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Employee ID
            </label>
            <input
              type="text"
              disabled
              value={member.employeeId}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#ECEEF3] bg-[#F3F4F6] text-[#6B7280] font-mono cursor-not-allowed"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#ECEEF3] flex items-center justify-end gap-3">
          <Link
            to={`/admin/staff/${member.id}`}
            className="px-4 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-medium rounded-[8px] text-white bg-[#111318] hover:bg-[#23242B] disabled:opacity-50"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Status Change Confirm Dialog */}
      <ConfirmDialog
        isOpen={showStatusConfirm}
        onClose={() => setShowStatusConfirm(false)}
        onConfirm={handleConfirmStatusChange}
        title={
          statusToApply === 'Suspended'
            ? `Suspend Account for ${member.name}?`
            : `Reactivate Account for ${member.name}?`
        }
        description={
          statusToApply === 'Suspended'
            ? 'Suspending this staff profile will terminate active session tokens and prevent assignment to upcoming dispatch rosters. This action will be audited.'
            : 'Reactivating this account restores full platform and mobile operational access for this staff member.'
        }
        confirmLabel={statusToApply === 'Suspended' ? 'Confirm Suspension' : 'Confirm Reactivation'}
        cancelLabel="Cancel"
        isDestructive={statusToApply === 'Suspended'}
        requireReason={true}
        reasonPlaceholder="Enter operational justification for this status modification..."
      />
    </div>
  );
};
