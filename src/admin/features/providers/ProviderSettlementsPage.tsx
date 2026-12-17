/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ArrowLeft, ShieldCheck, CheckCircle2, Building2 } from 'lucide-react';
import { providerStore } from '../../data/providerStore';
import { usePrototype } from '../../lib/prototypeContext';

export const ProviderSettlementsPage: React.FC = () => {
  const [settlements] = useState(providerStore.getSettlementRecords());
  const { config, can } = usePrototype();

  if (!config.features.financeSources) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 space-y-4 bg-white p-8 rounded-[14px] border border-[#ECEEF3] shadow-xs">
        <DollarSign className="w-12 h-12 text-[#9CA3AF] mx-auto" />
        <h2 className="text-[18px] font-bold text-[#111827]">Settlement Oversight Restricted</h2>
        <p className="text-[13px] text-[#6B7280]">
          Provider commercial settlement oversight is conditional on an executed Finance/Legal contract and verified accounting source. Enable Finance Sources in prototype controls to preview.
        </p>
        <Link to="/admin/providers" className="inline-block px-4 py-2 bg-[#1565F0] text-white rounded-[8px] text-[13px]">
          Return to Provider Governance
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/providers"
            className="p-2 bg-white border border-[#D9DDE5] rounded-[8px] text-[#374151] hover:bg-[#F9FAFB]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#6B7280]">
              <span>Care Provider Governance</span>
              <span>/</span>
              <span className="text-[#1565F0]">Commercial Settlements</span>
            </div>
            <h1 className="text-[22px] font-bold text-[#111827] mt-0.5">Provider Settlement &amp; Commission Oversight</h1>
          </div>
        </div>
      </div>

      {/* Gap A6: provider payout mechanics are undecided; the split is economics, not a
          settlement instruction. */}
      <div className="p-3.5 bg-[#FFF8EB] border border-[#FDE68A] rounded-[10px] text-[13px] text-[#92400E]">
        <strong>Read-only illustration.</strong> The 10% / 90% split is a confirmed economic
        decision (D-03), but collection, custody, payout timing, refunds, tax and invoice issuer are
        not decided (O-02). No provider balance, payout obligation or payment status is asserted
        here, and nothing on this screen can initiate a transfer.
      </div>

      {/* Economics explanation card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-[12px] border border-[#ECEEF3] shadow-xs space-y-2">
          <div className="text-[12px] font-semibold text-[#1565F0] uppercase">Home Service Economic Split</div>
          <div className="text-[20px] font-bold text-[#111827]">10% Platform / 90% Provider</div>
          <p className="text-[12px] text-[#6B7280]">
            Platform retains 10% share of home service fee; provider receives 90% share.
          </p>
        </div>

        <div className="bg-white p-5 rounded-[12px] border border-[#ECEEF3] shadow-xs space-y-2">
          <div className="text-[12px] font-semibold text-[#7E22CE] uppercase">Rehabilitation Commission</div>
          <div className="text-[20px] font-bold text-[#111827]">0% Platform Commission</div>
          <p className="text-[12px] text-[#6B7280]">
            Rehabilitation is a booking connection with no platform commission calculated.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-[14px] border border-[#ECEEF3] shadow-xs overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#ECEEF3] text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">
              <th className="py-3.5 px-5">Visit Ref / Date</th>
              <th className="py-3.5 px-4">Provider Name</th>
              <th className="py-3.5 px-4">Service Type</th>
              <th className="py-3.5 px-4">Service Fee Total</th>
              <th className="py-3.5 px-4">Platform Share</th>
              <th className="py-3.5 px-4">Provider Share (90% / 100%)</th>
              <th className="py-3.5 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECEEF3] text-[13px] text-[#374151]">
            {settlements.map((s) => (
              <tr key={s.id} className="hover:bg-[#F9FAFB]">
                <td className="py-4 px-5">
                  <div className="font-semibold text-[#111827]">{s.visitRef}</div>
                  <div className="text-[11px] text-[#8B8E96]">{s.date}</div>
                </td>
                <td className="py-4 px-4 font-medium text-[#111827]">{s.providerName}</td>
                <td className="py-4 px-4">
                  <span className={`px-2.5 py-0.5 rounded-[6px] text-[11px] font-semibold ${
                    s.serviceType === 'Home Service' ? 'bg-[#EFF6FF] text-[#1565F0]' : 'bg-[#F3E8FF] text-[#7E22CE]'
                  }`}>
                    {s.serviceType}
                  </span>
                </td>
                <td className="py-4 px-4 font-mono font-medium text-[#111827]">₹{s.serviceFeeTotal.toLocaleString()}</td>
                <td className="py-4 px-4 font-mono font-medium text-[#15803D]">₹{s.platformShare.toLocaleString()}</td>
                <td className="py-4 px-4 font-mono font-medium text-[#111827]">₹{s.providerShare.toLocaleString()}</td>
                <td className="py-4 px-5 text-right">
                  <span className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold ${
                    s.settlementStatus === 'Approved' ? 'bg-[#DDF3E4] text-[#15803D]' : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}>
                    {s.settlementStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
