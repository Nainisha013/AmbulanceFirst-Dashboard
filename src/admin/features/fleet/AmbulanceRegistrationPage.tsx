/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Ambulance as AmbulanceIcon,
  AlertTriangle,
  User,
  Send,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { verificationStore } from '../../data/verificationStore';
import { auditStore } from '../../data/auditStore';
import { usePrototype } from '../../lib/prototypeContext';
import { AmbulanceLevel } from '../../types';

export const AmbulanceRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const { config, showToast } = usePrototype();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Ambulance Details
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('Force Motors');
  const [model, setModel] = useState('Traveller 3350 Ambulance');
  const [baseStation, setBaseStation] = useState('Bengaluru Central Hub');
  const [level, setLevel] = useState<AmbulanceLevel>('ALS');
  const [operatingArrangement, setOperatingArrangement] = useState<'Own fleet' | 'Leased' | 'Partner-owned'>('Own fleet');

  // Step 2: Dedicated Driver Details
  const [driverName, setDriverName] = useState('');
  const [driverMobile, setDriverMobile] = useState('');
  const [licenceNumber, setLicenceNumber] = useState('');
  const [licenceExpiry, setLicenceExpiry] = useState('');
  const [employmentRelationship, setEmploymentRelationship] = useState<'Employee' | 'Contractor' | 'Other'>('Employee');
  const [duplicateDriverWarning, setDuplicateDriverWarning] = useState<string | null>(null);

  // Step 3: Result & Link Dispatch
  const [createdResult, setCreatedResult] = useState<{
    ambulanceId: string;
    driverId: string;
    applicationId: string;
    token: string;
    driverName: string;
  } | null>(null);

  const [duplicateVehicleWarning, setDuplicateVehicleWarning] = useState<string | null>(null);

  const handleRegNumberChange = (val: string) => {
    const formatted = val.toUpperCase();
    setRegistrationNumber(formatted);

    // Gap A10: uniqueness is checked against the real fleet register, not two
    // hard-coded plates. Comparison ignores spaces and hyphens.
    const normalize = (value: string) => value.replace(/\s|-/g, '').toUpperCase();
    const candidate = normalize(formatted);
    const clash = auditStore
      .getAmbulances()
      .find((amb) => normalize(amb.registrationNumber) === candidate);

    if (candidate.length > 0 && clash) {
      setDuplicateVehicleWarning(
        `Registration ${formatted} is already registered as ${clash.id} (${clash.status}). Registration numbers must be unique across the fleet.`
      );
    } else {
      setDuplicateVehicleWarning(null);
    }
  };

  const handleDriverMobileChange = (val: string) => {
    setDriverMobile(val);
    const existingDrivers = verificationStore.getDrivers();
    const found = existingDrivers.find((d) => d.mobile === val || d.name.toLowerCase() === driverName.toLowerCase());
    if (found) {
      setDuplicateDriverWarning(`Existing driver record detected: ${found.name} (${found.id}). Submitting will link this existing driver to the new ambulance.`);
    } else {
      setDuplicateDriverWarning(null);
    }
  };

  const handleFinalSubmit = () => {
    if (!registrationNumber || !driverName || !driverMobile || !licenceNumber) {
      showToast({
        type: 'warning',
        title: 'Required Fields Missing',
        message: 'Please complete all mandatory ambulance and dedicated driver fields.',
      });
      return;
    }

    const res = verificationStore.registerCombinedAmbulanceAndDriver({
      registrationNumber,
      manufacturer,
      model,
      baseStation,
      level,
      operatingArrangement,
      driverName,
      driverMobile,
      licenceNumber,
      licenceExpiry: licenceExpiry || '2029-12-31',
      employmentRelationship,
      registeredBy: config.signedInAdmin,
    });

    setCreatedResult({
      ambulanceId: res.ambulance.id,
      driverId: res.driver.id,
      applicationId: res.application.id,
      token: res.application.link.token,
      driverName: res.driver.name,
    });

    showToast({
      type: 'success',
      title: 'Combined Onboarding Created',
      message: `Created ${res.ambulance.id} linked with dedicated driver ${res.driver.name}. Verification link dispatched.`,
    });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/admin/fleet"
          className="p-1.5 text-[#6B7280] hover:text-[#111827] bg-white border border-[#ECEEF3] rounded-[8px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">
            Register Ambulance &amp; Dedicated Driver
          </h1>
          <p className="text-[12px] text-[#6B7280] mt-0.5">
            Combined onboarding wizard for new ambulance asset and linked driver verification.
          </p>
        </div>
      </div>

      {/* Wizard Steps Indicator */}
      {!createdResult && (
        <div className="grid grid-cols-3 gap-2 bg-white p-4 rounded-[12px] border border-[#ECEEF3] shadow-xs text-center text-[13px] font-medium">
          <div className={`py-2 rounded-[8px] ${step === 1 ? 'bg-[#1565F0] text-white' : 'bg-[#F3F4F6] text-[#4B5563]'}`}>
            1. Ambulance Details
          </div>
          <div className={`py-2 rounded-[8px] ${step === 2 ? 'bg-[#1565F0] text-white' : 'bg-[#F3F4F6] text-[#4B5563]'}`}>
            2. Dedicated Driver
          </div>
          <div className={`py-2 rounded-[8px] ${step === 3 ? 'bg-[#1565F0] text-white' : 'bg-[#F3F4F6] text-[#4B5563]'}`}>
            3. Review &amp; Dispatch
          </div>
        </div>
      )}

      {/* Main Form Box */}
      {!createdResult ? (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-6">
          {step === 1 && (
            <div className="space-y-4 animate-fadeIn">
              <h2 className="text-[16px] font-bold text-[#111827] flex items-center gap-2">
                <AmbulanceIcon className="w-5 h-5 text-[#1565F0]" />
                <span>Step 1: Ambulance Asset Specifications</span>
              </h2>

              {duplicateVehicleWarning && (
                <div className="p-3 bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] rounded-[8px] text-[12px] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{duplicateVehicleWarning}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Registration Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KA-01-MJ-9999"
                    value={registrationNumber}
                    onChange={(e) => handleRegNumberChange(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827] uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Ambulance Tier / Level *</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as AmbulanceLevel)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827]"
                  >
                    <option value="BLS">BLS (Basic Life Support)</option>
                    <option value="ALS">ALS (Advanced Life Support)</option>
                    <option value="ICU">ICU (Intensive Care Unit)</option>
                    <option value="NICU">NICU (Neonatal Care Unit)</option>
                    <option value="Oxygen-only">Oxygen-only Transport</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Manufacturer &amp; Model</label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Base Station / Hub</label>
                  <input
                    type="text"
                    value={baseStation}
                    onChange={(e) => setBaseStation(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#ECEEF3] flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!registrationNumber) {
                      showToast({ type: 'warning', title: 'Registration Number Required', message: 'Please enter ambulance registration number.' });
                      return;
                    }
                    setStep(2);
                  }}
                  className="px-5 py-2 bg-[#1565F0] hover:bg-[#1351D0] text-white rounded-[8px] text-[13px] font-medium shadow-sm transition-colors"
                >
                  Next: Dedicated Driver Details →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-fadeIn">
              <h2 className="text-[16px] font-bold text-[#111827] flex items-center gap-2">
                <User className="w-5 h-5 text-[#1565F0]" />
                <span>Step 2: Dedicated Driver Onboarding</span>
              </h2>
              <p className="text-[12px] text-[#6B7280]">
                Register the driver dedicated to this ambulance. The system will check for existing records to prevent duplicates.
              </p>

              {duplicateDriverWarning && (
                <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] rounded-[8px] text-[12px] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{duplicateDriverWarning}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Driver Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={driverMobile}
                    onChange={(e) => handleDriverMobileChange(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Licence Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="KA04 20180004412"
                    value={licenceNumber}
                    onChange={(e) => setLicenceNumber(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827] uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Licence Expiry</label>
                  <input
                    type="date"
                    value={licenceExpiry}
                    onChange={(e) => setLicenceExpiry(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#374151] mb-1">Employment Relationship</label>
                  <select
                    value={employmentRelationship}
                    onChange={(e) => setEmploymentRelationship(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-[#F9FAFB] border border-[#D9DDE5] rounded-[8px] text-[13px] text-[#111827]"
                  >
                    <option value="Employee">Employee</option>
                    <option value="Contractor">Contractor</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-[#ECEEF3] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!driverName || !driverMobile || !licenceNumber) {
                      showToast({ type: 'warning', title: 'Driver Details Required', message: 'Please provide driver name, mobile, and licence number.' });
                      return;
                    }
                    setStep(3);
                  }}
                  className="px-5 py-2 bg-[#1565F0] hover:bg-[#1351D0] text-white rounded-[8px] text-[13px] font-medium shadow-sm transition-colors"
                >
                  Next: Review &amp; Dispatch →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-fadeIn">
              <h2 className="text-[16px] font-bold text-[#111827] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#15803D]" />
                <span>Step 3: Review Combined Onboarding &amp; Dispatch Link</span>
              </h2>

              <div className="p-4 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] space-y-3 text-[13px]">
                <div className="font-semibold text-[#111827] border-b border-[#ECEEF3] pb-2">Ambulance Asset Summary</div>
                <div className="grid grid-cols-2 gap-2 text-[#4B5563]">
                  <div>Registration Number: <strong className="text-[#111827] font-mono">{registrationNumber}</strong></div>
                  <div>Tier / Level: <strong className="text-[#111827]">{level}</strong></div>
                  <div>Make / Model: <strong className="text-[#111827]">{model}</strong></div>
                  <div>Base Station: <strong className="text-[#111827]">{baseStation}</strong></div>
                </div>

                <div className="font-semibold text-[#111827] border-b border-[#ECEEF3] pt-2 pb-2">Dedicated Driver Summary</div>
                <div className="grid grid-cols-2 gap-2 text-[#4B5563]">
                  <div>Driver Name: <strong className="text-[#111827]">{driverName}</strong></div>
                  <div>Mobile: <strong className="text-[#111827] font-mono">{driverMobile}</strong></div>
                  <div>Licence Number: <strong className="text-[#111827] font-mono">{licenceNumber}</strong></div>
                  <div>Relationship: <strong className="text-[#111827]">{employmentRelationship}</strong></div>
                </div>
              </div>

              <div className="p-3 bg-[#EFF6FF] text-[#1E40AF] rounded-[8px] text-[12px] flex items-center gap-2">
                <FileText className="w-4 h-4 shrink-0" />
                <span>Submitting will create both records and dispatch a secure verification portal link to the driver for document uploads (RC, Fitness, Driving Licence, etc.).</span>
              </div>

              <div className="pt-4 border-t border-[#ECEEF3] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  className="px-6 py-2.5 bg-[#15803D] hover:bg-[#166534] text-white rounded-[8px] text-[13px] font-semibold shadow-sm transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Register &amp; Dispatch Verification Link</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-8 text-center space-y-5 animate-fadeIn">
          <div className="w-16 h-16 rounded-full bg-[#DDF3E4] text-[#15803D] flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-[20px] font-bold text-[#111827]">Combined Onboarding Dispatched Successfully</h2>
            <p className="text-[13px] text-[#6B7280] mt-1 max-w-md mx-auto">
              Ambulance <strong className="font-mono text-[#111827]">{createdResult.ambulanceId}</strong> and dedicated driver <strong className="text-[#111827]">{createdResult.driverName}</strong> have been registered together under application reference <strong className="font-mono text-[#1565F0]">{createdResult.applicationId}</strong>.
            </p>
          </div>

          <div className="p-4 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] max-w-md mx-auto text-left text-[12px] space-y-2">
            <div className="font-semibold text-[#111827]">Portal Token &amp; Link Simulation:</div>
            <div className="font-mono text-[#1565F0] bg-white p-2 rounded border border-[#E5E7EB] text-[11px] truncate">
              {window.location.origin}/#/verify/{createdResult.token}
            </div>
            <div className="text-[11px] text-[#6B7280]">
              Driver can use this secure link to upload vehicle documents (RC, Chassis, Insurance) and driver documents (Licence, Fitness).
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to={`/verify/${createdResult.token}`}
              target="_blank"
              className="px-4 py-2 bg-[#EFF6FF] text-[#1565F0] hover:bg-[#DBEAFE] rounded-[8px] text-[13px] font-medium flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Preview Driver Portal Link</span>
            </Link>

            <Link
              to={`/admin/verification/${createdResult.applicationId}`}
              className="px-4 py-2 bg-[#1565F0] hover:bg-[#1351D0] text-white rounded-[8px] text-[13px] font-medium shadow-sm transition-colors"
            >
              Open in Verification Workspace →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
