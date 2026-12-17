import React, { useState } from 'react';
import { useLocation, useNavigate, Link, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ArrowLeft, Loader2, Edit, AlertTriangle } from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';
import { auditStore } from '../../data/auditStore';
import { DRUG_CATALOG, AmbulanceLevel } from '../../data/drugCatalog';

export const CrewReviewPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { auditId } = useParams<{ auditId: string }>();
  const { config, showToast } = usePrototype();

  const stateData = location.state || {};
  const results: Record<string, 'present' | 'absent' | 'unchecked'> = stateData.results || {};
  const notes: Record<string, string> = stateData.notes || {};
  const level: AmbulanceLevel = stateData.level || 'ALS';
  const vehicleId: string = stateData.vehicleId || 'AMB-007';

  const [attested, setAttested] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalItems = Object.keys(results).length || 50;
  const presentCount = Object.values(results).filter((r) => r === 'present').length;
  const absentCount = Object.values(results).filter((r) => r === 'absent').length;
  const uncheckedCount = Object.values(results).filter((r) => r === 'unchecked').length;

  // Separate absent items into baseline (P) vs conditional (T or N)
  const absentItems = Object.entries(results)
    .filter(([_, r]) => r === 'absent')
    .map(([id]) => DRUG_CATALOG.find((c) => c.id === id)!)
    .filter(Boolean);

  const baselineAbsent = absentItems.filter((i) => i.levelCodes[level] === 'P');
  const conditionalAbsent = absentItems.filter((i) => i.levelCodes[level] !== 'P');

  const handleSubmit = async () => {
    if (uncheckedCount > 0 || !attested) return;
    setIsSubmitting(true);

    // Simulate 900ms backend latency
    setTimeout(async () => {
      setIsSubmitting(false);

      if (config.crewScenario === 'network_failure') {
        // Scenario failure
        navigate(`/crew/audit/fail/done`, {
          state: { isFailure: true, vehicleId, level },
        });
        return;
      }

      // Successful submission
      try {
        const auditItems = Object.entries(results).map(([id, r]) => {
          const item = DRUG_CATALOG.find((c) => c.id === id)!;
          const code = item.levelCodes[level];
          let group: 'baseline' | 'conditional' | 'neonatal' = 'baseline';
          if (code === 'T') group = 'conditional';
          if (code === 'N') group = 'neonatal';

          return {
            candidateId: id,
            name: item.name,
            group,
            result: r as any,
            note: notes[id],
          };
        });

        const created = await auditStore.submitCrewAudit({
          ambulanceId: vehicleId,
          ambulanceLevel: level,
          auditorId: 'STF-101',
          auditorName: 'Ravi K.',
          auditorRole: 'Driver',
          startedAt: 'Today',
          attestationAt: 'Just now',
          overallRemarks: remarks,
          items: auditItems,
          totalItemsCount: totalItems,
          totalCheckedCount: totalItems - uncheckedCount,
          totalItemsChecked: totalItems - uncheckedCount,
          presentCount,
          baselineAbsentCount: baselineAbsent.length,
          conditionalAbsentCount: conditionalAbsent.length,
          status: 'Submitted',
        });

        showToast({
          type: 'success',
          title: 'Audit Submitted',
          message: `Audit recorded as ${created.id}.`,
        });

        navigate(`/crew/audit/${created.id}/done`, {
          state: { audit: created, vehicleId, level },
        });
      } catch (err) {
        navigate(`/crew/audit/fail/done`, {
          state: { isFailure: true, vehicleId, level },
        });
      }
    }, 900);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Link
          to={`/crew/audit/${auditId || 'new'}/check`}
          className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded-md"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">Review Audit Summary</h1>
          <p className="text-[12px] text-[#6B7280]">
            {vehicleId} · {level} · Verify answers before submission
          </p>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="p-3 bg-white rounded-[10px] border border-[#ECEEF3]">
          <div className="text-[11px] text-[#6B7280]">Total</div>
          <div className="text-[18px] font-bold text-[#111827]">{totalItems}</div>
        </div>
        <div className="p-3 bg-[#DDF3E4] rounded-[10px] border border-[#BBF7D0]">
          <div className="text-[11px] text-[#15803D]">Present</div>
          <div className="text-[18px] font-bold text-[#15803D]">{presentCount}</div>
        </div>
        <div className="p-3 bg-[#FDE3E3] rounded-[10px] border border-[#FCA5A5]">
          <div className="text-[11px] text-[#B91C1C]">Absent</div>
          <div className="text-[18px] font-bold text-[#B91C1C]">{absentCount}</div>
        </div>
        <div className="p-3 bg-[#F1F5FD] rounded-[10px] border border-[#BFDBFE]">
          <div className="text-[11px] text-[#1D4ED8]">Unchecked</div>
          <div className="text-[18px] font-bold text-[#1D4ED8]">{uncheckedCount}</div>
        </div>
      </div>

      {/* Unchecked Blocking Warning */}
      {uncheckedCount > 0 && (
        <div className="p-3.5 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[10px] flex items-start gap-2.5 text-[12px] text-[#B91C1C]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block">
              {uncheckedCount} items are still unchecked!
            </span>
            <span>You must explicitly mark every item Present or Absent before submitting.</span>
            <Link
              to={`/crew/audit/${auditId || 'new'}/check`}
              className="block mt-1 font-semibold text-[#991B1B] underline"
            >
              Go to first unchecked item →
            </Link>
          </div>
        </div>
      )}

      {/* Absent Items List */}
      <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3] space-y-3">
        <h2 className="text-[14px] font-semibold text-[#111827]">
          Items Marked Absent ({absentCount})
        </h2>

        {absentItems.length === 0 ? (
          <div className="text-[12px] text-[#15803D] flex items-center gap-1.5 py-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>All items on this vehicle are marked Present.</span>
          </div>
        ) : (
          <div className="space-y-3 text-[12px]">
            {/* Baseline Absent */}
            {baselineAbsent.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-[#B91C1C] uppercase tracking-wider block mb-1">
                  Baseline Gaps ({baselineAbsent.length})
                </span>
                <div className="divide-y divide-[#ECEEF3]">
                  {baselineAbsent.map((item) => (
                    <div key={item.id} className="py-2 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-[#111827]">{item.name}</div>
                        {notes[item.id] && (
                          <div className="text-[11px] text-[#6B7280]">Note: {notes[item.id]}</div>
                        )}
                      </div>
                      <Link
                        to={`/crew/audit/${auditId || 'new'}/check`}
                        className="text-[11px] text-[#1565F0] hover:underline"
                      >
                        Edit
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Conditional Absent */}
            {conditionalAbsent.length > 0 && (
              <div className="pt-2 border-t border-[#ECEEF3]">
                <span className="text-[11px] font-bold text-[#B45309] uppercase tracking-wider block mb-1">
                  Conditional / Neonatal Gaps ({conditionalAbsent.length})
                </span>
                <div className="divide-y divide-[#ECEEF3]">
                  {conditionalAbsent.map((item) => (
                    <div key={item.id} className="py-2 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-[#111827]">{item.name}</div>
                        {notes[item.id] && (
                          <div className="text-[11px] text-[#6B7280]">Note: {notes[item.id]}</div>
                        )}
                      </div>
                      <Link
                        to={`/crew/audit/${auditId || 'new'}/check`}
                        className="text-[11px] text-[#1565F0] hover:underline"
                      >
                        Edit
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Remarks */}
      <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3] space-y-2">
        <label className="block text-[13px] font-semibold text-[#111827]">
          Overall Shift Remarks (Optional)
        </label>
        <textarea
          maxLength={300}
          rows={2}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="General equipment notes, seal numbers, or handover observations..."
          className="w-full p-2.5 rounded-[8px] border border-[#D9DDE5] text-[12px] text-[#111827] focus:ring-1 focus:ring-[#2563EB]"
        />
        <div className="text-[10px] text-[#9CA3AF] text-right">{remarks.length} / 300 chars</div>
      </div>

      {/* Attestation Checkbox (Required) */}
      <div className="bg-[#F8FAFC] p-3.5 rounded-[10px] border border-[#ECEEF3] space-y-2">
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={attested}
            onChange={(e) => setAttested(e.target.checked)}
            className="w-4 h-4 rounded text-[#111827] mt-0.5"
          />
          <span className="text-[12px] text-[#374151] leading-snug">
            <strong>Required Attestation:</strong> I physically checked these items on this vehicle at the time of this audit and confirm the recorded inventory status.
          </span>
        </label>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="button"
          disabled={uncheckedCount > 0 || !attested || isSubmitting}
          onClick={handleSubmit}
          className="w-full py-3.5 px-4 rounded-[10px] bg-[#111318] hover:bg-[#23242B] text-white text-[14px] font-medium flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-40 transition-colors shadow-xs"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Transmitting Audit…</span>
            </>
          ) : (
            <span>Submit Audit to Team</span>
          )}
        </button>
      </div>
    </div>
  );
};

export const CrewDonePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { auditId } = useParams<{ auditId: string }>();

  const isFailure = location.state?.isFailure || auditId === 'fail';
  const audit = location.state?.audit;
  const vehicleId = location.state?.vehicleId || 'AMB-007';

  return (
    <div className="py-6 space-y-5 text-center">
      {isFailure ? (
        /* Failure Screen */
        <div className="bg-white rounded-[14px] p-6 border border-[#FDE3E3] shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto border border-[#FCA5A5]">
            <AlertTriangle className="w-7 h-7 stroke-[1.5]" />
          </div>

          <div>
            <h1 className="text-[18px] font-bold text-[#991B1B]">
              Not submitted yet. Your team hasn't received this audit.
            </h1>
            <p className="text-[12px] text-[#6B7280] mt-1.5 leading-relaxed">
              We encountered a simulated network failure while syncing with the fleet dispatch API. Your answers remain safely saved on this device.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => navigate(-1)}
              className="w-full py-3 bg-[#111318] text-white rounded-[8px] text-[13px] font-medium min-h-[44px]"
            >
              Retry Submission
            </button>
            <Link
              to="/crew/home"
              className="py-2 text-[12px] text-[#6B7280] hover:underline"
            >
              Back to Home (Saved locally)
            </Link>
          </div>
        </div>
      ) : (
        /* Success Screen */
        <div className="bg-white rounded-[14px] p-6 border border-[#ECEEF3] shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#DDF3E4] text-[#15803D] flex items-center justify-center mx-auto border border-[#BBF7D0]">
            <CheckCircle2 className="w-8 h-8 stroke-[1.5]" />
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
              AUDIT RECORDED
            </span>
            <h1 className="text-[18px] font-bold text-[#111827] mt-0.5">
              Audit Submitted Successfully
            </h1>
            <p className="text-[12px] text-[#6B7280] mt-1">
              Admin, dispatchers, and your team can now see this vehicle's verified checklist.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] text-[12px] text-left space-y-1.5 font-mono">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Audit Reference:</span>
              <span className="font-bold text-[#111827]">{audit?.id || 'AUD-2026-00435'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Vehicle ID:</span>
              <span className="text-[#111827]">{vehicleId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Baseline Gaps:</span>
              <span className="text-[#B91C1C] font-bold">{audit?.baselineAbsentCount || 0}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/crew/home"
              className="w-full py-3 bg-[#111318] hover:bg-[#23242B] text-white rounded-[8px] text-[13px] font-medium min-h-[44px] flex items-center justify-center"
            >
              Back to Home
            </Link>
            <Link
              to={`/crew/audit/${audit?.id || 'AUD-2026-00411'}`}
              className="w-full py-2.5 bg-white border border-[#D9DDE5] text-[#374151] rounded-[8px] text-[12px] font-medium min-h-[44px] flex items-center justify-center"
            >
              View Submitted Audit
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export const CrewHistoryPage: React.FC = () => {
  const vehicleId = 'AMB-007';
  const audits = auditStore.getAuditsForVehicle(vehicleId);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link to="/crew/home" className="p-1.5 text-[#6B7280] hover:text-[#111827]">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-[18px] font-semibold text-[#111827]">Past Audits: {vehicleId}</h1>
          <p className="text-[12px] text-[#6B7280]">Recent 10 inspection submissions</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {audits.map((a) => (
          <Link
            key={a.id}
            to={`/crew/audit/${a.id}`}
            className="block p-3.5 bg-white rounded-[10px] border border-[#ECEEF3] hover:border-[#D1D5DB] text-[13px] transition-colors"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono font-bold text-[#111827]">{a.id}</span>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                  a.status === 'Superseded'
                    ? 'bg-[#F3F4F6] text-[#6B7280]'
                    : 'bg-[#DDF3E4] text-[#15803D]'
                }`}
              >
                {a.status}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
              <span>By {a.auditorName} ({a.auditorRole})</span>
              <span>{a.submittedAt}</span>
            </div>

            {a.baselineAbsentCount > 0 && (
              <div className="mt-2 text-[11px] text-[#B91C1C] font-medium">
                • {a.baselineAbsentCount} baseline items absent
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
};

export const CrewAuditViewPage: React.FC = () => {
  const { auditId } = useParams<{ auditId: string }>();
  const navigate = useNavigate();
  const audit = auditStore.getAudit(auditId || 'AUD-2026-00411') || auditStore.getAudits()[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/crew/home" className="p-1.5 text-[#6B7280] hover:text-[#111827]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-[17px] font-semibold text-[#111827]">Audit: {audit.id}</h1>
            <p className="text-[11px] text-[#6B7280]">Read-only submission view</p>
          </div>
        </div>

        <span className="px-2 py-0.5 rounded bg-[#DDF3E4] text-[#15803D] font-medium text-[11px]">
          {audit.status}
        </span>
      </div>

      {/* Corrected Audit Action */}
      <div className="p-3 bg-[#F1F5FD] border border-[#BFDBFE] rounded-[8px] flex items-center justify-between text-[12px]">
        <span className="text-[#1D4ED8]">Found an error in this record?</span>
        <button
          onClick={() => navigate(`/crew/audit/start?supersedes=${audit.id}`)}
          className="px-2.5 py-1 bg-[#1565F0] text-white font-medium rounded-[6px]"
        >
          Start Corrected Audit
        </button>
      </div>

      {/* Items Summary Table */}
      <div className="bg-white rounded-[12px] border border-[#ECEEF3] divide-y divide-[#ECEEF3] text-[13px]">
        {audit.items.slice(0, 15).map((item) => (
          <div key={item.candidateId} className="p-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-medium text-[#111827]">{item.name}</div>
              {item.note && <div className="text-[11px] text-[#6B7280]">Note: {item.note}</div>}
            </div>
            <span
              className={`px-2 py-0.5 rounded font-medium text-[11px] uppercase ${
                item.result === 'present'
                  ? 'bg-[#DDF3E4] text-[#15803D]'
                  : 'bg-[#FDE3E3] text-[#B91C1C]'
              }`}
            >
              {item.result}
            </span>
          </div>
        ))}
        {audit.items.length > 15 && (
          <div className="p-2.5 text-center text-[12px] text-[#6B7280] bg-[#F9FAFB]">
            + {audit.items.length - 15} more items verified
          </div>
        )}
      </div>
    </div>
  );
};
