import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Info, ArrowUpRight, TrendingUp, AlertTriangle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { usePrototype } from '../../lib/prototypeContext';
import { EmptyState } from '../../components/feedback/FeedbackStates';

export const FinanceOverviewPage: React.FC = () => {
  const { config, can } = usePrototype();
  const [activeTab, setActiveTab] = useState<'overview' | 'collections' | 'reconciliation'>('overview');

  // Gap A1: finance is a capability, not a screen.
  if (!can('finance.view')) {
    return (
      <EmptyState
        title="Finance access denied"
        description="Your account does not hold the finance.view capability. Financial oversight is restricted to authorized administrators."
        icon={<Wallet className="w-6 h-6 stroke-[1.5]" />}
      />
    );
  }

  // Gap A6: withheld by default until the money flow is decided (O-02).
  if (!config.features.financeSources) {
    return (
      <EmptyState
        title="Finance withheld pending policy decision"
        description="Collection, custody, payout timing, refunds, tax treatment and invoice ownership are undecided (O-02). No financial figure is displayed until Finance and Legal approve the money flow."
        icon={<Wallet className="w-6 h-6 stroke-[1.5]" />}
      />
    );
  }

  const financeTrend = [
    { month: 'Jun', quoted: 12.4, collected: 8.2 },
    { month: 'Jul', quoted: 14.8, collected: 10.5 },
    { month: 'Aug', quoted: 16.2, collected: 12.1 },
    { month: 'Sep', quoted: 19.5, collected: 14.8 },
    { month: 'Oct', quoted: 18.6, collected: 15.2 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">Commercial &amp; Financial Overview</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Verified financial metrics with strict separation of quoted commitments vs collected funds.
          </p>
        </div>

        {/* Timezone Indicator */}
        <span className="text-[11px] text-[#6B7280] bg-white px-3 py-1.5 rounded-[6px] border border-[#ECEEF3] self-start sm:self-auto">
          Values in INR (₹) · Times in IST
        </span>
      </div>

      {/* Gap A6: illustrative fixtures, never presented as a financial record. */}
      <div className="p-3.5 bg-[#FFF8EB] border border-[#FDE68A] rounded-[10px] text-[13px] text-[#92400E]">
        <strong>Not a financial record.</strong> These figures are seeded fixtures shown only to
        demonstrate layout. Collection, custody, payout, refunds, tax and invoice ownership remain
        undecided (O-02) and must not be used for reconciliation or reporting.
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[#ECEEF3] text-[13px]">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 font-medium transition-colors relative ${
            activeTab === 'overview'
              ? 'text-[#111827] border-b-2 border-[#111827]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Overview &amp; Metrics
        </button>
        <button
          onClick={() => setActiveTab('collections')}
          className={`pb-3 font-medium transition-colors relative ${
            activeTab === 'collections'
              ? 'text-[#111827] border-b-2 border-[#111827]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Collections &amp; Invoices
        </button>
        <button
          onClick={() => setActiveTab('reconciliation')}
          className={`pb-3 font-medium transition-colors relative ${
            activeTab === 'reconciliation'
              ? 'text-[#111827] border-b-2 border-[#111827]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Reconciliation Discrepancies
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Five Separately Defined Metric Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* 1. Quoted */}
            <div className="bg-[#F8FAFC] border border-[#ECEEF3] rounded-[14px] p-4 flex flex-col justify-between h-[124px]">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[#4B5563]">1. Quoted Value</span>
                <span className="text-[#9CA3AF] cursor-help" title="Sum of all issued commercial quotations">ⓘ</span>
              </div>
              <div className="text-[22px] font-semibold text-[#111827] tabular-nums">
                ₹24,80,000
              </div>
              <span className="text-[11px] text-[#6B7280]">Source: quotation_versions</span>
            </div>

            {/* 2. Accepted (not collected) */}
            <div className="bg-[#E8F5EF] border border-[#A7F3D0] rounded-[14px] p-4 flex flex-col justify-between h-[124px]">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[#15803D]">2. Accepted (not collected)</span>
                <span className="text-[#15803D] cursor-help" title="Customer accepted commitment; strictly NOT counted as cash collected">ⓘ</span>
              </div>
              <div className="text-[22px] font-semibold text-[#111827] tabular-nums">
                ₹18,64,500
              </div>
              <span className="text-[11px] text-[#15803D] font-medium">Committed, not collected</span>
            </div>

            {/* 3. Invoiced */}
            <div className="bg-[#F8FAFC] border border-[#ECEEF3] rounded-[14px] p-4 flex flex-col justify-between h-[124px]">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[#4B5563]">3. Invoiced</span>
                <span className="text-[#9CA3AF] cursor-help" title="Tax invoices raised upon trip completion">ⓘ</span>
              </div>
              <div className="text-[22px] font-semibold text-[#111827] tabular-nums">
                ₹16,40,000
              </div>
              <span className="text-[11px] text-[#6B7280]">Source: billing_invoices</span>
            </div>

            {/* 4. Collected */}
            <div className="bg-[#EDF5E8] border border-[#BBF7D0] rounded-[14px] p-4 flex flex-col justify-between h-[124px]">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[#15803D]">4. Collected</span>
                <span className="text-[#15803D] cursor-help" title="Actual bank settlement received via payment gateway or NEFT">ⓘ</span>
              </div>
              <div className="text-[22px] font-semibold text-[#111827] tabular-nums">
                ₹15,20,000
              </div>
              <span className="text-[11px] text-[#15803D]">Settled cash receipts</span>
            </div>

            {/* 5. Outstanding */}
            <div className="bg-[#FFF1DC] border border-[#FDE68A] rounded-[14px] p-4 flex flex-col justify-between h-[124px]">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[#B45309]">5. Outstanding</span>
                <span className="text-[#B45309] cursor-help" title="Invoiced minus collected: pending receivables within credit terms">ⓘ</span>
              </div>
              <div className="text-[22px] font-semibold text-[#111827] tabular-nums">
                ₹1,20,000
              </div>
              <span className="text-[11px] text-[#B45309]">Pending receivables</span>
            </div>
          </div>

          {/* Quoted vs Collected Chart */}
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[16px] font-semibold text-[#111827]">
                  Quoted Commitment vs Collected Cash (Lakhs ₹)
                </h2>
                <div className="flex items-center gap-4 mt-1 text-[12px]">
                  <span className="flex items-center gap-1.5 text-[#111827]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#0E9F5F]" /> Quoted Value
                  </span>
                  <span className="flex items-center gap-1.5 text-[#111827]">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#2563EB]" /> Collected Cash
                  </span>
                </div>
              </div>
            </div>

            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financeTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="quoted" fill="#0E9F5F" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collected" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'collections' && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
          <h2 className="text-[16px] font-semibold text-[#111827] mb-4">Settled Invoices Registry</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#ECEEF3] text-[#6B7280] text-[12px]">
                  <th className="pb-3">Invoice Ref</th>
                  <th className="pb-3">Booking Ref</th>
                  <th className="pb-3">Customer Tier</th>
                  <th className="pb-3">Invoiced Amount</th>
                  <th className="pb-3">Settlement</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF3]">
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="py-3 font-mono font-medium text-[#111827]">INV-2026-0411</td>
                  <td className="py-3 font-mono text-[#1565F0]">AF-2026-00411</td>
                  <td className="py-3 text-[#6B7280]">Partner Hospital Tier-1</td>
                  <td className="py-3 font-semibold text-[#111827]">₹8,500</td>
                  <td className="py-3 text-[#15803D]">NEFT Settled</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#DDF3E4] text-[#15803D] text-[11px] font-medium">
                      Reconciled
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="py-3 font-mono font-medium text-[#111827]">INV-2026-0409</td>
                  <td className="py-3 font-mono text-[#1565F0]">AF-2026-00409</td>
                  <td className="py-3 text-[#6B7280]">Individual Referral</td>
                  <td className="py-3 font-semibold text-[#111827]">₹6,400</td>
                  <td className="py-3 text-[#15803D]">Payment Gateway</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded-[4px] bg-[#DDF3E4] text-[#15803D] text-[11px] font-medium">
                      Reconciled
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'reconciliation' && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
          <h2 className="text-[16px] font-semibold text-[#111827] mb-2">Reconciliation Discrepancies</h2>
          <p className="text-[13px] text-[#6B7280] mb-4">
            Variances between trip telemetry distance and final quotation billing.
          </p>
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#ECEEF3] flex items-center justify-between text-[13px]">
            <div>
              <div className="font-semibold text-[#111827]">AF-2026-00405 (₹450 Toll Variance)</div>
              <div className="text-[12px] text-[#6B7280]">
                Driver reported elevated toll plaza charges due to expressway detour.
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-[6px] bg-[#FFF1DC] text-[#B45309] text-[12px] font-medium">
              Awaiting Team Lead Review
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
