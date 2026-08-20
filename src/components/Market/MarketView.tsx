import React, { useState, useMemo } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MetalCategory, MetalItem } from '../../types';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import { ProviderCapabilityReport } from '../Common/ProviderCapabilityReport';
import {
  Search,
  Star,
  TrendingUp,
  TrendingDown,
  Clock,
  ShieldCheck,
  Globe,
  Truck,
  Zap,
  BarChart2,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Sparkles,
  Plus,
  Layers,
  SlidersHorizontal,
  Check
} from 'lucide-react';

export const MarketView: React.FC = () => {
  const {
    metals,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    openMetalDetail,
    watchlist,
    toggleWatchlist,
    setSelectedMetalId,
    selectedMetalId,
    openBuyModal,
    setActiveTab,
    marketStatus,
    lastUpdatedTime,
  } = useMetal();

  const categories: (MetalCategory | 'All')[] = ['All', 'Industrial', 'Precious', 'Scrap'];

  // Filtered metals based on category and search
  const filteredMetals = useMemo(() => {
    return metals.filter((m) => {
      const matchesCat = selectedCategory === 'All' || m.category === selectedCategory;
      const matchesSearch =
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.purity.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [metals, selectedCategory, searchQuery]);

  // Featured Metal (defaults to Copper Cathode Grade A or selected metal)
  const featuredMetal = useMemo(() => {
    return metals.find((m) => m.id === selectedMetalId) || metals.find((m) => m.id === 'copper') || metals.find((m) => m.popular) || metals[0];
  }, [metals, selectedMetalId]);

  const isFeaturedUp = (featuredMetal?.change24h ?? 0) >= 0;

  // Helper to render mini SVG sparklines for metal cards
  const renderSparklineSVG = (sparkline?: number[], isPositive: boolean = true, isUnavailable: boolean = false) => {
    const width = 120;
    const height = 36;

    if (isUnavailable || !sparkline || sparkline.length < 2) {
      return (
        <svg width={width} height={height} className="overflow-visible opacity-50">
          <line
            x1="0"
            y1={height / 2}
            x2={width}
            y2={height / 2}
            stroke="#D1C7BD"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </svg>
      );
    }

    const points = sparkline;
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = max - min === 0 ? 1 : max - min;

    const coords = points.map((val, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const pathD = `M ${coords.join(' L ')}`;
    const strokeColor = isPositive ? '#2E7D32' : '#C62828';
    const fillColor = isPositive ? 'rgba(46, 125, 50, 0.1)' : 'rgba(198, 40, 40, 0.1)';

    return (
      <svg width={width} height={height} className="overflow-visible">
        <path
          d={`${pathD} L ${width},${height} L 0,${height} Z`}
          fill={fillColor}
        />
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300 pb-20 sm:pb-0">

      {/* 1. TOP LIVE MARKET TICKER HEADER */}
      <MarketTicker />

      {/* 2. MAIN LAYOUT: SIDEBAR + MARKETS WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">

        {/* Left Sidebar */}
        <Sidebar />

        {/* Right Workstation Content: Markets Catalogue */}
        <div className="flex-1 w-full min-w-0 space-y-4">

          {/* PAGE HEADER BAR */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold font-mono uppercase tracking-widest text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                  SPOT METALS CATALOGUE
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8F5E9] border border-[#C8E6C9] text-[11px] font-extrabold text-[#2E7D32]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
                  <span>LIVE</span>
                </div>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight">
                Markets
              </h1>
              <p className="text-xs text-[#7A6A5C] font-medium">
                Explore metals available on JMD METALS
              </p>
            </div>

            {/* Compact Search & Filter bar - below title on mobile, right on desktop */}
            <div className="w-full sm:w-auto flex items-center gap-3">
              <div className="relative w-full sm:w-[260px]">
                <Search className="w-4 h-4 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search metals, grade or code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl pl-9 pr-3 py-2 text-xs font-bold text-[#1F1915] placeholder-[#8C7A6B] focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* CATEGORY FILTER SEGMENTED CONTROLS */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-white border border-[#E8E0D5] p-1.5 rounded-2xl shadow-xs overflow-x-auto no-scrollbar w-full sm:w-auto">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap font-sans ${
                      isActive
                        ? 'bg-[#B87333] text-white shadow-2xs font-extrabold'
                        : 'text-[#5C4E43] hover:bg-[#FAF6F0] hover:text-[#1F1915]'
                    }`}
                  >
                    {cat === 'All' ? 'All Metals' : `${cat} Metals`}
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-mono font-bold text-[#8C7A6B] self-end sm:self-auto">
              Showing <span className="text-[#1F1915]">{filteredMetals.length}</span> Contracts
            </div>
          </div>

          {/* FEATURED METAL HERO CARD */}
          {featuredMetal && (
            <div className="bg-gradient-to-br from-white via-[#FAF6F0] to-[#F5ECE0] border border-[#E2D4C3] rounded-2xl p-5 sm:p-6 shadow-xs relative overflow-hidden space-y-4">
              {/* Subtle metallic watermark background element */}
              <div className="absolute -right-8 -bottom-8 opacity-5 pointer-events-none font-mono text-9xl font-black text-[#B87333]">
                {featuredMetal.symbol}
              </div>

              <div className="flex flex-wrap items-start justify-between gap-4 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#B87333] via-[#8C5120] to-[#593110] flex items-center justify-center text-white font-mono font-black text-base shadow-sm shrink-0">
                    {featuredMetal.symbol}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#8C5120] bg-[#F7EFE4] px-2 py-0.5 rounded border border-[#E5D7C5] inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#B87333]" />
                        FEATURED CONTRACT
                      </span>
                      <span className="text-xs text-[#7A6A5C] font-mono font-bold">{featuredMetal.category}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight mt-0.5">
                      {featuredMetal.name}
                    </h2>
                    <p className="text-xs text-[#6E6259] font-medium">
                      {featuredMetal.purity} • {featuredMetal.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => toggleWatchlist(featuredMetal.id)}
                  className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
                    watchlist.includes(featuredMetal.id)
                      ? 'bg-[#F7EFE4] border-[#E5D7C5] text-[#B87333]'
                      : 'bg-white border-[#E8E0D5] text-[#8C7A6B] hover:text-[#1F1915]'
                  }`}
                  title="Toggle Watchlist"
                >
                  <Star className={`w-5 h-5 ${watchlist.includes(featuredMetal.id) ? 'fill-[#B87333]' : ''}`} />
                </button>
              </div>

              {/* Price & Sparkline Row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white/80 backdrop-blur-xs border border-[#E8E0D5] p-4 rounded-xl relative z-10 font-mono">
                <div className="md:col-span-5 space-y-1">
                  <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase tracking-wider block">
                    LIVE SPOT RATE
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-black text-[#1F1915]">
                      {featuredMetal.dataType === 'UNAVAILABLE'
                        ? 'UNAVAILABLE'
                        : featuredMetal.price != null
                        ? `₹${featuredMetal.price.toFixed(2)}`
                        : '—'}
                    </span>
                    {featuredMetal.dataType !== 'UNAVAILABLE' && (
                      <span className="text-xs font-bold text-[#7A6A5C]">/{featuredMetal.unit}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-black ${
                      featuredMetal.dataType === 'UNAVAILABLE'
                        ? 'bg-gray-100 text-gray-500'
                        : isFeaturedUp ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'
                    }`}>
                      {featuredMetal.dataType !== 'UNAVAILABLE' && (isFeaturedUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />)}
                      <span>
                        {featuredMetal.dataType === 'UNAVAILABLE'
                          ? 'UNAVAILABLE'
                          : featuredMetal.change24h != null
                          ? `${isFeaturedUp ? '+' : ''}${featuredMetal.change24h.toFixed(2)}%`
                          : '—'}
                      </span>
                    </span>
                    {featuredMetal.dataType !== 'UNAVAILABLE' && featuredMetal.changeAmount != null && (
                      <span className="text-xs text-[#7A6A5C]">
                        ({isFeaturedUp ? '+' : ''}₹{featuredMetal.changeAmount.toFixed(2)}) 24H
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-4 flex items-center justify-start sm:justify-center py-1 sm:py-0">
                  {renderSparklineSVG(featuredMetal.sparkline, isFeaturedUp, featuredMetal.dataType === 'UNAVAILABLE')}
                </div>

                <div className="md:col-span-3 flex flex-row md:flex-col gap-2 w-full">
                  <button
                    onClick={() => openMetalDetail(featuredMetal.id)}
                    className="flex-1 w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#9E5A27] via-[#B87333] to-[#C87A32] text-white font-extrabold text-xs transition-all shadow-xs hover:shadow-md flex items-center justify-center gap-1.5"
                  >
                    <span>View Market</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => openBuyModal ? openBuyModal(featuredMetal) : openMetalDetail(featuredMetal.id)}
                    className="flex-1 w-full py-2.5 px-3 rounded-xl bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-black text-xs transition-colors shadow-2xs flex items-center justify-center gap-1.5"
                  >
                    <span>Trade</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* METAL GRID CATALOGUE */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#1F1915] font-sans tracking-tight">
                Available Metal Contracts
              </h2>
            </div>

            {filteredMetals.length === 0 ? (
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-8 text-center space-y-2">
                <BarChart2 className="w-8 h-8 text-[#8C7A6B] mx-auto opacity-50" />
                <h3 className="text-sm font-bold text-[#1F1915]">No metals found</h3>
                <p className="text-xs text-[#7A6A5C]">Try adjusting your search or category filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredMetals.map((metal) => {
                  const isUp = (metal.change24h ?? 0) >= 0;
                  const isWatched = watchlist.includes(metal.id);

                  return (
                    <div
                      key={metal.id}
                      onClick={() => setSelectedMetalId(metal.id)}
                      className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 cursor-pointer group ${
                        selectedMetalId === metal.id
                          ? 'border-[#B87333] ring-1 ring-[#B87333]/30 bg-[#FAF7F2]/40'
                          : 'border-[#E8E0D5] hover:border-[#C8B8A6]'
                      }`}
                    >
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#F7EFE4] border border-[#E5D7C5] flex items-center justify-center text-[#8C5120] font-mono font-black text-sm shrink-0 group-hover:bg-[#B87333] group-hover:text-white transition-colors">
                            {metal.symbol}
                          </div>
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C5120] bg-[#FAF6F0] px-2 py-0.5 rounded border border-[#EBE4D8] font-mono block w-fit">
                              {metal.category}
                            </span>
                            <h3 className="font-black text-sm text-[#1F1915] font-sans group-hover:text-[#B87333] transition-colors leading-snug mt-0.5">
                              {metal.name}
                            </h3>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(metal.id);
                          }}
                          className="text-[#8C7A6B] hover:text-[#B87333] p-1 rounded-lg transition-colors"
                          title="Watchlist"
                        >
                          <Star className={`w-4 h-4 ${isWatched ? 'fill-[#B87333] text-[#B87333]' : ''}`} />
                        </button>
                      </div>

                      {/* Specification & Purity */}
                      <div className="text-xs text-[#6E6259] font-medium line-clamp-1 border-b border-[#F4EFE6] pb-2">
                        {metal.purity}
                      </div>

                      {/* Price & Sparkline Row */}
                      <div className="flex items-end justify-between gap-2 font-mono">
                        <div>
                          <span className="text-[10px] font-bold text-[#8C7A6B] uppercase block">
                            CURRENT SPOT
                          </span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-lg font-black text-[#1F1915]">
                              {metal.dataType === 'UNAVAILABLE'
                                ? 'UNAVAILABLE'
                                : metal.price != null
                                ? `₹${metal.price.toFixed(2)}`
                                : '—'}
                            </span>
                            {metal.dataType !== 'UNAVAILABLE' && (
                              <span className="text-[10px] font-bold text-[#7A6A5C]">/{metal.unit}</span>
                            )}
                          </div>
                          <div className={`inline-flex items-center gap-0.5 text-xs font-black mt-0.5 px-1.5 py-0.2 rounded ${
                            metal.dataType === 'UNAVAILABLE'
                              ? 'bg-gray-100 text-gray-500'
                              : isUp ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'
                          }`}>
                            {metal.dataType !== 'UNAVAILABLE' && (isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />)}
                            <span>
                              {metal.dataType === 'UNAVAILABLE'
                                ? 'UNAVAILABLE'
                                : metal.change24h != null
                                ? `${isUp ? '+' : ''}${metal.change24h.toFixed(2)}%`
                                : '—'}
                            </span>
                          </div>
                        </div>

                        {/* Sparkline curve */}
                        <div className="shrink-0">
                          {renderSparklineSVG(metal.sparkline, isUp, metal.dataType === 'UNAVAILABLE')}
                        </div>
                      </div>

                      {/* Card Actions Footer */}
                      <div className="pt-2 border-t border-[#F4EFE6] flex items-center justify-between gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openMetalDetail(metal.id);
                          }}
                          className="text-xs font-extrabold text-[#8C5120] hover:text-[#703D16] flex items-center gap-1 font-sans transition-colors"
                        >
                          <span>View Market</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMetalId(metal.id);
                            setActiveTab('trade');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#B87333] hover:bg-[#8C5120] text-white font-black text-xs font-sans transition-colors shadow-2xs"
                        >
                          Trade
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* MY WATCHLIST HORIZONTAL BAR */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#B87333] fill-[#B87333]" />
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider">
                  My Watchlist
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
              {metals
                .filter((m) => watchlist.includes(m.id) || ['copper', 'aluminium', 'nickel', 'gold', 'silver'].includes(m.id))
                .slice(0, 6)
                .map((m) => {
                  const isUp = (m.change24h ?? 0) >= 0;

                  return (
                    <div
                      key={m.id}
                      onClick={() => openMetalDetail(m.id)}
                      className="min-w-[190px] max-w-[210px] bg-[#FAF7F2] border border-[#E8E0D5] hover:border-[#B87333] p-3.5 rounded-xl transition-all cursor-pointer font-mono shrink-0 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="w-7 h-7 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                          {m.symbol}
                        </span>
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                          m.dataType === 'UNAVAILABLE'
                            ? 'bg-gray-100 text-gray-500'
                            : isUp ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'
                        }`}>
                          {m.dataType === 'UNAVAILABLE'
                            ? 'UNAVAILABLE'
                            : m.change24h != null
                            ? `${isUp ? '+' : ''}${m.change24h.toFixed(2)}%`
                            : '—'}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-extrabold text-xs text-[#1F1915] font-sans truncate">
                          {m.name}
                        </h3>
                        <div className="text-sm font-black text-[#1F1915] pt-0.5">
                          {m.dataType === 'UNAVAILABLE'
                            ? 'UNAVAILABLE'
                            : m.price != null
                            ? `₹${m.price.toFixed(1)}`
                            : '—'}{' '}
                          {m.dataType !== 'UNAVAILABLE' && (
                            <span className="text-[10px] font-bold text-[#7A6A5C]">/{m.unit}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* INTERNAL / DEBUG PROVIDER CAPABILITY MATRIX AUDIT REPORT */}
          <div className="pt-2">
            <ProviderCapabilityReport defaultExpanded={false} />
          </div>

          {/* INSTITUTIONAL VALUE & TRUST FOOTER STRIP */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            <div className="bg-white border border-[#E8E0D5] p-3 rounded-2xl flex items-center gap-2.5 shadow-2xs">
              <Activity className="w-4 h-4 text-[#B87333] shrink-0" />
              <div>
                <span className="text-[11px] font-black text-[#1F1915] block">Market Prices</span>
                <span className="text-[9px] text-[#7A6A5C] font-mono block">Normalized Data Feed</span>
              </div>
            </div>

            <div className="bg-white border border-[#E8E0D5] p-3 rounded-2xl flex items-center gap-2.5 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-[#B87333] shrink-0" />
              <div>
                <span className="text-[11px] font-black text-[#1F1915] block">Secure &amp; Trusted</span>
                <span className="text-[9px] text-[#7A6A5C] font-mono block">256-bit Encryption</span>
              </div>
            </div>

            <div className="bg-white border border-[#E8E0D5] p-3 rounded-2xl flex items-center gap-2.5 shadow-2xs">
              <Globe className="w-4 h-4 text-[#B87333] shrink-0" />
              <div>
                <span className="text-[11px] font-black text-[#1F1915] block">Exchange Benchmarks</span>
                <span className="text-[9px] text-[#7A6A5C] font-mono block">Yahoo Finance Feed</span>
              </div>
            </div>

            <div className="bg-white border border-[#E8E0D5] p-3 rounded-2xl flex items-center gap-2.5 shadow-2xs">
              <Truck className="w-4 h-4 text-[#B87333] shrink-0" />
              <div>
                <span className="text-[11px] font-black text-[#1F1915] block">Physical Delivery</span>
                <span className="text-[9px] text-[#7A6A5C] font-mono block">Pan India Vaulting</span>
              </div>
            </div>

            <div className="bg-white border border-[#E8E0D5] p-3 rounded-2xl flex items-center gap-2.5 shadow-2xs">
              <BarChart2 className="w-4 h-4 text-[#B87333] shrink-0" />
              <div>
                <span className="text-[11px] font-black text-[#1F1915] block">Deep Liquidity</span>
                <span className="text-[9px] text-[#7A6A5C] font-mono block">Ultra Low Spreads</span>
              </div>
            </div>

            <div className="bg-white border border-[#E8E0D5] p-3 rounded-2xl flex items-center gap-2.5 shadow-2xs">
              <Zap className="w-4 h-4 text-[#B87333] shrink-0" />
              <div>
                <span className="text-[11px] font-black text-[#1F1915] block">Lightning Fast</span>
                <span className="text-[9px] text-[#7A6A5C] font-mono block">Sub-ms Order Execution</span>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
