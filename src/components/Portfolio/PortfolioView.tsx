import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import {
  PieChart as RePieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  PieChart as PieIcon,
  BarChart2,
  Clock,
  Eye,
  Zap,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Layers,
  RotateCcw,
} from 'lucide-react';

export const PortfolioView: React.FC = () => {
  const {
    holdings,
    portfolioTotalValue,
    portfolioTotalInvested,
    portfolioTotalPnL,
    portfolioTotalPnLPercent,
    portfolioRealizedPnL,
    walletBalance,
    transactions,
    metals,
    accountSnapshots,
    resetPaperTradingAccount,
    openMetalDetail,
    closePosition,
    setActiveTab,
  } = useMetal();

  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL'>('1M');
  const [closingHoldingId, setClosingHoldingId] = useState<string | null>(null);

  // Compute total portfolio value combining holdings + wallet cash
  const combinedTotalNAV = Number((portfolioTotalValue + walletBalance).toFixed(2));
  const isPnLPositive = portfolioTotalPnL >= 0;
  const isRealizedPositive = (portfolioRealizedPnL || 0) >= 0;

  // Dynamically calculate Allocation Data from real positions + cash
  const allocationData = holdings.length > 0
    ? [
        ...holdings.map((h, i) => {
          const colors = ['#B87333', '#8C5120', '#3B82F6', '#10B981', '#F59E0B', '#6366F1'];
          const pct = combinedTotalNAV > 0 ? Number(((h.currentValue / combinedTotalNAV) * 100).toFixed(1)) : 0;
          return {
            name: h.metalName,
            percentage: pct,
            color: h.color || colors[i % colors.length],
            value: h.currentValue,
          };
        }),
        {
          name: 'Simulated Funds (Paper)',
          percentage: combinedTotalNAV > 0 ? Number(((walletBalance / combinedTotalNAV) * 100).toFixed(1)) : 100,
          color: '#D9A066',
          value: walletBalance,
        },
      ]
    : [
        {
          name: 'Simulated Funds (Paper)',
          percentage: 100,
          color: '#D9A066',
          value: walletBalance,
        },
      ];

  // Dynamically derive performance data from recorded account snapshots
  const performanceChartData =
    accountSnapshots && accountSnapshots.length > 0
      ? accountSnapshots.map((s) => ({
          time: s.timeString,
          value: s.totalNAV,
        }))
      : [
          { time: 'Initial', value: combinedTotalNAV },
          { time: 'Current', value: combinedTotalNAV },
        ];

  const handleLiquidateHolding = (metalId: string) => {
    setClosingHoldingId(null);
    closePosition(metalId);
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
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black font-mono uppercase tracking-widest text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                    JMD METALS WEALTH ENGINE
                  </span>
                  <div className="flex items-center gap-1 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-2 py-0.5 rounded-full text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
                    <span>LME/MCX Live Feed</span>
                  </div>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight">
                  PORTFOLIO
                </h1>
                <p className="text-xs sm:text-sm text-[#7A6A5C] font-medium font-sans mt-0.5">
                  Track your metals, positions, performance and available balance.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={resetPaperTradingAccount}
                  title="Reset demo account to ₹10,00,000 cash"
                  className="bg-[#FAF7F2] hover:bg-[#F0E8DC] text-[#7A6A5C] hover:text-[#1F1915] font-bold text-xs px-3 py-2 rounded-xl border border-[#E8E0D5] flex items-center gap-1.5 transition-all shadow-2xs font-mono"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Sandbox</span>
                </button>
                <button
                  onClick={() => setActiveTab('physical')}
                  className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3.5 py-2 rounded-xl border border-[#E5D7C5] flex items-center gap-1.5 transition-all shadow-2xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>Physical Vault</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3. PORTFOLIO SUMMARY CARDS ROW */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* CARD 1: TOTAL PORTFOLIO VALUE */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1.5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  TOTAL PORTFOLIO NAV
                </span>
                <div className="p-1.5 rounded-lg bg-[#F7EFE4] text-[#B87333]">
                  <Wallet className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-lg sm:text-2xl text-[#1F1915] tracking-tight">
                ₹{combinedTotalNAV.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-[#7A6A5C] font-medium">
                <CheckCircle2 className="w-3 h-3 text-[#2E7D32]" />
                <span>Simulated Net Asset Value</span>
              </div>
            </div>

            {/* CARD 2: UNREALIZED P&L */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1.5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  UNREALIZED P&L
                </span>
                <div className={`p-1.5 rounded-lg ${isPnLPositive ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#D32F2F]'}`}>
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className={`font-mono font-black text-lg sm:text-2xl tracking-tight ${isPnLPositive ? 'text-[#2E7D32]' : 'text-[#D32F2F]'}`}>
                  {isPnLPositive ? '+' : ''}₹{Math.abs(portfolioTotalPnL).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-black font-mono flex items-center border ${
                  isPnLPositive ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]' : 'bg-[#FFEBEE] text-[#D32F2F] border-[#FFCDD2]'
                }`}>
                  {isPnLPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {isPnLPositive ? '+' : ''}{portfolioTotalPnLPercent.toFixed(2)}%
                </span>
              </div>
              <div className={`text-[11px] font-semibold ${isPnLPositive ? 'text-[#2E7D32]' : 'text-[#D32F2F]'}`}>
                Active Positions Floating Return
              </div>
            </div>

            {/* CARD 3: REALIZED P&L */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1.5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  REALIZED P&L
                </span>
                <div className="p-1.5 rounded-lg bg-[#F7EFE4] text-[#8C5120]">
                  <BarChart2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className={`font-mono font-black text-lg sm:text-2xl tracking-tight ${isRealizedPositive ? 'text-[#2E7D32]' : 'text-[#D32F2F]'}`}>
                {isRealizedPositive ? '+' : ''}₹{(portfolioRealizedPnL || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-[#7A6A5C] font-medium">
                Closed Trades Performance
              </div>
            </div>

            {/* CARD 4: AVAILABLE CASH */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1.5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  SIMULATED FUNDS (PAPER)
                </span>
                <div className="p-1.5 rounded-lg bg-[#F5ECE0] text-[#B87333]">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-lg sm:text-2xl text-[#1F1915] tracking-tight">
                ₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-[#7A6A5C] font-medium">
                Simulated Paper Balance
              </div>
            </div>
          </div>

          {/* 4. PORTFOLIO OVERVIEW: 2 COLUMNS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT: PORTFOLIO ALLOCATION CARD */}
            <div className="lg:col-span-5 bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#F7EFE4] text-[#B87333] rounded-lg">
                    <PieIcon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-[#1F1915] font-sans tracking-tight">
                    PORTFOLIO ALLOCATION
                  </h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#8C7A6B] bg-[#F5ECE0] px-2 py-0.5 rounded-md">
                  Weight Distribution
                </span>
              </div>

              {/* DONUT CHART */}
              <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-2">
                <div className="w-44 h-44 relative shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={allocationData}
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="percentage"
                      >
                        {allocationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FAF7F2',
                          borderColor: '#E8E0D5',
                          borderRadius: '12px',
                          color: '#1F1915',
                          fontSize: '11px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                        }}
                        formatter={(val: number) => [`${val}%`, 'Allocation']}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                    <span className="text-[10px] font-bold font-mono text-[#8C7A6B] uppercase">Total</span>
                    <span className="text-sm font-black font-mono text-[#1F1915]">100%</span>
                  </div>
                </div>

                {/* LEGEND */}
                <div className="space-y-2.5 w-full sm:w-auto">
                  {allocationData.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between sm:justify-start gap-4 p-2 rounded-xl bg-[#FAF7F2] border border-[#F0E8DC] text-xs font-sans"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-bold text-[#1F1915]">{item.name}</span>
                      </div>
                      <span className="font-mono font-black text-[#8C5120] bg-white px-2 py-0.5 rounded border border-[#E5D7C5]">
                        {item.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-[#F0E8DC] text-[11px] text-[#7A6A5C] font-medium text-center sm:text-left">
                Holdings & Available Cash tracked strictly from simulated operations.
              </div>
            </div>

            {/* RIGHT: PERFORMANCE CARD */}
            <div className="lg:col-span-7 bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0E8DC] pb-3">
                <div>
                  <h3 className="text-sm font-black text-[#1F1915] font-sans tracking-tight">
                    PORTFOLIO PERFORMANCE
                  </h3>
                  <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                    Real-time net asset value trajectory
                  </p>
                </div>

                {/* TIMEFRAME TOGGLES */}
                <div className="flex items-center gap-1 bg-[#F5ECE0] p-1 rounded-xl border border-[#E5D7C5] self-start sm:self-auto">
                  {(['1D', '1W', '1M', '3M', '1Y', 'ALL'] as const).map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold font-mono transition-all ${
                        timeframe === tf
                          ? 'bg-[#8C5120] text-white shadow-xs'
                          : 'text-[#6E6259] hover:text-[#1F1915]'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* AREA CHART */}
              <div className="h-52 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceChartData}>
                    <defs>
                      <linearGradient id="jmdPerformanceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#2E7D32" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0E8DC" vertical={false} />
                    <XAxis
                      dataKey="time"
                      stroke="#8C7A6B"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#8C7A6B"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF7F2',
                        borderColor: '#E8E0D5',
                        borderRadius: '12px',
                        color: '#1F1915',
                        fontSize: '11px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      }}
                      formatter={(val: number) => [`₹${(val ?? 0).toLocaleString('en-IN')}`, 'Portfolio NAV']}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#2E7D32"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#jmdPerformanceGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 5. MY HOLDINGS SECTION */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-[#F7EFE4] text-[#B87333] rounded-lg">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-black text-[#1F1915] font-sans tracking-tight">
                    MY HOLDINGS
                  </h2>
                  <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                    Active metal spot contracts and physical vault balances
                  </p>
                </div>
              </div>

              <span className="bg-[#F5ECE0] text-[#8C5120] font-mono text-xs font-bold px-3 py-1 rounded-xl border border-[#E5D7C5]">
                {holdings.length} Active Positions
              </span>
            </div>

            {/* DESKTOP HOLDINGS TABLE */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-[#E8E0D5] text-[11px] font-extrabold text-[#8C7A6B] uppercase font-mono bg-[#FAF7F2]">
                    <th className="py-3 px-3 rounded-l-xl">METAL</th>
                    <th className="py-3 px-3 text-right">QUANTITY</th>
                    <th className="py-3 px-3 text-right">AVG. PRICE</th>
                    <th className="py-3 px-3 text-right">CURRENT PRICE</th>
                    <th className="py-3 px-3 text-right">INVESTED</th>
                    <th className="py-3 px-3 text-right">CURRENT VALUE</th>
                    <th className="py-3 px-3 text-right">P&L</th>
                    <th className="py-3 px-3 text-center rounded-r-xl">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DC]">
                  {holdings.map((h) => {
                    const metal = metals.find((m) => m.id === h.metalId);
                    const isProfit = h.unrealizedPnL >= 0;

                    return (
                      <tr key={h.id} className="hover:bg-[#FAF7F2] transition-colors">
                        {/* METAL BADGE & NAME */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-xl bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5] shrink-0">
                              {h.symbol}
                            </span>
                            <div>
                              <div
                                onClick={() => openMetalDetail(h.metalId)}
                                className="font-extrabold text-[#1F1915] hover:text-[#B87333] cursor-pointer transition-colors"
                              >
                                {h.metalName}
                              </div>
                              <div className="text-[10px] text-[#8C7A6B] font-mono">
                                {metal?.purity || 'Industrial Standard'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* QUANTITY */}
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-[#1F1915]">
                          {h.quantity} {h.unit}
                        </td>

                        {/* AVG PRICE */}
                        <td className="py-3.5 px-3 text-right font-mono text-[#7A6A5C]">
                          ₹{h.avgBuyPrice.toFixed(2)}/{h.unit}
                        </td>

                        {/* CURRENT PRICE */}
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-[#1F1915]">
                          ₹{h.currentPrice.toFixed(2)}/{h.unit}
                        </td>

                        {/* INVESTED */}
                        <td className="py-3.5 px-3 text-right font-mono text-[#7A6A5C]">
                          ₹{h.totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* CURRENT VALUE */}
                        <td className="py-3.5 px-3 text-right font-mono font-black text-[#1F1915]">
                          ₹{h.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* P&L */}
                        <td className="py-3.5 px-3 text-right font-mono">
                          <span
                            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-xs font-black ${
                              isProfit
                                ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                                : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                            }`}
                          >
                            {isProfit ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {isProfit ? '+' : ''}₹{Math.abs(h.unrealizedPnL).toLocaleString('en-IN')} ({h.unrealizedPnLPercent.toFixed(2)}%)
                          </span>
                        </td>

                        {/* ACTION */}
                        <td className="py-3.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => openMetalDetail(h.metalId)}
                              className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-2.5 py-1.5 rounded-xl border border-[#E5D7C5] inline-flex items-center gap-1 transition-all"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#B87333]" />
                              <span>Trade</span>
                            </button>
                            <button
                              onClick={() => setClosingHoldingId(h.metalId)}
                              className="bg-[#FFEBEE] hover:bg-[#FFCDD2] text-[#C62828] font-bold text-xs px-2.5 py-1.5 rounded-xl border border-[#FFCDD2] inline-flex items-center gap-1 transition-all"
                            >
                              <span>Close</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE HOLDINGS CARDS */}
            <div className="md:hidden space-y-3">
              {holdings.map((h) => {
                const isProfit = h.unrealizedPnL >= 0;
                return (
                  <div
                    key={h.id}
                    className="bg-[#FAF7F2] border border-[#F0E8DC] rounded-2xl p-3.5 space-y-3"
                  >
                    {/* TOP LINE: METAL & VIEW MARKET */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                          {h.symbol}
                        </span>
                        <div>
                          <h4 className="font-extrabold text-sm text-[#1F1915]">
                            {h.metalName}
                          </h4>
                          <span className="text-[10px] text-[#8C7A6B] font-mono">
                            Qty: {h.quantity} {h.unit}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openMetalDetail(h.metalId)}
                          className="px-2 py-1 bg-white border border-[#E5D7C5] text-[#B87333] rounded-lg text-xs font-bold flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Trade</span>
                        </button>
                        <button
                          onClick={() => setClosingHoldingId(h.metalId)}
                          className="px-2 py-1 bg-[#FFEBEE] border border-[#FFCDD2] text-[#C62828] rounded-lg text-xs font-bold flex items-center gap-1"
                        >
                          <span>Close</span>
                        </button>
                      </div>
                    </div>

                    {/* VALUES & P&L */}
                    <div className="bg-white border border-[#E8E0D5] rounded-xl p-2.5 flex items-center justify-between gap-2 font-mono">
                      <div>
                        <span className="text-[10px] text-[#8C7A6B] block uppercase">Current Value</span>
                        <span className="font-black text-sm text-[#1F1915]">
                          ₹{h.currentValue.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <span
                        className={`px-2 py-1 rounded-lg text-xs font-black flex items-center gap-0.5 ${
                          isProfit
                            ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                            : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                        }`}
                      >
                        {isProfit ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {isProfit ? '+' : ''}₹{Math.abs(h.unrealizedPnL).toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* SUB DETAILS: AVG & CURRENT PRICE */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-[#7A6A5C] pt-1">
                      <div>
                        <span className="text-[#8C7A6B] text-[10px] block">Avg. Price</span>
                        <span className="font-bold text-[#1F1915]">₹{h.avgBuyPrice.toFixed(2)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[#8C7A6B] text-[10px] block">Current Price</span>
                        <span className="font-bold text-[#1F1915]">₹{h.currentPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {holdings.length === 0 && (
              <div className="text-center py-8 bg-[#FAF7F2] rounded-xl border border-dashed border-[#E5D7C5] p-6 space-y-2">
                <p className="font-bold text-sm text-[#1F1915]">No Active Holdings</p>
                <p className="text-xs text-[#7A6A5C]">
                  You have not opened any positions yet. Go to Markets to start paper trading.
                </p>
                <button
                  onClick={() => setActiveTab('market')}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-[#8C5120] text-white rounded-xl text-xs font-bold hover:bg-[#703D16] transition-all font-sans"
                >
                  Explore Markets
                </button>
              </div>
            )}
          </div>

          {/* 6. RECENT ACTIVITY SECTION */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-[#F7EFE4] text-[#8C5120] rounded-lg">
                  <Clock className="w-4 h-4" />
                </div>
                <h2 className="text-base font-black text-[#1F1915] font-sans tracking-tight">
                  RECENT ACTIVITY
                </h2>
              </div>
              <span className="text-xs font-bold text-[#8C7A6B] font-mono">
                Trade Audit Trail ({transactions.length})
              </span>
            </div>

            {/* ACTIVITY LIST */}
            {transactions.length === 0 ? (
              <div className="py-6 text-center text-xs font-medium text-[#8C7A6B] font-sans">
                No simulated transactions recorded in this session.
              </div>
            ) : (
              <div className="divide-y divide-[#F0E8DC]">
                {transactions.slice(0, 8).map((tx) => {
                  const isBuy = tx.type === 'BUY';
                  return (
                    <div
                      key={tx.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FAF7F2] px-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-black font-mono uppercase ${
                            isBuy
                              ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                              : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                          }`}
                        >
                          {tx.type}
                        </span>
                        <div>
                          <div className="font-extrabold text-sm text-[#1F1915]">
                            {tx.metalName}
                          </div>
                          <div className="text-[11px] text-[#8C7A6B] font-mono">
                            Ref: {tx.referenceId || tx.id} • {new Date(tx.timestamp).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6 font-mono text-xs">
                        <div>
                          <span className="text-[#8C7A6B] text-[10px] block sm:text-right">Quantity</span>
                          <span className="font-bold text-[#1F1915]">{tx.quantity} {tx.unit}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[#8C7A6B] text-[10px] block">Total Amount</span>
                          <span className="font-black text-[#1F1915]">
                            ₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CLOSE POSITION MODAL IN PORTFOLIO */}
      {closingHoldingId && (() => {
        const h = holdings.find((item) => item.metalId === closingHoldingId);
        if (!h) return null;
        const metal = metals.find((m) => m.id === h.metalId);
        const currentPrice = metal?.price || h.currentPrice;
        const isUp = h.unrealizedPnL >= 0;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
            <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-2xl border border-[#E8E0D5] space-y-4">
              <div className="flex items-center gap-3 border-b border-[#F4EFE6] pb-3 text-[#C62828]">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-sm font-black uppercase font-mono text-[#111111]">
                  Confirm Liquidate Position
                </h3>
              </div>

              <div className="text-xs space-y-2 text-[#5C4E43]">
                <p>
                  Are you sure you want to market-liquidate your position of <strong>{h.quantity} {h.unit}</strong> of <strong>{h.metalName}</strong>?
                </p>
                <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] font-mono space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Spot Liquidation Price:</span>
                    <span className="font-bold text-[#111111]">₹{currentPrice.toFixed(2)}/{h.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Position Gross Value:</span>
                    <span className="font-bold text-[#111111]">₹{h.currentValue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E8E0D5] pt-1">
                    <span>Unrealized P&L:</span>
                    <span className={`font-black ${isUp ? 'text-[#2E7D32]' : 'text-[#D32F2F]'}`}>
                      {isUp ? '+' : ''}₹{h.unrealizedPnL.toFixed(2)} ({h.unrealizedPnLPercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setClosingHoldingId(null)}
                  className="flex-1 py-2 rounded-xl border border-[#E8E0D5] font-bold text-xs text-[#5C4E43] hover:bg-[#FAF7F2]"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleLiquidateHolding(h.metalId)}
                  className="flex-1 py-2 rounded-xl bg-[#C62828] hover:bg-[#B71C1C] text-white font-bold text-xs shadow-xs"
                >
                  Confirm Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
