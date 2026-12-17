// Fleet Page with Ambulances and Drivers Tabs (Update 2)
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Ambulance as AmbulanceIcon,
  User,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Send,
  Clock,
  ShieldCheck,
  Search,
  Filter,
} from 'lucide-react';
import { verificationStore } from '../../data/verificationStore';
import { Ambulance, Driver, AmbulanceLevel, ApplicationStatus, BookingAvailability } from '../../types';
import { usePrototype } from '../../lib/prototypeContext';

export const FleetListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { config, showToast } = usePrototype();

  const activeTab = searchParams.get('tab') === 'drivers' ? 'drivers' : 'ambulances';
  const setActiveTab = (tab: 'ambulances' | 'drivers') => {
    setSearchParams({ tab });
  };

  // State
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [driverVerificationFilter, setDriverVerificationFilter] = useState('all');
  const [onlyExpiringLicence, setOnlyExpiringLicence] = useState(false);

  useEffect(() => {
    setAmbulances(verificationStore.getAmbulances());
    setDrivers(verificationStore.getDrivers());
  }, [config.viewState, config.signedInAdmin]);

  // Filter Ambulances
  const filteredAmbulances = useMemo(() => {
    return ambulances.filter((a) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchId = a.id.toLowerCase().includes(q);
        const matchReg = a.registrationNumber.toLowerCase().includes(q);
        if (!matchId && !matchReg) return false;
      }
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (levelFilter !== 'all' && a.level !== levelFilter) return false;
      if (availabilityFilter !== 'all' && a.bookingAvailability !== availabilityFilter) return false;
      return true;
    });
  }, [ambulances, searchQuery, statusFilter, levelFilter, availabilityFilter]);

  // Filter Drivers
  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = d.name.toLowerCase().includes(q);
        const matchId = d.id.toLowerCase().includes(q);
        const matchLic = d.licenceNumberFull.toLowerCase().includes(q);
        if (!matchName && !matchId && !matchLic) return false;
      }
      if (driverVerificationFilter !== 'all' && d.verificationStatus !== driverVerificationFilter) {
        return false;
      }
      if (onlyExpiringLicence) {
        // e.g. Driver 14 or 20
        if (!d.licenceExpiry.includes('Nov 2026')) return false;
      }
      return true;
    });
  }, [drivers, searchQuery, driverVerificationFilter, onlyExpiringLicence]);

  const getAvailabilityBadge = (avail?: BookingAvailability) => {
    switch (avail) {
      case 'Active for bookings':
        return 'bg-[#DDF3E4] text-[#15803D] border-[#BBF7D0]';
      case 'Pending verification':
        return 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]';
      case 'Restricted':
        return 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]';
      case 'Suspended':
        return 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]';
      default:
        return 'bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]';
    }
  };

  const getApplicationStatusBadge = (st?: ApplicationStatus) => {
    switch (st) {
      case 'APPROVED':
        return 'bg-[#DDF3E4] text-[#15803D]';
      case 'APPROVED_WITH_RESTRICTIONS':
        return 'bg-[#FEF3C7] text-[#B45309]';
      case 'UNDER_REVIEW':
      case 'SUBMITTED':
        return 'bg-[#E9EFFC] text-[#1D4ED8]';
      case 'CORRECTION_REQUIRED':
        return 'bg-[#FEE2E2] text-[#B91C1C]';
      case 'DRAFT':
        return 'bg-[#F3F4F6] text-[#4B5563]';
      case 'SUSPENDED':
        return 'bg-[#FEE2E2] text-[#B91C1C]';
      default:
        return 'bg-[#F3F4F6] text-[#6B7280]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">Fleet &amp; Driver Registry</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Operational master records for 31 emergency vehicles and 34 accredited transport drivers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'ambulances' ? (
            <Link
              to="/admin/fleet/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111318] hover:bg-[#23242B] text-white text-[13px] font-medium rounded-[8px] transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4 stroke-[1.5]" />
              <span>Register Ambulance</span>
            </Link>
          ) : (
            <Link
              to="/admin/fleet/drivers/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111318] hover:bg-[#23242B] text-white text-[13px] font-medium rounded-[8px] transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4 stroke-[1.5]" />
              <span>Register Driver</span>
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[#ECEEF3] text-[13px]">
        <button
          onClick={() => setActiveTab('ambulances')}
          className={`pb-3 font-semibold transition-colors relative ${
            activeTab === 'ambulances'
              ? 'text-[#111827] border-b-2 border-[#111827]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Ambulances ({ambulances.length})
        </button>

        <button
          onClick={() => setActiveTab('drivers')}
          className={`pb-3 font-semibold transition-colors relative ${
            activeTab === 'drivers'
              ? 'text-[#111827] border-b-2 border-[#111827]'
              : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          Drivers ({drivers.length})
        </button>
      </div>

      {/* AMBULANCES TAB */}
      {activeTab === 'ambulances' && (
        <div className="space-y-4">
          {/* Quick Filter Bar */}
          <div className="bg-white rounded-[12px] border border-[#ECEEF3] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="text"
                  placeholder="Search vehicle ID or registration..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-[8px] border border-[#D9DDE5] text-[13px]"
                />
              </div>

              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-[#D9DDE5] text-[13px] bg-white"
              >
                <option value="all">All Levels</option>
                <option value="BLS">BLS (Basic Life Support)</option>
                <option value="ALS">ALS (Advanced Life Support)</option>
                <option value="ICU">ICU (Intensive Care)</option>
                <option value="NICU">NICU (Neonatal)</option>
                <option value="Oxygen-only">Oxygen-only</option>
              </select>

              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-[#D9DDE5] text-[13px] bg-white"
              >
                <option value="all">All Booking Availability</option>
                <option value="Active for bookings">Active for bookings (26)</option>
                <option value="Pending verification">Pending verification (3)</option>
                <option value="Restricted">Restricted (1)</option>
                <option value="Suspended">Suspended (1)</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-[#D9DDE5] text-[13px] bg-white"
              >
                <option value="all">Operational Status</option>
                <option value="Available">Available</option>
                <option value="On trip">On trip</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Out of service">Out of service</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#ECEEF3] bg-[#F9FAFB] text-[#8B8E96] font-medium">
                    <th className="py-3 px-4">Vehicle ID</th>
                    <th className="py-3 px-4">Registration</th>
                    <th className="py-3 px-4">Level</th>
                    <th className="py-3 px-4">Booking Availability</th>
                    <th className="py-3 px-4">Verification Status</th>
                    <th className="py-3 px-4">Assigned Driver</th>
                    <th className="py-3 px-4">Medicine Audit</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF3]">
                  {filteredAmbulances.map((amb) => (
                    <tr key={amb.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#111827]">
                        <Link to={`/admin/fleet/${amb.id}`} className="text-[#1565F0] hover:underline">
                          {amb.id}
                        </Link>
                      </td>

                      <td className="py-3 px-4 font-mono text-[#4B5563]">
                        {amb.registrationNumberMasked || amb.registrationNumber}
                      </td>

                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-[4px] bg-[#F1F5FD] text-[#1E40AF] font-semibold text-[11px]">
                          {amb.level || 'ALS'}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold border ${getAvailabilityBadge(
                            amb.bookingAvailability
                          )}`}
                        >
                          {amb.bookingAvailability || 'Active for bookings'}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${getApplicationStatusBadge(
                            amb.applicationStatus
                          )}`}
                        >
                          {amb.applicationStatus || 'APPROVED'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-[12px]">
                        {amb.currentDriverName ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#111827] font-medium">{amb.currentDriverName}</span>
                            {!amb.assignedDriverEligible && (
                              <span className="px-1.5 py-0.2 rounded bg-[#FEF2F2] text-[#B91C1C] text-[10px] font-semibold">
                                Ineligible class
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#9CA3AF]">Unassigned</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-[12px]">
                        {(amb.baselineGapsCount || 0) > 0 ? (
                          <span className="px-2 py-0.5 rounded bg-[#FEF2F2] text-[#B91C1C] text-[11px] font-semibold">
                            {amb.baselineGapsCount} baseline absent
                          </span>
                        ) : (
                          <span className="text-[#15803D] font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Complete</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <Link
                          to={`/admin/fleet/${amb.id}`}
                          className="px-2.5 py-1 text-[11px] font-semibold text-[#1565F0] bg-white border border-[#ECEEF3] hover:bg-[#EEF4FF] rounded-[6px]"
                        >
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DRIVERS TAB */}
      {activeTab === 'drivers' && (
        <div className="space-y-4">
          <div className="bg-white rounded-[12px] border border-[#ECEEF3] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="text"
                  placeholder="Search driver name, DRV ID, or licence..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-[8px] border border-[#D9DDE5] text-[13px]"
                />
              </div>

              <select
                value={driverVerificationFilter}
                onChange={(e) => setDriverVerificationFilter(e.target.value)}
                className="px-3 py-2 rounded-[8px] border border-[#D9DDE5] text-[13px] bg-white"
              >
                <option value="all">All Verification States</option>
                <option value="APPROVED">Verified / Approved (30)</option>
                <option value="DRAFT">Awaiting Documents (2)</option>
                <option value="UNDER_REVIEW">Under Review (1)</option>
                <option value="CORRECTION_REQUIRED">Correction Required (1)</option>
              </select>

              <label className="flex items-center gap-1.5 text-[12px] text-[#374151] cursor-pointer pl-1">
                <input
                  type="checkbox"
                  checked={onlyExpiringLicence}
                  onChange={(e) => setOnlyExpiringLicence(e.target.checked)}
                  className="rounded text-[#1565F0]"
                />
                <span>Licence expiring in 30 days</span>
              </label>
            </div>
          </div>

          <div className="bg-white rounded-[14px] border border-[#ECEEF3] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#ECEEF3] bg-[#F9FAFB] text-[#8B8E96] font-medium">
                    <th className="py-3 px-4">Driver ID</th>
                    <th className="py-3 px-4">Name &amp; Mobile</th>
                    <th className="py-3 px-4">Verification Status</th>
                    <th className="py-3 px-4">Documents</th>
                    <th className="py-3 px-4">Link Status</th>
                    <th className="py-3 px-4">Licence Validity</th>
                    <th className="py-3 px-4">Assigned Vehicle</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF3]">
                  {filteredDrivers.map((drv) => (
                    <tr key={drv.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#111827]">
                        <Link to={`/admin/fleet/drivers/${drv.id}`} className="text-[#1565F0] hover:underline">
                          {drv.id}
                        </Link>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#111827]">{drv.name}</div>
                        <div className="text-[11px] text-[#6B7280] font-mono">{drv.mobileMasked}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${getApplicationStatusBadge(
                            drv.verificationStatus
                          )}`}
                        >
                          {drv.verificationStatus === 'DRAFT' ? 'Awaiting documents' : drv.verificationStatus}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-[12px]">
                        <span>
                          {drv.documentsProgress.accepted} / {drv.documentsProgress.total} accepted
                        </span>
                      </td>

                      <td className="py-3 px-4 text-[12px] text-[#4B5563]">
                        {drv.linkStatus}
                      </td>

                      <td className="py-3 px-4 text-[12px]">
                        <div className="font-mono text-[#111827]">{drv.licenceNumberMasked}</div>
                        <div
                          className={`text-[11px] ${
                            drv.licenceExpiry.includes('Nov 2026') ? 'text-[#B45309] font-semibold' : 'text-[#6B7280]'
                          }`}
                        >
                          Exp: {drv.licenceExpiry}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-[12px]">
                        {drv.assignedVehicleIds.length > 0 ? (
                          <Link
                            to={`/admin/fleet/${drv.assignedVehicleIds[0]}`}
                            className="font-mono font-semibold text-[#1565F0] hover:underline"
                          >
                            {drv.assignedVehicleIds[0]}
                          </Link>
                        ) : (
                          <span className="text-[#9CA3AF]">Pool driver</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/fleet/drivers/${drv.id}`}
                            className="px-2.5 py-1 text-[11px] font-semibold text-[#1565F0] bg-white border border-[#ECEEF3] hover:bg-[#EEF4FF] rounded-[6px]"
                          >
                            View
                          </Link>
                          {drv.linkStatus === 'Sent (mock delivery)' && (
                            <button
                              onClick={() => {
                                verificationStore.resendLink(drv.applicationId, config.signedInAdmin);
                                showToast({
                                  type: 'success',
                                  title: 'Link Resent',
                                  message: `Verification reminder dispatched to ${drv.name} (mock delivery).`,
                                });
                              }}
                              className="px-2 py-1 text-[11px] text-[#4B5563] hover:text-[#111827] border border-[#ECEEF3] rounded-[6px]"
                              title="Resend link"
                            >
                              Resend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
