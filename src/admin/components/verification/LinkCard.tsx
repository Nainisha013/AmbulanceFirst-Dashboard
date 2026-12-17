// Shared LinkCard component for verification link management
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Link2,
  Copy,
  Send,
  RefreshCw,
  Ban,
  Calendar,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { VerificationLink } from '../../types';
import { verificationStore } from '../../data/verificationStore';
import { usePrototype } from '../../lib/prototypeContext';
import { ConfirmDialog } from '../feedback/ConfirmDialog';

interface LinkCardProps {
  applicationId: string;
  link: VerificationLink;
  onUpdate?: () => void;
  showPreviewAction?: boolean;
}

export const LinkCard: React.FC<LinkCardProps> = ({
  applicationId,
  link,
  onUpdate,
  showPreviewAction = true,
}) => {
  const { config, showToast } = usePrototype();
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [revokeReason, setRevokeReason] = useState('Driver requested new link');
  const [extendDays, setExtendDays] = useState(7);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Submitted':
        return 'bg-[#DDF3E4] text-[#15803D] border-[#BBF7D0]';
      case 'In progress':
      case 'Opened':
        return 'bg-[#E9EFFC] text-[#1D4ED8] border-[#BFDBFE]';
      case 'Sent (mock delivery)':
        return 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]';
      case 'Expired':
        return 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]';
      case 'Revoked':
        return 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]';
      default:
        return 'bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]';
    }
  };

  const handleCopyLink = () => {
    verificationStore.copyLink(applicationId, config.signedInAdmin);
    navigator.clipboard?.writeText?.(`${window.location.origin}/#/verify/${link.token}`);
    showToast({
      type: 'success',
      title: 'Verification Link Copied',
      message: 'Portal link copied to clipboard. Logged to application history.',
    });
    onUpdate?.();
  };

  const handleResend = () => {
    verificationStore.resendLink(applicationId, config.signedInAdmin);
    showToast({
      type: 'success',
      title: 'Verification Reminder Dispatched',
      message: `Sent (mock delivery) via ${link.channel} to ${link.recipientContactMasked}.`,
    });
    onUpdate?.();
  };

  const handleRegenerateConfirm = () => {
    verificationStore.regenerateLink(applicationId, config.signedInAdmin, 'Admin regenerated link token');
    showToast({
      type: 'success',
      title: 'Link Regenerated',
      message: 'Old link invalidated. New link dispatched (mock delivery).',
    });
    setShowRegenerateModal(false);
    onUpdate?.();
  };

  const handleRevokeConfirm = () => {
    verificationStore.revokeLink(applicationId, config.signedInAdmin, revokeReason);
    showToast({
      type: 'warning',
      title: 'Link Revoked',
      message: 'Verification link has been permanently revoked.',
    });
    setShowRevokeModal(false);
    onUpdate?.();
  };

  const handleExtendConfirm = () => {
    verificationStore.extendLinkExpiry(applicationId, config.signedInAdmin, extendDays, 'Extended by admin request');
    showToast({
      type: 'success',
      title: 'Expiry Extended',
      message: `Link validity extended by ${extendDays} days.`,
    });
    setShowExtendModal(false);
    onUpdate?.();
  };

  const isUsable = link.status !== 'Revoked' && link.status !== 'Expired';

  return (
    <div className="bg-white rounded-[12px] border border-[#ECEEF3] p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECEEF3]">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#1565F0] stroke-[1.5]" />
          <h3 className="text-[14px] font-semibold text-[#111827]">
            Secure Verification Link
          </h3>
          <span
            className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold border ${getStatusBadge(
              link.status
            )}`}
          >
            {link.status}
          </span>
        </div>

        {showPreviewAction && isUsable && (
          <Link
            to={`/verify/${link.token}/overview`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EEF4FF] hover:bg-[#DBEAFE] text-[#1D4ED8] rounded-[6px] text-[12px] font-medium transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Portal as Recipient</span>
          </Link>
        )}
      </div>

      {/* Grid details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-[12px]">
        <div>
          <span className="text-[#8B8E96] block text-[11px] font-medium">Recipient</span>
          <span className="font-semibold text-[#111827] mt-0.5 block">{link.recipientName}</span>
          <span className="text-[#6B7280] text-[11px] font-mono">{link.recipientContactMasked}</span>
        </div>

        <div>
          <span className="text-[#8B8E96] block text-[11px] font-medium">Channel</span>
          <span className="font-medium text-[#111827] mt-0.5 block">{link.channel}</span>
          <span className="text-[10px] text-[#B45309] font-medium">Mock delivery · unconfirmed</span>
        </div>

        <div>
          <span className="text-[#8B8E96] block text-[11px] font-medium">Activity</span>
          <div className="text-[#374151] mt-0.5">
            Sent: <span className="font-medium">{link.sentTime || '—'}</span>
          </div>
          <div className="text-[#6B7280] text-[11px]">
            Opened: {link.openedTime || 'Not yet opened'}
          </div>
        </div>

        <div>
          <span className="text-[#8B8E96] block text-[11px] font-medium">Expiry</span>
          <span className="font-medium text-[#111827] mt-0.5 block">{link.expiryTime}</span>
          <span className="text-[10px] text-[#6B7280]">Attempts: {link.attemptsCount} / {link.maxAttempts}</span>
        </div>
      </div>

      {/* Masked URL Bar */}
      <div className="p-2.5 bg-[#F9FAFB] rounded-[8px] border border-[#ECEEF3] flex items-center justify-between gap-3 text-[12px]">
        <div className="flex items-center gap-2 truncate">
          <span className="text-[#8B8E96] font-mono text-[11px] shrink-0">PORTAL LINK:</span>
          <span className="font-mono text-[#374151] truncate select-all">
            {window.location.origin}/#/verify/{link.token.slice(0, 7)}••••••••
          </span>
        </div>

        <button
          onClick={handleCopyLink}
          disabled={!isUsable}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium bg-white border border-[#D9DDE5] hover:bg-[#F3F4F6] text-[#111827] rounded-[6px] transition-colors shrink-0 disabled:opacity-40"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>Copy Link</span>
        </button>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleResend}
            disabled={!isUsable}
            className="px-3 py-1.5 text-[12px] font-medium text-[#111827] bg-white border border-[#ECEEF3] hover:bg-[#F9FAFB] rounded-[6px] transition-colors disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Resend</span>
          </button>

          <button
            onClick={() => setShowRegenerateModal(true)}
            className="px-3 py-1.5 text-[12px] font-medium text-[#111827] bg-white border border-[#ECEEF3] hover:bg-[#F9FAFB] rounded-[6px] transition-colors inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Regenerate</span>
          </button>

          <button
            onClick={() => setShowExtendModal(true)}
            disabled={!isUsable}
            className="px-3 py-1.5 text-[12px] font-medium text-[#111827] bg-white border border-[#ECEEF3] hover:bg-[#F9FAFB] rounded-[6px] transition-colors disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Extend Expiry</span>
          </button>
        </div>

        <button
          onClick={() => setShowRevokeModal(true)}
          disabled={!isUsable}
          className="px-3 py-1.5 text-[12px] font-medium text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#FDE3E3] rounded-[6px] transition-colors disabled:opacity-40 inline-flex items-center gap-1.5"
        >
          <Ban className="w-3.5 h-3.5" />
          <span>Revoke Link</span>
        </button>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={showRegenerateModal}
        onClose={() => setShowRegenerateModal(false)}
        onConfirm={handleRegenerateConfirm}
        title="Regenerate Verification Link?"
        description="Regenerating creates a brand new secure token. The recipient's previous link will become immediately invalid. Any saved draft on their device will need re-association."
        confirmLabel="Regenerate & Dispatched"
      />

      <ConfirmDialog
        isOpen={showRevokeModal}
        onClose={() => setShowRevokeModal(false)}
        onConfirm={handleRevokeConfirm}
        title="Permanently Revoke Verification Link?"
        description="Once revoked, the recipient will receive a neutral 'Link revoked' message upon opening. This action is audited and cannot be undone."
        confirmLabel="Revoke Link"
        variant="danger"
      />

      {showExtendModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-[14px] p-6 max-w-md w-full shadow-xl space-y-4">
            <h3 className="text-[16px] font-semibold text-[#111827]">Extend Link Validity</h3>
            <p className="text-[13px] text-[#6B7280]">
              Select additional days to extend the expiration window for {link.recipientName}. Max extension is 14 days per request.
            </p>
            <div>
              <label className="block text-[12px] font-medium text-[#374151] mb-1">
                Additional Validity Days
              </label>
              <select
                value={extendDays}
                onChange={(e) => setExtendDays(Number(e.target.value))}
                className="w-full p-2.5 rounded-[8px] border border-[#D9DDE5] text-[13px]"
              >
                <option value={3}>3 Days</option>
                <option value={7}>7 Days (Standard)</option>
                <option value={10}>10 Days</option>
                <option value={14}>14 Days (Maximum)</option>
              </select>
            </div>
            <div className="pt-3 flex justify-end gap-2 border-t border-[#ECEEF3]">
              <button
                onClick={() => setShowExtendModal(false)}
                className="px-4 py-2 text-[13px] font-medium text-[#374151] hover:bg-[#F9FAFB] rounded-[8px]"
              >
                Cancel
              </button>
              <button
                onClick={handleExtendConfirm}
                className="px-4 py-2 bg-[#111318] text-white text-[13px] font-medium rounded-[8px]"
              >
                Confirm Extension
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
