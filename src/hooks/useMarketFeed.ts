import { useState, useEffect } from 'react';
import { marketDataProvider, Quote, MarketStatusInfo, FeedStatus } from '../services/marketData';

export interface UseMarketFeedResult {
  quotes: Record<string, Quote>;
  statusInfo: MarketStatusInfo;
  feedStatus: FeedStatus;
  provider: string;
  transport: string;
  lastTick: string;
  usdInrRate: number | null;
  marketOpen: boolean;
  connection: string;
  apiKeyConfigured: boolean;
  refresh: () => void;
}

export function useMarketFeed(): UseMarketFeedResult {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [statusInfo, setStatusInfo] = useState<MarketStatusInfo>({
    status: 'DELAYED',
    provider: 'Backend Market Feed',
    transport: 'Server Stream (SSE)',
    lastTick: new Date().toLocaleTimeString('en-US', { hour12: false }),
    usdInrRate: null,
    marketOpen: true,
    capabilities: ['DELAYED', 'HISTORICAL'],
    connection: 'Connecting',
    apiKeyConfigured: true,
  });

  useEffect(() => {
    const unsubscribe = marketDataProvider.onTick((newQuotes, newStatus) => {
      setQuotes(newQuotes);
      setStatusInfo(newStatus);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const refresh = () => {
    marketDataProvider.connect();
  };

  return {
    quotes,
    statusInfo,
    feedStatus: statusInfo.status,
    provider: statusInfo.provider,
    transport: statusInfo.transport,
    lastTick: statusInfo.lastTick,
    usdInrRate: statusInfo.usdInrRate,
    marketOpen: statusInfo.marketOpen,
    connection: statusInfo.connection,
    apiKeyConfigured: statusInfo.apiKeyConfigured,
    refresh,
  };
}

export function useInstrumentFeed(symbolOrId: string): {
  quote: Quote | null;
  livePrice: number | null;
  change24h: number;
  changeAmount: number;
  high24h: number | null;
  low24h: number | null;
  status: FeedStatus;
  lastUpdated: string;
} {
  const [quote, setQuote] = useState<Quote | null>(() => marketDataProvider.getQuote(symbolOrId));

  useEffect(() => {
    const handleQuoteUpdate = (updatedQuote: Quote) => {
      setQuote(updatedQuote);
    };

    marketDataProvider.subscribe(symbolOrId, handleQuoteUpdate);

    return () => {
      marketDataProvider.unsubscribe(symbolOrId, handleQuoteUpdate);
    };
  }, [symbolOrId]);

  return {
    quote,
    livePrice: quote?.price ?? null,
    change24h: quote?.change24h ?? 0,
    changeAmount: quote?.changeAmount ?? 0,
    high24h: quote?.high24h ?? null,
    low24h: quote?.low24h ?? null,
    status: quote?.status ?? 'NOT CONFIGURED',
    lastUpdated: quote?.lastUpdated ?? '',
  };
}
