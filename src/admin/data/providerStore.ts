/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProviderProfile, ProviderFulfillmentRecord, ProviderSettlementRecord, ProviderStatus, ProviderEvidence } from '../types/provider';

const INITIAL_PROVIDERS: ProviderProfile[] = [
  {
    id: 'PRV-1001',
    name: 'Metro Advanced Rehabilitation Centre',
    type: 'organization',
    subtype: 'Rehabilitation Centre',
    email: 'contact@metrorehab.org',
    phone: '+91 98230 11223',
    address: 'Indiranagar 2nd Stage, Bangalore',
    serviceAreas: ['Indiranagar', 'Koramangala', 'MG Road', 'Whitefield'],
    status: 'VERIFIED_PUBLISHED',
    isPublished: true,
    verificationNotes: 'All clinical and municipal licences verified. Facility inspection passed.',
    evidenceList: [
      { id: 'EV-1', type: 'Clinical Establishment Licence', title: 'State Health Dept Licence 2026', status: 'Accepted', expiryDate: '2028-04-12', uploadedAt: '2026-01-10', verifiedBy: 'Admin A' },
      { id: 'EV-2', type: 'Biomedical Waste Disposal Agreement', title: 'EcoClean Waste Contract', status: 'Accepted', expiryDate: '2027-01-01', uploadedAt: '2026-01-10', verifiedBy: 'Admin A' },
      { id: 'EV-3', type: 'Fire Safety Certificate', title: 'Karnataka Fire Dept NOC', status: 'Accepted', expiryDate: '2027-06-30', uploadedAt: '2026-01-12', verifiedBy: 'Admin B' },
    ],
    teamMembersCount: 14,
    rating: 4.8,
    completedVisitsCount: 182,
    commissionModel: 'rehabilitation_zero_commission',
    registeredDate: '2026-01-08',
    lastReviewedDate: '2026-09-15',
  },
  {
    id: 'PRV-1002',
    name: 'Dr. Ananya Sharma, MBBS, MD',
    type: 'independent_clinician',
    clinicianSpecialty: 'Critical Care Specialist',
    email: 'dr.ananya@ambulancefirst.internal',
    phone: '+91 97411 55443',
    address: 'Koramangala 4th Block, Bangalore',
    serviceAreas: ['Koramangala', 'Jayanagar', 'HSR Layout'],
    status: 'VERIFIED_PUBLISHED',
    isPublished: true,
    verificationNotes: 'Medical council registration and ACLS certifications verified.',
    evidenceList: [
      { id: 'EV-4', type: 'State Medical Council Registration', title: 'Karnataka Medical Council Cert #KMC-88219', status: 'Accepted', expiryDate: '2030-11-20', uploadedAt: '2026-02-01', verifiedBy: 'Admin A' },
      { id: 'EV-5', type: 'Advanced Cardiac Life Support (ACLS)', title: 'AHA ACLS Provider Card', status: 'Accepted', expiryDate: '2027-08-15', uploadedAt: '2026-02-01', verifiedBy: 'Admin A' },
    ],
    associatedOrganizationId: 'PRV-1001',
    associatedOrganizationName: 'Metro Advanced Rehabilitation Centre',
    rating: 4.9,
    completedVisitsCount: 94,
    commissionModel: '10_90_home_service',
    registeredDate: '2026-01-25',
    lastReviewedDate: '2026-08-10',
  },
  {
    id: 'PRV-1003',
    name: 'Apex Home Care Clinic & Nursing',
    type: 'organization',
    subtype: 'Clinic',
    email: 'admin@apexhomecare.in',
    phone: '+91 99001 88776',
    address: 'Jayanagar 9th Block, Bangalore',
    serviceAreas: ['Jayanagar', 'Basavanagudi', 'JP Nagar', 'Bannerghatta Road'],
    status: 'UNDER_REVIEW',
    isPublished: false,
    verificationNotes: 'Pending verification of nursing council accreditation for 3 rostered nurses.',
    evidenceList: [
      { id: 'EV-6', type: 'Clinical Establishment Licence', title: 'Municipal Clinic Permit', status: 'Accepted', expiryDate: '2027-03-31', uploadedAt: '2026-10-10', verifiedBy: 'Admin B' },
      { id: 'EV-7', type: 'Professional Liability Insurance', title: 'New India Assurance Policy', status: 'Pending', expiryDate: '2027-10-10', uploadedAt: '2026-10-10' },
    ],
    teamMembersCount: 8,
    rating: 4.5,
    completedVisitsCount: 38,
    commissionModel: '10_90_home_service',
    registeredDate: '2026-10-05',
  },
  {
    id: 'PRV-1004',
    name: 'Rahul Varma, Physiotherapist',
    type: 'independent_clinician',
    clinicianSpecialty: 'Physiotherapist',
    email: 'rahul.v@physio-oncall.in',
    phone: '+91 91234 56789',
    address: 'Hebbal, Bangalore',
    serviceAreas: ['Hebbal', 'RT Nagar', 'Sadashivanagar'],
    status: 'EVIDENCE_PENDING',
    isPublished: false,
    evidenceList: [
      { id: 'EV-8', type: 'Physiotherapy Degree & Council Reg', title: 'BPT Degree & State Council Cert', status: 'Correction Required', expiryDate: '2031-01-01', uploadedAt: '2026-10-20', notes: 'Certificate copy is blurred. Please upload high-res scan.' },
    ],
    commissionModel: '10_90_home_service',
    registeredDate: '2026-10-18',
  },
];

const INITIAL_FULFILLMENT: ProviderFulfillmentRecord[] = [
  {
    id: 'FUL-01',
    visitRef: 'AF-2026-09214',
    providerId: 'PRV-1002',
    providerName: 'Dr. Ananya Sharma',
    serviceCategory: 'Neonatal Care / Critical Visit',
    visitStatus: 'Completed',
    customerVisibleSummary: 'Critical care physician attended patient at residence. Stable vitals handover completed to hospital emergency team.',
    operationsVerified: true,
    customerConsentRecorded: true,
    date: '2026-10-29',
  },
  {
    id: 'FUL-02',
    visitRef: 'AF-2026-09218',
    providerId: 'PRV-1001',
    providerName: 'Metro Advanced Rehabilitation Centre',
    serviceCategory: 'Patient Transfer & Rehab',
    visitStatus: 'In Progress',
    customerVisibleSummary: 'Post-operative rehabilitation intake session in progress at designated care suite.',
    operationsVerified: true,
    customerConsentRecorded: true,
    date: '2026-10-31',
  },
];

const INITIAL_SETTLEMENTS: ProviderSettlementRecord[] = [
  {
    id: 'SET-01',
    visitRef: 'AF-2026-09180',
    providerId: 'PRV-1002',
    providerName: 'Dr. Ananya Sharma',
    serviceType: 'Home Service',
    serviceFeeTotal: 4500,
    platformShare: 450, // 10%
    providerShare: 4050, // 90%
    // Gap A6: no payout is approved or paid while O-02 is undecided.
    settlementStatus: 'Pending Contract',
    date: '2026-10-28',
  },
  {
    id: 'SET-02',
    visitRef: 'AF-2026-09185',
    providerId: 'PRV-1001',
    providerName: 'Metro Advanced Rehabilitation Centre',
    serviceType: 'Rehabilitation',
    serviceFeeTotal: 12000,
    platformShare: 0, // 0% commission for rehabilitation
    providerShare: 12000,
    settlementStatus: 'Pending Contract',
    date: '2026-10-29',
  },
];

class ProviderStore {
  private providers: ProviderProfile[] = INITIAL_PROVIDERS;
  private fulfillment: ProviderFulfillmentRecord[] = INITIAL_FULFILLMENT;
  private settlements: ProviderSettlementRecord[] = INITIAL_SETTLEMENTS;
  private listeners: (() => void)[] = [];

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  getProviders() {
    return this.providers;
  }

  getProviderById(id: string) {
    return this.providers.find((p) => p.id === id);
  }

  getFulfillmentRecords() {
    return this.fulfillment;
  }

  getSettlementRecords() {
    return this.settlements;
  }

  addProvider(data: Omit<ProviderProfile, 'id' | 'registeredDate'>) {
    const newId = `PRV-${1000 + this.providers.length + 1}`;
    const newProvider: ProviderProfile = {
      ...data,
      id: newId,
      registeredDate: new Date().toISOString().split('T')[0],
    };
    this.providers = [newProvider, ...this.providers];
    this.notify();
    return newProvider;
  }

  updateProviderStatus(id: string, status: ProviderStatus, isPublished?: boolean, notes?: string) {
    this.providers = this.providers.map((p) => {
      if (p.id === id) {
        return {
          ...p,
          status,
          isPublished: isPublished !== undefined ? isPublished : p.isPublished,
          verificationNotes: notes !== undefined ? notes : p.verificationNotes,
          lastReviewedDate: new Date().toISOString().split('T')[0],
        };
      }
      return p;
    });
    this.notify();
  }

  updateEvidenceStatus(providerId: string, evidenceId: string, status: ProviderEvidence['status'], notes?: string) {
    this.providers = this.providers.map((p) => {
      if (p.id === providerId) {
        const updatedEvidence = p.evidenceList.map((e) => {
          if (e.id === evidenceId) {
            return { ...e, status, notes: notes || e.notes, verifiedBy: 'Admin Current' };
          }
          return e;
        });
        return { ...p, evidenceList: updatedEvidence };
      }
      return p;
    });
    this.notify();
  }

  updateListingInfo(id: string, name: string, serviceAreas: string[], address: string) {
    this.providers = this.providers.map((p) => {
      if (p.id === id) {
        return { ...p, name, serviceAreas, address };
      }
      return p;
    });
    this.notify();
  }
}

export const providerStore = new ProviderStore();
