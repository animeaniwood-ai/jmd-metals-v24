import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Lock, Mail, User, Phone, CheckCircle, AlertCircle, ArrowRight, Shield } from 'lucide-react';
import { useMetal } from '../../context/MetalContext';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    authModalView,
    setAuthModalView,
    signIn,
    signUp,
    resetPassword,
  } = useMetal();

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Status & Feedback
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setPhone('');
    setAgreeTerms(false);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleClose = () => {
    resetForm();
    setAuthModalOpen(false);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setLoading(true);
    const res = await signIn(email.trim(), password);
    setLoading(false);

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      handleClose();
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full legal name.');
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Please enter your mobile phone number.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setErrorMessage('You must agree to the JMD Terms of Service and Privacy Policy to create an account.');
      return;
    }

    setLoading(true);
    const res = await signUp({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });
    setLoading(false);

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      setSuccessMessage('Account created successfully! Please complete your onboarding.');
      setTimeout(() => {
        handleClose();
      }, 1500);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim()) {
      setErrorMessage('Please enter your registered email address.');
      return;
    }

    setLoading(true);
    const res = await resetPassword(email.trim());
    setLoading(false);

    if (res.error) {
      setErrorMessage(res.error);
    } else {
      setSuccessMessage('Password reset link sent to your email. Please check your inbox.');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-md bg-[#FAF7F2] border border-[#E5D7C5] rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Header Banner */}
          <div className="p-6 bg-gradient-to-br from-[#2A201A] to-[#1F1713] text-white relative">
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-[#C8BCAC] hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#B87333] to-[#8C5120] flex items-center justify-center text-white font-black text-sm shadow-md">
                JMD
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">JMD METALS</h3>
                <p className="text-[11px] text-[#D9A066] font-medium">Production Trading Workstation</p>
              </div>
            </div>

            <p className="text-xs text-[#A8988B] mt-2 leading-relaxed">
              {authModalView === 'sign_in' && 'Sign in to access your secure trading account, positions, and live quotes.'}
              {authModalView === 'sign_up' && 'Create your verified account for paper and live metal exchange trading.'}
              {authModalView === 'forgot_password' && 'Enter your email to receive secure password reset instructions.'}
            </p>
          </div>

          {/* Body Content */}
          <div className="p-6 space-y-4">
            {/* Feedback Alerts */}
            {errorMessage && (
              <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-xl flex items-start gap-2.5 text-[#DC2626] text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-[#E8F5E9] border border-[#C8E6C9] rounded-xl flex items-start gap-2.5 text-[#2E7D32] text-xs">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-semibold">{successMessage}</span>
              </div>
            )}

            {/* 1. SIGN IN FORM */}
            {authModalView === 'sign_in' && (
              <form onSubmit={handleSignIn} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="trader@jmdmetals.com"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-sm font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage(null);
                        setAuthModalView('forgot_password');
                      }}
                      className="text-[11px] font-bold text-[#8C5120] hover:text-[#B87333] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-sm font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333] transition-all"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-[#B87333] to-[#8C5120] hover:from-[#A5632A] hover:to-[#7A4418] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Authenticating...' : 'Sign In to Workstation'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-3 border-t border-[#E5D7C5] text-center">
                  <p className="text-xs text-[#7A6A5C]">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage(null);
                        setAuthModalView('sign_up');
                      }}
                      className="font-bold text-[#8C5120] hover:text-[#B87333] hover:underline"
                    >
                      Create JMD Account
                    </button>
                  </p>
                </div>
              </form>
            )}

            {/* 2. SIGN UP FORM */}
            {authModalView === 'sign_up' && (
              <form onSubmit={handleSignUp} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                    Full Legal Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Arjun Mehta"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="arjun@email.com"
                        className="w-full pl-8 pr-2 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-8 pr-2 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333]"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className="w-full pl-8 pr-2 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-8 pr-2 py-2 bg-white border border-[#E5D7C5] rounded-xl text-xs font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333]"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Terms Agreement */}
                <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded border-[#E5D7C5] text-[#B87333] focus:ring-[#B87333]"
                  />
                  <span className="text-[11px] text-[#5C4E43] leading-snug">
                    I agree to the <strong>JMD Terms of Service</strong> and <strong>Privacy Policy</strong>.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading || !agreeTerms}
                  className="w-full py-2.5 bg-gradient-to-r from-[#B87333] to-[#8C5120] hover:from-[#A5632A] hover:to-[#7A4418] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {loading ? 'Creating Account...' : 'Register Account'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-2 border-t border-[#E5D7C5] text-center">
                  <p className="text-xs text-[#7A6A5C]">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage(null);
                        setAuthModalView('sign_in');
                      }}
                      className="font-bold text-[#8C5120] hover:text-[#B87333] hover:underline"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              </form>
            )}

            {/* 3. FORGOT PASSWORD FORM */}
            {authModalView === 'forgot_password' && (
              <form onSubmit={handleForgotPassword} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#5C4E43] uppercase tracking-wider mb-1">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="trader@jmdmetals.com"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#E5D7C5] rounded-xl text-sm font-medium text-[#2A201A] focus:outline-hidden focus:border-[#B87333]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-[#B87333] to-[#8C5120] hover:from-[#A5632A] hover:to-[#7A4418] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Sending Instructions...' : 'Send Reset Link'}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-3 border-t border-[#E5D7C5] text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setAuthModalView('sign_in');
                    }}
                    className="text-xs font-bold text-[#8C5120] hover:text-[#B87333] hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}

            {/* Security Badge */}
            <div className="flex items-center justify-center gap-2 text-[10px] text-[#8C7A6B] font-medium pt-2">
              <Shield className="w-3.5 h-3.5 text-[#B87333]" />
              <span>Row-Level Security (RLS) & 256-bit Encrypted Credentials</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
