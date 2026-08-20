import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import { Star, ArrowUpRight, ArrowDownRight, Eye, Zap, Layers, Filter } from 'lucide-react';
import { MetalCategory } from '../../types';

export const WatchlistView: React.FC = () => {
  const {
    metals,
    watchlist,
    toggleWatchlist,
    openMetalDetail,
    openBuyModal,
    setSelectedMetalId,
    setActiveTab,
  } = useMetal();

  const [filterCategory, setFilterCategory] = useState<MetalCategory | 'All'>('All');

  // Filter metals that are currently in the user's watchlist
  const watchedMetals = metals.filter((m) => watchlist.includes(m.id));

  // Further filter by selected category
  const filteredMetals = watchedMetals.filter(
    (m) => filterCategory === 'All' || m.category === filterCategory
  );

  const categories: (MetalCategory | 'All')[] = ['All', 'Industrial', 'Precious', 'Scrap'];

  // Helper to render mini SVG sparklines for metal cards
  const renderSparklineSVG = (sparkline?: number[], isPositive: boolean = true, isUnavailable: boolean = false) => {
    const width = 120;
    const height = 36;

    if (isUnavailable || !sparkline || sparkline.length < 2) {
      return (
        <svg width={width} height={height} className="overflow-visible w-full h-[36px] opacity-50">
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
    const fillColor = isPositive ? 'rgba(46, 125, 50, 0.08)' : 'rgba(198, 40, 40, 0.08)';

    return (
      <svg width={width} height={height} className="overflow-visible w-full h-[36px]">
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
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300 pb-20 sm:pb-0 font-sans">
      {/* 1. TOP LIVE MARKET TICKER */}
      <MarketTicker />

      {/* 2. MAIN WORKSPACE WITH DESKTOP SIDEBAR */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        <Sidebar />

        <div className="flex-1 w-full min-w-0 space-y-4">
          {/* PAGE HEADER CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0E8DC] pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black font-mono uppercase tracking-widest text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                    JMD Watchlist Workstation
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight">
                  MY WATCHLIST
                </h1>
                <p className="text-xs sm:text-sm text-[#7A6A5C] font-medium font-sans mt-0.5">
                  Live market prices for your tracked metals.
                </p>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-auto">
                <span className="bg-[#F5ECE0] text-[#8C5120] px-3 py-1.5 rounded-xl border border-[#E5D7C5] font-mono text-xs font-bold shadow-2xs flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>{filteredMetals.length} Tracked Contracts</span>
                </span>
              </div>
            </div>

            {/* CATEGORY FILTERS */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
              <div className="text-xs font-bold text-[#8C7A6B] flex items-center gap-1 pr-2 border-r border-[#E8E0D5] shrink-0">
                <Filter className="w-3.5 h-3.5 text-[#B87333]" />
                <span>Filter:</span>
              </div>
              {categories.map((cat) => {
                const isActive = filterCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-sans transition-all shrink-0 ${
                      isActive
                        ? 'bg-[#8C5120] text-white shadow-xs'
                        : 'bg-[#EFE7DC] text-[#6E6259] hover:text-[#1F1915] hover:bg-[#E5D7C5]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* WATCHLIST CARDS GRID OR EMPTY STATE */}
          {filteredMetals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredMetals.map((metal) => {
                const isUp = metal.change24h >= 0;
                const isWatched = watchlist.includes(metal.id);

                return (
                  <div
                    key={metal.id}
                    className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-xs hover:border-[#B87333]/60 transition-all flex flex-col justify-between space-y-3.5 group relative"
                  >
                    {/* TOP BADGE & STAR */}
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs px-2.5 py-1 rounded-lg border border-[#E5D7C5]">
                            {metal.symbol}
                          </span>
                          <span className="text-[10px] uppercase font-bold text-[#8C7A6B] bg-[#F5ECE0] px-2 py-0.5 rounded-md">
                            {metal.category}
                          </span>
                        </div>

                        {/* STAR WATCHLIST TOGGLE */}
                        <button
                          onClick={() => toggleWatchlist(metal.id)}
                          title={isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
                          className="p-1.5 rounded-lg text-[#B87333] hover:bg-[#F5ECE0] transition-colors"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              isWatched ? 'fill-[#D9A066] text-[#B87333]' : 'text-[#8C7A6B]'
                            }`}
                          />
                        </button>
                      </div>

                      {/* METAL NAME & PURITY */}
                      <h3 className="text-base font-black text-[#1F1915] font-sans tracking-tight leading-snug mt-2.5 line-clamp-1 group-hover:text-[#B87333] transition-colors">
                        {metal.name}
                      </h3>
                      <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                        {metal.purity}
                      </p>
                    </div>

                    {/* PRICE & 24H CHANGE */}
                    <div className="bg-[#FAF7F2] border border-[#F0E8DC] rounded-xl p-3 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-mono font-black text-xl text-[#1F1915]">
                            {metal.dataType === 'UNAVAILABLE'
                              ? 'UNAVAILABLE'
                              : metal.price != null
                              ? `₹${metal.price.toFixed(2)}`
                              : '—'}
                          </span>
                          {metal.dataType !== 'UNAVAILABLE' && (
                            <span className="text-xs font-semibold text-[#8C7B70] ml-1">
                              /{metal.unit}
                            </span>
                          )}
                        </div>

                        {/* 24H CHANGE BADGE */}
                        <span
                          className={`px-2 py-0.5 rounded-lg text-xs font-black font-mono flex items-center gap-0.5 ${
                            metal.dataType === 'UNAVAILABLE'
                              ? 'bg-gray-100 text-gray-500 border border-gray-200'
                              : isUp
                              ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                              : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                          }`}
                        >
                          {metal.dataType !== 'UNAVAILABLE' && (
                            isUp ? (
                              <ArrowUpRight className="w-3 h-3" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3" />
                            )
                          )}
                          {metal.dataType === 'UNAVAILABLE'
                            ? 'UNAVAILABLE'
                            : metal.change24h != null
                            ? `${isUp ? '+' : ''}${metal.change24h.toFixed(2)}%`
                            : '—'}
                        </span>
                      </div>

                      {/* MINI SPARKLINE */}
                      <div className="pt-1">
                        {renderSparklineSVG(metal.sparkline, isUp, metal.dataType === 'UNAVAILABLE')}
                      </div>

                      {/* 24H HIGH / LOW */}
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#8C7A6B] pt-1.5 border-t border-[#E8E0D5]">
                        <span>High: {metal.high24h != null ? `₹${metal.high24h.toFixed(2)}` : '—'}</span>
                        <span>Low: {metal.low24h != null ? `₹${metal.low24h.toFixed(2)}` : '—'}</span>
                      </div>
                    </div>

                    {/* CARD ACTIONS */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => openMetalDetail(metal.id)}
                        className="w-full bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs py-2 px-2.5 rounded-xl border border-[#E5D7C5] flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#B87333]" />
                        <span>View Market</span>
                      </button>

                      <button
                        onClick={() => {
                          setSelectedMetalId(metal.id);
                          setActiveTab('trade');
                        }}
                        className="w-full bg-[#B87333] hover:bg-[#8C5120] text-white font-black text-xs py-2 px-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                      >
                        <Zap className="w-3.5 h-3.5 text-white" />
                        <span>Trade</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* EMPTY WATCHLIST STATE */
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-8 sm:p-12 text-center max-w-lg mx-auto my-6 space-y-4 shadow-2xs">
              <div className="w-14 h-14 rounded-2xl bg-[#F7EFE4] border border-[#E5D7C5] flex items-center justify-center mx-auto text-[#B87333]">
                <Star className="w-7 h-7 fill-[#D9A066]" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-[#1F1915] font-sans">
                  No Tracked Metals Found
                </h3>
                <p className="text-xs text-[#7A6A5C] font-medium leading-relaxed font-sans max-w-sm mx-auto">
                  {filterCategory === 'All'
                    ? 'You have no metals in your watchlist. Star contracts from the Spot Markets catalogue to track live spot prices and execute quick trades.'
                    : `No metals in category "${filterCategory}" are currently in your watchlist.`}
                </p>
              </div>
              <button
                onClick={() => setActiveTab('market')}
                className="inline-flex items-center gap-2 bg-[#8C5120] hover:bg-[#703D16] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-all mt-2"
              >
                <span>Browse Spot Markets</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
