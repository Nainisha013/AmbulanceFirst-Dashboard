// Gap A3: Admin oversight for the care service lines.
//
// These are deliberately neutral projections. No patient name, address, phone, health
// detail or clinical note appears here: Admin sees the request, the provider/visit
// status and an approved customer-visible summary, nothing more (D-09).

import { Booking } from '../types';

export const MOCK_CARE_BOOKINGS: Booking[] = [
  {
    id: 'AF-2026-00501',
    serviceCategory: 'Home Care',
    serviceLine: 'Home Care',
    customerSummary: 'Home Care request #A-1180 (Doctor Home Visit)',
    pickupRegion: 'Bengaluru South',
    destinationRegion: 'Patient residence (Bengaluru South)',
    requestedDate: '29 Oct 2026',
    bookingStatus: 'Verified',
    quotationStatus: 'Issued',
    quotationAmount: 2600,
    quotationDecision: 'Pending customer decision',
    tripStatus: 'Not assigned',
    customerCareHandover: 'Operations verification complete. Customer granted consent for minimum-necessary provider disclosure.',
    careProjection: {
      visitStatus: 'Awaiting customer confirmation',
      providerOfferStatus: 'Offered',
      consentStatus: 'Granted',
      operationsVerified: true,
      customerConsentRecorded: true,
      customerVisibleSummary: 'Doctor home visit requested; provider offer awaiting customer confirmation.',
    },
  },
  {
    id: 'AF-2026-00502',
    serviceCategory: 'Home Care',
    serviceLine: 'Home Care',
    customerSummary: 'Home Care request #A-1184 (Nursing Care at Home)',
    pickupRegion: 'Bengaluru West',
    destinationRegion: 'Patient residence (Bengaluru West)',
    requestedDate: '30 Oct 2026',
    bookingStatus: 'Verified',
    quotationStatus: 'Draft',
    quotationDecision: 'Pending customer decision',
    tripStatus: 'Not assigned',
    customerCareHandover: 'Provider to be assigned by Operations. Customer consent not yet recorded, so no provider offer may be sent.',
    careProjection: {
      visitStatus: 'Proposed',
      providerOfferStatus: null,
      consentStatus: 'Requested',
      operationsVerified: true,
      customerConsentRecorded: false,
      customerVisibleSummary: 'Nursing care at home requested; coordination in progress.',
    },
  },
  {
    id: 'AF-2026-00503',
    serviceCategory: 'Rehabilitation',
    serviceLine: 'Rehabilitation',
    customerSummary: 'Rehabilitation connection #R-0412',
    pickupRegion: 'Bengaluru Central',
    destinationRegion: 'Rehabilitation centre (customer-selected)',
    requestedDate: '31 Oct 2026',
    bookingStatus: 'Handed over',
    quotationStatus: 'Not issued',
    quotationDecision: 'Pending customer decision',
    tripStatus: 'Not assigned',
    customerCareHandover: 'Connection only. Centre owns suitability, schedule, fees and clinical records. No platform commission or checkout exists for this service.',
    careProjection: {
      // A connection is not a platform-assigned visit; the centre confirms it.
      visitStatus: null,
      visitStatusRaw: 'CENTRE_CONFIRMATION_PENDING',
      providerOfferStatus: null,
      consentStatus: 'Granted',
      operationsVerified: true,
      customerConsentRecorded: true,
      customerVisibleSummary: 'Connection request sent to the selected rehabilitation centre. Confirmation is required before this is shown as booked.',
    },
  },
];
