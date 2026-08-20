import React, { useState, useMemo } from 'react';
import { useMetal } from '../../context/MetalContext';
import { Sidebar } from '../Home/Sidebar';
import { MarketTicker } from '../Home/MarketTicker';
import { TradingViewChart } from '../Trading/TradingViewChart';
import { OrderEntry } from './OrderEntry';
import { MarketDepth } from './MarketDepth';
import { PositionSummary } from './PositionSummary';
import { RecentOrdersTable } from './RecentOrdersTable';
import {
  Star,
  Bell,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  Maximize2,
  Minimize2,
  X,
  Layers,
  Info,
  Wallet,
  Scale,
  BarChart2,
} from 'lucide-react';

export const TradeHubView: React.FC = () => {
  const {
    metals,
    selectedMetalId,
    setSelectedMetalId,
    watchlist,
    toggleWatchlist,
    addPriceAlert,
    feedStatus,
    feedProvider,
    lastUpdatedTime,
  } = useMetal();

  // Active selected metal
  const activeMetal = useMemo(() => {
    return metals.find((m) => m.id === selectedMetalId) || metals.find((m) => m.id === 'copper') || metals[0];
  }, [metals, selectedMetalId]);

  const isUp = (activeMetal?.change24h ?? 0) >= 0;
  const isWatched = watchlist.includes(activeMetal.id);

  // Workspace UI States
  const [rightPanelTab, setRightPanelTab] = useState<'ORDER' | 'DEPTH' | 'WATCHLIST'>('ORDER');
  const [belowChartTab, setBelowChartTab] = useState<'POSITION' | 'ORDERS' | 'DEPTH' | 'SPECS' | 'OVERVIEW'>('POSITION');
  const [watchlistSearch, setWatchlistSearch] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Price Alert Modal State
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertTargetPrice, setAlertTargetPrice] = useState((activeMetal?.price ?? 0).toString());
  const [alertCondition, setAlertCondition] = useState<'ABOVE' | 'BELOW'>('ABOVE');

  const filteredWatchlist = useMemo(() => {
    return metals.filter(
      (m) =>
        m.name.toLowerCase().includes(watchlistSearch.toLowerCase()) ||
        m.symbol.toLowerCase().includes(watchlistSearch.toLowerCase())
    );
  }, [metals, watchlistSearch]);

  const handleSetAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(alertTargetPrice);
    if (!isNaN(price) && price > 0) {
      addPriceAlert(activeMetal.id, price, alertCondition);
      setShowAlertModal(false);
    }
  };

  // Quick metal symbols for fast switching pills
  const quickSymbols = metals.slice(0, 9);

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300">
      {/* 1. TOP LIVE MARKET TICKER */}
      {!isFullscreen && <MarketTicker />}

      {/* 2. MAIN LAYOUT: JMD SIDEBAR + TRADING WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        
        {/* LEFT: Existing JMD METALS Sidebar */}
        {!isFullscreen && <Sidebar />}

        {/* RIGHT / MAIN TRADING WORKSPACE */}
        <div className="flex-1 w-full min-w-0 space-y-4">
          
          {/* INSTRUMENT HEADER (Clean JMD-style warm ivory / white card) */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 font-sans">
            
            {/* ROW 1: QUICK SYMBOLS + ACTION BUTTONS */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4EFE6] pb-3">
              
              {/* SYMBOL SWITCHER PILLS */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                <span className="text-[10px] font-black uppercase text-[#8C5120] bg-[#F7EFE4] px-2 py-1 rounded-lg border border-[#E5D7C5] shrink-0 font-mono">
                  SPOT SYMBOLS
                </span>

                <div className="flex items-center gap-1">
                  {quickSymbols.map((m) => {
                    const isSelected = m.id === activeMetal.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMetalId(m.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all shrink-0 border ${
                          isSelected
                            ? 'bg-[#B87333] text-white border-[#B87333] shadow-2xs'
                            : 'bg-[#FAF7F2] text-[#5C4E43] border-[#E8E0D5] hover:bg-[#EFE6DB] hover:text-[#111111]'
                        }`}
                      >
                        {m.symbol}
                      </button>
                    );
                  })}

                  {/* SELECTOR DROPDOWN FOR ALL METALS */}
                  <div className="relative shrink-0">
                    <select
                      value={activeMetal.id}
                      onChange={(e) => setSelectedMetalId(e.target.value)}
                      className="appearance-none bg-[#FAF7F2] border border-[#E8E0D5] hover:bg-[#EFE6DB] text-[#5C4E43] hover:text-[#111111] font-mono font-bold text-xs py-1 pl-2.5 pr-6 rounded-lg focus:outline-none cursor-pointer"
                    >
                      {metals.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.symbol} - {m.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#8C7A6B] absolute right-2 top-2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS: ALERT, WATCHLIST, FULLSCREEN */}
              <div className="flex items-center gap-2 shrink-0 ml-auto font-sans">
                <button
                  onClick={() => {
                    setAlertTargetPrice((activeMetal?.price ?? 0).toString());
                    setShowAlertModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[#E5D7C5] bg-[#FAF7F2] hover:bg-[#EFE6DB] text-xs font-bold text-[#8C5120] transition-all flex items-center gap-1.5"
                  title="Set Price Trigger Alert"
                >
                  <Bell className="w-3.5 h-3.5 text-[#B87333]" />
                  <span className="hidden sm:inline">Set Alert</span>
                </button>

                <button
                  onClick={() => toggleWatchlist(activeMetal.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isWatched
                      ? 'bg-[#F7EFE4] text-[#8C5120] border-[#B87333]'
                      : 'bg-[#FAF7F2] border-[#E8E0D5] text-[#5C4E43] hover:text-[#111111]'
                  }`}
                  title="Toggle Watchlist"
                >
                  <Star className={`w-3.5 h-3.5 ${isWatched ? 'fill-[#B87333] text-[#B87333]' : ''}`} />
                  <span className="hidden sm:inline">{isWatched ? 'Watching' : 'Watchlist'}</span>
                </button>

                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-1.5 rounded-xl border border-[#E8E0D5] bg-[#FAF7F2] hover:bg-[#EFE6DB] text-[#5C4E43] hover:text-[#111111] transition-all"
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Chart'}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

            </div>

            {/* ROW 2: INSTRUMENT DETAILS & LIVE PRICE METRICS */}
            <div className="flex flex-wrap items-center justify-between gap-4 font-sans">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#B87333] to-[#8C5120] text-white flex items-center justify-center font-mono font-black text-base shadow-sm shrink-0">
                  {activeMetal.symbol}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base sm:text-lg font-black text-[#111111] tracking-tight">
                      {activeMetal.name}
                    </h1>
                    <span className="text-[11px] font-bold text-[#8C7A6B] bg-[#FAF7F2] px-2 py-0.5 rounded-md border border-[#E8E0D5]">
                      {activeMetal.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#6F665D] font-medium flex flex-wrap items-center gap-2">
                    <span>{activeMetal.purity} • Institutional Delivery Standard</span>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                      feedStatus === 'LIVE'
                        ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                        : feedStatus === 'CONNECTING'
                        ? 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]'
                        : feedStatus === 'CLOSED'
                        ? 'bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]'
                        : feedStatus === 'NOT CONFIGURED'
                        ? 'bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]'
                        : feedStatus === 'UNAVAILABLE' || activeMetal.dataType === 'UNAVAILABLE'
                        ? 'bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB]'
                        : 'bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        feedStatus === 'LIVE'
                          ? 'bg-[#2E7D32] animate-pulse'
                          : feedStatus === 'CONNECTING'
                          ? 'bg-[#D97706] animate-pulse'
                          : feedStatus === 'CLOSED'
                          ? 'bg-[#6B7280]'
                          : feedStatus === 'NOT CONFIGURED'
                          ? 'bg-[#9CA3AF]'
                          : 'bg-[#DC2626]'
                      }`} />
                      {activeMetal.dataType === 'UNAVAILABLE'
                        ? 'UNAVAILABLE'
                        : feedStatus === 'LIVE'
                        ? 'LIVE (Finnhub)'
                        : feedStatus === 'CONNECTING'
                        ? 'CONNECTING'
                        : feedStatus === 'CLOSED'
                        ? 'MARKET CLOSED'
                        : feedStatus === 'NOT CONFIGURED'
                        ? 'FEED NOT CONFIGURED'
                        : 'DISCONNECTED'}
                    </span>
                  </p>
                </div>
              </div>

              {/* SPOT PRICE & LIVE METRICS BAR */}
              <div className="flex items-center gap-5 sm:gap-8 font-mono">
                <div>
                  <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">SPOT PRICE</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl sm:text-2xl font-black text-[#111111]">
                      {activeMetal.dataType === 'UNAVAILABLE'
                        ? 'UNAVAILABLE'
                        : activeMetal.price != null
                        ? `₹${activeMetal.price.toFixed(2)}`
                        : '—'}
                    </span>
                    {activeMetal.dataType !== 'UNAVAILABLE' && (
                      <span className="text-xs font-bold text-[#6F665D]">/{activeMetal.unit}</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">24H CHANGE</span>
                  <div className={`inline-flex items-center gap-1 text-xs font-black px-2 py-0.5 rounded-lg ${
                    activeMetal.dataType === 'UNAVAILABLE'
                      ? 'bg-gray-100 text-gray-500'
                      : isUp
                      ? 'bg-[#198754]/10 text-[#198754]'
                      : 'bg-[#DC3545]/10 text-[#DC3545]'
                  }`}>
                    {activeMetal.dataType !== 'UNAVAILABLE' && (
                      isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {activeMetal.dataType === 'UNAVAILABLE'
                        ? 'UNAVAILABLE'
                        : activeMetal.change24h != null
                        ? `${isUp ? '+' : ''}${activeMetal.change24h.toFixed(2)}%`
                        : '—'}
                    </span>
                  </div>
                </div>

                <div className="hidden lg:flex items-center gap-6 border-l border-[#F4EFE6] pl-6 text-xs">
                  <div>
                    <span className="text-[10px] text-[#8C7A6B] uppercase block font-bold">24H HIGH</span>
                    <span className="font-bold text-[#111111]">
                      {activeMetal.high24h != null ? `₹${activeMetal.high24h.toFixed(2)}` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7A6B] uppercase block font-bold">24H LOW</span>
                    <span className="font-bold text-[#111111]">
                      {activeMetal.low24h != null ? `₹${activeMetal.low24h.toFixed(2)}` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7A6B] uppercase block font-bold">24H VOLUME</span>
                    <span className="font-bold text-[#111111]">
                      {activeMetal.volume24h != null ? `${activeMetal.volume24h.toLocaleString('en-IN')} ${activeMetal.unit}` : '—'}
                    </span>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* MAIN TRADING WORKSPACE GRID (DARK CHART + JMD WHITE ORDER PANEL) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start min-w-0">
            
            {/* DOMINANT CANDLESTICK CHART CANVAS (75-80% DESKTOP WIDTH, DARK PROFESSIONAL WORKSTATION) */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-4 min-w-0 w-full">
              
              {/* THE DARK CHART CONTAINER */}
              <div className="bg-[#080B0F] border border-[#2A2E39] rounded-sm p-0.5 overflow-hidden shadow-2xs">
                <TradingViewChart
                  metalName={activeMetal.name}
                  metalSymbol={activeMetal.symbol}
                  basePrice={activeMetal.price}
                  metalUnit={activeMetal.unit}
                  isDark={true}
                  heightClass={isFullscreen ? "h-[calc(100vh-180px)]" : "h-[420px] sm:h-[450px] lg:h-[480px] xl:h-[500px]"}
                />
              </div>

              {/* SUPPORTING MODULES BELOW CHART (Clean JMD White/Ivory Styling) */}
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-3 text-[#111111]">
                
                {/* TAB HEADER BAR */}
                <div className="flex items-center gap-1.5 border-b border-[#F4EFE6] pb-3 overflow-x-auto no-scrollbar font-mono text-xs">
                  {[
                    { id: 'POSITION', label: 'Your Position', icon: Wallet },
                    { id: 'ORDERS', label: 'Recent Orders', icon: Layers },
                    { id: 'DEPTH', label: 'Market Depth', icon: BarChart2 },
                    { id: 'OVERVIEW', label: 'Contract Overview', icon: Info },
                    { id: 'SPECS', label: 'Trading Specs', icon: Scale },
                  ].map((tab) => {
                    const isActive = belowChartTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setBelowChartTab(tab.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 font-sans ${
                          isActive
                            ? 'bg-[#B87333] text-white shadow-2xs font-extrabold'
                            : 'bg-[#FAF7F2] text-[#6F665D] hover:bg-[#EFE6DB] hover:text-[#111111]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* TAB CONTENT PANELS */}
                <div>
                  {belowChartTab === 'POSITION' && <PositionSummary metal={activeMetal} isDark={false} />}

                  {belowChartTab === 'ORDERS' && <RecentOrdersTable metal={activeMetal} isDark={false} />}

                  {belowChartTab === 'DEPTH' && <MarketDepth metal={activeMetal} isDark={false} />}

                  {belowChartTab === 'OVERVIEW' && (
                    <div className="p-3 sm:p-4 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] space-y-3 text-xs font-sans">
                      <div className="flex items-center gap-2 border-b border-[#E8E0D5] pb-2">
                        <Info className="w-4 h-4 text-[#B87333]" />
                        <h3 className="text-xs font-black uppercase tracking-wider font-mono text-[#111111]">
                          CONTRACT OVERVIEW — {activeMetal.name}
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 font-mono">
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Contract</span>
                          <span className="text-xs font-black text-[#111111]">{activeMetal.name}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Exchange</span>
                          <span className="text-xs font-black text-[#111111]">LME / MCX</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Delivery</span>
                          <span className="text-xs font-black text-[#111111]">Institutional Physical Delivery</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Purity</span>
                          <span className="text-xs font-black text-[#111111]">{activeMetal.purity || '99.99%'}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Contract Unit</span>
                          <span className="text-xs font-black text-[#111111]">1,000 {activeMetal.unit}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Minimum Order</span>
                          <span className="text-xs font-black text-[#111111]">25 {activeMetal.unit}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Initial Margin</span>
                          <span className="text-xs font-black text-[#8C5120]">10.0%</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Price Tick</span>
                          <span className="text-xs font-black text-[#111111]">₹0.10</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Delivery Location</span>
                          <span className="text-xs font-black text-[#111111]">Approved JMD Warehouse</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Settlement</span>
                          <span className="text-xs font-black text-[#111111]">T+2 Days</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">GST</span>
                          <span className="text-xs font-black text-[#111111]">3.0% (Physical Invoicing)</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Exchange Charges</span>
                          <span className="text-xs font-black text-[#111111]">0.03% + ₹150 Flat</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {belowChartTab === 'SPECS' && (
                    <div className="p-3 sm:p-4 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] space-y-3 text-xs font-sans">
                      <div className="flex items-center gap-2 border-b border-[#E8E0D5] pb-2">
                        <Scale className="w-4 h-4 text-[#B87333]" />
                        <h3 className="text-xs font-black uppercase tracking-wider font-mono text-[#111111]">
                          TRADING SPECS & PARAMETERS — {activeMetal.symbol}
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 font-mono">
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Trading Hours</span>
                          <span className="text-xs font-black text-[#111111]">09:00 - 23:30 IST</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Contract Size</span>
                          <span className="text-xs font-black text-[#111111]">1,000 {activeMetal.unit}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Tick Size</span>
                          <span className="text-xs font-black text-[#111111]">₹0.10</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Minimum Quantity</span>
                          <span className="text-xs font-black text-[#111111]">25 {activeMetal.unit}</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Margin Requirement</span>
                          <span className="text-xs font-black text-[#8C5120]">10.0% Initial</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Settlement Cycle</span>
                          <span className="text-xs font-black text-[#111111]">T+2 Rolling</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Delivery Terms</span>
                          <span className="text-xs font-black text-[#111111]">Institutional Physical</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">GST</span>
                          <span className="text-xs font-black text-[#111111]">3.0%</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Exchange Fees</span>
                          <span className="text-xs font-black text-[#111111]">0.03% + ₹150</span>
                        </div>
                        <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
                          <span className="text-[10px] text-[#8C7A6B] block uppercase font-extrabold">Vault Terms</span>
                          <span className="text-xs font-black text-[#111111]">100% Insured Vaults</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>

            {/* INTEGRATED RIGHT PANEL (ORDER / DEPTH / WATCHLIST) - JMD WHITE/IVORY STYLING */}
            <div className="lg:col-span-4 xl:col-span-3 space-y-4 min-w-0 w-full h-full">
              
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-4">
                
                {/* RIGHT PANEL TAB CONTROLS */}
                <div className="grid grid-cols-3 p-1 bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl text-xs font-mono font-black">
                  <button
                    onClick={() => setRightPanelTab('ORDER')}
                    className={`py-1.5 rounded-lg transition-all text-center ${
                      rightPanelTab === 'ORDER'
                        ? 'bg-[#B87333] text-white shadow-2xs'
                        : 'text-[#6F665D] hover:text-[#111111]'
                    }`}
                  >
                    ORDER
                  </button>
                  <button
                    onClick={() => setRightPanelTab('DEPTH')}
                    className={`py-1.5 rounded-lg transition-all text-center ${
                      rightPanelTab === 'DEPTH'
                        ? 'bg-[#B87333] text-white shadow-2xs'
                        : 'text-[#6F665D] hover:text-[#111111]'
                    }`}
                  >
                    DEPTH
                  </button>
                  <button
                    onClick={() => setRightPanelTab('WATCHLIST')}
                    className={`py-1.5 rounded-lg transition-all text-center ${
                      rightPanelTab === 'WATCHLIST'
                        ? 'bg-[#B87333] text-white shadow-2xs'
                        : 'text-[#6F665D] hover:text-[#111111]'
                    }`}
                  >
                    WATCHLIST
                  </button>
                </div>

                {/* PANEL 1: ORDER ENTRY */}
                {rightPanelTab === 'ORDER' && (
                  <OrderEntry metal={activeMetal} isDark={false} />
                )}

                {/* PANEL 2: MARKET DEPTH */}
                {rightPanelTab === 'DEPTH' && (
                  <MarketDepth metal={activeMetal} isDark={false} />
                )}

                {/* PANEL 3: MARKET WATCHLIST */}
                {rightPanelTab === 'WATCHLIST' && (
                  <div className="space-y-3 font-sans">
                    {/* SEARCH INPUT */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#8C7A6B] absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Search metals (Copper, Gold)..."
                        value={watchlistSearch}
                        onChange={(e) => setWatchlistSearch(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#B87333] rounded-xl pl-8 pr-3 py-2 text-xs font-mono font-medium text-[#111111] focus:outline-none"
                      />
                    </div>

                    {/* WATCHLIST ROWS */}
                    <div className="space-y-1.5 max-h-[520px] overflow-y-auto no-scrollbar font-mono text-xs">
                      {filteredWatchlist.map((m) => {
                        const mIsUp = (m.change24h ?? 0) >= 0;
                        const isSelected = m.id === activeMetal.id;
                        return (
                          <div
                            key={m.id}
                            onClick={() => setSelectedMetalId(m.id)}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isSelected
                                ? 'bg-[#F7EFE4] border-[#B87333] shadow-2xs'
                                : 'bg-[#FAF7F2] border-[#E8E0D5] hover:bg-[#EFE6DB]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`w-7 h-7 rounded-lg text-[11px] font-black font-mono flex items-center justify-center shrink-0 border ${
                                isSelected ? 'bg-[#B87333] text-white border-[#B87333]' : 'bg-white text-[#8C5120] border-[#E5D7C5]'
                              }`}>
                                {m.symbol}
                              </span>
                              <div className="min-w-0">
                                <p className="font-bold text-[#111111] font-sans truncate text-xs">{m.name}</p>
                                <p className="text-[10px] text-[#6F665D] truncate">{m.category}</p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <p className="font-black text-[#111111]">
                                {m.dataType === 'UNAVAILABLE'
                                  ? 'UNAVAILABLE'
                                  : m.price != null
                                  ? `₹${m.price.toFixed(2)}`
                                  : '—'}
                              </p>
                              <p className={`text-[10px] font-extrabold ${
                                m.dataType === 'UNAVAILABLE'
                                  ? 'text-gray-400'
                                  : mIsUp ? 'text-[#198754]' : 'text-[#DC3545]'
                              }`}>
                                {m.dataType === 'UNAVAILABLE'
                                  ? 'UNAVAILABLE'
                                  : m.change24h != null
                                  ? `${mIsUp ? '+' : ''}${m.change24h.toFixed(2)}%`
                                  : '—'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* PRICE TRIGGER ALERT MODAL */}
      {showAlertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="w-full max-w-sm bg-white border border-[#E8E0D5] rounded-2xl shadow-2xl p-5 text-[#111111] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#F4EFE6]">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#B87333]" />
                <h3 className="font-black text-xs text-[#111111] uppercase font-mono tracking-wider">
                  Set Price Trigger Alert
                </h3>
              </div>
              <button onClick={() => setShowAlertModal(false)} className="p-1 hover:bg-[#FAF7F2] rounded-lg text-[#8C7A6B]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSetAlertSubmit} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                  Contract Symbol
                </label>
                <div className="p-2.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] font-bold text-[#111111]">
                  {activeMetal.symbol} - {activeMetal.name} (Current: {activeMetal.price != null ? `₹${activeMetal.price}/${activeMetal.unit}` : 'Unavailable'})
                </div>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                  Target Price (₹/{activeMetal.unit})
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={alertTargetPrice}
                  onChange={(e) => setAlertTargetPrice(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#B87333] rounded-xl px-3 py-2 font-black text-xs text-[#111111] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                  Alert Condition
                </label>
                <select
                  value={alertCondition}
                  onChange={(e) => setAlertCondition(e.target.value as any)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#111111] focus:outline-none cursor-pointer text-xs"
                >
                  <option value="ABOVE">Price reaches or exceeds target (≥)</option>
                  <option value="BELOW">Price drops to or below target (≤)</option>
                </select>
              </div>

              <div className="pt-2 flex gap-2 font-sans">
                <button
                  type="button"
                  onClick={() => setShowAlertModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E8E0D5] text-[#6F665D] font-bold hover:bg-[#FAF7F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#B87333] hover:bg-[#A06028] text-white font-black uppercase tracking-wider shadow-2xs"
                >
                  Save Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
