import React, { useMemo, useState } from 'react';
import { Wallet } from 'lucide-react';
import { EmptyState } from '../../components/feedback/FeedbackStates';
import { FilterBar } from '../../components/data-display/FilterBar';
import { providerStore } from '../../data/providerStore';
import { usePrototype } from '../../lib/prototypeContext';

type PaymentCategory = 'customer' | 'provider';
type PaymentFilter = 'all' | PaymentCategory;

interface PaymentRow {
  id: string;
  reference: string;
  relatedReference: string;
  party: string;
  category: PaymentCategory;
  method: string;
  amount: number;
  amountLabel: string;
  status: string;
  statusDetail?: string;
  date: string;
}

const customerPayments: PaymentRow[] = [
  {
    id: 'PAY-2026-0411',
    reference: 'PAY-2026-0411',
    relatedReference: 'AF-2026-00411',
    party: 'Partner Hospital Tier-1',
    category: 'customer',
    method: 'NEFT',
    amount: 8500,
    amountLabel: 'Paid amount',
    status: 'Payment Done',
    date: '2026-10-30',
  },
  {
    id: 'PAY-2026-0409',
    reference: 'PAY-2026-0409',
    relatedReference: 'AF-2026-00409',
    party: 'Individual Referral',
    category: 'customer',
    method: 'Payment Gateway',
    amount: 6400,
    amountLabel: 'Paid amount',
    status: 'Payment Done',
    date: '2026-10-29',
  },
];

const formatInr = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const statusClass = (status: string) => {
  if (status === 'Payment Done') return 'bg-[#DDF3E4] text-[#15803D]';
  if (status === 'Pending') return 'bg-[#FEF3C7] text-[#B45309]';
  return 'bg-[#F3F4F6] text-[#4B5563]';
};

export const PaymentsPage: React.FC = () => {
  const { can } = usePrototype();
  const [activeFilter, setActiveFilter] = useState<PaymentFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const providerPayments = providerStore.getSettlementRecords().map<PaymentRow>((settlement) => ({
    id: settlement.id,
    reference: settlement.id,
    relatedReference: settlement.visitRef,
    party: settlement.providerName,
    category: 'provider',
    method: 'Not recorded',
    amount: settlement.providerShare,
    amountLabel: 'Indicative provider share',
    status: settlement.settlementStatus === 'Paid' ? 'Payment Done' : 'Pending',
    statusDetail: settlement.settlementStatus === 'Paid'
      ? undefined
      : settlement.settlementStatus === 'Pending Contract'
        ? 'Pending contract'
        : settlement.settlementStatus,
    date: settlement.date,
  }));

  const allRows = [...customerPayments, ...providerPayments];
  const visibleRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allRows.filter((row) => {
      const matchesCategory = activeFilter === 'all' || row.category === activeFilter;
      const matchesSearch =
        query.length === 0 ||
        [row.reference, row.relatedReference, row.party, row.method, row.status]
          .some((value) => value.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [activeFilter, allRows, searchQuery]);

  if (!can('finance.view')) {
    return (
      <EmptyState
        title="Payments access denied"
        description="Your account does not hold the finance.view capability. Payment oversight is restricted to authorized administrators."
        icon={<Wallet className="w-6 h-6 stroke-[1.5]" />}
      />
    );
  }

  const customerCount = allRows.filter((row) => row.category === 'customer').length;
  const providerCount = allRows.filter((row) => row.category === 'provider').length;

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[12px] font-medium text-[#6B7280]">Commercial / Payments</div>
          <h1 className="text-[22px] font-bold text-[#111827] mt-0.5">Payments</h1>
          <p className="text-[13px] text-[#6B7280] mt-1">Customer collections and provider settlement activity.</p>
        </div>
        <span className="text-[11px] text-[#6B7280] bg-white px-3 py-1.5 rounded-[6px] border border-[#ECEEF3] self-start sm:self-auto">
          Values in INR · Dates in IST
        </span>
      </div>

      <div className="p-3.5 bg-[#FFF8EB] border border-[#FDE68A] rounded-[10px] text-[13px] text-[#92400E]">
        <strong>Prototype sample data.</strong> These seeded examples are not live financial records. Provider shares below are indicative settlement entries; Pending Contract does not mean a payout was sent.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-[12px] border border-[#ECEEF3]">
          <div className="text-[12px] text-[#6B7280]">Customer payment records</div>
          <div className="mt-1 text-[22px] font-semibold text-[#111827] tabular-nums">{customerCount}</div>
          <div className="text-[11px] text-[#6B7280] mt-1">Sample records from bookings</div>
        </div>
        <div className="bg-white p-4 rounded-[12px] border border-[#ECEEF3]">
          <div className="text-[12px] text-[#6B7280]">Provider settlement entries</div>
          <div className="mt-1 text-[22px] font-semibold text-[#111827] tabular-nums">{providerCount}</div>
          <div className="text-[11px] text-[#B45309] mt-1">Entries are not confirmed transfers</div>
        </div>
      </div>

      <section className="bg-white rounded-[14px] border border-[#ECEEF3] shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#ECEEF3]">
          <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Payment category">
            {([
              ['all', 'All records'],
              ['customer', 'Customer payments'],
              ['provider', 'Provider entries'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={activeFilter === value}
                onClick={() => setActiveFilter(value)}
                className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium border transition-colors ${
                  activeFilter === value
                    ? 'bg-[#14151A] text-white border-[#14151A]'
                    : 'bg-white text-[#4B5563] border-[#D9DDE5] hover:bg-[#F8FAFC]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search payment, booking, visit, or provider reference..."
            onReset={() => setSearchQuery('')}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#ECEEF3] text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">
                <th className="py-3.5 px-5">Payment / Entry Ref</th>
                <th className="py-3.5 px-4">Booking / Visit Ref</th>
                <th className="py-3.5 px-4">Customer / Provider</th>
                <th className="py-3.5 px-4">Type &amp; Method</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF3] text-[13px] text-[#374151]">
              {visibleRows.map((row) => (
                <tr key={row.id} className="hover:bg-[#F9FAFB]">
                  <td className="py-4 px-5 font-mono font-medium text-[#111827]">{row.reference}</td>
                  <td className="py-4 px-4 font-mono text-[#1565F0]">{row.relatedReference}</td>
                  <td className="py-4 px-4 font-medium text-[#111827]">{row.party}</td>
                  <td className="py-4 px-4">
                    <div className="text-[#111827]">{row.category === 'customer' ? 'Customer payment' : 'Provider settlement'}</div>
                    <div className="text-[11px] text-[#6B7280]">{row.method}</div>
                  </td>
                  <td className="py-4 px-4 text-[#6B7280]">{row.date}</td>
                  <td className="py-4 px-4">
                    <div className="font-mono font-medium text-[#111827]">{formatInr(row.amount)}</div>
                    {row.category === 'provider' && (
                      <div className="text-[10px] text-[#8B8E96]">{row.amountLabel}</div>
                    )}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <span className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold whitespace-nowrap ${statusClass(row.status)}`}>
                      {row.status}
                    </span>
                    {row.statusDetail && row.category === 'provider' && (
                      <div className="text-[10px] text-[#8B8E96] mt-1">{row.statusDetail}</div>
                    )}
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-10 text-center">
                    <div className="text-[14px] font-semibold text-[#111827]">No payment records match</div>
                    <p className="text-[12px] text-[#6B7280] mt-1">Try another reference or payment category.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-[#ECEEF3] text-[12px] text-[#6B7280]">
          Showing {visibleRows.length} of {allRows.length} sample records.
        </div>
      </section>
    </div>
  );
};
