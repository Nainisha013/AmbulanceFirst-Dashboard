// Public Verification Portal: OTP Check, Problem States, and Overview
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  Clock,
  ArrowRight,
  CheckCircle2,
  Lock,
  FileText,
  AlertCircle,
  HelpCircle,
  Camera,
  Car,
  User,
  Stethoscope,
} from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';
import { verificationStore } from '../../data/verificationStore';
import { evaluateAttempts } from '../../data/linkPolicy';
import {
  AMBULANCE_DOCUMENT_REQUIREMENTS,
  DRIVER_DOCUMENT_REQUIREMENTS,
  CLINICAL_DOCUMENT_REQUIREMENTS,
} from '../../data/requirements';

// -------------------------------------------------------------
// VER-V07: Link Problem States
// -------------------------------------------------------------
export const PortalProblemPage: React.FC<{ problemType?: string }> = ({ problemType }) => {
  const { config } = usePrototype();
  const type = problemType || config.portalLinkState;

  let title = 'Invalid Verification Link';
  let desc = 'This link is unrecognized or malformed. Please contact Ambulance First support for a new verification invitation.';
  let icon = <AlertCircle className="w-8 h-8 text-[#E11D48]" />;

  if (type === 'expired') {
    title = 'Verification Link Expired';
    desc = 'This verification invitation has expired. For patient safety and security, links remain active for 7 days. Ask Ambulance First dispatch to issue a fresh link.';
    icon = <Clock className="w-8 h-8 text-[#D97706]" />;
  } else if (type === 'revoked') {
    title = 'Verification Link Revoked';
    desc = 'This verification link is no longer active. If you were recently reassigned or requested an update, a revised link will be sent to your registered contact.';
    icon = <AlertTriangle className="w-8 h-8 text-[#DC2626]" />;
  } else if (type === 'submitted') {
    title = 'Application Already Submitted';
    desc = 'Your documents were safely received on 27 Oct 2026 at 15:45 IST. Our clinical and legal reviewers are evaluating your submission. You will be notified if corrections are needed.';
    icon = <CheckCircle2 className="w-8 h-8 text-[#16A34A]" />;
  }

  return (
    <div className="py-10 text-center space-y-5">
      <div className="w-16 h-16 rounded-full bg-white shadow-xs border border-[#ECEEF3] flex items-center justify-center mx-auto">
        {icon}
      </div>

      <div className="space-y-2">
        <h1 className="text-[20px] font-bold text-[#111827]">{title}</h1>
        <p className="text-[13px] text-[#6B7280] max-w-sm mx-auto leading-relaxed">{desc}</p>
      </div>

      <div className="pt-4 p-4 bg-white rounded-[12px] border border-[#ECEEF3] text-[12px] text-[#4B5563] space-y-1 text-left">
        <div className="font-semibold text-[#111827]">Need Assistance?</div>
        <div>Ambulance First Operations Desk: +91 80 4455 6600</div>
        <div>Hours: 24/7 Dispatch and Credentialing Support</div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// VER-V01: One-Time Passcode Screen
// -------------------------------------------------------------
export const PortalOtpPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { config, showToast } = usePrototype();

  // If prototype control overrides link state to a problem state, show it
  if (config.portalLinkState === 'expired' || config.portalLinkState === 'revoked' || config.portalLinkState === 'invalid') {
    return <PortalProblemPage problemType={config.portalLinkState} />;
  }
  if (config.portalLinkState === 'submitted') {
    return <PortalProblemPage problemType="submitted" />;
  }
  if (config.portalLinkState === 'correction') {
    return <Link to={`/verify/${token || 'tok_sample'}/corrections`} replace />;
  }

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (val: string, idx: number) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[idx] = val.slice(-1);
    setOtp(newOtp);
    setError(null);

    if (val && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasteData)) {
      const digits = pasteData.split('');
      setOtp(digits);
      inputsRef.current[5]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otp.join('');

    if (entered.length < 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    // Mock passcode: 123456
    if (entered === '123456' || entered === '000000') {
      showToast({
        type: 'success',
        title: 'Authentication Confirmed',
        message: 'Security credentials verified. Loading your submission checklist.',
      });
      navigate(`/verify/${token || 'sample'}/overview`);
    } else {
      // Gap A7: attempt limiting follows the shared link policy, not a local constant.
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      const { locked, remainingAttempts } = evaluateAttempts(nextAttempts);
      if (locked) {
        setError('Too many failed attempts. This link is locked; request a new one from dispatch.');
      } else {
        setError(
          `Incorrect code. Use prototype mock code 123456 (${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining).`
        );
      }
    }
  };

  const handleResend = () => {
    setTimer(30);
    setError(null);
    showToast({
      type: 'info',
      title: 'Code Dispatched',
      message: 'New 6-digit code sent (mock delivery). Use 123456.',
    });
  };

  return (
    <div className="py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-[#E9EFFC] text-[#1565F0] flex items-center justify-center mx-auto border border-[#BFDBFE]">
          <ShieldCheck className="w-6 h-6 stroke-[1.5]" />
        </div>
        <h1 className="text-[20px] font-bold text-[#111827]">Security Verification</h1>
        <p className="text-[13px] text-[#6B7280] max-w-xs mx-auto">
          We sent a 6-digit one-time code to <strong className="text-[#111827] font-mono">+91 ••••• •4412</strong>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-[14px] border border-[#ECEEF3] p-6 shadow-xs space-y-5">
        <div className="space-y-3">
          <label className="block text-[12px] font-semibold text-[#111827] text-center uppercase tracking-wider">
            Enter 6-Digit Code
          </label>

          <div className="flex justify-center gap-2" onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputsRef.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className="w-11 h-12 text-center text-[18px] font-bold font-mono rounded-[8px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1565F0] focus:border-transparent transition-all"
                disabled={attempts >= 3}
                autoFocus={i === 0}
              />
            ))}
          </div>

          {error && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FDE3E3] rounded-[8px] flex items-start gap-2 text-[12px] text-[#B91C1C]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Prototype Helper Box */}
          <div className="p-2.5 bg-[#F8FAFC] rounded-[8px] border border-[#ECEEF3] text-[11px] text-[#6B7280] text-center">
            <span>Prototype Mock Passcode: </span>
            <button
              type="button"
              onClick={() => setOtp(['1', '2', '3', '4', '5', '6'])}
              className="font-mono font-bold text-[#1565F0] underline ml-1 cursor-pointer"
            >
              123456 (Click to autofill)
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={attempts >= 3 || otp.join('').length < 6}
          className="w-full py-3 bg-[#111318] text-white rounded-[8px] text-[13px] font-semibold min-h-[44px] hover:bg-[#23242B] disabled:opacity-40 transition-colors shadow-xs"
        >
          Verify &amp; Continue
        </button>

        <div className="text-center pt-1">
          {timer > 0 ? (
            <span className="text-[12px] text-[#9CA3AF]">
              Resend code in <strong className="font-mono">{timer}s</strong>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="text-[12px] font-medium text-[#1565F0] hover:underline"
            >
              Resend Code via SMS
            </button>
          )}
        </div>
      </form>

      <div className="text-center text-[11px] text-[#9CA3AF]">
        Ambulance First multi-factor authentication protects patient &amp; fleet data.
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// VER-V02: Portal Checklist Overview
// -------------------------------------------------------------
export const PortalOverviewPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { config } = usePrototype();

  // Determine portal target type from prototype preview config or URL
  const portalType = (config.portalPreviewType || 'driver').toLowerCase();
  
  const portalConfigMap: Record<string, any> = {
    driver: {
      title: 'Driver Credential Verification',
      subject: 'Commercial Ambulance Driver Accreditation',
      totalSteps: 6,
      completedSteps: 2,
      estMinutes: '6–8 minutes',
      icon: <User className="w-5 h-5 text-[#1565F0]" />,
      steps: [
        { key: '1', title: 'Personal & Contact Information', status: 'done', desc: 'Pre-filled from employer record' },
        { key: '2', title: 'Driving Licence & Commercial Classes', status: 'done', desc: 'Licence number, validity, vehicle endorsements' },
        { key: '3', title: 'Badge & Medical Applicability', status: 'current', desc: 'PSV badge status & fitness certificate' },
        { key: '4', title: 'Identity & Professional Documents', status: 'pending', desc: 'Upload photo, licence both sides, appointment letter' },
        { key: '5', title: 'Training & Emergency Experience', status: 'pending', desc: 'First aid, CPR & emergency driver course' },
        { key: '6', title: 'Declarations & Electronic Signature', status: 'pending', desc: 'Regulatory and road safety affirmations' },
      ],
    },
    ambulance: {
      title: 'Ambulance Asset Verification',
      subject: 'Vehicle Registration & Equipment Compliance',
      totalSteps: 5,
      completedSteps: 1,
      estMinutes: '8–10 minutes',
      icon: <Car className="w-5 h-5 text-[#0E9F5F]" />,
      steps: [
        { key: '1', title: 'Confirm Vehicle Specifications', status: 'done', desc: 'VIN, engine number, GVW, seating & body class' },
        { key: '2', title: 'Vehicle Legal Documents', status: 'current', desc: 'RC, Insurance, Fitness, Form 22, Tax receipt' },
        { key: '3', title: 'Permit Applicability Basis', status: 'pending', desc: 'Emergency vehicle exemption or state permit' },
        { key: '4', title: 'Vehicle Photographic Evidence', status: 'pending', desc: '6 angles: front, rear, sides, interior, chassis plate' },
        { key: '5', title: 'Operating Declaration & Submit', status: 'pending', desc: 'Assigned driver confirmation statement' },
      ],
    },
    doctor: {
      title: 'Clinical Credential Verification',
      subject: 'Doctor Medical Council Accreditation',
      totalSteps: 6,
      completedSteps: 2,
      estMinutes: '7–9 minutes',
      icon: <Stethoscope className="w-5 h-5 text-[#7E22CE]" />,
      steps: [
        { key: '1', title: 'Personal & Clinical Role Details', status: 'done', desc: 'Medical specialty, department, hospital base' },
        { key: '2', title: 'State Medical Council Registration', status: 'done', desc: 'Council number, registration valid until' },
        { key: '3', title: 'Degree & Qualification Certificates', status: 'current', desc: 'MBBS, MD/DNB, specialization diplomas' },
        { key: '4', title: 'Scope of Care & Competence Evidence', status: 'pending', desc: 'Adult, Pediatric, Neonatal transport scope' },
        { key: '5', title: 'Engagement Arrangement', status: 'pending', desc: 'Employment or on-call availability statement' },
        { key: '6', title: 'Medical Practice Declarations', status: 'pending', desc: 'Adherence to clinical protocols & safety' },
      ],
    },
    nurse: {
      title: 'Nursing Credential Verification',
      subject: 'Nursing Council Registration & Scope',
      totalSteps: 6,
      completedSteps: 1,
      estMinutes: '6–8 minutes',
      icon: <Stethoscope className="w-5 h-5 text-[#DB2777]" />,
      steps: [
        { key: '1', title: 'Personal & Nursing Role Details', status: 'done', desc: 'Emergency response role & shift assignment' },
        { key: '2', title: 'Nursing Council Registration', status: 'current', desc: 'State nursing council certificate & renewal date' },
        { key: '3', title: 'Nursing Qualifications', status: 'pending', desc: 'B.Sc Nursing / GNM certificates' },
        { key: '4', title: 'Life Support Certifications', status: 'pending', desc: 'BLS, ACLS, pediatric resuscitation training' },
        { key: '5', title: 'Employment Engagement', status: 'pending', desc: 'Operating provider appointment letter' },
        { key: '6', title: 'Nursing Practice Declarations', status: 'pending', desc: 'Scope boundary and regulatory affirmations' },
      ],
    },
  };

  const typeConfig = portalConfigMap[portalType] || portalConfigMap.driver;

  return (
    <div className="py-4 space-y-5">
      {/* Header Info */}
      <div className="bg-white rounded-[14px] border border-[#ECEEF3] p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center shrink-0">
            {typeConfig.icon}
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block">
              {typeConfig.title}
            </span>
            <h1 className="text-[17px] font-bold text-[#111827] mt-0.5">
              Welcome, Ravi
            </h1>
          </div>
        </div>

        <p className="text-[13px] text-[#4B5563] leading-relaxed">
          Ambulance First requires verified digital copies of your credentials before operational activation.
          Your progress saves automatically after each step.
        </p>

        {/* Progress bar */}
        <div className="pt-2 border-t border-[#ECEEF3]">
          <div className="flex items-center justify-between text-[12px] font-medium mb-1.5">
            <span className="text-[#111827]">
              Checklist Progress: {typeConfig.completedSteps} of {typeConfig.totalSteps} complete
            </span>
            <span className="text-[#1565F0] font-semibold">
              {Math.round((typeConfig.completedSteps / typeConfig.totalSteps) * 100)}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
            <div
              className="h-full bg-[#1565F0] transition-all"
              style={{ width: `${(typeConfig.completedSteps / typeConfig.totalSteps) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#6B7280] mt-1.5">
            <span>Estimated time: {typeConfig.estMinutes}</span>
            <span>Link valid for 6 more days</span>
          </div>
        </div>
      </div>

      {/* Step List */}
      <div className="space-y-2.5">
        <h2 className="text-[13px] font-semibold text-[#374151] px-1 uppercase tracking-wider">
          Verification Checklist
        </h2>

        {typeConfig.steps.map((st: any) => (
          <Link
            key={st.key}
            to={`/verify/${token || 'sample'}/step/${st.key}`}
            className="block p-4 bg-white rounded-[12px] border border-[#ECEEF3] hover:border-[#CBD5E1] transition-all shadow-xs"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {st.status === 'done' ? (
                  <div className="w-6 h-6 rounded-full bg-[#DDF3E4] text-[#15803D] flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 stroke-[2]" />
                  </div>
                ) : st.status === 'current' ? (
                  <div className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1D4ED8] flex items-center justify-center font-bold text-[12px] border border-[#93C5FD]">
                    {st.key}
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[#F3F4F6] text-[#9CA3AF] flex items-center justify-center font-medium text-[12px]">
                    {st.key}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-[#111827] truncate">
                    {st.title}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                </div>
                <p className="text-[12px] text-[#6B7280] mt-0.5">{st.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Primary Action */}
      <div className="pt-2">
        <Link
          to={`/verify/${token || 'sample'}/step/${typeConfig.completedSteps + 1}`}
          className="w-full py-3.5 bg-[#111318] text-white rounded-[10px] text-[14px] font-semibold min-h-[44px] flex items-center justify-center gap-2 hover:bg-[#23242B] transition-colors shadow-xs"
        >
          <span>Continue Verification (Step {typeConfig.completedSteps + 1})</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Privacy Notice Banner */}
      <div className="p-3 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] text-[11px] text-[#6B7280] space-y-1">
        <div className="flex items-center gap-1.5 font-medium text-[#374151]">
          <Lock className="w-3.5 h-3.5 text-[#1565F0]" />
          <span>Statutory Data Privacy &amp; Handling</span>
        </div>
        <p>
          Uploaded documents are watermarked, encrypted in storage, and reviewed exclusively by authorized credentialing officers. Unsolicited re-distribution is prohibited.
        </p>
      </div>
    </div>
  );
};
