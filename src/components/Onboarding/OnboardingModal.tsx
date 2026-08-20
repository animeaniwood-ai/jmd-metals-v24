import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  User,
  ShieldCheck,
  Building2,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  Mail,
  Smartphone,
  Info,
} from 'lucide-react';
import { useMetal } from '../../context/MetalContext';
import { maskIdNumber } from '../../services/kyc/kycProvider';

export const OnboardingModal: React.FC = () => {
  const {
    userProfile,
    authUser,
    onboardingModalOpen,
    setOnboardingModalOpen,
    updateUserProfile,
    kycSession,
    submitKyc,
    verifyDevEmail,
    resendVerificationEmail,
    executionStatus,
  } = useMetal();

  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Personal Details
  const [fullName, setFullName] = useState(userProfile?.name || authUser?.fullName || '');
  const [dob, setDob] = useState(userProfile?.dateOfBirth || '');
  const [country, setCountry] = useState(userProfile?.country || 'India');
  const [address, setAddress] = useState(userProfile?.address || '');
  const [city, setCity] = useState(userProfile?.city || '');
  const [state, setState] = useState(userProfile?.state || '');
  const [postalCode, setPostalCode] = useState(userProfile?.postalCode || '');

  // Step 3: KYC Verification
  const [idType, setIdType] = useState<'PAN' | 'AADHAAR' | 'PASSPORT' | 'DRIVING_LICENSE'>('PAN');
  const [idNumber, setIdNumber] = useState('');
  const [kycLoading, setKycLoading] = useState(false);
  const [kycError, setKycError] = useState<string | null>(null);

  // Step 5: Risk Disclosure
  const [acknowledgedRisk, setAcknowledgedRisk] = useState(false);

  if (!onboardingModalOpen) return null;

  const isEmailVerified = Boolean(authUser?.emailVerified);
  const isProfileComplete = Boolean(
    fullName.trim() &&
    city.trim() &&
    postalCode.trim()
  );
  const isKycVerified = kycSession?.status === 'VERIFIED';
  const isLiveTradingActive = executionStatus.live.isConnected && userProfile.accountStatus === 'ACTIVE';

  const derivedOnboardingStatus: 'VERIFIED' | 'IN_PROGRESS' | 'PENDING' | 'INCOMPLETE' =
    isEmailVerified && isProfileComplete && isKycVerified && isLiveTradingActive
      ? 'VERIFIED'
      : isEmailVerified && isProfileComplete
      ? 'PENDING'
      : 'INCOMPLETE';

  const derivedAccountStatus = isLiveTradingActive ? 'ACTIVE' : 'ACTIVE_PAPER_ONLY';

  const handleNextStep = async () => {
    if (currentStep === 1) {
      if (!fullName.trim() || !city.trim() || !postalCode.trim()) {
        return;
      }
      await updateUserProfile({
        fullName,
        dateOfBirth: dob,
        country,
        address,
        city,
        state,
        postalCode,
        onboardingStatus: 'IN_PROGRESS',
      });
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setKycError(null);
      if (!idNumber.trim()) {
        setKycError('Please enter your document ID number.');
        return;
      }
      setKycLoading(true);
      const res = await submitKyc({
        idType,
        idNumber: idNumber.trim(),
        fullName: fullName || userProfile?.fullName || 'Trader',
        dateOfBirth: dob,
      });
      setKycLoading(false);
      if (!res.success) {
        setKycError(res.message || 'KYC Verification failed');
        return;
      }
      setCurrentStep(4);
    } else if (currentStep === 4) {
      setCurrentStep(5);
    } else if (currentStep === 5) {
      await updateUserProfile({
        onboardingStatus: derivedOnboardingStatus,
        accountStatus: derivedAccountStatus,
      });
      setOnboardingModalOpen(false);
    }
  };

  const steps = [
    { num: 1, label: 'Personal', icon: User },
    { num: 2, label: 'Contact', icon: FileCheck2 },
    { num: 3, label: 'KYC', icon: ShieldCheck },
    { num: 4, label: 'Broker', icon: Building2 },
    { num: 5, label: 'Review', icon: CheckCircle2 },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl bg-[#FAF7F2] border border-[#E5D7C5] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-6 bg-gradient-to-br from-[#2A201A] to-[#1A1410] text-white shrink-0">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B87333] to-[#8C5120] flex items-center justify-center font-black text-sm">
                  JMD
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">Onboarding &amp; Regulatory Setup</h3>
                  <p className="text-[11px] text-[#D9A066]">Step {currentStep} of 5</p>
                </div>
              </div>
              <button
                onClick={() => setOnboardingModalOpen(false)}
                className="p-1.5 text-[#C8BCAC] hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stepper Wizard Indicator */}
            <div className="grid grid-cols-5 gap-2 pt-2">
              {steps.map((step) => {
                const Icon = step.icon;
                const isCurrent = currentStep === step.num;
                const isDone = currentStep > step.num;
                return (
                  <div key={step.num} className="flex flex-col items-center">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isDone
                          ? 'bg-[#2E7D32] text-white'
                          : isCurrent
                          ? 'bg-[#B87333] text-white ring-2 ring-[#B87333]/40'
                          : 'bg-white/10 text-[#A8988B]'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                    </div>
                    <span
                      className={`text-[10px] mt-1 font-bold ${
                        isCurrent ? 'text-[#D9A066]' : isDone ? 'text-[#81C784]' : 'text-[#8C7A6B]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form Content Area */}
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {/* STEP 1: PERSONAL DETAILS */}
            {currentStep === 1 && (
              <div className="space-y-3.5">
                <div className="border-b border-[#E5D7C5] pb-2">
                  <h4 className="text-sm font-black text-[#2A201A]">Legal Identity Information</h4>
                  <p className="text-xs text-[#7A6A5C]">
                    Provide your details matching your government tax and identification records.
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                    Full Legal Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      Country of Residence
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                    Residential Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street Address, Building / Unit"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Mumbai"
                      className="w-full px-3 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="e.g. Maharashtra"
                      className="w-full px-3 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      PIN / Postal Code
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="400001"
                      className="w-full px-3 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: CONTACT VERIFICATION */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="border-b border-[#E5D7C5] pb-2">
                  <h4 className="text-sm font-black text-[#2A201A]">Contact Channel Verification</h4>
                  <p className="text-xs text-[#7A6A5C]">
                    Authoritative authentication verification via Supabase Auth and communications provider.
                  </p>
                </div>

                {/* Email Verification Box */}
                <div className="p-4 bg-white border border-[#E5D7C5] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-[#B87333]" />
                      <div>
                        <p className="text-xs font-bold text-[#2A201A]">Email Address</p>
                        <p className="text-[11px] text-[#7A6A5C]">{authUser?.email || userProfile?.email || 'trader@jmdmetals.com'}</p>
                      </div>
                    </div>
                    {isEmailVerified ? (
                      <span className="px-2.5 py-1 bg-[#E8F5E9] text-[#2E7D32] text-[10px] font-black rounded-full uppercase">
                        ✓ Verified via Supabase
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-[#FEF3C7] text-[#D97706] text-[10px] font-black rounded-full uppercase">
                        Pending Confirmation
                      </span>
                    )}
                  </div>

                  {!isEmailVerified ? (
                    <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl text-[11px] text-[#92400E] space-y-2">
                      <div className="flex items-start gap-2">
                        <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          Supabase Auth confirmation link dispatched to your inbox. Please click the link received in your email to confirm your address.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={resendVerificationEmail}
                          className="px-3 py-1.5 bg-[#B87333] hover:bg-[#A5632A] text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          Resend Confirmation Link
                        </button>
                        {!import.meta.env.PROD && (
                          <button
                            type="button"
                            onClick={verifyDevEmail}
                            className="px-3 py-1.5 bg-[#2E7D32] hover:bg-[#256628] text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            [Dev Sandbox] Mark Email Verified
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#2E7D32] bg-[#E8F5E9]/50 p-2.5 rounded-xl">
                      ✓ Email address is confirmed with Supabase authentication.
                    </p>
                  )}
                </div>

                {/* Mobile Phone Verification Box */}
                <div className="p-4 bg-white border border-[#E5D7C5] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Smartphone className="w-4 h-4 text-[#8C7A6B]" />
                      <div>
                        <p className="text-xs font-bold text-[#2A201A]">Mobile Phone Number</p>
                        <p className="text-[11px] text-[#7A6A5C]">{authUser?.phone || userProfile?.phone || '+91 (Not Provided)'}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-[#F3F4F6] text-[#6B7280] text-[10px] font-black rounded-full uppercase">
                      PHONE VERIFICATION NOT CONFIGURED
                    </span>
                  </div>
                  <div className="p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-[11px] text-[#4B5563]">
                    SMS / OTP delivery gateway is not configured in this environment. Mobile phone verification is bypassed for regulatory testing.
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: KYC VERIFICATION */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="border-b border-[#E5D7C5] pb-2">
                  <h4 className="text-sm font-black text-[#2A201A]">Regulatory KYC Verification</h4>
                  <p className="text-xs text-[#7A6A5C]">
                    National identification verification via accredited regulatory adapter.
                  </p>
                </div>

                {kycError && (
                  <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-xl flex items-center gap-2 text-[#DC2626] text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{kycError}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      Identity Document Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['PAN', 'AADHAAR', 'PASSPORT'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setIdType(type)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                            idType === type
                              ? 'bg-[#B87333] text-white border-[#B87333] shadow-xs'
                              : 'bg-white text-[#5C4E43] border-[#E5D7C5] hover:bg-[#F3EDE2]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      {idType} Document Number
                    </label>
                    <input
                      type="text"
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value.toUpperCase())}
                      placeholder={idType === 'PAN' ? 'ABCDE1234F' : '1234 5678 9012'}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-xs font-mono font-bold text-[#2A201A] uppercase tracking-wider"
                      required
                    />
                    <p className="text-[10px] text-[#8C7A6B] mt-1">
                      Masked representation: <span className="font-mono font-bold text-[#B87333]">{maskIdNumber(idType, idNumber)}</span>
                    </p>
                  </div>

                  <div className="p-3 bg-[#EBF5FB] border border-[#D4E6F1] rounded-xl flex items-start gap-2.5 text-[#1B4F72] text-xs">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#2980B9]" />
                    <div>
                      <p className="font-bold">Identity Integrity Policy</p>
                      <p className="text-[11px] leading-relaxed text-[#2C3E50]">
                        JMD METALS hashes and tokens all identification credentials. Real KYC status is validated via government DigiLocker/UIDAI or accredited live KYC gateway.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: BROKER & TRADING ACCOUNT */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="border-b border-[#E5D7C5] pb-2">
                  <h4 className="text-sm font-black text-[#2A201A]">Execution &amp; Clearing Provider</h4>
                  <p className="text-xs text-[#7A6A5C]">
                    Review connected execution environments for order routing.
                  </p>
                </div>

                {/* Paper Trading Account */}
                <div className="p-4 bg-white border border-[#C8E6C9] rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#2E7D32]" />
                      <h5 className="text-xs font-black text-[#2A201A]">JMD Paper Trading Sandbox</h5>
                    </div>
                    <span className="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] text-[10px] font-black rounded-full uppercase">
                      Active
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C4E43]">
                    Sandbox ledger provisioned with ₹10,00,000 virtual capital. Connected to live market ticks and limit order matching engine.
                  </p>
                </div>

                {/* Live Execution Partner */}
                <div className="p-4 bg-white border border-[#E5D7C5] rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          executionStatus.live.isConnected ? 'bg-[#2E7D32]' : 'bg-[#D97706]'
                        }`}
                      />
                      <h5 className="text-xs font-black text-[#2A201A]">
                        Live Broker Adapter: {executionStatus.live.providerName}
                      </h5>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-black rounded-full uppercase ${
                        executionStatus.live.isConnected
                          ? 'bg-[#E8F5E9] text-[#2E7D32]'
                          : 'bg-[#FEF3C7] text-[#D97706]'
                      }`}
                    >
                      {executionStatus.live.isConnected ? 'Connected' : 'LIVE TRADING = NOT AVAILABLE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C4E43] leading-relaxed">
                    {executionStatus.live.message}
                  </p>
                </div>
              </div>
            )}

            {/* STEP 5: REVIEW & RISK DISCLOSURE */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <div className="border-b border-[#E5D7C5] pb-2">
                  <h4 className="text-sm font-black text-[#2A201A]">Account Setup Review</h4>
                  <p className="text-xs text-[#7A6A5C]">
                    Review your account configuration and mandatory commodity market disclosures before proceeding.
                  </p>
                </div>

                <div className="p-4 bg-white border border-[#E5D7C5] rounded-2xl space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <span className="text-[#8C7A6B]">Account Holder:</span>
                      <p className="font-bold text-[#2A201A]">{fullName || userProfile?.fullName || 'Registered User'}</p>
                    </div>
                    <div>
                      <span className="text-[#8C7A6B]">Email Status:</span>
                      <p className={`font-bold ${isEmailVerified ? 'text-[#2E7D32]' : 'text-[#D97706]'}`}>
                        {isEmailVerified ? 'Verified (Supabase)' : 'Pending Link Confirmation'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#8C7A6B]">KYC Compliance:</span>
                      <p className={`font-bold ${
                        !import.meta.env.PROD
                          ? 'text-[#D97706]'
                          : kycSession?.status === 'VERIFIED'
                          ? 'text-[#2E7D32]'
                          : 'text-[#DC2626]'
                      }`}>
                        {!import.meta.env.PROD
                          ? 'KYC — DEVELOPMENT SANDBOX'
                          : kycSession?.status === 'VERIFIED'
                          ? 'KYC — VERIFIED'
                          : kycSession?.status === 'PENDING'
                          ? 'KYC — PENDING VERIFICATION'
                          : 'KYC — NOT CONFIGURED'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#8C7A6B]">Onboarding Status:</span>
                      <p className={`font-bold ${
                        derivedOnboardingStatus === 'VERIFIED'
                          ? 'text-[#2E7D32]'
                          : derivedOnboardingStatus === 'PENDING'
                          ? 'text-[#D97706]'
                          : 'text-[#DC2626]'
                      }`}>
                        {derivedOnboardingStatus}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#8C7A6B]">Paper Sandbox:</span>
                      <p className="font-bold text-[#2E7D32]">Active (₹10,00,000)</p>
                    </div>
                    <div>
                      <span className="text-[#8C7A6B]">Live Trading:</span>
                      <p className="font-bold text-[#D97706]">
                        {executionStatus.live.isConnected ? 'Connected' : 'LIVE PROVIDER = REQUIRED'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl text-[11px] text-[#92400E] space-y-2">
                  <p className="font-bold">Risk &amp; Regulatory Disclosure:</p>
                  <p className="leading-relaxed">
                    Metals and commodity derivatives involve market risk. JMD METALS does not hold customer funds directly in un-segregated accounts. Live orders are routed directly to licensed broker-dealers.
                  </p>
                  <label className="flex items-center gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acknowledgedRisk}
                      onChange={(e) => setAcknowledgedRisk(e.target.checked)}
                      className="rounded border-[#FDE68A] text-[#B87333] focus:ring-[#B87333]"
                    />
                    <span className="font-bold text-[#78350F]">
                      I understand and acknowledge the commodity market risk disclosures.
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-5 bg-white border-t border-[#E5D7C5] flex items-center justify-between shrink-0">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                className="px-4 py-2 bg-[#F3EDE2] hover:bg-[#EAE0D0] text-[#5C4E43] font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={handleNextStep}
              disabled={
                (currentStep === 3 && kycLoading) ||
                (currentStep === 5 && !acknowledgedRisk)
              }
              className="px-6 py-2.5 bg-gradient-to-r from-[#B87333] to-[#8C5120] hover:from-[#A5632A] hover:to-[#7A4418] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {currentStep === 5 ? 'Complete Onboarding' : 'Continue'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
