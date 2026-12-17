import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, ShieldAlert, Send, ExternalLink, CheckCircle } from 'lucide-react';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { EscalateDialog } from '../../components/feedback/ConfirmDialog';
import { usePrototype } from '../../lib/prototypeContext';
import { mockApi } from '../../data/mockApi';
import { Booking } from '../../types';

export const BookingExceptionPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [showEscalate, setShowEscalate] = useState(false);
  const { showToast } = usePrototype();

  useEffect(() => {
    if (bookingId) {
      mockApi.getBooking(bookingId).then((b) => setBooking(b));
    }
  }, [bookingId]);

  if (!booking) {
    return <div className="p-8 text-center text-[#6B7280]">Loading exception record…</div>;
  }

  const handleEscalate = (role: 'Customer Care' | 'Team Lead', note: string) => {
    showToast({
      type: 'success',
      title: 'Exception escalated',
      message: `Exception forwarded to ${role} with priority flag.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to={`/admin/bookings/${booking.id}`}
          className="p-1.5 text-[#6B7280] hover:text-[#111827] bg-white border border-[#ECEEF3] rounded-[8px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">
            Operational Exception Review: {booking.id}
          </h1>
          <p className="text-[13px] text-[#6B7280]">
            Review bottleneck or SLA deviation for this service booking.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-6">
        <div className="flex items-start gap-3 p-4 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[10px]">
          <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-[14px] font-semibold text-[#991B1B]">
              Active Exception: {booking.exceptionReason || 'Aviation slot rescheduling required'}
            </h3>
            <p className="text-[13px] text-[#B91C1C] mt-1">
              Flight runway clearance slot window expired before transfer departure. Flight charter partner pending revised ATC slot.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px]">
          <div className="space-y-3">
            <h4 className="font-semibold text-[#111827] border-b border-[#ECEEF3] pb-2">
              Canonical Record State
            </h4>
            <div className="flex justify-between py-1 border-b border-[#ECEEF3]">
              <span className="text-[#6B7280]">Booking Status:</span>
              <StatusBadge kind="booking" value={booking.bookingStatusRaw ?? booking.bookingStatus} />
            </div>
            <div className="flex justify-between py-1 border-b border-[#ECEEF3]">
              <span className="text-[#6B7280]">Quotation Status:</span>
              <StatusBadge kind="quotation" value={booking.quotationStatus} />
            </div>
            <div className="flex justify-between py-1 border-b border-[#ECEEF3]">
              <span className="text-[#6B7280]">Service Type:</span>
              <span className="font-medium text-[#111827]">{booking.serviceCategory}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-[#111827] border-b border-[#ECEEF3] pb-2">
              Responsible Role &amp; SLA
            </h4>
            <div className="flex justify-between py-1 border-b border-[#ECEEF3]">
              <span className="text-[#6B7280]">Primary Owner:</span>
              <span className="font-medium text-[#111827]">Team Lead (Air Ambulance Ops)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#ECEEF3]">
              <span className="text-[#6B7280]">Severity:</span>
              <span className="font-semibold text-[#B91C1C]">High / Urgent</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#ECEEF3]">
              <span className="text-[#6B7280]">Elapsed since flag:</span>
              <span className="tabular-nums text-[#111827]">42 minutes</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#ECEEF3] flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/admin/bookings/${booking.id}`}
            className="px-4 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB]"
          >
            Open Related Record
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowEscalate(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-[8px] text-white bg-[#111318] hover:bg-[#23242B]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Escalate to Lead</span>
            </button>

            <button
              disabled
              className="px-4 py-2 text-[13px] font-medium text-[#9CA3AF] bg-[#F3F4F6] border border-[#E5E7EB] rounded-[8px] cursor-not-allowed"
              title="Requires approved permission: Direct operational overrides are restricted"
            >
              Execute Exceptional Action (Disabled)
            </button>
          </div>
        </div>
      </div>

      <EscalateDialog
        isOpen={showEscalate}
        onClose={() => setShowEscalate(false)}
        bookingRef={booking.id}
        onEscalate={handleEscalate}
      />
    </div>
  );
};
