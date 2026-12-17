import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Send, ExternalLink, ArrowLeft, ShieldAlert } from 'lucide-react';
import { FilterBar } from '../../components/data-display/FilterBar';
import { EscalateDialog } from '../../components/feedback/ConfirmDialog';
import { usePrototype } from '../../lib/prototypeContext';
import { mockApi } from '../../data/mockApi';
import { OperationalException } from '../../types';

export const ExceptionsQueuePage: React.FC = () => {
  const { config, showToast } = usePrototype();
  const [exceptions, setExceptions] = useState<OperationalException[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [escalatingRef, setEscalatingRef] = useState<string | null>(null);

  useEffect(() => {
    mockApi.getExceptions().then((data) => setExceptions(data));
  }, []);

  const handleEscalate = (role: 'Customer Care' | 'Team Lead', note: string) => {
    showToast({
      type: 'success',
      title: 'Exception Escalated',
      message: `Escalated ${escalatingRef} to ${role}.`,
    });
    setEscalatingRef(null);
  };

  const filtered = exceptions.filter(
    (e) =>
      !searchQuery ||
      e.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.targetRef.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/audit"
          className="p-1.5 text-[#6B7280] hover:text-[#111827] bg-white border border-[#ECEEF3] rounded-[8px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">
            Operational Exceptions Queue
          </h1>
          <p className="text-[13px] text-[#6B7280]">
            Review open SLA deviations, delays, and mechanical telemetry flags.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-4 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
        <p className="text-[12.5px] text-[#6B7280] leading-relaxed">
          <strong className="text-[#111827]">Admin is oversight only.</strong> Admin watches and
          escalates; an exception is resolved by the role that owns it (Operations, Fleet, or Care
          Coordination). Admin cannot close, resolve or rewrite an exception record.
        </p>
      </div>

      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search exception category or target reference..."
          onReset={() => setSearchQuery('')}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#ECEEF3] text-[#6B7280] text-[12px] font-medium">
                <th className="pb-3 font-medium">Severity</th>
                <th className="pb-3 font-medium">Category</th>
                <th className="pb-3 font-medium">Target Record</th>
                <th className="pb-3 font-medium">Created Time</th>
                <th className="pb-3 font-medium">Owner Role</th>
                <th className="pb-3 font-medium">Resolution State</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF3]">
              {filtered.map((ex) => (
                <tr key={ex.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3.5 pr-3">
                    <span
                      className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold uppercase ${
                        ex.severity === 'Critical' || ex.severity === 'High'
                          ? 'bg-[#FDE3E3] text-[#B91C1C]'
                          : 'bg-[#FFF1DC] text-[#B45309]'
                      }`}
                    >
                      {ex.severity}
                    </span>
                  </td>
                  <td className="py-3.5 pr-3 font-semibold text-[#111827]">
                    {ex.category}
                  </td>
                  <td className="py-3.5 pr-3 font-mono text-[12px]">
                    <Link
                      to={ex.targetRef.startsWith('AF') ? `/admin/bookings/${ex.targetRef}` : `/admin/fleet/${ex.targetRef}`}
                      className="text-[#1565F0] hover:underline"
                    >
                      {ex.targetRef}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-3 text-[#6B7280] tabular-nums text-[12px]">
                    {ex.createdTime}
                  </td>
                  <td className="py-3.5 pr-3 text-[#111827]">{ex.responsibleRole}</td>
                  <td className="py-3.5 pr-3">
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#EEF0F4] text-[#4B5563] text-[11px] font-medium">
                      {ex.resolutionState}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => setEscalatingRef(ex.targetRef)}
                      className="px-3 py-1 text-[12px] font-medium text-[#1565F0] bg-white border border-[#ECEEF3] rounded-[8px] hover:bg-[#F9FAFB]"
                    >
                      Escalate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {escalatingRef && (
        <EscalateDialog
          isOpen={Boolean(escalatingRef)}
          onClose={() => setEscalatingRef(null)}
          bookingRef={escalatingRef}
          onEscalate={handleEscalate}
        />
      )}
    </div>
  );
};
