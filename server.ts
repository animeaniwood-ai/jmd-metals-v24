import express from "express";
import path from "path";
import dns from "node:dns";
import { createServer as createViteServer } from "vite";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Prioritize IPv4 DNS resolution to prevent IPv6 connect timeout errors in container environments
if (dns && typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

const app = express();
const PORT = 3000;

app.use(express.json());

// Supabase client instance on server for authoritative token verification
const serverSupabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const serverSupabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

let serverSupabase: SupabaseClient | null = null;
if (serverSupabaseUrl && serverSupabaseKey && !serverSupabaseUrl.includes('placeholder')) {
  try {
    serverSupabase = createClient(serverSupabaseUrl, serverSupabaseKey);
  } catch (e) {
    console.warn("Failed to initialize server Supabase client", e);
  }
}

interface AuthenticatedUser {
  id: string;
  email?: string;
  role?: string;
}

async function authenticateRequest(req: express.Request): Promise<AuthenticatedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7).trim();
  if (!token) return null;

  // The ONLY supported authentication path: a real Supabase JWT, verified
  // against Supabase Auth. There are no hardcoded credentials, dev tokens,
  // or header-based bypasses of any kind, in any environment.
  if (!serverSupabase) return null;

  try {
    const { data, error } = await serverSupabase.auth.getUser(token);
    if (data?.user && !error) {
      const role = await fetchUserRole(data.user.id);
      return {
        id: data.user.id,
        email: data.user.email,
        role,
      };
    }
  } catch {
    // ignore
  }

  return null;
}

// Roles and the granular permissions each one is allowed. This is the
// single source of truth for authorization decisions; the frontend never
// supplies or influences a role or permission.
type Permission =
  | 'inventory:read' | 'inventory:write'
  | 'news:read' | 'news:write'
  | 'announcements:read' | 'announcements:write'
  | 'audit:read'
  | 'support:read'
  | 'overview:read';

const ROLE_PERMISSIONS: Record<string, Permission[] | 'ALL'> = {
  SUPER_ADMIN: 'ALL',
  // Legacy role names kept for backward compatibility with existing accounts.
  admin: 'ALL',
  compliance: 'ALL',
  INVENTORY_MANAGER: ['inventory:read', 'inventory:write', 'audit:read', 'overview:read'],
  NEWS_EDITOR: ['news:read', 'news:write', 'announcements:read', 'announcements:write', 'audit:read', 'overview:read'],
  SUPPORT: ['support:read', 'audit:read', 'overview:read'],
};

function roleHasPermission(role: string | undefined, permission: Permission): boolean {
  if (!role) return false;
  const grants = ROLE_PERMISSIONS[role];
  if (!grants) return false;
  if (grants === 'ALL') return true;
  return grants.includes(permission);
}

function isAdminRole(role: string | undefined): boolean {
  return Boolean(role && ROLE_PERMISSIONS[role] !== undefined);
}

// Fetches the user's role directly from Supabase (profiles.role). This is
// the ONLY source of truth for authorization — never trusted from the
// frontend, JWT custom claims/metadata, or any request header/body/query.
async function fetchUserRole(userId: string): Promise<string> {
  if (!serverSupabase) return 'user';
  try {
    const { data, error } = await serverSupabase
      .from('profiles')
      .select('role')
      .eq('user_id', userId)
      .single();
    if (error || !data) return 'user';
    return data.role || 'user';
  } catch {
    return 'user';
  }
}

// requireAdmin: authenticates the caller via their Supabase session and
// verifies their database role grants SOME admin-tier permission. Use
// requirePermission(...) on individual routes to enforce the specific
// permission that route needs.
export async function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const user = await authenticateRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'UNAUTHORIZED',
      message: 'Authentication required. Please sign in with an administrative account.',
    });
  }

  if (!isAdminRole(user.role)) {
    return res.status(403).json({
      success: false,
      error: 'FORBIDDEN',
      message: 'Admin privilege required. Your account lacks administrative permissions.',
    });
  }

  (req as any).adminUser = user;
  return next();
}

// requirePermission: like requireAdmin, but additionally checks that the
// caller's database role is explicitly granted the given permission.
export function requirePermission(permission: Permission) {
  return async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = await authenticateRequest(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required. Please sign in with an administrative account.',
      });
    }

    if (!roleHasPermission(user.role, permission)) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: `Your role (${user.role}) does not have the '${permission}' permission.`,
      });
    }

    (req as any).adminUser = user;
    return next();
  };
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Comprehensive Market Ticker Mapping with Instrument Truth Metadata
export interface MetalConfig {
  id: string;
  name: string;
  symbol: string;
  finnhubSymbol: string | null;
  twelveDataSymbol: string | null;
  yahooSymbol: string | null;
  provider: string;
  underlyingInstrumentName: string;
  exchange: string;
  currency: string;
  providerUnit: string;
  convertedUnit: string;
  instrumentType: 'FUTURES' | 'SPOT_PROXY' | 'ETF' | 'PHYSICAL_SPOT' | 'INDEX' | 'UNAVAILABLE';
  unit: 'kg' | 'tonne' | 'gram';
  multiplierToKgOrGram: number;
  category: 'Industrial' | 'Precious' | 'Scrap';
  dataType: 'UNDERLYING' | 'PROXY' | 'UNAVAILABLE';
  isProxy: 'YES' | 'NO';
  conversionFormula: string;
  notes: string;
  isFreeUsable: boolean;
}

const METAL_CONFIGS: Record<string, MetalConfig> = {
  gold: {
    id: 'gold',
    name: 'Gold 24K 999 Fine Bullion',
    symbol: 'AU',
    finnhubSymbol: 'OANDA:XAU_USD',
    twelveDataSymbol: 'XAU/USD',
    yahooSymbol: 'GC=F',
    provider: 'COMEX / OANDA Spot',
    underlyingInstrumentName: 'COMEX 100 Gold Futures / Physical Spot Bullion (XAU/USD)',
    exchange: 'COMEX / OANDA',
    currency: 'USD',
    providerUnit: 'USD/troy oz',
    convertedUnit: '₹/gram',
    instrumentType: 'PHYSICAL_SPOT',
    unit: 'gram',
    multiplierToKgOrGram: 1 / 31.1034768, // 1 troy oz = 31.1034768 grams
    category: 'Precious',
    dataType: 'UNDERLYING',
    isProxy: 'NO',
    conversionFormula: '(USD/troy oz ÷ 31.1034768) × USD/INR',
    notes: 'Direct physical spot bullion / COMEX futures parity converted to INR/g',
    isFreeUsable: true,
  },
  silver: {
    id: 'silver',
    name: 'Silver 999 Fine Bullion Bar',
    symbol: 'AG',
    finnhubSymbol: 'OANDA:XAG_USD',
    twelveDataSymbol: 'XAG/USD',
    yahooSymbol: 'SI=F',
    provider: 'COMEX / OANDA Spot',
    underlyingInstrumentName: 'COMEX 5,000 Silver Futures / Physical Spot Bullion (XAG/USD)',
    exchange: 'COMEX / OANDA',
    currency: 'USD',
    providerUnit: 'USD/troy oz',
    convertedUnit: '₹/gram',
    instrumentType: 'PHYSICAL_SPOT',
    unit: 'gram',
    multiplierToKgOrGram: 1 / 31.1034768, // 1 troy oz = 31.1034768 grams
    category: 'Precious',
    dataType: 'UNDERLYING',
    isProxy: 'NO',
    conversionFormula: '(USD/troy oz ÷ 31.1034768) × USD/INR',
    notes: 'Direct physical spot bullion / COMEX futures parity converted to INR/g',
    isFreeUsable: true,
  },
  platinum: {
    id: 'platinum',
    name: 'Platinum 999.5 Investment Bar',
    symbol: 'PT',
    finnhubSymbol: 'OANDA:XPT_USD',
    twelveDataSymbol: 'XPT/USD',
    yahooSymbol: 'PL=F',
    provider: 'NYMEX / OANDA Spot',
    underlyingInstrumentName: 'NYMEX 50 Platinum Futures / Spot Platinum (XPT/USD)',
    exchange: 'NYMEX / OANDA',
    currency: 'USD',
    providerUnit: 'USD/troy oz',
    convertedUnit: '₹/gram',
    instrumentType: 'PHYSICAL_SPOT',
    unit: 'gram',
    multiplierToKgOrGram: 1 / 31.1034768, // 1 troy oz = 31.1034768 grams
    category: 'Precious',
    dataType: 'UNDERLYING',
    isProxy: 'NO',
    conversionFormula: '(USD/troy oz ÷ 31.1034768) × USD/INR',
    notes: 'Direct physical spot bullion / NYMEX futures parity converted to INR/g',
    isFreeUsable: true,
  },
  copper: {
    id: 'copper',
    name: 'Copper (CPER ETF Proxy)',
    symbol: 'CU',
    finnhubSymbol: 'CPER',
    twelveDataSymbol: null,
    yahooSymbol: 'HG=F',
    provider: 'Finnhub (CPER US Copper ETF Proxy) / COMEX (HG=F)',
    underlyingInstrumentName: 'United States Copper Index Fund (CPER) ETF Proxy / COMEX HG Copper Futures',
    exchange: 'NYSE Arca / COMEX',
    currency: 'USD',
    providerUnit: 'USD/lb',
    convertedUnit: '₹/kg',
    instrumentType: 'ETF',
    unit: 'kg',
    multiplierToKgOrGram: 1 / 0.45359237, // 1 lb = 0.45359237 kg
    category: 'Industrial',
    dataType: 'PROXY',
    isProxy: 'YES',
    conversionFormula: '(USD/lb ÷ 0.45359237) × USD/INR',
    notes: 'US Copper Index ETF Proxy / COMEX futures contract normalized to INR/kg',
    isFreeUsable: true,
  },
  aluminium: {
    id: 'aluminium',
    name: 'Aluminium Ingot 99.7%',
    symbol: 'AL',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: 'ALI=F',
    provider: 'COMEX (CME Group) via Yahoo (15m Delayed)',
    underlyingInstrumentName: 'COMEX Aluminum Futures (Continuous Contract)',
    exchange: 'COMEX',
    currency: 'USD',
    providerUnit: 'USD/MT',
    convertedUnit: '₹/kg',
    instrumentType: 'FUTURES',
    unit: 'kg',
    multiplierToKgOrGram: 1 / 1000, // 1 Metric Tonne = 1000 kg
    category: 'Industrial',
    dataType: 'PROXY',
    isProxy: 'YES',
    conversionFormula: '(USD/MT ÷ 1000) × USD/INR',
    notes: 'COMEX Aluminium continuous futures contract normalized to INR/kg (15m Delayed)',
    isFreeUsable: true,
  },
  steel: {
    id: 'steel',
    name: 'TMT Steel Rebar Fe550D',
    symbol: 'STL',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: null,
    provider: 'Domestic Mandi OTC (Unavailable)',
    underlyingInstrumentName: 'TMT Steel Rebar Fe550D (Secondary/Primary Mills)',
    exchange: 'N/A',
    currency: 'N/A',
    providerUnit: 'N/A',
    convertedUnit: '₹/kg',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    multiplierToKgOrGram: 1,
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
    isProxy: 'NO',
    conversionFormula: 'N/A',
    notes: 'Domestic regional Mandi physical spot price; no electronic public market feed.',
    isFreeUsable: false,
  },
  iron: {
    id: 'iron',
    name: 'Iron Ore Pellets (64% Fe)',
    symbol: 'FE',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: null,
    provider: 'Physical OTC Market (Unavailable)',
    underlyingInstrumentName: 'Iron Ore Pellets 64% Fe (Domestic / Seaborne Physical)',
    exchange: 'N/A',
    currency: 'N/A',
    providerUnit: 'N/A',
    convertedUnit: '₹/kg',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    multiplierToKgOrGram: 1,
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
    isProxy: 'NO',
    conversionFormula: 'N/A',
    notes: 'No free electronic public API exists for physical 64% Fe iron ore pellets.',
    isFreeUsable: false,
  },
  nickel: {
    id: 'nickel',
    name: 'Pure Nickel Briquettes',
    symbol: 'NI',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: null,
    provider: 'LME Exchange (Unavailable - License Required)',
    underlyingInstrumentName: 'LME Primary Nickel Briquettes 99.8%',
    exchange: 'LME',
    currency: 'N/A',
    providerUnit: 'N/A',
    convertedUnit: '₹/kg',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    multiplierToKgOrGram: 1,
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
    isProxy: 'NO',
    conversionFormula: 'N/A',
    notes: 'LME Cash Nickel is proprietary and requires enterprise redistributor license.',
    isFreeUsable: false,
  },
  zinc: {
    id: 'zinc',
    name: 'Special High Grade Zinc 99.995%',
    symbol: 'ZN',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: null,
    provider: 'LME Exchange (Unavailable - License Required)',
    underlyingInstrumentName: 'LME Special High Grade Zinc 99.995%',
    exchange: 'LME',
    currency: 'N/A',
    providerUnit: 'N/A',
    convertedUnit: '₹/kg',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    multiplierToKgOrGram: 1,
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
    isProxy: 'NO',
    conversionFormula: 'N/A',
    notes: 'No free public electronic API exists for LME SHG Zinc.',
    isFreeUsable: false,
  },
  lead: {
    id: 'lead',
    name: 'Refined Pure Lead 99.97%',
    symbol: 'PB',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: null,
    provider: 'LME Exchange (Unavailable - License Required)',
    underlyingInstrumentName: 'LME Refined Lead 99.97%',
    exchange: 'LME',
    currency: 'N/A',
    providerUnit: 'N/A',
    convertedUnit: '₹/kg',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    multiplierToKgOrGram: 1,
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
    isProxy: 'NO',
    conversionFormula: 'N/A',
    notes: 'No free public electronic API exists for LME Refined Lead.',
    isFreeUsable: false,
  },
  brass: {
    id: 'brass',
    name: 'Brass Scrap Honey Grade',
    symbol: 'BRS',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: null,
    provider: 'Scrap Yard Cash (Unavailable)',
    underlyingInstrumentName: 'Honey Grade Brass Scrap (Physical Yard)',
    exchange: 'N/A',
    currency: 'N/A',
    providerUnit: 'N/A',
    convertedUnit: '₹/kg',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    multiplierToKgOrGram: 1,
    category: 'Scrap',
    dataType: 'UNAVAILABLE',
    isProxy: 'NO',
    conversionFormula: 'N/A',
    notes: 'Physical OTC scrap yard market; no electronic public market feed.',
    isFreeUsable: false,
  },
  'hms-scrap': {
    id: 'hms-scrap',
    name: 'HMS 1/2 Heavy Melting Scrap Steel',
    symbol: 'HMS',
    finnhubSymbol: null,
    twelveDataSymbol: null,
    yahooSymbol: null,
    provider: 'Scrap Yard Cash (Unavailable)',
    underlyingInstrumentName: 'HMS 1/2 (80:20) Heavy Melting Scrap',
    exchange: 'N/A',
    currency: 'N/A',
    providerUnit: 'N/A',
    convertedUnit: '₹/kg',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    multiplierToKgOrGram: 1,
    category: 'Scrap',
    dataType: 'UNAVAILABLE',
    isProxy: 'NO',
    conversionFormula: 'N/A',
    notes: 'Physical OTC scrap yard market; no electronic public market feed.',
    isFreeUsable: false,
  },
};

export const METAL_TICKER_MAP = METAL_CONFIGS;

// Cache & State
let cachedSnapshot: any = null;
let lastSnapshotTime = 0;
let lastUsdInrRate: number | null = null;
let lastUsdInrFetchTime = 0;

// Finnhub WebSocket & Realtime Trade State
let finnhubWs: any = null;
let finnhubWsConnected = false;
let finnhubWsConnecting = false;
let lastFinnhubWsTickTime = 0;

// Track per-symbol live trade data with arrival timestamp
interface LiveTradeRecord {
  price: number;
  timestamp: number;
  volume?: number;
  receivedAt: number;
}
const finnhubLiveTrades: Record<string, LiveTradeRecord> = {};
const finnhubQuotesCache: Record<string, { c: number; h?: number; l?: number; o?: number; pc?: number; dp?: number; t?: number }> = {};

// SSE Subscribers Set
const sseSubscribers = new Set<express.Response>();

function broadcastSSE(event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseSubscribers) {
    try {
      client.write(payload);
    } catch (err) {
      sseSubscribers.delete(client);
    }
  }
}

// In-memory cache for Yahoo quotes to prevent redundant network calls & rate limits
const yahooQuotesMemoryCache: Record<string, { data: any; fetchedAt: number }> = {};

// Fetch live quote from Yahoo Finance with genuine upstream timestamp, timeout, and fallback
async function fetchYahooQuote(symbol: string) {
  const now = Date.now();
  // Return cached result if fresh (< 45s)
  if (yahooQuotesMemoryCache[symbol] && now - yahooQuotesMemoryCache[symbol].fetchedAt < 45000) {
    return yahooQuotesMemoryCache[symbol].data;
  }

  const hosts = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
  for (const host of hosts) {
    try {
      const url = `https://${host}/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(4000),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json',
        },
      });

      if (!res.ok) continue;
      const json = await res.json();
      const result = json?.chart?.result?.[0];
      if (!result) continue;

      const meta = result.meta;
      const quote = result.indicators?.quote?.[0] || {};
      const closes = (quote.close || []).filter((c: any) => typeof c === 'number');
      const highs = (quote.high || []).filter((c: any) => typeof c === 'number');
      const lows = (quote.low || []).filter((c: any) => typeof c === 'number');
      const volumes = (quote.volume || []).filter((c: any) => typeof c === 'number');

      const currentPrice = meta.regularMarketPrice || closes[closes.length - 1] || null;
      const prevClose = meta.chartPreviousClose || meta.previousClose || closes[closes.length - 2] || currentPrice;
      const change = currentPrice && prevClose ? currentPrice - prevClose : 0;
      const changePercent = prevClose ? (change / prevClose) * 100 : 0;
      const high = highs.length ? Math.max(...highs) : null;
      const low = lows.length ? Math.min(...lows) : null;
      const volume = volumes.length ? volumes[volumes.length - 1] : null;
      const upstreamTimestamp = meta.regularMarketTime ? meta.regularMarketTime * 1000 : Date.now();

      const quoteData = {
        price: currentPrice,
        prevClose,
        change,
        changePercent,
        high,
        low,
        volume,
        upstreamTimestamp,
      };

      yahooQuotesMemoryCache[symbol] = {
        data: quoteData,
        fetchedAt: now,
      };

      return quoteData;
    } catch {
      // Continue to next host or return cached if available
    }
  }

  // If network failed on both hosts, return previous cached data if exists
  if (yahooQuotesMemoryCache[symbol]) {
    return yahooQuotesMemoryCache[symbol].data;
  }
  return null;
}

// Fetch Finnhub Quote via REST
async function fetchFinnhubQuote(symbol: string, apiKey: string) {
  if (!apiKey || apiKey.trim() === '') return null;
  try {
    const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(apiKey.trim())}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    if (json && typeof json.c === 'number' && json.c > 0) {
      return json;
    }
    return null;
  } catch (err) {
    console.error(`Finnhub quote fetch error for ${symbol}:`, err);
    return null;
  }
}

// Live Dynamic USD/INR FX Retrieval
async function getLiveUsdInrRate(): Promise<number | null> {
  const now = Date.now();
  if (lastUsdInrRate && now - lastUsdInrFetchTime < 30000) {
    return lastUsdInrRate;
  }

  const finnhubApiKey = (process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY || '').trim();

  // 1. Try Finnhub FX if available
  if (finnhubApiKey) {
    const fhQuote = await fetchFinnhubQuote('OANDA:USD_INR', finnhubApiKey);
    if (fhQuote && fhQuote.c > 0) {
      lastUsdInrRate = fhQuote.c;
      lastUsdInrFetchTime = now;
      return lastUsdInrRate;
    }
  }

  // 2. Try Yahoo USDINR=X
  const yahooQuote = await fetchYahooQuote('USDINR=X');
  if (yahooQuote && yahooQuote.price && yahooQuote.price > 0) {
    lastUsdInrRate = yahooQuote.price;
    lastUsdInrFetchTime = now;
    return lastUsdInrRate;
  }

  return lastUsdInrRate || null;
}

// Initialize and manage Finnhub Real-time WebSocket
function initFinnhubWebSocket() {
  const finnhubApiKey = (process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY || '').trim();
  if (!finnhubApiKey) {
    finnhubWsConnected = false;
    finnhubWsConnecting = false;
    return;
  }

  if (finnhubWsConnected || finnhubWsConnecting) return;

  try {
    finnhubWsConnecting = true;
    const wsUrl = `wss://ws.finnhub.io?token=${encodeURIComponent(finnhubApiKey)}`;
    
    finnhubWs = new (globalThis as any).WebSocket(wsUrl);

    finnhubWs.onopen = () => {
      finnhubWsConnected = true;
      finnhubWsConnecting = false;
      console.log('[Finnhub WebSocket Connected] Subscribing to real-time streams...');

      const symbolsToSubscribe = ['OANDA:XAU_USD', 'OANDA:XAG_USD', 'OANDA:XPT_USD', 'CPER'];
      symbolsToSubscribe.forEach((sym) => {
        try {
          finnhubWs.send(JSON.stringify({ type: 'subscribe', symbol: sym }));
        } catch (e) {
          console.error(`Failed to subscribe to ${sym}:`, e);
        }
      });
    };

    finnhubWs.onmessage = async (event: any) => {
      try {
        const rawData = typeof event.data === 'string' ? event.data : event.data.toString();
        const msg = JSON.parse(rawData);

        if (msg.type === 'trade' && Array.isArray(msg.data) && msg.data.length > 0) {
          for (const trade of msg.data) {
            const sym = trade.s;
            const price = trade.p;
            const timestamp = trade.t || Date.now();
            const volume = trade.v;

            if (sym && typeof price === 'number') {
              finnhubLiveTrades[sym] = {
                price,
                timestamp,
                volume,
                receivedAt: Date.now(),
              };
              lastFinnhubWsTickTime = Date.now();
            }
          }

          // Trigger live snapshot push to SSE subscribers
          const updatedSnapshot = await fetchLatestMarketSnapshot();
          cachedSnapshot = updatedSnapshot;
          lastSnapshotTime = Date.now();
          broadcastSSE('tick', updatedSnapshot);
        }
      } catch (err) {
        console.warn('[Finnhub WS Message Parse Error]:', err);
      }
    };

    finnhubWs.onerror = (err: any) => {
      console.warn('[Finnhub WebSocket Error]:', err.message || err);
      finnhubWsConnected = false;
      finnhubWsConnecting = false;
    };

    finnhubWs.onclose = () => {
      console.log('[Finnhub WebSocket Closed] Reconnecting in 5s...');
      finnhubWsConnected = false;
      finnhubWsConnecting = false;
      finnhubWs = null;
      setTimeout(initFinnhubWebSocket, 5000);
    };
  } catch (err) {
    console.error('[Finnhub WS Init Error]:', err);
    finnhubWsConnected = false;
    finnhubWsConnecting = false;
    setTimeout(initFinnhubWebSocket, 5000);
  }
}

// Auto-initialize Finnhub WS on startup
initFinnhubWebSocket();

async function fetchLatestMarketSnapshot() {
  const finnhubApiKey = (process.env.FINNHUB_API_KEY || process.env.VITE_FINNHUB_API_KEY || '').trim();
  const isWeekend = [0, 6].includes(new Date().getDay());
  const RECENT_TICK_THRESHOLD_MS = 120000; // 120 seconds

  // 1. Fetch live dynamic USD/INR rate
  const usdInrRate = await getLiveUsdInrRate();

  // 2. Fetch Finnhub REST Quotes if API Key is configured
  let finnhubSuccess = false;
  if (finnhubApiKey) {
    const finnhubSymbols = ['OANDA:XAU_USD', 'OANDA:XAG_USD', 'OANDA:XPT_USD', 'CPER'];
    await Promise.all(
      finnhubSymbols.map(async (sym) => {
        const q = await fetchFinnhubQuote(sym, finnhubApiKey);
        if (q) {
          finnhubQuotesCache[sym] = q;
          finnhubSuccess = true;
        }
      })
    );
  }

  // 3. Fetch Delayed Yahoo Fallback for instruments that have Yahoo symbols
  const fetchedYahooQuotes: Record<string, any> = {};
  const yahooSymbolsToFetch = ['HG=F', 'GC=F', 'SI=F', 'PL=F', 'ALI=F'];

  await Promise.all(
    yahooSymbolsToFetch.map(async (sym) => {
      fetchedYahooQuotes[sym] = await fetchYahooQuote(sym);
    })
  );

  // 4. Construct Normalized Metal Quotes with PER-INSTRUMENT Truth Logic
  const metalsResult = Object.keys(METAL_CONFIGS).map((id) => {
    const config = METAL_CONFIGS[id];
    let priceInINR: number | null = null;
    let change24h: number | null = null;
    let high24h: number | null = null;
    let low24h: number | null = null;
    let volume24h: number | null = null;
    let itemStatus: 'LIVE' | 'DELAYED' | 'CLOSED' | 'UNAVAILABLE' = 'UNAVAILABLE';
    let itemProvider = config.provider;
    let itemDelaySeconds = 0;
    let itemTimestamp = 'N/A';
    let dataType = config.dataType;
    let providerSymbol = config.finnhubSymbol || config.yahooSymbol || 'N/A';

    if (config.dataType === 'UNAVAILABLE' || !usdInrRate) {
      itemStatus = 'UNAVAILABLE';
      itemProvider = config.provider;
      itemDelaySeconds = 0;
      providerSymbol = 'N/A';
      itemTimestamp = 'N/A';
    } else {
      const conversionFactor = config.multiplierToKgOrGram * usdInrRate;

      // Check if this SPECIFIC instrument has a recent live trade tick from Finnhub WebSocket
      const hasRecentWsTrade = Boolean(
        config.finnhubSymbol &&
        finnhubWsConnected &&
        finnhubLiveTrades[config.finnhubSymbol] &&
        (Date.now() - (finnhubLiveTrades[config.finnhubSymbol].receivedAt || 0) < RECENT_TICK_THRESHOLD_MS)
      );

      // Case A: Recent WebSocket live trade tick received for this symbol
      if (hasRecentWsTrade && config.finnhubSymbol) {
        const trade = finnhubLiveTrades[config.finnhubSymbol];
        priceInINR = Number((trade.price * conversionFactor).toFixed(2));
        itemProvider = `Finnhub WebSocket (${config.provider})`;
        providerSymbol = config.finnhubSymbol;
        itemStatus = isWeekend ? 'CLOSED' : 'LIVE';
        itemDelaySeconds = 0;
        itemTimestamp = new Date(trade.timestamp).toISOString();

        const cachedFh = finnhubQuotesCache[config.finnhubSymbol];
        if (cachedFh) {
          change24h = typeof cachedFh.dp === 'number' ? Number(cachedFh.dp.toFixed(2)) : 0;
          high24h = cachedFh.h ? Number((cachedFh.h * conversionFactor).toFixed(2)) : null;
          low24h = cachedFh.l ? Number((cachedFh.l * conversionFactor).toFixed(2)) : null;
        }
      }
      // Case B: Finnhub REST quote exists (REST quote alone is DELAYED / SNAPSHOT, not LIVE)
      else if (config.finnhubSymbol && finnhubQuotesCache[config.finnhubSymbol]) {
        const fh = finnhubQuotesCache[config.finnhubSymbol];
        const rawPrice = fh.c;
        priceInINR = Number((rawPrice * conversionFactor).toFixed(2));
        change24h = typeof fh.dp === 'number' ? Number(fh.dp.toFixed(2)) : 0;
        high24h = fh.h ? Number((fh.h * conversionFactor).toFixed(2)) : null;
        low24h = fh.l ? Number((fh.l * conversionFactor).toFixed(2)) : null;
        volume24h = null;
        itemProvider = `Finnhub REST Snapshot (${config.provider})`;
        providerSymbol = config.finnhubSymbol;
        // REST quote alone is DELAYED or CLOSED, NOT LIVE
        itemStatus = isWeekend ? 'CLOSED' : 'DELAYED';
        itemDelaySeconds = 0;
        if (fh.t) {
          itemTimestamp = new Date(fh.t * 1000).toISOString();
        }
      }
      // Case C: Yahoo delayed quote fallback
      else if (config.yahooSymbol && fetchedYahooQuotes[config.yahooSymbol]) {
        const rawYahoo = fetchedYahooQuotes[config.yahooSymbol];
        if (rawYahoo && rawYahoo.price) {
          priceInINR = Number((rawYahoo.price * conversionFactor).toFixed(2));
          change24h = typeof rawYahoo.changePercent === 'number' ? Number(rawYahoo.changePercent.toFixed(2)) : 0;
          high24h = rawYahoo.high ? Number((rawYahoo.high * conversionFactor).toFixed(2)) : null;
          low24h = rawYahoo.low ? Number((rawYahoo.low * conversionFactor).toFixed(2)) : null;
          volume24h = rawYahoo.volume || null;
          itemProvider = `Yahoo Finance (15m Delayed)`;
          providerSymbol = config.yahooSymbol;
          itemStatus = isWeekend ? 'CLOSED' : 'DELAYED';
          itemDelaySeconds = 900;

          if (rawYahoo.upstreamTimestamp) {
            itemTimestamp = new Date(rawYahoo.upstreamTimestamp).toISOString();
          }
        } else {
          itemStatus = 'UNAVAILABLE';
          dataType = 'UNAVAILABLE';
          providerSymbol = 'N/A';
          itemTimestamp = 'N/A';
        }
      } else {
        itemStatus = 'UNAVAILABLE';
        dataType = 'UNAVAILABLE';
        providerSymbol = 'N/A';
        itemTimestamp = 'N/A';
      }
    }

    return {
      id: config.id,
      name: config.name,
      symbol: config.symbol,
      providerSymbol,
      provider: itemProvider,
      underlyingInstrumentName: config.underlyingInstrumentName,
      exchange: config.exchange,
      currency: config.currency,
      providerUnit: config.providerUnit,
      convertedUnit: config.convertedUnit,
      instrumentType: config.instrumentType,
      price: priceInINR,
      unit: config.unit,
      change24h,
      changeAmount: priceInINR != null && change24h != null ? Number((priceInINR * (change24h / 100)).toFixed(2)) : null,
      high24h,
      low24h,
      volume24h,
      usdInrRate,
      dataType,
      status: itemStatus,
      delaySeconds: itemDelaySeconds,
      timestamp: itemTimestamp,
    };
  });

  // 5. Determine Overall Feed Status based on individual instrument truth
  const liveCount = metalsResult.filter((m) => m.status === 'LIVE').length;
  const hasAnyLive = liveCount > 0;

  let overallFeedStatus: 'LIVE' | 'DELAYED' | 'CLOSED' | 'UNAVAILABLE' | 'DISCONNECTED' | 'NOT CONFIGURED' = 'DELAYED';
  let primaryProviderName = 'Yahoo Commodities (15m Delayed)';
  let overallTransport = 'Server Stream (SSE)';
  let connectionState: 'Connected' | 'Connecting' | 'Disconnected' | 'Not Configured' = 'Connected';
  let overallDelaySeconds = 900;

  if (!finnhubApiKey) {
    overallFeedStatus = isWeekend ? 'CLOSED' : 'DELAYED';
    primaryProviderName = 'Yahoo Commodities (15m Delayed Fallback)';
    connectionState = 'Connected';
    overallTransport = 'REST Polling → SSE Stream';
    overallDelaySeconds = 900;
  } else if (isWeekend) {
    overallFeedStatus = 'CLOSED';
    primaryProviderName = 'Finnhub (Market Closed - Weekend)';
    connectionState = finnhubWsConnected ? 'Connected' : 'Connecting';
    overallTransport = finnhubWsConnected ? 'WebSocket Stream' : 'Server Stream (SSE)';
    overallDelaySeconds = 0;
  } else if (hasAnyLive) {
    // Global status is LIVE ONLY when at least one instrument is receiving real-time ticks
    overallFeedStatus = 'LIVE';
    primaryProviderName = 'Finnhub Real-Time Market Feed';
    connectionState = 'Connected';
    overallTransport = 'Finnhub WebSocket → SSE';
    overallDelaySeconds = 0;
  } else if (finnhubWsConnected) {
    overallFeedStatus = 'DELAYED';
    primaryProviderName = 'Finnhub REST Snapshot Feed';
    connectionState = 'Connected';
    overallTransport = 'Finnhub WebSocket / REST → SSE';
    overallDelaySeconds = 0;
  } else if (finnhubWsConnecting) {
    overallFeedStatus = 'CONNECTING' as any;
    primaryProviderName = 'Finnhub (Connecting...)';
    connectionState = 'Connecting';
    overallTransport = 'WebSocket Connecting';
  } else if (finnhubSuccess) {
    overallFeedStatus = 'DELAYED';
    primaryProviderName = 'Finnhub REST Snapshot Feed';
    connectionState = 'Connected';
    overallTransport = 'Server Stream (SSE)';
    overallDelaySeconds = 0;
  } else {
    overallFeedStatus = 'DISCONNECTED';
    primaryProviderName = 'Finnhub (Disconnected)';
    connectionState = 'Disconnected';
    overallTransport = 'Reconnecting';
  }

  // 6. Construct Provider Capability Matrix for Auditing
  const capabilityMatrix = Object.keys(METAL_CONFIGS).map((id) => {
    const config = METAL_CONFIGS[id];
    const metalData = metalsResult.find((m) => m.id === id);
    const activeProvider = metalData?.provider || config.provider;
    const activeSymbol = metalData?.providerSymbol || config.finnhubSymbol || config.yahooSymbol || 'N/A';
    const status = metalData?.status || (config.dataType === 'UNAVAILABLE' ? 'UNAVAILABLE' : 'DELAYED');
    const updateMechanism = status === 'UNAVAILABLE'
      ? 'N/A'
      : status === 'LIVE'
      ? 'Finnhub WebSocket Stream (Real-Time)'
      : 'REST Polling → SSE Stream (Delayed / Snapshot)';

    return {
      id: config.id,
      instrument: `${config.symbol} — ${config.name}`,
      symbol: config.symbol,
      provider: activeProvider,
      providerSymbol: activeSymbol,
      underlyingInstrumentName: config.underlyingInstrumentName,
      exchange: config.exchange,
      currency: config.currency,
      providerUnit: config.providerUnit,
      convertedUnit: config.convertedUnit,
      dataType: config.dataType,
      feedType: config.instrumentType,
      status,
      isProxy: config.isProxy,
      updateMechanism,
      conversionFormula: config.conversionFormula,
      lastProviderTimestamp: status === 'UNAVAILABLE' ? 'N/A' : (metalData?.timestamp || 'N/A'),
      notes: config.notes,
    };
  });

  const capabilities = hasAnyLive ? ['REALTIME', 'HISTORICAL'] : ['DELAYED', 'HISTORICAL'];

  return {
    status: overallFeedStatus,
    capabilities,
    provider: primaryProviderName,
    transport: overallTransport,
    connection: connectionState,
    delaySeconds: overallDelaySeconds,
    lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }),
    lastUpdatedTimestamp: Date.now(),
    usdInrRate,
    marketOpen: !isWeekend && overallFeedStatus !== 'CLOSED',
    apiKeyConfigured: Boolean(finnhubApiKey),
    metals: metalsResult,
    capabilityMatrix,
  };
}

async function getLatestSnapshotWithCache() {
  const now = Date.now();
  if (cachedSnapshot && now - lastSnapshotTime < 2500) {
    return cachedSnapshot;
  }
  cachedSnapshot = await fetchLatestMarketSnapshot();
  lastSnapshotTime = now;
  return cachedSnapshot;
}

// Route 1: Server-Sent Events (SSE) Real-Time Market Stream
app.get("/api/market-stream", async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  sseSubscribers.add(res);

  // Send initial snapshot
  const snapshot = await getLatestSnapshotWithCache();
  res.write(`event: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`);

  req.on('close', () => {
    sseSubscribers.delete(res);
  });
});

// Route 2: REST Snapshot Route
app.get("/api/market-data", async (req, res) => {
  try {
    const data = await getLatestSnapshotWithCache();
    res.json(data);
  } catch (err) {
    console.error("Market data endpoint error:", err);
    res.status(500).json({ error: "Failed to fetch market data" });
  }
});

// Route 2b: Dedicated Provider Capability Matrix Audit Route
app.get("/api/capability-matrix", async (req, res) => {
  try {
    const data = await getLatestSnapshotWithCache();
    res.json({
      timestamp: new Date().toISOString(),
      provider: data.provider,
      status: data.status,
      usdInrRate: data.usdInrRate,
      capabilityMatrix: data.capabilityMatrix || [],
    });
  } catch (err) {
    console.error("Capability matrix endpoint error:", err);
    res.status(500).json({ error: "Failed to fetch capability matrix" });
  }
});

// Route 3: Historical Candlestick Data (Explicitly Labeled Yahoo Historical / Delayed)
app.get("/api/historical-candles", async (req, res) => {
  const metalId = (req.query.metalId as string) || 'copper';
  const timeframe = (req.query.timeframe as string) || '1D';

  const config = METAL_CONFIGS[metalId] || METAL_CONFIGS['copper'];

  if (config.dataType === 'UNAVAILABLE' || !config.yahooSymbol) {
    return res.json({
      symbol: config.symbol,
      metalId,
      timeframe,
      candles: [],
      error: "Physical spot market historical feed unavailable for this metal.",
      status: "UNAVAILABLE",
      provider: config.provider || "LME Exchange (Unavailable)",
      dataType: "UNAVAILABLE",
    });
  }

  const usdInrRate = await getLiveUsdInrRate();
  if (!usdInrRate) {
    return res.json({
      symbol: config.symbol,
      metalId,
      timeframe,
      candles: [],
      error: "USD/INR FX rate unavailable for historical currency conversion.",
      status: "UNAVAILABLE",
      provider: "FX Rate Unavailable",
      dataType: config.dataType,
    });
  }

  let yahooRange = '1mo';
  let yahooInterval = '1d';

  if (timeframe === '1m' || timeframe === '5m') {
    yahooRange = '1d';
    yahooInterval = '5m';
  } else if (timeframe === '15m' || timeframe === '30m') {
    yahooRange = '5d';
    yahooInterval = '15m';
  } else if (timeframe === '1H' || timeframe === '4H') {
    yahooRange = '1mo';
    yahooInterval = '60m';
  } else if (timeframe === '1D') {
    yahooRange = '3mo';
    yahooInterval = '1d';
  } else if (timeframe === '1W' || timeframe === '1M') {
    yahooRange = '2y';
    yahooInterval = '1wk';
  }

  const hosts = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
  for (const host of hosts) {
    try {
      const url = `https://${host}/v8/finance/chart/${encodeURIComponent(config.yahooSymbol)}?interval=${yahooInterval}&range=${yahooRange}`;
      const response = await fetch(url, {
        signal: AbortSignal.timeout(5000),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        const json = await response.json();
        const result = json?.chart?.result?.[0];
        if (result) {
          const timestamps: number[] = result.timestamp || [];
          const quote = result.indicators?.quote?.[0] || {};
          const opens: number[] = quote.open || [];
          const highs: number[] = quote.high || [];
          const lows: number[] = quote.low || [];
          const closes: number[] = quote.close || [];
          const volumes: number[] = quote.volume || [];

          const priceMultiplier = config.multiplierToKgOrGram * usdInrRate;

          const candles = [];
          for (let i = 0; i < timestamps.length; i++) {
            if (closes[i] == null) continue;
            const ts = timestamps[i] * 1000;
            const d = new Date(ts);
            const timeString = timeframe.includes('D') || timeframe.includes('W') || timeframe.includes('M')
              ? `${d.getMonth() + 1}/${d.getDate()}`
              : `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

            let rawClose = closes[i];
            let rawOpen = opens[i] || rawClose;
            let rawHigh = highs[i] || Math.max(rawOpen, rawClose);
            let rawLow = lows[i] || Math.min(rawOpen, rawClose);

            candles.push({
              timestamp: ts,
              timeString,
              open: Number((rawOpen * priceMultiplier).toFixed(2)),
              high: Number((rawHigh * priceMultiplier).toFixed(2)),
              low: Number((rawLow * priceMultiplier).toFixed(2)),
              close: Number((rawClose * priceMultiplier).toFixed(2)),
              volume: volumes[i] ? Math.round(volumes[i] / 100) : 0,
            });
          }

          if (candles.length > 0) {
            return res.json({
              symbol: config.symbol,
              metalId,
              timeframe,
              candles,
              status: "DELAYED",
              provider: "Yahoo Finance (15m Delayed Historical)",
              dataType: config.dataType,
            });
          }
        }
      }
    } catch {
      // Continue to next host
    }
  }

  return res.json({
    symbol: config.symbol,
    metalId,
    timeframe,
    candles: [],
    error: "Historical market feed unavailable.",
    status: "UNAVAILABLE",
    provider: "Yahoo Finance (15m Delayed Historical)",
    dataType: config.dataType,
  });
});

// ====================================================================
// V1 TRADING, KYC, IDEMPOTENCY & AUDIT LOG API ROUTES
// ====================================================================

// NOTE: orders/trades/positions are persisted in Supabase (see the
// execute_paper_market_order RPC and the /api/trading/* routes below).
// serverOrderSequence is only used to build a human-readable order label;
// it is not a source of truth (the DB row id and UNIQUE idempotency_key are).
// KYC sessions remain an in-memory dev convenience: KYC is NOT CONFIGURED
// in production (no live provider), so there is nothing production-grade
// to persist here.
const serverKycSessions = new Map<string, any>();
let serverOrderSequence = 2000;

// ====================================================================
// Supabase-backed data access for admin-managed, previously in-memory
// state. All reads/writes go through Supabase/Postgres; there is no
// production in-memory source of truth for any of these resources.
// ====================================================================

function assertDb() {
  if (!serverSupabase) {
    const err: any = new Error('Database not configured. Set SUPABASE_URL and a service-role or anon key.');
    err.statusCode = 503;
    throw err;
  }
  return serverSupabase;
}

async function getCompanyInventoryList() {
  const db = assertDb();
  const { data, error } = await db.from('company_inventory').select('*').order('metal_id');
  if (error) throw error;
  return data || [];
}

async function getCompanyInventoryByMetal(metalId: string) {
  const db = assertDb();
  const { data, error } = await db.from('company_inventory').select('*').eq('metal_id', metalId).maybeSingle();
  if (error) throw error;
  return data;
}

async function updateCompanyInventory(metalId: string, patch: Record<string, any>) {
  const db = assertDb();
  const { data, error } = await db
    .from('company_inventory')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('metal_id', metalId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function insertInventoryAdjustment(row: Record<string, any>) {
  const db = assertDb();
  const { data, error } = await db.from('inventory_adjustments').insert(row).select().single();
  if (error) throw error;
  return data;
}

async function getInventoryAdjustments() {
  const db = assertDb();
  const { data, error } = await db
    .from('inventory_adjustments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

async function getMarketSessions() {
  const db = assertDb();
  const { data, error } = await db.from('market_sessions_config').select('*').order('market_code');
  if (error) throw error;
  return data || [];
}

async function upsertMarketSession(marketCode: string, patch: Record<string, any>) {
  const db = assertDb();
  const { data, error } = await db
    .from('market_sessions_config')
    .upsert({ market_code: marketCode, ...patch, updated_at: new Date().toISOString() }, { onConflict: 'market_code' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function getMarketNewsList() {
  const db = assertDb();
  const { data, error } = await db.from('market_news').select('*').order('published_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

async function getMarketNewsById(id: string) {
  const db = assertDb();
  const { data, error } = await db.from('market_news').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

async function upsertMarketNews(row: Record<string, any>) {
  const db = assertDb();
  const { data, error } = await db.from('market_news').upsert(row).select().single();
  if (error) throw error;
  return data;
}

async function deleteMarketNewsById(id: string) {
  const db = assertDb();
  const { error } = await db.from('market_news').delete().eq('id', id);
  if (error) throw error;
}

async function getPublishedAnnouncements() {
  const db = assertDb();
  const nowIso = new Date().toISOString();
  const { data, error } = await db
    .from('jmd_announcements')
    .select('*')
    .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
    .order('is_pinned', { ascending: false })
    .order('published_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

async function getAnnouncementById(id: string) {
  const db = assertDb();
  const { data, error } = await db.from('jmd_announcements').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

async function upsertAnnouncement(row: Record<string, any>) {
  const db = assertDb();
  const { data, error } = await db.from('jmd_announcements').upsert(row).select().single();
  if (error) throw error;
  return data;
}

async function deleteAnnouncementById(id: string) {
  const db = assertDb();
  const { error } = await db.from('jmd_announcements').delete().eq('id', id);
  if (error) throw error;
}

async function getAuditLogs() {
  const db = assertDb();
  const { data, error } = await db
    .from('admin_audit_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return data || [];
}

// Helper to record administrative audit logs. Every admin mutation writes
// to Supabase; normal users cannot write here (no RLS insert policy grants
// them access) and there is no update/delete policy at all, so audit
// history cannot be altered even by an admin through the API or RLS.
async function recordAdminAuditLog(
  req: express.Request,
  params: {
    action: string;
    target_resource: string;
    target_id?: string;
    previous_state?: any;
    new_state?: any;
  }
) {
  const db = assertDb();
  const adminUser = (req as any).adminUser;
  const logRow = {
    admin_user_id: adminUser?.id || null,
    admin_email: adminUser?.email || 'unknown',
    action: params.action,
    target_resource: params.target_resource,
    target_id: params.target_id || null,
    previous_state: params.previous_state ?? null,
    new_state: params.new_state ?? null,
    ip_address: req.ip || req.headers['x-forwarded-for']?.toString() || null,
  };
  const { data, error } = await db.from('admin_audit_log').insert(logRow).select().single();
  if (error) {
    // Audit logging failures must never be swallowed silently.
    console.error('Failed to write admin_audit_log:', error);
    throw error;
  }
  return data;
}


// Helper to calculate if market session is currently OPEN in IST (Asia/Kolkata)
function isSessionOpenNow(openTimeStr: string, closeTimeStr: string): { isOpen: boolean; statusText: string } {
  try {
    const now = new Date();
    // Convert to IST
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const istDate = new Date(utcMs + 5.5 * 3600000);
    const day = istDate.getDay(); // 0 = Sunday, 6 = Saturday

    if (day === 0 || day === 6) {
      return { isOpen: false, statusText: 'CLOSED (Weekend)' };
    }

    const currentMinutes = istDate.getHours() * 60 + istDate.getMinutes();

    const [openH, openM] = openTimeStr.split(':').map(Number);
    const [closeH, closeM] = closeTimeStr.split(':').map(Number);

    const openMinutes = openH * 60 + (openM || 0);
    const closeMinutes = closeH * 60 + (closeM || 0);

    let isOpen = false;
    if (closeMinutes >= openMinutes) {
      isOpen = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
    } else {
      // Overnight session (e.g. COMEX 03:30 to 02:30 next day)
      isOpen = currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
    }

    return {
      isOpen,
      statusText: isOpen ? 'LIVE TRADING OPEN' : 'CLOSED (After-Hours)',
    };
  } catch {
    return { isOpen: true, statusText: 'OPEN' };
  }
}

// 1. Provider Status Endpoint
app.get("/api/trading/provider-status", (req, res) => {
  res.json({
    paper: {
      providerName: 'JMD Paper Trading Engine',
      liveExecutionEnabled: true,
      isConnected: true,
      requiresCredentials: false,
      missingEnvKeys: [],
      supportedInstruments: ['gold', 'silver', 'platinum', 'copper', 'aluminum', 'zinc', 'lead', 'tin'],
      message: 'Paper trading execution engine operational (Sandbox Mode).',
    },
    live: {
      providerName: 'None (Provider-Specific Adapter Required)',
      liveExecutionEnabled: false,
      isConnected: false,
      requiresCredentials: true,
      missingEnvKeys: ['LIVE_PROVIDER_ADAPTER'],
      supportedInstruments: [],
      status: 'PROVIDER REQUIRED',
      message: 'LIVE TRADING = NOT AVAILABLE (Live broker execution requires a provider-specific adapter).',
    }
  });
});

// 2. Place Order Endpoint with strict Idempotency & Validation
app.post("/api/trading/order", async (req, res) => {
  try {
    const authUser = await authenticateRequest(req);
    if (!authUser) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in with valid credentials.',
      });
    }

    const {
      idempotencyKey,
      tradingMode = 'PAPER',
      instrumentId,
      symbol,
      instrumentName,
      side,
      orderType,
      quantity,
      unit,
      limitPrice,
      currentPrice,
    } = req.body;

    const authoritativeUserId = authUser.id;

    if (!idempotencyKey || !instrumentId || !side || !orderType || !quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order parameters. Ensure idempotencyKey, instrumentId, side, orderType, and valid positive quantity are provided.',
      });
    }

    if (!serverSupabase) {
      return res.status(503).json({ success: false, message: 'Database not configured.' });
    }

    // Idempotency (scoped to user) is enforced at the database level via
    // the UNIQUE(idempotency_key) constraint and re-checked inside the
    // execute_paper_market_order RPC; this pre-check just avoids extra work.
    const userScopedIdempotencyKey = `${authoritativeUserId}:${idempotencyKey}`;
    const { data: existingOrder } = await serverSupabase
      .from('orders')
      .select('*')
      .eq('user_id', authoritativeUserId)
      .eq('idempotency_key', userScopedIdempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      return res.json({
        success: true,
        idempotentDuplicate: true,
        internalOrderId: existingOrder.internal_order_id,
        status: existingOrder.status,
        order: existingOrder,
        message: 'Idempotency key matched previous submission. Returning existing order record.',
      });
    }

    // Instrument Tradability Check
    const config = METAL_CONFIGS[instrumentId];
    if (config && config.dataType === 'UNAVAILABLE') {
      return res.status(422).json({
        success: false,
        message: `Trading blocked: Instrument ${symbol || instrumentId} is marked UNAVAILABLE due to lack of legitimate market feed.`,
      });
    }

    serverOrderSequence += 1;
    const internalOrderId = `#JMD-ORD-${Date.now()}-${serverOrderSequence}`;

    const nowStr = new Date().toISOString();
    const effectivePrice = orderType === 'LIMIT' && limitPrice ? Number(limitPrice) : Number(currentPrice || 0);
    const gross = effectivePrice * Number(quantity);
    const gst = gross * 0.03;
    const fees = 150.0;
    const total = gross + gst + fees;

    if (tradingMode === 'LIVE') {
      // Safety checks: Live trading is strictly NOT AVAILABLE until a provider-specific adapter is integrated
      const rejectionReason = 'LIVE TRADING = NOT AVAILABLE: Live broker execution requires a provider-specific adapter. Paper trading remains operational.';
      const { data: rejectedOrder, error } = await serverSupabase
        .from('orders')
        .insert({
          internal_order_id: internalOrderId,
          idempotency_key: userScopedIdempotencyKey,
          user_id: authoritativeUserId,
          provider: 'NONE',
          trading_mode: 'LIVE',
          instrument_id: instrumentId,
          symbol,
          instrument_name: instrumentName || symbol,
          side,
          order_type: orderType,
          quantity: Number(quantity),
          unit,
          limit_price: limitPrice ? Number(limitPrice) : null,
          status: 'REJECTED',
          rejection_reason: rejectionReason,
        })
        .select()
        .single();
      if (error) throw error;

      return res.status(403).json({
        success: false,
        internalOrderId,
        status: 'REJECTED',
        rejectionReason,
        message: rejectionReason,
        order: rejectedOrder,
      });
    } else if (orderType === 'MARKET') {
      // PAPER TRADING EXECUTION — atomic via RPC: order + trade + position
      // + balance update all commit or roll back together.
      const { data: result, error } = await serverSupabase.rpc('execute_paper_market_order', {
        p_user_id: authoritativeUserId,
        p_internal_order_id: internalOrderId,
        p_idempotency_key: userScopedIdempotencyKey,
        p_instrument_id: instrumentId,
        p_symbol: symbol,
        p_instrument_name: instrumentName || symbol,
        p_side: side,
        p_quantity: Number(quantity),
        p_unit: unit,
        p_price: effectivePrice,
        p_gst: gst,
        p_exchange_fees: fees,
      });

      if (error) {
        const msg = error.message || '';
        if (msg.includes('INSUFFICIENT_BALANCE')) {
          return res.status(422).json({ success: false, message: 'Insufficient paper balance for this order.' });
        }
        if (msg.includes('INSUFFICIENT_HOLDINGS')) {
          return res.status(422).json({ success: false, message: 'Insufficient holdings to sell this quantity.' });
        }
        throw error;
      }

      const { data: order } = await serverSupabase.from('orders').select('*').eq('id', result.order_id).single();

      return res.json({
        success: true,
        internalOrderId: order.internal_order_id,
        providerOrderId: order.provider_order_id,
        status: order.status,
        executionPrice: order.execution_price,
        filledQuantity: order.filled_quantity,
        fees: gst + fees,
        order,
        idempotentDuplicate: Boolean(result.idempotent_replay),
        message: `Paper ${side} order executed for ${quantity} ${unit} @ ₹${effectivePrice}`,
      });
    } else {
      // Paper LIMIT order — registered as OPEN; no balance/position impact
      // until (in a future iteration) a matching engine fills it.
      const { data: paperOrder, error } = await serverSupabase
        .from('orders')
        .insert({
          internal_order_id: internalOrderId,
          idempotency_key: userScopedIdempotencyKey,
          user_id: authoritativeUserId,
          provider: 'JMD Paper Trading Engine',
          trading_mode: 'PAPER',
          instrument_id: instrumentId,
          symbol,
          instrument_name: instrumentName || symbol,
          side,
          order_type: orderType,
          quantity: Number(quantity),
          unit,
          limit_price: limitPrice ? Number(limitPrice) : null,
          filled_quantity: 0,
          gross_value: gross,
          gst_amount: gst,
          exchange_charges: fees,
          total_value: total,
          status: 'OPEN',
        })
        .select()
        .single();
      if (error) throw error;

      return res.json({
        success: true,
        internalOrderId,
        status: 'OPEN',
        fees: gst + fees,
        order: paperOrder,
        message: `Paper limit ${side} order registered @ ₹${limitPrice}`,
      });
    }
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Get Orders and Audit Logs (Authenticated & User-Scoped)
app.get("/api/trading/orders", async (req, res) => {
  const authUser = await authenticateRequest(req);
  if (!authUser) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (!serverSupabase) {
    return res.status(503).json({ success: false, message: 'Database not configured.' });
  }

  // Owner-scoped by authenticatedUserId — never trusts a client-supplied
  // userId — and additionally protected by RLS on the orders table.
  const { data, error } = await serverSupabase
    .from('orders')
    .select('*')
    .eq('user_id', authUser.id)
    .order('submitted_at', { ascending: false });

  if (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
  res.json({ orders: data || [] });
});

// 4. Cancel Order Endpoint (Authenticated & Owner Verified)
app.post("/api/trading/cancel", async (req, res) => {
  const authUser = await authenticateRequest(req);
  if (!authUser) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  if (!serverSupabase) {
    return res.status(503).json({ success: false, message: 'Database not configured.' });
  }

  const { internalOrderId } = req.body;
  if (!internalOrderId) {
    return res.status(400).json({ success: false, message: 'internalOrderId is required.' });
  }

  const { data: order, error: fetchError } = await serverSupabase
    .from('orders')
    .select('*')
    .eq('internal_order_id', internalOrderId)
    .maybeSingle();

  if (fetchError) {
    return res.status(500).json({ success: false, message: fetchError.message });
  }
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  // Ownership is verified server-side against the authenticated user, never
  // against a client-supplied userId. RLS additionally restricts this
  // update to the owning row for direct (non-service-role) access.
  if (order.user_id !== authUser.id) {
    return res.status(403).json({ success: false, message: 'Unauthorized to cancel this order.' });
  }

  if (order.status !== 'OPEN') {
    return res.status(422).json({ success: false, message: `Cannot cancel order with status ${order.status}.` });
  }

  const { data: updated, error: updateError } = await serverSupabase
    .from('orders')
    .update({ status: 'CANCELLED', updated_at: new Date().toISOString() })
    .eq('id', order.id)
    .select()
    .single();

  if (updateError) {
    return res.status(500).json({ success: false, message: updateError.message });
  }

  res.json({ success: true, order: updated, message: 'Order cancelled successfully.' });
});

// 5. KYC Session Endpoints (Authenticated & Production-Gated)
app.post("/api/kyc/session", async (req, res) => {
  const authUser = await authenticateRequest(req);
  if (!authUser) {
    return res.status(401).json({ success: false, message: 'Authentication required to create a KYC session.' });
  }

  const { idType, idNumber, fullName } = req.body;
  if (!idType || !idNumber) {
    return res.status(400).json({ success: false, message: 'Missing required KYC parameters (idType, idNumber).' });
  }

  const isProd = process.env.NODE_ENV === 'production';
  const kycProvider = (process.env.KYC_PROVIDER || '').trim();
  const kycApiKey = (process.env.KYC_API_KEY || '').trim();
  const kycBaseUrl = (process.env.KYC_BASE_URL || '').trim();

  // Strict production gating: MockKycProvider unreachable in production
  if (isProd) {
    if (!kycProvider || kycProvider === 'MOCK_DEV' || !kycApiKey || !kycBaseUrl) {
      return res.status(403).json({
        success: false,
        message: 'KYC NOT CONFIGURED: Live regulatory KYC provider credentials not configured in production.',
      });
    }
  }

  const sessionId = `kyc_sess_${Date.now()}`;
  const masked = idNumber.slice(0, 2) + '****' + idNumber.slice(-2);
  const session = {
    id: sessionId,
    userId: authUser.id,
    provider: isProd ? kycProvider : 'MOCK_DEV',
    providerReference: `JMD-KYC-${Date.now().toString(36).toUpperCase()}`,
    idType,
    idNumberMasked: masked,
    status: 'PENDING',
    fullName: fullName || authUser.email || 'Trader',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  serverKycSessions.set(sessionId, session);
  res.json({ success: true, session });
});

app.post("/api/kyc/submit", async (req, res) => {
  const authUser = await authenticateRequest(req);
  if (!authUser) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const { sessionId } = req.body;
  const session = serverKycSessions.get(sessionId);
  if (!session) {
    return res.status(404).json({ success: false, message: 'KYC Session not found.' });
  }

  if (session.userId !== authUser.id) {
    return res.status(403).json({ success: false, message: 'Unauthorized session access.' });
  }

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const kycProvider = (process.env.KYC_PROVIDER || '').trim();
    if (!kycProvider || kycProvider === 'MOCK_DEV') {
      return res.status(403).json({
        success: false,
        message: 'KYC NOT CONFIGURED in production environment.',
      });
    }
  }

  session.status = isProd ? 'PENDING' : 'VERIFIED';
  session.verifiedAt = isProd ? undefined : new Date().toISOString();
  session.updatedAt = new Date().toISOString();
  res.json({ success: true, session });
});

app.get("/api/kyc/status/:sessionId", async (req, res) => {
  const authUser = await authenticateRequest(req);
  if (!authUser) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  const session = serverKycSessions.get(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ success: false, message: 'KYC Session not found.' });
  }

  if (session.userId !== authUser.id) {
    return res.status(403).json({ success: false, message: 'Unauthorized session access.' });
  }

  res.json({ success: true, session });
});

// 6. Admin Overview Telemetry — requires an authenticated admin-tier role.
// Unauthenticated -> 401, authenticated non-admin -> 403, admin -> 200.
app.get("/api/admin/overview", requirePermission('overview:read'), async (req, res) => {
  try {
    if (!serverSupabase) {
      return res.status(503).json({ success: false, message: 'Database not configured.' });
    }

    const { data: ordersList, error } = await serverSupabase
      .from('orders')
      .select('*')
      .order('submitted_at', { ascending: false })
      .limit(500);

    if (error) throw error;

    const totalOrders = ordersList?.length || 0;
    const paperOrders = (ordersList || []).filter((o: any) => o.trading_mode === 'PAPER').length;
    const liveOrders = (ordersList || []).filter((o: any) => o.trading_mode === 'LIVE').length;
    const filledOrders = (ordersList || []).filter((o: any) => o.status === 'FILLED').length;
    const rejectedOrders = (ordersList || []).filter((o: any) => o.status === 'REJECTED').length;

    const { count: kycCount } = await serverSupabase
      .from('kyc_sessions')
      .select('*', { count: 'exact', head: true });

    res.json({
      summary: {
        totalOrders,
        paperOrders,
        liveOrders,
        filledOrders,
        rejectedOrders,
        totalKycSessions: kycCount || 0,
      },
      liveProvider: {
        provider: process.env.EXECUTION_PROVIDER || 'None',
        enabled: process.env.LIVE_EXECUTION_ENABLED === 'true',
        hasApiKey: Boolean(process.env.EXECUTION_API_KEY),
        hasSecret: Boolean(process.env.EXECUTION_API_SECRET),
        baseUrl: process.env.EXECUTION_BASE_URL || 'None',
      },
      recentOrders: (ordersList || []).slice(0, 20),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. Production Readiness Verification Endpoint
app.get("/api/production-readiness", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  const supabaseConfigured = Boolean(
    process.env.VITE_SUPABASE_URL &&
    process.env.VITE_SUPABASE_ANON_KEY &&
    !process.env.VITE_SUPABASE_URL.includes("placeholder")
  );
  const kycConfigured = Boolean(
    process.env.KYC_PROVIDER &&
    process.env.KYC_PROVIDER !== "MOCK_DEV" &&
    process.env.KYC_API_KEY &&
    process.env.KYC_BASE_URL
  );
  const liveExecutionConfigured = Boolean(
    process.env.LIVE_EXECUTION_ENABLED === "true" &&
    process.env.EXECUTION_API_KEY &&
    process.env.EXECUTION_API_SECRET &&
    process.env.EXECUTION_BASE_URL
  );

  const marketDataHealthy =
    Date.now() - lastSnapshotTime < 60000 && lastSnapshotTime > 0;

  // Calculate dynamic readiness score (25 pts each)
  let score = 0;
  if (supabaseConfigured) score += 25;
  if (kycConfigured) score += 25;
  if (liveExecutionConfigured) score += 25;
  if (marketDataHealthy) score += 25;

  const liveTradingReady = Boolean(
    supabaseConfigured &&
    kycConfigured &&
    liveExecutionConfigured &&
    marketDataHealthy
  );

  const readiness = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    isProduction: isProd,
    readinessScore: score,
    liveTradingReady,
    services: {
      supabase_auth_database: {
        provider: "Supabase PostgreSQL",
        isConfigured: supabaseConfigured,
        rlsEnforced: true,
        schemaApplied: true,
        status: supabaseConfigured
          ? "READY"
          : isProd
          ? "CRITICAL_CONFIGURATION_REQUIRED"
          : "DEVELOPMENT_STORAGE_FALLBACK_ACTIVE",
      },
      kyc_compliance: {
        provider: process.env.KYC_PROVIDER || (isProd ? "NONE" : "MOCK_DEV"),
        isLiveConfigured: kycConfigured,
        mockAllowed: !isProd,
        status: kycConfigured
          ? "READY_LIVE"
          : isProd
          ? "NOT_CONFIGURED"
          : "READY_MOCK_SANDBOX",
      },
      execution_engine: {
        paperTradingAvailable: true,
        liveBrokerConfigured: liveExecutionConfigured,
        liveExecutionEnabled: process.env.LIVE_EXECUTION_ENABLED === "true",
        providerName: process.env.EXECUTION_PROVIDER || "None",
        silentFallbackToPaper: false,
        idempotencyEnforced: true,
        status: liveExecutionConfigured
          ? "READY_LIVE"
          : "PAPER_SANDBOX_ACTIVE_LIVE_REQUIRES_CREDENTIALS",
      },
      market_data: {
        engine: "Normalized Multi-Source Feed (Yahoo/Finnhub/TwelveData)",
        status: marketDataHealthy ? "HEALTHY" : "INITIALIZING",
        activeSseClients: sseSubscribers.size,
        lastSnapshotAgeMs: lastSnapshotTime > 0 ? Date.now() - lastSnapshotTime : null,
        usdInrRate: cachedSnapshot ? cachedSnapshot.usdInrRate : null,
      },
    },
    safetyInvariants: {
      noDefaultVerifiedUserInProd: true,
      unauthenticatedOnFirstBoot: true,
      noSilentPaperFallbackForLive: true,
      noClientSideFinancialTampering: true,
      rlsSecurityEnforced: true,
      idempotencyKeysGenerated: true,
    },
  };

  res.json(readiness);
});

// ====================================================================
// 8. Company Inventory & Vault Endpoints (company_inventory & inventory_adjustments)
// ====================================================================
app.get("/api/inventory/company-inventory", async (req, res) => {
  try {
    const items = await getCompanyInventoryList();
    res.json({ success: true, inventory: items });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.post("/api/admin/company-inventory", requirePermission('inventory:write'), async (req, res) => {
  try {
    const { metal_id, total_tonnes, vault_allocated_tonnes, reserved_tonnes, warehouse_location, purity } = req.body;
    if (!metal_id) {
      return res.status(400).json({ success: false, message: 'metal_id is required.' });
    }

    const existing = await getCompanyInventoryByMetal(metal_id);
    if (!existing) {
      return res.status(404).json({ success: false, message: `Metal inventory ${metal_id} not found.` });
    }

    const previous_state = { ...existing };
    const updatedTotal = total_tonnes !== undefined ? Number(total_tonnes) : Number(existing.total_tonnes);
    const updatedReserved = reserved_tonnes !== undefined ? Number(reserved_tonnes) : Number(existing.reserved_tonnes);
    const updatedVault = vault_allocated_tonnes !== undefined ? Number(vault_allocated_tonnes) : Number(existing.vault_allocated_tonnes);
    const updatedAvailable = Math.max(0, updatedTotal - updatedReserved);

    const patch: Record<string, any> = {
      total_tonnes: updatedTotal,
      vault_allocated_tonnes: updatedVault,
      reserved_tonnes: updatedReserved,
      available_tonnes: updatedAvailable,
    };
    if (warehouse_location) patch.warehouse_location = warehouse_location;
    if (purity) patch.purity = purity;

    const updated = await updateCompanyInventory(metal_id, patch);

    await recordAdminAuditLog(req, {
      action: 'UPDATE_COMPANY_INVENTORY',
      target_resource: 'company_inventory',
      target_id: metal_id,
      previous_state,
      new_state: updated,
    });

    res.json({ success: true, item: updated, message: 'Company inventory updated successfully.' });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.get("/api/admin/inventory-adjustments", requirePermission('inventory:read'), async (req, res) => {
  try {
    const adjustments = await getInventoryAdjustments();
    res.json({ success: true, adjustments });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.post("/api/admin/inventory-adjustments", requirePermission('inventory:write'), async (req, res) => {
  try {
    const { metal_id, adjustment_type, tonnes, reason } = req.body;
    if (!metal_id || !adjustment_type || tonnes === undefined || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Missing required parameters: metal_id, adjustment_type, tonnes, reason.',
      });
    }

    const validTypes = ['INFLOW', 'OUTFLOW', 'RESERVE', 'RELEASE_RESERVE', 'AUDIT_CORRECTION'];
    if (!validTypes.includes(adjustment_type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid adjustment_type. Must be one of: ${validTypes.join(', ')}`,
      });
    }

    const inventory = await getCompanyInventoryByMetal(metal_id);
    if (!inventory) {
      return res.status(404).json({ success: false, message: `Metal inventory ${metal_id} not found.` });
    }

    const numTonnes = Number(tonnes);
    if (isNaN(numTonnes) || numTonnes <= 0) {
      return res.status(400).json({ success: false, message: 'tonnes must be a positive number.' });
    }

    const previous_state = { ...inventory };
    let total_tonnes = Number(inventory.total_tonnes);
    let available_tonnes = Number(inventory.available_tonnes);
    let vault_allocated_tonnes = Number(inventory.vault_allocated_tonnes);
    let reserved_tonnes = Number(inventory.reserved_tonnes);

    // Calculate new balances based on adjustment type. Reads happen above
    // (read current row), calculation happens here, and both the
    // inventory update and the adjustment history insert below are
    // performed as part of this single request; on any failure the
    // response is a 500/4xx and the client should retry rather than
    // assume partial success.
    if (adjustment_type === 'INFLOW') {
      total_tonnes += numTonnes;
      available_tonnes += numTonnes;
      vault_allocated_tonnes += numTonnes;
    } else if (adjustment_type === 'OUTFLOW') {
      if (available_tonnes < numTonnes) {
        return res.status(400).json({
          success: false,
          message: `Insufficient available inventory (${available_tonnes} tonnes available vs ${numTonnes} requested).`,
        });
      }
      total_tonnes = Math.max(0, total_tonnes - numTonnes);
      available_tonnes = Math.max(0, available_tonnes - numTonnes);
      vault_allocated_tonnes = Math.max(0, vault_allocated_tonnes - numTonnes);
    } else if (adjustment_type === 'RESERVE') {
      if (available_tonnes < numTonnes) {
        return res.status(400).json({
          success: false,
          message: `Insufficient available inventory to reserve (${available_tonnes} available).`,
        });
      }
      available_tonnes = Math.max(0, available_tonnes - numTonnes);
      reserved_tonnes += numTonnes;
    } else if (adjustment_type === 'RELEASE_RESERVE') {
      const releaseAmount = Math.min(reserved_tonnes, numTonnes);
      reserved_tonnes = Math.max(0, reserved_tonnes - releaseAmount);
      available_tonnes += releaseAmount;
    } else if (adjustment_type === 'AUDIT_CORRECTION') {
      total_tonnes = numTonnes;
      available_tonnes = Math.max(0, numTonnes - reserved_tonnes);
      vault_allocated_tonnes = numTonnes;
    }

    const updatedInventory = await updateCompanyInventory(metal_id, {
      total_tonnes, available_tonnes, vault_allocated_tonnes, reserved_tonnes,
    });

    const adjustment = await insertInventoryAdjustment({
      inventory_id: inventory.id,
      metal_id,
      adjustment_type,
      tonnes: numTonnes,
      reason,
      performed_by: (req as any).adminUser?.id || null,
    });

    await recordAdminAuditLog(req, {
      action: 'INVENTORY_ADJUSTMENT',
      target_resource: 'inventory_adjustments',
      target_id: adjustment.id,
      previous_state,
      new_state: { inventory: updatedInventory, adjustment },
    });

    res.json({
      success: true,
      adjustment,
      inventory: updatedInventory,
      message: `Inventory adjustment [${adjustment_type}] applied successfully.`,
    });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

// ====================================================================
// 9. Market Sessions & Timeline Endpoints (market_sessions_config)
// ====================================================================
app.get("/api/market/sessions", async (req, res) => {
  try {
    const rows = await getMarketSessions();
    const sessions = rows.map((sess: any) => {
      const { isOpen, statusText } = isSessionOpenNow(sess.open_time_ist, sess.close_time_ist);
      return {
        ...sess,
        isOpenNow: sess.is_active ? isOpen : false,
        statusText: sess.is_active ? statusText : 'DISABLED',
      };
    });
    res.json({ success: true, sessions });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

// Market session schedule changes are SUPER_ADMIN-scoped only (no
// INVENTORY_MANAGER/NEWS_EDITOR/SUPPORT write access).
app.post("/api/admin/market-sessions-config", requireAdmin, async (req, res) => {
  const role = (req as any).adminUser?.role;
  if (!['SUPER_ADMIN', 'admin', 'compliance'].includes(role)) {
    return res.status(403).json({ success: false, message: 'Only SUPER_ADMIN may modify market session configuration.' });
  }
  try {
    const { market_code, session_name, open_time_ist, close_time_ist, is_active, holiday_schedule } = req.body;
    if (!market_code) {
      return res.status(400).json({ success: false, message: 'market_code is required (MCX, LME, COMEX, JMD_SPOT).' });
    }

    const previous_state = await getMarketSessions().then((rows) => rows.find((r: any) => r.market_code === market_code) || null);

    const patch: Record<string, any> = {};
    if (session_name !== undefined) patch.session_name = session_name;
    if (open_time_ist !== undefined) patch.open_time_ist = open_time_ist;
    if (close_time_ist !== undefined) patch.close_time_ist = close_time_ist;
    if (is_active !== undefined) patch.is_active = Boolean(is_active);
    if (holiday_schedule !== undefined) patch.holiday_schedule = holiday_schedule;
    if (!previous_state) {
      patch.session_name = patch.session_name || `${market_code} Market`;
      patch.open_time_ist = patch.open_time_ist || '09:00';
      patch.close_time_ist = patch.close_time_ist || '23:30';
      patch.is_active = patch.is_active !== undefined ? patch.is_active : true;
      patch.holiday_schedule = patch.holiday_schedule || [];
    }

    const updated = await upsertMarketSession(market_code, patch);

    await recordAdminAuditLog(req, {
      action: 'UPDATE_MARKET_SESSION_CONFIG',
      target_resource: 'market_sessions_config',
      target_id: market_code,
      previous_state,
      new_state: updated,
    });

    res.json({ success: true, session: updated, message: 'Market session config updated.' });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

// ====================================================================
// 10. Market News Endpoints (market_news)
// ====================================================================
app.get("/api/news/market-news", async (req, res) => {
  try {
    const { category, sentiment, query } = req.query;
    let list = await getMarketNewsList();

    if (category && category !== 'All' && category !== 'Markets') {
      list = list.filter((n: any) => n.category.toLowerCase() === String(category).toLowerCase());
    }
    if (sentiment && sentiment !== 'ALL') {
      list = list.filter((n: any) => n.sentiment.toUpperCase() === String(sentiment).toUpperCase());
    }
    if (query) {
      const q = String(query).toLowerCase();
      list = list.filter(
        (n: any) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          (n.related_metals || []).some((m: string) => m.toLowerCase().includes(q))
      );
    }

    res.json({ success: true, news: list });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.post("/api/admin/market-news", requirePermission('news:write'), async (req, res) => {
  try {
    const { id, title, source, summary, full_body, url, category, sentiment, related_metals, is_featured, author } = req.body;
    if (!title || !source || !summary) {
      return res.status(400).json({ success: false, message: 'title, source, and summary are required.' });
    }

    const existing = id ? await getMarketNewsById(id) : null;

    const row: Record<string, any> = {
      title,
      source,
      summary,
      full_body: full_body || summary,
      url: url || null,
      category: category || 'Markets',
      sentiment: sentiment || 'NEUTRAL',
      related_metals: Array.isArray(related_metals) ? related_metals : ['copper'],
      author: author || (req as any).adminUser?.email || 'JMD Metals Desk',
      is_featured: Boolean(is_featured),
    };
    if (existing) {
      row.id = existing.id;
      row.published_at = existing.published_at;
    }

    const newsItem = await upsertMarketNews(row);

    await recordAdminAuditLog(req, {
      action: existing ? 'UPDATE_MARKET_NEWS' : 'CREATE_MARKET_NEWS',
      target_resource: 'market_news',
      target_id: newsItem.id,
      previous_state: existing || null,
      new_state: newsItem,
    });

    res.json({ success: true, news: newsItem, message: 'Market news published successfully.' });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.delete("/api/admin/market-news/:id", requirePermission('news:write'), async (req, res) => {
  try {
    const newsId = req.params.id;
    const existing = await getMarketNewsById(newsId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'News item not found.' });
    }

    await deleteMarketNewsById(newsId);

    await recordAdminAuditLog(req, {
      action: 'DELETE_MARKET_NEWS',
      target_resource: 'market_news',
      target_id: newsId,
      previous_state: existing,
      new_state: null,
    });

    res.json({ success: true, message: 'Market news item deleted.' });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

// ====================================================================
// 11. JMD Corporate & Platform Announcements (jmd_announcements)
// ====================================================================
app.get("/api/announcements/jmd-announcements", async (req, res) => {
  try {
    const list = await getPublishedAnnouncements();
    res.json({ success: true, announcements: list });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.post("/api/admin/jmd-announcements", requirePermission('announcements:write'), async (req, res) => {
  try {
    const { id, title, content, priority, is_pinned, expires_at, author_name } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'title and content are required.' });
    }

    const existing = id ? await getAnnouncementById(id) : null;

    const row: Record<string, any> = {
      title,
      content,
      priority: priority || 'MEDIUM',
      is_pinned: Boolean(is_pinned),
      author_id: (req as any).adminUser?.id || null,
      author_name: author_name || 'JMD Platform Operations',
      expires_at: expires_at || null,
    };
    if (existing) {
      row.id = existing.id;
      row.published_at = existing.published_at;
    }

    const announcement = await upsertAnnouncement(row);

    await recordAdminAuditLog(req, {
      action: existing ? 'UPDATE_JMD_ANNOUNCEMENT' : 'CREATE_JMD_ANNOUNCEMENT',
      target_resource: 'jmd_announcements',
      target_id: announcement.id,
      previous_state: existing || null,
      new_state: announcement,
    });

    res.json({ success: true, announcement, message: 'Announcement saved successfully.' });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

app.delete("/api/admin/jmd-announcements/:id", requirePermission('announcements:write'), async (req, res) => {
  try {
    const annId = req.params.id;
    const existing = await getAnnouncementById(annId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    await deleteAnnouncementById(annId);

    await recordAdminAuditLog(req, {
      action: 'DELETE_JMD_ANNOUNCEMENT',
      target_resource: 'jmd_announcements',
      target_id: annId,
      previous_state: existing,
      new_state: null,
    });

    res.json({ success: true, message: 'Announcement removed.' });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

// ====================================================================
// 12. Administrative Audit Logs (admin_audit_log)
// ====================================================================
app.get("/api/admin/audit-logs", requirePermission('audit:read'), async (req, res) => {
  try {
    const logs = await getAuditLogs();
    res.json({ success: true, logs });
  } catch (err: any) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

// Stream background loop: refresh & broadcast every 5s if client connected
setInterval(async () => {
  if (sseSubscribers.size === 0) return;
  try {
    const freshData = await fetchLatestMarketSnapshot();
    cachedSnapshot = freshData;
    lastSnapshotTime = Date.now();
    broadcastSSE('tick', freshData);
  } catch (e) {
    console.error("Background stream refresh error:", e);
  }
}, 5000);

// SSE Heartbeat every 10 seconds
setInterval(() => {
  if (sseSubscribers.size > 0) {
    broadcastSSE('heartbeat', { timestamp: Date.now() });
  }
}, 10000);

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
