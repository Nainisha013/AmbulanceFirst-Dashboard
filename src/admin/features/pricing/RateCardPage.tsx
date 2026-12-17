import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, Calculator, Edit, History, Lock, CheckCircle, AlertTriangle } from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';
import { mockApi } from '../../data/mockApi';
import { pricingStore, PricingVersion } from '../../data/pricingStore';
import { getActor } from '../../lib/session';

export const RateCardPage: React.FC = () => {
  const { config, showToast } = usePrototype();
  const navigate = useNavigate();
  const [rateCard, setRateCard] = useState<any>(null);
  const [versions, setVersions] = useState<PricingVersion[]>(pricingStore.getVersions());

  useEffect(() => {
    mockApi.getRateCard().then((rc) => setRateCard(rc));
    return pricingStore.subscribe(() => setVersions(pricingStore.getVersions()));
  }, []);

  if (!rateCard) {
    return <div className="p-8 text-center text-[#6B7280]">Loading rate card…</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[20px] font-semibold text-[#111827]">Active Pricing Rate Card</h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[6px] bg-[#DDF3E4] text-[#15803D] text-[11px] font-medium border border-[#BBF7D0]">
              <CheckCircle className="w-3 h-3 stroke-[1.5]" />
              <span>Active in Dispatch System</span>
            </span>
          </div>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Master rate matrix referenced by Team Leads during automated quotation generation.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            to="/admin/pricing/rate-card/preview"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#111827] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB] transition-colors shadow-xs"
          >
            <Calculator className="w-4 h-4 stroke-[1.5]" />
            <span>Cost Calculator</span>
          </Link>

          {config.features.pricingDrafts ? (
            <Link
              to="/admin/pricing/rate-card/edit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111318] hover:bg-[#23242B] text-white text-[13px] font-medium rounded-[8px] transition-colors shadow-xs"
            >
              <Edit className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Edit Draft</span>
            </Link>
          ) : (
            <button
              disabled
              className="px-4 py-2 bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB] text-[13px] font-medium rounded-[8px] cursor-not-allowed"
              title="Pricing drafts not available yet in prototype mode"
            >
              Draft Editing (Disabled)
            </button>
          )}
        </div>
      </div>

      {!config.features.pricingDrafts && (
        <div className="p-3.5 bg-[#FFF8EB] border border-[#FDE68A] rounded-[10px] text-[13px] text-[#92400E] flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />
          <span>
            <strong>Draft feature disabled:</strong> Rate card is strictly read-only. Turn on "Pricing Draft Editing" in Prototype Controls to enable version staging.
          </span>
        </div>
      )}

      {/* Gap A5: draft -> approval -> publication with separation of duties. */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-[16px] font-semibold text-[#111827]">Rate card versions</h2>
          <span className="text-[12px] text-[#6B7280]">
            A draft is not a price. A version applies to quotations only after approval and publication.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-[#ECEEF3] text-[#6B7280] text-[12px]">
                <th className="pb-3 font-medium">Version</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Base / Per-km</th>
                <th className="pb-3 font-medium">Effective</th>
                <th className="pb-3 font-medium">Author → Approver</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF3]">
              {versions.map((v) => {
                const actor = getActor();
                const canPublish = actor.capabilities.includes('pricing.publish');
                return (
                  <tr key={v.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 font-mono font-semibold text-[#111827]">{v.id}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-[4px] text-[11px] font-medium ${
                          v.status === 'Published'
                            ? 'bg-[#DDF3E4] text-[#15803D]'
                            : v.status === 'Approved'
                              ? 'bg-[#E9EFFC] text-[#1D4ED8]'
                              : v.status === 'Awaiting approval'
                                ? 'bg-[#FFF1DC] text-[#B45309]'
                                : 'bg-[#EEF0F4] text-[#4B5563]'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-[#111827]">
                      ₹{v.baseDispatchFare.toLocaleString('en-IN')} / ₹{v.perKmRate}
                    </td>
                    <td className="py-3 text-[#4B5563]">{v.effectiveDate}</td>
                    <td className="py-3 text-[#4B5563]">
                      {v.createdBy} → {v.approvedBy ?? '—'}
                    </td>
                    <td className="py-3 text-right">
                      {v.status === 'Awaiting approval' && (
                        <button
                          disabled={!canPublish || v.createdById === actor.id}
                          title={
                            !canPublish
                              ? 'Your account cannot approve pricing'
                              : v.createdById === actor.id
                                ? 'The author of a draft cannot approve it'
                                : 'Approve this version'
                          }
                          onClick={() => {
                            const result = pricingStore.approve(v.id, actor);
                            showToast({
                              type: result.ok ? 'success' : 'error',
                              title: result.ok ? 'Version approved' : 'Approval refused',
                              message: result.ok
                                ? `${v.id} can now be published.`
                                : result.message,
                            });
                          }}
                          className="px-3 py-1 text-[12px] font-medium rounded-[8px] border border-[#D9DDE5] bg-white hover:bg-[#F9FAFB] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Approve
                        </button>
                      )}
                      {v.status === 'Approved' && (
                        <button
                          disabled={!canPublish}
                          title={canPublish ? 'Publish this version' : 'Your account cannot publish pricing'}
                          onClick={() => {
                            const result = pricingStore.publish(v.id, actor);
                            showToast({
                              type: result.ok ? 'success' : 'error',
                              title: result.ok ? 'Version published' : 'Publish refused',
                              message: result.ok
                                ? `${v.id} is now the published rate card.`
                                : result.message,
                            });
                          }}
                          className="px-3 py-1 text-[12px] font-medium rounded-[8px] bg-[#111318] text-white hover:bg-[#23242B] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Publish
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rate Card Spec Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-[#ECEEF3] text-[13px]">
          <div>
            <span className="text-[#6B7280]">Rate Card Version:</span>
            <span className="font-mono font-semibold text-[#111827] ml-2">{rateCard.version}</span>
          </div>
          <div>
            <span className="text-[#6B7280]">Effective Since:</span>
            <span className="font-medium text-[#111827] ml-2">{rateCard.effectiveDate}</span>
          </div>
          <div>
            <span className="text-[#6B7280]">Currency Standard:</span>
            <span className="font-medium text-[#111827] ml-2">{rateCard.currency}</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#ECEEF3] text-[#6B7280] text-[12px] font-medium">
                <th className="pb-3 font-medium">Service Classification</th>
                <th className="pb-3 text-right font-medium">Base Dispatch Fare</th>
                <th className="pb-3 text-right font-medium">Per-KM Distance Rate</th>
                <th className="pb-3 text-right font-medium">Clinical Equipment Levy</th>
                <th className="pb-3 text-right font-medium">Crew Surcharge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF3]">
              {rateCard.items.map((item: any, idx: number) => (
                <tr key={idx} className="hover:bg-[#F8FAFC]">
                  <td className="py-3.5 font-semibold text-[#111827]">{item.service}</td>
                  <td className="py-3.5 text-right font-mono text-[#111827] tabular-nums">
                    ₹{item.baseFare.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 text-right font-mono text-[#111827] tabular-nums">
                    ₹{item.perKm}/km
                  </td>
                  <td className="py-3.5 text-right font-mono text-[#6B7280] tabular-nums">
                    ₹{(item.ventilatorCharge || item.incubatorCharge || item.o2Charge || item.medicalTeam || item.portableO2).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 text-right font-mono text-[#6B7280] tabular-nums">
                    ₹{(item.crewSurcharge || item.aviationLevy || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
