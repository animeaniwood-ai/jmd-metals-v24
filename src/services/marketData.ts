// JMD METALS - Centralized Authoritative Market Data Service
// Architecture:
// 1. Single Authoritative Pipeline: Provider -> Backend -> Normalized Market Data -> Frontend
// 2. Real-time streaming via Server-Sent Events (SSE: /api/market-stream)
// 3. Resilient fallback polling via REST (/api/market-data) if SSE disconnected
// 4. Historical OHLC candlestick data via backend endpoint (/api/historical-candles)
// 5. Strict truth reporting: LIVE, DELAYED, CLOSED, UNAVAILABLE, or DISCONNECTED
// 6. No synthetic prices, random values, or client-side price generation.

export type FeedStatus = 'LIVE' | 'DELAYED' | 'CLOSED' | 'UNAVAILABLE' | 'DISCONNECTED';
export type DataCapability = 'REALTIME' | 'DELAYED' | 'HISTORICAL' | 'UNAVAILABLE';

export interface Quote {
  id: string; // e.g. 'gold'
  symbol: string; // e.g. 'AU'
  name: string; // e.g. 'Gold 24K 999 Fine Bullion'
  provider: string; // e.g. 'Physical Spot Gold' or 'US Copper ETF (CPER Proxy)'
  providerSymbol: string; // e.g. 'OANDA:XAU_USD' or 'CPER' or 'N/A'
  instrumentType: 'PHYSICAL_SPOT' | 'ETF' | 'FUTURES' | 'SPOT_PROXY' | 'UNAVAILABLE';
  price: number | null; // In INR per kg or gram (null when unavailable)
  currency: string;
  unit: 'kg' | 'tonne' | 'gram';
  change24h: number | null; // percentage e.g. +1.45% (null when unavailable)
  changeAmount: number | null; // INR difference (null when unavailable)
  high24h: number | null;
  low24h: number | null;
  volume24h: number | null;
  timestamp: number;
  lastUpdated: string;
  status: FeedStatus;
  dataType: 'UNDERLYING' | 'PROXY' | 'UNAVAILABLE';
  delaySeconds?: number;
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

export interface MarketStatusInfo {
  status: FeedStatus;
  provider: string;
  transport: string;
  lastTick: string;
  timestamp?: number;
  usdInrRate: number | null;
  marketOpen: boolean;
  capabilities: DataCapability[];
  connection: 'Connected' | 'Connecting' | 'Disconnected' | 'API key required';
  apiKeyConfigured: boolean;
}

export interface MetalConfig {
  id: string;
  name: string;
  symbol: string;
  providerSymbol: string;
  providerName: string;
  instrumentType: 'PHYSICAL_SPOT' | 'ETF' | 'FUTURES' | 'SPOT_PROXY' | 'UNAVAILABLE';
  unit: 'kg' | 'tonne' | 'gram';
  category: 'Industrial' | 'Precious' | 'Scrap';
  dataType: 'UNDERLYING' | 'PROXY' | 'UNAVAILABLE';
}

export interface MarketDataProvider {
  connect(): void;
  disconnect(): void;
  subscribe(symbolOrId: string, callback: (quote: Quote) => void): void;
  unsubscribe(symbolOrId: string, callback?: (quote: Quote) => void): void;
  getQuote(symbolOrId: string): Quote | null;
  getHistoricalData(symbolOrId: string, timeframe: string): Promise<{
    candles: Candle[];
    status: FeedStatus;
    provider: string;
    error?: string;
  }>;
  onTick(callback: (quotes: Record<string, Quote>, statusInfo: MarketStatusInfo) => void): () => void;
}

// 12 JMD Contracts Definition
export const METAL_CONFIGS_MAP: Record<string, MetalConfig> = {
  gold: {
    id: 'gold',
    name: 'Gold 24K 999 Fine Bullion',
    symbol: 'AU',
    providerSymbol: 'GC=F / OANDA:XAU_USD',
    providerName: 'COMEX / OANDA Spot',
    instrumentType: 'PHYSICAL_SPOT',
    unit: 'gram',
    category: 'Precious',
    dataType: 'UNDERLYING',
  },
  silver: {
    id: 'silver',
    name: 'Silver 999 Fine Bullion Bar',
    symbol: 'AG',
    providerSymbol: 'SI=F / OANDA:XAG_USD',
    providerName: 'COMEX / OANDA Spot',
    instrumentType: 'PHYSICAL_SPOT',
    unit: 'gram',
    category: 'Precious',
    dataType: 'UNDERLYING',
  },
  platinum: {
    id: 'platinum',
    name: 'Platinum 999.5 Investment Bar',
    symbol: 'PT',
    providerSymbol: 'PL=F / OANDA:XPT_USD',
    providerName: 'NYMEX / OANDA Spot',
    instrumentType: 'PHYSICAL_SPOT',
    unit: 'gram',
    category: 'Precious',
    dataType: 'UNDERLYING',
  },
  copper: {
    id: 'copper',
    name: 'Copper (CPER ETF Proxy)',
    symbol: 'CU',
    providerSymbol: 'HG=F',
    providerName: 'COMEX (CME Group)',
    instrumentType: 'FUTURES',
    unit: 'kg',
    category: 'Industrial',
    dataType: 'PROXY',
  },
  steel: {
    id: 'steel',
    name: 'TMT Steel Rebar Fe550D',
    symbol: 'STL',
    providerSymbol: 'N/A',
    providerName: 'Domestic Mandi OTC (Unavailable)',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
  },
  iron: {
    id: 'iron',
    name: 'Iron Ore Pellets (64% Fe)',
    symbol: 'FE',
    providerSymbol: 'N/A',
    providerName: 'Physical Market (Unavailable)',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
  },
  aluminium: {
    id: 'aluminium',
    name: 'Aluminium Ingot 99.7%',
    symbol: 'AL',
    providerSymbol: 'ALI=F',
    providerName: 'COMEX (CME Group)',
    instrumentType: 'FUTURES',
    unit: 'kg',
    category: 'Industrial',
    dataType: 'PROXY',
  },
  nickel: {
    id: 'nickel',
    name: 'Pure Nickel Briquettes',
    symbol: 'NI',
    providerSymbol: 'N/A',
    providerName: 'LME Exchange (Unavailable - License Required)',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
  },
  zinc: {
    id: 'zinc',
    name: 'Special High Grade Zinc 99.995%',
    symbol: 'ZN',
    providerSymbol: 'N/A',
    providerName: 'LME Exchange (Unavailable - License Required)',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
  },
  lead: {
    id: 'lead',
    name: 'Refined Pure Lead 99.97%',
    symbol: 'PB',
    providerSymbol: 'N/A',
    providerName: 'LME Exchange (Unavailable - License Required)',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    category: 'Industrial',
    dataType: 'UNAVAILABLE',
  },
  brass: {
    id: 'brass',
    name: 'Brass Scrap Honey Grade',
    symbol: 'BRS',
    providerSymbol: 'N/A',
    providerName: 'Scrap Yard Cash (Unavailable)',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    category: 'Scrap',
    dataType: 'UNAVAILABLE',
  },
  'hms-scrap': {
    id: 'hms-scrap',
    name: 'HMS 1/2 Heavy Melting Scrap Steel',
    symbol: 'HMS',
    providerSymbol: 'N/A',
    providerName: 'Scrap Yard Cash (Unavailable)',
    instrumentType: 'UNAVAILABLE',
    unit: 'kg',
    category: 'Scrap',
    dataType: 'UNAVAILABLE',
  },
};

export class AuthoritativeMarketDataProvider implements MarketDataProvider {
  private quotes: Record<string, Quote> = {};
  private listeners: Set<(quotes: Record<string, Quote>, statusInfo: MarketStatusInfo) => void> = new Set();
  private symbolSubscribers: Map<string, Set<(quote: Quote) => void>> = new Map();
  private eventSource: EventSource | null = null;
  private pollInterval: any = null;
  private isConnecting: boolean = false;
  private usdInrRate: number | null = null;

  private statusInfo: MarketStatusInfo = {
    status: 'DELAYED',
    provider: 'Backend Market Feed',
    transport: 'Server Stream (SSE)',
    lastTick: new Date().toLocaleTimeString('en-US', { hour12: false }),
    usdInrRate: null,
    marketOpen: ![0, 6].includes(new Date().getDay()),
    capabilities: ['DELAYED', 'HISTORICAL'],
    connection: 'Connecting',
    apiKeyConfigured: true,
  };

  constructor() {
    this.initDefaultQuotes();
    this.connect();
  }

  private initDefaultQuotes(): void {
    const nowStr = new Date().toLocaleTimeString('en-US', { hour12: false });
    Object.keys(METAL_CONFIGS_MAP).forEach((id) => {
      const config = METAL_CONFIGS_MAP[id];
      const isUnavailable = config.dataType === 'UNAVAILABLE';
      this.quotes[id] = {
        id: config.id,
        symbol: config.symbol,
        name: config.name,
        provider: config.providerName,
        providerSymbol: config.providerSymbol,
        instrumentType: config.instrumentType,
        price: null,
        currency: 'INR',
        unit: config.unit,
        change24h: null,
        changeAmount: null,
        high24h: null,
        low24h: null,
        volume24h: null,
        timestamp: Date.now(),
        lastUpdated: nowStr,
        status: isUnavailable ? 'UNAVAILABLE' : 'DELAYED',
        dataType: config.dataType,
      };
    });
  }

  public connect(): void {
    if (typeof window === 'undefined') return;
    if (this.eventSource || this.isConnecting) return;

    this.isConnecting = true;
    this.statusInfo.connection = 'Connecting';
    this.notifyListeners();

    // 1. Initial REST snapshot fetch for instant load
    this.fetchRestSnapshot();

    // 2. Connect Server-Sent Events (SSE) stream
    try {
      this.eventSource = new EventSource('/api/market-stream');

      this.eventSource.addEventListener('snapshot', (e: MessageEvent) => {
        try {
          const snapshot = JSON.parse(e.data);
          this.handleBackendSnapshot(snapshot);
        } catch (err) {
          console.warn('[SSE Snapshot Parse Error]:', err);
        }
      });

      this.eventSource.addEventListener('tick', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          this.handleBackendSnapshot(data);
        } catch (err) {
          console.warn('[SSE Tick Parse Error]:', err);
        }
      });

      this.eventSource.onopen = () => {
        this.isConnecting = false;
        this.statusInfo.connection = 'Connected';
        this.notifyListeners();
        // Clear polling fallback if SSE is healthy
        if (this.pollInterval) {
          clearInterval(this.pollInterval);
          this.pollInterval = null;
        }
      };

      this.eventSource.onerror = () => {
        this.isConnecting = false;
        this.statusInfo.connection = 'Disconnected';
        this.notifyListeners();

        // Start fallback polling if SSE is disconnected
        if (!this.pollInterval) {
          this.pollInterval = setInterval(() => {
            this.fetchRestSnapshot();
          }, 5000);
        }
      };
    } catch (err) {
      console.warn('[SSE Connection Init Error]:', err);
      this.isConnecting = false;
      if (!this.pollInterval) {
        this.pollInterval = setInterval(() => {
          this.fetchRestSnapshot();
        }, 5000);
      }
    }
  }

  private async fetchRestSnapshot(): Promise<void> {
    try {
      const res = await fetch('/api/market-data');
      if (res.ok) {
        const data = await res.json();
        this.handleBackendSnapshot(data);
      }
    } catch (err) {
      console.warn('[REST Snapshot Fetch Error]:', err);
    }
  }

  private handleBackendSnapshot(data: any): void {
    if (!data) return;

    if (data.usdInrRate) {
      this.usdInrRate = data.usdInrRate;
      this.statusInfo.usdInrRate = data.usdInrRate;
    }

    if (data.status) {
      this.statusInfo.status = data.status;
    }
    if (data.provider) {
      this.statusInfo.provider = data.provider;
    }
    if (data.capabilities) {
      this.statusInfo.capabilities = data.capabilities;
    }
    if (typeof data.marketOpen === 'boolean') {
      this.statusInfo.marketOpen = data.marketOpen;
    }
    if (data.lastUpdated) {
      this.statusInfo.lastTick = data.lastUpdated;
    }
    if (data.lastUpdatedTimestamp) {
      this.statusInfo.timestamp = data.lastUpdatedTimestamp;
    } else {
      this.statusInfo.timestamp = Date.now();
    }

    if (Array.isArray(data.metals)) {
      data.metals.forEach((m: any) => {
        const id = m.id;
        const existing = this.quotes[id];

        const quoteObj: Quote = {
          id: m.id,
          symbol: m.symbol,
          name: m.name,
          provider: m.provider || existing?.provider || 'Authoritative Feed',
          providerSymbol: m.providerSymbol || existing?.providerSymbol || 'N/A',
          instrumentType: m.instrumentType || existing?.instrumentType || 'UNAVAILABLE',
          price: m.price,
          currency: 'INR',
          unit: m.unit || existing?.unit || 'kg',
          change24h: m.change24h,
          changeAmount: m.changeAmount,
          high24h: m.high24h,
          low24h: m.low24h,
          volume24h: m.volume24h,
          timestamp: m.timestamp ? new Date(m.timestamp).getTime() : Date.now(),
          lastUpdated: m.timestamp ? new Date(m.timestamp).toLocaleTimeString('en-US', { hour12: false }) : new Date().toLocaleTimeString('en-US', { hour12: false }),
          status: m.status || 'DELAYED',
          dataType: m.dataType || existing?.dataType || 'UNAVAILABLE',
          delaySeconds: m.delaySeconds,
        };

        this.quotes[id] = quoteObj;

        const subs = this.symbolSubscribers.get(id);
        if (subs) {
          subs.forEach((cb) => cb(quoteObj));
        }
      });
    }

    this.notifyListeners();
  }

  public disconnect(): void {
    if (this.eventSource) {
      try {
        this.eventSource.close();
      } catch {
        // ignore
      }
      this.eventSource = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    this.isConnecting = false;
    this.statusInfo.connection = 'Disconnected';
    this.notifyListeners();
  }

  public subscribe(symbolOrId: string, callback: (quote: Quote) => void): void {
    const metalId = this.resolveMetalId(symbolOrId);
    if (!this.symbolSubscribers.has(metalId)) {
      this.symbolSubscribers.set(metalId, new Set());
    }
    this.symbolSubscribers.get(metalId)!.add(callback);

    if (this.quotes[metalId]) {
      callback(this.quotes[metalId]);
    }
  }

  public unsubscribe(symbolOrId: string, callback?: (quote: Quote) => void): void {
    const metalId = this.resolveMetalId(symbolOrId);
    if (callback) {
      this.symbolSubscribers.get(metalId)?.delete(callback);
    } else {
      this.symbolSubscribers.delete(metalId);
    }
  }

  public getQuote(symbolOrId: string): Quote | null {
    const metalId = this.resolveMetalId(symbolOrId);
    return this.quotes[metalId] || null;
  }

  public async getHistoricalData(
    symbolOrId: string,
    timeframe: string
  ): Promise<{ candles: Candle[]; status: FeedStatus; provider: string; error?: string }> {
    const metalId = this.resolveMetalId(symbolOrId);
    const config = METAL_CONFIGS_MAP[metalId] || METAL_CONFIGS_MAP['copper'];

    if (config.dataType === 'UNAVAILABLE') {
      return {
        candles: [],
        status: 'UNAVAILABLE',
        provider: config.providerName,
        error: 'Spot market feed unavailable for this metal (requires proprietary LME direct license).',
      };
    }

    try {
      const res = await fetch(`/api/historical-candles?metalId=${metalId}&timeframe=${timeframe}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.candles) && data.candles.length > 0) {
          const status: FeedStatus = (data.status as FeedStatus) || 'DELAYED';
          return {
            candles: data.candles,
            status,
            provider: data.provider || 'Historical Candle Provider',
          };
        } else if (data.status === 'UNAVAILABLE') {
          return {
            candles: [],
            status: 'UNAVAILABLE',
            provider: data.provider || config.providerName,
            error: data.error || 'Historical market feed unavailable.',
          };
        }
      }
    } catch (e) {
      console.warn('MarketDataProvider: Historical candles fetch error:', e);
    }

    return {
      candles: [],
      status: 'UNAVAILABLE',
      provider: 'Historical Feed Unavailable',
      error: 'Historical candle feed unavailable.',
    };
  }

  public onTick(
    callback: (quotes: Record<string, Quote>, statusInfo: MarketStatusInfo) => void
  ): () => void {
    this.listeners.add(callback);
    if (Object.keys(this.quotes).length > 0) {
      callback(this.quotes, this.statusInfo);
    }
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((callback) => {
      callback({ ...this.quotes }, { ...this.statusInfo });
    });
  }

  private resolveMetalId(symbolOrId: string): string {
    const lower = symbolOrId.toLowerCase();
    if (METAL_CONFIGS_MAP[lower]) return lower;

    const symbolMap: Record<string, string> = {
      cu: 'copper',
      fe: 'iron',
      al: 'aluminium',
      ni: 'nickel',
      stl: 'steel',
      brs: 'brass',
      zn: 'zinc',
      pb: 'lead',
      au: 'gold',
      ag: 'silver',
      pt: 'platinum',
      hms: 'hms-scrap',
    };

    return symbolMap[lower] || lower;
  }
}

// Backward compatible alias
export const FINNHUB_METAL_CONFIGS = METAL_CONFIGS_MAP;

// Global Singleton Instance
export const marketDataProvider: MarketDataProvider = new AuthoritativeMarketDataProvider();
