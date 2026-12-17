// Public Verification Portal: Step Forms, File Uploads, Review, Done & Corrections
import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  X,
  FileText,
  Camera,
  Loader2,
  Calendar,
  Lock,
  Info,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';
import {
  AMBULANCE_DOCUMENT_REQUIREMENTS,
  DRIVER_DOCUMENT_REQUIREMENTS,
  CLINICAL_DOCUMENT_REQUIREMENTS,
  DRIVER_DECLARATIONS,
  CLINICAL_DECLARATIONS,
  VEHICLE_PHOTOGRAPH_SLOTS,
} from '../../data/requirements';

// -------------------------------------------------------------
// VER-V03: Step Form Component
// -------------------------------------------------------------
export const PortalStepPage: React.FC = () => {
  const { token, stepKey } = useParams<{ token: string; stepKey: string }>();
  const navigate = useNavigate();
  const { config, showToast } = usePrototype();

  const currentStep = Number(stepKey) || 1;
  const portalType = config.portalPreviewType || 'driver';

  // Local form state for uploaded files and applicability
  const [docState, setDocState] = useState<
    Record<
      string,
      {
        fileName?: string;
        fileSizeMb?: number;
        docNumber?: string;
        issuer?: string;
        issueDate?: string;
        expiryDate?: string;
        applicability: 'Applicable' | 'Not applicable' | 'Not sure';
        explanation?: string;
        isExpiredError?: boolean;
      }
    >
  >({
    drv_licence: {
      fileName: 'licence_front_back.pdf',
      fileSizeMb: 2.4,
      docNumber: 'KA04 20180004412',
      issuer: 'RTO Bengaluru West',
      issueDate: '2018-05-12',
      expiryDate: '2028-06-15',
      applicability: 'Applicable',
    },
  });

  const [photosState, setPhotosState] = useState<Record<string, string>>({
    photo_front: 'front_registration_plate.jpg',
    photo_rear: 'rear_doors_beacons.jpg',
    photo_interior: 'patient_cabin_stretcher.jpg',
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  const handleFileUpload = (key: string, name: string) => {
    setDocState((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || { applicability: 'Applicable' }),
        fileName: name,
        fileSizeMb: 1.8,
      },
    }));
    showToast({
      type: 'info',
      title: 'File Selected',
      message: `${name} uploaded and saved to device cache.`,
    });
  };

  const handleRemoveFile = (key: string) => {
    setDocState((prev) => {
      const copy = { ...prev };
      if (copy[key]) {
        delete copy[key].fileName;
      }
      return copy;
    });
  };

  const handleApplicabilityChange = (key: string, applicability: 'Applicable' | 'Not applicable' | 'Not sure') => {
    setDocState((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || {}),
        applicability,
      },
    }));
  };

  const handleExpiryChange = (key: string, dateVal: string) => {
    const isExpired = new Date(dateVal) < new Date('2026-10-30');
    setDocState((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || { applicability: 'Applicable' }),
        expiryDate: dateVal,
        isExpiredError: isExpired,
      },
    }));
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Pre-screen validation rule:
    // 1. "Not applicable" requires explanation
    for (const [key, val] of Object.entries(docState)) {
      if (val.applicability === 'Not applicable' && (!val.explanation || val.explanation.trim().length < 5)) {
        setValidationError('When selecting "Not applicable", an explanation and supporting basis are required.');
        return;
      }
      if (val.isExpiredError) {
        setValidationError('One or more uploaded documents have expired dates. Expired documents cannot be accepted.');
        return;
      }
    }

    if (currentStep < 5) {
      navigate(`/verify/${token || 'sample'}/step/${currentStep + 1}`);
    } else {
      navigate(`/verify/${token || 'sample'}/review`);
    }
  };

  return (
    <div className="py-4 space-y-5">
      {/* Step Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF3]">
        <div className="flex items-center gap-2">
          {currentStep > 1 && (
            <button
              onClick={() => navigate(`/verify/${token || 'sample'}/step/${currentStep - 1}`)}
              className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded-md"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
              STEP {currentStep} OF 5
            </span>
            <h1 className="text-[17px] font-bold text-[#111827]">
              {currentStep === 1
                ? 'Confirm Pre-Filled Details'
                : currentStep === 2
                ? 'Upload Verified Documents'
                : currentStep === 3
                ? 'Applicability & Regulatory Claims'
                : currentStep === 4
                ? 'Photographic Evidence'
                : 'Credential Submission'}
            </h1>
          </div>
        </div>

        <span className="text-[11px] text-[#15803D] font-medium flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Autosaved</span>
        </span>
      </div>

      {validationError && (
        <div className="p-3 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[8px] flex items-start gap-2 text-[12px] text-[#B91C1C]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Form Content */}
      <form onSubmit={handleNext} className="space-y-5">
        {/* Step 1: Confirm Details */}
        {currentStep === 1 && (
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-4">
            <div className="p-3 bg-[#EEF4FF] rounded-[8px] border border-[#BFDBFE] text-[12px] text-[#1D4ED8]">
              <strong>Review Required:</strong> Please review and confirm the basic operational details entered by the fleet administrator.
            </div>

            <div className="space-y-3 text-[13px]">
              <div>
                <label className="block text-[11px] font-medium text-[#6B7280] mb-0.5">
                  Full Name / Asset Identification
                </label>
                <input
                  type="text"
                  defaultValue={portalType === 'ambulance' ? 'KA-01-MJ-9920' : 'Ravi Kumar'}
                  className="w-full p-2.5 rounded-[8px] border border-[#D9DDE5] bg-[#F9FAFB] text-[#111827] font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6B7280] mb-0.5">
                    Contact Mobile (Masked)
                  </label>
                  <input
                    type="text"
                    disabled
                    value="+91 98450 •••••"
                    className="w-full p-2.5 rounded-[8px] border border-[#E5E7EB] bg-[#F3F4F6] text-[#6B7280] font-mono text-[12px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6B7280] mb-0.5">
                    Role Category
                  </label>
                  <input
                    type="text"
                    disabled
                    value={portalType === 'ambulance' ? 'Ambulance (ALS)' : portalType === 'doctor' ? 'Clinical Doctor' : 'Commercial Driver'}
                    className="w-full p-2.5 rounded-[8px] border border-[#E5E7EB] bg-[#F3F4F6] text-[#6B7280] text-[12px]"
                  />
                </div>
              </div>

              {/* Soft warning for mismatch demonstration */}
              <div className="p-2.5 bg-[#FFFBEB] rounded-[8px] border border-[#FDE68A] text-[11px] text-[#B45309] flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  <strong>Note:</strong> Names or registration marks differing from statutory registries will route to manual reviewer inspection.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Documents Upload */}
        {currentStep === 2 && (
          <div className="space-y-3">
            <div className="p-3 bg-white rounded-[10px] border border-[#ECEEF3] text-[12px] text-[#6B7280]">
              Upload PDF, JPG, or PNG files (max 10 MB per document). Ensure certificates are clear and text is legible.
            </div>

            {(portalType === 'ambulance'
              ? AMBULANCE_DOCUMENT_REQUIREMENTS.slice(0, 4)
              : portalType === 'doctor'
              ? CLINICAL_DOCUMENT_REQUIREMENTS.slice(0, 4)
              : DRIVER_DOCUMENT_REQUIREMENTS.slice(0, 4)
            ).map((req) => {
              const state = docState[req.key] || { applicability: 'Applicable' };
              const isApplicable = state.applicability === 'Applicable';

              return (
                <div key={req.key} className="bg-white rounded-[12px] border border-[#ECEEF3] p-4 shadow-xs space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[13px] text-[#111827]">{req.label}</div>
                      <span className="text-[11px] text-[#6B7280]">{req.description}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        req.rule === 'Required' ? 'bg-[#FEF2F2] text-[#B91C1C]' : 'bg-[#F3F4F6] text-[#4B5563]'
                      }`}
                    >
                      {req.rule}
                    </span>
                  </div>

                  {/* Applicability selector */}
                  <div className="flex items-center gap-4 text-[12px]">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`app_${req.key}`}
                        checked={state.applicability === 'Applicable'}
                        onChange={() => handleApplicabilityChange(req.key, 'Applicable')}
                        className="text-[#1565F0]"
                      />
                      <span>Applicable</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`app_${req.key}`}
                        checked={state.applicability === 'Not applicable'}
                        onChange={() => handleApplicabilityChange(req.key, 'Not applicable')}
                        className="text-[#1565F0]"
                      />
                      <span>Not applicable</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`app_${req.key}`}
                        checked={state.applicability === 'Not sure'}
                        onChange={() => handleApplicabilityChange(req.key, 'Not sure')}
                        className="text-[#1565F0]"
                      />
                      <span>Not sure</span>
                    </label>
                  </div>

                  {state.applicability === 'Not applicable' && (
                    <div className="p-2.5 bg-[#F9FAFB] rounded-[8px] border border-[#ECEEF3] space-y-1">
                      <label className="block text-[11px] font-medium text-[#B91C1C]">
                        Explanation &amp; Supporting Basis (Required) *
                      </label>
                      <input
                        type="text"
                        placeholder="State statutory reason (e.g. Electric vehicle PUC exempt)"
                        value={state.explanation || ''}
                        onChange={(e) =>
                          setDocState((prev) => ({
                            ...prev,
                            [req.key]: { ...(prev[req.key] || { applicability: 'Not applicable' }), explanation: e.target.value },
                          }))
                        }
                        className="w-full p-2 text-[12px] rounded-[6px] border border-[#D9DDE5]"
                      />
                    </div>
                  )}

                  {state.applicability === 'Not sure' && (
                    <div className="p-2 bg-[#EFF6FF] rounded-[6px] text-[11px] text-[#1D4ED8]">
                      Note: Selecting "Not sure" routes this document to compliance review.
                    </div>
                  )}

                  {isApplicable && (
                    <div className="space-y-2 pt-2 border-t border-[#ECEEF3]">
                      <div className="grid grid-cols-2 gap-2 text-[12px]">
                        <div>
                          <label className="block text-[10px] text-[#6B7280]">Document Number</label>
                          <input
                            type="text"
                            placeholder="e.g. KA-04-12345"
                            defaultValue={state.docNumber || ''}
                            className="w-full p-2 rounded-[6px] border border-[#D9DDE5] text-[12px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#6B7280]">Expiry Date</label>
                          <input
                            type="date"
                            defaultValue={state.expiryDate || '2028-06-15'}
                            onChange={(e) => handleExpiryChange(req.key, e.target.value)}
                            className="w-full p-2 rounded-[6px] border border-[#D9DDE5] text-[12px]"
                          />
                        </div>
                      </div>

                      {state.isExpiredError && (
                        <div className="text-[11px] text-[#B91C1C] font-medium">
                          • Expired. This cannot be treated as valid.
                        </div>
                      )}

                      {/* File Upload Slot */}
                      {state.fileName ? (
                        <div className="p-2.5 bg-[#F8FAFC] rounded-[8px] border border-[#D1D5DB] flex items-center justify-between text-[12px]">
                          <div className="flex items-center gap-2 truncate">
                            <FileText className="w-4 h-4 text-[#1565F0] shrink-0" />
                            <span className="truncate font-medium text-[#111827]">{state.fileName}</span>
                            <span className="text-[#6B7280] text-[11px] shrink-0">({state.fileSizeMb || 1.8} MB)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(req.key)}
                            className="p-1 text-[#6B7280] hover:text-[#B91C1C]"
                            title="Remove file"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleFileUpload(req.key, `${req.key}_scanned.pdf`)}
                          className="w-full py-3 border-2 border-dashed border-[#D9DDE5] hover:border-[#2563EB] rounded-[8px] flex items-center justify-center gap-2 text-[12px] font-medium text-[#4B5563] hover:text-[#111827] transition-colors"
                        >
                          <Upload className="w-4 h-4 text-[#9CA3AF]" />
                          <span>Tap to Choose PDF / Photo</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Step 3: Permit Applicability Block */}
        {currentStep === 3 && (
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#111827]">Permit Applicability Basis</h2>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                Ambulances are not universally required to hold a commercial taxi permit under statutory emergency service exceptions.
              </p>
            </div>

            <div className="space-y-3 text-[13px]">
              <div className="space-y-2">
                <label className="flex items-start gap-2.5 p-3 rounded-[8px] border border-[#ECEEF3] hover:bg-[#F9FAFB] cursor-pointer">
                  <input type="radio" name="permit_basis" defaultChecked className="mt-0.5 text-[#1565F0]" />
                  <div>
                    <div className="font-semibold text-[#111827]">Exemption Claimed</div>
                    <div className="text-[11px] text-[#6B7280]">Operated exclusively as authorized emergency ambulance vehicle.</div>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-[8px] border border-[#ECEEF3] hover:bg-[#F9FAFB] cursor-pointer">
                  <input type="radio" name="permit_basis" className="mt-0.5 text-[#1565F0]" />
                  <div>
                    <div className="font-semibold text-[#111827]">Permit or Authorization Applicable</div>
                    <div className="text-[11px] text-[#6B7280]">Holds specific regional transport authority contract permit.</div>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-[8px] border border-[#ECEEF3] hover:bg-[#F9FAFB] cursor-pointer">
                  <input type="radio" name="permit_basis" className="mt-0.5 text-[#1565F0]" />
                  <div>
                    <div className="font-semibold text-[#111827]">Compliance Review Required</div>
                    <div className="text-[11px] text-[#6B7280]">Request platform compliance legal officer to review operating terms.</div>
                  </div>
                </label>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#374151] mb-1">
                  Basis &amp; Statutory Explanation
                </label>
                <textarea
                  rows={2}
                  defaultValue="Registered emergency medical ambulance under Karnataka Motor Vehicle Rules; emergency health service exemption claimed."
                  className="w-full p-2.5 text-[12px] rounded-[8px] border border-[#D9DDE5]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Photographic Evidence */}
        {currentStep === 4 && (
          <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#111827]">Vehicle Photographs</h2>
              <p className="text-[12px] text-[#6B7280] mt-0.5">
                All 6 angles are required. Photographs support physical verification and do not replace the RC or construction certificates.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[12px]">
              {VEHICLE_PHOTOGRAPH_SLOTS.map((slot) => {
                const isUploaded = !!photosState[slot.key];
                return (
                  <div
                    key={slot.key}
                    className={`p-3 rounded-[10px] border text-center flex flex-col items-center justify-between min-h-[120px] ${
                      isUploaded ? 'border-[#BBF7D0] bg-[#F0FDF4]' : 'border-dashed border-[#D9DDE5] bg-[#F9FAFB]'
                    }`}
                  >
                    <div className="text-[11px] font-medium text-[#111827] mb-1">{slot.label}</div>
                    {isUploaded ? (
                      <div className="text-[#15803D] text-[11px] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Uploaded</span>
                      </div>
                    ) : (
                      <Camera className="w-6 h-6 text-[#9CA3AF] my-auto" />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPhotosState((prev) => ({
                          ...prev,
                          [slot.key]: `${slot.key}_verified.jpg`,
                        }))
                      }
                      className="mt-2 px-2.5 py-1 text-[10px] font-medium bg-white border border-[#D9DDE5] rounded-[6px] hover:bg-[#F3F4F6]"
                    >
                      {isUploaded ? 'Replace' : 'Upload Photo'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation CTAs */}
        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 py-3.5 bg-[#111318] text-white rounded-[10px] text-[13px] font-semibold min-h-[44px] flex items-center justify-center gap-2 hover:bg-[#23242B] transition-colors shadow-xs"
          >
            <span>{currentStep === 4 ? 'Proceed to Review & Submit' : 'Save & Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

// -------------------------------------------------------------
// VER-V04: Review and Submit Page
// -------------------------------------------------------------
export const PortalReviewPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { config, showToast } = usePrototype();
  const portalType = config.portalPreviewType || 'driver';

  const declarations = portalType === 'doctor' || portalType === 'nurse' ? CLINICAL_DECLARATIONS : DRIVER_DECLARATIONS;

  const [checkedDeclarations, setCheckedDeclarations] = useState<Record<number, boolean>>({});
  const [typedName, setTypedName] = useState('Ravi Kumar');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allChecked = declarations.every((_, idx) => checkedDeclarations[idx]);

  const toggleCheck = (idx: number) => {
    setCheckedDeclarations((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allChecked || !typedName.trim()) {
      showToast({
        type: 'warning',
        title: 'Attestation Incomplete',
        message: 'Please review and accept all statutory declarations and type your full legal name.',
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      if (config.portalLinkState === 'network_failure') {
        navigate(`/verify/${token || 'sample'}/done`, { state: { failure: true } });
      } else {
        navigate(`/verify/${token || 'sample'}/done`, { state: { failure: false } });
      }
    }, 900);
  };

  return (
    <div className="py-4 space-y-5">
      <div className="space-y-1">
        <h1 className="text-[18px] font-bold text-[#111827]">Review &amp; Final Declarations</h1>
        <p className="text-[12px] text-[#6B7280]">
          Please review your document submissions and complete the legal attestations below.
        </p>
      </div>

      {/* Summary Box */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-3">
        <h2 className="text-[14px] font-semibold text-[#111827]">Submission Summary</h2>
        <div className="divide-y divide-[#ECEEF3] text-[12px]">
          <div className="py-2 flex items-center justify-between">
            <span className="text-[#6B7280]">Applicant Identity:</span>
            <span className="font-semibold text-[#111827]">{typedName}</span>
          </div>
          <div className="py-2 flex items-center justify-between">
            <span className="text-[#6B7280]">Documents Uploaded:</span>
            <span className="font-semibold text-[#15803D]">9 files attached</span>
          </div>
          <div className="py-2 flex items-center justify-between">
            <span className="text-[#6B7280]">Photographs Captured:</span>
            <span className="font-semibold text-[#15803D]">6 angles complete</span>
          </div>
          <div className="py-2 flex items-center justify-between">
            <span className="text-[#6B7280]">Pre-Screen Check:</span>
            <span className="font-semibold text-[#15803D]">Passed (No expired dates)</span>
          </div>
        </div>
      </div>

      {/* Declarations Checklist */}
      <form onSubmit={handleFinalSubmit} className="space-y-5">
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-4">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Regulatory &amp; Safety Declarations (All Required)
          </h2>

          <div className="space-y-3 text-[12px]">
            {declarations.map((dec, idx) => (
              <label
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-[8px] border border-[#ECEEF3] hover:bg-[#F9FAFB] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={!!checkedDeclarations[idx]}
                  onChange={() => toggleCheck(idx)}
                  className="mt-0.5 rounded text-[#1565F0] focus:ring-0"
                />
                <span className="text-[#374151] leading-relaxed">{dec}</span>
              </label>
            ))}
          </div>

          <div className="pt-3 border-t border-[#ECEEF3] space-y-3 text-[12px]">
            <div>
              <label className="block text-[11px] font-medium text-[#6B7280] mb-1">
                Type Full Legal Name as Electronic Signature *
              </label>
              <input
                type="text"
                required
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                className="w-full p-2.5 rounded-[8px] border border-[#D9DDE5] font-semibold text-[#111827]"
              />
            </div>

            <div className="text-[11px] text-[#9CA3AF]">
              Timestamp: <strong>30 Oct 2026, 15:05 IST</strong> · IP Address recorded for credential audit.
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!allChecked || isSubmitting}
          className="w-full py-3.5 bg-[#111318] text-white rounded-[10px] text-[14px] font-semibold min-h-[44px] flex items-center justify-center gap-2 hover:bg-[#23242B] disabled:opacity-40 transition-colors shadow-xs"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Transmitting Documents...</span>
            </>
          ) : (
            <>
              <span>Submit Verification Documents</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

// -------------------------------------------------------------
// VER-V05: Submitted Done Page (Success / Retry)
// -------------------------------------------------------------
export const PortalDonePage: React.FC = () => {
  const navigate = useNavigate();
  const { config } = usePrototype();

  const isFailure = config.portalLinkState === 'network_failure';

  return (
    <div className="py-8 space-y-5 text-center">
      {isFailure ? (
        <div className="bg-white rounded-[14px] border border-[#FDE3E3] p-6 shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mx-auto border border-[#FCA5A5]">
            <AlertTriangle className="w-7 h-7" />
          </div>

          <div>
            <h1 className="text-[18px] font-bold text-[#991B1B]">Not submitted yet.</h1>
            <p className="text-[13px] text-[#6B7280] mt-1.5 leading-relaxed">
              Ambulance First hasn't received your documents due to a simulated transmission timeout. Your answers and files remain safely preserved on this device.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => navigate(-1)}
              className="w-full py-3 bg-[#111318] text-white rounded-[8px] text-[13px] font-semibold min-h-[44px]"
            >
              Retry Submission
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#DDF3E4] text-[#15803D] flex items-center justify-center mx-auto border border-[#BBF7D0]">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
              SUBMISSION RECEIVED
            </span>
            <h1 className="text-[18px] font-bold text-[#111827] mt-0.5">
              Verification Received
            </h1>
            <p className="text-[12px] text-[#6B7280] mt-1">
              Your credentials have been submitted for independent verification.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] text-[12px] text-left space-y-2 font-mono">
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Application Ref:</span>
              <span className="font-bold text-[#111827]">APP-2026-00020</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Submission Time:</span>
              <span className="text-[#111827]">30 Oct 2026, 15:06 IST</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7280]">Status:</span>
              <span className="text-[#15803D] font-semibold">Under Review</span>
            </div>
          </div>

          <div className="text-[12px] text-[#4B5563] text-left space-y-1.5 pt-2 border-t border-[#ECEEF3]">
            <div className="font-semibold text-[#111827]">What happens next?</div>
            <p className="text-[11px] text-[#6B7280]">
              An independent credentialing officer will review each file. If corrections or clearer copies are required, you will receive a notification to update them via this same link.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// -------------------------------------------------------------
// VER-V06: Correction Mode
// -------------------------------------------------------------
export const PortalCorrectionPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { showToast } = usePrototype();

  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [isResubmitting, setIsResubmitting] = useState(false);

  const handleResubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile) {
      showToast({
        type: 'warning',
        title: 'New Document Required',
        message: 'Please upload the requested replacement evidence before resubmitting.',
      });
      return;
    }

    setIsResubmitting(true);
    setTimeout(() => {
      setIsResubmitting(false);
      showToast({
        type: 'success',
        title: 'Correction Resubmitted',
        message: 'Replacement evidence submitted. Application moved to RESUBMITTED queue.',
      });
      navigate(`/verify/${token || 'sample'}/done`);
    }, 800);
  };

  return (
    <div className="py-4 space-y-5">
      {/* Correction Notice Banner */}
      <div className="p-4 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[12px] space-y-1">
        <div className="flex items-center gap-2 font-semibold text-[#B91C1C] text-[14px]">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>We Need a Few Corrections</span>
        </div>
        <p className="text-[12px] text-[#7F1D1D] leading-relaxed">
          The reviewer requested revised evidence for the item below. Other approved documents remain locked.
        </p>
      </div>

      {/* Item Needing Correction Card */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-4">
        <div>
          <span className="text-[11px] font-bold text-[#B91C1C] uppercase tracking-wider block">
            OPEN CORRECTION REQUEST
          </span>
          <h2 className="text-[16px] font-semibold text-[#111827] mt-0.5">
            Commercial Driving Licence (Rear View)
          </h2>
        </div>

        <div className="p-3 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] text-[12px] space-y-2">
          <div>
            <span className="text-[#8B8E96] block text-[11px] font-medium">Reviewer Issue:</span>
            <span className="text-[#B91C1C] font-medium">
              Back side of driving licence cropped out; transport badge endorsement date illegible.
            </span>
          </div>

          <div>
            <span className="text-[#8B8E96] block text-[11px] font-medium">Evidence Needed:</span>
            <span className="text-[#111827]">
              Full uncropped color photo or scan of driving licence reverse side.
            </span>
          </div>
        </div>

        {/* Upload replacement */}
        <div className="space-y-2">
          <label className="block text-[12px] font-medium text-[#374151]">
            Upload Replacement Version (v2)
          </label>

          {uploadedFile ? (
            <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[8px] flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                <span className="font-semibold text-[#111827]">{uploadedFile}</span>
                <span className="text-[11px] text-[#15803D] font-medium">(New Version Ready)</span>
              </div>
              <button
                type="button"
                onClick={() => setUploadedFile(null)}
                className="text-[#6B7280] hover:text-[#B91C1C]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setUploadedFile('licence_reverse_clear_v2.pdf')}
              className="w-full py-4 border-2 border-dashed border-[#D9DDE5] hover:border-[#2563EB] rounded-[8px] flex flex-col items-center justify-center gap-1.5 text-[12px] font-medium text-[#4B5563]"
            >
              <Upload className="w-5 h-5 text-[#9CA3AF]" />
              <span>Tap to Choose Clear Replacement File</span>
              <span className="text-[10px] text-[#9CA3AF]">PDF, JPG or PNG up to 10 MB</span>
            </button>
          )}
        </div>
      </div>

      <button
        onClick={handleResubmit}
        disabled={!uploadedFile || isResubmitting}
        className="w-full py-3.5 bg-[#111318] text-white rounded-[10px] text-[13px] font-semibold min-h-[44px] flex items-center justify-center gap-2 hover:bg-[#23242B] disabled:opacity-40 transition-colors shadow-xs"
      >
        {isResubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Resubmitting Evidence...</span>
          </>
        ) : (
          <>
            <span>Resubmit Corrected Document</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
};
