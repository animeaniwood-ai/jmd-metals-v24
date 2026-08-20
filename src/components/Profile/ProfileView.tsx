import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import {
  User,
  ShieldCheck,
  Wallet,
  Building,
  Key,
  Lock,
  Smartphone,
  Bell,
  Sliders,
  Sun,
  Moon,
  Monitor,
  FileText,
  HelpCircle,
  Info,
  LogOut,
  Edit3,
  Camera,
  CheckCircle2,
  XCircle,
  Download,
  Send,
  ChevronRight,
  ChevronDown,
  Search,
  AlertTriangle,
  Layers,
  Check,
  RefreshCw,
  Globe,
  Award,
  BookOpen,
  MessageSquare
} from 'lucide-react';

type SettingsTab =
  | 'profile'
  | 'account'
  | 'security'
  | 'preferences'
  | 'notifications'
  | 'appearance'
  | 'documents'
  | 'support'
  | 'about';

export const ProfileView: React.FC = () => {
  const {
    authUser,
    userProfile,
    updateUserProfile,
    walletBalance,
    withdrawWalletFunds,
    depositWalletFunds,
    portfolioTotalValue,
    priceAlerts,
    deletePriceAlert,
    addToast,
    signOut,
    setAuthModalOpen,
    setOnboardingModalOpen,
    tradingMode,
    executionStatus,
  } = useMetal();

  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTab>('profile');

  // Edit Profile Modal State
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editName, setEditName] = useState(userProfile.name);
  const [editEmail, setEditEmail] = useState(userProfile.email);
  const [editPhone, setEditPhone] = useState(userProfile.phone);
  const [editAvatarUrl, setEditAvatarUrl] = useState(userProfile.avatarUrl || '');

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Active Sessions
  const [sessions, setSessions] = useState([
    { id: 's1', device: 'Chrome on macOS Sonoma', ip: '103.22.140.12', location: 'Mumbai, India', isCurrent: true, lastActive: 'Active Now' },
    { id: 's2', device: 'JMD Mobile App (iPhone 15 Pro)', ip: '103.22.140.88', location: 'Mumbai, India', isCurrent: false, lastActive: '2 hours ago' },
    { id: 's3', device: 'Edge on Windows Workstation', ip: '115.240.12.9', location: 'New Delhi, India', isCurrent: false, lastActive: '3 days ago' },
  ]);

  // Support Ticket Form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Spot Trading');
  const [ticketMessage, setTicketMessage] = useState('');
  const [tickets, setTickets] = useState<{ id: string; subject: string; category: string; status: string; date: string }[]>([
    { id: 'TK-8821', subject: 'Vault Storage Certificate Request', category: 'Physical Vault', status: 'In Progress', date: '10 Aug 2026' },
  ]);

  // FAQ Search State
  const [faqSearch, setFaqSearch] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // FAQ Items
  const faqs = [
    {
      q: 'How does physical vault delivery work on JMD METALS?',
      a: 'In this V1 Paper Trading pilot, vault holdings and delivery are simulated for demonstration. Live physical redemption and custody will require connecting certified vault custodian partners.'
    },
    {
      q: 'What are the margin and settlement cycles?',
      a: 'Spot metal simulation contracts settle instantaneously into your paper portfolio with simulated mark-to-market calculations based on live reference price feeds.'
    },
    {
      q: 'How are GST and simulated exchange charges applied?',
      a: 'Simulated spot transactions model 3.0% GST and exchange clearing charges to give realistic cost estimates for educational and evaluation purposes.'
    },
    {
      q: 'How do I top up or withdraw funds from my JMD wallet?',
      a: 'This version operates entirely on paper trading funds. You can reset or top up your simulated wallet balance at any time directly in the sandbox settings.'
    }
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
      avatarUrl: editAvatarUrl
    });
    addToast('success', 'Profile Updated', 'Personal details have been saved successfully.');
    setIsEditProfileOpen(false);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      addToast('alert', 'Password Required', 'Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      addToast('alert', 'Weak Password', 'New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('alert', 'Mismatch', 'New password and confirm password do not match.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    addToast('success', 'Password Changed', 'Your security password has been updated.');
  };

  const handleLogoutOtherDevices = () => {
    setSessions(sessions.filter((s) => s.isCurrent));
    addToast('info', 'Sessions Terminated', 'Logged out from all other active devices.');
  };

  const handleToggle2FA = () => {
    const nextVal = !userProfile.twoFactorEnabled;
    updateUserProfile({ twoFactorEnabled: nextVal });
    addToast('success', nextVal ? '2FA Enabled' : '2FA Disabled', nextVal ? 'Two-Factor Authentication is now active.' : 'Two-Factor Authentication turned off.');
  };

  const handleNotificationToggle = (key: keyof typeof userProfile.notifications) => {
    const updated = {
      ...userProfile.notifications,
      [key]: !userProfile.notifications[key]
    };
    updateUserProfile({ notifications: updated });
    addToast('info', 'Preferences Saved', 'Notification settings updated.');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      addToast('alert', 'Incomplete Form', 'Please fill in both subject and message.');
      return;
    }
    const newTk = {
      id: `TK-${Date.now().toString(36).toUpperCase()}`,
      subject: ticketSubject,
      category: ticketCategory,
      status: 'Open',
      date: 'Today'
    };
    setTickets([newTk, ...tickets]);
    setTicketSubject('');
    setTicketMessage('');
    addToast('success', 'Ticket Raised', `Support ticket ${newTk.id} has been generated.`);
  };

  const navTabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'account', label: 'Account', icon: Building },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'preferences', label: 'Trading Prefs', icon: Sliders },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Sun },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'support', label: 'Support', icon: HelpCircle },
    { id: 'about', label: 'About JMD', icon: Info },
  ];

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300 pb-20 sm:pb-0 font-sans">
      {/* 1. TOP LIVE MARKET TICKER HEADER */}
      <MarketTicker />

      {/* 2. MAIN LAYOUT: SIDEBAR + SETTINGS WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Right Workstation Area */}
        <div className="flex-1 w-full min-w-0 space-y-4">
          
          {/* PROFILE SUMMARY HERO BANNER CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F4EFE6] pb-4">
              <div className="flex items-center gap-3.5">
                {/* Avatar with Initials or Photo */}
                <div className="relative group">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#B87333] via-[#8C5120] to-[#593110] text-white font-mono font-black text-lg flex items-center justify-center shadow-md overflow-hidden border border-[#D9A066]">
                    {userProfile.avatarUrl ? (
                      <img src={userProfile.avatarUrl} alt={userProfile.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{userProfile.name.split(' ').map((n) => n[0]).join('').substring(0, 3).toUpperCase()}</span>
                    )}
                  </div>
                  <button
                    onClick={() => setIsEditProfileOpen(true)}
                    className="absolute -bottom-1 -right-1 p-1 bg-white border border-[#E5D7C5] rounded-lg text-[#8C5120] hover:bg-[#FAF7F2] shadow-2xs"
                    title="Change Photo"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-lg sm:text-xl font-black text-[#1F1915] font-sans tracking-tight">
                      {userProfile.name}
                    </h1>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border flex items-center gap-1 font-mono ${
                      userProfile.kycStatus === 'VERIFIED'
                        ? 'text-[#2E7D32] bg-[#E8F5E9] border-[#C8E6C9]'
                        : 'text-[#D97706] bg-[#FFFBEB] border-[#FDE68A]'
                    }`}>
                      <ShieldCheck className="w-3 h-3" />
                      {userProfile.kycLevel}
                    </span>
                  </div>
                  <p className="text-xs text-[#7A6A5C] font-mono mt-0.5">
                    Client ID: <strong className="text-[#1F1915]">{userProfile.clientId}</strong> • {userProfile.accountType}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => setOnboardingModalOpen(true)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    userProfile.kycStatus === 'VERIFIED'
                      ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                      : 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{userProfile.kycStatus === 'VERIFIED' ? 'KYC Verified' : 'Complete KYC'}</span>
                </button>

                <button
                  onClick={() => setIsEditProfileOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F5ECE0] border border-[#E5D7C5] text-xs font-bold text-[#8C5120] transition-colors flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>

                {authUser ? (
                  <button
                    onClick={signOut}
                    className="px-3.5 py-2 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-xs font-bold text-[#DC2626] transition-colors flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-[#B87333] hover:bg-[#8C5120] text-white text-xs font-black transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
            </div>

            {/* QUICK STATS FINANCIAL BAR */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Simulated Funds (Paper)
                </span>
                <span className="text-sm font-black text-[#1F1915]">
                  ₹{(walletBalance ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Paper Portfolio Value
                </span>
                <span className="text-sm font-black text-[#1F1915]">
                  ₹{(portfolioTotalValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Account Status
                </span>
                <span className="text-xs font-black text-[#2E7D32]">
                  PAPER TRADING (SANDBOX)
                </span>
              </div>

              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Last Login
                </span>
                <span className="text-xs font-bold text-[#5C4E43]">
                  {userProfile.lastLogin}
                </span>
              </div>
            </div>
          </div>

          {/* 9 SETTINGS SUB-NAVIGATION TABS */}
          <div className="bg-white border border-[#E8E0D5] p-1.5 rounded-2xl shadow-xs overflow-x-auto no-scrollbar flex items-center gap-1">
            {navTabs.map((tab) => {
              const isActive = activeSettingsTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSettingsTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#B87333] text-white shadow-2xs font-extrabold'
                      : 'text-[#5C4E43] hover:bg-[#FAF6F0] hover:text-[#1F1915]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#8C7A6B]'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB CONTENT PANELS */}

          {/* 1. PROFILE OVERVIEW TAB */}
          {activeSettingsTab === 'profile' && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <User className="w-4 h-4 text-[#B87333]" />
                  Profile Details
                </h2>
                <button
                  onClick={() => setIsEditProfileOpen(true)}
                  className="text-xs font-bold text-[#8C5120] hover:underline"
                >
                  Edit Information
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-3 p-4 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                  <div className="flex justify-between border-b border-[#EBE4D8] pb-2">
                    <span className="text-[#8C7A6B] font-bold">Full Name:</span>
                    <strong className="text-[#1F1915]">{userProfile.name}</strong>
                  </div>
                  <div className="flex justify-between border-b border-[#EBE4D8] pb-2">
                    <span className="text-[#8C7A6B] font-bold">Registered Email:</span>
                    <strong className="text-[#1F1915]">{userProfile.email}</strong>
                  </div>
                  <div className="flex justify-between border-b border-[#EBE4D8] pb-2">
                    <span className="text-[#8C7A6B] font-bold">Phone Number:</span>
                    <strong className="text-[#1F1915]">{userProfile.phone}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B] font-bold">Account Opened:</span>
                    <strong className="text-[#1F1915]">{userProfile.createdDate}</strong>
                  </div>
                </div>

                <div className="space-y-3 p-4 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                  <div className="flex justify-between border-b border-[#EBE4D8] pb-2">
                    <span className="text-[#8C7A6B] font-bold">Client / Account ID:</span>
                    <strong className="text-[#1F1915]">{userProfile.clientId}</strong>
                  </div>
                  <div className="flex justify-between border-b border-[#EBE4D8] pb-2">
                    <span className="text-[#8C7A6B] font-bold">Account Type:</span>
                    <strong className="text-[#1F1915]">{userProfile.accountType}</strong>
                  </div>
                  <div className="flex justify-between border-b border-[#EBE4D8] pb-2">
                    <span className="text-[#8C7A6B] font-bold">KYC Verification:</span>
                    <span className="text-[#2E7D32] font-black">{userProfile.kycLevel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B] font-bold">Spot Access Status:</span>
                    <span className="text-[#2E7D32] font-black">Unlimited Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. BANK & ACCOUNT MANAGEMENT TAB */}
          {activeSettingsTab === 'account' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                  <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#B87333]" />
                    Linked Bank & Demat Account (Planned Specification)
                  </h2>
                  <span className="text-xs font-extrabold text-[#B45309] bg-[#FEF3C7] px-2.5 py-0.5 rounded border border-[#FDE68A] font-mono">
                    PROVIDER REQUIRED (PAPER MODE)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                  <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] space-y-2">
                    <span className="text-[10px] font-extrabold text-[#8C5120] uppercase block">
                      Primary Settlement Bank (Simulated)
                    </span>
                    <div className="flex justify-between border-b border-[#EBE4D8] pb-1.5">
                      <span className="text-[#8C7A6B]">Bank Name:</span>
                      <strong className="text-[#1F1915]">{userProfile.bankName}</strong>
                    </div>
                    <div className="flex justify-between border-b border-[#EBE4D8] pb-1.5">
                      <span className="text-[#8C7A6B]">Account Number:</span>
                      <strong className="text-[#1F1915]">{userProfile.accountNumber}</strong>
                    </div>
                    <div className="flex justify-between border-b border-[#EBE4D8] pb-1.5">
                      <span className="text-[#8C7A6B]">IFSC Code:</span>
                      <strong className="text-[#1F1915]">{userProfile.ifscCode}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8C7A6B]">GSTIN Registration:</span>
                      <strong className="text-[#1F1915]">{userProfile.gstin}</strong>
                    </div>
                  </div>

                  <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] space-y-2">
                    <span className="text-[10px] font-extrabold text-[#8C5120] uppercase block">
                      Depository & Trading Limits (Paper Sandbox)
                    </span>
                    <div className="flex justify-between border-b border-[#EBE4D8] pb-1.5">
                      <span className="text-[#8C7A6B]">Depository (DP):</span>
                      <strong className="text-[#1F1915]">Simulated Sandbox Ledger</strong>
                    </div>
                    <div className="flex justify-between border-b border-[#EBE4D8] pb-1.5">
                      <span className="text-[#8C7A6B]">DP Client ID:</span>
                      <strong className="text-[#1F1915]">SIM-1208160004912041</strong>
                    </div>
                    <div className="flex justify-between border-b border-[#EBE4D8] pb-1.5">
                      <span className="text-[#8C7A6B]">Paper Spot Limit:</span>
                      <strong className="text-[#1F1915]">₹50,00,000.00</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8C7A6B]">Live Status:</span>
                      <strong className="text-[#8C5120]">Real Broker Adapter Required</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. SECURITY & SESSIONS TAB */}
          {activeSettingsTab === 'security' && (
            <div className="space-y-4">
              {/* CHANGE PASSWORD */}
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                  <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                    <Key className="w-4 h-4 text-[#B87333]" />
                    Change Security Password
                  </h2>
                </div>

                <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                  <div>
                    <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#B87333] hover:bg-[#8C5120] text-white font-extrabold text-xs transition-colors shadow-2xs"
                    >
                      UPDATE PASSWORD
                    </button>
                  </div>
                </form>
              </div>

              {/* TWO-FACTOR AUTHENTICATION */}
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#B87333]" />
                    <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider">
                      Two-Factor Authentication (2FA)
                    </h2>
                  </div>
                  <span className={`text-xs font-mono font-extrabold px-2.5 py-0.5 rounded border ${
                    userProfile.twoFactorEnabled
                      ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]'
                      : 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]'
                  }`}>
                    {userProfile.twoFactorEnabled ? '2FA ENABLED' : '2FA DISABLED'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 font-mono text-xs">
                  <div>
                    <p className="font-bold text-[#1F1915]">Authenticator App / SMS OTP</p>
                    <p className="text-[11px] text-[#7A6A5C]">Require a 6-digit security code whenever placing large spot trades or logging in.</p>
                  </div>

                  <button
                    onClick={handleToggle2FA}
                    className={`px-4 py-2 rounded-xl font-bold text-xs transition-colors shrink-0 ${
                      userProfile.twoFactorEnabled
                        ? 'bg-[#FFEBEE] text-[#C62828] hover:bg-[#FFCDD2]'
                        : 'bg-[#E8F5E9] text-[#2E7D32] hover:bg-[#C8E6C9]'
                    }`}
                  >
                    {userProfile.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                  </button>
                </div>
              </div>

              {/* SESSIONS & DEVICE MANAGER */}
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                  <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#B87333]" />
                    Active Logged-In Sessions
                  </h2>

                  <button
                    onClick={handleLogoutOtherDevices}
                    className="px-3 py-1.5 rounded-xl bg-[#FFEBEE] hover:bg-[#FFCDD2] text-[#C62828] font-bold text-xs transition-colors"
                  >
                    LOGOUT ALL OTHER DEVICES
                  </button>
                </div>

                <div className="space-y-2">
                  {sessions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5]">
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-[#1F1915] font-sans text-xs">{s.device}</strong>
                          {s.isCurrent && (
                            <span className="text-[9px] font-black bg-[#E8F5E9] text-[#2E7D32] px-1.5 py-0.2 rounded border border-[#C8E6C9]">
                              THIS DEVICE
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#7A6A5C]">{s.ip} • {s.location} • {s.lastActive}</p>
                      </div>

                      {!s.isCurrent && (
                        <button
                          onClick={() => setSessions(sessions.filter((item) => item.id !== s.id))}
                          className="text-[#C62828] hover:underline font-bold text-[10px]"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. TRADING PREFERENCES TAB */}
          {activeSettingsTab === 'preferences' && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#B87333]" />
                  Order Execution & Trading Preferences
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Default Order Type */}
                <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] space-y-2">
                  <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                    Default Order Type
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateUserProfile({ defaultOrderType: 'MARKET' })}
                      className={`flex-1 py-2 rounded-xl font-black text-xs border transition-colors ${
                        userProfile.defaultOrderType === 'MARKET'
                          ? 'bg-[#B87333] text-white border-[#B87333]'
                          : 'bg-white text-[#5C4E43] border-[#E5D7C5]'
                      }`}
                    >
                      SPOT MARKET
                    </button>
                    <button
                      onClick={() => updateUserProfile({ defaultOrderType: 'LIMIT' })}
                      className={`flex-1 py-2 rounded-xl font-black text-xs border transition-colors ${
                        userProfile.defaultOrderType === 'LIMIT'
                          ? 'bg-[#B87333] text-white border-[#B87333]'
                          : 'bg-white text-[#5C4E43] border-[#E5D7C5]'
                      }`}
                    >
                      LIMIT ORDER
                    </button>
                  </div>
                </div>

                {/* Default Quantity */}
                <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] space-y-2">
                  <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                    Default Trade Quantity (kg)
                  </label>
                  <input
                    type="number"
                    value={userProfile.defaultOrderQty}
                    onChange={(e) => updateUserProfile({ defaultOrderQty: parseInt(e.target.value) || 10 })}
                    className="w-full bg-white border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-1.5 font-bold text-[#1F1915] focus:outline-none"
                  />
                </div>

                {/* Confirm before BUY */}
                <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#1F1915] block">Confirm Before BUY</span>
                    <span className="text-[10px] text-[#7A6A5C]">Show popup modal before submitting BUY spot orders</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={userProfile.confirmBeforeBuy}
                    onChange={(e) => updateUserProfile({ confirmBeforeBuy: e.target.checked })}
                    className="w-4 h-4 accent-[#B87333] cursor-pointer"
                  />
                </div>

                {/* Confirm before SELL */}
                <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#1F1915] block">Confirm Before SELL</span>
                    <span className="text-[10px] text-[#7A6A5C]">Show popup modal before submitting SELL spot orders</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={userProfile.confirmBeforeSell}
                    onChange={(e) => updateUserProfile({ confirmBeforeSell: e.target.checked })}
                    className="w-4 h-4 accent-[#B87333] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 5. NOTIFICATIONS TAB */}
          {activeSettingsTab === 'notifications' && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#B87333]" />
                  Notification & Alert Controls
                </h2>
              </div>

              <div className="space-y-2.5">
                {[
                  { key: 'orderExecuted', label: 'Order Executed', desc: 'Instant toast and SMS when a BUY or SELL order fills' },
                  { key: 'orderCancelled', label: 'Order Cancelled', desc: 'Alerts when limit orders or requests are cancelled' },
                  { key: 'priceAlert', label: 'Price Trigger Alerts', desc: 'Notification when spot metals cross your target rate' },
                  { key: 'marginWarning', label: 'Margin Warning', desc: 'Urgent notification if account margin falls below 15%' },
                  { key: 'settlement', label: 'Settlement Notification', desc: 'T+2 physical delivery and cash settlement confirmations' },
                  { key: 'vaultCustody', label: 'Vault / Custody Certificate', desc: 'Updates when metals are stored or moved in SEBI vaults' },
                  { key: 'newsMarket', label: 'News & Market Insights', desc: 'Daily market summaries and LME inventory reports' },
                ].map((item) => {
                  const keyName = item.key as keyof typeof userProfile.notifications;
                  const isChecked = userProfile.notifications[keyName];
                  return (
                    <div key={item.key} className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] flex items-center justify-between">
                      <div>
                        <span className="font-bold text-[#1F1915] font-sans text-xs block">{item.label}</span>
                        <span className="text-[10px] text-[#7A6A5C]">{item.desc}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleNotificationToggle(keyName)}
                        className="w-4 h-4 accent-[#B87333] cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. APPEARANCE TAB */}
          {activeSettingsTab === 'appearance' && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <Sun className="w-4 h-4 text-[#B87333]" />
                  Theme & Visual Customization
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'light', name: 'JMD Default (Warm Ivory)', icon: Sun, desc: '#FAF7F2 Canvas with Copper Accents' },
                  { id: 'dark', name: 'Dark Terminal', icon: Moon, desc: '#12100E Charcoal for Night Desk' },
                  { id: 'system', name: 'System Preference', icon: Monitor, desc: 'Follow OS appearance settings' },
                ].map((t) => {
                  const isSelected = userProfile.theme === t.id;
                  const Icon = t.icon;
                  return (
                    <div
                      key={t.id}
                      onClick={() => {
                        updateUserProfile({ theme: t.id as any });
                        addToast('info', 'Theme Updated', `Switched to ${t.name}`);
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 ${
                        isSelected
                          ? 'bg-[#FAF7F2] border-[#B87333] ring-1 ring-[#B87333]'
                          : 'bg-white border-[#E8E0D5] hover:border-[#C8B8A6]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className={`w-5 h-5 ${isSelected ? 'text-[#B87333]' : 'text-[#8C7A6B]'}`} />
                        {isSelected && <Check className="w-4 h-4 text-[#B87333]" />}
                      </div>
                      <strong className="text-xs text-[#1F1915] font-sans block">{t.name}</strong>
                      <p className="text-[10px] text-[#7A6A5C]">{t.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. DOCUMENTS & STATEMENTS TAB */}
          {activeSettingsTab === 'documents' && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#B87333]" />
                  Account & Regulatory Documents
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { name: 'Annual Tax & GST Ledger (2025-26)', type: 'PDF', date: '01 Apr 2026' },
                  { name: 'Monthly Trade Settlement Statement', type: 'PDF', date: '31 Jul 2026' },
                  { name: 'Digital Contract Notes (T+1)', type: 'ZIP / PDF', date: 'Daily Auto-Generated' },
                  { name: 'KYC & Board Resolution Verification', type: 'PDF', date: '15 Jan 2022' },
                  { name: 'LME Physical Vault Holding Certificate', type: 'PDF', date: '08 Aug 2026' },
                  { name: 'Segregated Bank Escrow Audit Note', type: 'PDF', date: '30 Jun 2026' },
                ].map((doc, idx) => (
                  <div key={idx} className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] flex items-center justify-between">
                    <div>
                      <strong className="text-[#1F1915] font-sans text-xs block">{doc.name}</strong>
                      <span className="text-[10px] text-[#7A6A5C]">{doc.type} • Updated {doc.date}</span>
                    </div>

                    <button
                      onClick={() => addToast('success', 'Document Downloaded', `Saved ${doc.name} to local machine.`)}
                      className="px-3 py-1.5 bg-white border border-[#E5D7C5] hover:border-[#B87333] text-[#8C5120] font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. SUPPORT & TICKETS TAB */}
          {activeSettingsTab === 'support' && (
            <div className="space-y-4">
              {/* CONTACT DETAILS & HELP CENTER */}
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                  <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-[#B87333]" />
                    Help Center & Support Desk
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                    <span className="text-[10px] font-extrabold text-[#8C5120] block uppercase">Direct Spot Desk</span>
                    <strong className="text-sm text-[#1F1915] block mt-1">1800-JMD-METALS</strong>
                    <span className="text-[10px] text-[#7A6A5C]">Toll Free • Mon-Sat 09:00 - 23:30</span>
                  </div>
                  <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                    <span className="text-[10px] font-extrabold text-[#8C5120] block uppercase">Email Support</span>
                    <strong className="text-sm text-[#1F1915] block mt-1">desk@jmdmetals.com</strong>
                    <span className="text-[10px] text-[#7A6A5C]">24/7 Priority Resolution</span>
                  </div>
                  <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                    <span className="text-[10px] font-extrabold text-[#8C5120] block uppercase">Vault Headquarters</span>
                    <strong className="text-sm text-[#1F1915] block mt-1">Bhiwadi / Mumbai</strong>
                    <span className="text-[10px] text-[#7A6A5C]">SEBI Vaulting Facility</span>
                  </div>
                </div>

                {/* FAQ ACCORDION */}
                <div className="space-y-2 pt-2">
                  <h3 className="text-xs font-black text-[#1F1915] font-sans uppercase">Frequently Asked Questions</h3>
                  {faqs.map((faq, idx) => (
                    <div key={idx} className="border border-[#E8E0D5] rounded-xl overflow-hidden bg-[#FAF7F2]">
                      <button
                        onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                        className="w-full text-left p-3 font-bold text-[#1F1915] flex justify-between items-center text-xs"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 text-[#8C7A6B] transition-transform ${expandedFaq === idx ? 'rotate-180' : ''}`} />
                      </button>
                      {expandedFaq === idx && (
                        <div className="p-3 border-t border-[#E8E0D5] bg-white text-[11px] text-[#5C4E43] leading-relaxed">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* RAISE A SUPPORT TICKET */}
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4 font-mono text-xs">
                <h3 className="text-xs font-black text-[#1F1915] font-sans uppercase tracking-wider">Raise a Desk Inquiry / Support Ticket</h3>

                <form onSubmit={handleCreateTicket} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">Category</label>
                      <select
                        value={ticketCategory}
                        onChange={(e) => setTicketCategory(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                      >
                        <option>Spot Trading</option>
                        <option>Physical Vault</option>
                        <option>Wallet & Funds</option>
                        <option>Tax & Documents</option>
                        <option>Other Query</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">Subject</label>
                      <input
                        type="text"
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="Brief title of your issue..."
                        className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">Message Details</label>
                    <textarea
                      rows={3}
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      placeholder="Explain your inquiry in detail..."
                      className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl p-3 font-medium text-[#1F1915] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#B87333] hover:bg-[#8C5120] text-white font-extrabold text-xs transition-colors shadow-2xs flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    SUBMIT SUPPORT TICKET
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 9. ABOUT JMD METALS TAB */}
          {activeSettingsTab === 'about' && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-xs space-y-4 font-mono text-xs">
              <div className="flex items-center gap-3 border-b border-[#F4EFE6] pb-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#B87333] to-[#703D16] text-white font-mono font-black text-base flex items-center justify-center shadow-sm">
                  JMD
                </div>
                <div>
                  <h2 className="text-base font-black text-[#1F1915] font-sans">JMD METALS WORKSTATION</h2>
                  <p className="text-[11px] text-[#7A6A5C]">Enterprise Spot Trading & Physical Metal Settlement Platform</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                  <span className="text-[10px] text-[#8C7A6B] block uppercase font-bold">App Version</span>
                  <strong className="text-xs text-[#1F1915]">v1.0 Paper Trading</strong>
                </div>
                <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                  <span className="text-[10px] text-[#8C7A6B] block uppercase font-bold">Exchange Bridge</span>
                  <strong className="text-xs text-[#1F1915]">Simulated / Provider Req.</strong>
                </div>
                <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                  <span className="text-[10px] text-[#8C7A6B] block uppercase font-bold">Mode</span>
                  <strong className="text-xs text-[#2E7D32]">Paper Trading Sandbox</strong>
                </div>
                <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                  <span className="text-[10px] text-[#8C7A6B] block uppercase font-bold">Data Security</span>
                  <strong className="text-xs text-[#1F1915]">256-bit SSL / TLS</strong>
                </div>
              </div>

              <div className="text-[11px] text-[#6E6259] leading-relaxed space-y-2 border-t border-[#F4EFE6] pt-3">
                <p>
                  <strong>Pilot Notice:</strong> JMD METALS V1 is operating in Paper Trading Sandbox mode for simulation and evaluation. All orders and balances use simulated funds. Live broker execution, real custody, and physical vault delivery require production provider integrations.
                </p>
                <p>
                  © 2026 JMD METALS Ltd. Paper Trading Pilot Edition.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E8E0D5] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl font-mono text-xs">
            <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
              <h3 className="text-sm font-black text-[#1F1915] font-sans uppercase">Edit Profile Information</h3>
              <button
                onClick={() => setIsEditProfileOpen(false)}
                className="text-[#8C7A6B] hover:text-[#1F1915]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                  Full / Organization Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                  Avatar Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={editAvatarUrl}
                  onChange={(e) => setEditAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#F4EFE6]">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F5ECE0] text-[#5C4E43] font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#B87333] hover:bg-[#8C5120] text-white font-black text-xs shadow-2xs"
                >
                  SAVE CHANGES
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
