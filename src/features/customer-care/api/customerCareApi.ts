/**
 * Ambulance First - Customer Care API Repository
 *
 * All data access goes through this repository interface.
 * Single-owner Customer Care workflow (Call → Verify → Quote → Send → Follow up).
 * When integrating with Supabase, replace mock implementation with corresponding RPC calls.
 */

import {
  CustomerCareBooking,
  BookingStatus,
  BookingFilters,
  CustomerCareDashboardMetrics,
  CallLog,
  CallOutcome,
  VerificationChecklist,
  ActiveTrip,
  CustomerCareNotification,
  LifecycleEvent,
  StaffProfile,
  StaffStatus,
  Quote,
  PriceConfig,
  QuoteChannel,
  AmbulanceTier,
  QuoteLineItem,
  AmbulanceFleetResource,
  AmbulanceAllocation,
  OperationalReadinessCheck,
  ProviderCategory,
  ProviderDirectoryItem,
  ProviderOffer,
  UnifiedException,
  DraftBooking,
  TelephoneIntakePayload,
  FleetAvailabilityCase,
  FleetAvailabilityCandidate,
  FleetAvailabilityRecord,
  FleetUnavailableReason,
  FleetCustomerCallOutcome,
  FleetCaseCallLog,
  FleetCaseTimelineEntry,
} from '../domain/types';
import {
  INITIAL_BOOKINGS,
  INITIAL_FLEET_DEMO_BOOKINGS,
  INITIAL_ACTIVE_TRIPS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRICE_CONFIG,
  INITIAL_QUOTES,
  INITIAL_FLEET_DEMO_QUOTES,
  INITIAL_CALL_LOGS,
  INITIAL_FLEET_RESOURCES,
  INITIAL_ALLOCATIONS,
  INITIAL_PROVIDER_DIRECTORY,
  INITIAL_PROVIDER_OFFERS,
  INITIAL_UNIFIED_EXCEPTIONS,
  INITIAL_DRAFTS,
  INITIAL_FLEET_AVAILABILITY_CASES,
} from './mockData';

export interface CustomerCareApi {
  getDashboard(): Promise<CustomerCareDashboardMetrics>;
  getBookings(filters?: BookingFilters): Promise<{ bookings: CustomerCareBooking[]; total: number }>;
  getBookingDetails(bookingId: string): Promise<CustomerCareBooking>;
  updateBookingStatus(
    bookingId: string,
    status: Exclude<BookingStatus, 'VERIFIED'>,
    agentName: string
  ): Promise<CustomerCareBooking>;
  getMyProfile(): Promise<StaffProfile>;
  updateMyProfile(updates: Partial<Omit<StaffProfile, 'id' | 'employeeId'>>): Promise<StaffProfile>;
  setMyStatus(status: StaffStatus): Promise<StaffProfile>;

  // Call Logging
  getCallLogs(bookingId: string): Promise<CallLog[]>;
  saveCallLog(input: {
    bookingId: string;
    agentId: string;
    agentName: string;
    durationSeconds: number;
    outcome: CallOutcome;
    notes: string;
  }): Promise<CallLog>;

  // Verification
  verifyBooking(input: {
    bookingId: string;
    agentId: string;
    agentName: string;
    checklist: VerificationChecklist;
  }): Promise<CustomerCareBooking>;

  // Pricing & Quotation
  getPriceConfig(): Promise<PriceConfig>;
  calculateQuote(input: {
    ambulanceType: AmbulanceTier;
    distanceKm: number;
    oxygenRequired?: boolean;
    ventilatorRequired?: boolean;
    cardiacMonitorRequired?: boolean;
    doctorRequired?: boolean;
    paramedicRequired?: boolean;
    waitingHours?: number;
    isNightTime?: boolean;
    discountPercent?: number;
    discountReason?: string;
  }): Promise<{
    lineItems: QuoteLineItem[];
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    total: number;
    needsSupervisorApproval: boolean;
    isOfficialTotal: boolean;
  }>;
  saveQuoteDraft(input: {
    bookingId: string;
    quoteId?: string;
    ambulanceType: AmbulanceTier;
    distanceKm: number;
    lineItems: QuoteLineItem[];
    subtotal: number;
    taxPercent: number;
    taxAmount: number;
    discountPercent: number;
    discountAmount: number;
    discountReason?: string;
    total: number;
    validityHours: number;
    terms: string;
    agentName: string;
  }): Promise<Quote>;
  sendQuote(input: {
    quoteId: string;
    channel: QuoteChannel;
    idempotencyKey: string;
    agentName: string;
  }): Promise<Quote>;
  reviseQuote(quoteId: string, reason: string, agentName: string): Promise<Quote>;
  getQuotes(bookingId: string): Promise<Quote[]>;
  getQuoteDetails(quoteId: string): Promise<Quote>;
  sendQuoteReminder(quoteId: string, agentName: string): Promise<Quote>;
  approveQuoteDiscount(quoteId: string, supervisorName: string): Promise<Quote>;
  getExpiringQuotes(): Promise<{ quote: Quote; booking: CustomerCareBooking; hoursLeft: number }[]>;

  // Trips & Notifications & Timeline
  getActiveTrips(): Promise<ActiveTrip[]>;
  getNotifications(): Promise<CustomerCareNotification[]>;
  markNotificationRead(notificationId: string): Promise<void>;
  getBookingHistory(bookingId: string): Promise<LifecycleEvent[]>;
  checkDuplicateBooking(phone: string, pickupAddress: string): Promise<CustomerCareBooking | null>;
  createBookingFromChat(data: {
    callerName: string;
    callerPhone: string;
    patientName: string;
    patientAge: number;
    patientGender: 'Male' | 'Female' | 'Other';
    conditionSummary: string;
    pickupAddress: string;
    pickupCity: string;
    destinationHospital: string;
    destinationCity: string;
    isImmediate: boolean;
    oxygenRequired: boolean;
    ventilatorRequired: boolean;
    doctorRequired: boolean;
  }): Promise<CustomerCareBooking>;
  escalateBooking(bookingId: string, reason: string, severity: string, agentName: string): Promise<CustomerCareBooking>;
  cancelBooking(bookingId: string, reason: string, agentName: string): Promise<CustomerCareBooking>;
  getFleetAvailabilityCases(): Promise<FleetAvailabilityRecord[]>;
  getFleetAvailabilityCandidates(): Promise<FleetAvailabilityCandidate[]>;
  startFleetAlternativeSelection(caseId: string, operatorName: string): Promise<FleetAvailabilityRecord>;
  reportFleetUnavailability(input: {
    bookingId: string;
    reason: FleetUnavailableReason;
    internalNotes: string;
    reportedBy: string;
  }): Promise<FleetAvailabilityRecord>;
  getAvailableFleetAlternatives(caseId: string, tier: AmbulanceTier): Promise<AmbulanceFleetResource[]>;
  previewFleetAlternativeQuote(input: {
    caseId: string;
    alternativeTier: AmbulanceTier;
    discountPercent?: number;
  }): Promise<{
    lineItems: QuoteLineItem[];
    subtotal: number;
    taxPercent: number;
    taxAmount: number;
    discountPercent: number;
    discountAmount: number;
    total: number;
    needsSupervisorApproval: boolean;
  }>;
  prepareFleetAlternativeOffer(input: {
    caseId: string;
    alternativeTier: AmbulanceTier;
    resourceId: string;
    clinicalSourceName: string;
    clinicalNotes: string;
    discountPercent?: number;
    discountAuthorizedBy?: string;
    preparedBy: string;
  }): Promise<FleetAvailabilityRecord>;
  escalateFleetAvailabilityCase(caseId: string, operatorName: string, notes: string): Promise<FleetAvailabilityRecord>;
  recordFleetAlternativeCall(input: {
    caseId: string;
    outcome: FleetCustomerCallOutcome;
    notes: string;
    staffName: string;
    verifiedWithCustomer?: boolean;
    customerName?: string;
    rejectionReason?: string;
  }): Promise<FleetAvailabilityRecord>;
  markFleetAlternativeReadyForAllocation(caseId: string, operatorName: string): Promise<FleetAvailabilityRecord>;
  markFleetAlternativeCancellationPending(caseId: string, operatorName: string): Promise<FleetAvailabilityRecord>;
  cancelFleetAlternativeCase(caseId: string, operatorName: string): Promise<FleetAvailabilityRecord>;

  // Operations - Ready for quote & Stage transitions (OPS-S14, S16)
  markReadyForQuote(bookingId: string, agentName: string): Promise<CustomerCareBooking>;
  returnToVerification(bookingId: string, reason: string, agentName: string): Promise<CustomerCareBooking>;

  // Operations - Ambulance Allocation & Readiness (OPS-S25, S26, S27, S28)
  getAllocations(): Promise<AmbulanceAllocation[]>;
  getAllocation(bookingId: string): Promise<AmbulanceAllocation | null>;
  getFleetResources(requirements?: { tier?: AmbulanceTier; needsOxygen?: boolean; needsVentilator?: boolean }): Promise<AmbulanceFleetResource[]>;
  allocateAmbulance(input: {
    bookingId: string;
    resourceId: string;
    notes?: string;
    operatorName: string;
  }): Promise<{ allocation: AmbulanceAllocation; booking: CustomerCareBooking }>;
  reassignAmbulance(input: {
    bookingId: string;
    newResourceId: string;
    reason: string;
    operatorName: string;
  }): Promise<{ allocation: AmbulanceAllocation; booking: CustomerCareBooking }>;
  getOperationalReadiness(bookingId: string): Promise<OperationalReadinessCheck>;

  // Operations - Care Coordination (Home Service & Rehabilitation) (OPS-S31 - S40)
  getCareRequests(): Promise<CustomerCareBooking[]>;
  getProviderDirectory(filters?: { type?: ProviderCategory | 'ALL'; city?: string; search?: string }): Promise<ProviderDirectoryItem[]>;
  recordCareProviderReplacementDecision(input: {
    bookingId: string;
    providerId: string;
    customerName: string;
    notes: string;
    accepted: boolean;
    operatorName: string;
  }): Promise<CustomerCareBooking>;
  offerCareToProvider(input: {
    bookingId: string;
    providerId: string;
    operatorName: string;
    proposedSlot?: string;
  }): Promise<ProviderOffer>;
  getProviderOffers(bookingId?: string): Promise<ProviderOffer[]>;

  // Operations - Unified Exceptions (OPS-S41)
  getUnifiedExceptions(): Promise<UnifiedException[]>;
  resolveException(input: {
    exceptionId: string;
    resolutionNotes: string;
    operatorName: string;
  }): Promise<UnifiedException>;

  // Operations - Telephone Intake & Drafts (OPS-S12, S13)
  createTelephoneIntake(payload: TelephoneIntakePayload, operatorName: string): Promise<CustomerCareBooking>;
  getDrafts(): Promise<DraftBooking[]>;
  convertDraftToBooking(draftId: string, operatorName: string): Promise<CustomerCareBooking>;
}

// In-memory + localStorage store
const STORAGE_KEY_BOOKINGS = 'af_customer_care_bookings_v6';
const STORAGE_KEY_CALLS = 'af_customer_care_calls_v6';
const STORAGE_KEY_TIMELINE = 'af_customer_care_timeline_v6';
const STORAGE_KEY_NOTIFS = 'af_customer_care_notifs_v6';
const STORAGE_KEY_PROFILE = 'af_customer_care_profile_v6';
const STORAGE_KEY_QUOTES = 'af_customer_care_quotes_v6';
const STORAGE_KEY_ALLOCATIONS = 'af_ops_allocations_v6';
const STORAGE_KEY_FLEET = 'af_ops_fleet_v6';
const STORAGE_KEY_OFFERS = 'af_ops_offers_v6';
const STORAGE_KEY_EXCEPTIONS = 'af_ops_exceptions_v6';
const STORAGE_KEY_DRAFTS = 'af_ops_drafts_v6';
const STORAGE_KEY_FLEET_AVAILABILITY_CASES = 'af_ops_fleet_availability_cases_v1';

const DEFAULT_PROFILE: StaffProfile = {
  id: 'usr-agent-01',
  employeeId: 'EMP-7804',
  name: 'Priya Sharma',
  email: 'priya.sharma@ambulancefirst.in',
  phone: '+91 98450 12345',
  role: 'OPERATOR',
  avatarInitials: 'PS',
  status: 'ONLINE',
  shiftToday: 'Morning · 9:00 AM – 6:00 PM',
  preferredLanguage: 'English / Kannada / Hindi',
  joinedDate: '15 Jan 2024',
  settings: {
    soundNotifications: true,
    language: 'English',
    darkTheme: false,
  },
  workSummary: {
    today: {
      callsMade: 18,
      bookingsVerified: 12,
      quotesSent: 4,
      quotesAccepted: 2,
      chatsHandled: 14,
      averageFirstCallMinutes: 2.4,
    },
    thisWeek: {
      callsMade: 94,
      bookingsVerified: 68,
      quotesSent: 28,
      quotesAccepted: 22,
      chatsHandled: 81,
      averageFirstCallMinutes: 2.8,
    },
  },
  recentActivity: [
    {
      id: 'act-1',
      action: 'Verified AF-2026-000112',
      time: '10:12 AM',
      bookingId: 'b-102',
      bookingReference: 'AF-2026-000112',
    },
    {
      id: 'act-2',
      action: 'Completed intake call with Rajesh Kumar',
      time: '09:48 AM',
      bookingId: 'b-101',
      bookingReference: 'AF-2026-000111',
    },
    {
      id: 'act-3',
      action: 'Sent quote v1 for AF-2026-000106 via WhatsApp',
      time: '09:25 AM',
      bookingId: 'b-106',
      bookingReference: 'AF-2026-000106',
    },
    {
      id: 'act-4',
      action: 'Resolved live chat inquiry from Sunita Rao',
      time: '09:05 AM',
    },
    {
      id: 'act-5',
      action: 'Logged on for morning shift',
      time: '08:58 AM',
    },
  ],
};

function loadStoredProfile(): StaffProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load stored profile', e);
  }
  return { ...DEFAULT_PROFILE };
}

function saveStoredProfile(profile: StaffProfile) {
  try {
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save profile', e);
  }
}

function loadStoredQuotes(): Quote[] {
  let list: Quote[] = JSON.parse(JSON.stringify([...INITIAL_QUOTES, ...INITIAL_FLEET_DEMO_QUOTES]));
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUOTES);
    if (raw) {
      const parsed: Quote[] = JSON.parse(raw);
      const map = new Map<string, Quote>();
      list.forEach((q) => map.set(q.id, q));
      parsed.forEach((q) => {
        // Discard any accidental synthetic accepted quote on in-flight booking b-112
        if (q.bookingId === 'b-112' && q.status === 'ACCEPTED') {
          return;
        }
        map.set(q.id, q);
      });
      list = Array.from(map.values());
    }
  } catch (e) {
    console.error('Failed to load quotes', e);
  }
  return list;
}

function saveStoredQuotes(quotes: Quote[]) {
  try {
    localStorage.setItem(STORAGE_KEY_QUOTES, JSON.stringify(quotes));
  } catch (e) {
    console.error('Failed to save quotes', e);
  }
}

function loadStoredBookings(): CustomerCareBooking[] {
  let list: CustomerCareBooking[] = JSON.parse(JSON.stringify([...INITIAL_BOOKINGS, ...INITIAL_FLEET_DEMO_BOOKINGS]));
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BOOKINGS);
    if (raw) {
      const parsed: CustomerCareBooking[] = JSON.parse(raw);
      const map = new Map<string, CustomerCareBooking>();
      list.forEach((b) => map.set(b.id, b));
      parsed.forEach((b) => map.set(b.id, b));
      list = Array.from(map.values());
      INITIAL_BOOKINGS.filter((booking) => booking.careRequest?.providerRecovery).forEach((demoBooking) => {
        const savedBooking = list.find((booking) => booking.id === demoBooking.id);
        if (savedBooking?.careRequest && !savedBooking.careRequest.providerRecovery) {
          savedBooking.careRequest.status = 'EXCEPTION';
          savedBooking.careRequest.providerRecovery = demoBooking.careRequest!.providerRecovery;
          savedBooking.status = 'CARE_EXCEPTION';
        }
      });
    }
  } catch (e) {
    console.error('Failed to load stored bookings', e);
  }
  return list;
}

function saveStoredBookings(bookings: CustomerCareBooking[]) {
  try {
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
  } catch (e) {
    console.error('Failed to save bookings', e);
  }
}

function loadStoredCalls(): Record<string, CallLog[]> {
  const result: Record<string, CallLog[]> = { ...INITIAL_CALL_LOGS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CALLS);
    if (raw) {
      const parsed = JSON.parse(raw);
      for (const [key, val] of Object.entries(parsed)) {
        result[key] = val as CallLog[];
      }
    }
  } catch (e) {
    console.error('Failed to load calls', e);
  }
  return result;
}

function saveStoredCalls(calls: Record<string, CallLog[]>) {
  try {
    localStorage.setItem(STORAGE_KEY_CALLS, JSON.stringify(calls));
  } catch (e) {
    console.error('Failed to save calls', e);
  }
}

function loadStoredTimeline(): Record<string, LifecycleEvent[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TIMELINE);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load timeline', e);
  }
  return {};
}

function loadStoredNotifications(): CustomerCareNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NOTIFS);
    if (raw) {
      const saved: CustomerCareNotification[] = JSON.parse(raw);
      const savedIds = new Set(saved.map((notification) => notification.id));
      const missingCancellationDemos = INITIAL_NOTIFICATIONS.filter(
        (notification) =>
          notification.type === 'CARE_PROVIDER_CANCELLED' && !savedIds.has(notification.id)
      );
      const bookingRecords = [...INITIAL_BOOKINGS, ...INITIAL_FLEET_DEMO_BOOKINGS];
      const notificationsWithCustomerPhone = saved.map((notification) => {
        if (notification.type !== 'CARE_PROVIDER_CANCELLED' || notification.customerPhone) {
          return notification;
        }
        const booking = bookingRecords.find((item) => item.id === notification.bookingId);
        return booking ? { ...notification, customerPhone: booking.caller.phone } : notification;
      });
      return [...missingCancellationDemos, ...notificationsWithCustomerPhone];
    }
  } catch (e) {
    console.error('Failed to load notifications', e);
  }
  return [...INITIAL_NOTIFICATIONS];
}

function saveStoredNotifications(notifs: CustomerCareNotification[]) {
  try {
    localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(notifs));
  } catch (e) {
    console.error(e);
  }
}

function loadStoredAllocations(): Record<string, AmbulanceAllocation> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ALLOCATIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return { ...INITIAL_ALLOCATIONS };
}

function saveStoredAllocations(allocs: Record<string, AmbulanceAllocation>) {
  try {
    localStorage.setItem(STORAGE_KEY_ALLOCATIONS, JSON.stringify(allocs));
  } catch (e) {
    console.error(e);
  }
}

function loadStoredFleet(): AmbulanceFleetResource[] {
  const initialResources: AmbulanceFleetResource[] = JSON.parse(JSON.stringify(INITIAL_FLEET_RESOURCES));
  const resourcesById = new Map<string, AmbulanceFleetResource>(
    initialResources.map((resource) => [resource.id, resource])
  );
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FLEET);
    if (raw) {
      const savedResources: AmbulanceFleetResource[] = JSON.parse(raw);
      savedResources.forEach((resource) => resourcesById.set(resource.id, resource));
    }
  } catch (e) {
    console.error('Failed to load stored fleet resources', e);
  }
  return Array.from(resourcesById.values());
}

function saveStoredFleet(fleet: AmbulanceFleetResource[]) {
  try {
    localStorage.setItem(STORAGE_KEY_FLEET, JSON.stringify(fleet));
  } catch (e) {
    console.error(e);
  }
}

function loadStoredOffers(): ProviderOffer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_OFFERS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return [...INITIAL_PROVIDER_OFFERS];
}

function saveStoredOffers(offers: ProviderOffer[]) {
  try {
    localStorage.setItem(STORAGE_KEY_OFFERS, JSON.stringify(offers));
  } catch (e) {
    console.error(e);
  }
}

function loadStoredExceptions(): UnifiedException[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EXCEPTIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return [...INITIAL_UNIFIED_EXCEPTIONS];
}

function saveStoredExceptions(exceptions: UnifiedException[]) {
  try {
    localStorage.setItem(STORAGE_KEY_EXCEPTIONS, JSON.stringify(exceptions));
  } catch (e) {
    console.error(e);
  }
}

function loadStoredDrafts(): DraftBooking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DRAFTS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return [...INITIAL_DRAFTS];
}

function saveStoredDrafts(drafts: DraftBooking[]) {
  try {
    localStorage.setItem(STORAGE_KEY_DRAFTS, JSON.stringify(drafts));
  } catch (e) {
    console.error(e);
  }
}

function loadStoredFleetAvailabilityCases(): FleetAvailabilityCase[] {
  const initialCases: FleetAvailabilityCase[] = JSON.parse(JSON.stringify(INITIAL_FLEET_AVAILABILITY_CASES));
  const casesById = new Map(initialCases.map((item) => [item.id, item]));
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FLEET_AVAILABILITY_CASES);
    if (raw) {
      const savedCases: FleetAvailabilityCase[] = JSON.parse(raw);
      savedCases.forEach((item) => casesById.set(item.id, item));
    }
  } catch (e) {
    console.error('Failed to load fleet availability cases', e);
  }
  return Array.from(casesById.values());
}

function saveStoredFleetAvailabilityCases(cases: FleetAvailabilityCase[]) {
  try {
    localStorage.setItem(STORAGE_KEY_FLEET_AVAILABILITY_CASES, JSON.stringify(cases));
  } catch (e) {
    console.error('Failed to save fleet availability cases', e);
  }
}

// Latency simulator (200-500ms)
const sleep = (min = 200, max = 500) => {
  const ms = Math.floor(Math.random() * (max - min) + min);
  return new Promise((resolve) => setTimeout(resolve, ms));
};

let simulateErrors = false;
export function setSimulateErrors(val: boolean) {
  simulateErrors = val;
}

export class MockCustomerCareRepository implements CustomerCareApi {
  private bookings: CustomerCareBooking[] = loadStoredBookings();
  private callLogs: Record<string, CallLog[]> = loadStoredCalls();
  private timeline: Record<string, LifecycleEvent[]> = loadStoredTimeline();
  private notifications: CustomerCareNotification[] = loadStoredNotifications();
  private profile: StaffProfile = loadStoredProfile();
  private priceConfig: PriceConfig = JSON.parse(JSON.stringify(INITIAL_PRICE_CONFIG));
  private quotes: Quote[] = loadStoredQuotes();
  private allocations: Record<string, AmbulanceAllocation> = loadStoredAllocations();
  private fleetResources: AmbulanceFleetResource[] = loadStoredFleet();
  private providerOffers: ProviderOffer[] = loadStoredOffers();
  private exceptions: UnifiedException[] = loadStoredExceptions();
  private drafts: DraftBooking[] = loadStoredDrafts();
  private fleetAvailabilityCases: FleetAvailabilityCase[] = loadStoredFleetAvailabilityCases();

  private maybeFail() {
    if (simulateErrors && Math.random() < 0.25) {
      throw new Error('NETWORK_TIMEOUT: Request timed out while synchronizing with server. Please retry.');
    }
  }

  // TODO: replace with Supabase RPC get_my_staff_profile or table 'staff_profiles'
  async getMyProfile(): Promise<StaffProfile> {
    await sleep(150, 350);
    this.maybeFail();
    return JSON.parse(JSON.stringify(this.profile));
  }

  // TODO: replace with Supabase update 'staff_profiles' where id = auth.uid()
  async updateMyProfile(updates: Partial<Omit<StaffProfile, 'id' | 'employeeId'>>): Promise<StaffProfile> {
    await sleep(200, 450);
    this.maybeFail();

    const sanitized = { ...updates };
    delete (sanitized as any).id;
    delete (sanitized as any).employeeId;

    if (sanitized.name) {
      sanitized.name = sanitized.name.trim();
      const parts = sanitized.name.split(' ').filter(Boolean);
      sanitized.avatarInitials = parts.length > 1
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : sanitized.name.slice(0, 2).toUpperCase();
    }

    this.profile = {
      ...this.profile,
      ...sanitized,
      settings: {
        ...this.profile.settings,
        ...(sanitized.settings || {}),
      },
    };

    saveStoredProfile(this.profile);
    return JSON.parse(JSON.stringify(this.profile));
  }

  // TODO: replace with Supabase RPC set_staff_presence_status
  async setMyStatus(status: StaffStatus): Promise<StaffProfile> {
    await sleep(100, 250);
    this.maybeFail();

    this.profile = {
      ...this.profile,
      status,
    };

    saveStoredProfile(this.profile);
    return JSON.parse(JSON.stringify(this.profile));
  }


  // -------------------------------------------------------------
  // DASHBOARD METRICS (Single-owner Customer Care workflow)
  // -------------------------------------------------------------
  // TODO: replace with Supabase RPC get_customer_care_dashboard
  async getDashboard(): Promise<CustomerCareDashboardMetrics> {
    await sleep(250, 450);
    this.maybeFail();

    const activeList = this.bookings.filter((b) => b.status !== 'CANCELLED' && b.status !== 'COMPLETED');

    const waitingForFirstCall = activeList.filter(
      (b) => b.status === 'CUSTOMER_CARE_CONTACT_PENDING' || b.status === 'NEW'
    ).length;

    const verificationPending = activeList.filter(
      (b) => b.status === 'VERIFICATION_PENDING' || b.status === 'CUSTOMER_CARE_CONTACTED'
    ).length;

    const quotesToPrepareOrSend = activeList.filter(
      (b) => b.status === 'READY_FOR_QUOTE' || b.status === 'VERIFIED' || b.status === 'QUOTE_DRAFT'
    ).length;

    const waitingForCustomerReply = activeList.filter((b) => b.status === 'QUOTE_SENT').length;

    const urgentCases = activeList.filter((b) => b.flags.isUrgent || b.priority === 'CRITICAL').length;

    const hourly = [
      { hour: '00:00', count: 2 },
      { hour: '02:00', count: 1 },
      { hour: '04:00', count: 3 },
      { hour: '06:00', count: 5 },
      { hour: '08:00', count: 9 },
      { hour: '10:00', count: 14 },
      { hour: '12:00', count: 18 },
      { hour: '14:00', count: 11 },
      { hour: '16:00', count: 15 },
      { hour: '18:00', count: 8 },
    ];

    const readyForQuote = activeList.filter(
      (b) => b.status === 'READY_FOR_QUOTE' || b.status === 'VERIFIED'
    ).length;

    const ambulanceAllocation = activeList.filter(
      (b) =>
        b.status === 'CUSTOMER_ACCEPTED' ||
        b.status === 'ALLOCATION_PENDING' ||
        (b.status === 'READY_FOR_QUOTE' && !b.allocation)
    ).length;

    const careRequests = activeList.filter(
      (b) =>
        b.serviceType === 'HOME_SERVICE' ||
        b.serviceType === 'REHABILITATION' ||
        b.careRequest != null ||
        b.status.startsWith('CARE_')
    ).length;

    const openExceptions = this.exceptions.filter((e) => e.status !== 'RESOLVED').length;
    const activeDrafts = this.drafts.length;
    const activeTripBookingIds = new Set(INITIAL_ACTIVE_TRIPS.map((trip) => trip.bookingId));
    Object.values(this.allocations)
      .filter((allocation) => allocation.status !== 'CANCELLED')
      .forEach((allocation) => activeTripBookingIds.add(allocation.bookingId));

    return {
      newRequestsCount: activeList.filter((b) => b.status === 'NEW').length,
      waitingForFirstCallCount: waitingForFirstCall,
      verificationPendingCount: verificationPending,
      quotesToPrepareOrSendCount: quotesToPrepareOrSend,
      waitingForCustomerReplyCount: waitingForCustomerReply,
      quotesSentTodayCount: 4,
      acceptedTodayCount: 2,
      activeTripsCount: activeTripBookingIds.size,
      urgentCasesCount: urgentCases,
      averageFirstCallMinutes: 2.8,
      hourlyRequests: hourly,
      readyForQuoteCount: readyForQuote,
      ambulanceAllocationCount: ambulanceAllocation,
      careRequestsCount: careRequests,
      openExceptionsCount: openExceptions,
      activeDraftsCount: activeDrafts,
    };
  }

  // TODO: replace with Supabase RPC get_customer_care_bookings
  async getBookings(filters: BookingFilters = {}): Promise<{ bookings: CustomerCareBooking[]; total: number }> {
    await sleep(200, 450);
    this.maybeFail();

    let list = [...this.bookings];

    if (filters.status && filters.status !== 'ALL') {
      list = list.filter((b) => b.status === filters.status);
    }

    if (filters.priority && filters.priority !== 'ALL') {
      list = list.filter((b) => b.priority === filters.priority);
    }

    if (filters.intakeSource && filters.intakeSource !== 'ALL') {
      list = list.filter((b) => b.intakeSource === filters.intakeSource);
    }

    if (typeof filters.isImmediate === 'boolean') {
      list = list.filter((b) => b.timing.isImmediate === filters.isImmediate);
    }

    if (filters.flagIcu) list = list.filter((b) => b.flags.icuRequired);
    if (filters.flagVentilator) list = list.filter((b) => b.flags.ventilatorRequired);
    if (filters.flagOxygen) list = list.filter((b) => b.flags.oxygenRequired);
    if (filters.flagPediatric) list = list.filter((b) => b.flags.isPediatric);

    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (b) =>
          b.reference.toLowerCase().includes(q) ||
          b.patient.name.toLowerCase().includes(q) ||
          b.caller.name.toLowerCase().includes(q) ||
          b.caller.phone.toLowerCase().includes(q) ||
          b.route.pickupAddress.toLowerCase().includes(q) ||
          b.route.destinationHospital.toLowerCase().includes(q) ||
          b.route.pickupCity.toLowerCase().includes(q)
      );
    }

    // Sort: priority first, then waiting time
    list.sort((a, b) => {
      const pOrder: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
      const diff = (pOrder[a.priority] ?? 4) - (pOrder[b.priority] ?? 4);
      if (diff !== 0) return diff;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    return {
      bookings: JSON.parse(JSON.stringify(list)),
      total: list.length,
    };
  }

  // TODO: replace with Supabase RPC get_customer_care_booking_by_id
  async getBookingDetails(bookingId: string): Promise<CustomerCareBooking> {
    await sleep(150, 350);
    this.maybeFail();

    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error(`NOT_FOUND: Booking with ID ${bookingId} does not exist`);

    return JSON.parse(JSON.stringify(booking));
  }

  async updateBookingStatus(
    bookingId: string,
    status: Exclude<BookingStatus, 'VERIFIED'>,
    agentName: string
  ): Promise<CustomerCareBooking> {
    await sleep(200, 400);
    this.maybeFail();

    const booking = this.bookings.find((item) => item.id === bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');
    if (booking.status === status) return JSON.parse(JSON.stringify(booking));

    const previousStatus = booking.status;
    booking.status = status;
    booking.updatedAt = new Date().toISOString();
    saveStoredBookings(this.bookings);

    this.addTimelineEvent(bookingId, {
      stage: 'Booking Status Updated',
      actor: agentName,
      actorRole: 'Operations',
      description: `Status changed from ${previousStatus.replace(/_/g, ' ')} to ${status.replace(/_/g, ' ')}.`,
      metadata: { previousStatus, status },
    });

    return JSON.parse(JSON.stringify(booking));
  }

  // TODO: replace with Supabase RPC get_call_logs
  async getCallLogs(bookingId: string): Promise<CallLog[]> {
    await sleep(100, 250);
    let logs = this.callLogs[bookingId] || [];
    if (logs.length === 0) {
      const b = this.bookings.find((item) => item.id === bookingId);
      if (b && (b.callAttemptsCount > 0 || b.status === 'COMPLETED' || b.status === 'VERIFIED' || b.status === 'QUOTE_SENT' || b.status === 'CUSTOMER_ACCEPTED' || b.status === 'CANCELLED')) {
        const fallbackCall: CallLog = {
          id: `call-${bookingId}-1`,
          bookingId,
          agentId: 'usr-agent-02',
          agentName: b.verification?.verifiedBy || 'Rahul Gupta',
          startedAt: b.lastCallAt || new Date(new Date(b.createdAt).getTime() + 4 * 60 * 1000).toISOString(),
          durationSeconds: 154,
          outcome: b.lastCallOutcome || (b.status === 'CANCELLED' ? 'CUSTOMER_WANTS_TO_CANCEL' : 'REACHED'),
          notes: b.status === 'CANCELLED'
            ? `Spoke with ${b.caller.name} (${b.caller.relationship}). ${b.cancellationReason || 'Requester requested cancellation.'}`
            : `Spoke with ${b.caller.name}. Verified condition: ${b.patient.conditionSummary}. Destination: ${b.route.destinationHospital}. Verified required ambulance support.`,
          createdAt: b.lastCallAt || new Date(new Date(b.createdAt).getTime() + 7 * 60 * 1000).toISOString(),
        };
        logs = [fallbackCall];
        this.callLogs[bookingId] = logs;
        saveStoredCalls(this.callLogs);
      }
    }
    return JSON.parse(JSON.stringify(logs));
  }

  // TODO: replace with Supabase RPC insert_call_log
  async saveCallLog(input: {
    bookingId: string;
    agentId: string;
    agentName: string;
    durationSeconds: number;
    outcome: CallOutcome;
    notes: string;
  }): Promise<CallLog> {
    await sleep(200, 450);
    this.maybeFail();

    const booking = this.bookings.find((b) => b.id === input.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    const newLog: CallLog = {
      id: `call-${Date.now()}`,
      bookingId: input.bookingId,
      agentId: input.agentId,
      agentName: input.agentName,
      startedAt: new Date(Date.now() - input.durationSeconds * 1000).toISOString(),
      durationSeconds: input.durationSeconds,
      outcome: input.outcome,
      notes: input.notes,
      createdAt: new Date().toISOString(),
    };

    if (!this.callLogs[input.bookingId]) {
      this.callLogs[input.bookingId] = [];
    }
    this.callLogs[input.bookingId].unshift(newLog);

    booking.callAttemptsCount += 1;
    booking.lastCallAt = newLog.createdAt;
    booking.lastCallOutcome = input.outcome;

    if (input.outcome === 'REACHED') {
      if (booking.status === 'NEW' || booking.status === 'CUSTOMER_CARE_CONTACT_PENDING') {
        booking.status = 'CUSTOMER_CARE_CONTACTED';
      }
    } else if (input.outcome === 'CUSTOMER_WANTS_TO_CANCEL') {
      booking.status = 'CANCELLED';
    } else if (input.outcome === 'ESCALATION_NEEDED') {
      booking.status = 'ESCALATED';
      booking.flags.isUrgent = true;
      booking.priority = 'CRITICAL';
    }

    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);
    try {
      localStorage.setItem(STORAGE_KEY_CALLS, JSON.stringify(this.callLogs));
    } catch (e) {
      console.error(e);
    }

    this.addTimelineEvent(input.bookingId, {
      stage: 'Call Logged',
      actor: input.agentName,
      actorRole: 'Customer Care Specialist',
      description: `Call outcome: [${input.outcome.replace(/_/g, ' ')}] duration ${Math.floor(input.durationSeconds / 60)}m ${input.durationSeconds % 60}s. ${input.notes ? `Notes: "${input.notes}"` : ''}`,
    });

    return JSON.parse(JSON.stringify(newLog));
  }

  // TODO: replace with Supabase RPC verify_customer_care_booking
  async verifyBooking(input: {
    bookingId: string;
    agentId: string;
    agentName: string;
    checklist: VerificationChecklist;
  }): Promise<CustomerCareBooking> {
    await sleep(250, 500);
    this.maybeFail();

    const booking = this.bookings.find((b) => b.id === input.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    // After verification succeeds, booking becomes "READY_FOR_QUOTE"
    booking.status = 'READY_FOR_QUOTE';
    booking.verification = {
      ...input.checklist,
      verifiedAt: new Date().toISOString(),
      verifiedBy: input.agentName,
    };
    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);

    this.addTimelineEvent(input.bookingId, {
      stage: 'Verification Complete',
      actor: input.agentName,
      actorRole: 'Customer Care Specialist',
      description: 'All mandatory medical and route safety checks verified. Booking marked ready for quotation.',
    });

    return JSON.parse(JSON.stringify(booking));
  }

  // -------------------------------------------------------------
  // PRICING & QUOTATION MANAGEMENT (Merge Team Lead into Customer Care)
  // -------------------------------------------------------------
  // TODO: replace with Supabase table 'price_configs'
  async getPriceConfig(): Promise<PriceConfig> {
    await sleep(100, 250);
    return JSON.parse(JSON.stringify(this.priceConfig));
  }

  // TODO: replace with Supabase RPC calculate_ambulance_quote
  async calculateQuote(input: {
    ambulanceType: AmbulanceTier;
    distanceKm: number;
    oxygenRequired?: boolean;
    ventilatorRequired?: boolean;
    cardiacMonitorRequired?: boolean;
    doctorRequired?: boolean;
    paramedicRequired?: boolean;
    waitingHours?: number;
    isNightTime?: boolean;
    discountPercent?: number;
    discountReason?: string;
  }) {
    await sleep(150, 300);
    this.maybeFail();

    const config = this.priceConfig;
    const baseRate = config.baseRates[input.ambulanceType] || 2500;
    const lineItems: QuoteLineItem[] = [];

    lineItems.push({
      id: `li-base-${Date.now()}`,
      label: `Base Fare – ${input.ambulanceType} Ambulance`,
      category: 'BASE_FARE',
      amount: baseRate,
      details: `Includes vehicle mobilization & first ${config.baseKmIncluded} km`,
    });

    const extraKm = Math.max(0, input.distanceKm - config.baseKmIncluded);
    if (extraKm > 0) {
      const distAmt = Math.round(extraKm * config.perKmRate);
      lineItems.push({
        id: `li-dist-${Date.now()}`,
        label: `Distance (${extraKm.toFixed(1)} km × ₹${config.perKmRate}/km)`,
        category: 'DISTANCE',
        amount: distAmt,
        details: 'Estimated – confirm on route',
        editable: true,
      });
    }

    if (input.oxygenRequired) {
      lineItems.push({
        id: `li-oxy-${Date.now()}`,
        label: 'Continuous Oxygen Cylinder & Delivery',
        category: 'EQUIPMENT',
        amount: config.equipmentRates.oxygen,
        details: 'Medical oxygen therapy',
      });
    }

    if (input.ventilatorRequired) {
      lineItems.push({
        id: `li-vent-${Date.now()}`,
        label: 'Transport Mechanical Ventilator',
        category: 'EQUIPMENT',
        amount: config.equipmentRates.ventilator,
        details: 'Invasive/NIV transport ventilator',
      });
    }

    if (input.cardiacMonitorRequired) {
      lineItems.push({
        id: `li-card-${Date.now()}`,
        label: 'Multipara Cardiac Monitor & Defibrillator',
        category: 'EQUIPMENT',
        amount: config.equipmentRates.cardiacMonitor,
        details: 'Continuous ECG, SpO2 & NIBP telemetry',
      });
    }

    if (input.doctorRequired) {
      lineItems.push({
        id: `li-doc-${Date.now()}`,
        label: 'Accompanying Emergency Physician / Doctor',
        category: 'STAFF',
        amount: config.staffRates.doctor,
        details: 'MBBS/MD emergency doctor on board',
      });
    }

    if (input.paramedicRequired) {
      lineItems.push({
        id: `li-param-${Date.now()}`,
        label: 'Trained Critical Care Paramedic',
        category: 'STAFF',
        amount: config.staffRates.paramedic,
        details: 'ACLS/BLS certified paramedic crew',
      });
    }

    if (input.waitingHours && input.waitingHours > 0) {
      const waitAmt = Math.round(input.waitingHours * config.waitingHourlyRate);
      lineItems.push({
        id: `li-wait-${Date.now()}`,
        label: `Waiting Time (${input.waitingHours}h × ₹${config.waitingHourlyRate}/h)`,
        category: 'WAITING',
        amount: waitAmt,
        details: 'On-site patient stabilization waiting',
      });
    }

    if (input.isNightTime) {
      const nightAmt = Math.round((baseRate * config.nightSurchargePercent) / 100);
      lineItems.push({
        id: `li-night-${Date.now()}`,
        label: `Night Surcharge (${config.nightSurchargePercent}%)`,
        category: 'SURCHARGE',
        amount: nightAmt,
        details: 'Night shift priority response (10 PM – 6 AM)',
      });
    }

    const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);

    const discountPct = input.discountPercent || 0;
    const discountAmt = Math.round((subtotal * discountPct) / 100);
    if (discountAmt > 0) {
      lineItems.push({
        id: `li-disc-${Date.now()}`,
        label: `Discount (${discountPct}% – ${input.discountReason || 'Authorized concession'})`,
        category: 'DISCOUNT',
        amount: -discountAmt,
        details: input.discountReason,
      });
    }

    const taxableAmount = Math.max(0, subtotal - discountAmt);
    const taxAmt = Math.round((taxableAmount * config.taxPercent) / 100);
    lineItems.push({
      id: `li-tax-${Date.now()}`,
      label: `Goods & Services Tax (GST ${config.taxPercent}%)`,
      category: 'TAX',
      amount: taxAmt,
      details: 'Healthcare ambulance transport concession',
    });

    const total = taxableAmount + taxAmt;
    const needsSupervisorApproval = discountPct > config.agentDiscountLimitPercent;

    return {
      lineItems,
      subtotal,
      taxAmount: taxAmt,
      discountAmount: discountAmt,
      total,
      needsSupervisorApproval,
      isOfficialTotal: false,
    };
  }

  // TODO: replace with Supabase RPC save_quote_draft
  async saveQuoteDraft(input: {
    bookingId: string;
    quoteId?: string;
    ambulanceType: AmbulanceTier;
    distanceKm: number;
    lineItems: QuoteLineItem[];
    subtotal: number;
    taxPercent: number;
    taxAmount: number;
    discountPercent: number;
    discountAmount: number;
    discountReason?: string;
    total: number;
    validityHours: number;
    terms: string;
    agentName: string;
  }): Promise<Quote> {
    await sleep(250, 500);
    this.maybeFail();

    const booking = this.bookings.find((b) => b.id === input.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    const existingQuotes = this.quotes.filter((q) => q.bookingId === input.bookingId);
    let quote: Quote;

    if (input.quoteId) {
      const idx = this.quotes.findIndex((q) => q.id === input.quoteId);
      if (idx !== -1) {
        quote = {
          ...this.quotes[idx],
          ambulanceType: input.ambulanceType,
          distanceKm: input.distanceKm,
          lineItems: input.lineItems,
          subtotal: input.subtotal,
          taxPercent: input.taxPercent,
          taxAmount: input.taxAmount,
          discountPercent: input.discountPercent,
          discountAmount: input.discountAmount,
          discountReason: input.discountReason,
          needsSupervisorApproval: input.discountPercent > this.priceConfig.agentDiscountLimitPercent,
          total: input.total,
          validityHours: input.validityHours,
          terms: input.terms,
          isOfficialTotal: false,
          status: 'DRAFT',
        };
        this.quotes[idx] = quote;
      } else {
        throw new Error('NOT_FOUND: Quote ID not found');
      }
    } else {
      const nextVer = existingQuotes.length + 1;
      quote = {
        id: `q-${booking.id}-${nextVer}-${Date.now().toString(36)}`,
        bookingId: booking.id,
        bookingReference: booking.reference,
        version: nextVer,
        status: 'DRAFT',
        ambulanceType: input.ambulanceType,
        distanceKm: input.distanceKm,
        lineItems: input.lineItems,
        subtotal: input.subtotal,
        taxPercent: input.taxPercent,
        taxAmount: input.taxAmount,
        discountPercent: input.discountPercent,
        discountAmount: input.discountAmount,
        discountReason: input.discountReason,
        needsSupervisorApproval: input.discountPercent > this.priceConfig.agentDiscountLimitPercent,
        total: input.total,
        currency: 'INR',
        validityHours: input.validityHours,
        terms: input.terms,
        createdBy: input.agentName,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + input.validityHours * 3600 * 1000).toISOString(),
        isOfficialTotal: false,
      };
      this.quotes.push(quote);
    }

    booking.status = 'QUOTE_DRAFT';
    booking.quoteSummary = {
      activeQuoteId: quote.id,
      version: quote.version,
      status: 'DRAFT',
      total: quote.total,
    };
    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);
    saveStoredQuotes(this.quotes);

    this.addTimelineEvent(booking.id, {
      stage: 'Quote Draft Saved',
      actor: input.agentName,
      actorRole: 'Customer Care Specialist',
      description: `Quotation v${quote.version} draft saved for ₹${quote.total.toLocaleString('en-IN')}.`,
    });

    return JSON.parse(JSON.stringify(quote));
  }

  // TODO: replace with Supabase RPC send_ambulance_quote
  async sendQuote(input: {
    quoteId: string;
    channel: QuoteChannel;
    idempotencyKey: string;
    agentName: string;
  }): Promise<Quote> {
    await sleep(350, 650);
    this.maybeFail();

    const quote = this.quotes.find((q) => q.id === input.quoteId);
    if (!quote) throw new Error('NOT_FOUND: Quote not found');

    // Idempotency check: if already sent with status SENT, return directly without duplicating
    if (quote.status === 'SENT' && quote.sentAt) {
      return JSON.parse(JSON.stringify(quote));
    }

    const booking = this.bookings.find((b) => b.id === quote.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    const now = new Date();
    quote.status = 'SENT';
    quote.sentAt = now.toISOString();
    quote.sentChannel = input.channel;
    quote.expiresAt = new Date(now.getTime() + quote.validityHours * 3600 * 1000).toISOString();
    quote.isOfficialTotal = true;

    booking.status = 'QUOTE_SENT';
    booking.quoteSummary = {
      activeQuoteId: quote.id,
      version: quote.version,
      status: 'DRAFT',
      total: quote.total,
      sentAt: quote.sentAt,
      expiresAt: quote.expiresAt,
    };
    booking.updatedAt = now.toISOString();

    // Mark prior draft/sent quotes as superseded
    this.quotes.forEach((q) => {
      if (q.bookingId === quote.bookingId && q.id !== quote.id && (q.status === 'DRAFT' || q.status === 'SENT')) {
        q.status = 'SUPERSEDED';
      }
    });

    saveStoredBookings(this.bookings);
    saveStoredQuotes(this.quotes);

    const maskedPhone = booking.caller.phone.replace(/(\+\d{2}\s\d{2})\d{4}(\d{4})/, '$1••••$2');
    this.addTimelineEvent(booking.id, {
      stage: 'Quote Sent',
      actor: input.agentName,
      actorRole: 'Customer Care Specialist',
      description: `Quotation v${quote.version} (Official total ₹${quote.total.toLocaleString('en-IN')}) sent to ${booking.caller.name} via ${input.channel} (${maskedPhone}). Expires in ${quote.validityHours}h.`,
    });

    this.notifications.unshift({
      id: `notif-q-${Date.now()}`,
      bookingId: booking.id,
      bookingReference: booking.reference,
      type: 'QUOTE_SENT',
      title: `Quotation Sent (${input.channel})`,
      message: `Quote v${quote.version} (₹${quote.total.toLocaleString('en-IN')}) sent for ${booking.patient.name}. Awaiting customer decision.`,
      read: false,
      createdAt: now.toISOString(),
    });
    saveStoredNotifications(this.notifications);

    return JSON.parse(JSON.stringify(quote));
  }

  // TODO: replace with Supabase RPC revise_ambulance_quote
  async reviseQuote(quoteId: string, reason: string, agentName: string): Promise<Quote> {
    await sleep(250, 500);
    this.maybeFail();

    const oldQuote = this.quotes.find((q) => q.id === quoteId);
    if (!oldQuote) throw new Error('NOT_FOUND: Quote not found');

    const booking = this.bookings.find((b) => b.id === oldQuote.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    oldQuote.status = 'SUPERSEDED';

    const newVersion = oldQuote.version + 1;
    const newQuote: Quote = {
      ...JSON.parse(JSON.stringify(oldQuote)),
      id: `q-${booking.id}-${newVersion}-${Date.now().toString(36)}`,
      version: newVersion,
      status: 'DRAFT',
      createdBy: agentName,
      createdAt: new Date().toISOString(),
      sentAt: undefined,
      sentChannel: undefined,
      decision: undefined,
      decisionAt: undefined,
      customerQuestionNote: undefined,
      changesFromPreviousVersion: reason || 'Customer requested revision of line items or schedule',
      isOfficialTotal: false,
    };

    this.quotes.push(newQuote);

    booking.status = 'QUOTE_DRAFT';
    booking.quoteSummary = {
      activeQuoteId: newQuote.id,
      version: newQuote.version,
      status: 'DRAFT',
      total: newQuote.total,
    };
    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);
    saveStoredQuotes(this.quotes);

    this.addTimelineEvent(booking.id, {
      stage: 'Quote Revised',
      actor: agentName,
      actorRole: 'Customer Care Specialist',
      description: `Created revision v${newVersion} from v${oldQuote.version}. Reason: "${reason}". v${oldQuote.version} marked Superseded.`,
    });

    return JSON.parse(JSON.stringify(newQuote));
  }

  // TODO: replace with Supabase RPC get_quotes_by_booking
  async getQuotes(bookingId: string): Promise<Quote[]> {
    await sleep(100, 250);
    let list = this.quotes.filter((q) => q.bookingId === bookingId);
    if (list.length === 0) {
      // Also check INITIAL_QUOTES in case local storage was initialized without them
      const initialMatches = INITIAL_QUOTES.filter((q) => q.bookingId === bookingId);
      if (initialMatches.length > 0) {
        this.quotes.push(...initialMatches);
        saveStoredQuotes(this.quotes);
        list = [...initialMatches];
      } else {
        const b = this.bookings.find((item) => item.id === bookingId);
        if (b && (b.quoteSummary?.activeQuoteId || b.status === 'COMPLETED' || b.status === 'CUSTOMER_ACCEPTED')) {
          const total = b.quoteSummary?.total || b.completionDetails?.billedAmount || 3200;
          const sub = Math.round(total / 1.05);
          const tax = total - sub;
          const autoQuote: Quote = {
            id: `q-${bookingId}-1`,
            bookingId,
            bookingReference: b.reference,
            version: 1,
            status: 'ACCEPTED',
            ambulanceType: b.serviceType === 'ALS' ? 'ALS' : 'BLS',
            distanceKm: b.route.distanceKm || 10,
            lineItems: [
              { id: `li-${bookingId}-1`, label: `Base Fare – ${b.serviceType} Ambulance`, category: 'BASE_FARE', amount: sub, details: 'Includes vehicle & transport equipment' },
              { id: `li-${bookingId}-2`, label: 'GST (5%)', category: 'TAX', amount: tax, details: 'Healthcare transport statutory tax' },
            ],
            subtotal: sub,
            taxPercent: 5,
            taxAmount: tax,
            discountPercent: 0,
            discountAmount: 0,
            needsSupervisorApproval: false,
            total: total,
            currency: 'INR',
            validityHours: 24,
            terms: 'Customer accepted and fulfilled.',
            createdBy: b.verification?.verifiedBy || 'Rahul Gupta',
            createdAt: new Date(new Date(b.createdAt).getTime() + 10 * 60 * 1000).toISOString(),
            sentAt: new Date(new Date(b.createdAt).getTime() + 14 * 60 * 1000).toISOString(),
            sentChannel: 'WHATSAPP',
            expiresAt: new Date(new Date(b.createdAt).getTime() + 24 * 60 * 60 * 1000).toISOString(),
            decision: 'ACCEPTED',
            decisionAt: new Date(new Date(b.createdAt).getTime() + 20 * 60 * 1000).toISOString(),
            isOfficialTotal: true,
          };
          this.quotes.push(autoQuote);
          saveStoredQuotes(this.quotes);
          list = [autoQuote];
        }
      }
    }
    list.sort((a, b) => b.version - a.version);
    return JSON.parse(JSON.stringify(list));
  }

  // TODO: replace with Supabase RPC get_quote_by_id
  async getQuoteDetails(quoteId: string): Promise<Quote> {
    await sleep(100, 250);
    let q = this.quotes.find((x) => x.id === quoteId);
    if (!q) {
      const initQ = INITIAL_QUOTES.find((x) => x.id === quoteId);
      if (initQ) {
        this.quotes.push(initQ);
        saveStoredQuotes(this.quotes);
        return JSON.parse(JSON.stringify(initQ));
      }

      // Check if quoteId maps to a booking ID or reference
      const candidateBooking = this.bookings.find(
        (b) => b.id === quoteId || b.quoteSummary?.activeQuoteId === quoteId || quoteId.includes(b.id) || quoteId.includes(b.reference)
      );
      if (candidateBooking) {
        const quotes = await this.getQuotes(candidateBooking.id);
        if (quotes.length > 0) {
          return quotes[0];
        }
      }
      throw new Error(`NOT_FOUND: Quote ${quoteId} does not exist`);
    }
    return JSON.parse(JSON.stringify(q));
  }

  // TODO: replace with Supabase RPC send_quote_reminder
  async sendQuoteReminder(quoteId: string, agentName: string): Promise<Quote> {
    await sleep(200, 400);
    this.maybeFail();

    const quote = this.quotes.find((q) => q.id === quoteId);
    if (!quote) throw new Error('NOT_FOUND: Quote not found');

    const booking = this.bookings.find((b) => b.id === quote.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    this.addTimelineEvent(booking.id, {
      stage: 'Quote Reminder Sent',
      actor: agentName,
      actorRole: 'Customer Care Specialist',
      description: `Follow-up reminder sent for quotation v${quote.version} via ${quote.sentChannel || 'WhatsApp'}.`,
    });

    return JSON.parse(JSON.stringify(quote));
  }

  // TODO: replace with Supabase RPC approve_quote_discount
  async approveQuoteDiscount(quoteId: string, supervisorName: string): Promise<Quote> {
    await sleep(200, 400);
    this.maybeFail();

    const quote = this.quotes.find((q) => q.id === quoteId);
    if (!quote) throw new Error('NOT_FOUND: Quote not found');

    quote.needsSupervisorApproval = false;
    quote.supervisorApprovedBy = supervisorName;
    quote.supervisorApprovedAt = new Date().toISOString();

    saveStoredQuotes(this.quotes);

    this.addTimelineEvent(quote.bookingId, {
      stage: 'Discount Approved',
      actor: supervisorName,
      actorRole: 'Supervisor',
      description: `Supervisor approved discount of ${quote.discountPercent}% (₹${quote.discountAmount.toLocaleString('en-IN')}) for reason: "${quote.discountReason}".`,
    });

    return JSON.parse(JSON.stringify(quote));
  }

  // Helper for dashboard: quotes expiring soon (< 3h)
  async getExpiringQuotes(): Promise<{ quote: Quote; booking: CustomerCareBooking; hoursLeft: number }[]> {
    const sentQuotes = this.quotes.filter((q) => q.status === 'SENT' && q.expiresAt);
    const result: { quote: Quote; booking: CustomerCareBooking; hoursLeft: number }[] = [];

    const now = Date.now();
    for (const q of sentQuotes) {
      const exp = new Date(q.expiresAt).getTime();
      const diffHrs = (exp - now) / (3600 * 1000);
      if (diffHrs > 0 && diffHrs <= 3) {
        const b = this.bookings.find((item) => item.id === q.bookingId);
        if (b && b.status === 'QUOTE_SENT') {
          result.push({
            quote: q,
            booking: b,
            hoursLeft: Math.round(diffHrs * 10) / 10,
          });
        }
      }
    }

    return result.sort((a, b) => a.hoursLeft - b.hoursLeft);
  }

  // -------------------------------------------------------------
  // TRIPS, NOTIFICATIONS & HISTORY
  // -------------------------------------------------------------
  // TODO: replace with Supabase RPC get_customer_care_active_trips
  async getActiveTrips(): Promise<ActiveTrip[]> {
    await sleep(200, 400);
    const activeTripsByBooking = new Map(INITIAL_ACTIVE_TRIPS.map((trip) => [trip.bookingId, trip]));
    Object.values(this.allocations)
      .filter((allocation) => allocation.status !== 'CANCELLED')
      .forEach((allocation) => {
        const booking = this.bookings.find((item) => item.id === allocation.bookingId);
        const resource = this.fleetResources.find((item) => item.id === allocation.vehicleId);
        if (!booking) return;
        activeTripsByBooking.set(booking.id, {
          bookingId: booking.id,
          reference: booking.reference,
          vehicleNumber: allocation.vehicleNumber,
          vehicleType: `${allocation.tier} Ambulance`,
          driverName: allocation.driverName,
          driverPhone: allocation.driverPhone,
          tripStatus: 'DISPATCHED',
          currentLocationName: resource?.baseLocation || booking.route.pickupCity,
          etaMinutes: resource?.etaMinutes || 0,
          lastTelemetryUpdate: allocation.allocatedAt,
          speedKmh: 0,
          oxygenPressurePsi: resource?.oxygenPsi,
        });
      });
    return Array.from(activeTripsByBooking.values()).map((trip) => JSON.parse(JSON.stringify(trip)));
  }

  // TODO: replace with Supabase RPC get_customer_care_notifications
  async getNotifications(): Promise<CustomerCareNotification[]> {
    await sleep(150, 300);
    return [...this.notifications];
  }

  // TODO: replace with Supabase RPC mark_customer_care_notification_read
  async markNotificationRead(notificationId: string): Promise<void> {
    const item = this.notifications.find((n) => n.id === notificationId);
    if (item) {
      item.read = true;
      try {
        localStorage.setItem(STORAGE_KEY_NOTIFS, JSON.stringify(this.notifications));
      } catch (e) {
        console.error(e);
      }
    }
  }

  // TODO: replace with Supabase RPC get_customer_care_booking_history
  async getBookingHistory(bookingId: string): Promise<LifecycleEvent[]> {
    await sleep(150, 300);
    const existing = this.timeline[bookingId];
    if (existing && existing.length > 0) return existing;

    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) return [];

    const createdMs = new Date(booking.createdAt).getTime();
    const events: LifecycleEvent[] = [
      {
        id: `ev-create-${bookingId}`,
        bookingId,
        timestamp: booking.createdAt,
        stage: 'Request Received',
        actor: booking.caller.name,
        actorRole: 'Requester',
        description: `Booking intake submitted via ${booking.intakeSource.replace(/_/g, ' ')}. Patient: ${booking.patient.name} (${booking.patient.age}y). Reason: ${booking.patient.conditionSummary}. Route: ${booking.route.pickupCity} → ${booking.route.destinationHospital}.`,
      },
    ];

    // Call events
    const calls = this.callLogs[bookingId] || [];
    if (calls.length > 0) {
      calls.forEach((c) => {
        events.push({
          id: `ev-call-${c.id}`,
          bookingId,
          timestamp: c.createdAt,
          stage: c.outcome === 'REACHED' ? 'Customer Contacted' : 'Call Attempt',
          actor: c.agentName,
          actorRole: 'Operations',
          description: `Call ${c.outcome.replace(/_/g, ' ')} (${c.durationSeconds}s). Notes: ${c.notes}`,
        });
      });
    } else if (booking.callAttemptsCount > 0 || booking.status === 'COMPLETED' || booking.verification?.patientConditionReviewed) {
      events.push({
        id: `ev-call-${bookingId}`,
        bookingId,
        timestamp: booking.lastCallAt || new Date(createdMs + 4 * 60 * 1000).toISOString(),
        stage: 'Customer Contacted',
        actor: booking.verification?.verifiedBy || 'Rahul Gupta',
        actorRole: 'Operations',
        description: `Connected with ${booking.caller.name} (${booking.caller.phone}). Confirmed condition: ${booking.patient.conditionSummary}. Destination: ${booking.route.destinationHospital}.`,
      });
    }

    // Verification event
    if (booking.verification?.verifiedAt || booking.verification?.patientConditionReviewed || booking.status === 'COMPLETED' || booking.status === 'VERIFIED') {
      events.push({
        id: `ev-ver-${bookingId}`,
        bookingId,
        timestamp: booking.verification?.verifiedAt || new Date(createdMs + 9 * 60 * 1000).toISOString(),
        stage: 'Clinical Verification Complete',
        actor: booking.verification?.verifiedBy || 'Rahul Gupta',
        actorRole: 'Operations',
        description: `Verification completed. Condition: [${booking.verification.patientCondition}], Oxygen: [${booking.verification.oxygenTherapy}], Bed: [${booking.verification.receivingBedSecured}]. Service: ${booking.serviceType}.`,
      });
    }

    // Quotes events
    const quotes = this.quotes.filter((q) => q.bookingId === bookingId);
    quotes.forEach((q) => {
      if (q.sentAt) {
        events.push({
          id: `ev-qsent-${q.id}`,
          bookingId,
          timestamp: q.sentAt,
          stage: 'Quotation Sent',
          actor: q.createdBy,
          actorRole: 'Operations',
          description: `Quotation v${q.version} issued for ₹${q.total.toLocaleString('en-IN')} via ${q.sentChannel || 'WhatsApp'}.`,
        });
      }
      if (q.decision && q.decisionAt) {
        events.push({
          id: `ev-qdec-${q.id}`,
          bookingId,
          timestamp: q.decisionAt,
          stage: q.decision === 'ACCEPTED' ? 'Customer Accepted Quote' : 'Customer Declined Quote',
          actor: booking.caller.name,
          actorRole: 'Requester',
          description: q.decision === 'ACCEPTED'
            ? `Customer accepted quote v${q.version} (₹${q.total.toLocaleString('en-IN')}). Transport confirmed and queued for dispatch.`
            : `Customer declined quote v${q.version}. ${q.rejectionReason || ''}`,
        });
      }
    });

    // Completed transport events
    if (booking.status === 'COMPLETED') {
      events.push({
        id: `ev-dispatch-${bookingId}`,
        bookingId,
        timestamp: new Date(createdMs + 25 * 60 * 1000).toISOString(),
        stage: 'Ambulance Dispatched',
        actor: 'Central Fleet Dispatch',
        actorRole: 'Operations',
        description: `Vehicle ${booking.completionDetails?.ambulanceNumber || `${booking.serviceType} Ambulance`} dispatched with ${booking.completionDetails?.crewName || 'assigned crew'}.`,
      });
      events.push({
        id: `ev-pob-${bookingId}`,
        bookingId,
        timestamp: new Date(createdMs + 48 * 60 * 1000).toISOString(),
        stage: 'Patient on Board',
        actor: booking.completionDetails?.crewName || 'Medical Transport Crew',
        actorRole: 'Emergency Crew',
        description: `Patient ${booking.patient.name} safely transferred to stretcher and boarded onto ambulance. En route to ${booking.route.destinationHospital}.`,
      });
      events.push({
        id: `ev-complete-${bookingId}`,
        bookingId,
        timestamp: booking.completionDetails?.completedAt || new Date(createdMs + 90 * 60 * 1000).toISOString(),
        stage: 'Trip Completed & Handover Done',
        actor: 'Receiving Hospital & Crew',
        actorRole: 'Emergency Crew',
        description: booking.completionDetails?.destinationHandoverNotes || `Patient admitted safely to ${booking.route.destinationHospital}. Settlement: ${booking.completionDetails?.paymentStatus || 'Paid'}. Transport completed and closed.`,
      });
    } else if (booking.status === 'CANCELLED') {
      events.push({
        id: `ev-cancel-${bookingId}`,
        bookingId,
        timestamp: booking.updatedAt || new Date(createdMs + 30 * 60 * 1000).toISOString(),
        stage: 'Request Cancelled',
        actor: booking.caller.name,
        actorRole: 'Requester',
        description: `Booking cancelled and closed. Reason: ${booking.cancellationReason || 'Requester arranged alternative transport.'}`,
      });
    }

    events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    return events;
  }

  private addTimelineEvent(bookingId: string, event: Omit<LifecycleEvent, 'id' | 'bookingId' | 'timestamp'>) {
    if (!this.timeline[bookingId]) {
      this.timeline[bookingId] = [];
    }

    const fullEvent: LifecycleEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      bookingId,
      timestamp: new Date().toISOString(),
      ...event,
    };

    this.timeline[bookingId].unshift(fullEvent);
    try {
      localStorage.setItem(STORAGE_KEY_TIMELINE, JSON.stringify(this.timeline));
    } catch (e) {
      console.error(e);
    }
  }

  // TODO: replace with Supabase RPC check_duplicate_booking
  async checkDuplicateBooking(phone: string, pickupAddress: string): Promise<CustomerCareBooking | null> {
    await sleep(100, 250);
    const match = this.bookings.find(
      (b) =>
        b.status !== 'CANCELLED' &&
        b.status !== 'COMPLETED' &&
        b.caller.phone === phone &&
        b.route.pickupAddress.toLowerCase().includes(pickupAddress.toLowerCase().slice(0, 10))
    );
    return match ? JSON.parse(JSON.stringify(match)) : null;
  }

  // TODO: replace with Supabase RPC create_booking_from_chat
  async createBookingFromChat(data: {
    callerName: string;
    callerPhone: string;
    patientName: string;
    patientAge: number;
    patientGender: 'Male' | 'Female' | 'Other';
    conditionSummary: string;
    pickupAddress: string;
    pickupCity: string;
    destinationHospital: string;
    destinationCity: string;
    isImmediate: boolean;
    oxygenRequired: boolean;
    ventilatorRequired: boolean;
    doctorRequired: boolean;
  }): Promise<CustomerCareBooking> {
    await sleep(350, 600);
    this.maybeFail();

    const count = this.bookings.length + 101;
    const ref = `AF-2026-000${count}`;

    const newBooking: CustomerCareBooking = {
      id: `b-chat-${Date.now()}`,
      reference: ref,
      status: 'CUSTOMER_CARE_CONTACT_PENDING',
      priority: data.oxygenRequired || data.ventilatorRequired ? 'HIGH' : 'MEDIUM',
      prioritySource: 'CHAT',
      intakeSource: 'CHAT',
      serviceType: data.ventilatorRequired ? 'ALS' : 'BLS',
      caller: {
        name: data.callerName,
        phone: data.callerPhone,
        relationship: 'Requester',
      },
      patient: {
        name: data.patientName,
        age: data.patientAge,
        gender: data.patientGender,
        conditionSummary: data.conditionSummary,
        consciousState: 'Alert',
        breathingDifficulty: data.oxygenRequired,
        mobilityStatus: 'Stretcher Required',
      },
      route: {
        pickupAddress: data.pickupAddress,
        pickupCity: data.pickupCity,
        destinationHospital: data.destinationHospital,
        destinationCity: data.destinationCity,
        distanceKm: 6.5,
      },
      timing: {
        isImmediate: data.isImmediate,
        requestedAt: new Date().toISOString(),
      },
      requirements: {
        oxygenRequired: data.oxygenRequired,
        ventilatorRequired: data.ventilatorRequired,
        doctorRequired: data.doctorRequired,
        paramedicRequired: true,
        receivingBedStatus: 'In Process',
        routePriorityClearance: 'Not Required',
      },
      flags: {
        isUrgent: data.oxygenRequired || data.ventilatorRequired,
        icuRequired: data.ventilatorRequired,
        ventilatorRequired: data.ventilatorRequired,
        oxygenRequired: data.oxygenRequired,
        isPediatric: data.patientAge < 16,
      },
      callAttemptsCount: 0,
      verification: {
        patientConditionReviewed: false,
        supportNeedsReviewed: false,
        routeConfirmed: false,
        timingConfirmed: false,
        patientCondition: 'PENDING',
        oxygenTherapy: data.oxygenRequired ? 'PENDING' : 'NOT_APPLICABLE',
        ventilatorReadiness: data.ventilatorRequired ? 'PENDING' : 'NOT_APPLICABLE',
        doctorRequirement: data.doctorRequired ? 'PENDING' : 'NOT_APPLICABLE',
        receivingBedSecured: 'PENDING',
        routePriorityCleared: 'NOT_APPLICABLE',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.bookings.unshift(newBooking);
    saveStoredBookings(this.bookings);

    this.addTimelineEvent(newBooking.id, {
      stage: 'Created from Live Chat',
      actor: 'Priya Sharma (Customer Care)',
      actorRole: 'Customer Care Specialist',
      description: `New booking created directly from chat conversation with ${data.callerName}.`,
    });

    return JSON.parse(JSON.stringify(newBooking));
  }

  async escalateBooking(bookingId: string, reason: string, severity: string, agentName: string): Promise<CustomerCareBooking> {
    await sleep(250, 500);
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    booking.status = 'ESCALATED';
    booking.flags.isUrgent = true;
    booking.priority = 'CRITICAL';
    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);

    this.addTimelineEvent(bookingId, {
      stage: 'Supervisor Escalation',
      actor: agentName,
      actorRole: 'Customer Care Specialist',
      description: `Escalated with severity [${severity}]. Reason: "${reason}".`,
    });

    return JSON.parse(JSON.stringify(booking));
  }

  async cancelBooking(bookingId: string, reason: string, agentName: string): Promise<CustomerCareBooking> {
    await sleep(250, 500);
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    booking.status = 'CANCELLED';
    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);

    this.addTimelineEvent(bookingId, {
      stage: 'Booking Cancelled',
      actor: agentName,
      actorRole: 'Customer Care Specialist',
      description: `Booking cancelled. Reason: "${reason}".`,
    });

    return JSON.parse(JSON.stringify(booking));
  }

  private findFleetAvailabilityCase(caseId: string): FleetAvailabilityCase {
    const fleetCase = this.fleetAvailabilityCases.find((item) => item.id === caseId);
    if (!fleetCase) throw new Error('NOT_FOUND: Fleet availability case not found');
    return fleetCase;
  }

  private buildFleetAvailabilityRecord(fleetCase: FleetAvailabilityCase): FleetAvailabilityRecord {
    const booking = this.bookings.find((item) => item.id === fleetCase.bookingId);
    const originalQuote = this.quotes.find((item) => item.id === fleetCase.originalQuoteId);
    if (!booking || !originalQuote) {
      throw new Error('DATA_INTEGRITY: Fleet availability case is missing its booking or original quote');
    }

    return {
      case: fleetCase,
      booking,
      originalQuote,
      alternativeQuote: fleetCase.alternativeQuoteId
        ? this.quotes.find((item) => item.id === fleetCase.alternativeQuoteId)
        : undefined,
      alternativeResource: fleetCase.alternativeResourceId
        ? this.fleetResources.find((item) => item.id === fleetCase.alternativeResourceId)
        : undefined,
    };
  }

  private addFleetCaseHistory(
    fleetCase: FleetAvailabilityCase,
    action: string,
    actor: string,
    description: string
  ) {
    const event: FleetCaseTimelineEntry = {
      id: `fleet-event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      action,
      actor,
      description,
    };
    fleetCase.history.unshift(event);
    saveStoredFleetAvailabilityCases(this.fleetAvailabilityCases);
  }

  async getFleetAvailabilityCases(): Promise<FleetAvailabilityRecord[]> {
    await sleep(100, 250);
    return this.fleetAvailabilityCases
      .map((fleetCase) => this.buildFleetAvailabilityRecord(fleetCase))
      .sort((a, b) => new Date(b.case.identifiedAt).getTime() - new Date(a.case.identifiedAt).getTime())
      .map((record) => JSON.parse(JSON.stringify(record)));
  }

  async getFleetAvailabilityCandidates(): Promise<FleetAvailabilityCandidate[]> {
    await sleep(100, 250);
    const activeBookingIds = new Set(this.fleetAvailabilityCases.map((item) => item.bookingId));
    return this.quotes
      .filter((quote) => quote.status === 'ACCEPTED' && quote.ambulanceType === 'ICU')
      .map((originalQuote) => ({
        originalQuote,
        booking: this.bookings.find((booking) => booking.id === originalQuote.bookingId),
      }))
      .filter(
        (candidate): candidate is FleetAvailabilityCandidate =>
          Boolean(
            candidate.booking &&
              !activeBookingIds.has(candidate.booking.id) &&
              ['CUSTOMER_ACCEPTED', 'ALLOCATED', 'DRIVER_ASSIGNED'].includes(candidate.booking.status)
          )
      )
      .map((candidate) => JSON.parse(JSON.stringify(candidate)));
  }

  async startFleetAlternativeSelection(caseId: string, operatorName: string): Promise<FleetAvailabilityRecord> {
    await sleep(100, 250);
    this.maybeFail();
    const fleetCase = this.findFleetAvailabilityCase(caseId);
    if (fleetCase.status === 'FLEET_UNAVAILABLE') {
      fleetCase.status = 'ALTERNATIVE_SELECTION_PENDING';
      this.addFleetCaseHistory(
        fleetCase,
        'Alternative selection started',
        operatorName,
        'Operations is checking suitable, available alternative ambulance categories.'
      );
    } else if (fleetCase.status !== 'ALTERNATIVE_SELECTION_PENDING') {
      throw new Error('INVALID_STATE: This case is not awaiting alternative selection');
    }
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  async reportFleetUnavailability(input: {
    bookingId: string;
    reason: FleetUnavailableReason;
    internalNotes: string;
    reportedBy: string;
  }): Promise<FleetAvailabilityRecord> {
    await sleep(200, 400);
    this.maybeFail();

    const booking = this.bookings.find((item) => item.id === input.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');
    if (this.fleetAvailabilityCases.some((item) => item.bookingId === booking.id)) {
      throw new Error('DUPLICATE_CASE: A fleet availability case already exists for this booking');
    }
    if (!input.internalNotes.trim() || !input.reportedBy.trim()) {
      throw new Error('VALIDATION: Internal notes and reporting staff member are required');
    }
    if (!['CUSTOMER_ACCEPTED', 'ALLOCATED', 'DRIVER_ASSIGNED'].includes(booking.status)) {
      throw new Error('INVALID_STATE: Only confirmed bookings can be reported as fleet unavailable');
    }

    const originalQuote = this.quotes
      .filter((quote) => quote.bookingId === booking.id && quote.status === 'ACCEPTED' && quote.ambulanceType === 'ICU')
      .sort((a, b) => b.version - a.version)[0];
    if (!originalQuote) throw new Error('INVALID_STATE: An accepted ICU quotation is required');

    const allocation = this.allocations[booking.id] || booking.allocation;
    if (allocation?.status === 'DISPATCHED' || booking.status === 'EN_ROUTE_PICKUP' || booking.status === 'PATIENT_ON_BOARD') {
      throw new Error('INVALID_STATE: A dispatched booking cannot be changed through this workflow');
    }
    if (allocation) {
      const oldResource = this.fleetResources.find((resource) => resource.id === allocation.vehicleId);
      if (oldResource && oldResource.currentStatus === 'RESERVED') {
        oldResource.currentStatus = 'AVAILABLE';
        saveStoredFleet(this.fleetResources);
      }
      this.allocations[booking.id] = { ...allocation, status: 'CANCELLED' };
      saveStoredAllocations(this.allocations);
      booking.allocation = undefined;
    }

    const now = new Date().toISOString();
    const fleetCase: FleetAvailabilityCase = {
      id: `fleet-case-${booking.id}-${Date.now().toString(36)}`,
      bookingId: booking.id,
      bookingReference: booking.reference,
      originalQuoteId: originalQuote.id,
      originalQuoteVersion: originalQuote.version,
      originalTier: originalQuote.ambulanceType,
      originalTotal: originalQuote.total,
      reason: input.reason,
      internalNotes: input.internalNotes.trim(),
      identifiedAt: now,
      reportedBy: input.reportedBy.trim(),
      assignedStaff: input.reportedBy.trim(),
      status: 'FLEET_UNAVAILABLE',
      calls: [],
      history: [],
    };
    this.fleetAvailabilityCases.unshift(fleetCase);
    this.addFleetCaseHistory(
      fleetCase,
      'Fleet unavailability reported',
      fleetCase.reportedBy,
      `The accepted ${originalQuote.ambulanceType} fleet cannot be provided. This is a service-side issue, not a customer cancellation. Reason: ${input.reason}. ${input.internalNotes.trim()}`
    );
    booking.updatedAt = now;
    saveStoredBookings(this.bookings);
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  async getAvailableFleetAlternatives(caseId: string, tier: AmbulanceTier): Promise<AmbulanceFleetResource[]> {
    await sleep(100, 250);
    const fleetCase = this.findFleetAvailabilityCase(caseId);
    const booking = this.bookings.find((item) => item.id === fleetCase.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');
    if (tier === fleetCase.originalTier) return [];
    if (tier === 'NEONATAL' && !booking.flags.isPediatric) return [];

    const requestedCity = booking.route.pickupCity.toLowerCase().replace(/^new\s+/, '').replace(/[^a-z]/g, '');
    return this.fleetResources.filter((resource) => {
      const baseCity = resource.baseCity.toLowerCase().replace(/^new\s+/, '').replace(/[^a-z]/g, '');
      return (
        resource.tier === tier &&
        resource.currentStatus === 'AVAILABLE' &&
        !resource.isStale &&
        baseCity === requestedCity &&
        (!booking.requirements.oxygenRequired || resource.hasOxygen) &&
        (!booking.requirements.ventilatorRequired || resource.hasVentilator) &&
        (!booking.requirements.paramedicRequired || Boolean(resource.paramedicName)) &&
        (!booking.requirements.doctorRequired || /doctor|physician/i.test(resource.paramedicName || ''))
      );
    }).map((resource) => JSON.parse(JSON.stringify(resource)));
  }

  async previewFleetAlternativeQuote(input: {
    caseId: string;
    alternativeTier: AmbulanceTier;
    discountPercent?: number;
  }) {
    const fleetCase = this.findFleetAvailabilityCase(input.caseId);
    const booking = this.bookings.find((item) => item.id === fleetCase.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');
    const discountPercent = input.discountPercent ?? 0;
    if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      throw new Error('VALIDATION: Discount must be between 0 and 100 percent');
    }
    const calculation = await this.calculateQuote({
      ambulanceType: input.alternativeTier,
      distanceKm: booking.route.distanceKm,
      oxygenRequired: booking.requirements.oxygenRequired,
      ventilatorRequired: booking.requirements.ventilatorRequired,
      cardiacMonitorRequired: this.quotes
        .find((quote) => quote.id === fleetCase.originalQuoteId)
        ?.lineItems.some((item) => /cardiac|monitor/i.test(item.label)),
      doctorRequired: booking.requirements.doctorRequired,
      paramedicRequired: booking.requirements.paramedicRequired,
      discountPercent,
      discountReason: discountPercent > 0
        ? 'Operations fleet-unavailability compensation'
        : undefined,
    });
    return {
      lineItems: calculation.lineItems,
      subtotal: calculation.subtotal,
      taxPercent: this.priceConfig.taxPercent,
      taxAmount: calculation.taxAmount,
      discountPercent,
      discountAmount: calculation.discountAmount,
      total: calculation.total,
      needsSupervisorApproval: calculation.needsSupervisorApproval,
    };
  }

  async prepareFleetAlternativeOffer(input: {
    caseId: string;
    alternativeTier: AmbulanceTier;
    resourceId: string;
    clinicalSourceName: string;
    clinicalNotes: string;
    discountPercent?: number;
    discountAuthorizedBy?: string;
    preparedBy: string;
  }): Promise<FleetAvailabilityRecord> {
    await sleep(200, 400);
    this.maybeFail();
    const fleetCase = this.findFleetAvailabilityCase(input.caseId);
    if (fleetCase.alternativeQuoteId) {
      if (fleetCase.alternativeTier === input.alternativeTier && fleetCase.alternativeResourceId === input.resourceId) {
        return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
      }
      throw new Error('INVALID_STATE: An alternative offer already exists for this case');
    }
    if (!['FLEET_UNAVAILABLE', 'ALTERNATIVE_SELECTION_PENDING'].includes(fleetCase.status)) {
      throw new Error('INVALID_STATE: This case is no longer accepting an alternative offer');
    }
    if (!fleetCase.reason || !fleetCase.internalNotes.trim()) {
      throw new Error('VALIDATION: Fleet unavailability reason and internal notes are required');
    }
    if (!input.clinicalSourceName.trim() || !input.clinicalNotes.trim()) {
      throw new Error('VALIDATION: Authorized clinical suitability source and confirmation notes are required');
    }
    if (!input.preparedBy.trim()) throw new Error('VALIDATION: Staff member preparing the offer is required');
    if ((input.discountPercent ?? 0) > 0 && !input.discountAuthorizedBy?.trim()) {
      throw new Error('VALIDATION: Fleet compensation discount requires an authorized approver');
    }

    const alternatives = await this.getAvailableFleetAlternatives(fleetCase.id, input.alternativeTier);
    const selectedResource = alternatives.find((resource) => resource.id === input.resourceId);
    if (!selectedResource) {
      throw new Error('UNAVAILABLE: Selected alternative is not operationally available or does not meet recorded support requirements');
    }

    const booking = this.bookings.find((item) => item.id === fleetCase.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');
    const preview = await this.previewFleetAlternativeQuote({
      caseId: fleetCase.id,
      alternativeTier: input.alternativeTier,
      discountPercent: input.discountPercent,
    });
    if (preview.total >= fleetCase.originalTotal) {
      throw new Error('PRICE_NOT_REDUCED: Alternative offer must be lower than the accepted original quotation');
    }
    if (preview.needsSupervisorApproval && !input.discountAuthorizedBy?.trim()) {
      throw new Error('VALIDATION: This discount requires supervisor authorization');
    }

    const now = new Date();
    const latestVersion = this.quotes
      .filter((quote) => quote.bookingId === booking.id)
      .reduce((version, quote) => Math.max(version, quote.version), 0);
    const fleetDiscountReason = 'Operations fleet-unavailability compensation';
    const alternativeQuote: Quote = {
      id: `q-${booking.id}-${latestVersion + 1}-${now.getTime().toString(36)}`,
      bookingId: booking.id,
      bookingReference: booking.reference,
      version: latestVersion + 1,
      status: 'SENT',
      ambulanceType: input.alternativeTier,
      tier: input.alternativeTier,
      distanceKm: booking.route.distanceKm,
      lineItems: preview.lineItems,
      subtotal: preview.subtotal,
      taxPercent: preview.taxPercent,
      taxAmount: preview.taxAmount,
      discountPercent: preview.discountPercent,
      discountAmount: preview.discountAmount,
      discountReason: preview.discountPercent > 0 ? fleetDiscountReason : undefined,
      needsSupervisorApproval: preview.needsSupervisorApproval,
      supervisorApprovedBy: preview.discountPercent > 0 ? input.discountAuthorizedBy : undefined,
      supervisorApprovedAt: preview.discountPercent > 0 ? now.toISOString() : undefined,
      total: preview.total,
      currency: 'INR',
      validityHours: this.priceConfig.quoteValidityHours,
      terms: `${this.priceConfig.standardTerms} Alternative offered because the requested ICU fleet is unavailable. This offer is valid only after the customer's explicit consent.`,
      createdBy: input.preparedBy.trim(),
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + this.priceConfig.quoteValidityHours * 3600 * 1000).toISOString(),
      changesFromPreviousVersion: `Alternative ${input.alternativeTier} offer due to fleet unavailability. Original accepted quotation v${fleetCase.originalQuoteVersion} remains preserved.`,
      isOfficialTotal: false,
    };
    this.quotes.push(alternativeQuote);
    saveStoredQuotes(this.quotes);

    fleetCase.alternativeTier = input.alternativeTier;
    fleetCase.alternativeResourceId = selectedResource.id;
    fleetCase.clinicalSuitability = {
      confirmed: true,
      sourceName: input.clinicalSourceName.trim(),
      notes: input.clinicalNotes.trim(),
      confirmedBy: input.preparedBy.trim(),
      confirmedAt: now.toISOString(),
    };
    fleetCase.alternativeQuoteId = alternativeQuote.id;
    fleetCase.revisedTotal = alternativeQuote.total;
    fleetCase.savingsAmount = fleetCase.originalTotal - alternativeQuote.total;
    fleetCase.discountReason = preview.discountPercent > 0 ? fleetDiscountReason : undefined;
    fleetCase.discountAuthorizedBy = preview.discountPercent > 0 ? input.discountAuthorizedBy?.trim() : undefined;
    fleetCase.status = 'ALTERNATIVE_OFFER_PREPARED';
    this.addFleetCaseHistory(
      fleetCase,
      'Alternative selected and offer prepared',
      input.preparedBy.trim(),
      `${input.alternativeTier} ambulance ${selectedResource.vehicleNumber} selected; suitability confirmed by ${input.clinicalSourceName.trim()}. Alternative quotation v${alternativeQuote.version}: ₹${alternativeQuote.total.toLocaleString('en-IN')} versus original ₹${fleetCase.originalTotal.toLocaleString('en-IN')}; savings ₹${fleetCase.savingsAmount.toLocaleString('en-IN')}. ${fleetDiscountReason}.`
    );
    this.addTimelineEvent(booking.id, {
      stage: 'Fleet Alternative Offer Prepared',
      actor: input.preparedBy.trim(),
      actorRole: 'Operations Team',
      description: `Alternative ${input.alternativeTier} quote v${alternativeQuote.version} (₹${alternativeQuote.total.toLocaleString('en-IN')}) prepared due to ICU fleet unavailability. Original accepted quote v${fleetCase.originalQuoteVersion} is retained.`,
    });
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  async recordFleetAlternativeCall(input: {
    caseId: string;
    outcome: FleetCustomerCallOutcome;
    notes: string;
    staffName: string;
    verifiedWithCustomer?: boolean;
    customerName?: string;
    rejectionReason?: string;
  }): Promise<FleetAvailabilityRecord> {
    await sleep(150, 350);
    this.maybeFail();
    const fleetCase = this.findFleetAvailabilityCase(input.caseId);
    if (!fleetCase.alternativeQuoteId || !fleetCase.alternativeTier) {
      throw new Error('INVALID_STATE: Prepare an alternative offer before contacting the customer');
    }
    if (!input.notes.trim() || !input.staffName.trim()) {
      throw new Error('VALIDATION: Call notes and staff member are required');
    }
    if (
      ['CUSTOMER_ACCEPTED_ALTERNATIVE', 'CUSTOMER_REJECTED_ALTERNATIVE'].includes(input.outcome) &&
      !input.customerName?.trim()
    ) {
      throw new Error('VALIDATION: Confirm the name of the customer who made this decision');
    }
    if (
      ['CUSTOMER_ACCEPTED_ALTERNATIVE', 'CUSTOMER_REJECTED_ALTERNATIVE'].includes(input.outcome) &&
      !input.verifiedWithCustomer
    ) {
      throw new Error('VALIDATION: Confirm that this decision was verified directly with the customer');
    }
    if (
      [
        'ALTERNATIVE_ACCEPTED',
        'CUSTOMER_REJECTED_ALTERNATIVE',
        'READY_FOR_ALLOCATION',
        'CANCELLATION_PENDING',
        'CANCELLED_DUE_TO_FLEET_UNAVAILABILITY',
        'ESCALATED',
      ].includes(fleetCase.status)
    ) {
      throw new Error('INVALID_STATE: This case is not awaiting a customer call');
    }
    const record = this.buildFleetAvailabilityRecord(fleetCase);
    if (
      ['CUSTOMER_ACCEPTED_ALTERNATIVE', 'CUSTOMER_REJECTED_ALTERNATIVE'].includes(input.outcome) &&
      !record.alternativeQuote
    ) {
      throw new Error('DATA_INTEGRITY: Alternative quote is missing');
    }

    const now = new Date().toISOString();
    const call: FleetCaseCallLog = {
      id: `fleet-call-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: now,
      staffName: input.staffName.trim(),
      outcome: input.outcome,
      notes: input.notes.trim(),
      rejectionReason: input.rejectionReason?.trim() || undefined,
    };
    fleetCase.calls.unshift(call);
    fleetCase.lastCustomerContactAt = now;

    switch (input.outcome) {
      case 'NO_ANSWER':
      case 'BUSY_UNAVAILABLE':
        fleetCase.status = 'AWAITING_CUSTOMER_CONTACT';
        break;
      case 'CALLBACK_REQUESTED':
        fleetCase.status = 'CALLBACK_REQUESTED';
        break;
      case 'CUSTOMER_NEEDS_MORE_TIME':
        fleetCase.status = 'AWAITING_CUSTOMER_DECISION';
        if (record.alternativeQuote) {
          record.alternativeQuote.status = 'SENT';
          record.alternativeQuote.sentAt = now;
          record.alternativeQuote.isOfficialTotal = true;
          saveStoredQuotes(this.quotes);
        }
        break;
      case 'CUSTOMER_ACCEPTED_ALTERNATIVE': {
        const quote = record.alternativeQuote;
        if (!quote) throw new Error('DATA_INTEGRITY: Alternative quote is missing');
        quote.status = 'ACCEPTED';
        quote.sentAt = now;
        quote.isOfficialTotal = true;
        quote.decision = 'ACCEPTED';
        quote.decisionAt = now;
        fleetCase.consent = {
          decision: 'ACCEPTED',
          customerName: input.customerName!.trim(),
          timestamp: now,
          verifiedBy: input.staffName.trim(),
          notes: input.notes.trim(),
        };
        fleetCase.status = 'ALTERNATIVE_ACCEPTED';
        const booking = record.booking;
        booking.quoteSummary = {
          activeQuoteId: quote.id,
          version: quote.version,
          status: 'ACCEPTED',
          total: quote.total,
          sentAt: quote.sentAt,
          expiresAt: quote.expiresAt,
        };
        booking.status = 'CUSTOMER_ACCEPTED';
        booking.updatedAt = now;
        saveStoredBookings(this.bookings);
        saveStoredQuotes(this.quotes);
        this.addTimelineEvent(booking.id, {
          stage: 'Customer Accepted Fleet Alternative',
          actor: input.customerName!.trim(),
          actorRole: 'Requester',
          description: `${input.customerName!.trim()} explicitly accepted the ${fleetCase.alternativeTier} alternative at ₹${quote.total.toLocaleString('en-IN')}. Consent verified by ${input.staffName.trim()} by phone. Original accepted quote v${fleetCase.originalQuoteVersion} remains preserved.`,
        });
        break;
      }
      case 'CUSTOMER_REJECTED_ALTERNATIVE': {
        const quote = record.alternativeQuote;
        if (!quote) throw new Error('DATA_INTEGRITY: Alternative quote is missing');
        quote.status = 'REJECTED';
        quote.sentAt = now;
        quote.isOfficialTotal = true;
        quote.decision = 'REJECTED';
        quote.decisionAt = now;
        quote.rejectionReason = input.rejectionReason?.trim() || 'Customer declined the fleet alternative';
        fleetCase.consent = {
          decision: 'REJECTED',
          customerName: input.customerName!.trim(),
          timestamp: now,
          verifiedBy: input.staffName.trim(),
          notes: input.notes.trim(),
        };
        fleetCase.status = 'CUSTOMER_REJECTED_ALTERNATIVE';
        saveStoredQuotes(this.quotes);
        break;
      }
      case 'CUSTOMER_REACHED':
        fleetCase.status = 'AWAITING_CUSTOMER_DECISION';
        if (record.alternativeQuote) {
          record.alternativeQuote.status = 'SENT';
          record.alternativeQuote.sentAt = now;
          record.alternativeQuote.isOfficialTotal = true;
          saveStoredQuotes(this.quotes);
        }
        break;
    }

    this.addFleetCaseHistory(
      fleetCase,
      `Customer contacted: ${input.outcome.replace(/_/g, ' ').toLowerCase()}`,
      input.staffName.trim(),
      `${input.notes.trim()}${input.rejectionReason?.trim() ? ` Rejection reason: ${input.rejectionReason.trim()}` : ''}`
    );
    this.addTimelineEvent(record.booking.id, {
      stage: 'Fleet Alternative Customer Call',
      actor: input.staffName.trim(),
      actorRole: 'Operations Team',
      description: `Customer call outcome: ${input.outcome}. ${input.notes.trim()}`,
    });
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  async markFleetAlternativeReadyForAllocation(
    caseId: string,
    operatorName: string
  ): Promise<FleetAvailabilityRecord> {
    await sleep(150, 300);
    this.maybeFail();
    const fleetCase = this.findFleetAvailabilityCase(caseId);
    if (fleetCase.status !== 'ALTERNATIVE_ACCEPTED' || fleetCase.consent?.decision !== 'ACCEPTED') {
      throw new Error('INVALID_STATE: Explicit customer acceptance is required before allocation');
    }
    fleetCase.status = 'READY_FOR_ALLOCATION';
    this.addFleetCaseHistory(
      fleetCase,
      'Ready for allocation',
      operatorName,
      `Customer-approved ${fleetCase.alternativeTier} alternative is ready for the existing allocation workflow.`
    );
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  async cancelFleetAlternativeCase(
    caseId: string,
    operatorName: string
  ): Promise<FleetAvailabilityRecord> {
    await sleep(150, 300);
    this.maybeFail();
    const fleetCase = this.findFleetAvailabilityCase(caseId);
    if (fleetCase.status !== 'CANCELLATION_PENDING' || fleetCase.consent?.decision !== 'REJECTED') {
      throw new Error('INVALID_STATE: Explicit cancellation review after customer rejection is required');
    }
    const booking = this.bookings.find((item) => item.id === fleetCase.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');
    const now = new Date().toISOString();
    const reason = 'Cancelled due to requested ambulance fleet unavailability; customer declined the proposed alternative.';
    fleetCase.cancellationReason = reason;
    fleetCase.status = 'CANCELLED_DUE_TO_FLEET_UNAVAILABILITY';
    booking.status = 'CANCELLED';
    booking.cancellationReason = reason;
    booking.updatedAt = now;
    saveStoredBookings(this.bookings);
    this.addFleetCaseHistory(fleetCase, 'Cancellation confirmed', operatorName, reason);
    this.addTimelineEvent(booking.id, {
      stage: 'Cancelled Due to Fleet Unavailability',
      actor: operatorName,
      actorRole: 'Operations Team',
      description: reason,
    });
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  async markFleetAlternativeCancellationPending(
    caseId: string,
    operatorName: string
  ): Promise<FleetAvailabilityRecord> {
    await sleep(100, 250);
    this.maybeFail();
    const fleetCase = this.findFleetAvailabilityCase(caseId);
    if (fleetCase.status !== 'CUSTOMER_REJECTED_ALTERNATIVE' || fleetCase.consent?.decision !== 'REJECTED') {
      throw new Error('INVALID_STATE: A recorded customer rejection is required before cancellation review');
    }
    fleetCase.status = 'CANCELLATION_PENDING';
    this.addFleetCaseHistory(
      fleetCase,
      'Cancellation pending Operations confirmation',
      operatorName,
      'Customer declined the alternative. Review the fleet-related cancellation reason before final confirmation.'
    );
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  async escalateFleetAvailabilityCase(
    caseId: string,
    operatorName: string,
    notes: string
  ): Promise<FleetAvailabilityRecord> {
    await sleep(150, 300);
    this.maybeFail();
    const fleetCase = this.findFleetAvailabilityCase(caseId);
    if (!notes.trim()) throw new Error('VALIDATION: Escalation notes are required');
    if (['READY_FOR_ALLOCATION', 'CANCELLED_DUE_TO_FLEET_UNAVAILABILITY'].includes(fleetCase.status)) {
      throw new Error('INVALID_STATE: A resolved case cannot be escalated');
    }
    fleetCase.status = 'ESCALATED';
    this.addFleetCaseHistory(fleetCase, 'Escalated for Operations resolution', operatorName, notes.trim());
    return JSON.parse(JSON.stringify(this.buildFleetAvailabilityRecord(fleetCase)));
  }

  // -------------------------------------------------------------
  // OPERATIONS: READY FOR QUOTE & STAGE TRANSITIONS
  // -------------------------------------------------------------
  async markReadyForQuote(bookingId: string, agentName: string): Promise<CustomerCareBooking> {
    await sleep(200, 400);
    this.maybeFail();
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    booking.status = 'READY_FOR_QUOTE';
    booking.isReturnFromQuote = false;
    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);

    this.addTimelineEvent(bookingId, {
      stage: 'Internal Stage Transition: Ready for Quotation',
      actor: agentName,
      actorRole: 'Operations Staff',
      description: 'Verification confirmed complete. Request advanced to Ready for Quotation internal stage.',
    });

    return JSON.parse(JSON.stringify(booking));
  }

  async returnToVerification(bookingId: string, reason: string, agentName: string = 'Operations Staff'): Promise<CustomerCareBooking> {
    await sleep(200, 400);
    this.maybeFail();
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    booking.status = 'VERIFICATION_PENDING';
    booking.isReturnFromQuote = true;
    booking.returnReason = reason;
    booking.updatedAt = new Date().toISOString();

    saveStoredBookings(this.bookings);

    this.addTimelineEvent(bookingId, {
      stage: 'Returned to Verification',
      actor: agentName,
      actorRole: 'Operations Staff',
      description: `Returned for clarification before quotation. Reason: "${reason}". Prior drafts preserved.`,
    });

    return JSON.parse(JSON.stringify(booking));
  }

  // -------------------------------------------------------------
  // OPERATIONS: AMBULANCE ALLOCATION & READINESS (OPS-S25 - S28)
  // -------------------------------------------------------------
  async getAllocations(): Promise<AmbulanceAllocation[]> {
    await sleep(150, 300);
    return JSON.parse(JSON.stringify(Object.values(this.allocations)));
  }

  async getAllocation(bookingId: string): Promise<AmbulanceAllocation | null> {
    await sleep(150, 300);
    const alloc = this.allocations[bookingId] || null;
    return alloc ? JSON.parse(JSON.stringify(alloc)) : null;
  }

  async getFleetResources(requirements?: {
    tier?: AmbulanceTier;
    needsOxygen?: boolean;
    needsVentilator?: boolean;
  }): Promise<AmbulanceFleetResource[]> {
    await sleep(150, 350);
    this.maybeFail();
    let list = [...this.fleetResources];
    if (requirements?.needsOxygen) {
      list = list.filter((r) => r.hasOxygen);
    }
    if (requirements?.needsVentilator) {
      list = list.filter((r) => r.hasVentilator);
    }
    return JSON.parse(JSON.stringify(list));
  }

  async allocateAmbulance(input: {
    bookingId: string;
    resourceId: string;
    notes?: string;
    operatorName: string;
  }): Promise<{ allocation: AmbulanceAllocation; booking: CustomerCareBooking }> {
    await sleep(250, 500);
    this.maybeFail();

    const booking = this.bookings.find((b) => b.id === input.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    const resource = this.fleetResources.find((r) => r.id === input.resourceId);
    if (!resource) throw new Error('NOT_FOUND: Fleet ambulance resource not found');
    const fleetCase = this.fleetAvailabilityCases.find((item) => item.bookingId === booking.id);
    if (fleetCase) {
      if (fleetCase.status !== 'READY_FOR_ALLOCATION' || fleetCase.consent?.decision !== 'ACCEPTED') {
        throw new Error('INVALID_STATE: This fleet-affected booking cannot be allocated before explicit customer acceptance');
      }
      if (
        resource.id !== fleetCase.alternativeResourceId ||
        resource.tier !== fleetCase.alternativeTier ||
        resource.currentStatus !== 'AVAILABLE'
      ) {
        throw new Error('INVALID_RESOURCE: Select an available vehicle matching the customer-approved alternative');
      }
    }

    const allocation: AmbulanceAllocation = {
      id: `alc-${Math.random().toString(36).substring(2, 9)}`,
      bookingId: booking.id,
      bookingReference: booking.reference,
      vehicleId: resource.id,
      vehicleNumber: resource.vehicleNumber,
      tier: resource.tier,
      driverId: resource.driverId,
      driverName: resource.driverName,
      driverPhone: resource.driverPhone,
      paramedicName: resource.paramedicName,
      status: 'ASSIGNED',
      allocatedAt: new Date().toISOString(),
      allocatedBy: input.operatorName,
      notes: input.notes || 'Operations assigned vehicle and crew.',
      driverAcceptedAt: new Date(Date.now() + 60 * 1000).toISOString(),
    };

    // Update fleet resource status
    resource.currentStatus = 'RESERVED';
    saveStoredFleet(this.fleetResources);

    // Update booking status
    booking.status = 'DRIVER_ASSIGNED';
    booking.allocation = allocation;
    booking.updatedAt = new Date().toISOString();
    saveStoredBookings(this.bookings);

    this.allocations[booking.id] = allocation;
    saveStoredAllocations(this.allocations);

    this.addTimelineEvent(booking.id, {
      stage: 'Ambulance Allocated',
      actor: input.operatorName,
      actorRole: 'Operations Controller',
      description: `Operations assigned ambulance ${resource.vehicleNumber} (${resource.tier}) driven by ${resource.driverName} (${resource.driverPhone}). Dispatched to Driver app.`,
    });

    return {
      allocation: JSON.parse(JSON.stringify(allocation)),
      booking: JSON.parse(JSON.stringify(booking)),
    };
  }

  async reassignAmbulance(input: {
    bookingId: string;
    newResourceId: string;
    reason: string;
    operatorName: string;
  }): Promise<{ allocation: AmbulanceAllocation; booking: CustomerCareBooking }> {
    await sleep(250, 500);
    this.maybeFail();

    const booking = this.bookings.find((b) => b.id === input.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    const newResource = this.fleetResources.find((r) => r.id === input.newResourceId);
    if (!newResource) throw new Error('NOT_FOUND: New resource not found');

    // Free previous resource if existed
    const oldAllocation = this.allocations[input.bookingId];
    if (oldAllocation) {
      const oldRes = this.fleetResources.find((r) => r.id === oldAllocation.vehicleId);
      if (oldRes) {
        oldRes.currentStatus = 'AVAILABLE';
      }
    }

    newResource.currentStatus = 'RESERVED';
    saveStoredFleet(this.fleetResources);

    const updatedAllocation: AmbulanceAllocation = {
      id: `alc-${Math.random().toString(36).substring(2, 9)}`,
      bookingId: booking.id,
      bookingReference: booking.reference,
      vehicleId: newResource.id,
      vehicleNumber: newResource.vehicleNumber,
      tier: newResource.tier,
      driverId: newResource.driverId,
      driverName: newResource.driverName,
      driverPhone: newResource.driverPhone,
      paramedicName: newResource.paramedicName,
      status: 'REASSIGNED',
      allocatedAt: new Date().toISOString(),
      allocatedBy: input.operatorName,
      notes: `Reassignment: ${input.reason}`,
    };

    booking.allocation = updatedAllocation;
    booking.updatedAt = new Date().toISOString();
    saveStoredBookings(this.bookings);

    this.allocations[booking.id] = updatedAllocation;
    saveStoredAllocations(this.allocations);

    this.addTimelineEvent(booking.id, {
      stage: 'Ambulance Reassigned',
      actor: input.operatorName,
      actorRole: 'Operations Controller',
      description: `Reassigned to ambulance ${newResource.vehicleNumber}. Reason: "${input.reason}".`,
    });

    return {
      allocation: JSON.parse(JSON.stringify(updatedAllocation)),
      booking: JSON.parse(JSON.stringify(booking)),
    };
  }

  async getOperationalReadiness(bookingId: string): Promise<OperationalReadinessCheck> {
    await sleep(150, 300);
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    const isContactVerified = Boolean(
      booking.verification.patientConditionReviewed && booking.verification.routeConfirmed
    );
    const isRequirementsConfirmed = Boolean(booking.verification.supportNeedsReviewed);
    const isRouteCleared = Boolean(booking.route.pickupAddress && booking.route.destinationHospital);
    const isQuoteAccepted =
      booking.status === 'CUSTOMER_ACCEPTED' ||
      booking.status === 'DRIVER_ASSIGNED' ||
      booking.status === 'EN_ROUTE_PICKUP' ||
      booking.status === 'PATIENT_ON_BOARD' ||
      booking.status === 'COMPLETED' ||
      booking.quoteSummary?.status === 'ACCEPTED';
    const isPaymentOrCreditSecured = true; // Pre-authorized or approved
    const isReceivingBedSecured =
      booking.requirements.receivingBedStatus === 'Secured' ||
      booking.requirements.receivingBedStatus === 'Not Required' ||
      booking.verification.receivingBedSecured === 'CONFIRMED' ||
      booking.verification.receivingBedSecured === 'NOT_APPLICABLE';
    const isAmbulanceAllocated = Boolean(this.allocations[bookingId] || booking.allocation);

    const blockers: string[] = [];
    if (!isContactVerified) blockers.push('Caller contact and patient condition unverified');
    if (!isRequirementsConfirmed) blockers.push('Clinical support and oxygen/ventilator requirements unconfirmed');
    if (!isRouteCleared) blockers.push('Pickup address or destination facility incomplete');
    if (!isQuoteAccepted) blockers.push('Customer quote decision pending (not yet accepted)');
    if (!isReceivingBedSecured) blockers.push('Receiving hospital bed confirmation pending');
    if (!isAmbulanceAllocated) blockers.push('Ambulance vehicle and driver not yet allocated');

    return {
      bookingId,
      bookingReference: booking.reference,
      isContactVerified,
      isRequirementsConfirmed,
      isRouteCleared,
      isQuoteAccepted,
      isPaymentOrCreditSecured,
      isReceivingBedSecured,
      isAmbulanceAllocated,
      canDispatch: blockers.length === 0,
      blockers,
    };
  }

  // -------------------------------------------------------------
  // OPERATIONS: CARE COORDINATION (HOME SERVICE & REHABILITATION)
  // -------------------------------------------------------------
  async getCareRequests(): Promise<CustomerCareBooking[]> {
    await sleep(150, 350);
    const list = this.bookings.filter(
      (b) =>
        b.serviceType === 'HOME_SERVICE' ||
        b.serviceType === 'REHABILITATION' ||
        b.careRequest != null ||
        b.status.startsWith('CARE_')
    );
    return JSON.parse(JSON.stringify(list));
  }

  async getProviderDirectory(filters?: {
    type?: ProviderCategory | 'ALL';
    city?: string;
    search?: string;
  }): Promise<ProviderDirectoryItem[]> {
    await sleep(150, 300);
    let list = [...INITIAL_PROVIDER_DIRECTORY];
    if (filters?.type && filters.type !== 'ALL') {
      list = list.filter((p) => p.type === filters.type);
    }
    if (filters?.city) {
      list = list.filter((p) => p.city.toLowerCase().includes(filters.city!.toLowerCase()));
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.specialty.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q)
      );
    }
    return JSON.parse(JSON.stringify(list));
  }

  async recordCareProviderReplacementDecision(input: {
    bookingId: string;
    providerId: string;
    customerName: string;
    notes: string;
    accepted: boolean;
    operatorName: string;
  }): Promise<CustomerCareBooking> {
    await sleep(200, 400);
    this.maybeFail();

    const booking = this.bookings.find((item) => item.id === input.bookingId);
    const care = booking?.careRequest;
    const recovery = care?.providerRecovery;
    if (!booking || !care || !recovery || recovery.cancelledProviderType !== 'INDEPENDENT_DOCTOR') {
      throw new Error('INVALID_STATE: Only an active doctor-cancellation replacement alert can be handled by Operations.');
    }
    if (!input.customerName.trim() || !input.notes.trim()) {
      throw new Error('VALIDATION_ERROR: Record the customer name and call notes before saving the decision');
    }
    if (recovery.customerDecision === 'ACCEPTED') {
      throw new Error('INVALID_STATE: Customer has already approved a replacement provider');
    }

    const provider = INITIAL_PROVIDER_DIRECTORY.find((item) => item.id === input.providerId);
    if (
      !provider ||
      !provider.verified ||
      provider.id === recovery.cancelledProviderId ||
      provider.type !== recovery.cancelledProviderType ||
      !provider.city.toLowerCase().includes(booking.route.pickupCity.toLowerCase())
    ) {
      throw new Error('VALIDATION_ERROR: Replacement must be a different, verified provider of the same type in the booking city');
    }
    if (
      !input.accepted &&
      recovery.proposedProviderId === provider.id &&
      recovery.customerDecision === 'DECLINED'
    ) {
      throw new Error('INVALID_STATE: The customer already declined this replacement provider');
    }

    recovery.proposedProviderId = provider.id;
    recovery.proposedProviderName = provider.name;
    recovery.customerDecision = input.accepted ? 'ACCEPTED' : 'DECLINED';
    recovery.customerVerifiedAt = new Date().toISOString();
    recovery.customerVerifiedBy = input.customerName.trim();
    recovery.customerNotes = input.notes.trim();
    if (input.accepted) {
      care.selectedProviderId = provider.id;
      care.selectedProviderName = provider.name;
      care.status = 'READY_FOR_OFFER';
    } else {
      care.status = 'EXCEPTION';
    }
    booking.updatedAt = recovery.customerVerifiedAt;
    saveStoredBookings(this.bookings);

    this.addTimelineEvent(booking.id, {
      stage: `Customer ${input.accepted ? 'Approved' : 'Declined'} Replacement Provider`,
      actor: input.operatorName,
      actorRole: 'Care Coordinator',
      description: `${input.customerName.trim()} was contacted about ${provider.name} and ${input.accepted ? 'approved' : 'declined'} the replacement. Call notes: ${input.notes.trim()}`,
    });

    return JSON.parse(JSON.stringify(booking));
  }

  // Operations only – not used by Customer Care UI
  async offerCareToProvider(input: {
    bookingId: string;
    providerId: string;
    operatorName: string;
    proposedSlot?: string;
  }): Promise<ProviderOffer> {
    await sleep(250, 500);
    this.maybeFail();

    const booking = this.bookings.find((b) => b.id === input.bookingId);
    if (!booking) throw new Error('NOT_FOUND: Booking not found');

    const provider = INITIAL_PROVIDER_DIRECTORY.find((p) => p.id === input.providerId);
    if (!provider) throw new Error('NOT_FOUND: Provider not found in directory');

    const recovery = booking.careRequest?.providerRecovery;
    if (!recovery || recovery.cancelledProviderType !== 'INDEPENDENT_DOCTOR') {
      throw new Error('INVALID_STATE: Provider offers are permitted only for an active doctor-cancellation replacement alert.');
    }
    if (recovery.customerDecision !== 'ACCEPTED' || recovery.proposedProviderId !== input.providerId) {
      throw new Error('CUSTOMER_APPROVAL_REQUIRED: A replacement provider can only be offered after explicit customer approval.');
    }

    // ENFORCE MANDATORY GATES (Verification + Recorded Consent)
    const hasConsent = Boolean(booking.careRequest?.consent?.hasExplicitConsent);
    if (!hasConsent) {
      throw new Error(
        'CONSENT_GATE_VIOLATION: Provider notification is prohibited until explicit recorded customer consent is on file.'
      );
    }

    const isVerified =
      booking.verification.patientConditionReviewed &&
      booking.verification.supportNeedsReviewed &&
      booking.verification.routeConfirmed;
    if (!isVerified) {
      throw new Error(
        'VERIFICATION_GATE_VIOLATION: Provider notification is prohibited until Operations intake and verification are completed.'
      );
    }

    const isRehab = booking.serviceType === 'REHABILITATION';
    const fee = provider.baseFee;
    const platformShare = isRehab ? 0 : Math.round(fee * 0.1); // 10% for home service, 0% for rehab
    const providerShare = fee - platformShare; // 90% for home service, 100% for rehab

    const offer: ProviderOffer = {
      id: `ofr-${Math.random().toString(36).substring(2, 9)}`,
      bookingId: booking.id,
      bookingReference: booking.reference,
      providerId: provider.id,
      providerName: provider.name,
      providerType: provider.type,
      serviceCategory: isRehab ? 'REHABILITATION' : 'HOME_SERVICE',
      serviceFee: fee,
      platformShare,
      providerShare,
      status: 'OFFERED',
      offeredAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      proposedSlot: input.proposedSlot || provider.availableSlots[0] || 'Today 16:00',
    };

    this.providerOffers.unshift(offer);
    saveStoredOffers(this.providerOffers);

    booking.status = 'CARE_OFFERED';
    if (!booking.careRequest) {
      booking.careRequest = {
        category: isRehab ? 'REHABILITATION' : 'HOME_SERVICE',
        consent: { hasExplicitConsent: true },
        status: 'OFFERED',
      };
    }
    booking.careRequest.selectedProviderId = provider.id;
    booking.careRequest.selectedProviderName = provider.name;
    booking.careRequest.status = 'OFFERED';
    booking.updatedAt = new Date().toISOString();
    saveStoredBookings(this.bookings);

    this.addTimelineEvent(booking.id, {
      stage: 'Care Offer Sent to Provider',
      actor: input.operatorName,
      actorRole: 'Care Coordinator',
      description: `Dispatched minimum necessary request preview to ${provider.name} (${provider.type}). Fee basis: ₹${fee} (Platform: ₹${platformShare}, Provider: ₹${providerShare}). Expiry: 60 mins.`,
    });

    return JSON.parse(JSON.stringify(offer));
  }

  async getProviderOffers(bookingId?: string): Promise<ProviderOffer[]> {
    await sleep(150, 300);
    let list = [...this.providerOffers];
    if (bookingId) {
      list = list.filter((o) => o.bookingId === bookingId);
    }
    return JSON.parse(JSON.stringify(list));
  }

  // -------------------------------------------------------------
  // OPERATIONS: UNIFIED EXCEPTIONS & ESCALATIONS (OPS-S41)
  // -------------------------------------------------------------
  async getUnifiedExceptions(): Promise<UnifiedException[]> {
    await sleep(150, 300);
    return JSON.parse(JSON.stringify(this.exceptions));
  }

  async resolveException(input: {
    exceptionId: string;
    resolutionNotes: string;
    operatorName: string;
  }): Promise<UnifiedException> {
    await sleep(200, 400);
    const exc = this.exceptions.find((e) => e.id === input.exceptionId);
    if (!exc) throw new Error('NOT_FOUND: Exception not found');

    exc.status = 'RESOLVED';
    exc.resolvedAt = new Date().toISOString();
    exc.resolutionNotes = input.resolutionNotes;
    saveStoredExceptions(this.exceptions);

    this.addTimelineEvent(exc.bookingId, {
      stage: 'Exception Resolved',
      actor: input.operatorName,
      actorRole: 'Operations Controller',
      description: `Operational exception resolved. Notes: "${input.resolutionNotes}".`,
    });

    return JSON.parse(JSON.stringify(exc));
  }

  // -------------------------------------------------------------
  // OPERATIONS: TELEPHONE INTAKE & DRAFTS (OPS-S12, S13)
  // -------------------------------------------------------------
  async createTelephoneIntake(
    payload: TelephoneIntakePayload,
    operatorName: string
  ): Promise<CustomerCareBooking> {
    await sleep(300, 600);
    this.maybeFail();

    // Atomic duplicate check: within 24 hours
    const duplicate = await this.checkDuplicateBooking(payload.callerPhone, payload.pickupAddress);
    if (duplicate) {
      throw new Error(
        `DUPLICATE_DETECTED: An active booking (${duplicate.reference}) already exists for this phone number and address.`
      );
    }

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const reference = `AF-2026-${randomSuffix}`;
    const newId = `b-${randomSuffix}`;

    const newBooking: CustomerCareBooking = {
      id: newId,
      reference,
      status: 'NEW',
      priority: payload.oxygenRequired || payload.ventilatorRequired ? 'CRITICAL' : 'HIGH',
      prioritySource: 'STAFF_ENTERED',
      intakeSource: 'TELEPHONE_INTAKE',
      serviceType: payload.serviceType,
      caller: {
        name: payload.callerName,
        phone: payload.callerPhone,
        relationship: payload.relationship,
      },
      patient: {
        name: payload.patientName,
        age: payload.patientAge,
        gender: payload.patientGender,
        conditionSummary: payload.conditionSummary,
        consciousState: 'Alert',
        breathingDifficulty: payload.oxygenRequired || payload.ventilatorRequired,
        mobilityStatus: 'Stretcher Required',
      },
      route: {
        pickupAddress: payload.pickupAddress,
        pickupCity: payload.pickupCity,
        destinationHospital: payload.destinationHospital,
        destinationCity: payload.destinationCity,
        distanceKm: 5.5,
      },
      timing: {
        isImmediate: payload.isImmediate,
        scheduledTime: payload.scheduledTime,
        requestedAt: new Date().toISOString(),
      },
      requirements: {
        oxygenRequired: payload.oxygenRequired,
        ventilatorRequired: payload.ventilatorRequired,
        doctorRequired: payload.doctorRequired,
        paramedicRequired: true,
        receivingBedStatus: 'In Process',
        routePriorityClearance: 'Not Required',
      },
      flags: {
        isUrgent: payload.oxygenRequired || payload.ventilatorRequired,
        icuRequired: payload.ventilatorRequired,
        ventilatorRequired: payload.ventilatorRequired,
        oxygenRequired: payload.oxygenRequired,
        isPediatric: payload.patientAge < 16,
      },
      callAttemptsCount: 1,
      lastCallAt: new Date().toISOString(),
      lastCallOutcome: 'REACHED',
      verification: {
        patientConditionReviewed: true,
        supportNeedsReviewed: true,
        routeConfirmed: true,
        timingConfirmed: true,
        patientCondition: 'CONFIRMED',
        oxygenTherapy: payload.oxygenRequired ? 'CONFIRMED' : 'NOT_APPLICABLE',
        ventilatorReadiness: payload.ventilatorRequired ? 'CONFIRMED' : 'NOT_APPLICABLE',
        doctorRequirement: payload.doctorRequired ? 'CONFIRMED' : 'NOT_APPLICABLE',
        receivingBedSecured: 'PENDING',
        routePriorityCleared: 'NOT_APPLICABLE',
        verifiedAt: new Date().toISOString(),
        verifiedBy: operatorName,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.bookings.unshift(newBooking);
    saveStoredBookings(this.bookings);

    this.addTimelineEvent(newBooking.id, {
      stage: 'Telephone Intake Registered',
      actor: operatorName,
      actorRole: 'Operations Staff',
      description: `Inbound emergency phone call intake created by ${operatorName} for ${payload.patientName} (${payload.serviceType}).`,
    });

    return JSON.parse(JSON.stringify(newBooking));
  }

  async getDrafts(): Promise<DraftBooking[]> {
    await sleep(150, 300);
    return JSON.parse(JSON.stringify(this.drafts));
  }

  async convertDraftToBooking(draftId: string, operatorName: string): Promise<CustomerCareBooking> {
    await sleep(250, 500);
    const draftIndex = this.drafts.findIndex((d) => d.id === draftId);
    if (draftIndex === -1) throw new Error('NOT_FOUND: Draft not found');

    const draft = this.drafts[draftIndex];
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const reference = `AF-2026-${randomSuffix}`;

    const newBooking: CustomerCareBooking = {
      id: `b-${randomSuffix}`,
      reference,
      status: 'CUSTOMER_CARE_CONTACT_PENDING',
      priority: 'HIGH',
      prioritySource: 'STAFF_ENTERED',
      intakeSource: 'CUSTOMER_APP',
      serviceType: 'BLS',
      caller: {
        name: draft.callerName || 'Prospective Requester',
        phone: draft.callerPhone,
        relationship: 'Requester',
      },
      patient: {
        name: draft.callerName || 'Patient',
        age: 50,
        gender: 'Male',
        conditionSummary: draft.notes || 'Incomplete draft converted to active intake for urgent agent follow-up',
        consciousState: 'Unknown',
        breathingDifficulty: false,
        mobilityStatus: 'Stretcher Required',
      },
      route: {
        pickupAddress: draft.pickupAddress || 'Address to be confirmed on call',
        pickupCity: 'Bengaluru',
        destinationHospital: 'To be determined',
        destinationCity: 'Bengaluru',
        distanceKm: 5.0,
      },
      timing: {
        isImmediate: true,
        requestedAt: new Date().toISOString(),
      },
      requirements: {
        oxygenRequired: false,
        ventilatorRequired: false,
        doctorRequired: false,
        paramedicRequired: true,
        receivingBedStatus: 'In Process',
        routePriorityClearance: 'Not Required',
      },
      flags: {
        isUrgent: true,
        icuRequired: false,
        ventilatorRequired: false,
        oxygenRequired: false,
        isPediatric: false,
      },
      callAttemptsCount: 0,
      verification: {
        patientConditionReviewed: false,
        supportNeedsReviewed: false,
        routeConfirmed: false,
        timingConfirmed: false,
        patientCondition: 'PENDING',
        oxygenTherapy: 'PENDING',
        ventilatorReadiness: 'PENDING',
        doctorRequirement: 'PENDING',
        receivingBedSecured: 'PENDING',
        routePriorityCleared: 'PENDING',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Remove draft
    this.drafts.splice(draftIndex, 1);
    saveStoredDrafts(this.drafts);

    this.bookings.unshift(newBooking);
    saveStoredBookings(this.bookings);

    this.addTimelineEvent(newBooking.id, {
      stage: 'Draft Converted to Active Request',
      actor: operatorName,
      actorRole: 'Operations Staff',
      description: `Abandoned web draft (${draft.callerPhone}) converted to active contact pending request.`,
    });

    return JSON.parse(JSON.stringify(newBooking));
  }
}

export const customerCareApi: CustomerCareApi = new MockCustomerCareRepository();
