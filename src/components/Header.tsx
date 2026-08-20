import React, { useState } from 'react';
import { useMetal } from '../context/MetalContext';
import { TradingModeSwitch } from './Common/TradingModeSwitch';
import {
  ShieldCheck,
  User,
  LogIn,
  LogOut,
  Sliders,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    authUser,
    userProfile,
    feedStatus,
    activeTab,
    setActiveTab,
    setAuthModalOpen,
    setAuthModalView,
    setOnboardingModalOpen,
    signOut,
  } = useMetal();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  return (
    <header className="w-full bg-white border-b border-[#E5D7C5] sticky top-0 z-30 shadow-2xs font-sans">
      <div className="max-w-[1700px] mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3">
        {/* Left Section: Logo & Status */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B87333] to-[#8C5120] flex items-center justify-center text-white font-black text-xs shadow-xs group-hover:scale-105 transition-transform">
              JMD
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm sm:text-base text-[#1F1915] tracking-tight leading-none">
                  JMD METALS
                </span>
                <span className="text-[9px] font-black uppercase tracking-wider bg-[#F5ECE0] text-[#8C5120] px-1.5 py-0.5 rounded-sm">
                  v1
                </span>
              </div>
              <span className="text-[10px] font-semibold text-[#8C7A6B] hidden sm:block leading-none mt-0.5">
                Physical & Exchange Terminal
              </span>
            </div>
          </button>

          {/* Live Feed Pill */}
          <div
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
              feedStatus === 'LIVE'
                ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]'
                : feedStatus === 'CONNECTING'
                ? 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]'
                : 'bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                feedStatus === 'LIVE'
                  ? 'bg-[#2E7D32] animate-pulse'
                  : feedStatus === 'CONNECTING'
                  ? 'bg-[#D97706] animate-pulse'
                  : 'bg-[#6B7280]'
              }`}
            />
            <span>{feedStatus === 'LIVE' ? 'SPOT FEED LIVE' : feedStatus}</span>
          </div>
        </div>

        {/* Right Section: Trading Mode Switcher + KYC + User Auth Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Trading Mode Switcher */}
          <TradingModeSwitch />

          {/* KYC Status Indicator */}
          {userProfile?.kycStatus === 'VERIFIED' ? (
            <button
              onClick={() => setOnboardingModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[11px] font-bold hover:bg-[#DCFCE7] transition-all"
              title="KYC Verified - Click to review verification details"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>KYC Verified</span>
            </button>
          ) : (
            <button
              onClick={() => setOnboardingModalOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-[11px] font-bold hover:bg-[#FEF3C7] transition-all animate-pulse"
              title="Complete KYC to unlock live broker capabilities"
            >
              <AlertCircle className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Verify KYC</span>
            </button>
          )}

          {/* Admin Telemetry Link */}
          <button
            onClick={() => setActiveTab('admin')}
            className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'admin'
                ? 'bg-[#F5ECE0] text-[#8C5120] border-[#E5D7C5]'
                : 'bg-white text-[#5C4E43] border-[#E5D7C5] hover:bg-[#FAF7F2]'
            }`}
            title="System Telemetry & Audit Log"
          >
            <Sliders className="w-3.5 h-3.5 text-[#8C5120]" />
            <span className="hidden lg:inline">System Telemetry</span>
          </button>

          {/* User Auth Profile / Login */}
          {authUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#E5D7C5] transition-all cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-[#B87333] text-white text-[10px] font-black flex items-center justify-center">
                  {authUser.fullName ? authUser.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="text-left hidden md:block">
                  <span className="block text-xs font-bold text-[#2A201A] max-w-[120px] truncate leading-tight">
                    {authUser.fullName || 'Trader'}
                  </span>
                  <span className="block text-[9px] font-mono text-[#8C7A6B] leading-tight">
                    {userProfile.clientId}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#8C7A6B]" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5D7C5] rounded-2xl shadow-xl p-2 z-50 space-y-1 font-sans">
                  <div className="px-3 py-2 border-b border-[#F5ECE0]">
                    <p className="text-xs font-bold text-[#1F1915] truncate">{authUser.fullName}</p>
                    <p className="text-[10px] font-mono text-[#8C7A6B] truncate">{authUser.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setActiveTab('profile');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#5C4E43] hover:bg-[#FAF7F2] text-left transition-all"
                  >
                    <User className="w-3.5 h-3.5 text-[#8C7A6B]" />
                    <span>Account Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setOnboardingModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#5C4E43] hover:bg-[#FAF7F2] text-left transition-all"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#8C7A6B]" />
                    <span>KYC & Verification</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setActiveTab('admin');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#5C4E43] hover:bg-[#FAF7F2] text-left transition-all"
                  >
                    <Sliders className="w-3.5 h-3.5 text-[#8C7A6B]" />
                    <span>Audit & Execution Admin</span>
                  </button>

                  <div className="border-t border-[#F5ECE0] pt-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        signOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2] text-left transition-all"
                    >
                      <LogOut className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setAuthModalView('sign_in');
                  setAuthModalOpen(true);
                }}
                className="px-3 py-1.5 text-xs font-bold text-[#5C4E43] hover:bg-[#FAF7F2] rounded-xl transition-all"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setAuthModalView('sign_up');
                  setAuthModalOpen(true);
                }}
                className="px-3 py-1.5 bg-[#B87333] hover:bg-[#8C5120] text-white text-xs font-black rounded-xl shadow-xs transition-all"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
