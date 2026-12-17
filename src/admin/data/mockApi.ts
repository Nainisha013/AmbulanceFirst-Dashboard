import {
  MOCK_BOOKINGS,
  MOCK_AMBULANCES,
  MOCK_STAFF,
  MOCK_QUOTATIONS,
  MOCK_AUDIT_LOGS,
  MOCK_EXCEPTIONS,
  MOCK_NOTIFICATIONS,
  MOCK_CHART_DATA,
  MOCK_RATE_CARD,
} from './mockData';
import {
  Booking,
  StaffMember,
  Ambulance,
  Quotation,
  AuditLog,
  OperationalException,
  AppNotification,
  FLEET_STATUSES,
  FleetStatus,
} from '../types';
import { isKnownStatus } from '../types/status';
import { getActor } from '../lib/session';
import { MOCK_CARE_BOOKINGS } from './mockCareBookings';

// In-memory clones to allow interactive additions and state updates during the session
// Gap A3: transport, Home Care and Rehabilitation all appear in the Admin registry.
let bookings = [...MOCK_BOOKINGS, ...MOCK_CARE_BOOKINGS];
let staff = [...MOCK_STAFF];
let ambulances = [...MOCK_AMBULANCES];
let quotations = [...MOCK_QUOTATIONS];
let auditLogs = [...MOCK_AUDIT_LOGS];
let exceptions = [...MOCK_EXCEPTIONS];
let notifications = [...MOCK_NOTIFICATIONS];

const delay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  // Bookings
  async getBookings(): Promise<Booking[]> {
    await delay(350);
    return [...bookings];
  },

  async getBooking(id: string): Promise<Booking | null> {
    await delay(300);
    return bookings.find((b) => b.id === id) || null;
  },

  // Staff
  async getStaff(): Promise<StaffMember[]> {
    await delay(350);
    return [...staff];
  },

  async getStaffMember(id: string): Promise<StaffMember | null> {
    await delay(300);
    return staff.find((s) => s.id === id) || null;
  },

  async addStaff(newMember: Omit<StaffMember, 'id' | 'joinedDate'>): Promise<StaffMember> {
    await delay(700); // Simulate backend verification & creation
    // Check duplicate email
    if (staff.some((s) => s.email.toLowerCase() === newMember.email.toLowerCase())) {
      throw new Error(`A staff profile with email ${newMember.email} already exists.`);
    }

    const created: StaffMember = {
      ...newMember,
      id: `STF-${100 + staff.length + 1}`,
      joinedDate: '28 Oct 2026',
    };
    staff = [created, ...staff];

    // Log to audit
    auditLogs = [
      {
        id: `AUD-${9000 + auditLogs.length}`,
        timestamp: 'Just now',
        actorName: getActor().name,
        actorRole: getActor().role,
        action: 'STAFF_ONBOARDING_COMPLETED',
        targetRef: created.id,
        outcome: 'Success',
        correlationId: `req_${Math.random().toString(36).substring(2, 9)}`,
      },
      ...auditLogs,
    ];

    return created;
  },

  async updateStaffStatus(
    id: string,
    status: 'Active' | 'Suspended',
    reason: string
  ): Promise<{ success: boolean; message?: string }> {
    await delay(600);
    const target = staff.find((s) => s.id === id);
    if (!target) {
      throw new Error('Staff member not found');
    }

    // Constraint: Suspending driver with active assignment is blocked
    if (status === 'Suspended' && target.assignedVehicleId) {
      throw new Error(
        `Active assignment conflict: Driver is currently assigned to vehicle ${target.assignedVehicleId}. Resolve or unassign vehicle first.`
      );
    }

    const beforeStatus = target.status;
    target.status = status;

    auditLogs = [
      {
        id: `AUD-${9000 + auditLogs.length}`,
        timestamp: 'Just now',
        actorName: getActor().name,
        actorRole: getActor().role,
        action: status === 'Suspended' ? 'STAFF_ACCOUNT_SUSPENDED' : 'STAFF_ACCOUNT_REACTIVATED',
        targetRef: target.id,
        outcome: 'Success',
        correlationId: `req_${Math.random().toString(36).substring(2, 9)}`,
        diffSummary: [
          { field: 'status', before: beforeStatus, after: status },
          { field: 'reason', before: 'None', after: reason },
        ],
      },
      ...auditLogs,
    ];

    return { success: true };
  },

  // Fleet
  async getAmbulances(): Promise<Ambulance[]> {
    await delay(350);
    return [...ambulances];
  },

  async getAmbulance(id: string): Promise<Ambulance | null> {
    await delay(300);
    return ambulances.find((a) => a.id === id) || null;
  },

  async addAmbulance(
    ambulanceData: Omit<Ambulance, 'id' | 'mileageKm' | 'lastMaintenanceDate'>
  ): Promise<Ambulance> {
    await delay(650);
    // Duplicate registration check
    if (
      ambulances.some(
        (a) =>
          a.registrationNumber.replace(/\s|-/g, '').toUpperCase() ===
          ambulanceData.registrationNumber.replace(/\s|-/g, '').toUpperCase()
      )
    ) {
      throw new Error(`Vehicle with registration ${ambulanceData.registrationNumber} is already registered.`);
    }

    const created: Ambulance = {
      ...ambulanceData,
      id: `AMB-${String(ambulances.length + 1).padStart(3, '0')}`,
      mileageKm: 0,
      lastMaintenanceDate: '28 Oct 2026',
    };
    ambulances = [created, ...ambulances];

    auditLogs = [
      {
        id: `AUD-${9000 + auditLogs.length}`,
        timestamp: 'Just now',
        actorName: getActor().name,
        actorRole: getActor().role,
        action: 'AMBULANCE_REGISTERED',
        targetRef: created.id,
        outcome: 'Success',
        correlationId: `req_${Math.random().toString(36).substring(2, 9)}`,
      },
      ...auditLogs,
    ];

    return created;
  },

  async updateAmbulanceStatus(id: string, newStatus: string): Promise<boolean> {
    await delay(550);
    const vehicle = ambulances.find((a) => a.id === id);
    if (!vehicle) throw new Error('Ambulance not found');

    // Gap A2: fleet status is a strict list; an unknown value is rejected at the
    // boundary instead of being stored and rendered as if it were real.
    if (!isKnownStatus(FLEET_STATUSES, newStatus)) {
      throw new Error(`Unknown fleet status: ${newStatus}`);
    }
    const nextStatus = newStatus as FleetStatus;

    if (vehicle.status === 'On trip' && nextStatus === 'Maintenance') {
      throw new Error('Invalid state transition: Vehicle is currently on an active trip.');
    }

    const prev = vehicle.status;
    vehicle.status = nextStatus;

    auditLogs = [
      {
        id: `AUD-${9000 + auditLogs.length}`,
        timestamp: 'Just now',
        actorName: getActor().name,
        actorRole: getActor().role,
        action: 'AMBULANCE_STATUS_UPDATE',
        targetRef: vehicle.id,
        outcome: 'Success',
        correlationId: `req_${Math.random().toString(36).substring(2, 9)}`,
        diffSummary: [{ field: 'status', before: prev, after: nextStatus }],
      },
      ...auditLogs,
    ];

    return true;
  },

  async associateDriver(ambulanceId: string, driverId: string | null): Promise<boolean> {
    await delay(600);
    const vehicle = ambulances.find((a) => a.id === ambulanceId);
    if (!vehicle) throw new Error('Ambulance not found');

    const previousDriverId = vehicle.currentDriverId;

    if (driverId) {
      const driver = staff.find((s) => s.id === driverId);
      if (!driver) throw new Error('Driver not found');
      if (driver.status !== 'Active') throw new Error('Cannot assign inactive or suspended driver');

      // Unassign driver from any other vehicle
      ambulances.forEach((a) => {
        if (a.currentDriverId === driverId && a.id !== ambulanceId) {
          a.currentDriverId = undefined;
          a.currentDriverName = undefined;
        }
      });

      // Unassign previous driver's vehicle link
      if (previousDriverId) {
        const prevDriver = staff.find((s) => s.id === previousDriverId);
        if (prevDriver) prevDriver.assignedVehicleId = undefined;
      }

      vehicle.currentDriverId = driver.id;
      vehicle.currentDriverName = driver.name;
      driver.assignedVehicleId = vehicle.id;
    } else {
      // Unlink
      if (previousDriverId) {
        const prevDriver = staff.find((s) => s.id === previousDriverId);
        if (prevDriver) prevDriver.assignedVehicleId = undefined;
      }
      vehicle.currentDriverId = undefined;
      vehicle.currentDriverName = undefined;
    }

    auditLogs = [
      {
        id: `AUD-${9000 + auditLogs.length}`,
        timestamp: 'Just now',
        actorName: getActor().name,
        actorRole: getActor().role,
        action: 'DRIVER_VEHICLE_ASSOCIATION',
        targetRef: vehicle.id,
        outcome: 'Success',
        correlationId: `req_${Math.random().toString(36).substring(2, 9)}`,
      },
      ...auditLogs,
    ];

    return true;
  },

  // Quotations
  async getQuotations(): Promise<Quotation[]> {
    await delay(350);
    return [...quotations];
  },

  async getQuotation(id: string): Promise<Quotation | null> {
    await delay(300);
    return quotations.find((q) => q.id === id) || null;
  },

  /** Gap A10: registration numbers are unique across create and later edits. */
  async updateAmbulance(
    id: string,
    patch: Partial<Omit<Ambulance, 'id'>>
  ): Promise<Ambulance> {
    await delay(550);
    const vehicle = ambulances.find((a) => a.id === id);
    if (!vehicle) throw new Error('Ambulance not found');

    if (patch.registrationNumber) {
      const normalize = (value: string) => value.replace(/\s|-/g, '').toUpperCase();
      const candidate = normalize(patch.registrationNumber);
      const clash = ambulances.find((a) => a.id !== id && normalize(a.registrationNumber) === candidate);
      if (clash) {
        throw new Error(
          `Vehicle with registration ${patch.registrationNumber} is already registered as ${clash.id}.`
        );
      }
    }

    const previous = { ...vehicle };
    Object.assign(vehicle, patch);

    auditLogs = [
      {
        id: `AUD-${9000 + auditLogs.length}`,
        timestamp: 'Just now',
        actorName: getActor().name,
        actorRole: getActor().role,
        action: 'AMBULANCE_UPDATED',
        targetRef: vehicle.id,
        outcome: 'Success',
        correlationId: `req_${Math.random().toString(36).substring(2, 9)}`,
        diffSummary: Object.keys(patch).map((field) => ({
          field,
          before: String((previous as Record<string, unknown>)[field] ?? '—'),
          after: String((patch as Record<string, unknown>)[field] ?? '—'),
        })),
      },
      ...auditLogs,
    ];

    return { ...vehicle };
  },

  // Audit Logs
  async getAuditLogs(): Promise<AuditLog[]> {
    await delay(350);
    return [...auditLogs];
  },

  // Exceptions
  async getExceptions(): Promise<OperationalException[]> {
    await delay(350);
    return [...exceptions];
  },

  // Notifications
  async getNotifications(): Promise<AppNotification[]> {
    await delay(250);
    return [...notifications];
  },

  // Chart data
  async getChartData() {
    await delay(300);
    return [...MOCK_CHART_DATA];
  },

  // Pricing
  async getRateCard() {
    await delay(300);
    return { ...MOCK_RATE_CARD };
  },
};
