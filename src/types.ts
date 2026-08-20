export type MetalCategory = 'Industrial' | 'Precious' | 'Scrap';

export interface ProviderCapabilityItem {
  id: string;
  instrument: string;
  symbol: string;
  provider: string;
  providerSymbol: string;
  underlyingInstrumentName: string;
  exchange: string;
  currency: string;
  providerUnit: string;
  convertedUnit: string;
  dataType: 'UNDERLYING' | 'PROXY' | 'UNAVAILABLE';
  feedType: 'FUTURES' | 'SPOT_PROXY' | 'ETF' | 'PHYSICAL_SPOT' | 'INDEX' | 'UNAVAILABLE';
  status: 'LIVE' | 'DELAYED' | 'CLOSED' | 'UNAVAILABLE' | 'DISCONNECTED';
  isProxy: 'YES' | 'NO';
  updateMechanism: string;
  conversionFormula: string;
  lastProviderTimestamp: string;
  notes: string;
}

export interface MetalItem {
  id: string;
  name: string;
  symbol: string;
  category: MetalCategory;
  price: number | null; // in ₹ per kg or per gram for gold/silver
  unit: 'kg' | 'tonne' | 'gram';
  change24h: number | null; // percentage e.g. +2.45 or -1.20 (null when unavailable)
  changeAmount: number | null;
  high24h: number | null;
  low24h: number | null;
  volume24h: number | null; // in tonnes or kg
  dataType?: 'UNDERLYING' | 'PROXY' | 'UNAVAILABLE';
  status?: 'LIVE' | 'DELAYED' | 'CLOSED' | 'UNAVAILABLE' | 'DISCONNECTED';
  provider?: string;
  providerSymbol?: string;
  marketCap: string;
  inventoryTonnes: number;
  purity: string;
  description: string;
  sparkline: number[];
  imageUrl?: string;
  popular?: boolean;
  topGainer?: boolean;
  topLoser?: boolean;
}

export interface Candle {
  timestamp: number;
  timeString: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OrderBookEntry {
  price: number;
  quantity: number;
  total: number;
}

export interface AccountSnapshot {
  timestamp: number;
  timeString: string;
  dateStr: string;
  cash: number;
  positionsValue: number;
  totalNAV: number;
}

export interface PortfolioHolding {
  id: string;
  metalId: string;
  metalName: string;
  symbol: string;
  unit: 'kg' | 'tonne' | 'gram';
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  totalInvested: number;
  currentValue: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  realizedPnL?: number;
  color: string;
}

export interface Transaction {
  id: string;
  type: 'BUY' | 'SELL' | 'CONVERT_PHYSICAL' | 'DEPOSIT' | 'WITHDRAW' | 'CLOSE_POSITION';
  metalId?: string;
  metalName?: string;
  symbol?: string;
  quantity?: number;
  unit?: string;
  pricePerUnit?: number;
  amount: number;
  realizedPnL?: number;
  timestamp: Date;
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'CANCELLED';
  referenceId: string;
  isPaperTrade?: boolean;
}

export interface PhysicalProduct {
  id: string;
  metalId: string;
  metalName: string;
  formName: string; // e.g., "Copper Sheet 99.9%", "Copper Rod 10kg", "Iron Block 50kg"
  purity: string;
  weightKg: number;
  makingChargesPerKg: number;
  deliveryDays: string;
  image: string;
  description: string;
}

export interface PhysicalOrder {
  id: string;
  productName: string;
  metalSymbol: string;
  weightKg: number;
  totalCost: number;
  orderDate: string;
  estimatedDelivery: string;
  status: 'Processing' | 'In Vault' | 'Dispatched' | 'In Transit' | 'Delivered';
  trackingNumber: string;
  address: string;
  certificateNo: string;
  purity: string;
}

export interface PriceAlert {
  id: string;
  metalId: string;
  metalName: string;
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
  createdAt: string;
  active: boolean;
}

export interface JMDOrder {
  id: string; // e.g. "#JMD-10482"
  metalId: string;
  metalName: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  orderType?: 'MARKET' | 'LIMIT';
  limitPrice?: number;
  quantity: number;
  unit: 'kg' | 'tonne' | 'gram';
  pricePerUnit: number;
  grossValue: number;
  gstAmount: number;
  exchangeCharges: number;
  totalValue: number;
  realizedPnL?: number;
  status: 'Open' | 'Completed' | 'Cancelled' | 'Rejected';
  rejectionReason?: string;
  orderDate: string;
  executionDate?: string;
  referenceId: string;
  isPaperTrade?: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  category: 'Global Market' | 'Mining' | 'Industry' | 'Prices';
  source: string;
  timeAgo: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  impact: 'High' | 'Medium' | 'Low';
  readTime: string;
  imageUrl?: string;
}

export type TimeFrame = '1m' | '5m' | '15m' | '30m' | '1H' | '4H' | '1D' | '1W' | '1M';
export type ChartType = 'Candlestick' | 'Area' | 'Line';

// ==========================================
// V1 USER, AUTH & ONBOARDING DOMAIN TYPES
// ==========================================

export type OnboardingStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'RESTRICTED';
export type AccountStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
export type KycStatus = 'NOT_STARTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type TradingMode = 'PAPER' | 'LIVE';

export type LiveOrderStatus =
  | 'CREATED'
  | 'SUBMITTED'
  | 'OPEN'
  | 'PARTIALLY_FILLED'
  | 'FILLED'
  | 'CANCEL_PENDING'
  | 'CANCELLED'
  | 'REJECTED'
  | 'FAILED';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  emailVerified: boolean;
  role: 'user' | 'admin' | 'compliance';
  createdAt: string;
}

export interface UserProfileData {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  country: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  onboardingStatus: OnboardingStatus;
  accountStatus: AccountStatus;
  role: 'user' | 'admin' | 'compliance';
  createdAt: string;
  updatedAt: string;
}

export interface KycSession {
  id: string;
  userId: string;
  provider: 'MOCK_DEV' | 'LIVE_KYC_PROVIDER';
  providerReference: string;
  idType: 'PAN' | 'AADHAAR' | 'PASSPORT' | 'DRIVING_LICENSE';
  idNumberMasked: string;
  status: KycStatus;
  rejectionReason?: string;
  submittedAt?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TradingAccount {
  id: string;
  userId: string;
  provider: 'PAPER' | 'LIVE_BROKER';
  providerAccountId: string | null;
  status: AccountStatus | 'NOT_CONNECTED';
  currency: string;
  liveTradingEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccountBalances {
  availableBalance: number | null;
  usedMargin: number | null;
  withdrawableBalance: number | null;
  positionsValue: number | null;
  unrealizedPnL: number | null;
  realizedPnL: number | null;
  totalNAV: number | null;
  currency: string;
  isAuthoritativeLive: boolean;
  statusMessage?: string;
  lastSyncedAt: string;
}

export interface OrderAuditLog {
  id: string;
  internalOrderId: string;
  idempotencyKey: string;
  userId: string;
  provider: string;
  providerOrderId?: string;
  instrument: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  unit: string;
  orderType: 'MARKET' | 'LIMIT';
  limitPrice?: number;
  submittedAt: string;
  updatedAt: string;
  status: LiveOrderStatus;
  executionPrice?: number;
  filledQuantity?: number;
  fees?: number;
  rejectionReason?: string;
  events?: {
    eventType: string;
    fromStatus?: string;
    toStatus: string;
    timestamp: string;
    details?: string;
  }[];
}

export interface ExecutionProviderStatus {
  providerName: string;
  liveExecutionEnabled: boolean;
  isConnected: boolean;
  requiresCredentials: boolean;
  missingEnvKeys: string[];
  supportedInstruments: string[];
  status?: string;
  message: string;
}

export interface CompanyInventoryItem {
  id: string;
  metal_id: string;
  symbol: string;
  metal_name: string;
  total_tonnes: number;
  vault_allocated_tonnes: number;
  available_tonnes: number;
  reserved_tonnes: number;
  warehouse_location: string;
  purity: string;
  unit: string;
  updated_at: string;
  updated_by?: string;
}

export interface InventoryAdjustment {
  id: string;
  inventory_id: string;
  metal_id: string;
  adjustment_type: 'INFLOW' | 'OUTFLOW' | 'RESERVE' | 'RELEASE_RESERVE' | 'AUDIT_CORRECTION';
  tonnes: number;
  reason: string;
  performed_by?: string;
  created_at: string;
}

export interface MarketSessionConfig {
  id: string;
  market_code: 'MCX' | 'LME' | 'COMEX' | 'JMD_SPOT';
  session_name: string;
  open_time_ist: string;
  close_time_ist: string;
  timezone: string;
  is_active: boolean;
  holiday_schedule?: string[];
  isOpenNow?: boolean;
  statusText?: string;
  updated_at: string;
}

export interface MarketNewsItem {
  id: string;
  title: string;
  source: string;
  summary: string;
  full_body?: string;
  url?: string;
  category: 'Markets' | 'Copper' | 'Aluminium' | 'Nickel' | 'Precious Metals' | 'Industrial' | 'JMD Updates';
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  related_metals: string[];
  author?: string;
  published_at: string;
  is_featured?: boolean;
  created_at: string;
}

export interface JMDAnnouncement {
  id: string;
  title: string;
  content: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  is_pinned: boolean;
  author_id?: string;
  author_name: string;
  published_at: string;
  expires_at?: string;
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_user_id?: string;
  admin_email: string;
  action: string;
  target_resource: string;
  target_id?: string;
  previous_state?: any;
  new_state?: any;
  ip_address?: string;
  created_at: string;
}

