import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Download, Filter } from 'lucide-react';
import { FilterBar } from '../../components/data-display/FilterBar';
import { Pagination } from '../../components/data-display/FilterBar';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { mockApi } from '../../data/mockApi';
import { Booking, Ambulance, Quotation } from '../../types';

export const KpiDrilldownPage: React.FC = () => {
  const { metric } = useParams<{ metric: string }>();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      const [bData, aData, qData] = await Promise.all([
        mockApi.getBookings(),
        mockApi.getAmbulances(),
        mockApi.getQuotations(),
      ]);
      setBookings(bData);
      setAmbulances(aData);
      setQuotations(qData);
      setIsLoading(false);
    };
    load();
  }, []);

  // Determine metadata based on metric key
  let meta = {
    title: 'Metric Overview',
    definition: 'Operational performance breakdown for the selected operations indicator.',
    source: 'Operational DB / Master Events',
    period: 'Current Cycle (Times in IST)',
    statValue: '1,284',
    statUnit: 'total records',
  };

  if (metric === 'bookings') {
    meta = {
      title: 'Total Bookings Metric Drill-Down',
      definition: 'Count of unique service requests submitted across all booking channels (Road, Air, Neonatal, Train) within the operational period.',
      source: 'canonical_bookings table (RLS verified)',
      period: 'Last 7 days · Times in IST',
      statValue: '1,284',
      statUnit: 'submitted bookings',
    };
  } else if (metric === 'trips') {
    meta = {
      title: 'Active Trips Metric Drill-Down',
      definition: 'Current live ambulance transports in Assigned or En Route status actively tracking telemetry.',
      source: 'trip_telemetry_live snapshot',
      period: 'Live snapshot (Instantaneous)',
      statValue: '42',
      statUnit: 'live trips in progress',
    };
  } else if (metric === 'fleet') {
    meta = {
      title: 'Fleet Availability Drill-Down',
      definition: 'Ratio of operational ambulances ready for dispatch against total registered fleet assets.',
      source: 'fleet_vehicles registry',
      period: 'Current operational shift',
      statValue: '18 / 31',
      statUnit: 'ambulances available (58%)',
    };
  } else if (metric === 'commercial') {
    meta = {
      title: 'Accepted Quotation Value Drill-Down',
      definition: 'Cumulative sum of quotation values accepted by customers. Note: Represents agreed contractual value, NOT collected revenue.',
      source: 'quotation_versions audit stream',
      period: 'Last 7 days · Times in IST',
      statValue: '₹18,64,500',
      statUnit: 'quoted & accepted value',
    };
  } else if (metric === 'cancellations') {
    meta = {
      title: 'Cancellations Metric Drill-Down',
      definition: 'Bookings terminated prior to trip completion by customer withdrawal or non-fulfillment.',
      source: 'booking_state_transitions',
      period: 'Last 7 days · Times in IST',
      statValue: '23',
      statUnit: 'cancellations (▲ 4.1% rate)',
    };
  }

  // Filter items
  const filteredBookings = bookings.filter((b) => {
    if (searchQuery && !b.id.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (metric === 'cancellations' && b.bookingStatus !== 'Cancelled') return false;
    if (metric === 'trips' && b.tripStatus === 'Not assigned') return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1565F0] hover:underline"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
          <span>Back to Operations Dashboard</span>
        </Link>
      </div>

      {/* Metric Definition Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider">
              KPI SPECIFICATION · ADM-S07
            </span>
            <h1 className="text-[20px] font-semibold text-[#111827]">{meta.title}</h1>
            <p className="text-[13px] text-[#6B7280] max-w-2xl leading-relaxed">
              {meta.definition}
            </p>
          </div>

          <div className="bg-[#F8FAFC] rounded-[10px] p-4 border border-[#ECEEF3] min-w-[200px] text-right">
            <div className="text-[12px] text-[#6B7280]">Metric Value</div>
            <div className="text-[28px] font-semibold text-[#111827] tabular-nums mt-0.5">
              {meta.statValue}
            </div>
            <div className="text-[11px] text-[#6B7280]">{meta.statUnit}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6 pt-4 border-t border-[#ECEEF3] text-[12px]">
          <div>
            <span className="text-[#6B7280]">Verified Backend Source:</span>
            <div className="font-mono text-[#111827] mt-0.5">{meta.source}</div>
          </div>
          <div>
            <span className="text-[#6B7280]">Evaluation Window:</span>
            <div className="font-medium text-[#111827] mt-0.5">{meta.period}</div>
          </div>
          <div>
            <span className="text-[#6B7280]">Access Policy:</span>
            <div className="font-medium text-[#15803D] mt-0.5">RLS Enforced (Read-Only)</div>
          </div>
        </div>
      </div>

      {/* Drill-down Records Table */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-semibold text-[#111827]">Underlying Operational Records</h2>
          <span className="text-[12px] text-[#6B7280]">
            Filtered sample showing recent entries
          </span>
        </div>

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by reference ID..."
          onReset={() => setSearchQuery('')}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#ECEEF3] text-[#6B7280] text-[12px] font-medium">
                <th scope="col" className="pb-3 font-medium">Reference</th>
                <th scope="col" className="pb-3 font-medium">Service Category</th>
                <th scope="col" className="pb-3 font-medium">Client Summary</th>
                <th scope="col" className="pb-3 font-medium">Timestamp</th>
                <th scope="col" className="pb-3 font-medium">Booking Status</th>
                <th scope="col" className="pb-3 font-medium">Quotation</th>
                <th scope="col" className="pb-3 font-medium">Trip Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF3]">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3">
                    <Link
                      to={`/admin/bookings/${b.id}`}
                      className="text-[#1565F0] hover:underline font-mono text-[12px] font-medium"
                    >
                      {b.id}
                    </Link>
                  </td>
                  <td className="py-3 text-[#111827] font-medium">{b.serviceCategory}</td>
                  <td className="py-3 text-[#6B7280]">{b.customerSummary}</td>
                  <td className="py-3 text-[#6B7280] tabular-nums">{b.requestedDate}</td>
                  <td className="py-3">
                    <StatusBadge kind="booking" value={b.bookingStatusRaw ?? b.bookingStatus} />
                  </td>
                  <td className="py-3">
                    <StatusBadge kind="quotation" value={b.quotationStatus} />
                  </td>
                  <td className="py-3">
                    <StatusBadge kind="trip" value={b.tripStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={1}
          pageSize={pageSize}
          totalRecords={filteredBookings.length}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
};
