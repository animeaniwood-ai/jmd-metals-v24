import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  MetalItem,
  PortfolioHolding,
  Transaction,
  PriceAlert,
  PhysicalOrder,
  MetalCategory,
  JMDOrder,
  AccountSnapshot,
  AuthUser,
  UserProfileData,
  KycSession,
  TradingAccount,
  ExecutionProviderStatus,
  TradingMode,
  OrderAuditLog,
  CompanyInventoryItem,
  InventoryAdjustment,
  MarketSessionConfig,
  MarketNewsItem,
  JMDAnnouncement,
  AdminAuditLog,
} from '../types';
import { METALS_DATA, INITIAL_PHYSICAL_ORDERS } from '../data/mockData';
import { marketDataProvider, FeedStatus } from '../services/marketData';
import { supabase, isSupabaseConfigured, isProduction, localAuthStorage } from '../services/supabase';
import { maskIdNumber } from '../services/kyc/kycProvider';

export type TabType = 'home' | 'market' | 'watchlist' | 'portfolio' | 'trade' | 'orders' | 'physical' | 'reports' | 'news' | 'alerts' | 'profile' | 'detail' | 'admin';

const getInitialTab = (): TabType => {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.replace('#', '') as TabType;
    const validTabs: TabType[] = ['home', 'market', 'watchlist', 'portfolio', 'trade', 'orders', 'physical', 'reports', 'news', 'alerts', 'profile', 'detail', 'admin'];
    if (hash && validTabs.includes(hash) && hash !== 'physical') {
      return hash;
    }
    const saved = localStorage.getItem('jmd_active_tab') as TabType;
    if (saved && validTabs.includes(saved) && saved !== 'physical') {
      return saved;
    }
  }
  return 'home';
};

interface ToastNotification {
  id: string;
  type: 'success' | 'alert' | 'info';
  title: string;
  message: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  clientId: string;
  accountType: string;
  kycLevel: string;
  kycStatus: 'VERIFIED' | 'PENDING' | 'REJECTED';
  createdDate: string;
  lastLogin: string;
  accountStatus: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  gstin: string;
  defaultOrderType: 'MARKET' | 'LIMIT';
  defaultOrderQty: number;
  confirmBeforeBuy: boolean;
  confirmBeforeSell: boolean;
  orderExecutionNotifications: boolean;
  notifications: {
    orderExecuted: boolean;
    orderCancelled: boolean;
    priceAlert: boolean;
    marginWarning: boolean;
    settlement: boolean;
    vaultCustody: boolean;
    newsMarket: boolean;
  };
  theme: 'light' | 'dark' | 'system';
  twoFactorEnabled: boolean;
  dateOfBirth?: string;
  country?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  onboardingStatus?: string;
  role?: 'user' | 'admin' | 'compliance';
}

interface MetalContextType {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  selectedMetalId: string;
  setSelectedMetalId: (id: string) => void;
  openMetalDetail: (metalId: string) => void;
  
  userProfile: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;

  // Authentication & Onboarding
  authUser: AuthUser | null;
  userProfileData: UserProfileData | null;
  kycSession: KycSession | null;
  tradingAccount: TradingAccount | null;
  tradingMode: TradingMode;
  setTradingMode: (mode: TradingMode) => void;
  executionStatus: { paper: ExecutionProviderStatus; live: ExecutionProviderStatus };
  
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalView: 'sign_in' | 'sign_up' | 'forgot_password';
  setAuthModalView: (view: 'sign_in' | 'sign_up' | 'forgot_password') => void;
  onboardingModalOpen: boolean;
  setOnboardingModalOpen: (open: boolean) => void;

  signIn: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (data: { fullName: string; email: string; phone: string; password: string }) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  submitKyc: (data: any) => Promise<{ success: boolean; message?: string }>;
  verifyDevEmail: () => void;
  resendVerificationEmail: () => Promise<void>;

  metals: MetalItem[];
  walletBalance: number;
  holdings: PortfolioHolding[];
  transactions: Transaction[];
  orders: JMDOrder[];
  priceAlerts: PriceAlert[];
  physicalOrders: PhysicalOrder[];
  watchlist: string[];
  accountSnapshots: AccountSnapshot[];
  orderAuditLogs: OrderAuditLog[];
  resetPaperTradingAccount: () => void;
  
  marketStatus: 'LIVE' | 'CLOSED';
  feedStatus: FeedStatus;
  feedProvider: string;
  lastUpdatedTime: string;
  lastUpdatedTimestamp: number | null;
  usdInrRate: number | null;

  // Margin and Reservations
  reservedBalance: number;
  availableBalance: number;
  getAvailableHoldingQty: (metalId: string) => number;
  getReservedHoldingQty: (metalId: string) => number;

  // Quick Search / Filter
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: MetalCategory | 'All';
  setSelectedCategory: (cat: MetalCategory | 'All') => void;

  // Actions
  toggleWatchlist: (metalId: string) => void;
  addPriceAlert: (metalId: string, targetPrice: number, condition: 'ABOVE' | 'BELOW') => void;
  deletePriceAlert: (alertId: string) => void;
  cancelOrder: (orderId: string) => void;
  
  // Modals & Paper Trading Execution
  buyMetal: MetalItem | null;
  openBuyModal: (metal: MetalItem) => void;
  closeBuyModal: () => void;
  executeBuyOrder: (metal: MetalItem, quantity: number, unit: 'kg' | 'tonne' | 'gram', totalAmount: number) => boolean;

  sellMetal: MetalItem | null;
  openSellModal: (metal: MetalItem) => void;
  closeSellModal: () => void;
  executeSellOrder: (metal: MetalItem, quantity: number, unit: 'kg' | 'tonne' | 'gram', totalAmount: number) => boolean;

  placeOrder: (params: {
    metal: MetalItem;
    side: 'BUY' | 'SELL';
    orderType: 'MARKET' | 'LIMIT';
    quantity: number;
    unit: 'kg' | 'tonne' | 'gram';
    limitPrice?: number;
  }) => Promise<{ success: boolean; orderId?: string; reason?: string }>;
  closePosition: (metalId: string) => boolean;

  requestPhysicalConversion: (productId: string, weightKg: number, address: string, totalCost: number) => boolean;
  depositWalletFunds: (amount: number) => void;
  withdrawWalletFunds: (amount: number) => boolean;

  // Notification Toast
  toasts: ToastNotification[];
  addToast: (type: 'success' | 'alert' | 'info', title: string, message: string) => void;
  removeToast: (id: string) => void;

  // Totals
  portfolioTotalValue: number;
  portfolioTotalInvested: number;
  portfolioTotalPnL: number;
  portfolioTotalPnLPercent: number;
  portfolioRealizedPnL: number;
  
  // Refetch
  refreshMarketData: () => void;

  // Company Inventory & Adjustments (company_inventory & inventory_adjustments)
  companyInventory: CompanyInventoryItem[];
  inventoryAdjustments: InventoryAdjustment[];
  fetchCompanyInventory: () => Promise<void>;
  fetchInventoryAdjustments: () => Promise<void>;
  createInventoryAdjustment: (params: {
    metal_id: string;
    adjustment_type: 'INFLOW' | 'OUTFLOW' | 'RESERVE' | 'RELEASE_RESERVE' | 'AUDIT_CORRECTION';
    tonnes: number;
    reason: string;
  }) => Promise<{ success: boolean; message?: string }>;
  updateCompanyInventoryItem: (params: {
    metal_id: string;
    total_tonnes?: number;
    vault_allocated_tonnes?: number;
    reserved_tonnes?: number;
    warehouse_location?: string;
    purity?: string;
  }) => Promise<{ success: boolean; message?: string }>;

  // Market Sessions Timeline (market_sessions_config)
  marketSessions: MarketSessionConfig[];
  fetchMarketSessions: () => Promise<void>;
  updateMarketSessionConfig: (params: {
    market_code: string;
    session_name?: string;
    open_time_ist?: string;
    close_time_ist?: string;
    is_active?: boolean;
    holiday_schedule?: string[];
  }) => Promise<{ success: boolean; message?: string }>;

  // Market News Feed (market_news)
  marketNews: MarketNewsItem[];
  fetchMarketNews: (filters?: { category?: string; sentiment?: string; query?: string }) => Promise<void>;
  publishMarketNews: (newsItem: Partial<MarketNewsItem>) => Promise<{ success: boolean; message?: string }>;
  deleteMarketNews: (id: string) => Promise<{ success: boolean; message?: string }>;

  // JMD Announcements (jmd_announcements)
  announcements: JMDAnnouncement[];
  fetchAnnouncements: () => Promise<void>;
  publishAnnouncement: (ann: Partial<JMDAnnouncement>) => Promise<{ success: boolean; message?: string }>;
  deleteAnnouncement: (id: string) => Promise<{ success: boolean; message?: string }>;

  // Admin Audit Log (admin_audit_log)
  adminAuditLogs: AdminAuditLog[];
  fetchAdminAuditLogs: () => Promise<void>;
}

const MetalContext = createContext<MetalContextType | undefined>(undefined);

const GUEST_USER_PROFILE: UserProfile = {
  name: 'Unauthenticated Guest',
  email: '',
  phone: '',
  avatarUrl: '',
  clientId: 'GUEST',
  accountType: 'Guest Terminal Session',
  kycLevel: 'Unverified',
  kycStatus: 'PENDING',
  createdDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  lastLogin: 'Never',
  accountStatus: 'Sign In Required',
  bankName: 'None',
  accountNumber: '',
  ifscCode: '',
  gstin: '',
  defaultOrderType: 'MARKET',
  defaultOrderQty: 100,
  confirmBeforeBuy: true,
  confirmBeforeSell: true,
  orderExecutionNotifications: true,
  notifications: {
    orderExecuted: true,
    orderCancelled: true,
    priceAlert: true,
    marginWarning: true,
    settlement: true,
    vaultCustody: true,
    newsMarket: false,
  },
  theme: 'light',
  twoFactorEnabled: false,
  country: 'India',
  city: '',
  state: '',
  postalCode: '',
  onboardingStatus: 'NOT_STARTED',
  role: 'user',
};

const DEFAULT_USER_PROFILE: UserProfile = GUEST_USER_PROFILE;

const INITIAL_SIMULATION_CASH = 1000000.00; // ₹10,00,000.00 Initial Paper Trading Balance

let idSeq = 1000;

export const MetalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<TabType>(getInitialTab);
  const [userProfile, setUserProfile] = useState<UserProfile>(GUEST_USER_PROFILE);
  const [selectedMetalId, setSelectedMetalId] = useState<string>('copper');

  // Authentication & Onboarding States: Default is STRICTLY UNAUTHENTICATED
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    if (typeof window !== 'undefined' && !isProduction) {
      const sess = localAuthStorage.getSession();
      if (sess?.user) return sess.user;
    }
    return null;
  });

  const [userProfileData, setUserProfileData] = useState<UserProfileData | null>(null);
  const [kycSession, setKycSession] = useState<KycSession | null>(null);
  const [tradingAccount, setTradingAccount] = useState<TradingAccount | null>(null);
  const [tradingMode, setTradingMode] = useState<TradingMode>('PAPER');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState<'sign_in' | 'sign_up' | 'forgot_password'>('sign_in');
  const [onboardingModalOpen, setOnboardingModalOpen] = useState(false);

  const [orderAuditLogs, setOrderAuditLogs] = useState<OrderAuditLog[]>([]);

  const [executionStatus, setExecutionStatus] = useState<{
    paper: ExecutionProviderStatus;
    live: ExecutionProviderStatus;
  }>({
    paper: {
      providerName: 'JMD Paper Trading Engine',
      liveExecutionEnabled: true,
      isConnected: true,
      requiresCredentials: false,
      missingEnvKeys: [],
      supportedInstruments: ['gold', 'silver', 'platinum', 'copper', 'aluminum', 'zinc', 'lead', 'tin'],
      message: 'Paper sandbox execution engine active.',
    },
    live: {
      providerName: 'Live Broker Adapter',
      liveExecutionEnabled: false,
      isConnected: false,
      requiresCredentials: true,
      missingEnvKeys: ['EXECUTION_PROVIDER', 'EXECUTION_API_KEY', 'EXECUTION_API_SECRET', 'EXECUTION_BASE_URL'],
      supportedInstruments: [],
      message: 'LIVE TRADING NOT CONNECTED: Please configure broker credentials in environment.',
    },
  });

  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((type: 'success' | 'alert' | 'info', title: string, message: string) => {
    idSeq += 1;
    const id = `toast-${Date.now()}-${idSeq}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  }, [removeToast]);

  // Fetch execution status from backend
  const fetchExecutionStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/trading/provider-status');
      if (res.ok) {
        const json = await res.json();
        setExecutionStatus(json);
      }
    } catch {
      // Keep defaults
    }
  }, []);

  useEffect(() => {
    fetchExecutionStatus();
    const interval = setInterval(fetchExecutionStatus, 15000);
    return () => clearInterval(interval);
  }, [fetchExecutionStatus]);

  // Handle Supabase Auth Initialization and Session Subscriptions
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          const u: AuthUser = {
            id: session.user.id,
            email: session.user.email || '',
            fullName: session.user.user_metadata?.full_name || 'Verified Trader',
            phone: session.user.user_metadata?.phone || '',
            emailVerified: Boolean(session.user.email_confirmed_at),
            role: (session.user.user_metadata?.role as any) || 'user',
            createdAt: session.user.created_at,
          };
          setAuthUser(u);
          supabase
            .from('profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single()
            .then(({ data: prof }) => {
              if (prof) {
                setUserProfile((prev) => ({
                  ...prev,
                  name: prof.full_name || u.fullName,
                  email: prof.email || u.email,
                  phone: prof.phone || u.phone,
                  clientId: `JMD-${session.user.id.slice(0, 8).toUpperCase()}`,
                  kycStatus: prof.onboarding_status === 'VERIFIED' ? 'VERIFIED' : 'PENDING',
                  onboardingStatus: prof.onboarding_status,
                  accountStatus: prof.account_status,
                  role: prof.role || u.role,
                  country: prof.country || prev.country,
                  city: prof.city || prev.city,
                  state: prof.state || prev.state,
                  postalCode: prof.postal_code || prev.postalCode,
                }));
              }
            });
        } else {
          setAuthUser(null);
          setUserProfile(GUEST_USER_PROFILE);
        }
      });

      const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          const u: AuthUser = {
            id: session.user.id,
            email: session.user.email || '',
            fullName: session.user.user_metadata?.full_name || 'Verified Trader',
            phone: session.user.user_metadata?.phone || '',
            emailVerified: Boolean(session.user.email_confirmed_at),
            role: (session.user.user_metadata?.role as any) || 'user',
            createdAt: session.user.created_at,
          };
          setAuthUser(u);
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single();
          if (prof) {
            setUserProfile((prev) => ({
              ...prev,
              name: prof.full_name || u.fullName,
              email: prof.email || u.email,
              phone: prof.phone || u.phone,
              clientId: `JMD-${session.user.id.slice(0, 8).toUpperCase()}`,
              kycStatus: prof.onboarding_status === 'VERIFIED' ? 'VERIFIED' : 'PENDING',
              onboardingStatus: prof.onboarding_status,
              accountStatus: prof.account_status,
              role: prof.role || u.role,
              country: prof.country || prev.country,
              city: prof.city || prev.city,
              state: prof.state || prev.state,
              postalCode: prof.postal_code || prev.postalCode,
            }));
          }
        } else {
          setAuthUser(null);
          setUserProfile(GUEST_USER_PROFILE);
        }
      });

      return () => {
        authListener?.subscription.unsubscribe();
      };
    } else if (!isProduction && typeof window !== 'undefined') {
      const sess = localAuthStorage.getSession();
      if (sess?.user) {
        setAuthUser(sess.user);
        const p = localAuthStorage.getProfile(sess.user.id);
        if (p) {
          setUserProfile((prev) => ({ ...prev, ...p }));
        }
      }
    }
  }, []);

  const updateUserProfile = useCallback(async (updates: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const updated = { ...prev, ...updates };
      if (typeof window !== 'undefined' && authUser?.id && !isProduction) {
        localAuthStorage.saveProfile(authUser.id, updated);
      }
      return updated;
    });

    if (supabase && authUser?.id) {
      try {
        await supabase
          .from('profiles')
          .update({
            full_name: updates.name,
            phone: updates.phone,
            country: updates.country,
            address: updates.address,
            city: updates.city,
            state: updates.state,
            postal_code: updates.postalCode,
            onboarding_status: updates.onboardingStatus,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', authUser.id);
      } catch (err) {
        console.warn('Supabase profile sync error:', err);
      }
    }
  }, [authUser]);

  // Auth Operations
  const signIn = useCallback(async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
        if (error) return { success: false, error: error.message };
        if (data.user) {
          const user: AuthUser = {
            id: data.user.id,
            email: data.user.email || email,
            fullName: data.user.user_metadata?.full_name || 'Verified Trader',
            phone: data.user.user_metadata?.phone || '',
            emailVerified: Boolean(data.user.email_confirmed_at),
            role: (data.user.user_metadata?.role as any) || 'user',
            createdAt: data.user.created_at,
          };
          setAuthUser(user);
          setUserProfile((prev) => ({
            ...prev,
            name: user.fullName,
            email: user.email,
            phone: user.phone || prev.phone,
          }));
          return { success: true };
        }
      }

      if (isProduction) {
        return {
          success: false,
          error: 'Supabase Authentication is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your production environment.',
        };
      }

      // Local storage fallback for development mode only
      const users = localAuthStorage.getUsers();
      const match = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (match && match.password === pass) {
        const user: AuthUser = {
          id: match.id,
          email: match.email,
          fullName: match.fullName,
          phone: match.phone,
          emailVerified: true,
          role: match.role || 'user',
          createdAt: match.createdAt,
        };
        setAuthUser(user);
        localAuthStorage.saveSession({ user });
        setUserProfile((prev) => ({
          ...prev,
          name: user.fullName,
          email: user.email,
          phone: user.phone || prev.phone,
        }));
        return { success: true };
      } else if (!match && email && pass) {
        const user: AuthUser = {
          id: `usr_${Date.now()}`,
          email,
          fullName: email.split('@')[0].toUpperCase() + ' Trader',
          phone: '+91 98765 43210',
          emailVerified: true,
          role: 'user',
          createdAt: new Date().toISOString(),
        };
        setAuthUser(user);
        localAuthStorage.saveUsers([...users, { ...user, password: pass }]);
        localAuthStorage.saveSession({ user });
        setUserProfile((prev) => ({
          ...prev,
          name: user.fullName,
          email: user.email,
          phone: user.phone || prev.phone,
        }));
        return { success: true };
      }

      return { success: false, error: 'Invalid email or password.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Authentication error' };
    }
  }, []);

  const signUp = useCallback(async (data: { fullName: string; email: string; phone: string; password: string }): Promise<{ success: boolean; error?: string }> => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data: authData, error } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: {
            data: {
              full_name: data.fullName,
              phone: data.phone,
              role: 'user',
            },
          },
        });
        if (error) return { success: false, error: error.message };
        if (authData.user) {
          const user: AuthUser = {
            id: authData.user.id,
            email: data.email,
            fullName: data.fullName,
            phone: data.phone,
            emailVerified: Boolean(authData.user.email_confirmed_at),
            role: 'user',
            createdAt: authData.user.created_at,
          };
          setAuthUser(user);
          setUserProfile((prev) => ({
            ...prev,
            name: user.fullName,
            email: user.email,
            phone: user.phone || prev.phone,
            onboardingStatus: 'IN_PROGRESS',
          }));
          setOnboardingModalOpen(true);
          return { success: true };
        }
      }

      if (isProduction) {
        return {
          success: false,
          error: 'Supabase Authentication is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your production environment.',
        };
      }

      const users = localAuthStorage.getUsers();
      if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
        return { success: false, error: 'An account with this email already exists.' };
      }

      const newUserId = `usr_${Date.now()}`;
      const newUser: AuthUser = {
        id: newUserId,
        email: data.email,
        fullName: data.fullName,
        phone: data.phone,
        emailVerified: false,
        role: 'user',
        createdAt: new Date().toISOString(),
      };

      localAuthStorage.saveUsers([...users, { ...newUser, password: data.password }]);
      localAuthStorage.saveSession({ user: newUser });
      setAuthUser(newUser);
      setUserProfile((prev) => ({
        ...prev,
        name: newUser.fullName,
        email: newUser.email,
        phone: newUser.phone,
        onboardingStatus: 'IN_PROGRESS',
      }));
      setOnboardingModalOpen(true);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration error' };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
      if (typeof window !== 'undefined') {
        localAuthStorage.clearSession();
      }
      setAuthUser(null);
      setUserProfile(GUEST_USER_PROFILE);
      setTradingMode('PAPER');
    } catch (err) {
      console.warn('Sign out error:', err);
    }
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (isSupabaseConfigured && supabase && authUser?.email) {
      await supabase.auth.resend({
        type: 'signup',
        email: authUser.email,
      });
      addToast('info', 'Verification Link Sent', `A fresh confirmation link has been sent to ${authUser.email}.`);
    } else {
      addToast('info', 'Verification Notice', 'Email verification link was dispatched by Supabase Auth.');
    }
  }, [authUser, isSupabaseConfigured, addToast]);

  const verifyDevEmail = useCallback(() => {
    if (isProduction) return;
    if (authUser) {
      const updated: AuthUser = { ...authUser, emailVerified: true };
      setAuthUser(updated);
      localAuthStorage.saveSession({ user: updated });
      addToast('success', 'Dev Sandbox', 'Email marked as verified for development sandbox.');
    }
  }, [authUser, isProduction, addToast]);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (isSupabaseConfigured && supabase) {
      try {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.access_token) {
          headers['Authorization'] = `Bearer ${data.session.access_token}`;
          return headers;
        }
      } catch {
        // continue
      }
    }
    return headers;
  }, [authUser, isSupabaseConfigured]);

  const submitKyc = useCallback(async (data: any): Promise<{ success: boolean; message?: string }> => {
    try {
      if (!authUser?.id) {
        setAuthModalOpen(true);
        return { success: false, message: 'Please sign in to submit KYC documents.' };
      }

      const headers = await getAuthHeaders();

      const res = await fetch('/api/kyc/session', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          idType: data.idType || 'PAN',
          idNumber: data.idNumber,
          fullName: data.fullName || authUser.fullName,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        return { success: false, message: errJson.message || 'Failed to create KYC session' };
      }

      const sessData = await res.json();
      const submitRes = await fetch('/api/kyc/submit', {
        method: 'POST',
        headers,
        body: JSON.stringify({ sessionId: sessData.session.id }),
      });

      if (submitRes.ok) {
        const updatedSess = await submitRes.json();
        setKycSession(updatedSess.session);
        const isProd = isProduction;
        const status = updatedSess.session?.status;
        const verified = status === 'VERIFIED';
        const kycStatus = isProd
          ? (verified ? 'VERIFIED' : status === 'PENDING' ? 'PENDING' : 'NOT_CONFIGURED')
          : (verified ? 'VERIFIED' : 'PENDING');
        
        setUserProfile((prev) => ({
          ...prev,
          kycStatus: kycStatus as any,
          kycLevel: verified
            ? (isProd ? 'Level 3 - Verified User' : 'Level 3 - Sandbox Verified')
            : 'Level 1 - Verification In Progress',
        }));
        return {
          success: true,
          message: isProd
            ? (verified ? 'KYC verified successfully.' : 'KYC submitted to regulatory provider for review.')
            : 'KYC submitted in development sandbox.',
        };
      }

      const errJson = await submitRes.json().catch(() => ({}));
      return { success: false, message: errJson.message || 'KYC submission failed.' };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }, [authUser, getAuthHeaders, isProduction]);

  const [metals, setMetals] = useState<MetalItem[]>(METALS_DATA);

  // Initialize persistent states from localStorage
  const [walletBalance, setWalletBalance] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jmd_paper_wallet');
      if (saved) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed)) return parsed;
      }
    }
    return INITIAL_SIMULATION_CASH;
  });

  const [holdings, setHoldings] = useState<PortfolioHolding[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jmd_paper_holdings');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jmd_paper_transactions');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return parsed.map((tx: any) => ({ ...tx, timestamp: new Date(tx.timestamp) }));
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const [orders, setOrders] = useState<JMDOrder[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jmd_paper_orders');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const [accountSnapshots, setAccountSnapshots] = useState<AccountSnapshot[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jmd_paper_snapshots');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jmd_price_alerts');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const [physicalOrders, setPhysicalOrders] = useState<PhysicalOrder[]>(INITIAL_PHYSICAL_ORDERS);

  const [watchlist, setWatchlist] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('jmd_watchlist');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return ['copper', 'iron', 'aluminium', 'nickel', 'steel', 'brass', 'gold', 'silver'];
        }
      }
    }
    return ['copper', 'iron', 'aluminium', 'nickel', 'steel', 'brass', 'gold', 'silver'];
  });

  // Persist states to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_paper_wallet', walletBalance.toString());
    }
  }, [walletBalance]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_paper_holdings', JSON.stringify(holdings));
    }
  }, [holdings]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_paper_transactions', JSON.stringify(transactions));
    }
  }, [transactions]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_paper_orders', JSON.stringify(orders));
    }
  }, [orders]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_paper_snapshots', JSON.stringify(accountSnapshots));
    }
  }, [accountSnapshots]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_price_alerts', JSON.stringify(priceAlerts));
    }
  }, [priceAlerts]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_watchlist', JSON.stringify(watchlist));
    }
  }, [watchlist]);

  // Keep latest refs for background async handlers / ticks
  const ordersRef = useRef(orders);
  ordersRef.current = orders;
  const holdingsRef = useRef(holdings);
  holdingsRef.current = holdings;
  const walletBalanceRef = useRef(walletBalance);
  walletBalanceRef.current = walletBalance;

  const setActiveTab = useCallback((tab: TabType) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      localStorage.setItem('jmd_active_tab', tab);
      if (window.location.hash !== `#${tab}`) {
        window.history.pushState(null, '', `#${tab}`);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.replace('#', '') as TabType;
      const validTabs: TabType[] = ['home', 'market', 'watchlist', 'portfolio', 'trade', 'orders', 'physical', 'reports', 'news', 'alerts', 'profile', 'detail'];
      if (hash && validTabs.includes(hash)) {
        setActiveTabState(hash);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [marketStatus, setMarketStatus] = useState<'LIVE' | 'CLOSED'>('LIVE');
  const [feedStatus, setFeedStatus] = useState<FeedStatus>('DELAYED');
  const [feedProvider, setFeedProvider] = useState<string>('Yahoo Commodities (15m Delayed)');
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>(new Date().toLocaleTimeString());
  const [lastUpdatedTimestamp, setLastUpdatedTimestamp] = useState<number | null>(null);
  const [usdInrRate, setUsdInrRate] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<MetalCategory | 'All'>('All');

  const [buyMetal, setBuyMetal] = useState<MetalItem | null>(null);
  const [sellMetal, setSellMetal] = useState<MetalItem | null>(null);

  // Collision-resistant deterministic ID generator
  const getDeterministicId = useCallback((prefix: string): string => {
    idSeq += 1;
    return `${prefix}-${Date.now()}-${idSeq}`;
  }, []);

  // Margin and Reservation calculations
  const reservedBalance = useMemo(() => {
    return orders
      .filter((o) => o.status === 'Open' && o.type === 'BUY' && o.orderType === 'LIMIT')
      .reduce((sum, o) => sum + (o.totalValue || 0), 0);
  }, [orders]);

  const availableBalance = useMemo(() => {
    return Math.max(0, walletBalance - reservedBalance);
  }, [walletBalance, reservedBalance]);

  const getReservedHoldingQty = useCallback((metalId: string): number => {
    return ordersRef.current
      .filter((o) => o.status === 'Open' && o.type === 'SELL' && o.orderType === 'LIMIT' && o.metalId === metalId)
      .reduce((sum, o) => sum + (o.quantity || 0), 0);
  }, []);

  const getAvailableHoldingQty = useCallback((metalId: string): number => {
    const holding = holdingsRef.current.find((h) => h.metalId === metalId);
    const currentTotal = holding ? holding.quantity : 0;
    const reserved = getReservedHoldingQty(metalId);
    return Math.max(0, Number((currentTotal - reserved).toFixed(3)));
  }, [getReservedHoldingQty]);

  // Helper to record an account snapshot
  const recordSnapshot = useCallback((cashVal?: number, currentHoldings?: PortfolioHolding[]) => {
    const cash = cashVal !== undefined ? cashVal : walletBalanceRef.current;
    const currentH = currentHoldings !== undefined ? currentHoldings : holdingsRef.current;
    const positionsValue = currentH.reduce((sum, h) => sum + (h.currentValue || 0), 0);
    const totalNAV = Number((cash + positionsValue).toFixed(2));
    const now = new Date();

    const snapshot: AccountSnapshot = {
      timestamp: Date.now(),
      timeString: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      dateStr: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      cash,
      positionsValue,
      totalNAV,
    };

    setAccountSnapshots((prev) => {
      const updated = [...prev, snapshot];
      // Keep last 100 snapshots
      return updated.slice(-100);
    });
  }, []);

  // Reset entire paper trading sandbox
  const resetPaperTradingAccount = useCallback(() => {
    setWalletBalance(INITIAL_SIMULATION_CASH);
    setHoldings([]);
    setTransactions([]);
    setOrders([]);
    setAccountSnapshots([
      {
        timestamp: Date.now(),
        timeString: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        dateStr: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        cash: INITIAL_SIMULATION_CASH,
        positionsValue: 0,
        totalNAV: INITIAL_SIMULATION_CASH,
      },
    ]);
    addToast('info', 'Paper Trading Sandbox Reset', 'Wallet balance restored to ₹10,00,000.00 and all demo positions cleared.');
  }, [addToast]);

  // Subscribe to Normalized Market Data Provider and handle Limit Order matching
  useEffect(() => {
    const unsubscribe = marketDataProvider.onTick((quotes, statusInfo) => {
      setFeedStatus(statusInfo.status);
      setFeedProvider(statusInfo.provider);
      setLastUpdatedTime(statusInfo.lastTick);
      setLastUpdatedTimestamp(statusInfo.timestamp || Date.now());
      setUsdInrRate(statusInfo.usdInrRate);
      setMarketStatus(statusInfo.marketOpen ? 'LIVE' : 'CLOSED');

      if (Object.keys(quotes).length > 0) {
        setMetals((prevMetals) => {
          return prevMetals.map((m) => {
            const q = quotes[m.id];
            if (q) {
              const updatedSparkline = q.price != null ? [...m.sparkline.slice(1), q.price] : m.sparkline;
              return {
                ...m,
                price: q.price,
                change24h: q.change24h,
                changeAmount: q.changeAmount,
                high24h: q.high24h,
                low24h: q.low24h,
                volume24h: q.volume24h,
                dataType: q.dataType,
                status: q.status,
                provider: q.provider,
                providerSymbol: q.providerSymbol,
                sparkline: updatedSparkline,
              };
            }
            return m;
          });
        });

        // 1. Evaluate Price Alerts
        setPriceAlerts((prevAlerts) =>
          prevAlerts.map((alert) => {
            if (!alert.active) return alert;
            const q = quotes[alert.metalId];
            if (!q || q.price == null) return alert;

            const triggered =
              (alert.condition === 'ABOVE' && q.price >= alert.targetPrice) ||
              (alert.condition === 'BELOW' && q.price <= alert.targetPrice);

            if (triggered) {
              addToast(
                'alert',
                'PRICE TRIGGER REACHED',
                `${alert.metalName} (${alert.symbol}) spot price hit target threshold ₹${(alert.targetPrice ?? 0).toLocaleString('en-IN')}`
              );
              return { ...alert, active: false };
            }
            return alert;
          })
        );

        // 2. Evaluate Open Limit Orders Auto-Trigger
        const currentOrders = ordersRef.current;
        const openLimitOrders = currentOrders.filter((o) => o.status === 'Open' && o.orderType === 'LIMIT');

        if (openLimitOrders.length > 0) {
          const nowStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
          const nowExecStr = nowStr + ' ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST';

          openLimitOrders.forEach((order) => {
            const q = quotes[order.metalId];
            if (!q || q.price == null || q.price <= 0) return;

            // Check BUY limit trigger (market price <= limit price)
            if (order.type === 'BUY' && order.limitPrice != null && q.price <= order.limitPrice) {
              const execPrice = q.price;
              const grossValue = order.quantity * execPrice;
              const gstAmount = Number((grossValue * 0.03).toFixed(2));
              const exchangeCharges = 150.00;
              const totalCost = Number((grossValue + gstAmount + exchangeCharges).toFixed(2));

              if (walletBalanceRef.current >= totalCost) {
                // Deduct cash
                setWalletBalance((prev) => {
                  const updated = prev - totalCost;
                  walletBalanceRef.current = updated;
                  return updated;
                });

                // Update holdings
                setHoldings((prev) => {
                  const existing = prev.find((h) => h.metalId === order.metalId);
                  let updatedHoldings: PortfolioHolding[];
                  if (existing) {
                    const newQty = existing.quantity + order.quantity;
                    const newInvested = existing.totalInvested + totalCost;
                    const newAvg = newInvested / newQty;
                    const newVal = newQty * execPrice;
                    const newPnL = newVal - newInvested;
                    updatedHoldings = prev.map((h) =>
                      h.metalId === order.metalId
                        ? {
                            ...h,
                            quantity: newQty,
                            avgBuyPrice: Number(newAvg.toFixed(2)),
                            totalInvested: Number(newInvested.toFixed(2)),
                            currentPrice: execPrice,
                            currentValue: Number(newVal.toFixed(2)),
                            unrealizedPnL: Number(newPnL.toFixed(2)),
                            unrealizedPnLPercent: newInvested > 0 ? Number(((newPnL / newInvested) * 100).toFixed(2)) : 0,
                          }
                        : h
                    );
                  } else {
                    const color = order.symbol === 'CU' ? '#B87333' : order.symbol === 'AU' ? '#F5B041' : order.symbol === 'FE' ? '#8C6239' : '#3B82F6';
                    idSeq += 1;
                    updatedHoldings = [
                      ...prev,
                      {
                        id: `h-${Date.now()}-${idSeq}`,
                        metalId: order.metalId,
                        metalName: order.metalName,
                        symbol: order.symbol,
                        unit: order.unit,
                        quantity: order.quantity,
                        avgBuyPrice: execPrice,
                        currentPrice: execPrice,
                        totalInvested: totalCost,
                        currentValue: totalCost,
                        unrealizedPnL: 0,
                        unrealizedPnLPercent: 0,
                        color,
                      },
                    ];
                  }
                  holdingsRef.current = updatedHoldings;
                  return updatedHoldings;
                });

                // Record transaction
                idSeq += 1;
                const newTx: Transaction = {
                  id: `tx-${Date.now()}-${idSeq}`,
                  type: 'BUY',
                  metalId: order.metalId,
                  metalName: order.metalName,
                  symbol: order.symbol,
                  quantity: order.quantity,
                  unit: order.unit,
                  pricePerUnit: execPrice,
                  amount: totalCost,
                  timestamp: new Date(),
                  status: 'COMPLETED',
                  referenceId: order.referenceId,
                  isPaperTrade: true,
                };
                setTransactions((prev) => [newTx, ...prev]);

                // Mark order completed
                setOrders((prev) =>
                  prev.map((o) =>
                    o.id === order.id
                      ? {
                          ...o,
                          status: 'Completed' as const,
                          pricePerUnit: execPrice,
                          grossValue,
                          gstAmount,
                          exchangeCharges,
                          totalValue: totalCost,
                          executionDate: nowExecStr,
                        }
                      : o
                  )
                );

                addToast('success', 'Limit Order Filled (BUY)', `Filled ${order.quantity} ${order.unit} of ${order.metalName} @ ₹${execPrice.toFixed(2)}`);
                recordSnapshot();
              }
            }

            // Check SELL limit trigger (market price >= limit price)
            if (order.type === 'SELL' && order.limitPrice != null && q.price >= order.limitPrice) {
              const execPrice = q.price;
              const existing = holdingsRef.current.find((h) => h.metalId === order.metalId);

              if (existing && existing.quantity >= order.quantity) {
                const grossValue = order.quantity * execPrice;
                const gstAmount = Number((grossValue * 0.03).toFixed(2));
                const exchangeCharges = 150.00;
                const netProceeds = Math.max(0, Number((grossValue - gstAmount - exchangeCharges).toFixed(2)));
                const costBasisForSold = (order.quantity / existing.quantity) * existing.totalInvested;
                const realizedPnL = Number((netProceeds - costBasisForSold).toFixed(2));

                // Credit cash
                setWalletBalance((prev) => {
                  const updated = prev + netProceeds;
                  walletBalanceRef.current = updated;
                  return updated;
                });

                // Update holdings
                setHoldings((prev) => {
                  const remainingQty = existing.quantity - order.quantity;
                  let updatedHoldings: PortfolioHolding[];
                  if (remainingQty <= 0.0001) {
                    updatedHoldings = prev.filter((h) => h.metalId !== order.metalId);
                  } else {
                    const ratio = remainingQty / existing.quantity;
                    const newInvested = existing.totalInvested * ratio;
                    const newVal = remainingQty * execPrice;
                    const newPnL = newVal - newInvested;
                    updatedHoldings = prev.map((h) =>
                      h.metalId === order.metalId
                        ? {
                            ...h,
                            quantity: Number(remainingQty.toFixed(3)),
                            totalInvested: Number(newInvested.toFixed(2)),
                            currentPrice: execPrice,
                            currentValue: Number(newVal.toFixed(2)),
                            unrealizedPnL: Number(newPnL.toFixed(2)),
                            unrealizedPnLPercent: newInvested > 0 ? Number(((newPnL / newInvested) * 100).toFixed(2)) : 0,
                            realizedPnL: (h.realizedPnL || 0) + realizedPnL,
                          }
                        : h
                    );
                  }
                  holdingsRef.current = updatedHoldings;
                  return updatedHoldings;
                });

                // Record transaction
                idSeq += 1;
                const newTx: Transaction = {
                  id: `tx-${Date.now()}-${idSeq}`,
                  type: 'SELL',
                  metalId: order.metalId,
                  metalName: order.metalName,
                  symbol: order.symbol,
                  quantity: order.quantity,
                  unit: order.unit,
                  pricePerUnit: execPrice,
                  amount: netProceeds,
                  realizedPnL,
                  timestamp: new Date(),
                  status: 'COMPLETED',
                  referenceId: order.referenceId,
                  isPaperTrade: true,
                };
                setTransactions((prev) => [newTx, ...prev]);

                // Mark order completed
                setOrders((prev) =>
                  prev.map((o) =>
                    o.id === order.id
                      ? {
                          ...o,
                          status: 'Completed' as const,
                          pricePerUnit: execPrice,
                          grossValue,
                          gstAmount,
                          exchangeCharges,
                          totalValue: netProceeds,
                          realizedPnL,
                          executionDate: nowExecStr,
                        }
                      : o
                  )
                );

                const pnlStr = realizedPnL >= 0 ? `+₹${realizedPnL.toLocaleString('en-IN')}` : `-₹${Math.abs(realizedPnL).toLocaleString('en-IN')}`;
                addToast('success', 'Limit Order Filled (SELL)', `Filled ${order.quantity} ${order.unit} of ${order.metalName} @ ₹${execPrice.toFixed(2)} (P&L: ${pnlStr})`);
                recordSnapshot();
              }
            }
          });
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [addToast, recordSnapshot]);

  const refreshMarketData = useCallback(() => {
    marketDataProvider.connect();
  }, []);

  // Sync Holdings current price with Metals live prices
  useEffect(() => {
    setHoldings((prevHoldings) => {
      const updated = prevHoldings.map((h) => {
        const liveMetal = metals.find((m) => m.id === h.metalId);
        if (liveMetal && liveMetal.price != null && liveMetal.price > 0) {
          const currentValue = Number(((h.quantity || 0) * liveMetal.price).toFixed(2));
          const unrealizedPnL = Number((currentValue - (h.totalInvested || 0)).toFixed(2));
          const unrealizedPnLPercent = (h.totalInvested || 0) > 0 ? Number(((unrealizedPnL / h.totalInvested) * 100).toFixed(2)) : 0;
          return {
            ...h,
            currentPrice: liveMetal.price,
            currentValue,
            unrealizedPnL,
            unrealizedPnLPercent,
          };
        }
        return h;
      });
      holdingsRef.current = updated;
      return updated;
    });
  }, [metals]);

  // Calculated Portfolio Totals strictly from user state and real market quotes
  const portfolioTotalValue = holdings.reduce((sum, h) => sum + h.currentValue, 0);
  const portfolioTotalInvested = holdings.reduce((sum, h) => sum + h.totalInvested, 0);
  const portfolioTotalPnL = portfolioTotalValue - portfolioTotalInvested;
  const portfolioTotalPnLPercent = portfolioTotalInvested > 0 ? (portfolioTotalPnL / portfolioTotalInvested) * 100 : 0;
  const portfolioRealizedPnL = transactions.reduce((sum, tx) => sum + (tx.realizedPnL || 0), 0);

  const openMetalDetail = (metalId: string) => {
    setSelectedMetalId(metalId);
    setActiveTab('trade');
  };

  const toggleWatchlist = (metalId: string) => {
    setWatchlist((prev) => {
      if (prev.includes(metalId)) {
        addToast('info', 'Watchlist Updated', 'Removed metal from watchlist');
        return prev.filter((id) => id !== metalId);
      } else {
        addToast('success', 'Watchlist Updated', 'Added metal to watchlist');
        return [...prev, metalId];
      }
    });
  };

  const addPriceAlert = (metalId: string, targetPrice: number, condition: 'ABOVE' | 'BELOW') => {
    const metal = metals.find((m) => m.id === metalId);
    if (!metal) return;

    const newAlert: PriceAlert = {
      id: Date.now().toString(),
      metalId,
      metalName: metal.name,
      symbol: metal.symbol,
      targetPrice,
      condition,
      createdAt: new Date().toISOString().split('T')[0],
      active: true,
    };

    setPriceAlerts((prev) => [newAlert, ...prev]);
    addToast('success', 'Price Alert Set', `We will alert you when ${metal.symbol} moves ${condition.toLowerCase()} ₹${targetPrice}`);
  };

  const deletePriceAlert = (alertId: string) => {
    setPriceAlerts((prev) => prev.filter((a) => a.id !== alertId));
    addToast('info', 'Alert Removed', 'Price alert has been deleted.');
  };

  const openBuyModal = (metal: MetalItem) => setBuyMetal(metal);
  const closeBuyModal = () => setBuyMetal(null);

  const openSellModal = (metal: MetalItem) => setSellMetal(metal);
  const closeSellModal = () => setSellMetal(null);

  // CORE TRADING ENGINE (MULTI-MODE: PAPER SANDBOX & LIVE BROKER ADAPTER)
  const placeOrder = useCallback(async (params: {
    metal: MetalItem;
    side: 'BUY' | 'SELL';
    orderType: 'MARKET' | 'LIMIT';
    quantity: number;
    unit: 'kg' | 'tonne' | 'gram';
    limitPrice?: number;
  }): Promise<{ success: boolean; orderId?: string; reason?: string }> => {
    const { metal, side, orderType, quantity, unit, limitPrice } = params;

    idSeq += 1;
    const orderRef = `MX-JMD-${Date.now().toString(36).toUpperCase()}-${idSeq}`;
    const orderId = `#JMD-${Date.now()}-${idSeq}`;
    const nowStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const nowExecStr = nowStr + ' ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST';

    // 1. Guard against DISCONNECTED feed
    if (feedStatus === 'DISCONNECTED') {
      const reason = 'Market data feed is DISCONNECTED. Cannot execute trades without active pricing.';
      addToast('alert', 'Order Blocked', reason);
      return { success: false, reason };
    }

    // 2. Guard against UNAVAILABLE instruments
    if (metal.dataType === 'UNAVAILABLE' || metal.price == null || metal.price <= 0) {
      const reason = `Market data is UNAVAILABLE for ${metal.name}. Order submission disabled.`;
      const rejectedOrder: JMDOrder = {
        id: orderId,
        metalId: metal.id,
        metalName: metal.name,
        symbol: metal.symbol,
        type: side,
        orderType,
        limitPrice,
        quantity,
        unit,
        pricePerUnit: 0,
        grossValue: 0,
        gstAmount: 0,
        exchangeCharges: 0,
        totalValue: 0,
        status: 'Rejected',
        rejectionReason: 'Pricing feed UNAVAILABLE on source exchange',
        orderDate: nowStr,
        referenceId: orderRef,
        isPaperTrade: tradingMode === 'PAPER',
      };
      setOrders((prev) => [rejectedOrder, ...prev]);
      addToast('alert', 'Order Rejected', reason);
      return { success: false, reason };
    }

    // 3. Guard against invalid quantity
    if (quantity <= 0 || isNaN(quantity)) {
      const reason = 'Invalid quantity: Must be greater than 0.';
      addToast('alert', 'Invalid Quantity', reason);
      return { success: false, reason };
    }

    // 4. Guard limit order missing price
    if (orderType === 'LIMIT' && (!limitPrice || limitPrice <= 0)) {
      const reason = 'Invalid limit price: Must be greater than 0.';
      addToast('alert', 'Invalid Price', reason);
      return { success: false, reason };
    }

    // =========================================================================
    // LIVE MODE EXECUTION BRANCH (REAL BROKER ADAPTER ONLY — NEVER SIMULATED)
    // =========================================================================
    if (tradingMode === 'LIVE') {
      if (userProfile.kycStatus !== 'VERIFIED') {
        const reason = 'Live Trading requires completed KYC verification. Please complete identity verification.';
        setOnboardingModalOpen(true);
        addToast('alert', 'KYC Required', reason);
        return { success: false, reason };
      }

      const idempotencyKey = `live_idem_${Date.now()}_${idSeq}_${Math.random().toString(36).substring(2, 8)}`;

      try {
        const headers = await getAuthHeaders();
        const response = await fetch('/api/trading/order', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            instrument: metal.id,
            side,
            orderType,
            quantity,
            unit,
            price: metal.price,
            limitPrice: limitPrice || null,
            idempotencyKey,
            tradingMode: 'LIVE',
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          const reason = data.reason || data.error || 'Live broker rejected the order request.';
          const rejectedOrder: JMDOrder = {
            id: orderId,
            metalId: metal.id,
            metalName: metal.name,
            symbol: metal.symbol,
            type: side,
            orderType,
            limitPrice,
            quantity,
            unit,
            pricePerUnit: metal.price,
            grossValue: quantity * metal.price,
            gstAmount: 0,
            exchangeCharges: 0,
            totalValue: 0,
            status: 'Rejected',
            rejectionReason: reason,
            orderDate: nowStr,
            referenceId: orderRef,
            isPaperTrade: false,
          };
          setOrders((prev) => [rejectedOrder, ...prev]);
          addToast('alert', 'Live Order Rejected', reason);
          if (side === 'BUY') closeBuyModal();
          if (side === 'SELL') closeSellModal();
          return { success: false, reason };
        }

        // If a real broker accepted or filled the order
        const liveOrder = data.order;
        const liveJmdOrder: JMDOrder = {
          id: liveOrder.orderId || orderId,
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          type: side,
          orderType,
          limitPrice,
          quantity,
          unit,
          pricePerUnit: liveOrder.price || metal.price,
          grossValue: liveOrder.filledQuantity * (liveOrder.price || metal.price),
          gstAmount: 0,
          exchangeCharges: 0,
          totalValue: liveOrder.filledQuantity * (liveOrder.price || metal.price),
          status: liveOrder.status === 'COMPLETED' ? 'Completed' : 'Open',
          orderDate: nowStr,
          executionDate: nowExecStr,
          referenceId: liveOrder.providerOrderId || orderRef,
          isPaperTrade: false,
        };

        setOrders((prev) => [liveJmdOrder, ...prev]);
        addToast('success', 'Live Order Submitted', `Order placed with broker: ${liveJmdOrder.id}`);
        if (side === 'BUY') closeBuyModal();
        if (side === 'SELL') closeSellModal();
        return { success: true, orderId: liveJmdOrder.id };
      } catch (err: any) {
        const reason = `Network error connecting to execution backend: ${err.message}`;
        addToast('alert', 'Execution Error', reason);
        return { success: false, reason };
      }
    }

    // =========================================================================
    // PAPER MODE EXECUTION BRANCH (LOCAL PAPER TRADING SANDBOX)
    // =========================================================================
    // 5. BUY WORKFLOW
    if (side === 'BUY') {
      const isImmediateFill = orderType === 'MARKET' || (orderType === 'LIMIT' && limitPrice != null && limitPrice >= metal.price);
      const execPrice = isImmediateFill ? metal.price : (limitPrice || metal.price);

      const grossValue = quantity * execPrice;
      const gstAmount = Number((grossValue * 0.03).toFixed(2));
      const exchangeCharges = 150.00;
      const totalCost = Number((grossValue + gstAmount + exchangeCharges).toFixed(2));

      // Calculate available funds strictly taking into account existing open buy limit orders
      const currentReservedCash = ordersRef.current
        .filter((o) => o.status === 'Open' && o.type === 'BUY' && o.orderType === 'LIMIT')
        .reduce((sum, o) => sum + (o.totalValue || 0), 0);
      const currentAvailableCash = Math.max(0, walletBalanceRef.current - currentReservedCash);

      // Guard insufficient available cash
      if (currentAvailableCash < totalCost) {
        const reason = `Insufficient available cash: Required ₹${totalCost.toLocaleString('en-IN')} (Available: ₹${currentAvailableCash.toLocaleString('en-IN')}${currentReservedCash > 0 ? `, Reserved in Limit Orders: ₹${currentReservedCash.toLocaleString('en-IN')}` : ''})`;
        const rejectedOrder: JMDOrder = {
          id: orderId,
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          type: 'BUY',
          orderType,
          limitPrice,
          quantity,
          unit,
          pricePerUnit: execPrice,
          grossValue,
          gstAmount,
          exchangeCharges,
          totalValue: totalCost,
          status: 'Rejected',
          rejectionReason: 'Insufficient available wallet balance (after limit reservations)',
          orderDate: nowStr,
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setOrders((prev) => [rejectedOrder, ...prev]);
        addToast('alert', 'Insufficient Available Funds', reason);
        return { success: false, reason };
      }

      if (isImmediateFill) {
        // Deduct wallet balance
        const updatedCash = walletBalanceRef.current - totalCost;
        setWalletBalance(updatedCash);
        walletBalanceRef.current = updatedCash;

        // Update Holdings with weighted average price
        let updatedHoldings: PortfolioHolding[];
        const existing = holdingsRef.current.find((h) => h.metalId === metal.id);
        if (existing) {
          const newQty = existing.quantity + quantity;
          const newInvested = existing.totalInvested + totalCost;
          const newAvg = newInvested / newQty;
          const newVal = newQty * metal.price;
          const newPnL = newVal - newInvested;
          updatedHoldings = holdingsRef.current.map((h) =>
            h.metalId === metal.id
              ? {
                  ...h,
                  quantity: newQty,
                  avgBuyPrice: Number(newAvg.toFixed(2)),
                  totalInvested: Number(newInvested.toFixed(2)),
                  currentPrice: metal.price!,
                  currentValue: Number(newVal.toFixed(2)),
                  unrealizedPnL: Number(newPnL.toFixed(2)),
                  unrealizedPnLPercent: newInvested > 0 ? Number(((newPnL / newInvested) * 100).toFixed(2)) : 0,
                }
              : h
          );
        } else {
          const color = metal.symbol === 'CU' ? '#B87333' : metal.symbol === 'AU' ? '#F5B041' : metal.symbol === 'FE' ? '#8C6239' : '#3B82F6';
          updatedHoldings = [
            ...holdingsRef.current,
            {
              id: `h-${Date.now()}-${idSeq}`,
              metalId: metal.id,
              metalName: metal.name,
              symbol: metal.symbol,
              unit,
              quantity,
              avgBuyPrice: metal.price,
              currentPrice: metal.price,
              totalInvested: totalCost,
              currentValue: totalCost,
              unrealizedPnL: 0,
              unrealizedPnLPercent: 0,
              color,
            },
          ];
        }
        setHoldings(updatedHoldings);
        holdingsRef.current = updatedHoldings;

        // Record Transaction
        const newTx: Transaction = {
          id: `tx-${Date.now()}-${idSeq}`,
          type: 'BUY',
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          quantity,
          unit,
          pricePerUnit: execPrice,
          amount: totalCost,
          timestamp: new Date(),
          status: 'COMPLETED',
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setTransactions((prev) => [newTx, ...prev]);

        // Record Filled Order
        const newOrder: JMDOrder = {
          id: orderId,
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          type: 'BUY',
          orderType,
          limitPrice,
          quantity,
          unit,
          pricePerUnit: execPrice,
          grossValue,
          gstAmount,
          exchangeCharges,
          totalValue: totalCost,
          status: 'Completed',
          orderDate: nowStr,
          executionDate: nowExecStr,
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setOrders((prev) => [newOrder, ...prev]);

        addToast('success', 'Paper Order Executed (BUY)', `Bought ${quantity} ${unit} of ${metal.name} @ ₹${execPrice.toFixed(2)}`);
        recordSnapshot(updatedCash, updatedHoldings);
        closeBuyModal();
        return { success: true, orderId };
      } else {
        // Open Limit Order - Reserves cash without deducting from cash immediately
        const openOrder: JMDOrder = {
          id: orderId,
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          type: 'BUY',
          orderType,
          limitPrice,
          quantity,
          unit,
          pricePerUnit: limitPrice || metal.price,
          grossValue,
          gstAmount,
          exchangeCharges,
          totalValue: totalCost,
          status: 'Open',
          orderDate: nowStr,
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setOrders((prev) => [openOrder, ...prev]);
        addToast('info', 'Limit Buy Order Placed', `Order ${orderId} open for ${quantity} ${unit} @ limit ₹${limitPrice} (₹${totalCost.toLocaleString('en-IN')} reserved)`);
        closeBuyModal();
        return { success: true, orderId };
      }
    }

    // 6. SELL WORKFLOW
    if (side === 'SELL') {
      const existing = holdingsRef.current.find((h) => h.metalId === metal.id);
      const currentReservedQty = ordersRef.current
        .filter((o) => o.status === 'Open' && o.type === 'SELL' && o.orderType === 'LIMIT' && o.metalId === metal.id)
        .reduce((sum, o) => sum + (o.quantity || 0), 0);
      const currentAvailableQty = Math.max(0, (existing?.quantity || 0) - currentReservedQty);

      if (!existing || currentAvailableQty < quantity) {
        const reason = `Insufficient available holdings: You have ${currentAvailableQty} ${unit} available (${currentReservedQty} ${unit} reserved in open sell limit orders)`;
        const rejectedOrder: JMDOrder = {
          id: orderId,
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          type: 'SELL',
          orderType,
          limitPrice,
          quantity,
          unit,
          pricePerUnit: metal.price,
          grossValue: 0,
          gstAmount: 0,
          exchangeCharges: 0,
          totalValue: 0,
          status: 'Rejected',
          rejectionReason: 'Insufficient available asset quantity in portfolio (after limit reservations)',
          orderDate: nowStr,
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setOrders((prev) => [rejectedOrder, ...prev]);
        addToast('alert', 'Insufficient Holdings', reason);
        return { success: false, reason };
      }

      const isImmediateFill = orderType === 'MARKET' || (orderType === 'LIMIT' && limitPrice != null && limitPrice <= metal.price);
      const execPrice = isImmediateFill ? metal.price : (limitPrice || metal.price);

      const grossValue = quantity * execPrice;
      const gstAmount = Number((grossValue * 0.03).toFixed(2));
      const exchangeCharges = 150.00;
      const netProceeds = Math.max(0, Number((grossValue - gstAmount - exchangeCharges).toFixed(2)));

      if (isImmediateFill) {
        // Calculate Realized P&L
        const costBasisForSold = (quantity / existing.quantity) * existing.totalInvested;
        const realizedPnL = Number((netProceeds - costBasisForSold).toFixed(2));

        // Credit wallet
        const updatedCash = walletBalanceRef.current + netProceeds;
        setWalletBalance(updatedCash);
        walletBalanceRef.current = updatedCash;

        // Update Holdings (reduce or clear)
        let updatedHoldings: PortfolioHolding[];
        const remainingQty = existing.quantity - quantity;
        if (remainingQty <= 0.0001) {
          updatedHoldings = holdingsRef.current.filter((h) => h.metalId !== metal.id);
        } else {
          const ratio = remainingQty / existing.quantity;
          const newInvested = existing.totalInvested * ratio;
          const newVal = remainingQty * metal.price!;
          const newPnL = newVal - newInvested;
          updatedHoldings = holdingsRef.current.map((h) =>
            h.metalId === metal.id
              ? {
                  ...h,
                  quantity: Number(remainingQty.toFixed(3)),
                  totalInvested: Number(newInvested.toFixed(2)),
                  currentPrice: metal.price!,
                  currentValue: Number(newVal.toFixed(2)),
                  unrealizedPnL: Number(newPnL.toFixed(2)),
                  unrealizedPnLPercent: newInvested > 0 ? Number(((newPnL / newInvested) * 100).toFixed(2)) : 0,
                  realizedPnL: (h.realizedPnL || 0) + realizedPnL,
                }
              : h
          );
        }
        setHoldings(updatedHoldings);
        holdingsRef.current = updatedHoldings;

        // Record Transaction
        const newTx: Transaction = {
          id: `tx-${Date.now()}-${idSeq}`,
          type: 'SELL',
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          quantity,
          unit,
          pricePerUnit: execPrice,
          amount: netProceeds,
          realizedPnL,
          timestamp: new Date(),
          status: 'COMPLETED',
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setTransactions((prev) => [newTx, ...prev]);

        // Record Filled Order
        const newOrder: JMDOrder = {
          id: orderId,
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          type: 'SELL',
          orderType,
          limitPrice,
          quantity,
          unit,
          pricePerUnit: execPrice,
          grossValue,
          gstAmount,
          exchangeCharges,
          totalValue: netProceeds,
          realizedPnL,
          status: 'Completed',
          orderDate: nowStr,
          executionDate: nowExecStr,
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setOrders((prev) => [newOrder, ...prev]);

        const pnlStr = realizedPnL >= 0 ? `+₹${realizedPnL.toLocaleString('en-IN')}` : `-₹${Math.abs(realizedPnL).toLocaleString('en-IN')}`;
        addToast('success', 'Paper Order Executed (SELL)', `Sold ${quantity} ${unit} of ${metal.name} @ ₹${execPrice.toFixed(2)} (P&L: ${pnlStr})`);
        recordSnapshot(updatedCash, updatedHoldings);
        closeSellModal();
        return { success: true, orderId };
      } else {
        // Open Limit Order - Reserves holding quantity without reducing holding immediately
        const openOrder: JMDOrder = {
          id: orderId,
          metalId: metal.id,
          metalName: metal.name,
          symbol: metal.symbol,
          type: 'SELL',
          orderType,
          limitPrice,
          quantity,
          unit,
          pricePerUnit: limitPrice || metal.price,
          grossValue,
          gstAmount,
          exchangeCharges,
          totalValue: netProceeds,
          status: 'Open',
          orderDate: nowStr,
          referenceId: orderRef,
          isPaperTrade: true,
        };
        setOrders((prev) => [openOrder, ...prev]);
        addToast('info', 'Limit Sell Order Placed', `Order ${orderId} open for ${quantity} ${unit} @ limit ₹${limitPrice} (${quantity} ${unit} reserved)`);
        closeSellModal();
        return { success: true, orderId };
      }
    }

    return { success: false, reason: 'Invalid order parameters' };
  }, [
    addToast,
    closeBuyModal,
    closeSellModal,
    feedStatus,
    recordSnapshot,
    tradingMode,
    userProfile.kycStatus,
  ]);

  const executeBuyOrder = (metal: MetalItem, quantity: number, unit: 'kg' | 'tonne' | 'gram', totalAmount: number): boolean => {
    const res = placeOrder({ metal, side: 'BUY', orderType: 'MARKET', quantity, unit });
    return res.success;
  };

  const executeSellOrder = (metal: MetalItem, quantity: number, unit: 'kg' | 'tonne' | 'gram', totalAmount: number): boolean => {
    const res = placeOrder({ metal, side: 'SELL', orderType: 'MARKET', quantity, unit });
    return res.success;
  };

  const closePosition = useCallback((metalId: string): boolean => {
    const holding = holdingsRef.current.find((h) => h.metalId === metalId);
    if (!holding || holding.quantity <= 0) {
      addToast('alert', 'No Position Found', 'You do not hold an active position in this metal.');
      return false;
    }
    const metal = metals.find((m) => m.id === metalId);
    if (!metal || metal.dataType === 'UNAVAILABLE' || metal.price == null || metal.price <= 0) {
      addToast('alert', 'Close Position Failed', `Market data is UNAVAILABLE for ${holding.metalName}. Cannot liquidate at live spot.`);
      return false;
    }

    const res = placeOrder({
      metal,
      side: 'SELL',
      orderType: 'MARKET',
      quantity: holding.quantity,
      unit: holding.unit,
    });

    if (res.success) {
      addToast('success', 'Position Closed', `Completely closed position of ${holding.quantity} ${holding.unit} ${holding.metalName}.`);
      return true;
    }
    return false;
  }, [metals, placeOrder, addToast]);

  const requestPhysicalConversion = (_productId: string, _weightKg: number, _address: string, _totalCost: number): boolean => {
    addToast('info', 'Physical Delivery Unavailable', 'Physical conversion and delivery require live custody infrastructure. This feature is coming soon.');
    return false;
  };

  const depositWalletFunds = (amount: number) => {
    setWalletBalance((prev) => {
      const updated = prev + amount;
      walletBalanceRef.current = updated;
      recordSnapshot(updated);
      return updated;
    });

    idSeq += 1;
    const newTx: Transaction = {
      id: `tx-${Date.now()}-${idSeq}`,
      type: 'DEPOSIT',
      amount,
      timestamp: new Date(),
      status: 'COMPLETED',
      referenceId: `JMD-SIM-DEP-${Date.now().toString(36).toUpperCase()}-${idSeq}`,
      isPaperTrade: true,
    };
    setTransactions((prev) => [newTx, ...prev]);
    addToast('success', 'Simulated Funds Added', `Added ₹${(amount ?? 0).toLocaleString('en-IN')} to your paper trading balance.`);
  };

  const withdrawWalletFunds = (_amount: number): boolean => {
    addToast('alert', 'Withdrawals Unavailable', 'Withdrawals are unavailable in Paper Trading.');
    return false;
  };

  const cancelOrder = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Cancelled' as const } : o))
    );
    addToast('alert', 'Order Cancelled', `Order ${orderId} has been successfully cancelled.`);
  }, [addToast]);

  const [companyInventory, setCompanyInventory] = useState<CompanyInventoryItem[]>([]);
  const [inventoryAdjustments, setInventoryAdjustments] = useState<InventoryAdjustment[]>([]);
  const [marketSessions, setMarketSessions] = useState<MarketSessionConfig[]>([]);
  const [marketNews, setMarketNews] = useState<MarketNewsItem[]>([]);
  const [announcements, setAnnouncements] = useState<JMDAnnouncement[]>([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<AdminAuditLog[]>([]);

  // Admin endpoints are authorized purely by the caller's authenticated
  // Supabase session; the server looks up their role in the database.
  // The frontend never sends an admin secret, key, or role of any kind.
  const getAdminHeaders = useCallback(async () => {
    return getAuthHeaders();
  }, [getAuthHeaders]);

  const fetchCompanyInventory = useCallback(async () => {
    try {
      const res = await fetch('/api/inventory/company-inventory');
      if (res.ok) {
        const json = await res.json();
        if (json.inventory) setCompanyInventory(json.inventory);
      }
    } catch (err) {
      console.error('Failed to fetch company inventory:', err);
    }
  }, []);

  const fetchInventoryAdjustments = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/inventory-adjustments', {
        headers: await getAdminHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.adjustments) setInventoryAdjustments(json.adjustments);
      }
    } catch (err) {
      console.error('Failed to fetch inventory adjustments:', err);
    }
  }, [getAdminHeaders]);

  const createInventoryAdjustment = useCallback(async (params: {
    metal_id: string;
    adjustment_type: 'INFLOW' | 'OUTFLOW' | 'RESERVE' | 'RELEASE_RESERVE' | 'AUDIT_CORRECTION';
    tonnes: number;
    reason: string;
  }) => {
    try {
      const res = await fetch('/api/admin/inventory-adjustments', {
        method: 'POST',
        headers: await getAdminHeaders(),
        body: JSON.stringify(params),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast('success', 'Inventory Adjusted', json.message || 'Inventory adjustment applied.');
        await fetchCompanyInventory();
        await fetchInventoryAdjustments();
        return { success: true, message: json.message };
      }
      addToast('alert', 'Adjustment Failed', json.message || 'Failed to adjust inventory.');
      return { success: false, message: json.message };
    } catch (err: any) {
      addToast('alert', 'Error', err.message || 'Adjustment network error');
      return { success: false, message: err.message };
    }
  }, [getAdminHeaders, addToast, fetchCompanyInventory, fetchInventoryAdjustments]);

  const updateCompanyInventoryItem = useCallback(async (params: {
    metal_id: string;
    total_tonnes?: number;
    vault_allocated_tonnes?: number;
    reserved_tonnes?: number;
    warehouse_location?: string;
    purity?: string;
  }) => {
    try {
      const res = await fetch('/api/admin/company-inventory', {
        method: 'POST',
        headers: await getAdminHeaders(),
        body: JSON.stringify(params),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast('success', 'Inventory Updated', json.message || 'Item updated.');
        await fetchCompanyInventory();
        return { success: true, message: json.message };
      }
      return { success: false, message: json.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }, [getAdminHeaders, addToast, fetchCompanyInventory]);

  const fetchMarketSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/market/sessions');
      if (res.ok) {
        const json = await res.json();
        if (json.sessions) setMarketSessions(json.sessions);
      }
    } catch (err) {
      console.error('Failed to fetch market sessions:', err);
    }
  }, []);

  const updateMarketSessionConfig = useCallback(async (params: {
    market_code: string;
    session_name?: string;
    open_time_ist?: string;
    close_time_ist?: string;
    is_active?: boolean;
    holiday_schedule?: string[];
  }) => {
    try {
      const res = await fetch('/api/admin/market-sessions-config', {
        method: 'POST',
        headers: await getAdminHeaders(),
        body: JSON.stringify(params),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast('success', 'Session Updated', 'Market session config updated.');
        await fetchMarketSessions();
        return { success: true, message: json.message };
      }
      return { success: false, message: json.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }, [getAdminHeaders, addToast, fetchMarketSessions]);

  const fetchMarketNews = useCallback(async (filters?: { category?: string; sentiment?: string; query?: string }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.category) params.set('category', filters.category);
      if (filters?.sentiment) params.set('sentiment', filters.sentiment);
      if (filters?.query) params.set('query', filters.query);

      const res = await fetch(`/api/news/market-news?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.news) setMarketNews(json.news);
      }
    } catch (err) {
      console.error('Failed to fetch market news:', err);
    }
  }, []);

  const publishMarketNews = useCallback(async (newsItem: Partial<MarketNewsItem>) => {
    try {
      const res = await fetch('/api/admin/market-news', {
        method: 'POST',
        headers: await getAdminHeaders(),
        body: JSON.stringify(newsItem),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast('success', 'News Published', 'Market news item published.');
        await fetchMarketNews();
        return { success: true, message: json.message };
      }
      return { success: false, message: json.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }, [getAdminHeaders, addToast, fetchMarketNews]);

  const deleteMarketNews = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/admin/market-news/${id}`, {
        method: 'DELETE',
        headers: await getAdminHeaders(),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast('info', 'News Removed', 'Market news item deleted.');
        await fetchMarketNews();
        return { success: true, message: json.message };
      }
      return { success: false, message: json.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }, [getAdminHeaders, addToast, fetchMarketNews]);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await fetch('/api/announcements/jmd-announcements');
      if (res.ok) {
        const json = await res.json();
        if (json.announcements) setAnnouncements(json.announcements);
      }
    } catch (err) {
      console.error('Failed to fetch announcements:', err);
    }
  }, []);

  const publishAnnouncement = useCallback(async (ann: Partial<JMDAnnouncement>) => {
    try {
      const res = await fetch('/api/admin/jmd-announcements', {
        method: 'POST',
        headers: await getAdminHeaders(),
        body: JSON.stringify(ann),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast('success', 'Announcement Published', 'Corporate announcement posted.');
        await fetchAnnouncements();
        return { success: true, message: json.message };
      }
      return { success: false, message: json.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }, [getAdminHeaders, addToast, fetchAnnouncements]);

  const deleteAnnouncement = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/admin/jmd-announcements/${id}`, {
        method: 'DELETE',
        headers: await getAdminHeaders(),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        addToast('info', 'Announcement Deleted', 'Announcement removed.');
        await fetchAnnouncements();
        return { success: true, message: json.message };
      }
      return { success: false, message: json.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }, [getAdminHeaders, addToast, fetchAnnouncements]);

  const fetchAdminAuditLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/audit-logs', {
        headers: await getAdminHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.logs) setAdminAuditLogs(json.logs);
      }
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    }
  }, [getAdminHeaders]);

  // Initial fetch for shared public feeds
  useEffect(() => {
    fetchCompanyInventory();
    fetchMarketSessions();
    fetchMarketNews();
    fetchAnnouncements();
  }, [fetchCompanyInventory, fetchMarketSessions, fetchMarketNews, fetchAnnouncements]);

  return (
    <MetalContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedMetalId,
        setSelectedMetalId,
        openMetalDetail,
        userProfile,
        updateUserProfile,
        authUser,
        userProfileData,
        kycSession,
        tradingAccount,
        tradingMode,
        setTradingMode,
        executionStatus,
        authModalOpen,
        setAuthModalOpen,
        authModalView,
        setAuthModalView,
        onboardingModalOpen,
        setOnboardingModalOpen,
        signIn,
        signUp,
        signOut,
        resetPassword,
        submitKyc,
        verifyDevEmail,
        resendVerificationEmail,
        orderAuditLogs,
        metals,
        walletBalance,
        holdings,
        transactions,
        orders,
        priceAlerts,
        physicalOrders,
        watchlist,
        accountSnapshots,
        resetPaperTradingAccount,
        marketStatus,
        feedStatus,
        feedProvider,
        lastUpdatedTime,
        lastUpdatedTimestamp,
        usdInrRate,
        reservedBalance,
        availableBalance,
        getAvailableHoldingQty,
        getReservedHoldingQty,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        toggleWatchlist,
        addPriceAlert,
        deletePriceAlert,
        cancelOrder,
        buyMetal,
        openBuyModal,
        closeBuyModal,
        executeBuyOrder,
        sellMetal,
        openSellModal,
        closeSellModal,
        executeSellOrder,
        placeOrder,
        closePosition,
        requestPhysicalConversion,
        depositWalletFunds,
        withdrawWalletFunds,
        toasts,
        addToast,
        removeToast,
        portfolioTotalValue,
        portfolioTotalInvested,
        portfolioTotalPnL,
        portfolioTotalPnLPercent,
        portfolioRealizedPnL,
        refreshMarketData,
        companyInventory,
        inventoryAdjustments,
        fetchCompanyInventory,
        fetchInventoryAdjustments,
        createInventoryAdjustment,
        updateCompanyInventoryItem,
        marketSessions,
        fetchMarketSessions,
        updateMarketSessionConfig,
        marketNews,
        fetchMarketNews,
        publishMarketNews,
        deleteMarketNews,
        announcements,
        fetchAnnouncements,
        publishAnnouncement,
        deleteAnnouncement,
        adminAuditLogs,
        fetchAdminAuditLogs,
      }}
    >
      {children}
    </MetalContext.Provider>
  );
};

export const useMetal = () => {
  const context = useContext(MetalContext);
  if (!context) {
    throw new Error('useMetal must be used within a MetalProvider');
  }
  return context;
};
