import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MoreHorizontal,
  Ambulance as AmbulanceIcon,
  ChevronDown,
  AlertTriangle,
  Pill,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { KpiTile } from '../../components/data-display/KpiTile';
import { StatusBadge } from '../../components/feedback/StatusBadge';
import { StaleDataBanner } from '../../components/feedback/FeedbackStates';
import { getActor } from '../../lib/session';
import { usePrototype } from '../../lib/prototypeContext';
import { mockApi } from '../../data/mockApi';
import { auditStore } from '../../data/auditStore';
import { verificationStore } from '../../data/verificationStore';
import { Booking, Ambulance as AmbulanceType, OperationalException } from '../../types';
import {
  filterTrendPoints,
  getTrendCoverageMessage,
  getTrendPeriodLabel,
  type CustomTrendRange,
  type TrendPeriod,
} from './dashboardPeriod';

type ChartPoint = {
  day: string;
  date: string;
  bookings: number;
  completed: number;
};

// Category icon helper
const getServiceIcon = (category: string) => {
  return (
    <div className="w-8 h-8 rounded-[8px] bg-[#F3F4F6] flex items-center justify-center text-[#4B5563] shrink-0">
      <AmbulanceIcon className="w-4 h-4 stroke-[1.5]" />
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { config, setViewState } = usePrototype();
  const navigate = useNavigate();

  const [period, setPeriod] = useState<TrendPeriod>('7d');
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [customRange, setCustomRange] = useState<CustomTrendRange>({ start: '2026-10-24', end: '2026-10-30' });
  const [appliedCustomRange, setAppliedCustomRange] = useState<CustomTrendRange>({ start: '2026-10-24', end: '2026-10-30' });
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [fleetVehicles, setFleetVehicles] = useState<AmbulanceType[]>([]);
  const [exceptions, setExceptions] = useState<OperationalException[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const isPartial = config.viewState === 'partial';
  const isError = config.viewState === 'error' || hasLoadError;
  const isStale = config.viewState === 'stale';
  const visibleChartData = filterTrendPoints(chartData, period, appliedCustomRange);
  const trendRangeLabel = getTrendPeriodLabel(period, appliedCustomRange);
  const trendCoverageMessage = getTrendCoverageMessage(visibleChartData, period, appliedCustomRange);
  const customRangeIsValid = Boolean(
    customRange.start && customRange.end && customRange.start <= customRange.end
  );
  const retryData = () => {
    if (config.viewState !== 'normal') setViewState('normal');
    setRefreshKey((key) => key + 1);
  };

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      setHasLoadError(false);
      try {
        const [cData, bData, aData, eData] = await Promise.all([
          mockApi.getChartData(),
          mockApi.getBookings(),
          mockApi.getAmbulances(),
          mockApi.getExceptions(),
        ]);
        if (isMounted) {
          setChartData(cData);
          setRecentBookings(bData.slice(0, 5));
          setFleetVehicles(aData.slice(0, 3));
          setExceptions(eData.slice(0, 3));
          setHasLoadError(false);
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setHasLoadError(true);
          setIsLoading(false);
        }
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [config.viewState, refreshKey]);

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-[10px] shadow-[0_8px_24px_rgba(17,24,39,0.12)] border border-[#ECEEF3] text-[12px] min-w-[150px]">
          <div className="font-semibold text-[#111827] mb-1.5 border-b border-[#ECEEF3] pb-1">
            {payload[0]?.payload?.date
              ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(
                  new Date(`${payload[0].payload.date}T00:00:00.000Z`)
                )
              : label}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[#0E9F5F]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0E9F5F]" /> Bookings:
              </span>
              <span className="font-semibold tabular-nums text-[#111827]">{payload[0]?.value}</span>
            </div>
            <div className="flex items-center justify-between text-[#3DDC22]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#3DDC22]" /> Completed:
              </span>
              <span className="font-semibold tabular-nums text-[#111827]">{payload[1]?.value}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-7 select-none">
      {/* Stale State Banner */}
      {isStale && (
        <StaleDataBanner lastUpdated="14 min ago" onRefresh={retryData} />
      )}

      {/* Page Header (H1 + Subtitle + Period Selector + Timezone + CTA) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827] tracking-tight">
            Welcome Back, {getActor().name}!
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Seeded demo data · Not connected to live operations
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto flex-wrap">
          {/* Trend range selector */}
          <label className="relative flex items-center gap-2 text-[12px] text-[#6B7280]">
            <span>Trend range</span>
            <select
              value={period}
              onChange={(e) => {
                const val = e.target.value as TrendPeriod;
                setPeriod(val);
                setShowCustomDate(val === 'custom');
              }}
              aria-label="Trend range"
              className="appearance-none bg-white text-[#111827] text-[13px] font-medium border border-[#ECEEF3] rounded-[8px] pl-3.5 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-pointer shadow-xs"
            >
              <option value="today">Latest sample day</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="custom">Custom range</option>
            </select>
            <ChevronDown className="w-4 h-4 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[1.5]" />
          </label>

          {/* Timezone label */}
          <span className="text-[11px] text-[#6B7280] bg-white/70 px-2.5 py-1.5 rounded-[6px] border border-[#ECEEF3]">
            Times in IST (UTC+5:30)
          </span>

          {/* Primary CTA */}
          <button
            onClick={() => navigate('/admin/reports')}
            className="px-4 py-2 bg-[#111318] hover:bg-[#23242B] text-white text-[13px] font-medium rounded-[8px] shadow-xs transition-colors"
          >
            Open Reports
          </button>
        </div>
      </div>

      {/* Custom Date Range Popover */}
      {showCustomDate && (
        <div className="p-4 bg-white rounded-[12px] border border-[#ECEEF3] flex flex-wrap items-center gap-3 text-[13px]">
          <span className="text-[#6B7280] font-medium">Filter Range:</span>
          <input
            type="date"
            value={customRange.start}
            max={customRange.end || undefined}
            onChange={(e) => setCustomRange((prev) => ({ ...prev, start: e.target.value }))}
            aria-label="Trend start date"
            className="border border-[#D9DDE5] rounded-[6px] px-2.5 py-1 text-[12px]"
          />
          <span className="text-[#9CA3AF]">to</span>
          <input
            type="date"
            value={customRange.end}
            min={customRange.start || undefined}
            onChange={(e) => setCustomRange((prev) => ({ ...prev, end: e.target.value }))}
            aria-label="Trend end date"
            className="border border-[#D9DDE5] rounded-[6px] px-2.5 py-1 text-[12px]"
          />
          <button
            onClick={() => {
              setAppliedCustomRange(customRange);
              setShowCustomDate(false);
            }}
            disabled={!customRangeIsValid}
            className="ml-auto px-3 py-1 bg-[#111318] text-white rounded-[6px] text-[12px] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Apply
          </button>
          {!customRangeIsValid && (
            <span className="w-full text-[12px] text-[#B91C1C]" role="alert">
              Choose a start date on or before the end date.
            </span>
          )}
        </div>
      )}

      {/* 8.2 KPI Strip: 5 Pastel Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-[17px]">
        {/* Tile 1: Total Bookings */}
        <KpiTile
          label="Total Bookings"
          value="1,284"
          delta={{ text: '▲ 8.2 %', isUp: true, isPositiveGood: true, comparisonText: '(+97 vs prev)' }}
          tint="peach"
          href="/admin/dashboard/kpi/bookings"
          isLoading={config.viewState === 'loading'}
          isUnavailable={isError}
          onRetry={retryData}
        />

        {/* Tile 2: Active Trips */}
        <KpiTile
          label="Active Trips"
          value="42"
          caption="Live count · Right now"
          tint="sage"
          href="/admin/dashboard/kpi/trips"
          isLoading={config.viewState === 'loading'}
          isUnavailable={isError}
          onRetry={retryData}
        />

        {/* Tile 3: Fleet Availability */}
        <KpiTile
          label="Fleet Availability"
          value="18 / 31"
          delta={{ text: '58 % available', isUp: true, isPositiveGood: true }}
          tint="blue"
          href="/admin/dashboard/kpi/fleet"
          isLoading={config.viewState === 'loading'}
          isUnavailable={isError}
          onRetry={retryData}
        />

        {/* Tile 4: Accepted Quotation Value (or Active Staff if finance off) */}
        {config.features.financeSources ? (
          <KpiTile
            label="Accepted Quotation Value"
            value="₹18,64,500"
            caption="Quoted, not collected"
            tint="mint"
            href="/admin/dashboard/kpi/commercial"
            isLoading={config.viewState === 'loading'}
            isUnavailable={isError || isPartial}
            onRetry={retryData}
          />
        ) : (
          <KpiTile
            label="Active Staff"
            value="60"
            caption="4 roles operational"
            tint="mint"
            href="/admin/staff"
            isLoading={config.viewState === 'loading'}
            isUnavailable={isError}
            onRetry={retryData}
          />
        )}

        {/* Tile 5: Cancellations (Polarity: Up is RED!) */}
        <KpiTile
          label="Cancellations"
          value="23"
          delta={{ text: '▲ 4.1 %', isUp: true, isPositiveGood: false, comparisonText: '(+1 vs prev)' }}
          tint="pink"
          href="/admin/dashboard/kpi/cancellations"
          isLoading={config.viewState === 'loading'}
          isUnavailable={isError || isPartial}
          onRetry={retryData}
        />
      </div>

      {/* Main Grid: 2 : 1 Ratio (Left: ~2/3, Right: ~1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Booking Summary Chart (Left 2 columns) */}
        <div className="lg:col-span-2 bg-white rounded-[14px] border border-[#ECEEF3] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#111827]">Booking Summary</h2>
              <div className="flex items-center gap-4 mt-1.5 text-[12px]">
                <span className="flex items-center gap-1.5 text-[#111827]">
                  <span className="w-2 h-2 rounded-full bg-[#0E9F5F]" />
                  <span>Bookings Created</span>
                </span>
                <span className="flex items-center gap-1.5 text-[#111827]">
                  <span className="w-2 h-2 rounded-full bg-[#3DDC22]" />
                  <span>Trips Completed</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-[#6B7280] bg-[#F1F5FD] px-2.5 py-1 rounded-[6px]">
                {trendRangeLabel}
              </span>
            </div>
          </div>

          {/* Chart rendering or error/loading */}
          {isLoading || config.viewState === 'loading' ? (
            <div className="h-[180px] bg-[#F3F4F6] rounded-[8px] animate-pulse flex items-center justify-center text-[#9CA3AF] text-[13px]">
              Loading trend series…
            </div>
          ) : isError || isPartial ? (
            <div className="h-[180px] bg-[#FEF2F2]/60 rounded-[8px] border border-[#FDE3E3] flex flex-col items-center justify-center text-[#B91C1C] text-[13px] p-4 text-center">
              <span>Chart data unavailable from operational telemetry</span>
              <button
                onClick={retryData}
                className="mt-2 text-[12px] font-medium text-[#1565F0] hover:underline"
              >
                Retry loading series
              </button>
            </div>
          ) : visibleChartData.length === 0 ? (
            <div className="h-[180px] bg-[#F9FAFB] rounded-[8px] border border-[#ECEEF3] flex items-center justify-center text-[#6B7280] text-[13px] p-4 text-center">
              No trend data is available for the selected date range.
            </div>
          ) : (
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={visibleChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="day"
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                  />
                  <YAxis
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dx={-4}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="bookings"
                    stroke="#0E9F5F"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    stroke="#3DDC22"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              {/* Screen reader text table alternative */}
              <div className="sr-only">
                <table>
                      <caption>{trendRangeLabel} booking and completed trip volume table</caption>
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Bookings</th>
                      <th>Completed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleChartData.map((d) => (
                      <tr key={d.day}>
                        <td>{d.day}</td>
                        <td>{d.bookings}</td>
                        <td>{d.completed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {!isLoading && !isError && !isPartial && visibleChartData.length > 0 && trendCoverageMessage && (
            <p className="mt-2 text-[11px] text-[#6B7280]" role="status">
              {trendCoverageMessage}
            </p>
          )}
        </div>

        {/* Fleet Snapshot (Right 1 column - replaces "Most Selling Products") */}
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[16px] font-semibold text-[#111827]">Fleet Snapshot</h2>
              <button
                onClick={() => navigate('/admin/fleet')}
                className="p-1 text-[#9CA3AF] hover:text-[#111827] rounded-md"
                title="Open Fleet"
              >
                <MoreHorizontal className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            <div className="divide-y divide-[#ECEEF3]">
              {fleetVehicles.map((vehicle) => (
                <div key={vehicle.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-[8px] bg-[#F3F4F6] flex items-center justify-center text-[#4B5563] shrink-0">
                      <AmbulanceIcon className="w-5 h-5 stroke-[1.5]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#111827] truncate">
                        {vehicle.id}
                      </div>
                      <div className="text-[11px] text-[#6B7280] truncate">
                        {vehicle.registrationNumber} · {vehicle.vehicleType.split(' ')[0]}
                      </div>
                    </div>
                  </div>

                  {/* Right pill */}
                  <div className="shrink-0 bg-white border border-[#ECEEF3] rounded-[8px] px-2 py-1">
                    <StatusBadge kind="fleet" value={vehicle.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#ECEEF3] mt-2">
            <Link
              to="/admin/fleet"
              className="text-[12px] font-medium text-[#1565F0] hover:underline"
            >
              View all vehicles →
            </Link>
          </div>
        </div>
      </div>

      {/* Second Row: Recent Bookings (Left ~2/3) + Staff Overview (Right ~1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Recent Bookings Table Card (Left ~2/3 - replaces "Recent Orders") */}
        <div className="lg:col-span-2 bg-white rounded-[14px] border border-[#ECEEF3] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#111827]">Recent Bookings</h2>
            <Link
              to="/admin/bookings"
              className="px-3 py-1 text-[12px] font-medium text-[#1565F0] bg-white border border-[#ECEEF3] rounded-[8px] hover:bg-[#F9FAFB] transition-colors"
            >
              View All
            </Link>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#ECEEF3] text-[#6B7280] text-[12px] font-medium">
                  <th scope="col" className="pb-3 font-medium">Service</th>
                  <th scope="col" className="pb-3 font-medium">Booking Ref</th>
                  <th scope="col" className="pb-3 font-medium">Customer</th>
                  <th scope="col" className="pb-3 font-medium">Requested</th>
                  <th scope="col" className="pb-3 font-medium">Booking</th>
                  <th scope="col" className="pb-3 font-medium">Quotation</th>
                  <th scope="col" className="pb-3 font-medium">Trip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF3]">
                {recentBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    onClick={() => navigate(`/admin/bookings/${booking.id}`)}
                  >
                    {/* Service */}
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        {getServiceIcon(booking.serviceCategory)}
                        <span className="font-medium text-[#111827] truncate max-w-[110px]">
                          {booking.serviceCategory}
                        </span>
                      </div>
                    </td>

                    {/* Ref */}
                    <td className="py-3 pr-3">
                      <Link
                        to={`/admin/bookings/${booking.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#1565F0] hover:underline font-mono text-[12px] font-medium"
                      >
                        {booking.id}
                      </Link>
                    </td>

                    {/* Customer */}
                    <td className="py-3 pr-3 text-[#6B7280] truncate max-w-[120px]">
                      {booking.customerSummary}
                    </td>

                    {/* Requested */}
                    <td className="py-3 pr-3 text-[#6B7280] tabular-nums whitespace-nowrap">
                      {booking.requestedDate}
                    </td>

                    {/* Booking Status Chip */}
                    <td className="py-3 pr-2">
                      <StatusBadge kind="booking" value={booking.bookingStatusRaw ?? booking.bookingStatus} />
                    </td>

                    {/* Quotation Status Chip */}
                    <td className="py-3 pr-2">
                      <StatusBadge kind="quotation" value={booking.quotationStatus} />
                    </td>

                    {/* Trip Status Chip */}
                    <td className="py-3">
                      <StatusBadge kind="trip" value={booking.tripStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Staff Overview Card (Right ~1/3 - replaces "Weekly Top Customers") */}
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-[16px] font-semibold text-[#111827]">Staff Overview</h2>
              <button
                onClick={() => navigate('/admin/staff')}
                className="p-1 text-[#9CA3AF] hover:text-[#111827] rounded-md"
                title="Open Staff"
              >
                <MoreHorizontal className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            <div className="divide-y divide-[#ECEEF3]">
              {[
                { role: 'Drivers', count: 32, initial: 'DR', path: '/admin/fleet?tab=drivers', bg: 'bg-[#DDF3E4]', text: 'text-[#15803D]' },
                { role: 'Doctors', count: 8, initial: 'DC', path: '/admin/staff?role=Doctor', bg: 'bg-[#E9EFFC]', text: 'text-[#1D4ED8]' },
                { role: 'Nurses', count: 6, initial: 'NR', path: '/admin/staff?role=Nurse', bg: 'bg-[#CCFBF1]', text: 'text-[#0D9488]' },
                { role: 'Operators', count: 14, initial: 'OP', path: '/admin/staff?role=Operator', bg: 'bg-[#FFF1DC]', text: 'text-[#B45309]' },
              ].map((item) => (
                <div key={item.role} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-[13px] shrink-0 ${item.bg} ${item.text}`}
                    >
                      {item.initial}
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-[#111827]">{item.role}</div>
                      <div className="text-[11px] text-[#6B7280]">
                        {item.role === 'Drivers' ? 'Fleet Management' : 'Staff Directory'} · {item.count} Active
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(item.path)}
                    className="px-3 py-1 text-[12px] font-medium text-[#1565F0] bg-white border border-[#ECEEF3] rounded-[8px] hover:bg-[#F9FAFB] transition-colors"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#ECEEF3] mt-2">
            <span className="text-[11px] text-[#6B7280]">
              Role capacity view · Individual performance rankings omitted by design
            </span>
          </div>
        </div>
      </div>

      {/* Row 3: Medicine & Equipment Audit (Units with Baseline Gaps & Coverage) */}
      {config.features.medicineAuditSource !== false && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Units with Baseline Gaps (~2/3) */}
          <div className="lg:col-span-2 bg-white rounded-[14px] border border-[#ECEEF3] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <Pill className="w-4 h-4 text-[#E11D48] stroke-[1.5]" />
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#111827]">
                      Units with Baseline Gaps
                    </h2>
                    <p className="text-[11px] text-[#6B7280]">
                      6 units reporting 14 absent mandatory baseline items today
                    </p>
                  </div>
                </div>
                <Link
                  to="/admin/medicine-audit"
                  className="text-[12px] font-medium text-[#1565F0] hover:underline"
                >
                  View Audit Overview →
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[#ECEEF3] text-[#8B8E96] font-medium">
                      <th className="pb-2">Vehicle</th>
                      <th className="pb-2">Level</th>
                      <th className="pb-2">Baseline Gaps</th>
                      <th className="pb-2">Absent Items (Sample)</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF3]">
                    {auditStore.getUnitsNeedingAttention().slice(0, 5).map((unit) => {
                      const latestAudit = unit.lastAuditId ? auditStore.getAudit(unit.lastAuditId) : null;
                      const absentItemNames = latestAudit
                        ? latestAudit.items.filter((i) => i.result === 'absent' && i.group === 'baseline').map((i) => i.name).slice(0, 2).join(', ')
                        : 'Audit pending';

                      return (
                        <tr key={unit.id} className="hover:bg-[#F9FAFB]">
                          <td className="py-2.5 font-mono font-medium text-[#111827]">
                            <Link
                              to={`/admin/fleet/${unit.id}`}
                              className="text-[#1565F0] hover:underline"
                            >
                              {unit.id}
                            </Link>
                          </td>
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 rounded-[4px] bg-[#F1F5FD] text-[#1E40AF] font-semibold text-[11px]">
                              {unit.level || 'ALS'}
                            </span>
                          </td>
                          <td className="py-2.5">
                            <span className="px-2 py-0.5 rounded-[4px] bg-[#FDE3E3] text-[#B91C1C] font-semibold text-[11px]">
                              {unit.baselineGapsCount || 0} absent
                            </span>
                          </td>
                          <td className="py-2.5 text-[#4B5563] text-[11px] truncate max-w-[200px]">
                            {absentItemNames}
                          </td>
                          <td className="py-2.5 text-right">
                            <Link
                              to={unit.lastAuditId ? `/admin/medicine-audit/submissions/${unit.lastAuditId}` : `/admin/fleet/${unit.id}`}
                              className="px-2.5 py-1 text-[11px] font-medium text-[#1565F0] bg-white border border-[#ECEEF3] rounded-[6px] hover:bg-[#F8FAFC]"
                            >
                              Inspect
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-[#ECEEF3] mt-3 flex items-center justify-between text-[11px] text-[#6B7280]">
              <span>Only P (Mandatory) absences count as gaps · T &amp; N recorded as conditional</span>
              <Link to="/admin/medicine-audit/catalog" className="text-[#1565F0] hover:underline">
                Browse Master Catalog (54 items)
              </Link>
            </div>
          </div>

          {/* Audit Coverage Card (~1/3) */}
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#111827]">Audit Coverage</h2>
                  <p className="text-[11px] text-[#6B7280]">Today's fleet compliance check</p>
                </div>
                <Link
                  to="/admin/medicine-audit/submissions"
                  className="text-[12px] font-medium text-[#1565F0] hover:underline"
                >
                  Registry →
                </Link>
              </div>

              {/* Progress Metric */}
              <div className="p-3.5 bg-[#F9FAFB] rounded-[10px] border border-[#ECEEF3] mb-4">
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-[20px] font-bold text-[#111827]">21 / 31</span>
                  <span className="text-[12px] font-semibold text-[#15803D]">67.7% Complete</span>
                </div>
                <div className="w-full bg-[#E5E7EB] h-2 rounded-full overflow-hidden flex">
                  <div className="bg-[#15803D] h-full" style={{ width: '67.7%' }} title="Submitted (21)" />
                  <div className="bg-[#2563EB] h-full" style={{ width: '6.5%' }} title="In Progress (2)" />
                  <div className="bg-[#F59E0B] h-full" style={{ width: '12.9%' }} title="Due (4)" />
                  <div className="bg-[#EF4444] h-full" style={{ width: '12.9%' }} title="Overdue (4)" />
                </div>
              </div>

              {/* Status Breakdown */}
              <div className="space-y-2 text-[12px]">
                <div className="flex items-center justify-between py-1 border-b border-[#F3F4F6]">
                  <span className="flex items-center gap-1.5 text-[#15803D] font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#15803D]" /> Submitted
                  </span>
                  <span className="font-semibold text-[#111827]">21 units</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F3F4F6]">
                  <span className="flex items-center gap-1.5 text-[#2563EB] font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB]" /> In progress
                  </span>
                  <span className="font-semibold text-[#111827]">2 units</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-[#F3F4F6]">
                  <span className="flex items-center gap-1.5 text-[#B45309] font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> Due
                  </span>
                  <span className="font-semibold text-[#111827]">4 units</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="flex items-center gap-1.5 text-[#B91C1C] font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#EF4444]" /> Overdue
                  </span>
                  <span className="font-semibold text-[#111827]">4 units</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#ECEEF3] mt-3">
              <Link
                to="/crew/home"
                className="w-full py-2 bg-[#F8FAFC] border border-[#ECEEF3] text-[#111827] rounded-[8px] text-[12px] font-medium hover:bg-[#F3F4F6] transition-colors block text-center"
              >
                Open Crew App Prototype
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Row 4: Verification Queue (~2/3) & Expiring Documents (~1/3) (Update 2) */}
      {config.features.verificationWorkflow !== false && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Verification Queue (Left ~2/3) */}
          <div className="lg:col-span-2 bg-white rounded-[14px] border border-[#ECEEF3] p-5 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#111827]">
                    Verification Queue
                  </h2>
                  <p className="text-[11px] text-[#6B7280]">
                    11 open applications awaiting compliance review &amp; lane sign-offs
                  </p>
                </div>
                <Link
                  to="/admin/verification"
                  className="text-[12px] font-medium text-[#1565F0] hover:underline"
                >
                  View Full Queue (11) →
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[#ECEEF3] text-[#8B8E96] font-medium">
                      <th className="pb-2">Application ID</th>
                      <th className="pb-2">Subject / Record</th>
                      <th className="pb-2">Type</th>
                      <th className="pb-2">Progress</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF3]">
                    {verificationStore
                      .getApplications()
                      .filter(
                        (a) =>
                          a.status === 'UNDER_REVIEW' ||
                          a.status === 'SUBMITTED' ||
                          a.status === 'RESUBMITTED' ||
                          a.status === 'CORRECTION_REQUIRED' ||
                          a.status === 'DRAFT'
                      )
                      .slice(0, 5)
                      .map((app) => {
                        const acceptedCount = app.documents.filter((d) => d.status === 'ACCEPTED').length;
                        return (
                          <tr key={app.id} className="hover:bg-[#F9FAFB]">
                            <td className="py-2.5 font-mono font-medium text-[#111827]">
                              <Link
                                to={`/admin/verification/${app.id}`}
                                className="text-[#1565F0] hover:underline"
                              >
                                {app.id}
                              </Link>
                            </td>
                            <td className="py-2.5 font-medium text-[#111827] truncate max-w-[170px]">
                              {app.subjectName}
                            </td>
                            <td className="py-2.5">
                              <span className="px-2 py-0.5 rounded-[4px] bg-[#F1F5FD] text-[#1E40AF] font-medium text-[11px]">
                                {app.type}
                              </span>
                            </td>
                            <td className="py-2.5 text-[#6B7280]">
                              {acceptedCount} / {app.documents.length} accepted
                            </td>
                            <td className="py-2.5">
                              <span
                                className={`px-2 py-0.5 rounded-[4px] font-medium text-[11px] ${
                                  app.status === 'UNDER_REVIEW'
                                    ? 'bg-[#E9EFFC] text-[#1D4ED8]'
                                    : app.status === 'CORRECTION_REQUIRED'
                                    ? 'bg-[#FDE3E3] text-[#B91C1C]'
                                    : 'bg-[#FFF1DC] text-[#B45309]'
                                }`}
                              >
                                {app.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="py-2.5 text-right">
                              <Link
                                to={`/admin/verification/${app.id}`}
                                className="px-2.5 py-1 text-[11px] font-medium text-[#1565F0] bg-white border border-[#ECEEF3] rounded-[6px] hover:bg-[#F8FAFC]"
                              >
                                Review
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-[#ECEEF3] mt-3 flex items-center justify-between text-[11px] text-[#6B7280]">
              <span>Upload ≠ approval ≠ activation · Separate legal, driver &amp; clinical lanes</span>
              <Link to="/admin/verification/requirements" className="text-[#1565F0] hover:underline">
                View Requirements Checklist
              </Link>
            </div>
          </div>

          {/* Expiring Documents Horizon (~1/3) */}
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <div>
                  <h2 className="text-[16px] font-semibold text-[#111827]">
                    Expiring Documents
                  </h2>
                  <p className="text-[11px] text-[#6B7280]">30-day compliance horizon</p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#FDE3E3] text-[#B91C1C] text-[11px] font-semibold">
                  1 Expired · 5 Due
                </span>
              </div>

              {/* Expired Item First (Red Callout) */}
              <div className="p-2.5 mb-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-[8px] text-[11px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#B91C1C] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>ALREADY EXPIRED</span>
                  </span>
                  <span className="font-mono text-[#991B1B]">24 Oct 2026</span>
                </div>
                <div className="text-[#7F1D1D] font-medium">AMB-015 · State Road Transport Permit</div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-[#991B1B] text-[10px]">Vehicle restricted from active trips</span>
                  <Link
                    to="/admin/fleet/AMB-015"
                    className="text-[#1565F0] underline font-semibold hover:text-[#1D4ED8]"
                  >
                    Inspect AMB-015
                  </Link>
                </div>
              </div>

              {/* Next Expiring Documents */}
              <div className="space-y-2 text-[12px] divide-y divide-[#F3F4F6]">
                {verificationStore.getExpiringDocuments(30).slice(0, 4).map((item, idx) => (
                  <div key={idx} className="pt-2 first:pt-0 flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <div className="font-medium text-[#111827] truncate">
                        {item.documentTitle}
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        {item.targetName} ({item.targetRef})
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[11px] font-mono font-semibold text-[#B45309]">
                        {item.expiryDate}
                      </div>
                      <span className="text-[10px] text-[#6B7280]">
                        in {item.daysRemaining} days
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#ECEEF3] mt-3">
              <Link
                to="/admin/verification"
                className="w-full py-2 bg-[#F8FAFC] border border-[#ECEEF3] text-[#111827] rounded-[8px] text-[12px] font-medium hover:bg-[#F3F4F6] transition-colors block text-center"
              >
                Open Compliance Workspace
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Conditional Alerts & Exceptions Strip (Full-width below grid) */}
      {config.features.exceptionsSource && (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] stroke-[1.5]" />
              <h3 className="text-[15px] font-semibold text-[#111827]">
                Operational Alerts &amp; Exceptions
              </h3>
            </div>
            <Link
              to="/admin/audit/exceptions"
              className="text-[12px] font-medium text-[#1565F0] hover:underline"
            >
              View Exceptions Queue →
            </Link>
          </div>

          <div className="divide-y divide-[#ECEEF3]">
            {exceptions.map((ex) => (
              <div key={ex.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold uppercase ${
                      ex.severity === 'Critical' || ex.severity === 'High'
                        ? 'bg-[#FDE3E3] text-[#B91C1C]'
                        : 'bg-[#FFF1DC] text-[#B45309]'
                    }`}
                  >
                    {ex.severity}
                  </span>
                  <span className="font-medium text-[#111827]">{ex.category}</span>
                  <span className="text-[#9CA3AF]">·</span>
                  <Link
                    to={ex.targetRef.startsWith('AF') ? `/admin/bookings/${ex.targetRef}` : `/admin/fleet/${ex.targetRef}`}
                    className="text-[#1565F0] hover:underline font-mono text-[12px]"
                  >
                    {ex.targetRef}
                  </Link>
                  <span className="text-[#6B7280] hidden md:inline text-[12px] truncate max-w-sm">
                    {ex.summary}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[12px]">
                  <span className="text-[#6B7280]">Owner: {ex.responsibleRole}</span>
                  <Link
                    to={ex.targetRef.startsWith('AF') ? `/admin/bookings/${ex.targetRef}/exception` : `/admin/fleet/${ex.targetRef}`}
                    className="px-2.5 py-1 text-[12px] font-medium text-[#1565F0] bg-white border border-[#ECEEF3] rounded-[6px] hover:bg-[#F8FAFC]"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
