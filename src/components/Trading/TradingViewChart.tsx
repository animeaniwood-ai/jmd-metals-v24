import React, { useState, useEffect, useRef } from 'react';
import { useMetal } from '../../context/MetalContext';
import { marketDataProvider, FeedStatus } from '../../services/marketData';
import {
  createChart,
  ColorType,
  LineStyle,
  CrosshairMode,
  CandlestickSeries,
  LineSeries,
  AreaSeries,
  HistogramSeries,
  IChartApi,
  ISeriesApi,
  Time,
} from 'lightweight-charts';
import {
  Maximize2,
  Minimize2,
  RefreshCw,
  Sun,
  Moon,
  Layers,
  Sliders,
  PenTool,
  TrendingUp,
  X,
  Plus,
  Trash2,
  Type,
  Minus,
  Sparkles
} from 'lucide-react';

interface CandleData {
  timestamp: number;
  timeString: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface DrawingItem {
  id: string;
  type: 'horizontal' | 'trend' | 'rectangle' | 'fibonacci' | 'text' | 'price_marker';
  price?: number;
  text?: string;
  color: string;
}

interface TradingViewChartProps {
  metalName: string;
  metalSymbol: string;
  basePrice: number;
  heightClass?: string;
}

export const TradingViewChart: React.FC<TradingViewChartProps> = ({
  metalName,
  metalSymbol,
  basePrice,
  heightClass = 'h-[480px] sm:h-[560px]'
}) => {
  const { feedStatus, feedProvider, lastUpdatedTime } = useMetal();

  // Chart Modes & Controls
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [chartType, setChartType] = useState<'candlestick' | 'line' | 'area' | 'heikin_ashi'>('candlestick');
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '15m' | '30m' | '1H' | '4H' | '1D' | '1W' | '1M' | 'All'>('1D');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Indicators State
  const [showEMA, setShowEMA] = useState(true);
  const [showSMA, setShowSMA] = useState(false);
  const [showRSI, setShowRSI] = useState(false);
  const [showMACD, setShowMACD] = useState(false);
  const [showVWAP, setShowVWAP] = useState(true);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);

  // Drawing Tools State
  const [activeTool, setActiveTool] = useState<
    'none' | 'trend' | 'horizontal' | 'rectangle' | 'fibonacci' | 'text' | 'brush' | 'price_marker'
  >('none');
  const [drawings, setDrawings] = useState<DrawingItem[]>([]);
  const [drawTextModal, setDrawTextModal] = useState(false);
  const [customText, setCustomText] = useState('');
  const [horizontalPriceInput, setHorizontalPriceInput] = useState('');

  // Data & Ref
  const [rawCandles, setRawCandles] = useState<CandleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [isDemoData, setIsDemoData] = useState(false);
  const [currentOHLC, setCurrentOHLC] = useState<{
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    change: number;
    changePercent: number;
  } | null>(null);

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<IChartApi | null>(null);
  const priceSeriesRef = useRef<ISeriesApi<any> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<any> | null>(null);

  // Timeframe interval mapping in seconds
  const TIMEFRAME_SECONDS: Record<string, number> = {
    '1m': 60,
    '5m': 300,
    '15m': 900,
    '30m': 1800,
    '1H': 3600,
    '4H': 14400,
    '1D': 86400,
    '1W': 604800,
    '1M': 2592000,
    'All': 86400 * 7,
  };

  // Authentic technical indicators computed from live candle series
  const rsiValue = React.useMemo(() => {
    if (!rawCandles || rawCandles.length < 15) return null;
    const period = 14;
    const closes = rawCandles.map((c) => c.close);
    let gains = 0;
    let losses = 0;
    for (let i = 1; i <= period; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff >= 0) gains += diff;
      else losses += Math.abs(diff);
    }
    let avgGain = gains / period;
    let avgLoss = losses / period;

    for (let i = period + 1; i < closes.length; i++) {
      const diff = closes[i] - closes[i - 1];
      const gain = diff >= 0 ? diff : 0;
      const loss = diff < 0 ? Math.abs(diff) : 0;
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
    }

    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return Number((100 - 100 / (1 + rs)).toFixed(1));
  }, [rawCandles]);

  const macdData = React.useMemo(() => {
    if (!rawCandles || rawCandles.length < 35) return null;
    const closes = rawCandles.map((c) => c.close);

    const calcEMA = (data: number[], p: number): number[] => {
      const k = 2 / (p + 1);
      const emaArray: number[] = [data[0]];
      for (let i = 1; i < data.length; i++) {
        emaArray.push(data[i] * k + emaArray[i - 1] * (1 - k));
      }
      return emaArray;
    };

    const ema12 = calcEMA(closes, 12);
    const ema26 = calcEMA(closes, 26);
    const macdLine = ema12.map((val, idx) => val - ema26[idx]);
    const signalLine = calcEMA(macdLine.slice(25), 9);

    const currentMacd = macdLine[macdLine.length - 1];
    const currentSignal = signalLine[signalLine.length - 1];
    const histogram = Number((currentMacd - currentSignal).toFixed(2));
    const trend: 'Bullish' | 'Bearish' | 'Neutral' = histogram > 0 ? 'Bullish' : histogram < 0 ? 'Bearish' : 'Neutral';

    const histSeries: number[] = [];
    const minLen = Math.min(12, signalLine.length);
    for (let i = signalLine.length - minLen; i < signalLine.length; i++) {
      const mIdx = macdLine.length - signalLine.length + i;
      histSeries.push(Number((macdLine[mIdx] - signalLine[i]).toFixed(2)));
    }

    return {
      macd: Number(currentMacd.toFixed(2)),
      signal: Number(currentSignal.toFixed(2)),
      histogram,
      trend,
      histSeries,
    };
  }, [rawCandles]);

  // Fetch candle data using MarketDataProvider
  const fetchCandles = async () => {
    setLoading(true);
    setFeedError(null);
    try {
      const res = await marketDataProvider.getHistoricalData(metalSymbol, timeframe);
      if (res.candles && res.candles.length > 0) {
        setRawCandles(res.candles);
        setIsDemoData(false);
        setFeedError(null);
        setLoading(false);
        return;
      }
    } catch (e) {
      console.error("Historical candles fetch error:", e);
    }

    // Historical Feed Failure - no synthetic or demo candles
    setRawCandles([]);
    setIsDemoData(false);
    setFeedError("Historical market data unavailable");
    setLoading(false);
  };

  useEffect(() => {
    fetchCandles();
  }, [metalSymbol, timeframe]);

  // Ref to hold latest candles for tick updates without re-triggering effects
  const candlesRef = useRef<CandleData[]>([]);
  useEffect(() => {
    candlesRef.current = rawCandles;
  }, [rawCandles]);

  // Initialize and update TradingView Lightweight Charts
  useEffect(() => {
    if (!chartContainerRef.current || rawCandles.length === 0) return;

    // Clean up previous instance
    priceSeriesRef.current = null;
    volumeSeriesRef.current = null;
    if (chartInstanceRef.current) {
      try {
        chartInstanceRef.current.remove();
      } catch (e) {
        // ignore if already disposed
      }
      chartInstanceRef.current = null;
    }

    const container = chartContainerRef.current;
    const isDark = theme === 'dark';

    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight || 480,
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#131722' : '#FFFFFF' },
        textColor: isDark ? '#B2B9C7' : '#374151',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: isDark ? '#1E222D' : '#F3F4F6', style: LineStyle.Solid },
        horzLines: { color: isDark ? '#1E222D' : '#F3F4F6', style: LineStyle.Solid },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: isDark ? '#2962FF' : '#B87333',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: isDark ? '#2A2E39' : '#E5D4C3',
        },
        horzLine: {
          color: isDark ? '#2962FF' : '#B87333',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: isDark ? '#2A2E39' : '#E5D4C3',
        },
      },
      rightPriceScale: {
        borderColor: isDark ? '#2A2E39' : '#E5E7EB',
        scaleMargins: {
          top: 0.1,
          bottom: showVolume ? 0.25 : 0.1,
        },
      },
      timeScale: {
        borderColor: isDark ? '#2A2E39' : '#E5E7EB',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartInstanceRef.current = chart;

    // Prepare sorted time series data
    // lightweight-charts requires strictly ascending time order
    const sorted = [...rawCandles].sort((a, b) => a.timestamp - b.timestamp);

    // Deduplicate timestamps
    const uniqueMap = new Map<number, CandleData>();
    sorted.forEach((c) => uniqueMap.set(c.timestamp, c));
    const cleanCandles = Array.from(uniqueMap.values());

    // Compute Heikin Ashi if chosen
    let formattedCandles = cleanCandles;
    if (chartType === 'heikin_ashi') {
      const haCandles: CandleData[] = [];
      for (let i = 0; i < cleanCandles.length; i++) {
        const c = cleanCandles[i];
        const haClose = (c.open + c.high + c.low + c.close) / 4;
        let haOpen = c.open;
        if (i > 0) {
          haOpen = (haCandles[i - 1].open + haCandles[i - 1].close) / 2;
        } else {
          haOpen = (c.open + c.close) / 2;
        }
        const haHigh = Math.max(c.high, haOpen, haClose);
        const haLow = Math.min(c.low, haOpen, haClose);

        haCandles.push({
          ...c,
          open: Number(haOpen.toFixed(2)),
          high: Number(haHigh.toFixed(2)),
          low: Number(haLow.toFixed(2)),
          close: Number(haClose.toFixed(2)),
        });
      }
      formattedCandles = haCandles;
    }

    // Render Price Series based on Chart Type
    let mainSeries: ISeriesApi<any>;

    if (chartType === 'candlestick' || chartType === 'heikin_ashi') {
      mainSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderVisible: false,
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
      });
      mainSeries.setData(
        formattedCandles.map((c) => ({
          time: Math.floor(c.timestamp / 1000) as Time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
    } else if (chartType === 'line') {
      mainSeries = chart.addSeries(LineSeries, {
        color: '#B87333',
        lineWidth: 2,
        crosshairMarkerVisible: true,
      });
      mainSeries.setData(
        formattedCandles.map((c) => ({
          time: Math.floor(c.timestamp / 1000) as Time,
          value: c.close,
        }))
      );
    } else {
      // Area Chart
      mainSeries = chart.addSeries(AreaSeries, {
        topColor: isDark ? 'rgba(184, 115, 51, 0.45)' : 'rgba(184, 115, 51, 0.3)',
        bottomColor: isDark ? 'rgba(184, 115, 51, 0.0)' : 'rgba(184, 115, 51, 0.0)',
        lineColor: '#B87333',
        lineWidth: 2,
      });
      mainSeries.setData(
        formattedCandles.map((c) => ({
          time: Math.floor(c.timestamp / 1000) as Time,
          value: c.close,
        }))
      );
    }

    priceSeriesRef.current = mainSeries;

    // Render Volume Series Overlay
    if (showVolume) {
      const volumeSeries = chart.addSeries(HistogramSeries, {
        color: '#26a69a',
        priceFormat: { type: 'volume' },
        priceScaleId: '', // Overlay mode
      });
      volumeSeries.priceScale().applyOptions({
        scaleMargins: {
          top: 0.78,
          bottom: 0,
        },
      });

      volumeSeries.setData(
        formattedCandles.map((c) => ({
          time: Math.floor(c.timestamp / 1000) as Time,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.35)',
        }))
      );
      volumeSeriesRef.current = volumeSeries;
    }

    // INDICATORS:
    // 1. EMA 20
    if (showEMA) {
      const emaSeries = chart.addSeries(LineSeries, {
        color: '#F5B041',
        lineWidth: 1,
        title: 'EMA 20',
      });
      const k = 2 / (20 + 1);
      let prevEma = formattedCandles[0]?.close || 0;
      const emaData = formattedCandles.map((c, idx) => {
        const val = idx === 0 ? c.close : c.close * k + prevEma * (1 - k);
        prevEma = val;
        return {
          time: Math.floor(c.timestamp / 1000) as Time,
          value: Number(val.toFixed(2)),
        };
      });
      emaSeries.setData(emaData);
    }

    // 2. SMA 50
    if (showSMA) {
      const smaSeries = chart.addSeries(LineSeries, {
        color: '#3B82F6',
        lineWidth: 1,
        title: 'SMA 50',
      });
      const smaData = formattedCandles.map((c, idx) => {
        const slice = formattedCandles.slice(Math.max(0, idx - 49), idx + 1);
        const avg = slice.reduce((acc, curr) => acc + curr.close, 0) / slice.length;
        return {
          time: Math.floor(c.timestamp / 1000) as Time,
          value: Number(avg.toFixed(2)),
        };
      });
      smaSeries.setData(smaData);
    }

    // 3. VWAP
    if (showVWAP) {
      const vwapSeries = chart.addSeries(LineSeries, {
        color: '#EC4899',
        lineWidth: 1,
        title: 'VWAP',
      });
      let cumVol = 0;
      let cumTPV = 0;
      const vwapData = formattedCandles.map((c) => {
        const tp = (c.high + c.low + c.close) / 3;
        cumTPV += tp * c.volume;
        cumVol += c.volume;
        const val = cumVol > 0 ? cumTPV / cumVol : c.close;
        return {
          time: Math.floor(c.timestamp / 1000) as Time,
          value: Number(val.toFixed(2)),
        };
      });
      vwapSeries.setData(vwapData);
    }

    // 4. Bollinger Bands
    if (showBollinger) {
      const upperSeries = chart.addSeries(LineSeries, {
        color: '#8B5CF6',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        title: 'Upper BB',
      });
      const lowerSeries = chart.addSeries(LineSeries, {
        color: '#8B5CF6',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        title: 'Lower BB',
      });

      const upperData: any[] = [];
      const lowerData: any[] = [];

      formattedCandles.forEach((c, idx) => {
        const slice = formattedCandles.slice(Math.max(0, idx - 19), idx + 1);
        const mean = slice.reduce((acc, curr) => acc + curr.close, 0) / slice.length;
        const variance = slice.reduce((acc, curr) => acc + Math.pow(curr.close - mean, 2), 0) / slice.length;
        const std = Math.sqrt(variance);

        const time = Math.floor(c.timestamp / 1000) as Time;
        upperData.push({ time, value: Number((mean + 2 * std).toFixed(2)) });
        lowerData.push({ time, value: Number((mean - 2 * std).toFixed(2)) });
      });

      upperSeries.setData(upperData);
      lowerSeries.setData(lowerData);
    }

    // Apply Price Lines from Drawings
    drawings.forEach((draw) => {
      if (draw.type === 'horizontal' && draw.price && mainSeries) {
        mainSeries.createPriceLine({
          price: draw.price,
          color: draw.color || '#F5B041',
          lineWidth: 2,
          lineStyle: LineStyle.Dashed,
          axisLabelVisible: true,
          title: draw.text || `Marker ₹${draw.price}`,
        });
      }
    });

    // Crosshair move subscription for live OHLC bar readout
    chart.subscribeCrosshairMove((param) => {
      if (param.time && param.seriesData.get(mainSeries)) {
        const data: any = param.seriesData.get(mainSeries);
        if (data) {
          const o = data.open ?? data.value ?? 0;
          const h = data.high ?? data.value ?? 0;
          const l = data.low ?? data.value ?? 0;
          const c = data.close ?? data.value ?? 0;
          const chg = c - o;
          const chgPct = o ? (chg / o) * 100 : 0;

          setCurrentOHLC({
            open: o,
            high: h,
            low: l,
            close: c,
            volume: data.volume || 0,
            change: chg,
            changePercent: chgPct,
          });
        }
      } else {
        const last = formattedCandles[formattedCandles.length - 1];
        if (last) {
          const chg = last.close - last.open;
          const chgPct = last.open ? (chg / last.open) * 100 : 0;
          setCurrentOHLC({
            open: last.open,
            high: last.high,
            low: last.low,
            close: last.close,
            volume: last.volume,
            change: chg,
            changePercent: chgPct,
          });
        }
      }
    });

    // Auto fit content
    chart.timeScale().fitContent();

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        chart.applyOptions({ width, height });
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      priceSeriesRef.current = null;
      volumeSeriesRef.current = null;
      if (chartInstanceRef.current) {
        try {
          chartInstanceRef.current.remove();
        } catch (e) {
          // ignore
        }
        chartInstanceRef.current = null;
      }
    };
  }, [
    rawCandles,
    theme,
    chartType,
    showEMA,
    showSMA,
    showVWAP,
    showBollinger,
    showVolume,
    drawings,
  ]);

  // Live real-time tick updates from MarketDataProvider
  useEffect(() => {
    const unsubscribe = marketDataProvider.onTick((quotes) => {
      const candles = candlesRef.current;
      if (!priceSeriesRef.current || !chartInstanceRef.current || candles.length === 0) return;

      const q = quotes[metalSymbol.toLowerCase()] || Object.values(quotes).find(item => item.symbol === metalSymbol);
      if (!q || q.price == null) return;

      const newPrice = q.price;
      const tickTimeMs = q.timestamp || Date.now();
      const tickSec = Math.floor(tickTimeMs / 1000);
      const intervalSec = TIMEFRAME_SECONDS[timeframe] || 86400;

      const bucketSec = Math.floor(tickSec / intervalSec) * intervalSec;

      const lastCandle = candles[candles.length - 1];
      if (!lastCandle) return;

      const lastCandleSec = Math.floor(lastCandle.timestamp / 1000);
      const lastCandleBucketSec = Math.floor(lastCandleSec / intervalSec) * intervalSec;

      if (bucketSec === lastCandleBucketSec) {
        // Update active candle in current bucket
        lastCandle.close = newPrice;
        lastCandle.high = Math.max(lastCandle.high, newPrice);
        lastCandle.low = Math.min(lastCandle.low, newPrice);

        const timeVal = bucketSec as Time;
        try {
          if (priceSeriesRef.current) {
            if (chartType === 'candlestick' || chartType === 'heikin_ashi') {
              priceSeriesRef.current.update({
                time: timeVal,
                open: lastCandle.open,
                high: lastCandle.high,
                low: lastCandle.low,
                close: lastCandle.close,
              });
            } else {
              priceSeriesRef.current.update({
                time: timeVal,
                value: lastCandle.close,
              });
            }

            if (volumeSeriesRef.current) {
              volumeSeriesRef.current.update({
                time: timeVal,
                value: lastCandle.volume,
                color: lastCandle.close >= lastCandle.open ? 'rgba(34, 197, 94, 0.35)' : 'rgba(239, 68, 68, 0.35)',
              });
            }
          }
        } catch (err) {
          // Guard against disposed object errors
        }
      } else if (bucketSec > lastCandleBucketSec) {
        // Create new candle on timeframe rollover
        const d = new Date(bucketSec * 1000);
        const timeString = timeframe.includes('D') || timeframe.includes('W') || timeframe.includes('M')
          ? `${d.getMonth() + 1}/${d.getDate()}`
          : `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;

        const newCandle: CandleData = {
          timestamp: bucketSec * 1000,
          timeString,
          open: newPrice,
          high: newPrice,
          low: newPrice,
          close: newPrice,
          volume: q.volume24h ? Math.round(q.volume24h / 100) : 10,
        };

        candlesRef.current.push(newCandle);

        const timeVal = bucketSec as Time;
        try {
          if (priceSeriesRef.current) {
            if (chartType === 'candlestick' || chartType === 'heikin_ashi') {
              priceSeriesRef.current.update({
                time: timeVal,
                open: newCandle.open,
                high: newCandle.high,
                low: newCandle.low,
                close: newCandle.close,
              });
            } else {
              priceSeriesRef.current.update({
                time: timeVal,
                value: newCandle.close,
              });
            }

            if (volumeSeriesRef.current) {
              volumeSeriesRef.current.update({
                time: timeVal,
                value: newCandle.volume,
                color: 'rgba(34, 197, 94, 0.35)',
              });
            }
          }
        } catch (err) {
          // Guard against disposed object errors
        }
      }
    });

    return () => unsubscribe();
  }, [chartType, metalSymbol, timeframe]);

  // Active OHLC for Readout
  const activeBar = currentOHLC || (rawCandles.length > 0 ? {
    open: rawCandles[rawCandles.length - 1].open,
    high: rawCandles[rawCandles.length - 1].high,
    low: rawCandles[rawCandles.length - 1].low,
    close: rawCandles[rawCandles.length - 1].close,
    volume: rawCandles[rawCandles.length - 1].volume,
    change: rawCandles[rawCandles.length - 1].close - rawCandles[rawCandles.length - 1].open,
    changePercent: rawCandles[rawCandles.length - 1].open
      ? ((rawCandles[rawCandles.length - 1].close - rawCandles[rawCandles.length - 1].open) / rawCandles[rawCandles.length - 1].open) * 100
      : 0,
  } : null);

  const isPositive = activeBar ? activeBar.change >= 0 : true;
  const isDark = theme === 'dark';

  // Add Drawing Item Helper
  const handleAddHorizontalLine = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(horizontalPriceInput) || (activeBar ? activeBar.close : basePrice);
    setDrawings((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: 'horizontal',
        price: val,
        color: '#F5B041',
        text: `Target ₹${val}`,
      },
    ]);
    setHorizontalPriceInput('');
  };

  return (
    <div
      className={`relative rounded-md transition-all duration-300 border overflow-hidden font-sans ${
        isDark ? 'bg-[#131722] border-[#2A2E39] text-[#E0E3EB]' : 'bg-white border-[#E8E0D5] text-[#1F1915]'
      } ${
        isFullscreen
          ? 'fixed inset-0 z-50 rounded-none bg-[#131722] flex flex-col justify-between p-1.5'
          : 'shadow-2xs'
      }`}
    >
      
      {/* TERMINAL HEADER TOOLBAR */}
      <div
        className={`px-3 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-xs font-mono ${
          isDark ? 'bg-[#1E222D] border-[#2A2E39]' : 'bg-[#FAF7F2] border-[#E8E0D5]'
        }`}
      >
        {/* Left: Timeframe Tabs & Symbol Ticker */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <div className="flex items-center gap-1.5">
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-black font-mono border ${
                isDark ? 'bg-[#2A2E39] text-[#F5B041] border-[#363A45]' : 'bg-[#2D1E18] text-[#D9A066] border-[#2D1E18]'
              }`}
            >
              {metalSymbol}
            </span>
            <span className="font-bold text-xs font-sans tracking-tight truncate max-w-[140px] sm:max-w-none">
              {metalName}
            </span>
            <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-[#26a69a]/20 text-[#26a69a] border border-[#26a69a]/40">
              <span className="w-1.5 h-1.5 rounded-full bg-[#26a69a] animate-ping" />
              LIVE
            </span>
          </div>

          <div className={`h-4 w-[1px] mx-1 ${isDark ? 'bg-[#2A2E39]' : 'bg-[#E8E0D5]'}`} />

          {/* Timeframe Selector Buttons */}
          <div className={`flex items-center gap-0.5 p-0.5 rounded border text-[11px] font-bold font-mono ${
            isDark ? 'bg-[#131722] border-[#2A2E39]' : 'bg-white border-[#E8E0D5]'
          }`}>
            {(['1m', '5m', '15m', '30m', '1H', '4H', '1D', '1W', '1M', 'All'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-1.5 py-0.5 rounded transition-all ${
                  timeframe === tf
                    ? 'bg-[#2962FF] text-white shadow-2xs'
                    : isDark ? 'text-[#B2B9C7] hover:text-white hover:bg-[#2A2E39]' : 'text-[#5C4E43] hover:bg-[#EFE6DB]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Right Tools: Chart Types & Indicators & Theme & Fullscreen */}
        <div className="flex items-center gap-1.5">
          
          {/* Chart Type Dropdown/Buttons */}
          <div className={`flex items-center gap-0.5 p-0.5 rounded border text-[11px] font-mono ${
            isDark ? 'bg-[#131722] border-[#2A2E39]' : 'bg-white border-[#E8E0D5]'
          }`}>
            {(
              [
                { id: 'candlestick', label: 'Candle' },
                { id: 'line', label: 'Line' },
                { id: 'area', label: 'Area' },
                { id: 'heikin_ashi', label: 'Heikin' },
              ] as const
            ).map((ct) => (
              <button
                key={ct.id}
                onClick={() => setChartType(ct.id)}
                className={`px-2 py-0.5 rounded font-bold text-[10px] transition-all whitespace-nowrap ${
                  chartType === ct.id
                    ? 'bg-[#2962FF] text-white'
                    : isDark ? 'text-[#B2B9C7] hover:text-white hover:bg-[#2A2E39]' : 'text-[#5C4E43] hover:bg-[#EFE6DB]'
                }`}
              >
                {ct.label}
              </button>
            ))}
          </div>

          {/* Theme Switcher */}
          <button
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className={`p-1 rounded border transition-all ${
              isDark ? 'bg-[#131722] border-[#2A2E39] text-[#F5B041] hover:bg-[#2A2E39]' : 'bg-white border-[#E8E0D5] text-[#B87333]'
            }`}
            title="Toggle Light / Dark Trading View"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={`p-1 rounded border transition-all ${
              isDark ? 'bg-[#131722] border-[#2A2E39] text-white hover:bg-[#2A2E39]' : 'bg-white border-[#E8E0D5] text-[#1F1915]'
            }`}
            title="Toggle Fullscreen Terminal"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

        </div>
      </div>

      {/* INDICATORS & DRAWING CONTROL SUB-BAR */}
      <div
        className={`px-3 py-1.5 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono ${
          isDark ? 'bg-[#181C27] border-[#2A2E39]' : 'bg-white border-[#E8E0D5]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1">
          <span className={`text-[10px] uppercase tracking-wider font-extrabold mr-1 ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
            INDICATORS:
          </span>
          <button
            onClick={() => setShowEMA(!showEMA)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
              showEMA
                ? 'bg-[#F5B041]/20 border-[#F5B041] text-[#F5B041]'
                : isDark ? 'border-[#2A2E39] text-[#787B86] hover:text-white' : 'border-[#E8E0D5] text-[#7A6A5C]'
            }`}
          >
            EMA 20
          </button>

          <button
            onClick={() => setShowSMA(!showSMA)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
              showSMA
                ? 'bg-[#2962FF]/20 border-[#2962FF] text-[#2962FF]'
                : isDark ? 'border-[#2A2E39] text-[#787B86] hover:text-white' : 'border-[#E8E0D5] text-[#7A6A5C]'
            }`}
          >
            SMA 50
          </button>

          <button
            onClick={() => setShowVWAP(!showVWAP)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
              showVWAP
                ? 'bg-[#E91E63]/20 border-[#E91E63] text-[#E91E63]'
                : isDark ? 'border-[#2A2E39] text-[#787B86] hover:text-white' : 'border-[#E8E0D5] text-[#7A6A5C]'
            }`}
          >
            VWAP
          </button>

          <button
            onClick={() => setShowBollinger(!showBollinger)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
              showBollinger
                ? 'bg-[#9C27B0]/20 border-[#9C27B0] text-[#9C27B0]'
                : isDark ? 'border-[#2A2E39] text-[#787B86] hover:text-white' : 'border-[#E8E0D5] text-[#7A6A5C]'
            }`}
          >
            Bollinger
          </button>

          <button
            onClick={() => setShowRSI(!showRSI)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
              showRSI
                ? 'bg-[#26a69a]/20 border-[#26a69a] text-[#26a69a]'
                : isDark ? 'border-[#2A2E39] text-[#787B86] hover:text-white' : 'border-[#E8E0D5] text-[#7A6A5C]'
            }`}
          >
            RSI
          </button>

          <button
            onClick={() => setShowMACD(!showMACD)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
              showMACD
                ? 'bg-[#FF9800]/20 border-[#FF9800] text-[#FF9800]'
                : isDark ? 'border-[#2A2E39] text-[#787B86] hover:text-white' : 'border-[#E8E0D5] text-[#7A6A5C]'
            }`}
          >
            MACD
          </button>

          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
              showVolume
                ? 'bg-[#26a69a]/20 border-[#26a69a] text-[#26a69a]'
                : isDark ? 'border-[#2A2E39] text-[#787B86] hover:text-white' : 'border-[#E8E0D5] text-[#7A6A5C]'
            }`}
          >
            Volume
          </button>
        </div>

        {/* Drawing Tools Trigger Pills */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <span className={`text-[10px] uppercase tracking-wider font-extrabold mr-1 ${isDark ? 'text-[#787B86]' : 'text-[#8C7A6B]'}`}>
            DRAW:
          </span>
          {[
            { id: 'horizontal', label: 'Horiz Line' },
            { id: 'trend', label: 'Trend Line' },
            { id: 'rectangle', label: 'Rectangle' },
            { id: 'fibonacci', label: 'Fibonacci' },
            { id: 'text', label: 'Text Note' },
            { id: 'price_marker', label: 'Price Tag' },
          ].map((tool) => (
            <button
              key={tool.id}
              onClick={() => {
                if (tool.id === 'horizontal' || tool.id === 'price_marker') {
                  const defaultVal = activeBar?.close != null ? activeBar.close.toFixed(2) : '0.00';
                  const val = prompt('Enter target price marker in ₹:', defaultVal);
                  if (val) {
                    const priceNum = parseFloat(val);
                    if (!isNaN(priceNum)) {
                      setDrawings((prev) => [
                        ...prev,
                        {
                          id: Date.now().toString(),
                          type: 'horizontal',
                          price: priceNum,
                          color: '#F5B041',
                          text: `Level ₹${priceNum}`,
                        },
                      ]);
                    }
                  }
                } else if (tool.id === 'text') {
                  const msg = prompt('Enter annotation text:');
                  if (msg) {
                    setDrawings((prev) => [
                      ...prev,
                      {
                        id: Date.now().toString(),
                        type: 'text',
                        text: msg,
                        color: '#2962FF',
                      },
                    ]);
                  }
                } else {
                  setActiveTool(tool.id as any);
                }
              }}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-all border whitespace-nowrap ${
                activeTool === tool.id
                  ? 'bg-[#2962FF] text-white border-[#2962FF]'
                  : isDark
                  ? 'bg-[#1E222D] border-[#2A2E39] text-[#B2B9C7] hover:text-white'
                  : 'bg-[#FAF7F2] border-[#E8E0D5] text-[#5C4E43] hover:bg-[#EFE6DB]'
              }`}
            >
              + {tool.label}
            </button>
          ))}

          {drawings.length > 0 && (
            <button
              onClick={() => setDrawings([])}
              className="p-1 rounded bg-[#ef5350]/20 text-[#ef5350] hover:bg-[#ef5350] hover:text-white transition-all text-xs"
              title="Clear drawings"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* OHLC LIVE READOUT BAR */}
      {activeBar && (
        <div
          className={`px-4 py-2 border-b flex flex-wrap items-center justify-between gap-3 text-xs font-mono ${
            isDark ? 'bg-[#161B22]/90 border-white/5' : 'bg-[#F8F5F1] border-[#E5D4C3]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <div>
              <span className={isDark ? 'text-gray-400' : 'text-[#9A6534]'}>O: </span>
              <span className="font-extrabold font-mono">₹{activeBar?.open != null ? activeBar.open.toFixed(2) : '0.00'}</span>
            </div>
            <div>
              <span className={isDark ? 'text-gray-400' : 'text-[#9A6534]'}>H: </span>
              <span className="font-extrabold text-[#22C55E]">₹{activeBar?.high != null ? activeBar.high.toFixed(2) : '0.00'}</span>
            </div>
            <div>
              <span className={isDark ? 'text-gray-400' : 'text-[#9A6534]'}>L: </span>
              <span className="font-extrabold text-[#EF4444]">₹{activeBar?.low != null ? activeBar.low.toFixed(2) : '0.00'}</span>
            </div>
            <div>
              <span className={isDark ? 'text-gray-400' : 'text-[#9A6534]'}>C: </span>
              <span className={`font-extrabold ${isPositive ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                ₹{activeBar?.close != null ? activeBar.close.toFixed(2) : '0.00'}
              </span>
            </div>
            <div>
              <span className={isDark ? 'text-gray-400' : 'text-[#9A6534]'}>Chg: </span>
              <span className={`font-extrabold ${isPositive ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                {isPositive ? '▲ +' : '▼ '}{activeBar?.change != null ? activeBar.change.toFixed(2) : '0.00'} ({isPositive ? '+' : ''}
                {activeBar?.changePercent != null ? activeBar.changePercent.toFixed(2) : '0.00'}%)
              </span>
            </div>
          </div>

          <div className={`text-[11px] ${isDark ? 'text-gray-400' : 'text-[#9A6534]'}`}>
            Vol: <strong className="text-[#F5B041]">{(activeBar?.volume ?? 0).toLocaleString()}T</strong>
          </div>
        </div>
      )}

      {/* MAIN LIGHTWEIGHT CHARTS CONTAINER */}
      <div className={`relative w-full ${isFullscreen ? 'flex-1' : heightClass}`}>
        {loading && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex items-center justify-center text-xs font-mono text-[#F5B041]">
            <RefreshCw className="w-5 h-5 animate-spin mr-2" />
            Connecting to Direct Exchange Feed...
          </div>
        )}

        {!loading && rawCandles.length === 0 && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-black/60 backdrop-blur-xs">
            <div className="p-6 rounded-2xl bg-[#1A1512]/95 border border-[#3D2D20] shadow-2xl max-w-md space-y-2.5">
              <div className="w-10 h-10 mx-auto rounded-full bg-[#B87333]/20 border border-[#B87333]/40 flex items-center justify-center text-[#F5B041]">
                <TrendingUp className="w-5 h-5" />
              </div>
              <p className="text-xs font-black tracking-wider uppercase text-[#F5B041]">
                HISTORICAL DATA UNAVAILABLE
              </p>
              <p className="text-[11px] text-[#C8BCAC] leading-relaxed">
                {feedError || 'Historical market data unavailable from upstream exchange feed for this instrument and timeframe.'}
              </p>
            </div>
          </div>
        )}

        <div ref={chartContainerRef} className="w-full h-full cursor-crosshair select-none" />

        {/* Drawing Annotations Overlay List */}
        {drawings.length > 0 && (
          <div className="absolute top-2 left-2 z-10 flex flex-wrap gap-1.5 pointer-events-auto">
            {drawings.map((d) => (
              <span
                key={d.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/80 text-white text-[10px] font-mono border border-white/20 shadow-md"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                {d.text || `Line ₹${d.price}`}
                <button
                  onClick={() => setDrawings((prev) => prev.filter((x) => x.id !== d.id))}
                  className="hover:text-red-400 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* RSI & MACD SECONDARY INDICATOR SUB PANELS */}
      {(showRSI || showMACD) && (
        <div
          className={`p-3 border-t grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs ${
            isDark ? 'bg-[#161B22] border-white/10' : 'bg-[#F8F5F1] border-[#E5D4C3]'
          }`}
        >
          {showRSI && (
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px] font-bold text-[#10B981]">
                <span>RSI (14 Period)</span>
                <span>
                  {rsiValue !== null ? `Oscillator: ${rsiValue}` : 'Unavailable (Insufficient Data)'}
                </span>
              </div>
              {rsiValue !== null ? (
                <div className="h-8 bg-black/30 rounded-lg p-1 relative overflow-hidden flex items-center">
                  <div className="w-full h-[1px] bg-red-500/40 absolute top-1.5" />
                  <div className="w-full h-[1px] bg-green-500/40 absolute bottom-1.5" />
                  <div
                    className="h-2 rounded-full bg-[#10B981] transition-all"
                    style={{ width: `${Math.max(5, Math.min(100, rsiValue))}%` }}
                  />
                </div>
              ) : (
                <div className="h-8 bg-black/20 rounded-lg flex items-center justify-center text-[10px] text-[#8C7A6B] font-mono">
                  RSI Unavailable • Requires ≥ 15 legitimate candle bars
                </div>
              )}
            </div>
          )}

          {showMACD && (
            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px] font-bold text-[#F97316]">
                <span>MACD (12, 26, 9)</span>
                <span>
                  {macdData !== null
                    ? `Histogram: ${macdData.histogram > 0 ? `+${macdData.histogram}` : macdData.histogram} (${macdData.trend})`
                    : 'Unavailable (Insufficient Data)'}
                </span>
              </div>
              {macdData !== null ? (
                <div className="h-8 bg-black/30 rounded-lg p-1 relative overflow-hidden flex items-center justify-center gap-1">
                  {macdData.histSeries.map((v, i) => (
                    <div
                      key={i}
                      className={`w-2 rounded-xs ${v >= 0 ? 'bg-[#22C55E]' : 'bg-[#EF4444]'}`}
                      style={{ height: `${Math.max(3, Math.min(26, Math.abs(v) * 2)) || 4}px` }}
                    />
                  ))}
                </div>
              ) : (
                <div className="h-8 bg-black/20 rounded-lg flex items-center justify-center text-[10px] text-[#8C7A6B] font-mono">
                  MACD Unavailable • Requires ≥ 35 legitimate candle bars
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* FOOTER STATS & STATUS */}
      <div
        className={`px-4 py-2 border-t flex flex-wrap items-center justify-between text-[11px] font-mono ${
          isDark ? 'bg-[#161B22] border-white/10 text-gray-400' : 'bg-[#F8F3EC] border-[#E5D4C3] text-[#9A6534]'
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              feedStatus === 'LIVE'
                ? 'bg-[#22C55E] animate-pulse'
                : feedStatus === 'DELAYED'
                ? 'bg-[#EAB308]'
                : feedStatus === 'DEMO'
                ? 'bg-[#3B82F6]'
                : 'bg-[#EF4444]'
            }`}
          />
          <span className="font-bold">
            {feedStatus === 'LIVE' && '● MARKET DATA LIVE'}
            {feedStatus === 'DELAYED' && '● MARKET DATA DELAYED'}
            {feedStatus === 'DEMO' && '● DEMO FEED'}
            {feedStatus === 'DISCONNECTED' && '● FEED DISCONNECTED'}
          </span>
          <span className="text-[10px] opacity-75 hidden sm:inline">
            | Source: {feedProvider} | Delay: {feedStatus === 'LIVE' ? 'None' : '~15 minutes'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <span>Last Tick: {lastUpdatedTime}</span>
          <span className="hidden md:inline text-gray-500">|</span>
          <span className="hidden md:inline">JMD Market Engine</span>
        </div>
      </div>

      {/* DEVELOPMENT DIAGNOSTICS SECTION */}
      <div
        className={`px-4 py-2 border-t font-mono text-[10px] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 ${
          isDark ? 'bg-[#0D1117] border-white/10 text-gray-400' : 'bg-[#F2EAE0] border-[#E5D4C3] text-[#7E5733]'
        }`}
      >
        <div>
          <span className="text-gray-500 block text-[9px] uppercase font-bold">Provider</span>
          <span className="font-bold text-amber-600 dark:text-amber-400 truncate block">{feedProvider}</span>
        </div>
        <div>
          <span className="text-gray-500 block text-[9px] uppercase font-bold">Connection</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 block">
            {feedStatus === 'DISCONNECTED' ? 'OFFLINE' : 'SERVER STREAM (SSE)'}
          </span>
        </div>
        <div>
          <span className="text-gray-500 block text-[9px] uppercase font-bold">Data Mode</span>
          <span className="font-bold block text-blue-600 dark:text-blue-400">{feedStatus}</span>
        </div>
        <div>
          <span className="text-gray-500 block text-[9px] uppercase font-bold">Active Symbol</span>
          <span className="font-bold block">{metalSymbol}</span>
        </div>
        <div>
          <span className="text-gray-500 block text-[9px] uppercase font-bold">Last Update</span>
          <span className="font-bold block">{lastUpdatedTime}</span>
        </div>
        <div>
          <span className="text-gray-500 block text-[9px] uppercase font-bold">Historical Data</span>
          <span className="font-bold block">
            {isDemoData ? 'DEMO FALLBACK' : 'YAHOO OHLC (15m/1D)'}
          </span>
        </div>
        <div>
          <span className="text-gray-500 block text-[9px] uppercase font-bold">Feed Type</span>
          <span className="font-bold block text-amber-600 dark:text-amber-400">
            {feedStatus === 'LIVE' ? 'REALTIME' : feedStatus === 'DELAYED' ? 'DELAYED (~15m)' : feedStatus}
          </span>
        </div>
      </div>

    </div>
  );
};
