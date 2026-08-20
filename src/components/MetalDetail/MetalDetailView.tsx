import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { TradingViewChart } from '../Trading/TradingViewChart';
import {
  Star,
  Bell,
  ArrowUpRight,
  ChevronLeft,
  TrendingUp,
  TrendingDown,
  X,
  Box,
  BarChart3
} from 'lucide-react';
import { motion } from 'motion/react';

export const MetalDetailView: React.FC = () => {
  const {
    metals,
    selectedMetalId,
    openBuyModal,
    openSellModal,
    watchlist,
    toggleWatchlist,
    addPriceAlert,
    setActiveTab,
  } = useMetal();

  const [showAlertModal, setShowAlertModal] = useState(false);
  const [targetAlertPrice, setTargetAlertPrice] = useState('');

  const metal = metals.find((m) => m.id === selectedMetalId) || metals[0] || {
    id: 'copper',
    name: 'Copper Cathode',
    symbol: 'CU',
    category: 'Industrial',
    price: 845.5,
    unit: 'kg',
    change24h: 3.42,
    changeAmount: 27.95,
    high24h: 852.0,
    low24h: 818.1,
    volume24h: 18450,
    marketCap: '₹14,250 Cr',
    inventoryTonnes: 12450,
    purity: '99.99%',
    description: '',
    sparkline: [818, 845.5],
  };
  const isWatched = watchlist.includes(metal.id);
  const isUp = (metal.change24h ?? 0) >= 0;

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(targetAlertPrice);
    if (!isNaN(val) && val > 0) {
      const condition = metal.price != null && val >= metal.price ? 'ABOVE' : 'BELOW';
      addPriceAlert(metal.id, val, condition);
      setShowAlertModal(false);
      setTargetAlertPrice('');
    }
  };

  return (
    <div className="space-y-4 pb-28 pt-1 max-w-[1600px] mx-auto text-[#E6E1DC] selection:bg-[#B87333]/30 font-sans">
      
      {/* TOP NAVIGATION & ACTIONS */}
      <div className="flex items-center justify-between font-mono">
        <button
          onClick={() => setActiveTab('market')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#221C18] border border-[#332B24] text-xs font-bold text-[#D9A066] hover:text-white transition-all"
        >
          <ChevronLeft className="w-4 h-4 text-[#B87333]" />
          SPOT MATRIX
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleWatchlist(metal.id)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              isWatched
                ? 'bg-[#B87333] text-white border-[#B87333]'
                : 'bg-[#221C18] border-[#332B24] text-[#8C7B70] hover:text-white'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isWatched ? 'fill-white' : ''}`} />
            <span>{isWatched ? 'WATCHING' : 'WATCHLIST'}</span>
          </button>

          <button
            onClick={() => {
              setTargetAlertPrice(((metal?.price ?? 0) * 1.05).toFixed(2));
              setShowAlertModal(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#221C18] border border-[#332B24] text-[#D9A066] hover:text-white transition-all flex items-center gap-1.5 text-xs font-bold"
          >
            <Bell className="w-3.5 h-3.5 text-[#B87333]" />
            <span>SET ALERT</span>
          </button>
        </div>
      </div>

      {/* HEADER SECTION */}
      <div className="p-4 rounded-2xl bg-[#181412] border border-[#2D2621] shadow-md space-y-3 font-mono">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#2A2019] text-[#D9A066] font-mono font-black text-xs flex items-center justify-center border border-[#3E3026]">
                {metal.symbol}
              </span>
              <div>
                <h1 className="text-base font-black text-white font-sans">{metal.name}</h1>
                <p className="text-[10px] text-[#8C7B70]">{metal.category} • Purity: {metal.purity}</p>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[#8C7B70] uppercase block">Spot Price</span>
            <span className="text-xl font-black text-white">
              {metal.dataType === 'UNAVAILABLE'
                ? 'UNAVAILABLE'
                : metal?.price != null
                ? `₹${metal.price.toFixed(2)}`
                : '—'}
            </span>
            {metal.dataType !== 'UNAVAILABLE' && (
              <span className="text-xs text-[#8C7B70]">/{metal.unit}</span>
            )}
            <span className={`ml-2 text-xs font-bold ${
              metal.dataType === 'UNAVAILABLE'
                ? 'text-gray-400'
                : isUp ? 'text-[#388E3C]' : 'text-[#D32F2F]'
            }`}>
              {metal.dataType === 'UNAVAILABLE'
                ? 'UNAVAILABLE'
                : metal.change24h != null
                ? `${isUp ? '+' : ''}${metal.change24h.toFixed(2)}%`
                : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* PRO INTERACTIVE SPOT CHART (70% WIDTH FEEL) */}
      <div className="bg-[#181412] border border-[#2D2621] rounded-2xl p-3 shadow-md space-y-2">
        <TradingViewChart
          metalName={`${metal.name} Spot Contract`}
          metalSymbol={metal.symbol}
          basePrice={metal?.price ?? 100}
          heightClass="h-[480px] sm:h-[580px]"
        />
      </div>

      {/* BENCHMARK STATS GRID */}
      <div className="bg-[#181412] border border-[#2D2621] rounded-2xl p-4 shadow-md space-y-3 font-mono">
        <span className="text-xs font-black text-white uppercase tracking-wider block pb-2 border-b border-[#2A221C]">
          Key Exchange Benchmarks & Vault Metrics
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#201A17] border border-[#2E251F]">
            <span className="text-[10px] text-[#8C7B70] uppercase block">Today High</span>
            <strong className="text-[#388E3C] font-black">{metal?.high24h != null ? `₹${metal.high24h.toFixed(2)}` : '—'}</strong>
          </div>

          <div className="p-3 rounded-xl bg-[#201A17] border border-[#2E251F]">
            <span className="text-[10px] text-[#8C7B70] uppercase block">Today Low</span>
            <strong className="text-[#D32F2F] font-black">{metal?.low24h != null ? `₹${metal.low24h.toFixed(2)}` : '—'}</strong>
          </div>

          <div className="p-3 rounded-xl bg-[#201A17] border border-[#2E251F]">
            <span className="text-[10px] text-[#8C7B70] uppercase block">24H Volume</span>
            <strong className="text-[#D9A066] font-black">{metal?.volume24h != null ? `${metal.volume24h.toLocaleString()} Tonnes` : '—'}</strong>
          </div>

          <div className="p-3 rounded-xl bg-[#201A17] border border-[#2E251F]">
            <span className="text-[10px] text-[#8C7B70] uppercase block">LME Vault Stock</span>
            <strong className="text-white font-black">{(metal?.inventoryTonnes ?? 0).toLocaleString()} Tonnes</strong>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Quick Action Buttons */}
      <div className="fixed bottom-16 left-4 right-4 z-40 max-w-xl mx-auto font-mono">
        <div className="p-2 rounded-2xl bg-[#181412]/95 border border-[#3D3128] shadow-2xl backdrop-blur-xl grid grid-cols-2 gap-2">
          <button
            onClick={() => openBuyModal(metal)}
            className="py-3 rounded-xl bg-[#388E3C] hover:bg-[#2E7D32] text-white font-black text-xs uppercase"
          >
            BUY {metal.symbol}
          </button>
          <button
            onClick={() => openSellModal(metal)}
            className="py-3 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-black text-xs uppercase"
          >
            SELL {metal.symbol}
          </button>
        </div>
      </div>

      {/* Price Alert Modal */}
      {showAlertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm font-mono">
          <div className="w-full max-w-md bg-[#181412] border border-[#3D3128] rounded-2xl p-5 space-y-4 text-white">
            <div className="flex items-center justify-between pb-2 border-b border-[#2E251F]">
              <span className="font-black text-xs uppercase">Set Alert for {metal.symbol}</span>
              <button onClick={() => setShowAlertModal(false)} className="text-[#8C7B70] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-3">
              <div>
                <label className="text-[10px] text-[#8C7B70] uppercase block mb-1">Target Price (₹)</label>
                <input
                  type="number"
                  step="0.1"
                  value={targetAlertPrice}
                  onChange={(e) => setTargetAlertPrice(e.target.value)}
                  className="w-full bg-[#201A17] border border-[#332A23] focus:border-[#B87333] rounded-xl px-3 py-2 text-sm font-black text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#B87333] hover:bg-[#A36227] font-black text-xs uppercase text-white"
              >
                Set Trigger Alert
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
