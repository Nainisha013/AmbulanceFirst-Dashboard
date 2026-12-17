import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Stethoscope,
  Headphones,
  AlertTriangle,
  Loader2,
  FileText,
  Send,
  CheckCircle2,
  Car,
} from 'lucide-react';
import { verificationStore } from '../../data/verificationStore';
import { StaffRole } from '../../types';
import { usePrototype } from '../../lib/prototypeContext';
import { DOCTOR_REQUIREMENTS, NURSE_REQUIREMENTS } from '../../data/requirements';

export const StaffOnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { config, showToast } = usePrototype();

  // Category selection: 'clinical' (Doctor/Nurse) vs 'operator'
  const [category, setCategory] = useState<'clinical' | 'operator'>('clinical');
  const [clinicalRole, setClinicalRole] = useState<'Doctor' | 'Nurse'>('Doctor');

  // Common identity fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [employeeId, setEmployeeId] = useState('DOC-2026-009');

  // Clinical fields
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [councilBody, setCouncilBody] = useState('Karnataka Medical Council (KMC)');

  // Operator fields
  const [shift, setShift] = useState('Morning (07:00 - 15:30 IST)');
  const [languages, setLanguages] = useState('English, Kannada, Hindi');

  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync employee ID prefix
  const handleCategoryChange = (newCat: 'clinical' | 'operator') => {
    setCategory(newCat);
    if (newCat === 'clinical') {
      setEmployeeId(clinicalRole === 'Doctor' ? 'DOC-2026-009' : 'NUR-2026-007');
    } else {
      setEmployeeId('OP-2026-015');
    }
  };

  const handleClinicalRoleChange = (role: 'Doctor' | 'Nurse') => {
    setClinicalRole(role);
    setEmployeeId(role === 'Doctor' ? 'DOC-2026-009' : 'NUR-2026-007');
    setCouncilBody(
      role === 'Doctor'
        ? 'Karnataka Medical Council (KMC)'
        : 'Karnataka State Nursing Council (KSNC)'
    );
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    const existing = verificationStore.getStaff().some((s) => s.email.toLowerCase() === val.toLowerCase().trim());
    if (existing) {
      setDuplicateWarning('A staff profile with this email address already exists in the system.');
    } else {
      setDuplicateWarning(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (duplicateWarning) return;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const assignedRole: StaffRole = category === 'clinical' ? clinicalRole : 'Operator';

      if (category === 'clinical') {
        // Register Clinical Staff -> Creates Application + Verification Link
        const { application, staffMember, link } = verificationStore.registerClinicalStaff({
          name: fullName,
          email,
          phone,
          role: assignedRole,
          employeeId,
          registrationNumber,
          specialty: specialty || (assignedRole === 'Doctor' ? 'Emergency Medicine' : 'Critical Care Nursing'),
          registeredBy: config.signedInAdmin,
        });

        showToast({
          type: 'success',
          title: 'Verification Link Dispatched',
          message: `Application ${application.id} generated. Secure link sent to ${phone}.`,
        });

        navigate('/admin/staff/new/result', {
          state: {
            staffMember,
            application,
            link,
            isClinical: true,
          },
        });
      } else {
        // Register Operator -> Direct Account Invitation (No documents)
        const staffMember = verificationStore.registerOperator({
          name: fullName,
          email,
          phone,
          employeeId,
          shift,
          languages,
        });

        showToast({
          type: 'success',
          title: 'Operator Invited',
          message: `Account invitation sent to ${email}.`,
        });

        navigate('/admin/staff/new/result', {
          state: {
            staffMember,
            isClinical: false,
          },
        });
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Provisioning failed. Please retry.');
      setIsSubmitting(false);
    }
  };

  const requirements = clinicalRole === 'Doctor' ? DOCTOR_REQUIREMENTS : NURSE_REQUIREMENTS;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/admin/staff"
          className="p-1.5 text-[#6B7280] hover:text-[#111827] bg-white border border-[#ECEEF3] rounded-[8px]"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
        </Link>
        <div>
          <h1 className="text-[20px] font-semibold text-[#111827]">Add Staff Member</h1>
          <p className="text-[13px] text-[#6B7280]">
            Provision clinical staff via document verification links, or invite operational operators.
          </p>
        </div>
      </div>

      {/* Driver notice banner */}
      <div className="p-3 bg-[#F8FAFC] border border-[#ECEEF3] rounded-[10px] flex items-center justify-between text-[12px] text-[#4B5563]">
        <div className="flex items-center gap-2">
          <Car className="w-4 h-4 text-[#2563EB] stroke-[1.5]" />
          <span>Looking to onboard an ambulance driver? Drivers are registered under Fleet management.</span>
        </div>
        <Link to="/admin/fleet/drivers/new" className="text-[#2563EB] font-semibold hover:underline">
          Register Driver →
        </Link>
      </div>

      {/* Step 1: Category Selection (Doctor / Clinical vs Operator) */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs">
        <h2 className="text-[15px] font-semibold text-[#111827] mb-3">
          1. Select Category &amp; Onboarding Method
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Doctor / Clinical */}
          <button
            type="button"
            onClick={() => handleCategoryChange('clinical')}
            className={`p-4 rounded-[12px] border text-left transition-all ${
              category === 'clinical'
                ? 'border-[#2563EB] bg-[#F1F5FD] ring-2 ring-[#2563EB]/20 shadow-xs'
                : 'border-[#ECEEF3] bg-white hover:bg-[#F9FAFB]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div
                className={`w-10 h-10 rounded-[8px] flex items-center justify-center mb-3 ${
                  category === 'clinical' ? 'bg-[#2563EB] text-white' : 'bg-[#F3F4F6] text-[#4B5563]'
                }`}
              >
                <Stethoscope className="w-5 h-5 stroke-[1.5]" />
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[4px] bg-[#E9EFFC] text-[#1D4ED8]">
                Link Verification
              </span>
            </div>
            <div className="font-semibold text-[15px] text-[#111827]">Doctor / Clinical Staff</div>
            <div className="text-[12px] text-[#6B7280] mt-1">
              Doctors and nurses. Medical council registration, ACLS/BLS qualifications, and ID collected via secure mobile link.
            </div>
          </button>

          {/* Card 2: Operator */}
          <button
            type="button"
            onClick={() => handleCategoryChange('operator')}
            className={`p-4 rounded-[12px] border text-left transition-all ${
              category === 'operator'
                ? 'border-[#2563EB] bg-[#F1F5FD] ring-2 ring-[#2563EB]/20 shadow-xs'
                : 'border-[#ECEEF3] bg-white hover:bg-[#F9FAFB]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div
                className={`w-10 h-10 rounded-[8px] flex items-center justify-center mb-3 ${
                  category === 'operator' ? 'bg-[#2563EB] text-white' : 'bg-[#F3F4F6] text-[#4B5563]'
                }`}
              >
                <Headphones className="w-5 h-5 stroke-[1.5]" />
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[4px] bg-[#F3F4F6] text-[#4B5563]">
                Direct Account Invite
              </span>
            </div>
            <div className="font-semibold text-[15px] text-[#111827]">Operator</div>
            <div className="text-[12px] text-[#6B7280] mt-1">
              Booking verification, handover, quotations, and customer communication. Receives login credentials directly (no document verification).
            </div>
          </button>
        </div>
      </div>

      {/* Step 2: Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-[#ECEEF3] pb-3">
          <h2 className="text-[15px] font-semibold text-[#111827]">
            2. {category === 'clinical' ? 'Clinical Staff Credentials' : 'Operator Account Setup'}
          </h2>
          <span className="text-[12px] text-[#6B7280]">
            Logged as registering admin:{' '}
            <strong className="text-[#111827]">{config.signedInAdmin}</strong>
          </span>
        </div>

        {errorMessage && (
          <div className="p-3 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[8px] text-[13px] text-[#B91C1C]">
            {errorMessage}
          </div>
        )}

        {/* Clinical sub-role toggle */}
        {category === 'clinical' && (
          <div className="p-3.5 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3]">
            <label className="block text-[12px] font-medium text-[#374151] mb-2">
              Clinical Specialization Tier:
            </label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[#111827]">
                <input
                  type="radio"
                  name="clinicalRole"
                  value="Doctor"
                  checked={clinicalRole === 'Doctor'}
                  onChange={() => handleClinicalRoleChange('Doctor')}
                  className="text-[#2563EB] focus:ring-0"
                />
                <span>Doctor (Emergency Physician / Intensivist)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[#111827]">
                <input
                  type="radio"
                  name="clinicalRole"
                  value="Nurse"
                  checked={clinicalRole === 'Nurse'}
                  onChange={() => handleClinicalRoleChange('Nurse')}
                  className="text-[#2563EB] focus:ring-0"
                />
                <span>Nurse (Critical Care / Emergency Nurse)</span>
              </label>
            </div>
          </div>
        )}

        {/* Form fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-[13px]">
          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Full Legal Name <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={clinicalRole === 'Doctor' ? 'Dr. Vikramaditya Hegde' : 'Rekha Patil'}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Work Email Address <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              placeholder="name@ambulancefirst.org"
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {duplicateWarning && (
              <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#B91C1C]">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{duplicateWarning}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Mobile Number (SMS verification link recipient) <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98450 12345"
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111827] mb-1">
              Employee Identifier <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              required
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {/* Clinical specific fields */}
          {category === 'clinical' && (
            <>
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  {clinicalRole === 'Doctor' ? 'Medical Council Registration No.' : 'Nursing Council Reg No.'}{' '}
                  <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  placeholder={clinicalRole === 'Doctor' ? 'KMC-89124-MD' : 'KSNC-45210-RN'}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  Clinical Specialization / Focus Area
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder={clinicalRole === 'Doctor' ? 'Emergency Medicine / Trauma' : 'Critical Care'}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  Licensing / Council Authority
                </label>
                <input
                  type="text"
                  value={councilBody}
                  onChange={(e) => setCouncilBody(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </>
          )}

          {/* Operator specific fields */}
          {category === 'operator' && (
            <>
              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  Operational Shift
                </label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="Morning (07:00 - 15:30 IST)">Morning (07:00 - 15:30 IST)</option>
                  <option value="Evening (15:00 - 23:30 IST)">Evening (15:00 - 23:30 IST)</option>
                  <option value="Night (23:00 - 07:30 IST)">Night (23:00 - 07:30 IST)</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#111827] mb-1">
                  Languages Spoken (Customer Triage)
                </label>
                <input
                  type="text"
                  value={languages}
                  onChange={(e) => setLanguages(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </>
          )}
        </div>

        {/* Clinical Checklist Preview Box */}
        {category === 'clinical' && (
          <div className="p-4 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] text-[12px] space-y-2">
            <div className="font-semibold text-[#111827] flex items-center justify-between">
              <span>Required Checklist for {clinicalRole} (Dispatched via Link):</span>
              <span className="text-[#2563EB] font-medium font-mono">{requirements.length} mandatory documents</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[#4B5563]">
              {requirements.map((req) => (
                <div key={req.key} className="flex items-center gap-1.5 truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span className="truncate">{req.label}</span>
                </div>
              ))}
            </div>
            <div className="text-[11px] text-[#6B7280] pt-1">
              Recipient will receive an SMS and email with their single-use link to complete document submission.
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#ECEEF3] flex items-center justify-end gap-3">
          <Link
            to="/admin/staff"
            className="px-4 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D9DDE5] rounded-[8px] hover:bg-[#F9FAFB]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || Boolean(duplicateWarning)}
            className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-medium rounded-[8px] text-white bg-[#111318] hover:bg-[#23242B] disabled:opacity-40 shadow-xs"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <Send className="w-4 h-4 stroke-[1.5]" />
            <span>{category === 'clinical' ? 'Generate & Send Verification Link' : 'Send Account Invitation'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
