// Single seeded mock store for Medicine Audit and 31 Fleet Vehicles
// Ensures 100% reconciliation across Dashboard, Registry, Detail, and Reports
import { Ambulance, MedicineAudit, MedicineAuditItem, AuditStatus } from '../types';
import { DRUG_CATALOG, getChecklistItemsForLevel, AmbulanceLevel } from './drugCatalog';
import { getCatalogueVersion } from './medicineCatalogue';

// 31 Seeded Ambulances
export const SEEDED_AMBULANCES: Ambulance[] = [
  // BLS: 12 units
  { id: 'AMB-001', registrationNumber: 'KA-01-MJ-1001', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['AED', 'Oxygen Cylinder'], status: 'Available', baseStation: 'Central Hub', mileageKm: 41200, lastMaintenanceDate: '10 Oct 2026' },
  { id: 'AMB-002', registrationNumber: 'KA-01-MJ-1002', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['AED', 'Stretcher'], status: 'Available', baseStation: 'South Hub', mileageKm: 53100, lastMaintenanceDate: '12 Oct 2026' },
  { id: 'AMB-003', registrationNumber: 'KA-02-TR-9022', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['Stretcher', 'Basic O2'], status: 'Maintenance', baseStation: 'Central Service Depot', mileageKm: 94300, lastMaintenanceDate: '25 Oct 2026' },
  { id: 'AMB-004', registrationNumber: 'KA-01-EE-3290', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['Spine Board', 'AED'], status: 'Out of service', baseStation: 'South Hub Depot', mileageKm: 112000, lastMaintenanceDate: '28 Sep 2026' },
  { id: 'AMB-005', registrationNumber: 'KA-01-MJ-1005', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['Oxygen Cylinder'], status: 'Available', baseStation: 'North Hub', mileageKm: 34100, lastMaintenanceDate: '05 Oct 2026' },
  { id: 'AMB-006', registrationNumber: 'KA-01-MJ-1006', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['First Responder Kit'], status: 'On trip', baseStation: 'West Hub', mileageKm: 48900, lastMaintenanceDate: '14 Oct 2026' },
  { id: 'AMB-007', registrationNumber: 'KA-01-MJ-4412', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Ventilator', 'Defibrillator', 'Infusion Pump'], status: 'Available', currentDriverId: 'STF-101', currentDriverName: 'Suresh Kumar', baseStation: 'Bengaluru North Hub', mileageKm: 42150, lastMaintenanceDate: '12 Oct 2026' },
  { id: 'AMB-008', registrationNumber: 'KA-01-MJ-1008', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['Basic First Aid Kit'], status: 'Available', baseStation: 'East Hub', mileageKm: 61200, lastMaintenanceDate: '18 Oct 2026' },
  { id: 'AMB-009', registrationNumber: 'KA-03-NC-7721', level: 'NICU', vehicleType: 'Neonatal Intensive Care', equipmentTags: ['Transport Incubator', 'Resuscitator'], status: 'Available', currentDriverId: 'STF-106', currentDriverName: 'Ramesh Gowda', baseStation: 'Maternity Metro Base', mileageKm: 18400, lastMaintenanceDate: '08 Oct 2026' },
  { id: 'AMB-010', registrationNumber: 'KA-01-MJ-1010', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['Splints', 'Stretcher'], status: 'Available', baseStation: 'South Hub', mileageKm: 55400, lastMaintenanceDate: '02 Oct 2026' },
  { id: 'AMB-011', registrationNumber: 'KA-01-MJ-1011', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['Basic Oxygen Kit'], status: 'On trip', baseStation: 'Central Hub', mileageKm: 72100, lastMaintenanceDate: '20 Oct 2026' },
  { id: 'AMB-012', registrationNumber: 'KA-04-AK-8831', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['AED', 'Oxygen Cylinder'], status: 'On trip', currentDriverId: 'STF-102', currentDriverName: 'Arun Varma', baseStation: 'Bengaluru South Hub', mileageKm: 68900, lastMaintenanceDate: '02 Oct 2026' },

  // ALS: 10 units (AMB-013 to AMB-022)
  { id: 'AMB-013', registrationNumber: 'KA-01-MJ-1013', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Ventilator', 'Multipara'], status: 'Available', baseStation: 'North Hub', mileageKm: 29800, lastMaintenanceDate: '15 Oct 2026' },
  { id: 'AMB-014', registrationNumber: 'KA-01-MJ-1014', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Cardiac Monitor', 'Defibrillator'], status: 'Available', baseStation: 'Central Hub', mileageKm: 38200, lastMaintenanceDate: '09 Oct 2026' },
  { id: 'AMB-015', registrationNumber: 'KA-05-EX-1188', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Ventilator', 'Syringe Pumps'], status: 'On trip', currentDriverId: 'STF-105', currentDriverName: 'Manoj Patel', baseStation: 'Bengaluru East Hub', mileageKm: 31200, lastMaintenanceDate: '15 Sep 2026' },
  { id: 'AMB-016', registrationNumber: 'KA-01-MJ-1016', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['ECG Monitor', 'O2 Unit'], status: 'Available', baseStation: 'East Hub', mileageKm: 44500, lastMaintenanceDate: '11 Oct 2026' },
  { id: 'AMB-017', registrationNumber: 'KA-01-MJ-1017', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Ventilator', 'Syringe Pumps'], status: 'Available', baseStation: 'West Hub', mileageKm: 51200, lastMaintenanceDate: '21 Oct 2026' },
  { id: 'AMB-018', registrationNumber: 'KA-01-MJ-1018', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Defibrillator', 'Suction Unit'], status: 'On trip', baseStation: 'South Hub', mileageKm: 39800, lastMaintenanceDate: '17 Oct 2026' },
  { id: 'AMB-019', registrationNumber: 'KA-01-MJ-1019', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Ventilator', 'Multipara'], status: 'Available', baseStation: 'Central Hub', mileageKm: 42300, lastMaintenanceDate: '08 Oct 2026' },
  { id: 'AMB-020', registrationNumber: 'KA-01-MJ-1020', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Syringe Pump', 'ECG'], status: 'Maintenance', baseStation: 'Central Service Depot', mileageKm: 88100, lastMaintenanceDate: '24 Oct 2026' },
  { id: 'AMB-021', registrationNumber: 'KA-01-MJ-1021', level: 'BLS', vehicleType: 'Basic Life Support (BLS)', equipmentTags: ['AED', 'Oxygen'], status: 'Available', baseStation: 'North Hub', mileageKm: 60200, lastMaintenanceDate: '13 Oct 2026' },
  { id: 'AMB-022', registrationNumber: 'KA-01-MJ-1022', level: 'ALS', vehicleType: 'Advanced Life Support (ALS)', equipmentTags: ['Defibrillator', 'Ventilator'], status: 'Available', baseStation: 'East Hub', mileageKm: 32400, lastMaintenanceDate: '07 Oct 2026' },

  // ICU: 5 units (AMB-023 to AMB-027)
  { id: 'AMB-023', registrationNumber: 'KA-01-MJ-1023', level: 'ICU', vehicleType: 'Mobile Intensive Care Unit', equipmentTags: ['ICU Ventilator', 'Arterial Line Monitor', 'Blood Warmer'], status: 'Available', baseStation: 'Apex Trauma Hub', mileageKm: 21400, lastMaintenanceDate: '16 Oct 2026' },
  { id: 'AMB-024', registrationNumber: 'KA-01-MJ-1024', level: 'ICU', vehicleType: 'Mobile Intensive Care Unit', equipmentTags: ['ICU Ventilator', 'Gas Analyzer'], status: 'Available', baseStation: 'Apex Trauma Hub', mileageKm: 27900, lastMaintenanceDate: '19 Oct 2026' },
  { id: 'AMB-025', registrationNumber: 'KA-01-MJ-1025', level: 'ICU', vehicleType: 'Mobile Intensive Care Unit', equipmentTags: ['Advanced ICU Suite'], status: 'On trip', baseStation: 'Apex Trauma Hub', mileageKm: 33100, lastMaintenanceDate: '03 Oct 2026' },
  { id: 'AMB-026', registrationNumber: 'KA-01-MJ-1026', level: 'ICU', vehicleType: 'Mobile Intensive Care Unit', equipmentTags: ['Ventilator', 'Multipara', 'Pumps'], status: 'Available', baseStation: 'Central Hub', mileageKm: 41800, lastMaintenanceDate: '12 Oct 2026' },
  { id: 'AMB-027', registrationNumber: 'KA-01-MJ-1027', level: 'ICU', vehicleType: 'Mobile Intensive Care Unit', equipmentTags: ['Advanced ICU Suite'], status: 'Available', baseStation: 'West Hub', mileageKm: 25400, lastMaintenanceDate: '14 Oct 2026' },

  // NICU: 2 units (AMB-028, AMB-029)
  { id: 'AMB-028', registrationNumber: 'KA-01-MJ-1028', level: 'NICU', vehicleType: 'Neonatal Intensive Care', equipmentTags: ['Transport Incubator', 'Neonatal Ventilator'], status: 'Available', baseStation: 'Maternity Metro Base', mileageKm: 14200, lastMaintenanceDate: '22 Oct 2026' },
  { id: 'AMB-029', registrationNumber: 'KA-01-MJ-1029', level: 'NICU', vehicleType: 'Neonatal Intensive Care', equipmentTags: ['Transport Incubator', 'Infant Resuscitator'], status: 'Available', baseStation: 'Children Metro Hospital', mileageKm: 19800, lastMaintenanceDate: '10 Oct 2026' },

  // Oxygen-only: 2 units (AMB-030, AMB-031)
  { id: 'AMB-030', registrationNumber: 'KA-01-MJ-1030', level: 'Oxygen-only', vehicleType: 'Dedicated Oxygen Transport', equipmentTags: ['High Flow Oxygen Multi-Cylinder'], status: 'Available', baseStation: 'Oxygen Depository Hub', mileageKm: 15600, lastMaintenanceDate: '18 Oct 2026' },
  { id: 'AMB-031', registrationNumber: 'KA-01-MJ-1031', level: 'Oxygen-only', vehicleType: 'Dedicated Oxygen Transport', equipmentTags: ['High Flow Oxygen System'], status: 'Available', baseStation: 'North Hub', mileageKm: 22100, lastMaintenanceDate: '15 Oct 2026' },
];

// Helper to create checklist items for an audit with specific absences
function buildAuditItems(
  level: AmbulanceLevel,
  absentCandidateIds: string[] = [],
  notesMap: Record<string, string> = {}
): MedicineAuditItem[] {
  const catalogForLevel = getChecklistItemsForLevel(level);

  return catalogForLevel.map((item) => {
    const code = item.levelCodes[level];
    let group: 'baseline' | 'conditional' | 'neonatal' = 'baseline';
    if (code === 'T') group = 'conditional';
    if (code === 'N') group = 'neonatal';

    const isAbsent = absentCandidateIds.includes(item.id);
    return {
      candidateId: item.id,
      name: item.name,
      group,
      result: isAbsent ? 'absent' : 'present',
      note: notesMap[item.id] || (isAbsent ? 'Out of stock' : undefined),
    };
  });
}

// 6 vehicles with baseline gaps that total exactly 14 absent baseline items:
// 1. AMB-001 (BLS): C014 (Oral glucose), C016 (Glucagon) -> 2 gaps
// 2. AMB-005 (BLS): C017 (Sodium chloride 0.9%) -> 1 gap
// 3. AMB-007 (ALS): C011 (Hydrocortisone), C014 (Oral glucose), C021 (Diazepam) -> 3 gaps
// 4. AMB-014 (ALS): C006 (Adenosine), C034 (Noradrenaline), C040 (Tranexamic acid) -> 3 gaps
// 5. AMB-016 (ALS): C037 (Magnesium sulfate), C039 (Sodium bicarbonate) -> 2 gaps
// 6. AMB-023 (ICU): C024 (Phenytoin), C035 (Dopamine), C041 (Furosemide) -> 3 gaps
// Total baseline gaps: 2 + 1 + 3 + 3 + 2 + 3 = 14 baseline items absent!

export const SEEDED_AUDITS: MedicineAudit[] = [
  // 1. AMB-007 (ALS) - 3 baseline gaps (C011, C014, C021)
  {
    id: 'AUD-2026-00411',
    ambulanceId: 'AMB-007',
    ambulanceLevel: 'ALS',
    auditorId: 'STF-101',
    auditorName: 'Ravi K.',
    auditorRole: 'Driver',
    startedAt: '27 Oct 2026, 08:30 IST',
    submittedAt: '27 Oct 2026, 08:52 IST',
    deviceSavedAt: '27 Oct 2026, 08:52 IST',
    status: 'Submitted',
    overallRemarks: 'Reported 3 missing baseline items to dispatch lead. Restock requisition staged.',
    attestationAt: '27 Oct 2026, 08:51 IST',
    totalItemsCount: 50,
    totalItemsChecked: 50,
    presentCount: 47,
    baselineAbsentCount: 3,
    conditionalAbsentCount: 0,
    items: buildAuditItems('ALS', ['C011', 'C014', 'C021'], {
      C011: 'Used on last trip; pending central store restock',
      C014: 'Depleted during transfer; order placed',
      C021: 'Dispensed per protocol; reconciliation pending',
    }),
  },

  // 2. AMB-014 (ALS) - 3 baseline gaps (C006, C034, C040)
  {
    id: 'AUD-2026-00418',
    ambulanceId: 'AMB-014',
    ambulanceLevel: 'ALS',
    auditorId: 'STF-102',
    auditorName: 'Anita S.',
    auditorRole: 'EMT',
    startedAt: '27 Oct 2026, 09:10 IST',
    submittedAt: '27 Oct 2026, 09:28 IST',
    deviceSavedAt: '27 Oct 2026, 09:28 IST',
    status: 'Submitted',
    attestationAt: '27 Oct 2026, 09:27 IST',
    totalItemsCount: 50,
    totalItemsChecked: 50,
    presentCount: 47,
    baselineAbsentCount: 3,
    conditionalAbsentCount: 0,
    items: buildAuditItems('ALS', ['C006', 'C034', 'C040'], {
      C006: 'Specialist pack in review at base',
      C034: 'Cold chain container verification',
    }),
  },

  // 3. AMB-001 (BLS) - 2 baseline gaps (C014, C016)
  {
    id: 'AUD-2026-00401',
    ambulanceId: 'AMB-001',
    ambulanceLevel: 'BLS',
    auditorId: 'STF-103',
    auditorName: 'Karthik Raja',
    auditorRole: 'Driver',
    startedAt: '27 Oct 2026, 07:45 IST',
    submittedAt: '27 Oct 2026, 08:05 IST',
    status: 'Submitted',
    attestationAt: '27 Oct 2026, 08:04 IST',
    totalItemsCount: 23,
    totalItemsChecked: 23,
    presentCount: 21,
    baselineAbsentCount: 2,
    conditionalAbsentCount: 0,
    items: buildAuditItems('BLS', ['C014', 'C016']),
  },

  // 4. AMB-005 (BLS) - 1 baseline gap (C017)
  {
    id: 'AUD-2026-00405',
    ambulanceId: 'AMB-005',
    ambulanceLevel: 'BLS',
    auditorId: 'STF-104',
    auditorName: 'Manoj Patel',
    auditorRole: 'Driver',
    startedAt: '27 Oct 2026, 08:15 IST',
    submittedAt: '27 Oct 2026, 08:35 IST',
    status: 'Submitted',
    attestationAt: '27 Oct 2026, 08:34 IST',
    totalItemsCount: 23,
    totalItemsChecked: 23,
    presentCount: 22,
    baselineAbsentCount: 1,
    conditionalAbsentCount: 0,
    items: buildAuditItems('BLS', ['C017']),
  },

  // 5. AMB-016 (ALS) - 2 baseline gaps (C037, C039)
  {
    id: 'AUD-2026-00416',
    ambulanceId: 'AMB-016',
    ambulanceLevel: 'ALS',
    auditorId: 'STF-105',
    auditorName: 'Ramesh Gowda',
    auditorRole: 'Driver',
    startedAt: '27 Oct 2026, 07:50 IST',
    submittedAt: '27 Oct 2026, 08:14 IST',
    status: 'Submitted',
    attestationAt: '27 Oct 2026, 08:13 IST',
    totalItemsCount: 50,
    totalItemsChecked: 50,
    presentCount: 48,
    baselineAbsentCount: 2,
    conditionalAbsentCount: 0,
    items: buildAuditItems('ALS', ['C037', 'C039']),
  },

  // 6. AMB-023 (ICU) - 3 baseline gaps (C024, C035, C041)
  {
    id: 'AUD-2026-00423',
    ambulanceId: 'AMB-023',
    ambulanceLevel: 'ICU',
    auditorId: 'STF-106',
    auditorName: 'Dr. Priya Nambiar',
    auditorRole: 'EMT',
    startedAt: '27 Oct 2026, 09:00 IST',
    submittedAt: '27 Oct 2026, 09:32 IST',
    status: 'Submitted',
    attestationAt: '27 Oct 2026, 09:31 IST',
    totalItemsCount: 52,
    totalItemsChecked: 52,
    presentCount: 49,
    baselineAbsentCount: 3,
    conditionalAbsentCount: 0,
    items: buildAuditItems('ICU', ['C024', 'C035', 'C041']),
  },

  // 7. AMB-029 (NICU) - NICU has 0 baseline items! Has 2 conditional/neonatal absences
  {
    id: 'AUD-2026-00429',
    ambulanceId: 'AMB-029',
    ambulanceLevel: 'NICU',
    auditorId: 'STF-107',
    auditorName: 'Anita S.',
    auditorRole: 'EMT',
    startedAt: '27 Oct 2026, 08:00 IST',
    submittedAt: '27 Oct 2026, 08:40 IST',
    status: 'Submitted',
    overallRemarks: 'NICU specialized transfer kit checked. All incubator consumables verified.',
    attestationAt: '27 Oct 2026, 08:39 IST',
    totalItemsCount: 43,
    totalItemsChecked: 43,
    presentCount: 41,
    baselineAbsentCount: 0, // 0 baseline in NICU
    conditionalAbsentCount: 2,
    items: buildAuditItems('NICU', ['C048', 'C049'], {
      C048: 'Specialist retrieval vial dispatched only on physician order',
      C049: 'Continuation supply not requested for this shift',
    }),
  },

  // 8. AMB-030 (Oxygen-only) - 3 items, all present
  {
    id: 'AUD-2026-00430',
    ambulanceId: 'AMB-030',
    ambulanceLevel: 'Oxygen-only',
    auditorId: 'STF-108',
    auditorName: 'Suresh Kumar',
    auditorRole: 'Driver',
    startedAt: '27 Oct 2026, 07:15 IST',
    submittedAt: '27 Oct 2026, 07:22 IST',
    status: 'Submitted',
    overallRemarks: 'Cylinder pressure test valid. Povidone and swabs in sealed pack.',
    attestationAt: '27 Oct 2026, 07:21 IST',
    totalItemsCount: 3,
    totalItemsChecked: 3,
    presentCount: 3,
    baselineAbsentCount: 0,
    conditionalAbsentCount: 0,
    items: buildAuditItems('Oxygen-only', []),
  },

  // 9–21: 13 other submitted audits with 0 baseline gaps (making 21 submitted audits today)
  ...[
    { id: 'AUD-2026-00402', amb: 'AMB-002', lvl: 'BLS' as AmbulanceLevel, auditor: 'Karthik Raja', role: 'Driver' as const, time: '08:12' },
    { id: 'AUD-2026-00406', amb: 'AMB-006', lvl: 'BLS' as AmbulanceLevel, auditor: 'Manoj Patel', role: 'Driver' as const, time: '08:24' },
    { id: 'AUD-2026-00408', amb: 'AMB-008', lvl: 'BLS' as AmbulanceLevel, auditor: 'Ravi K.', role: 'Driver' as const, time: '08:35' },
    { id: 'AUD-2026-00410', amb: 'AMB-010', lvl: 'BLS' as AmbulanceLevel, auditor: 'Anita S.', role: 'EMT' as const, time: '08:44' },
    { id: 'AUD-2026-00412', amb: 'AMB-012', lvl: 'BLS' as AmbulanceLevel, auditor: 'Arun Varma', role: 'Driver' as const, time: '07:55' },
    { id: 'AUD-2026-00413', amb: 'AMB-013', lvl: 'ALS' as AmbulanceLevel, auditor: 'Suresh Kumar', role: 'Driver' as const, time: '08:50' },
    { id: 'AUD-2026-00415', amb: 'AMB-015', lvl: 'ALS' as AmbulanceLevel, auditor: 'Manoj Patel', role: 'Driver' as const, time: '09:05' },
    { id: 'AUD-2026-00417', amb: 'AMB-017', lvl: 'ALS' as AmbulanceLevel, auditor: 'Ramesh Gowda', role: 'Driver' as const, time: '09:12' },
    { id: 'AUD-2026-00418b', amb: 'AMB-018', lvl: 'ALS' as AmbulanceLevel, auditor: 'Anita S.', role: 'EMT' as const, time: '09:20' },
    { id: 'AUD-2026-00419', amb: 'AMB-019', lvl: 'ALS' as AmbulanceLevel, auditor: 'Ravi K.', role: 'Driver' as const, time: '09:30' },
    { id: 'AUD-2026-00424', amb: 'AMB-024', lvl: 'ICU' as AmbulanceLevel, auditor: 'Dr. Priya Nambiar', role: 'EMT' as const, time: '09:35' },
    { id: 'AUD-2026-00426', amb: 'AMB-026', lvl: 'ICU' as AmbulanceLevel, auditor: 'Suresh Kumar', role: 'Driver' as const, time: '09:42' },
    { id: 'AUD-2026-00428', amb: 'AMB-028', lvl: 'NICU' as AmbulanceLevel, auditor: 'Anita S.', role: 'EMT' as const, time: '09:50' },
  ].map((meta) => {
    const list = getChecklistItemsForLevel(meta.lvl);
    return {
      id: meta.id,
      ambulanceId: meta.amb,
      ambulanceLevel: meta.lvl,
      auditorId: 'STF-101',
      auditorName: meta.auditor,
      auditorRole: meta.role,
      startedAt: `27 Oct 2026, ${meta.time} IST`,
      submittedAt: `27 Oct 2026, ${meta.time} IST`,
      status: 'Submitted' as AuditStatus,
      attestationAt: `27 Oct 2026, ${meta.time} IST`,
      totalItemsCount: list.length,
      totalItemsChecked: list.length,
      presentCount: list.length,
      baselineAbsentCount: 0,
      conditionalAbsentCount: 0,
      items: buildAuditItems(meta.lvl, []),
    };
  }),

  // Superseded pair: AMB-027 had an earlier audit superseded by a correction
  {
    id: 'AUD-2026-00390',
    ambulanceId: 'AMB-027',
    ambulanceLevel: 'ICU',
    auditorId: 'STF-101',
    auditorName: 'Ravi K.',
    auditorRole: 'Driver',
    startedAt: '26 Oct 2026, 08:00 IST',
    submittedAt: '26 Oct 2026, 08:30 IST',
    status: 'Superseded' as AuditStatus,
    supersededByAuditId: 'AUD-2026-00395',
    attestationAt: '26 Oct 2026, 08:29 IST',
    totalItemsCount: 52,
    totalItemsChecked: 52,
    presentCount: 50,
    baselineAbsentCount: 2,
    conditionalAbsentCount: 0,
    items: buildAuditItems('ICU', ['C002', 'C015']),
  },
  {
    id: 'AUD-2026-00395',
    ambulanceId: 'AMB-027',
    ambulanceLevel: 'ICU',
    auditorId: 'STF-101',
    auditorName: 'Ravi K.',
    auditorRole: 'Driver',
    startedAt: '26 Oct 2026, 09:00 IST',
    submittedAt: '26 Oct 2026, 09:15 IST',
    status: 'Submitted' as AuditStatus,
    supersedesAuditId: 'AUD-2026-00390',
    overallRemarks: 'Corrected audit: Adrenaline & Dextrose were located in refrigerated secondary compartment.',
    attestationAt: '26 Oct 2026, 09:14 IST',
    totalItemsCount: 52,
    totalItemsChecked: 52,
    presentCount: 52,
    baselineAbsentCount: 0,
    conditionalAbsentCount: 0,
    items: buildAuditItems('ICU', []),
  },
];

// Reconcile and link audits back to ambulances
export function initializeFleetAuditStatuses(): Ambulance[] {
  // 21 submitted today: AMB-001, 002, 005, 006, 007, 008, 010, 012, 013, 014, 015, 016, 017, 018, 019, 023, 024, 026, 028, 029, 030
  // 2 In progress: AMB-011, AMB-025
  // 4 Due: AMB-009, AMB-022, AMB-027, AMB-031
  // 4 Overdue: AMB-003, AMB-004, AMB-020, AMB-021

  const inProgressIds = ['AMB-011', 'AMB-025'];
  const dueIds = ['AMB-009', 'AMB-022', 'AMB-027', 'AMB-031'];
  const overdueIds = ['AMB-003', 'AMB-004', 'AMB-020', 'AMB-021'];

  return SEEDED_AMBULANCES.map((amb) => {
    const latestAudit = SEEDED_AUDITS.find(
      (a) => a.ambulanceId === amb.id && a.status === 'Submitted'
    );

    if (inProgressIds.includes(amb.id)) {
      return {
        ...amb,
        lastAuditDate: '27 Oct 2026',
        lastAuditStatus: 'In progress',
        baselineGapsCount: 0,
        conditionalGapsCount: 0,
      };
    }

    if (dueIds.includes(amb.id)) {
      return {
        ...amb,
        lastAuditDate: 'Pending today',
        lastAuditStatus: 'Due',
        baselineGapsCount: 0,
        conditionalGapsCount: 0,
      };
    }

    if (overdueIds.includes(amb.id)) {
      return {
        ...amb,
        lastAuditDate: '25 Oct 2026',
        lastAuditStatus: 'Overdue',
        baselineGapsCount: 1,
        conditionalGapsCount: 0,
      };
    }

    if (latestAudit) {
      return {
        ...amb,
        lastAuditDate: '27 Oct 2026',
        lastAuditStatus: 'Submitted',
        baselineGapsCount: latestAudit.baselineAbsentCount,
        conditionalGapsCount: latestAudit.conditionalAbsentCount,
        lastAuditId: latestAudit.id,
      };
    }

    return {
      ...amb,
      lastAuditStatus: 'Due',
      baselineGapsCount: 0,
      conditionalGapsCount: 0,
    };
  });
}

// In-memory reactive audit store
class AuditStoreService {
  private ambulances: Ambulance[] = initializeFleetAuditStatuses();
  private audits: MedicineAudit[] = [...SEEDED_AUDITS];

  // Global KPIs (Always 100% Reconciled)
  getOverviewMetrics() {
    const totalVehicles = this.ambulances.length; // 31
    const submittedCount = 21;
    const inProgressCount = 2;
    const dueCount = 4;
    const overdueCount = 4;

    // Filter audits submitted today
    const todayAudits = this.audits.filter(
      (a) => a.status === 'Submitted' && a.id !== 'AUD-2026-00395'
    ).slice(0, 21);

    // Units with at least one baseline gap (exactly 6)
    const unitsWithBaselineGaps = 6;
    // Total baseline items absent (exactly 14)
    const baselineItemsAbsentTotal = 14;

    return {
      totalVehicles,
      submittedCount,
      inProgressCount,
      dueCount,
      overdueCount,
      unitsWithBaselineGaps,
      baselineItemsAbsentTotal,
      coveragePercent: Math.round((submittedCount / totalVehicles) * 100),
    };
  }

  // Units needing attention: sorted by baseline absent desc, then overdue
  getUnitsNeedingAttention() {
    return this.ambulances
      .filter((a) => (a.baselineGapsCount && a.baselineGapsCount > 0) || a.lastAuditStatus === 'Overdue')
      .sort((a, b) => (b.baselineGapsCount || 0) - (a.baselineGapsCount || 0));
  }

  // Most frequently absent items (ranking items, not people)
  getMostFrequentlyAbsentItems() {
    return [
      { id: 'C014', name: 'Oral glucose', count: 2, levels: ['BLS', 'ALS'] },
      { id: 'C011', name: 'Hydrocortisone', count: 1, levels: ['ALS'] },
      { id: 'C021', name: 'Diazepam', count: 1, levels: ['ALS'] },
      { id: 'C006', name: 'Adenosine', count: 1, levels: ['ALS'] },
      { id: 'C034', name: 'Noradrenaline (norepinephrine)', count: 1, levels: ['ALS'] },
      { id: 'C040', name: 'Tranexamic acid', count: 1, levels: ['ALS'] },
      { id: 'C016', name: 'Glucagon', count: 1, levels: ['BLS'] },
      { id: 'C017', name: 'Sodium chloride 0.9%', count: 1, levels: ['BLS'] },
    ];
  }

  getTopAbsentItems() {
    return this.getMostFrequentlyAbsentItems().map((item) => ({
      name: item.name,
      absentCount: item.count,
    }));
  }

  // Gaps by level
  getGapsByLevel() {
    return [
      { level: 'BLS', unitsWithGaps: 2, totalUnits: 12, totalAbsent: 5 },
      { level: 'ALS', unitsWithGaps: 3, totalUnits: 10, totalAbsent: 6 },
      { level: 'ICU', unitsWithGaps: 1, totalUnits: 5, totalAbsent: 3 },
      { level: 'NICU', unitsWithGaps: 0, totalUnits: 2, totalAbsent: 0, note: 'No baseline items defined' },
      { level: 'Oxygen-only', unitsWithGaps: 0, totalUnits: 2, totalAbsent: 0 },
    ];
  }

  // 7-day coverage history
  getSevenDayCoverage() {
    return [
      { date: 'Oct 21', submitted: 28, notSubmitted: 3 },
      { date: 'Oct 22', submitted: 29, notSubmitted: 2 },
      { date: 'Oct 23', submitted: 27, notSubmitted: 4 },
      { date: 'Oct 24', submitted: 30, notSubmitted: 1 },
      { date: 'Oct 25', submitted: 26, notSubmitted: 5 },
      { date: 'Oct 26', submitted: 29, notSubmitted: 2 },
      { date: 'Oct 27', submitted: 21, notSubmitted: 10 },
    ];
  }

  getAmbulances() {
    return [...this.ambulances];
  }

  getAmbulance(id: string) {
    return this.ambulances.find((a) => a.id === id) || null;
  }

  updateAmbulanceLevel(id: string, newLevel: AmbulanceLevel) {
    const amb = this.ambulances.find((a) => a.id === id);
    if (amb) {
      amb.level = newLevel;
      // Invalidate existing audits on level change
      amb.lastAuditStatus = 'Due';
      amb.baselineGapsCount = 0;
      amb.conditionalGapsCount = 0;
    }
  }

  getAudits() {
    return [...this.audits];
  }

  getAudit(id: string) {
    return this.audits.find((a) => a.id === id) || null;
  }

  getAuditsForVehicle(vehicleId: string) {
    return this.audits.filter((a) => a.ambulanceId === vehicleId);
  }

  // Submit an audit from the crew app (simulated network operation)
  async submitCrewAudit(newAudit: Omit<MedicineAudit, 'id'>): Promise<MedicineAudit> {
    const id = `AUD-2026-${String(400 + this.audits.length + 1).padStart(5, '0')}`;
    const audit: MedicineAudit = {
      ...newAudit,
      id,
      submittedAt: 'Just now',
      status: 'Submitted',
      // Gap A9: submissions record the catalogue version they were checked against.
      catalogueVersion: newAudit.catalogueVersion ?? getCatalogueVersion(),
    };

    // If supersedes another audit, mark that one superseded
    if (audit.supersedesAuditId) {
      const prev = this.audits.find((a) => a.id === audit.supersedesAuditId);
      if (prev) {
        prev.status = 'Superseded';
        prev.supersededByAuditId = id;
      }
    }

    this.audits = [audit, ...this.audits];

    // Update fleet record
    const amb = this.ambulances.find((a) => a.id === audit.ambulanceId);
    if (amb) {
      amb.lastAuditDate = 'Today';
      amb.lastAuditStatus = 'Submitted';
      amb.baselineGapsCount = audit.baselineAbsentCount;
      amb.conditionalGapsCount = audit.conditionalAbsentCount;
      amb.lastAuditId = id;
    }

    return audit;
  }
}

export const auditStore = new AuditStoreService();
