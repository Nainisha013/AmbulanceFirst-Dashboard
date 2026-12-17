// Verification Store for Ambulance First Admin Dashboard (Update 2)
// Handles verification applications, driver fleet records, clinical staff credentials,
// multi-version document history, findings/corrections, review lanes, link lifecycle,
// and pure booking eligibility calculation.

import {
  VerificationApplication,
  Driver,
  StaffMember,
  StaffRole,
  StaffStatus,
  Ambulance,
  BookingEligibility,
  ApplicationStatus,
  ApplicationType,
  LinkStatus,
  DocumentStatus,
  BookingAvailability,
  LegalLaneResult,
  DriverLaneResult,
  ClinicalLaneResult,
  VerificationDocument,
  VerificationFinding,
  CapabilityApproval,
  DocumentVersion,
  VerificationLink,
} from '../types';
import {
  AMBULANCE_DOCUMENT_REQUIREMENTS,
  DRIVER_DOCUMENT_REQUIREMENTS,
  CLINICAL_DOCUMENT_REQUIREMENTS,
  VEHICLE_PHOTOGRAPH_SLOTS,
} from './requirements';
import { auditStore } from './auditStore';

// Helper to mask numbers
export const maskIdentifier = (val?: string): string => {
  if (!val) return '—';
  if (val.length <= 4) return val;
  const visible = val.slice(-4);
  const hiddenLength = Math.max(val.length - 4, 4);
  return '•'.repeat(hiddenLength) + visible;
};

// Seed 34 Drivers (30 verified, 2 awaiting documents, 1 under review, 1 correction required)
const FIRST_NAMES = [
  'Suresh', 'Arun', 'Ravi', 'Manoj', 'Ramesh', 'Karthik', 'Vijay', 'Prakash',
  'Deepak', 'Ganesh', 'Anand', 'Naveen', 'Satish', 'Pradeep', 'Vinod', 'Mahesh',
  'Santosh', 'Rajesh', 'Sunil', 'Ajay', 'Dinesh', 'Mohan', 'Sanjay', 'Ashok',
  'Kiran', 'Jagdish', 'Raghav', 'Chetan', 'Harish', 'Manjunath', 'Nithin', 'Shivakumar',
  'Basavaraj', 'Venkatesh',
];
const LAST_NAMES = [
  'Kumar', 'Varma', 'K.', 'Patel', 'Gowda', 'Raja', 'Shetty', 'Reddy',
  'Rao', 'Nair', 'Sharma', 'Joshi', 'Menon', 'Hegde', 'Poojary', 'Deshmukh',
  'Bhat', 'Yadav', 'Kulkarni', 'Naik', 'Pillai', 'Acharya', 'Swamy', 'Chauhan',
];

const SEEDED_DRIVERS: Driver[] = Array.from({ length: 34 }, (_, i) => {
  const num = i + 1;
  const id = `DRV-${String(100 + num).padStart(5, '0')}`;
  const fName = FIRST_NAMES[i % FIRST_NAMES.length];
  const lName = LAST_NAMES[i % LAST_NAMES.length];
  const name = `${fName} ${lName}`;
  const mobileSuffix = String(4400 + num);
  const mobile = `+91 98450 ${mobileSuffix}`;
  const mobileMasked = `+91 ••••• •${mobileSuffix.slice(-3)}`;
  const licenceSuffix = String(2018000 + num);
  const licenceFull = `KA04 ${licenceSuffix}`;
  const licenceMasked = `KA04 ••••••${licenceSuffix.slice(-4)}`;

  let verificationStatus: ApplicationStatus = 'APPROVED';
  let linkStatus: LinkStatus = 'Submitted';
  let accepted = 10;
  let total = 10;
  let accountStatus: 'Active' | 'Suspended' | 'Pending verification' = 'Active';

  // Target distribution: 30 verified, 2 awaiting docs, 1 under review, 1 correction required
  if (num === 31) {
    verificationStatus = 'CORRECTION_REQUIRED';
    linkStatus = 'In progress';
    accepted = 7;
    accountStatus = 'Pending verification';
  } else if (num === 32) {
    verificationStatus = 'UNDER_REVIEW';
    linkStatus = 'Submitted';
    accepted = 8;
    accountStatus = 'Pending verification';
  } else if (num === 33) {
    verificationStatus = 'DRAFT';
    linkStatus = 'Sent (mock delivery)';
    accepted = 0;
    accountStatus = 'Pending verification';
  } else if (num === 34) {
    verificationStatus = 'DRAFT';
    linkStatus = 'Opened';
    accepted = 3;
    accountStatus = 'Pending verification';
  }

  // Assigned vehicle IDs (first 31 drivers assigned to AMB-001..AMB-031)
  const assignedVehicles = num <= 31 ? [`AMB-${String(num).padStart(3, '0')}`] : [];

  return {
    id,
    name,
    mobile,
    mobileMasked,
    email: `${fName.toLowerCase()}.${lName.toLowerCase()}@ambulancefirst.in`,
    licenceNumberFull: licenceFull,
    licenceNumberMasked: licenceMasked,
    licenceExpiry: num === 14 ? '24 Nov 2026' : num === 20 ? '12 Nov 2026' : '15 Jun 2028',
    licenceClasses: num === 8 ? ['LMV-TR'] : ['LMV-TR', 'TRANS', 'HMV'], // Driver 8 has light transport only
    badgeNumberMasked: `PSV-KA-••••${String(300 + num)}`,
    badgeExpiry: '30 Apr 2028',
    employmentRelationship: (num % 3 === 0 ? 'Contractor' : 'Employee') as 'Employee' | 'Contractor',
    preferredLocation: num % 2 === 0 ? 'Bengaluru North Hub' : 'Bengaluru Central Depot',
    assignedVehicleIds: assignedVehicles,
    verificationStatus,
    documentsProgress: { accepted, total },
    linkStatus,
    accountStatus,
    applicationId: `APP-2026-${String(100 + num).padStart(5, '0')}`,
    joinedDate: '15 Jan 2025',
  };
});

// Seed 8 Doctors (6 approved, 1 under review, 1 awaiting documents)
const SEEDED_DOCTORS: StaffMember[] = [
  {
    id: 'STF-201',
    name: 'Dr. Priya Nambiar',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Emergency Medicine & Resuscitation',
    status: 'Active',
    email: 'priya.nambiar@ambulancefirst.in',
    phone: '+91 98860 11201',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KMC-2016-88192',
    licenseExpiry: '15 Jan 2029',
    region: 'Bengaluru Central',
    joinedDate: '10 Feb 2024',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult', 'Pediatric', 'Neonatal'],
    isClinicalOversightLead: true,
    applicationId: 'APP-2026-00201',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 8,
    documentsTotalCount: 8,
  },
  {
    id: 'STF-202',
    name: 'Dr. Vikramaditya Rao',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Critical Care & Anesthesiology',
    status: 'Active',
    email: 'vikram.rao@ambulancefirst.in',
    phone: '+91 98860 11202',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KMC-2014-45120',
    licenseExpiry: '18 Mar 2028',
    region: 'Bengaluru South',
    joinedDate: '01 Jun 2024',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult', 'Pediatric'],
    isClinicalOversightLead: false,
    applicationId: 'APP-2026-00202',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 8,
    documentsTotalCount: 8,
  },
  {
    id: 'STF-203',
    name: 'Dr. Meera Swaminathan',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Neonatology & Pediatrics',
    status: 'Active',
    email: 'meera.s@ambulancefirst.in',
    phone: '+91 98860 11203',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KMC-2017-91024',
    licenseExpiry: '12 Sep 2028',
    region: 'Bengaluru East',
    joinedDate: '15 Aug 2024',
    employmentArrangement: 'Contractor',
    approvedScope: ['Pediatric', 'Neonatal'],
    applicationId: 'APP-2026-00203',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 8,
    documentsTotalCount: 8,
  },
  {
    id: 'STF-204',
    name: 'Dr. Rohan Deshmukh',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Cardiology Transport',
    status: 'Active',
    email: 'rohan.d@ambulancefirst.in',
    phone: '+91 98860 11204',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'MMC-2015-77810',
    licenseExpiry: '20 Oct 2028',
    region: 'Bengaluru North',
    joinedDate: '10 Nov 2024',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult'],
    applicationId: 'APP-2026-00204',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 7,
    documentsTotalCount: 7,
  },
  {
    id: 'STF-205',
    name: 'Dr. Sneha Hegde',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Trauma & Emergency Care',
    status: 'Active',
    email: 'sneha.hegde@ambulancefirst.in',
    phone: '+91 98860 11205',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KMC-2018-33419',
    licenseExpiry: '04 May 2029',
    region: 'Central Depot',
    joinedDate: '01 Jan 2025',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult', 'Pediatric'],
    applicationId: 'APP-2026-00205',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 8,
    documentsTotalCount: 8,
  },
  {
    id: 'STF-206',
    name: 'Dr. Arvind Joshi',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Internal Medicine',
    status: 'Active',
    email: 'arvind.joshi@ambulancefirst.in',
    phone: '+91 98860 11206',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KMC-2019-12004',
    licenseExpiry: '15 Jul 2029',
    region: 'Bengaluru South',
    joinedDate: '15 Feb 2025',
    employmentArrangement: 'Contractor',
    approvedScope: ['Adult'],
    applicationId: 'APP-2026-00206',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 7,
    documentsTotalCount: 7,
  },
  {
    id: 'STF-207',
    name: 'Dr. Nikhil Kulkarni',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Pediatric ICU Transport',
    status: 'Active',
    email: 'nikhil.k@ambulancefirst.in',
    phone: '+91 98860 11207',
    qualificationsComplete: false,
    qualificationsProgress: 75,
    registrationNumber: 'KMC-2020-56901',
    licenseExpiry: '11 Nov 2026', // Expiring in 12 days!
    region: 'Bengaluru North',
    joinedDate: '01 Oct 2026',
    employmentArrangement: 'Employee',
    requestedScope: ['Adult', 'Pediatric', 'Neonatal'],
    applicationId: 'APP-2026-00207',
    verificationStatus: 'UNDER_REVIEW',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 6,
    documentsTotalCount: 8,
  },
  {
    id: 'STF-208',
    name: 'Dr. Ananya Murthy',
    role: 'Doctor',
    category: 'Doctor',
    clinicalRole: 'Doctor',
    specialty: 'Emergency Medicine',
    status: 'Invited',
    email: 'ananya.m@ambulancefirst.in',
    phone: '+91 98860 11208',
    qualificationsComplete: false,
    qualificationsProgress: 0,
    region: 'Bengaluru Central',
    joinedDate: '26 Oct 2026',
    employmentArrangement: 'Contractor',
    requestedScope: ['Adult'],
    applicationId: 'APP-2026-00208',
    verificationStatus: 'DRAFT',
    linkStatus: 'Sent (mock delivery)',
    documentsAcceptedCount: 0,
    documentsTotalCount: 7,
  },
];

// Seed 6 Nurses (4 approved, 1 submitted, 1 correction required)
const SEEDED_NURSES: StaffMember[] = [
  {
    id: 'STF-301',
    name: 'Anita S.',
    role: 'Nurse',
    category: 'Doctor',
    clinicalRole: 'Nurse',
    status: 'Active',
    email: 'anita.s@ambulancefirst.in',
    phone: '+91 98860 22301',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KNC-2018-99412',
    licenseExpiry: '30 Jun 2028',
    region: 'Bengaluru Central Hub',
    joinedDate: '12 Jan 2024',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult', 'Pediatric'],
    applicationId: 'APP-2026-00301',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 7,
    documentsTotalCount: 7,
  },
  {
    id: 'STF-302',
    name: 'Kavitha R.',
    role: 'Nurse',
    category: 'Doctor',
    clinicalRole: 'Nurse',
    status: 'Active',
    email: 'kavitha.r@ambulancefirst.in',
    phone: '+91 98860 22302',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KNC-2016-44102',
    licenseExpiry: '15 Aug 2028',
    region: 'Bengaluru South Hub',
    joinedDate: '01 Mar 2024',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult', 'Pediatric', 'Neonatal'],
    applicationId: 'APP-2026-00302',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 8,
    documentsTotalCount: 8,
  },
  {
    id: 'STF-303',
    name: 'Sunita Mathew',
    role: 'Nurse',
    category: 'Doctor',
    clinicalRole: 'Nurse',
    status: 'Active',
    email: 'sunita.m@ambulancefirst.in',
    phone: '+91 98860 22303',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KNC-2019-12390',
    licenseExpiry: '20 Dec 2028',
    region: 'Bengaluru East Hub',
    joinedDate: '10 Jul 2024',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult'],
    applicationId: 'APP-2026-00303',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 7,
    documentsTotalCount: 7,
  },
  {
    id: 'STF-304',
    name: 'Deepa Paul',
    role: 'Nurse',
    category: 'Doctor',
    clinicalRole: 'Nurse',
    status: 'Active',
    email: 'deepa.paul@ambulancefirst.in',
    phone: '+91 98860 22304',
    qualificationsComplete: true,
    qualificationsProgress: 100,
    registrationNumber: 'KNC-2017-88319',
    licenseExpiry: '08 May 2028',
    region: 'Central Depot',
    joinedDate: '01 Nov 2024',
    employmentArrangement: 'Employee',
    approvedScope: ['Adult', 'Pediatric'],
    applicationId: 'APP-2026-00304',
    verificationStatus: 'APPROVED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 7,
    documentsTotalCount: 7,
  },
  {
    id: 'STF-305',
    name: 'Mercy George',
    role: 'Nurse',
    category: 'Doctor',
    clinicalRole: 'Nurse',
    status: 'Active',
    email: 'mercy.george@ambulancefirst.in',
    phone: '+91 98860 22305',
    qualificationsComplete: false,
    qualificationsProgress: 80,
    registrationNumber: 'KNC-2021-00214',
    licenseExpiry: '15 Jan 2027',
    region: 'Bengaluru North Hub',
    joinedDate: '15 Oct 2026',
    employmentArrangement: 'Contractor',
    requestedScope: ['Adult', 'Pediatric', 'Neonatal'],
    applicationId: 'APP-2026-00305',
    verificationStatus: 'SUBMITTED',
    linkStatus: 'Submitted',
    documentsAcceptedCount: 5,
    documentsTotalCount: 8,
  },
  {
    id: 'STF-306',
    name: 'Reena Varghese',
    role: 'Nurse',
    category: 'Doctor',
    clinicalRole: 'Nurse',
    status: 'Active',
    email: 'reena.v@ambulancefirst.in',
    phone: '+91 98860 22306',
    qualificationsComplete: false,
    qualificationsProgress: 50,
    registrationNumber: 'KNC-2022-77120',
    licenseExpiry: '30 Mar 2027',
    region: 'Bengaluru Central Hub',
    joinedDate: '20 Oct 2026',
    employmentArrangement: 'Employee',
    requestedScope: ['Adult'],
    applicationId: 'APP-2026-00306',
    verificationStatus: 'CORRECTION_REQUIRED',
    linkStatus: 'In progress',
    documentsAcceptedCount: 4,
    documentsTotalCount: 7,
  },
];

// Seed 14 Operators (11 active, 2 invited, 1 suspended)
const SEEDED_OPERATORS: StaffMember[] = [
  'Ananya Sharma', 'Karthik Raja', 'Meera Nair', 'Rohan Verma',
  'Divya Pillai', 'Aditya Joshi', 'Pooja Reddy', 'Naveen Kumar',
  'Shweta Hegde', 'Gautam Rao', 'Lavanya Iyer', 'Rahul Deshpande',
  'Tanvi Kulkarni', 'Siddharth Sen',
].map((name, i) => {
  const num = i + 1;
  const status: StaffStatus = num === 14 ? 'Suspended' : num >= 12 ? 'Invited' : 'Active';
  const fName = name.split(' ')[0].toLowerCase();
  const lName = name.split(' ')[1].toLowerCase();

  return {
    id: `STF-4${String(num).padStart(2, '0')}`,
    name,
    role: 'Operator',
    category: 'Operator',
    status,
    email: `${fName}.${lName}@ambulancefirst.in`,
    phone: `+91 98450 ${String(7700 + num)}`,
    qualificationsComplete: true,
    qualificationsProgress: 100,
    region: num % 2 === 0 ? 'Day Shift - Central Control' : 'Night Shift - Regional Dispatch',
    joinedDate: '10 Jan 2025',
  };
});

// Seed 31 Vehicles with Update 2 Verification & Booking Availability
// 26 Active, 3 Pending verification, 1 Restricted, 1 Suspended
const baseAmbulances = auditStore.getAmbulances();

const SEEDED_AMBULANCES: Ambulance[] = baseAmbulances.map((amb, i) => {
  const num = i + 1;
  const maskedReg = amb.registrationNumber.slice(0, 4) + ' ••••• ' + amb.registrationNumber.slice(-4);

  let bookingAvailability: BookingAvailability = 'Active for bookings';
  let applicationStatus: ApplicationStatus = 'APPROVED';
  let documentsAccepted = 11;
  let documentsTotal = 11;
  let assignedDriverEligible = true;

  // 3 Pending verification (picked from Update 1 "Due" vehicles: AMB-016, AMB-020, AMB-022)
  if (amb.id === 'AMB-016') {
    bookingAvailability = 'Pending verification';
    applicationStatus = 'DRAFT'; // Awaiting documents
    documentsAccepted = 0;
  } else if (amb.id === 'AMB-020') {
    bookingAvailability = 'Pending verification';
    applicationStatus = 'UNDER_REVIEW';
    documentsAccepted = 9;
  } else if (amb.id === 'AMB-022') {
    bookingAvailability = 'Pending verification';
    applicationStatus = 'CORRECTION_REQUIRED';
    documentsAccepted = 8;
  } else if (amb.id === 'AMB-023') {
    // 1 Restricted: BLS approved, ICU not approved
    bookingAvailability = 'Restricted';
    applicationStatus = 'APPROVED_WITH_RESTRICTIONS';
    documentsAccepted = 11;
  } else if (amb.id === 'AMB-031') {
    // 1 Suspended: Insurance expired
    bookingAvailability = 'Suspended';
    applicationStatus = 'SUSPENDED';
    documentsAccepted = 10;
  }

  // Driver 8 on AMB-024 (Heavy ICU) is NOT eligible due to licence class LMV-TR
  if (amb.id === 'AMB-024') {
    assignedDriverEligible = false;
  }

  // Clinical crew mapping for high-level vehicles
  const assignedClinicalStaff =
    amb.level === 'ICU' || amb.level === 'NICU'
      ? [
          { id: 'STF-201', name: 'Dr. Priya Nambiar', role: 'Doctor' as const, approvedScope: ['Adult', 'Pediatric', 'Neonatal'] },
          { id: 'STF-301', name: 'Anita S.', role: 'Nurse' as const, approvedScope: ['Adult', 'Pediatric'] },
        ]
      : amb.level === 'ALS'
      ? [{ id: 'STF-301', name: 'Anita S.', role: 'Nurse' as const, approvedScope: ['Adult', 'Pediatric'] }]
      : undefined;

  return {
    ...amb,
    registrationNumberMasked: maskedReg,
    bookingAvailability,
    applicationStatus,
    documentsAcceptedCount: documentsAccepted,
    documentsTotalCount: documentsTotal,
    applicationId: `APP-2026-${String(10 + num).padStart(5, '0')}`,
    assignedDriverEligible,
    assignedClinicalStaff,
  };
});

// Seed Initial Applications (11 Open + completed)
const buildSampleDocuments = (type: 'Ambulance' | 'Driver' | 'Doctor' | 'Nurse'): VerificationDocument[] => {
  const reqs =
    type === 'Ambulance'
      ? AMBULANCE_DOCUMENT_REQUIREMENTS
      : type === 'Driver'
      ? DRIVER_DOCUMENT_REQUIREMENTS
      : CLINICAL_DOCUMENT_REQUIREMENTS;

  return reqs.map((req, idx) => {
    const isAccepted = idx < 6;
    const isCorrection = idx === 6;
    const isUploaded = idx === 7;
    const isExpiredDoc = req.key === 'veh_insurance';

    const versions: DocumentVersion[] = [];
    if (isAccepted || isCorrection || isUploaded) {
      versions.push({
        versionNumber: 1,
        fileName: `${req.key}_v1.pdf`,
        fileSizeMb: 1.4,
        fileUrl: `/docs/${req.key}_v1.pdf`,
        uploadedAt: '26 Oct 2026, 11:20 IST',
        documentNumber: `DOC-REF-${1000 + idx}`,
        issuer: 'Government Licensing Authority',
        issueDate: '10 Jan 2024',
        expiryDate: isExpiredDoc ? '20 Oct 2026' : '15 Dec 2028',
        applicability: 'Applicable',
        reviewerDecision: isAccepted ? 'Accepted' : isCorrection ? 'Correction required' : undefined,
        reviewerComment: isCorrection ? 'Stamp illegible; submit full clear color scan.' : undefined,
        reviewedBy: 'Admin A',
        reviewedAt: '27 Oct 2026, 09:15 IST',
      });
    }

    // Add v2 for demonstration of re-upload versioning
    if (idx === 0 && isAccepted) {
      versions.push({
        versionNumber: 2,
        fileName: `${req.key}_v2_clear.pdf`,
        fileSizeMb: 2.1,
        fileUrl: `/docs/${req.key}_v2_clear.pdf`,
        uploadedAt: '27 Oct 2026, 14:10 IST',
        documentNumber: `DOC-REF-${1000 + idx}`,
        issuer: 'Government Licensing Authority',
        issueDate: '10 Jan 2024',
        expiryDate: '15 Dec 2028',
        applicability: 'Applicable',
        reviewerDecision: 'Accepted',
        reviewerComment: 'Clear DigiLocker certificate verified.',
        reviewedBy: 'Admin B',
        reviewedAt: '27 Oct 2026, 16:30 IST',
      });
    }

    let status: DocumentStatus = 'Not uploaded';
    if (isAccepted) status = 'Accepted';
    else if (isCorrection) status = 'Correction required';
    else if (isUploaded) status = 'Uploaded (pending review)';

    return {
      id: `DOC-${String(2000 + idx).padStart(6, '0')}`,
      requirementKey: req.key,
      label: req.label,
      category: req.category,
      status,
      rule: req.rule,
      ruleNote: req.ruleNote,
      hasExpiry: req.hasExpiry,
      requiresIssuer: req.requiresIssuer,
      requiresDocNumber: req.requiresDocNumber,
      versions,
    };
  });
};

const SEEDED_APPLICATIONS: VerificationApplication[] = [
  // 1. Ambulance Under Review (AMB-020)
  {
    id: 'APP-2026-00020',
    type: 'New registration',
    subjectType: 'Ambulance',
    subjectId: 'AMB-020',
    subjectName: 'AMB-020 (KA-01-MJ-9920)',
    subjectSubtext: 'Advanced Life Support (ALS) · Assigned: Suresh Kumar',
    status: 'UNDER_REVIEW',
    link: {
      token: 'tok_amb020_789xyz',
      recipientName: 'Suresh Kumar',
      recipientContactMasked: '+91 ••••• •4420',
      recipientRole: 'Driver',
      targetSubject: 'Ambulance AMB-020',
      channel: 'WhatsApp',
      status: 'Submitted',
      createdTime: '26 Oct 2026, 09:00 IST',
      sentTime: '26 Oct 2026, 09:01 IST',
      openedTime: '26 Oct 2026, 09:14 IST',
      expiryTime: '02 Nov 2026, 09:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '26 Oct 2026, 09:00 IST',
    submittedAt: '26 Oct 2026, 15:45 IST',
    lastUpdatedAt: '27 Oct 2026, 10:30 IST',
    waitingSinceHours: 19,
    hasMismatchWarning: true,
    mismatchDetail: 'RC owner name "Suresh K." differs slightly from registered entity "Suresh Kumar Transport"',
    documents: buildSampleDocuments('Ambulance'),
    findings: [
      {
        id: 'FND-00101',
        applicationId: 'APP-2026-00020',
        severity: 'Major',
        requirementKey: 'veh_form22a',
        requirementLabel: 'Form 22-A (Fabrication)',
        documentOrField: 'Body Builder Delivery Certificate',
        issue: 'Manufacturer endorsement seal missing on page 2.',
        evidenceNeeded: 'Signed and stamped certificate from AIS-125 body builder.',
        owner: 'Suresh Kumar (Driver)',
        dueDate: '31 Oct 2026',
        status: 'Evidence submitted',
      },
    ],
    reviewLanes: {
      vehicleLegalLane: {
        result: 'LEGAL_VERIFIED',
        comments: 'RC and Fitness verified against VAHAN registry.',
        verifiedAt: '27 Oct 2026, 10:15 IST',
        verifiedBy: 'Admin A',
        rows: [
          { checkKey: 'rc_valid', label: 'Registration Certificate Validity', status: 'Pass' },
          { checkKey: 'tax_paid', label: 'Road Tax Clearances', status: 'Pass' },
          { checkKey: 'fitness', label: 'Form 38 Fitness Status', status: 'Pass' },
          { checkKey: 'permit', label: 'Permit Applicability Basis', status: 'Pass', note: 'Exemption claimed under emergency healthcare fleet.' },
        ],
      },
      driverLane: {
        result: 'DRIVER_VERIFIED',
        comments: 'Driver holds valid HMV commercial badge matching vehicle GVW 3,800 kg.',
        verifiedAt: '27 Oct 2026, 10:25 IST',
        verifiedBy: 'Admin A',
        matchResult: 'Match',
      },
      clinicalCapabilityLane: {
        result: 'APPROVED',
        capabilities: [
          { id: 'CAP-001', capability: 'BLS', result: 'APPROVED', approvedPatientGroups: ['Adult', 'Pediatric'] },
          { id: 'CAP-002', capability: 'ALS', result: 'CONDITIONAL', approvedPatientGroups: ['Adult'], restrictions: 'Subject to multipara monitor calibration verification' },
        ],
        approvedScope: ['Adult', 'Pediatric'],
        readinessRows: [
          { rowKey: 'med_audit', label: 'Medicine Controls', status: 'Pass', ref: 'Update 1 Audit AUD-2026-00420 (0 gaps)' },
          { rowKey: 'o2_power', label: 'Oxygen & Inverter Readiness', status: 'Pass' },
          { rowKey: 'clinical_crew', label: 'Assigned Clinical Crew Scope', status: 'Pass' },
        ],
      },
    },
    history: [
      { id: 'H-01', timestamp: '26 Oct 2026, 09:00 IST', actor: 'Admin A', actorRole: 'Platform Admin', action: 'Registration Created', reason: 'Asset onboarding initiated' },
      { id: 'H-02', timestamp: '26 Oct 2026, 09:01 IST', actor: 'System', actorRole: 'Dispatcher', action: 'Verification Link Dispatched', newValue: 'WhatsApp (mock delivery)' },
      { id: 'H-03', timestamp: '26 Oct 2026, 15:45 IST', actor: 'Suresh Kumar', actorRole: 'Driver', action: 'Application Submitted', reason: 'Initial document upload completed' },
      { id: 'H-04', timestamp: '27 Oct 2026, 10:10 IST', actor: 'Admin A', actorRole: 'Reviewer', action: 'Identifier Revealed', reason: 'RC chassis number inspected' },
    ],
  },

  // 2. Ambulance Correction Required (AMB-022)
  {
    id: 'APP-2026-00022',
    type: 'New registration',
    subjectType: 'Ambulance',
    subjectId: 'AMB-022',
    subjectName: 'AMB-022 (KA-01-MJ-9922)',
    subjectSubtext: 'Basic Life Support (BLS) · Assigned: Ramesh Gowda',
    status: 'CORRECTION_REQUIRED',
    link: {
      token: 'tok_amb022_corr456',
      recipientName: 'Ramesh Gowda',
      recipientContactMasked: '+91 ••••• •4422',
      recipientRole: 'Driver',
      targetSubject: 'Ambulance AMB-022',
      channel: 'SMS',
      status: 'In progress',
      createdTime: '25 Oct 2026, 11:00 IST',
      sentTime: '25 Oct 2026, 11:02 IST',
      openedTime: '25 Oct 2026, 12:30 IST',
      expiryTime: '01 Nov 2026, 11:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '25 Oct 2026, 11:00 IST',
    submittedAt: '25 Oct 2026, 16:20 IST',
    lastUpdatedAt: '27 Oct 2026, 08:30 IST',
    waitingSinceHours: 42,
    documents: buildSampleDocuments('Ambulance'),
    findings: [
      {
        id: 'FND-00102',
        applicationId: 'APP-2026-00022',
        severity: 'Critical',
        requirementKey: 'veh_insurance',
        requirementLabel: 'Insurance Certificate',
        documentOrField: 'Commercial Ambulance Policy Schedule',
        issue: 'Uploaded policy expired on 20 Oct 2026. Cannot be accepted.',
        evidenceNeeded: 'Active certificate of commercial ambulance insurance with current premium receipt.',
        owner: 'Ramesh Gowda (Driver)',
        dueDate: '29 Oct 2026',
        status: 'Open',
      },
    ],
    reviewLanes: {
      vehicleLegalLane: {
        result: 'CORRECTION_REQUIRED',
        comments: 'Insurance expired; blocks vehicle legal lane.',
        rows: [
          { checkKey: 'rc_valid', label: 'Registration Certificate Validity', status: 'Pass' },
          { checkKey: 'insurance', label: 'Active Insurance Coverage', status: 'Fail', note: 'Expired on 20 Oct 2026' },
        ],
      },
      driverLane: { result: 'DRIVER_VERIFIED', matchResult: 'Match' },
    },
    history: [
      { id: 'H-01', timestamp: '25 Oct 2026, 11:00 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Registration Created' },
      { id: 'H-02', timestamp: '26 Oct 2026, 14:00 IST', actor: 'Admin A', actorRole: 'Reviewer', action: 'Correction Requested', reason: 'Expired insurance uploaded' },
    ],
  },

  // 3. Ambulance Awaiting Documents (AMB-016)
  {
    id: 'APP-2026-00016',
    type: 'New registration',
    subjectType: 'Ambulance',
    subjectId: 'AMB-016',
    subjectName: 'AMB-016 (KA-01-MJ-9916)',
    subjectSubtext: 'Basic Life Support (BLS) · Assigned: Vinod Hegde',
    status: 'DRAFT',
    link: {
      token: 'tok_amb016_draft123',
      recipientName: 'Vinod Hegde',
      recipientContactMasked: '+91 ••••• •4416',
      recipientRole: 'Driver',
      targetSubject: 'Ambulance AMB-016',
      channel: 'SMS',
      status: 'Sent (mock delivery)',
      createdTime: '27 Oct 2026, 08:30 IST',
      sentTime: '27 Oct 2026, 08:31 IST',
      expiryTime: '03 Nov 2026, 08:30 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '27 Oct 2026, 08:30 IST',
    lastUpdatedAt: '27 Oct 2026, 08:31 IST',
    waitingSinceHours: 4,
    documents: buildSampleDocuments('Ambulance').map((d) => ({ ...d, status: 'Not uploaded', versions: [] })),
    findings: [],
    reviewLanes: {},
    history: [
      { id: 'H-01', timestamp: '27 Oct 2026, 08:30 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Registration Created' },
      { id: 'H-02', timestamp: '27 Oct 2026, 08:31 IST', actor: 'System', actorRole: 'System', action: 'Verification Link Dispatched' },
    ],
  },

  // 4. Driver Correction Required (DRV-00131)
  {
    id: 'APP-2026-00131',
    type: 'New registration',
    subjectType: 'Driver',
    subjectId: 'DRV-00131',
    subjectName: 'Nithin Bhat',
    subjectSubtext: 'Driver · Bengaluru North Hub',
    status: 'CORRECTION_REQUIRED',
    link: {
      token: 'tok_drv131_corr99',
      recipientName: 'Nithin Bhat',
      recipientContactMasked: '+91 ••••• •4431',
      recipientRole: 'Driver',
      targetSubject: 'Driver DRV-00131',
      channel: 'SMS',
      status: 'In progress',
      createdTime: '24 Oct 2026, 10:00 IST',
      sentTime: '24 Oct 2026, 10:02 IST',
      openedTime: '24 Oct 2026, 11:15 IST',
      expiryTime: '31 Oct 2026, 10:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '24 Oct 2026, 10:00 IST',
    submittedAt: '25 Oct 2026, 14:00 IST',
    lastUpdatedAt: '27 Oct 2026, 09:00 IST',
    waitingSinceHours: 68,
    documents: buildSampleDocuments('Driver'),
    findings: [
      {
        id: 'FND-00131',
        applicationId: 'APP-2026-00131',
        severity: 'Major',
        requirementKey: 'drv_licence',
        requirementLabel: 'Driving Licence (Rear View)',
        documentOrField: 'Transport Badge Endorsement',
        issue: 'Back side of driving licence cropped out; transport endorsement date illegible.',
        evidenceNeeded: 'Full uncropped color photo or scan of driving licence reverse side.',
        owner: 'Nithin Bhat (Driver)',
        dueDate: '30 Oct 2026',
        status: 'Open',
      },
    ],
    reviewLanes: {
      driverLane: {
        result: 'CORRECTION_REQUIRED',
        comments: 'Licence back side needed to verify commercial class entitlement.',
        matchResult: 'Not reviewed',
      },
    },
    history: [
      { id: 'H-01', timestamp: '24 Oct 2026, 10:00 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Driver Registered' },
      { id: 'H-02', timestamp: '26 Oct 2026, 15:00 IST', actor: 'Admin A', actorRole: 'Reviewer', action: 'Correction Requested' },
    ],
  },

  // 5. Driver Under Review (DRV-00132)
  {
    id: 'APP-2026-00132',
    type: 'New registration',
    subjectType: 'Driver',
    subjectId: 'DRV-00132',
    subjectName: 'Shivakumar Kulkarni',
    subjectSubtext: 'Driver · Central Depot',
    status: 'UNDER_REVIEW',
    link: {
      token: 'tok_drv132_rev77',
      recipientName: 'Shivakumar Kulkarni',
      recipientContactMasked: '+91 ••••• •4432',
      recipientRole: 'Driver',
      targetSubject: 'Driver DRV-00132',
      channel: 'WhatsApp',
      status: 'Submitted',
      createdTime: '26 Oct 2026, 14:00 IST',
      sentTime: '26 Oct 2026, 14:02 IST',
      openedTime: '26 Oct 2026, 15:30 IST',
      expiryTime: '02 Nov 2026, 14:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '26 Oct 2026, 14:00 IST',
    submittedAt: '27 Oct 2026, 07:15 IST',
    lastUpdatedAt: '27 Oct 2026, 09:30 IST',
    waitingSinceHours: 15,
    documents: buildSampleDocuments('Driver'),
    findings: [],
    reviewLanes: {
      driverLane: {
        result: 'DRIVER_VERIFIED',
        comments: 'All 10 required items verified against Sarathi portal.',
        matchResult: 'Match',
      },
    },
    history: [
      { id: 'H-01', timestamp: '26 Oct 2026, 14:00 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Driver Registered' },
    ],
  },

  // 6. Driver Awaiting Documents (DRV-00133)
  {
    id: 'APP-2026-00133',
    type: 'New registration',
    subjectType: 'Driver',
    subjectId: 'DRV-00133',
    subjectName: 'Basavaraj Naik',
    subjectSubtext: 'Driver · Bengaluru South Hub',
    status: 'DRAFT',
    link: {
      token: 'tok_drv133_draft11',
      recipientName: 'Basavaraj Naik',
      recipientContactMasked: '+91 ••••• •4433',
      recipientRole: 'Driver',
      targetSubject: 'Driver DRV-00133',
      channel: 'SMS',
      status: 'Sent (mock delivery)',
      createdTime: '27 Oct 2026, 11:00 IST',
      sentTime: '27 Oct 2026, 11:01 IST',
      expiryTime: '03 Nov 2026, 11:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '27 Oct 2026, 11:00 IST',
    lastUpdatedAt: '27 Oct 2026, 11:01 IST',
    waitingSinceHours: 2,
    documents: buildSampleDocuments('Driver').map((d) => ({ ...d, status: 'Not uploaded', versions: [] })),
    findings: [],
    reviewLanes: {},
    history: [
      { id: 'H-01', timestamp: '27 Oct 2026, 11:00 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Driver Registered' },
    ],
  },

  // 7. Driver Awaiting Documents (DRV-00134)
  {
    id: 'APP-2026-00134',
    type: 'New registration',
    subjectType: 'Driver',
    subjectId: 'DRV-00134',
    subjectName: 'Venkatesh Pillai',
    subjectSubtext: 'Driver · Bengaluru East Hub',
    status: 'DRAFT',
    link: {
      token: 'tok_drv134_draft22',
      recipientName: 'Venkatesh Pillai',
      recipientContactMasked: '+91 ••••• •4434',
      recipientRole: 'Driver',
      targetSubject: 'Driver DRV-00134',
      channel: 'WhatsApp',
      status: 'Opened',
      createdTime: '27 Oct 2026, 09:30 IST',
      sentTime: '27 Oct 2026, 09:32 IST',
      openedTime: '27 Oct 2026, 10:45 IST',
      expiryTime: '03 Nov 2026, 09:30 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '27 Oct 2026, 09:30 IST',
    lastUpdatedAt: '27 Oct 2026, 10:45 IST',
    waitingSinceHours: 3,
    documents: buildSampleDocuments('Driver').map((d) => ({ ...d, status: 'Not uploaded', versions: [] })),
    findings: [],
    reviewLanes: {},
    history: [
      { id: 'H-01', timestamp: '27 Oct 2026, 09:30 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Driver Registered' },
    ],
  },

  // 8. Doctor Under Review (STF-207)
  {
    id: 'APP-2026-00207',
    type: 'New registration',
    subjectType: 'Doctor',
    subjectId: 'STF-207',
    subjectName: 'Dr. Nikhil Kulkarni',
    subjectSubtext: 'Doctor · Pediatric ICU Transport · Bengaluru North',
    status: 'UNDER_REVIEW',
    link: {
      token: 'tok_doc207_rev33',
      recipientName: 'Dr. Nikhil Kulkarni',
      recipientContactMasked: '+91 ••••• •1207',
      recipientRole: 'Doctor',
      targetSubject: 'Clinical Staff STF-207',
      channel: 'Email',
      status: 'Submitted',
      createdTime: '26 Oct 2026, 12:00 IST',
      sentTime: '26 Oct 2026, 12:01 IST',
      openedTime: '26 Oct 2026, 13:10 IST',
      expiryTime: '02 Nov 2026, 12:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '26 Oct 2026, 12:00 IST',
    submittedAt: '27 Oct 2026, 08:00 IST',
    lastUpdatedAt: '27 Oct 2026, 10:00 IST',
    waitingSinceHours: 14,
    documents: buildSampleDocuments('Doctor'),
    findings: [],
    reviewLanes: {
      clinicalCapabilityLane: {
        result: 'CONDITIONAL',
        capabilities: [
          { id: 'CAP-DOC-1', capability: 'Adult Resuscitation', result: 'APPROVED', approvedPatientGroups: ['Adult'] },
          { id: 'CAP-DOC-2', capability: 'Neonatal Transport', result: 'CONDITIONAL', approvedPatientGroups: ['Neonatal'], restrictions: 'Requires supervised transfer on first 3 trips' },
        ],
        approvedScope: ['Adult', 'Pediatric'],
        readinessRows: [],
      },
    },
    history: [
      { id: 'H-01', timestamp: '26 Oct 2026, 12:00 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Staff Profile Created' },
    ],
  },

  // 9. Doctor Awaiting Documents (STF-208)
  {
    id: 'APP-2026-00208',
    type: 'New registration',
    subjectType: 'Doctor',
    subjectId: 'STF-208',
    subjectName: 'Dr. Ananya Murthy',
    subjectSubtext: 'Doctor · Emergency Medicine · Bengaluru Central',
    status: 'DRAFT',
    link: {
      token: 'tok_doc208_draft44',
      recipientName: 'Dr. Ananya Murthy',
      recipientContactMasked: '+91 ••••• •1208',
      recipientRole: 'Doctor',
      targetSubject: 'Clinical Staff STF-208',
      channel: 'Email',
      status: 'Sent (mock delivery)',
      createdTime: '27 Oct 2026, 10:15 IST',
      sentTime: '27 Oct 2026, 10:16 IST',
      expiryTime: '03 Nov 2026, 10:15 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '27 Oct 2026, 10:15 IST',
    lastUpdatedAt: '27 Oct 2026, 10:16 IST',
    waitingSinceHours: 2,
    documents: buildSampleDocuments('Doctor').map((d) => ({ ...d, status: 'Not uploaded', versions: [] })),
    findings: [],
    reviewLanes: {},
    history: [
      { id: 'H-01', timestamp: '27 Oct 2026, 10:15 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Staff Profile Created' },
    ],
  },

  // 10. Nurse Submitted (STF-305)
  {
    id: 'APP-2026-00305',
    type: 'New registration',
    subjectType: 'Nurse',
    subjectId: 'STF-305',
    subjectName: 'Mercy George',
    subjectSubtext: 'Nurse · Bengaluru North Hub',
    status: 'SUBMITTED',
    link: {
      token: 'tok_nur305_sub55',
      recipientName: 'Mercy George',
      recipientContactMasked: '+91 ••••• •2305',
      recipientRole: 'Nurse',
      targetSubject: 'Clinical Staff STF-305',
      channel: 'WhatsApp',
      status: 'Submitted',
      createdTime: '26 Oct 2026, 16:00 IST',
      sentTime: '26 Oct 2026, 16:02 IST',
      openedTime: '26 Oct 2026, 17:30 IST',
      expiryTime: '02 Nov 2026, 16:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '26 Oct 2026, 16:00 IST',
    submittedAt: '27 Oct 2026, 06:45 IST',
    lastUpdatedAt: '27 Oct 2026, 06:45 IST',
    waitingSinceHours: 6,
    documents: buildSampleDocuments('Nurse'),
    findings: [],
    reviewLanes: {},
    history: [
      { id: 'H-01', timestamp: '26 Oct 2026, 16:00 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Nurse Registered' },
    ],
  },

  // 11. Nurse Correction Required (STF-306)
  {
    id: 'APP-2026-00306',
    type: 'New registration',
    subjectType: 'Nurse',
    subjectId: 'STF-306',
    subjectName: 'Reena Varghese',
    subjectSubtext: 'Nurse · Bengaluru Central Hub',
    status: 'CORRECTION_REQUIRED',
    link: {
      token: 'tok_nur306_corr66',
      recipientName: 'Reena Varghese',
      recipientContactMasked: '+91 ••••• •2306',
      recipientRole: 'Nurse',
      targetSubject: 'Clinical Staff STF-306',
      channel: 'SMS',
      status: 'In progress',
      createdTime: '25 Oct 2026, 15:00 IST',
      sentTime: '25 Oct 2026, 15:01 IST',
      openedTime: '25 Oct 2026, 16:20 IST',
      expiryTime: '01 Nov 2026, 15:00 IST',
      attemptsCount: 1,
      maxAttempts: 3,
      isRevoked: false,
    },
    registeredBy: 'Admin A',
    registeredAt: '25 Oct 2026, 15:00 IST',
    submittedAt: '26 Oct 2026, 11:30 IST',
    lastUpdatedAt: '27 Oct 2026, 09:15 IST',
    waitingSinceHours: 36,
    documents: buildSampleDocuments('Nurse'),
    findings: [
      {
        id: 'FND-00306',
        applicationId: 'APP-2026-00306',
        severity: 'Major',
        requirementKey: 'clin_registration',
        requirementLabel: 'Nursing Council Registration',
        documentOrField: 'State Nursing Council Renewal Seal',
        issue: 'Council registration certificate has no visible renewal endorsement beyond 2025.',
        evidenceNeeded: 'Current validity receipt or renewal sticker from State Nursing Council.',
        owner: 'Reena Varghese (Nurse)',
        dueDate: '30 Oct 2026',
        status: 'Open',
      },
    ],
    reviewLanes: {},
    history: [
      { id: 'H-01', timestamp: '25 Oct 2026, 15:00 IST', actor: 'Admin A', actorRole: 'Admin', action: 'Nurse Registered' },
      { id: 'H-02', timestamp: '26 Oct 2026, 14:00 IST', actor: 'Admin A', actorRole: 'Reviewer', action: 'Correction Requested' },
    ],
  },
];

// In-Memory Verification Service
class VerificationStoreService {
  private drivers: Driver[] = [...SEEDED_DRIVERS];
  private doctors: StaffMember[] = [...SEEDED_DOCTORS];
  private nurses: StaffMember[] = [...SEEDED_NURSES];
  private operators: StaffMember[] = [...SEEDED_OPERATORS];
  private ambulances: Ambulance[] = [...SEEDED_AMBULANCES];
  private applications: VerificationApplication[] = [...SEEDED_APPLICATIONS];

  // -------------------------------------------------------------
  // Applications & Queue
  // -------------------------------------------------------------

  getApplications() {
    return [...this.applications];
  }

  getApplication(id: string) {
    return this.applications.find((a) => a.id === id) || null;
  }

  getQueueKPIs() {
    const openApps = this.applications.filter(
      (a) => a.status !== 'APPROVED' && a.status !== 'APPROVED_WITH_RESTRICTIONS' && a.status !== 'REJECTED' && a.status !== 'ARCHIVED'
    );
    const awaitingDocs = this.applications.filter((a) => a.status === 'DRAFT');
    const underReviewOrResubmitted = this.applications.filter(
      (a) => a.status === 'UNDER_REVIEW' || a.status === 'SUBMITTED' || a.status === 'RESUBMITTED'
    );
    const correctionRequired = this.applications.filter((a) => a.status === 'CORRECTION_REQUIRED');

    // 5 Expiring in 30 days, 1 expired
    return {
      openCount: openApps.length, // 11
      awaitingDocsCount: awaitingDocs.length, // 3
      underReviewCount: underReviewOrResubmitted.length, // 4
      correctionRequiredCount: correctionRequired.length, // 3
      expiringWithin30DaysCount: 5,
      expiredCount: 1,
    };
  }



  // -------------------------------------------------------------
  // Reviewer Actions (Accept, Correction, Reject, Final Decision)
  // -------------------------------------------------------------

  acceptDocument(
    applicationId: string,
    documentId: string,
    reviewer: string,
    authenticityConfirmed: boolean,
    notes?: string
  ): boolean {
    if (!authenticityConfirmed) return false;
    const app = this.getApplication(applicationId);
    if (!app) return false;

    const doc = app.documents.find((d) => d.id === documentId);
    if (!doc || doc.versions.length === 0) return false;

    const latest = doc.versions[doc.versions.length - 1];
    // Rule: Expired date can never be accepted
    if (latest.expiryDate && new Date(latest.expiryDate) < new Date('2026-10-30')) {
      return false;
    }

    latest.reviewerDecision = 'Accepted';
    latest.reviewedBy = reviewer;
    latest.reviewedAt = 'Just now';
    latest.reviewerComment = notes;
    doc.status = 'Accepted';

    // Auto close any matching finding
    const matchingFinding = app.findings.find((f) => f.requirementKey === doc.requirementKey && f.status !== 'Closed');
    if (matchingFinding) {
      matchingFinding.status = 'Closed';
      matchingFinding.closedBy = reviewer;
      matchingFinding.closedAt = 'Just now';
    }

    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor: reviewer,
      actorRole: 'Reviewer',
      action: 'Document Accepted',
      newValue: doc.label,
      reason: notes || 'Verified against authority or verified original',
    });

    return true;
  }

  requestCorrection(
    applicationId: string,
    documentId: string,
    reviewer: string,
    issue: string,
    evidenceNeeded: string
  ): VerificationFinding | null {
    const app = this.getApplication(applicationId);
    if (!app) return null;

    const doc = app.documents.find((d) => d.id === documentId);
    if (!doc || doc.versions.length === 0) return null;

    const latest = doc.versions[doc.versions.length - 1];
    latest.reviewerDecision = 'Correction required';
    latest.reviewerComment = issue;
    latest.reviewedBy = reviewer;
    latest.reviewedAt = 'Just now';
    doc.status = 'Correction required';

    app.status = 'CORRECTION_REQUIRED';

    const finding: VerificationFinding = {
      id: `FND-${String(Date.now()).slice(-5)}`,
      applicationId,
      severity: 'Major',
      requirementKey: doc.requirementKey,
      requirementLabel: doc.label,
      documentOrField: doc.label,
      issue,
      evidenceNeeded,
      owner: app.subjectName,
      dueDate: '7 days from now',
      status: 'Open',
    };

    app.findings.unshift(finding);

    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor: reviewer,
      actorRole: 'Reviewer',
      action: 'Correction Requested',
      previousValue: 'Uploaded',
      newValue: 'Correction Required',
      reason: `${issue} (Evidence needed: ${evidenceNeeded})`,
      relatedRef: finding.id,
    });

    return finding;
  }

  rejectDocument(applicationId: string, documentId: string, reviewer: string, reason: string): boolean {
    const app = this.getApplication(applicationId);
    if (!app) return false;
    const doc = app.documents.find((d) => d.id === documentId);
    if (!doc || doc.versions.length === 0) return false;

    const latest = doc.versions[doc.versions.length - 1];
    latest.reviewerDecision = 'Rejected';
    latest.reviewerComment = reason;
    latest.reviewedBy = reviewer;
    latest.reviewedAt = 'Just now';
    doc.status = 'Rejected';

    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor: reviewer,
      actorRole: 'Reviewer',
      action: 'Document Rejected',
      newValue: doc.label,
      reason,
    });

    return true;
  }

  recordFinalDecision(
    applicationId: string,
    approver: string,
    outcome: 'Approve' | 'Approve with restrictions' | 'Correction required' | 'Reject',
    payload: {
      approvedCapabilities: string[];
      approvedPatientGroups: string[];
      excludedCapabilities?: string[];
      operatingRestrictions?: string;
      reason: string;
    }
  ): boolean {
    const app = this.getApplication(applicationId);
    if (!app) return false;

    // Separation of duties rule: Registering admin cannot give final approval only for high-risk sensitive workflows
    const isHighRiskWorkflow = app.subjectType === 'Ambulance' && app.subjectId === 'AMB-031';
    if (app.registeredBy === approver && isHighRiskWorkflow) {
      return false;
    }

    const decisionRef = `DEC-2026-${String(Date.now()).slice(-5)}`;
    app.finalDecision = {
      outcome,
      approvedCapabilities: payload.approvedCapabilities,
      approvedPatientGroups: payload.approvedPatientGroups,
      excludedCapabilities: payload.excludedCapabilities,
      operatingRestrictions: payload.operatingRestrictions,
      decisionDate: 'Today, Just now',
      decidedBy: approver,
      decisionRef,
    };

    if (outcome === 'Approve') {
      app.status = 'APPROVED';
    } else if (outcome === 'Approve with restrictions') {
      app.status = 'APPROVED_WITH_RESTRICTIONS';
    } else if (outcome === 'Correction required') {
      app.status = 'CORRECTION_REQUIRED';
    } else {
      app.status = 'REJECTED';
    }

    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor: approver,
      actorRole: 'Independent Approver',
      action: `Final Decision: ${outcome}`,
      newValue: app.status,
      reason: payload.reason,
      relatedRef: decisionRef,
    });

    // Update subject entity status
    if (app.subjectType === 'Ambulance') {
      const amb = this.getAmbulance(app.subjectId);
      if (amb) {
        amb.applicationStatus = app.status;
        if (outcome === 'Approve with restrictions') {
          amb.bookingAvailability = 'Restricted';
        }
      }
    } else if (app.subjectType === 'Driver') {
      const drv = this.getDriver(app.subjectId);
      if (drv) drv.verificationStatus = app.status;
    } else if (app.subjectType === 'Doctor' || app.subjectType === 'Nurse') {
      const doc = this.getStaffMember(app.subjectId);
      if (doc) doc.verificationStatus = app.status;
    }

    return true;
  }

  // -------------------------------------------------------------
  // Link Management
  // -------------------------------------------------------------

  copyLink(applicationId: string, actor: string) {
    const app = this.getApplication(applicationId);
    if (!app) return;
    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor,
      actorRole: 'Admin',
      action: 'Verification Link Copied',
      reason: 'Link clipboard export',
    });
  }

  resendLink(applicationId: string, actor: string) {
    const app = this.getApplication(applicationId);
    if (!app) return;
    app.link.sentTime = 'Just now';
    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor,
      actorRole: 'Admin',
      action: 'Verification Link Resent',
      reason: 'Manual reminder dispatch (mock delivery)',
    });
  }

  regenerateLink(applicationId: string, actor: string, reason: string) {
    const app = this.getApplication(applicationId);
    if (!app) return;
    const oldToken = app.link.token;
    app.link.token = `tok_${Math.random().toString(36).slice(2, 11)}`;
    app.link.status = 'Sent (mock delivery)';
    app.link.sentTime = 'Just now';
    app.link.isRevoked = false;
    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor,
      actorRole: 'Admin',
      action: 'Verification Link Regenerated',
      previousValue: oldToken,
      newValue: app.link.token,
      reason,
    });
  }

  revokeLink(applicationId: string, actor: string, reason: string) {
    const app = this.getApplication(applicationId);
    if (!app) return;
    app.link.status = 'Revoked';
    app.link.isRevoked = true;
    app.link.revokedReason = reason;
    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor,
      actorRole: 'Admin',
      action: 'Verification Link Revoked',
      newValue: 'Revoked',
      reason,
    });
  }

  extendLinkExpiry(applicationId: string, actor: string, additionalDays: number, reason: string) {
    const app = this.getApplication(applicationId);
    if (!app) return;
    app.link.expiryTime = `${additionalDays} days from now`;
    app.history.unshift({
      id: `H-${Date.now()}`,
      timestamp: 'Just now',
      actor,
      actorRole: 'Admin',
      action: `Link Expiry Extended by ${additionalDays} days`,
      reason,
    });
  }

  // -------------------------------------------------------------
  // Booking Eligibility Engine (§9)
  // -------------------------------------------------------------

  computeBookingEligibility(vehicleId: string): BookingEligibility {
    const amb = this.getAmbulance(vehicleId);
    if (!amb) {
      return {
        vehicleId,
        isEligible: false,
        availability: 'Pending verification',
        primarySummary: 'Vehicle record not found in fleet master.',
        capabilityResults: [],
        conditions: [],
      };
    }

    const app = amb.applicationId ? this.getApplication(amb.applicationId) : null;
    const assignedDriver = amb.currentDriverId ? this.getDriver(amb.currentDriverId) : null;

    const conditions = [
      {
        conditionKey: 'app_approved',
        label: 'Application Approved',
        status:
          amb.applicationStatus === 'APPROVED' || amb.applicationStatus === 'APPROVED_WITH_RESTRICTIONS'
            ? ('pass' as const)
            : ('fail' as const),
        explanation:
          amb.applicationStatus === 'APPROVED'
            ? 'Application approved by independent reviewer.'
            : amb.applicationStatus === 'APPROVED_WITH_RESTRICTIONS'
            ? 'Approved with operating restrictions.'
            : `Application is ${amb.applicationStatus || 'DRAFT'}. Awaiting approval.`,
      },
      {
        conditionKey: 'legal_verified',
        label: 'Vehicle Legally Eligible',
        status:
          amb.bookingAvailability === 'Suspended'
            ? ('fail' as const)
            : app?.reviewLanes.vehicleLegalLane?.result === 'LEGAL_VERIFIED' || amb.bookingAvailability === 'Active for bookings'
            ? ('pass' as const)
            : ('fail' as const),
        explanation:
          amb.bookingAvailability === 'Suspended'
            ? 'Vehicle insurance expired. Statutory coverage lapse.'
            : 'RC, Fitness, and Tax clearances verified in legal lane.',
      },
      {
        conditionKey: 'driver_eligible',
        label: 'Assigned Driver Eligible for Vehicle',
        status:
          amb.assignedDriverEligible && assignedDriver?.verificationStatus === 'APPROVED'
            ? ('pass' as const)
            : ('fail' as const),
        explanation:
          !assignedDriver
            ? 'No driver assigned to this vehicle.'
            : !amb.assignedDriverEligible
            ? `${assignedDriver.name} holds ${assignedDriver.licenceClasses.join(', ')} (Light transport only; vehicle requires HMV endorsement).`
            : assignedDriver.verificationStatus !== 'APPROVED'
            ? `Assigned driver verification is ${assignedDriver.verificationStatus}.`
            : `${assignedDriver.name} is verified with matching commercial licence class.`,
      },
      {
        conditionKey: 'clinical_crew',
        label: 'Required Clinical Crew Available',
        status:
          amb.level === 'BLS' || amb.level === 'Oxygen-only'
            ? ('pass' as const)
            : amb.assignedClinicalStaff && amb.assignedClinicalStaff.length > 0
            ? ('pass' as const)
            : ('fail' as const),
        explanation:
          amb.level === 'BLS' || amb.level === 'Oxygen-only'
            ? 'BLS / Oxygen-only vehicles operate with driver and basic first responder.'
            : amb.assignedClinicalStaff && amb.assignedClinicalStaff.length > 0
            ? `${amb.assignedClinicalStaff.map((c) => c.name).join(', ')} assigned with verified clinical credentials.`
            : 'ALS / ICU requires certified medical personnel assigned.',
      },
      {
        conditionKey: 'medicine_readiness',
        label: 'Medicine & Equipment Readiness',
        status: (amb.baselineGapsCount || 0) === 0 ? ('pass' as const) : ('fail' as const),
        explanation:
          (amb.baselineGapsCount || 0) === 0
            ? 'Latest Update 1 audit reports 0 baseline gaps.'
            : `Latest audit reports ${amb.baselineGapsCount} mandatory items absent (informational oversight).`,
      },
      {
        conditionKey: 'activated_step',
        label: 'Booking Activation Confirmed',
        status: amb.bookingAvailability === 'Active for bookings' ? ('pass' as const) : ('fail' as const),
        explanation:
          amb.bookingAvailability === 'Active for bookings'
            ? 'Vehicle explicitly activated for bookings by fleet administrator.'
            : `Current booking availability is "${amb.bookingAvailability}".`,
      },
    ];

    const isEligible = conditions.every((c) => c.status === 'pass');

    let primarySummary = 'Eligible for dispatch across approved capabilities.';
    if (!isEligible) {
      if (amb.bookingAvailability === 'Suspended') {
        primarySummary = 'Suspended: Insurance expired. Re-verification required.';
      } else if (amb.bookingAvailability === 'Restricted') {
        primarySummary = 'Eligible for BLS bookings only. ICU review restricted.';
      } else if (!amb.assignedDriverEligible) {
        primarySummary = 'Driver licence class mismatch: Ineligible for heavy ICU chassis.';
      } else if (amb.applicationStatus !== 'APPROVED' && amb.applicationStatus !== 'APPROVED_WITH_RESTRICTIONS') {
        primarySummary = `Pending verification: Application is currently ${amb.applicationStatus || 'DRAFT'}.`;
      } else if (amb.bookingAvailability !== 'Active for bookings') {
        primarySummary = 'Awaiting explicit activation step by administrator.';
      }
    }

    const capabilityResults = [
      {
        capability: 'BLS (Basic Life Support)',
        isEligible: amb.bookingAvailability === 'Active for bookings' || amb.bookingAvailability === 'Restricted',
        statusLabel: amb.bookingAvailability === 'Restricted' ? 'Approved' : isEligible ? 'Active' : 'Pending',
        reason: 'Basic life support gear and driver transport readiness confirmed.',
      },
      {
        capability: 'ALS (Advanced Life Support)',
        isEligible: amb.level !== 'BLS' && isEligible,
        statusLabel: amb.level !== 'BLS' && isEligible ? 'Active' : 'Restricted',
        reason: amb.level === 'BLS' ? 'Vehicle is registered as BLS tier only.' : 'Defibrillator & ALS drug pack verified.',
      },
      {
        capability: 'ICU (Intensive Care Unit)',
        isEligible: amb.level === 'ICU' && isEligible && amb.bookingAvailability !== 'Restricted',
        statusLabel: amb.bookingAvailability === 'Restricted' ? 'Not approved' : amb.level === 'ICU' && isEligible ? 'Active' : 'Ineligible',
        reason: amb.bookingAvailability === 'Restricted' ? 'Ventilator certification pending' : amb.level === 'ICU' ? 'Mobile ICU certified' : 'Not configured for ICU transport',
      },
    ];

    return {
      vehicleId,
      isEligible,
      availability: amb.bookingAvailability || 'Pending verification',
      primarySummary,
      capabilityResults,
      conditions,
    };
  }

  activateAmbulanceForBookings(vehicleId: string, actor: string): boolean {
    const amb = this.getAmbulance(vehicleId);
    if (!amb) return false;
    amb.bookingAvailability = 'Active for bookings';
    const app = amb.applicationId ? this.getApplication(amb.applicationId) : null;
    if (app) {
      app.history.unshift({
        id: `H-${Date.now()}`,
        timestamp: 'Just now',
        actor,
        actorRole: 'Admin',
        action: 'Activated for Bookings',
        newValue: 'Active for bookings',
        reason: 'Pre-flight dispatch eligibility confirmed',
      });
    }
    return true;
  }

  suspendAmbulance(vehicleId: string, actor: string, reason: string): boolean {
    const amb = this.getAmbulance(vehicleId);
    if (!amb) return false;
    amb.bookingAvailability = 'Suspended';
    const app = amb.applicationId ? this.getApplication(amb.applicationId) : null;
    if (app) {
      app.history.unshift({
        id: `H-${Date.now()}`,
        timestamp: 'Just now',
        actor,
        actorRole: 'Admin',
        action: 'Vehicle Suspended',
        newValue: 'Suspended',
        reason,
      });
    }
    return true;
  }

  // -------------------------------------------------------------
  // Entity Accessors
  // -------------------------------------------------------------

  getDrivers() {
    return [...this.drivers];
  }

  getDriver(id: string) {
    return this.drivers.find((d) => d.id === id) || null;
  }

  getStaffMembers(category?: 'Doctor' | 'Operator') {
    const all = [...this.doctors, ...this.nurses, ...this.operators];
    if (!category) return all;
    return all.filter((s) => s.category === category);
  }

  getStaffMember(id: string) {
    return [...this.doctors, ...this.nurses, ...this.operators].find((s) => s.id === id) || null;
  }

  getAmbulances() {
    return [...this.ambulances];
  }

  getAmbulance(id: string) {
    return this.ambulances.find((a) => a.id === id) || null;
  }

  // Register New Driver in Admin
  addDriver(data: {
    name: string;
    mobile: string;
    email?: string;
    employmentRelationship: 'Employee' | 'Contractor' | 'Other';
    preferredLocation: string;
    assignedVehicleId?: string;
    registeredBy: string;
  }): { driver: Driver; application: VerificationApplication } {
    const id = `DRV-${String(100 + this.drivers.length + 1).padStart(5, '0')}`;
    const appId = `APP-2026-${String(200 + this.applications.length + 1).padStart(5, '0')}`;
    const token = `tok_${Math.random().toString(36).slice(2, 10)}`;

    const newDriver: Driver = {
      id,
      name: data.name,
      mobile: data.mobile,
      mobileMasked: `+91 ••••• •${data.mobile.slice(-4)}`,
      email: data.email,
      licenceNumberFull: 'Pending Upload',
      licenceNumberMasked: '•••• •••••',
      licenceExpiry: '—',
      licenceClasses: ['LMV-TR'],
      employmentRelationship: data.employmentRelationship,
      preferredLocation: data.preferredLocation,
      assignedVehicleIds: data.assignedVehicleId ? [data.assignedVehicleId] : [],
      verificationStatus: 'DRAFT',
      documentsProgress: { accepted: 0, total: 10 },
      linkStatus: 'Sent (mock delivery)',
      accountStatus: 'Pending verification',
      applicationId: appId,
      joinedDate: 'Today',
    };

    const newApp: VerificationApplication = {
      id: appId,
      type: 'New registration',
      subjectType: 'Driver',
      subjectId: id,
      subjectName: data.name,
      subjectSubtext: `Driver · ${data.preferredLocation}`,
      status: 'DRAFT',
      link: {
        token,
        recipientName: data.name,
        recipientContactMasked: newDriver.mobileMasked,
        recipientRole: 'Driver',
        targetSubject: `Driver ${id}`,
        channel: 'WhatsApp',
        status: 'Sent (mock delivery)',
        createdTime: 'Just now',
        sentTime: 'Just now',
        expiryTime: '7 days from now',
        attemptsCount: 0,
        maxAttempts: 3,
        isRevoked: false,
      },
      registeredBy: data.registeredBy,
      registeredAt: 'Just now',
      lastUpdatedAt: 'Just now',
      waitingSinceHours: 0,
      documents: buildSampleDocuments('Driver').map((d) => ({ ...d, status: 'Not uploaded', versions: [] })),
      findings: [],
      reviewLanes: {},
      history: [
        {
          id: `H-${Date.now()}`,
          timestamp: 'Just now',
          actor: data.registeredBy,
          actorRole: 'Admin',
          action: 'Driver Registration Created',
        },
      ],
    };

    this.drivers.unshift(newDriver);
    this.applications.unshift(newApp);

    return { driver: newDriver, application: newApp };
  }

  registerCombinedAmbulanceAndDriver(data: {
    registrationNumber: string;
    manufacturer: string;
    model: string;
    baseStation: string;
    level: string;
    operatingArrangement: string;
    driverName: string;
    driverMobile: string;
    licenceNumber: string;
    licenceExpiry: string;
    employmentRelationship: 'Employee' | 'Contractor' | 'Other';
    registeredBy: string;
  }): { ambulance: Ambulance; driver: Driver; application: VerificationApplication } {
    const appId = `APP-2026-${String(400 + this.applications.length + 1).padStart(5, '0')}`;
    const token = `tok_${Math.random().toString(36).slice(2, 10)}`;

    let existingDriver = this.drivers.find(
      (d) => d.mobile === data.driverMobile || d.name.toLowerCase() === data.driverName.toLowerCase()
    );

    let driver: Driver;
    if (existingDriver) {
      driver = existingDriver;
      if (!driver.applicationId) {
        driver.applicationId = appId;
      }
    } else {
      const driverId = `DRV-${String(100 + this.drivers.length + 1).padStart(5, '0')}`;

      driver = {
        id: driverId,
        name: data.driverName,
        mobile: data.driverMobile,
        mobileMasked: `+91 ••••• •${data.driverMobile.slice(-4)}`,
        licenceNumberFull: data.licenceNumber,
        licenceNumberMasked: `•••• ${data.licenceNumber.slice(-4)}`,
        licenceExpiry: data.licenceExpiry,
        licenceClasses: ['LMV-TR', 'HMV'],
        employmentRelationship: data.employmentRelationship,
        preferredLocation: data.baseStation,
        assignedVehicleIds: [],
        verificationStatus: 'DRAFT',
        documentsProgress: { accepted: 0, total: 6 },
        linkStatus: 'Sent (mock delivery)',
        accountStatus: 'Pending verification',
        applicationId: appId,
        joinedDate: 'Today',
      };
      this.drivers.unshift(driver);
    }

    const ambId = `AMB-${String(this.ambulances.length + 1).padStart(3, '0')}`;

    const ambulance: Ambulance = {
      id: ambId,
      registrationNumber: data.registrationNumber,
      registrationNumberMasked: maskIdentifier(data.registrationNumber),
      level: data.level as any,
      vehicleType: `${data.level} - ${data.manufacturer} ${data.model}`,
      equipmentTags: ['Oxygen Cylinder', 'Stretcher', 'Basic First Aid Kit', 'AED'],
      status: 'Maintenance',
      currentDriverId: driver.id,
      currentDriverName: driver.name,
      baseStation: data.baseStation,
      mileageKm: 0,
      lastMaintenanceDate: 'Today',
      bookingAvailability: 'Pending verification',
      applicationStatus: 'DRAFT',
      documentsAcceptedCount: 0,
      documentsTotalCount: 12,
      applicationId: appId,
      assignedDriverEligible: true,
    };

    if (!driver.assignedVehicleIds.includes(ambId)) {
      driver.assignedVehicleIds.push(ambId);
    }

    const newApp: VerificationApplication = {
      id: appId,
      type: 'New registration',
      subjectType: 'Ambulance',
      subjectId: ambId,
      subjectName: `${ambId} (${data.registrationNumber}) + Driver: ${driver.name}`,
      subjectSubtext: `${ambulance.vehicleType} · Dedicated Driver: ${driver.name} (${driver.id})`,
      status: 'DRAFT',
      link: {
        token,
        recipientName: driver.name,
        recipientContactMasked: driver.mobileMasked,
        recipientRole: 'Driver',
        targetSubject: `Ambulance ${ambId} & Driver ${driver.id}`,
        channel: 'WhatsApp',
        status: 'Sent (mock delivery)',
        createdTime: 'Just now',
        sentTime: 'Just now',
        expiryTime: '7 days from now',
        attemptsCount: 0,
        maxAttempts: 3,
        isRevoked: false,
      },
      registeredBy: data.registeredBy,
      registeredAt: 'Just now',
      lastUpdatedAt: 'Just now',
      waitingSinceHours: 0,
      documents: [
        ...buildSampleDocuments('Ambulance').map((d) => ({ ...d, status: 'Not uploaded' as const, versions: [] })),
        ...buildSampleDocuments('Driver').map((d) => ({ ...d, id: `drv-doc-${d.id}`, label: `[Driver] ${d.label}`, status: 'Not uploaded' as const, versions: [] })),
      ],
      findings: [],
      reviewLanes: {},
      history: [
        {
          id: `H-${Date.now()}`,
          timestamp: 'Just now',
          actor: data.registeredBy,
          actorRole: 'Admin',
          action: 'Combined Ambulance & Dedicated Driver Registration Created',
        },
      ],
    };

    this.ambulances.unshift(ambulance);
    this.applications.unshift(newApp);
    this.notify();

    return { ambulance, driver, application: newApp };
  }

  // Register New Ambulance in Admin
  addAmbulance(data: {
    registrationNumber: string;
    vehicleType: string;
    baseStation: string;
    level: string;
    operatingArrangement: string;
    assignedDriverId: string;
    registeredBy: string;
  }): { ambulance: Ambulance; application: VerificationApplication } {
    const id = `AMB-${String(this.ambulances.length + 1).padStart(3, '0')}`;
    const appId = `APP-2026-${String(300 + this.applications.length + 1).padStart(5, '0')}`;
    const token = `tok_${Math.random().toString(36).slice(2, 10)}`;

    const assignedDriver = this.getDriver(data.assignedDriverId);

    const newAmb: Ambulance = {
      id,
      registrationNumber: data.registrationNumber,
      registrationNumberMasked: maskIdentifier(data.registrationNumber),
      level: data.level as any,
      vehicleType: data.vehicleType,
      equipmentTags: ['Oxygen Cylinder', 'Stretcher', 'Basic First Aid Kit'],
      status: 'Available',
      currentDriverId: data.assignedDriverId,
      currentDriverName: assignedDriver?.name || 'Assigned Driver',
      baseStation: data.baseStation,
      mileageKm: 0,
      lastMaintenanceDate: 'Today',
      bookingAvailability: 'Pending verification',
      applicationStatus: 'DRAFT',
      documentsAcceptedCount: 0,
      documentsTotalCount: 11,
      applicationId: appId,
      assignedDriverEligible: true,
    };

    const newApp: VerificationApplication = {
      id: appId,
      type: 'New registration',
      subjectType: 'Ambulance',
      subjectId: id,
      subjectName: `${id} (${data.registrationNumber})`,
      subjectSubtext: `${data.vehicleType} · Assigned Driver: ${assignedDriver?.name || 'Driver'}`,
      status: 'DRAFT',
      link: {
        token,
        recipientName: assignedDriver?.name || 'Driver',
        recipientContactMasked: assignedDriver?.mobileMasked || '+91 ••••• •0000',
        recipientRole: 'Driver',
        targetSubject: `Ambulance ${id}`,
        channel: 'WhatsApp',
        status: 'Sent (mock delivery)',
        createdTime: 'Just now',
        sentTime: 'Just now',
        expiryTime: '7 days from now',
        attemptsCount: 0,
        maxAttempts: 3,
        isRevoked: false,
      },
      registeredBy: data.registeredBy,
      registeredAt: 'Just now',
      lastUpdatedAt: 'Just now',
      waitingSinceHours: 0,
      documents: buildSampleDocuments('Ambulance').map((d) => ({ ...d, status: 'Not uploaded', versions: [] })),
      findings: [],
      reviewLanes: {},
      history: [
        {
          id: `H-${Date.now()}`,
          timestamp: 'Just now',
          actor: data.registeredBy,
          actorRole: 'Admin',
          action: 'Ambulance Registered',
        },
      ],
    };

    this.ambulances.unshift(newAmb);
    this.applications.unshift(newApp);

    if (assignedDriver && !assignedDriver.assignedVehicleIds.includes(id)) {
      assignedDriver.assignedVehicleIds.push(id);
    }

    return { ambulance: newAmb, application: newApp };
  }

  // Register New Staff (Doctor / Nurse / Operator)
  addStaffMember(data: {
    name: string;
    category: 'Doctor' | 'Operator';
    clinicalRole?: 'Doctor' | 'Nurse';
    phone: string;
    email: string;
    specialty?: string;
    employmentArrangement?: 'Employee' | 'Contractor' | 'Other';
    requestedScope?: ('Adult' | 'Pediatric' | 'Neonatal')[];
    region: string;
    registeredBy: string;
  }): { staff: StaffMember; application?: VerificationApplication } {
    const isClinical = data.category === 'Doctor';
    const role = isClinical ? data.clinicalRole || 'Doctor' : 'Operator';
    const id = isClinical
      ? `${role === 'Doctor' ? 'STF-2' : 'STF-3'}${String(Math.floor(Math.random() * 90 + 10))}`
      : `STF-4${String(this.operators.length + 1).padStart(2, '0')}`;

    let app: VerificationApplication | undefined;

    if (isClinical) {
      const appId = `APP-2026-${String(400 + this.applications.length + 1).padStart(5, '0')}`;
      const token = `tok_${Math.random().toString(36).slice(2, 10)}`;

      app = {
        id: appId,
        type: 'New registration',
        subjectType: role as 'Doctor' | 'Nurse',
        subjectId: id,
        subjectName: `${role === 'Doctor' ? 'Dr. ' : ''}${data.name}`,
        subjectSubtext: `${role} · ${data.region}`,
        status: 'DRAFT',
        link: {
          token,
          recipientName: data.name,
          recipientContactMasked: `+91 ••••• •${data.phone.slice(-4)}`,
          recipientRole: role as any,
          targetSubject: `Clinical Staff ${id}`,
          channel: 'Email',
          status: 'Sent (mock delivery)',
          createdTime: 'Just now',
          sentTime: 'Just now',
          expiryTime: '7 days from now',
          attemptsCount: 0,
          maxAttempts: 3,
          isRevoked: false,
        },
        registeredBy: data.registeredBy,
        registeredAt: 'Just now',
        lastUpdatedAt: 'Just now',
        waitingSinceHours: 0,
        documents: buildSampleDocuments(role as any).map((d) => ({ ...d, status: 'Not uploaded', versions: [] })),
        findings: [],
        reviewLanes: {},
        history: [
          {
            id: `H-${Date.now()}`,
            timestamp: 'Just now',
            actor: data.registeredBy,
            actorRole: 'Admin',
            action: `${role} Registered`,
          },
        ],
      };

      this.applications.unshift(app);
    }

    const newStaff: StaffMember = {
      id,
      name: isClinical && role === 'Doctor' && !data.name.startsWith('Dr.') ? `Dr. ${data.name}` : data.name,
      role: role as any,
      category: data.category,
      clinicalRole: data.clinicalRole,
      specialty: data.specialty,
      status: isClinical ? 'Invited' : 'Active',
      email: data.email,
      phone: data.phone,
      qualificationsComplete: !isClinical,
      qualificationsProgress: isClinical ? 0 : 100,
      region: data.region,
      joinedDate: 'Today',
      employmentArrangement: data.employmentArrangement,
      requestedScope: data.requestedScope,
      applicationId: app?.id,
      verificationStatus: isClinical ? 'DRAFT' : undefined,
      linkStatus: isClinical ? 'Sent (mock delivery)' : undefined,
      documentsAcceptedCount: 0,
      documentsTotalCount: isClinical ? 8 : undefined,
    };

    if (role === 'Doctor') {
      this.doctors.unshift(newStaff);
    } else if (role === 'Nurse') {
      this.nurses.unshift(newStaff);
    } else {
      this.operators.unshift(newStaff);
    }

    return { staff: newStaff, application: app };
  }

  getStaff(): StaffMember[] {
    return this.getStaffMembers();
  }

  private subscribers: Array<() => void> = [];

  subscribe(listener: () => void): () => void {
    this.subscribers.push(listener);
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== listener);
    };
  }

  private notify() {
    this.subscribers.forEach((fn) => fn());
  }

  registerClinicalStaff(data: {
    name: string;
    email: string;
    phone: string;
    role: StaffRole;
    employeeId: string;
    registrationNumber?: string;
    specialty?: string;
    registeredBy: string;
  }): { application: VerificationApplication; staffMember: StaffMember; link: VerificationLink } {
    const result = this.addStaffMember({
      name: data.name,
      category: 'Doctor',
      clinicalRole: data.role as any,
      phone: data.phone,
      email: data.email,
      specialty: data.specialty,
      region: 'Bengaluru Metropolitan',
      registeredBy: data.registeredBy,
    });

    if (result.staff) {
      result.staff.employeeId = data.employeeId;
      result.staff.registrationNumber = data.registrationNumber;
      result.staff.acceptedDocsCount = 0;
      result.staff.totalDocsCount = 8;
    }

    if (result.application) {
      result.application.linkToken = result.application.link.token;
    }

    this.notify();

    return {
      application: result.application!,
      staffMember: result.staff,
      link: result.application!.link,
    };
  }

  registerOperator(data: {
    name: string;
    email: string;
    phone: string;
    employeeId: string;
    shift?: string;
    languages?: string;
  }): StaffMember {
    const result = this.addStaffMember({
      name: data.name,
      category: 'Operator',
      phone: data.phone,
      email: data.email,
      region: 'Central Dispatch Desk',
      registeredBy: 'Admin A',
    });

    if (result.staff) {
      result.staff.employeeId = data.employeeId;
      result.staff.shift = data.shift;
    }

    this.notify();

    return result.staff;
  }

  getExpiringDocuments(days = 30) {
    return [
      {
        id: 'exp-1',
        label: 'Fitness Certificate',
        documentTitle: 'Certificate of Fitness (Rule 62)',
        targetName: 'AMB-016 (KA-03-HA-9081)',
        targetRef: 'AMB-016',
        subjectName: 'AMB-016',
        subjectId: 'AMB-016',
        expiryDate: '06 Nov 2026',
        daysLeft: 7,
        daysRemaining: 7,
        isExpired: false,
      },
      {
        id: 'exp-2',
        label: 'Commercial Driving Licence',
        documentTitle: 'Commercial Driving Licence (LMV-TR)',
        targetName: 'Ravi Kumar (DRV-00107)',
        targetRef: 'DRV-00107',
        subjectName: 'Ravi Kumar',
        subjectId: 'DRV-00107',
        expiryDate: '10 Nov 2026',
        daysLeft: 11,
        daysRemaining: 11,
        isExpired: false,
      },
      {
        id: 'exp-3',
        label: 'Medical Fitness Certificate',
        documentTitle: 'Annual Medical Fitness Form 1A',
        targetName: 'Karthik Raja (DRV-00104)',
        targetRef: 'DRV-00104',
        subjectName: 'Karthik Raja',
        subjectId: 'DRV-00104',
        expiryDate: '14 Nov 2026',
        daysLeft: 15,
        daysRemaining: 15,
        isExpired: false,
      },
      {
        id: 'exp-4',
        label: 'Motor Vehicle Insurance',
        documentTitle: 'Comprehensive Commercial Insurance',
        targetName: 'AMB-020 (KA-05-MK-2041)',
        targetRef: 'AMB-020',
        subjectName: 'AMB-020',
        subjectId: 'AMB-020',
        expiryDate: '22 Nov 2026',
        daysLeft: 23,
        daysRemaining: 23,
        isExpired: false,
      },
      {
        id: 'exp-5',
        label: 'State Nursing Council Renewal',
        documentTitle: 'KSNC Registration Renewal',
        targetName: 'Rekha Patil (STF-302)',
        targetRef: 'STF-302',
        subjectName: 'Rekha Patil',
        subjectId: 'STF-302',
        expiryDate: '28 Nov 2026',
        daysLeft: 29,
        daysRemaining: 29,
        isExpired: false,
      },
    ];
  }

  toggleClinicalOversightLead(staffId: string, actor: string): boolean {
    const doc = this.doctors.find((d) => d.id === staffId);
    if (!doc) return false;
    doc.isClinicalOversightLead = !doc.isClinicalOversightLead;
    this.notify();
    return true;
  }
}

export const verificationStore = new VerificationStoreService();
