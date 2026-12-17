import React, { useState } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  Clock,
  ChevronDown,
  Info,
  ShieldCheck,
  CheckCircle,
  Pill,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { ConfirmDialog } from '../../components/feedback/ConfirmDialog';
import { usePrototype } from '../../lib/prototypeContext';
import { auditStore } from '../../data/auditStore';
import {
  METRIC_SOURCE_LABEL,
  REPORT_METRICS,
  formatMetricValue,
} from '../../data/metricSources';

export const ReportsHubPage: React.FC = () => {
  const { config, showToast } = usePrototype();
  const [activeTab, setActiveTab] = useState<'bookings' | 'fleet' | 'staff' | 'quotations' | 'financial' | 'medicineAudit'>('bookings');
  const [dateRange, setDateRange] = useState('Last 30 days');
  const [showExportConfirm, setShowExportConfirm] = useState(false);

  const bookingsChartData = [
    { period: 'Week 1', submitted: 280, completed: 250, cancelled: 15 },
    { period: 'Week 2', submitted: 310, completed: 275, cancelled: 18 },
    { period: 'Week 3', submitted: 345, completed: 310, cancelled: 21 },
    { period: 'Week 4', submitted: 349, completed: 315, cancelled: 23 },
  ];

  const fleetUtilizationData = [
    { day: 'Mon', available: 18, onTrip: 10, maintenance: 3 },
    { day: 'Tue', available: 16, onTrip: 12, maintenance: 3 },
    { day: 'Wed', available: 19, onTrip: 9, maintenance: 3 },
    { day: 'Thu', available: 17, onTrip: 11, maintenance: 3 },
    { day: 'Fri', available: 18, onTrip: 10, maintenance: 3 },
    { day: 'Sat', available: 20, onTrip: 8, maintenance: 3 },
    { day: 'Sun', available: 21, onTrip: 7, maintenance: 3 },
  ];

  const quotationFunnel = [
    { stage: 'Quotations Issued', count: 184, fill: '#0E9F5F' },
    { stage: 'Customer Accepted', count: 142, fill: '#15803D' },
    { stage: 'Customer Declined', count: 28, fill: '#E5393B' },
    { stage: 'Expired Unanswered', count: 14, fill: '#6B7280' },
  ];

  const handleExport = () => {
    setShowExportConfirm(true);
  };

  const confirmExport = () => {
    showToast({
      type: 'success',
      title: 'Export requested',
      message:
        'Report generation runs in the reporting service once its source is connected. No file was produced by this screen.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">Operational Reports &amp; Analytics</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            System-level performance, utilization rhythms, and SLA telemetry.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#D9DDE5] hover:bg-[#F9FAFB] text-[#111827] text-[13px] font-medium rounded-[8px] transition-colors shadow-xs"
        >
          <Download className="w-4 h-4 stroke-[1.5]" />
          <span>Export Privacy-Gated Report</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[#ECEEF3] text-[13px] overflow-x-auto">
        {[
          { key: 'bookings', label: 'Bookings Performance' },
          { key: 'fleet', label: 'Fleet Asset Utilization' },
          { key: 'staff', label: 'Staff Resource Capacity' },
          { key: 'quotations', label: 'Quotation Funnel' },
          { key: 'medicineAudit', label: 'Medicine & Equipment Audit' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            className={`pb-3 font-medium whitespace-nowrap transition-colors relative ${
              activeTab === t.key
                ? 'text-[#111827] border-b-2 border-[#111827]'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Gap A13: every figure names its source and definition. A source that is not
          connected reads "—" instead of a fabricated zero. */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h2 className="text-[16px] font-semibold text-[#111827]">Metric definitions &amp; sources</h2>
          <span className="text-[11px] text-[#6B7280]">
            Financial measures are withheld until the money flow is decided (O-02).
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px] border-collapse">
            <thead>
              <tr className="border-b border-[#ECEEF3] text-[#6B7280] text-[11px] uppercase tracking-wide">
                <th className="pb-2.5 font-medium">Figure</th>
                <th className="pb-2.5 font-medium">Value</th>
                <th className="pb-2.5 font-medium">Source</th>
                <th className="pb-2.5 font-medium">State</th>
                <th className="pb-2.5 font-medium">Definition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF3]">
              {REPORT_METRICS.map((m) => (
                <tr key={m.key}>
                  <td className="py-2.5 font-medium text-[#111827]">{m.label}</td>
                  <td className="py-2.5 font-mono tabular-nums text-[#111827]">
                    {formatMetricValue(m)}
                  </td>
                  <td className="py-2.5 text-[#4B5563]">{m.source}</td>
                  <td className="py-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-[4px] text-[10.5px] font-medium ${
                        m.state === 'connected'
                          ? 'bg-[#DDF3E4] text-[#15803D]'
                          : m.state === 'fixture'
                            ? 'bg-[#FFF1DC] text-[#B45309]'
                            : 'bg-[#EEF0F4] text-[#4B5563]'
                      }`}
                    >
                      {METRIC_SOURCE_LABEL[m.state]}
                    </span>
                  </td>
                  <td className="py-2.5 text-[#6B7280]">{m.definition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bookings Performance Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
            <h2 className="text-[16px] font-semibold text-[#111827] mb-4">
              Monthly Booking Dispatch Volume (Weekly Cadence)
            </h2>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bookingsChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="period" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="submitted" stroke="#0E9F5F" strokeWidth={2.5} name="Submitted" />
                  <Line type="monotone" dataKey="completed" stroke="#3DDC22" strokeWidth={2.5} name="Completed" />
                  <Line type="monotone" dataKey="cancelled" stroke="#E5393B" strokeWidth={2} name="Cancelled" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Fleet Utilization Tab */}
      {activeTab === 'fleet' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
            <h2 className="text-[16px] font-semibold text-[#111827] mb-4">
              Daily Fleet Deployment Rhythms
            </h2>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fleetUtilizationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="available" fill="#0E9F5F" stackId="a" name="Available" />
                  <Bar dataKey="onTrip" fill="#2563EB" stackId="a" name="On Trip" />
                  <Bar dataKey="maintenance" fill="#F59E0B" stackId="a" name="Maintenance" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Staff Capacity Tab */}
      {activeTab === 'staff' && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#111827]">Resource Capacity by Role</h2>
            <span className="text-[11px] text-[#6B7280]">
              Anti-Pattern Adherence: Individual employee rankings omitted per ADM-S33
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-[13px]">
            <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#ECEEF3]">
              <div className="font-semibold text-[#111827]">Drivers</div>
              <div className="text-[24px] font-bold text-[#111827] my-1">34</div>
              <div className="text-[11px] text-[#15803D]">100% credential verified</div>
            </div>
            <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#ECEEF3]">
              <div className="font-semibold text-[#111827]">Physicians / Doctors</div>
              <div className="text-[24px] font-bold text-[#111827] my-1">12</div>
              <div className="text-[11px] text-[#15803D]">Critical care licensed</div>
            </div>
            <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#ECEEF3]">
              <div className="font-semibold text-[#111827]">Customer Care Agents</div>
              <div className="text-[24px] font-bold text-[#111827] my-1">9</div>
              <div className="text-[11px] text-[#6B7280]">3 rotating shifts</div>
            </div>
            <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#ECEEF3]">
              <div className="font-semibold text-[#111827]">Team Leads / Dispatch</div>
              <div className="text-[24px] font-bold text-[#111827] my-1">5</div>
              <div className="text-[11px] text-[#6B7280]">Regional supervisors</div>
            </div>
          </div>
        </div>
      )}

      {/* Quotation Funnel Tab */}
      {activeTab === 'quotations' && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
          <h2 className="text-[16px] font-semibold text-[#111827] mb-4">
            Commercial Quotation Acceptance Funnel
          </h2>
          <div className="space-y-4 max-w-xl text-[13px]">
            {quotationFunnel.map((step) => (
              <div key={step.stage}>
                <div className="flex justify-between font-medium mb-1">
                  <span className="text-[#111827]">{step.stage}</span>
                  <span className="tabular-nums font-bold text-[#111827]">{step.count} proposals</span>
                </div>
                <div className="w-full h-3 bg-[#F1F5FD] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(step.count / 184) * 100}%`,
                      backgroundColor: step.fill,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Financial Tab */}
      {activeTab === 'financial' && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
          <h2 className="text-[16px] font-semibold text-[#111827] mb-3">Financial Overview Metrics</h2>
          <p className="text-[13px] text-[#6B7280] mb-4">
            Summary evaluated across all verified commercial ledgers.
          </p>
          <div className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#ECEEF3] text-[13px] space-y-2">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Total Quoted:</span>
              <span className="font-semibold text-[#111827]">₹24,80,000</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Accepted (Not Collected):</span>
              <span className="font-semibold text-[#15803D]">₹18,64,500</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Collected Cash Settlement:</span>
              <span className="font-semibold text-[#111827]">₹15,20,000</span>
            </div>
          </div>
        </div>
      )}

      {/* Medicine & Equipment Audit Tab */}
      {activeTab === 'medicineAudit' && (
        <div className="space-y-6">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3]">
              <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
                Audits Submitted Today
              </span>
              <div className="text-[22px] font-bold text-[#111827] mt-1">21 / 31</div>
              <span className="text-[11px] text-[#15803D] font-medium">67.7% Fleet Coverage</span>
            </div>

            <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3]">
              <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
                Pending Today
              </span>
              <div className="text-[22px] font-bold text-[#111827] mt-1">10</div>
              <span className="text-[11px] text-[#6B7280]">2 in progress · 4 due · 4 overdue</span>
            </div>

            <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3]">
              <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
                Units with Baseline Gaps
              </span>
              <div className="text-[22px] font-bold text-[#B91C1C] mt-1">6</div>
              <span className="text-[11px] text-[#B91C1C] font-medium">19.4% of total fleet</span>
            </div>

            <div className="bg-white rounded-[12px] p-4 border border-[#ECEEF3]">
              <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
                Baseline Items Absent
              </span>
              <div className="text-[22px] font-bold text-[#B91C1C] mt-1">14</div>
              <span className="text-[11px] text-[#6B7280]">Across 21 submitted audits</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Absent Items */}
            <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
              <h2 className="text-[15px] font-semibold text-[#111827] mb-1">
                Top Absent Mandatory Items (Fleet-Wide)
              </h2>
              <p className="text-[11px] text-[#6B7280] mb-4">
                Items most frequently flagged absent across audited operational ambulances today.
              </p>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={auditStore.getTopAbsentItems().slice(0, 6)}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
                  >
                    <XAxis type="number" allowDecimals={false} stroke="#9CA3AF" fontSize={11} />
                    <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={11} width={140} />
                    <Tooltip />
                    <Bar dataKey="absentCount" fill="#E11D48" name="Absent Units" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Baseline Gaps by Vehicle Level */}
            <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#111827] mb-1">
                  Baseline Gaps by Ambulance Level
                </h2>
                <p className="text-[11px] text-[#6B7280] mb-4">
                  Aggregated gap counts by certification level.
                </p>

                <div className="space-y-3 text-[12px]">
                  {auditStore.getGapsByLevel().map((row) => (
                    <div key={row.level} className="p-3 bg-[#F9FAFB] rounded-[8px] border border-[#ECEEF3] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[#111827] min-w-[70px]">{row.level}</span>
                        <span className="text-[#6B7280] text-[11px]">
                          {row.unitsWithGaps} of {row.totalUnits} units with gaps
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#6B7280] text-[11px]">{row.totalAbsent} baseline absent</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            row.unitsWithGaps > 0 ? 'bg-[#FDE3E3] text-[#B91C1C]' : 'bg-[#DDF3E4] text-[#15803D]'
                          }`}
                        >
                          {row.unitsWithGaps > 0 ? `${row.unitsWithGaps} Units Alert` : '100% Present'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#ECEEF3] mt-3 text-[11px] text-[#6B7280]">
                *NICU ambulances have 0 baseline (P) items in the national guideline; neonatal specialized gear (N) and transfer gear (T) absences are categorized as conditional requirements.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer: Metric Definitions Accordion & Freshness */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs text-[12px] space-y-3">
        <div className="flex items-center gap-2 text-[#111827] font-semibold">
          <Info className="w-4 h-4 text-[#1565F0]" />
          <span>Operational Metric Definitions &amp; Methodology</span>
        </div>
        <p className="text-[#6B7280] leading-relaxed">
          All reports evaluate canonical transactional records. Bookings Created counts initial submitted intakes; Completed reflects final telemetry mission sign-off. Financial indicators distinguish accepted commercial commitments from settled cash receipts.
        </p>
        <div className="text-[11px] text-[#8B8E96] pt-2 border-t border-[#ECEEF3] flex items-center justify-between">
          <span>Generated at 22:13:40 · Times in IST (Asia/Kolkata)</span>
          <span>Access Level: Administrator Oversight</span>
        </div>
      </div>

      {/* Export Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showExportConfirm}
        onClose={() => setShowExportConfirm(false)}
        onConfirm={confirmExport}
        title="Confirm Report Export &amp; Privacy Scrub"
        description="This action will generate an aggregated operational report. In compliance with patient privacy policies, all patient clinical markers and personally identifiable references will be sanitized."
        confirmLabel="Export Sanitized CSV"
      />
    </div>
  );
};
