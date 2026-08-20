import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  FileText,
  Download,
  Filter,
  TrendingUp,
  BarChart2,
  Layers,
  ShieldCheck,
  Eye,
  CheckCircle2,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Award,
  X,
  ChevronRight,
  RefreshCw,
  FileCheck,
  Building2,
  Wallet,
  Clock,
  Printer,
  Share2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Performance chart mock data for Reports
const REPORT_PERFORMANCE_DATA = [
  { date: '01 Jul', tradingVolume: 120000, portfolioVal: 1180000 },
  { date: '08 Jul', tradingVolume: 240000, portfolioVal: 1205000 },
  { date: '15 Jul', tradingVolume: 180000, portfolioVal: 1222000 },
  { date: '22 Jul', tradingVolume: 310000, portfolioVal: 1248000 },
  { date: '29 Jul', tradingVolume: 290000, portfolioVal: 1265000 },
  { date: '05 Aug', tradingVolume: 420000, portfolioVal: 1284320 },
];

const RECENT_DOCUMENTS = [
  {
    id: 'doc-q2-2026',
    title: 'Q2 2026 Consolidated Commodity Trading Statement',
    period: '01 Apr 2026 - 30 Jun 2026',
    date: '01 Jul 2026',
    size: '1.4 MB PDF',
    type: 'Trading Statement',
  },
  {
    id: 'doc-gst-jul',
    title: 'GST Tax Invoice & Exchange Settlement Summary',
    period: '01 Jul 2026 - 31 Jul 2026',
    date: '02 Aug 2026',
    size: '840 KB PDF',
    type: 'Tax Invoice',
  },
  {
    id: 'doc-audit-aug',
    title: 'LME / MCX Physical Custody Audit Certificate',
    period: '01 Aug 2026 - 10 Aug 2026',
    date: '10 Aug 2026',
    size: '1.1 MB PDF',
    type: 'Vault Audit',
  },
  {
    id: 'doc-vol-aug',
    title: 'Monthly Industrial Metal Volatility & Yield Analysis',
    period: 'Last 30 Days',
    date: '11 Aug 2026',
    size: '620 KB PDF',
    type: 'Analytics',
  },
];

export const ReportsView: React.FC = () => {
  const {
    orders,
    metals,
    holdings,
    transactions,
    portfolioTotalValue,
    portfolioTotalInvested,
    portfolioTotalPnL,
    portfolioTotalPnLPercent,
    portfolioRealizedPnL,
    walletBalance,
    addToast,
    openMetalDetail,
    setActiveTab,
  } = useMetal();

  // Filters state
  const [reportType, setReportType] = useState<
    'Trading Activity' | 'Portfolio Performance' | 'Metal Performance' | 'Vault Activity'
  >('Trading Activity');
  const [periodFilter, setPeriodFilter] = useState<'Today' | '7D' | '1M' | '3M' | '1Y' | 'Custom'>('1M');
  const [metalFilter, setMetalFilter] = useState<string>('All Metals');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected report statement modal
  const [selectedDocument, setSelectedDocument] = useState<any | null>(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any | null>(null);

  // Filtered orders for trading activity
  const filteredOrders = orders.filter((order) => {
    const matchesMetal =
      metalFilter === 'All Metals' ||
      order.metalName.toLowerCase().includes(metalFilter.toLowerCase()) ||
      order.symbol.toLowerCase() === metalFilter.toLowerCase();

    const matchesSearch =
      searchQuery === '' ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.metalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.symbol.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesMetal && matchesSearch;
  });

  // Totals calculations
  const totalTradingValue = orders.reduce((acc, o) => acc + o.totalValue, 0);
  const completedOrdersCount = orders.filter((o) => o.status === 'Completed').length;
  const tradingPnL = portfolioRealizedPnL || 0;
  const isPnLPos = tradingPnL >= 0;

  const handleGenerateReport = () => {
    addToast(
      'success',
      'Report Statement Generated',
      `Updated ${reportType} report for period: ${periodFilter} (${metalFilter})`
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
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[10px] font-black font-mono uppercase tracking-widest text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                    JMD METALS REPORTING
                  </span>
                  <div className="flex items-center gap-1.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
                    <span>● LIVE DATA</span>
                  </div>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight">
                  REPORTS
                </h1>
                <p className="text-xs sm:text-sm text-[#7A6A5C] font-medium font-sans mt-0.5">
                  Review trading activity, metal performance, portfolio activity and transaction records.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => {
                    setSelectedDocument(RECENT_DOCUMENTS[0]);
                  }}
                  className="bg-[#8C5120] hover:bg-[#724018] text-white font-bold text-xs px-3.5 py-2 rounded-xl border border-[#703D16] flex items-center gap-1.5 transition-all shadow-2xs font-mono"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Report</span>
                </button>
              </div>
            </div>
          </div>

          {/* REPORT SUMMARY CARDS (4 CARDS) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* 1. TOTAL TRADING VALUE */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  TOTAL TRADING VALUE
                </span>
                <div className="p-1.5 rounded-lg bg-[#F7EFE4] text-[#B87333]">
                  <BarChart2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-lg sm:text-2xl text-[#1F1915] tracking-tight">
                ₹{totalTradingValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#7A6A5C] font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#2E7D32]" />
                <span>Audited Transaction Volume</span>
              </div>
            </div>

            {/* 2. TRADING P&L */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  TRADING P&L
                </span>
                <div className={`p-1.5 rounded-lg ${isPnLPos ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#D32F2F]'}`}>
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className={`font-mono font-black text-lg sm:text-2xl tracking-tight ${isPnLPos ? 'text-[#2E7D32]' : 'text-[#D32F2F]'}`}>
                  {isPnLPos ? '+' : ''}₹{Math.abs(tradingPnL).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-black font-mono border ${
                  isPnLPos ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]' : 'bg-[#FFEBEE] text-[#D32F2F] border-[#FFCDD2]'
                }`}>
                  {isPnLPos ? '+' : ''}{portfolioTotalPnLPercent.toFixed(2)}%
                </span>
              </div>
              <div className={`text-[10px] sm:text-[11px] font-semibold ${isPnLPos ? 'text-[#2E7D32]' : 'text-[#D32F2F]'}`}>
                Net Realized & Spot Yield
              </div>
            </div>

            {/* 3. COMPLETED ORDERS */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  COMPLETED ORDERS
                </span>
                <div className="p-1.5 rounded-lg bg-[#F5ECE0] text-[#B87333]">
                  <Layers className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-lg sm:text-2xl text-[#1F1915] tracking-tight">
                {completedOrdersCount} Executed
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#7A6A5C] font-medium">
                100% Settled Orders
              </div>
            </div>

            {/* 4. REPORT PERIOD */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  REPORT PERIOD
                </span>
                <div className="p-1.5 rounded-lg bg-[#F7EFE4] text-[#8C5120]">
                  <Calendar className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-base sm:text-xl text-[#1F1915] tracking-tight truncate">
                {periodFilter} (Jul - Aug 2026)
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#8C5120] font-bold">
                FY 2026-27 Active Statement
              </div>
            </div>
          </div>

          {/* REPORT FILTER BAR CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 font-sans">
            <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-2">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#8C5120]" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#1F1915] font-mono">
                  REPORT PARAMETERS & CONTROLS
                </h2>
              </div>
              <span className="text-[10px] text-[#8C7A6B] font-mono">Custom Filters</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* REPORT TYPE */}
              <div className="md:col-span-4 space-y-1">
                <label className="text-[10px] font-bold uppercase text-[#7A6A5C] font-mono block">
                  REPORT TYPE
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as any)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#B87333] rounded-xl px-3 py-2 text-xs font-bold text-[#1F1915] focus:outline-none font-sans"
                >
                  <option value="Trading Activity">Trading Activity</option>
                  <option value="Portfolio Performance">Portfolio Performance</option>
                  <option value="Metal Performance">Metal Performance</option>
                  <option value="Vault Activity">Vault Activity</option>
                </select>
              </div>

              {/* PERIOD */}
              <div className="md:col-span-3 space-y-1">
                <label className="text-[10px] font-bold uppercase text-[#7A6A5C] font-mono block">
                  PERIOD
                </label>
                <select
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value as any)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#B87333] rounded-xl px-3 py-2 text-xs font-bold text-[#1F1915] focus:outline-none font-sans"
                >
                  <option value="Today">Today</option>
                  <option value="7D">Last 7 Days (7D)</option>
                  <option value="1M">Last Month (1M)</option>
                  <option value="3M">Last 3 Months (3M)</option>
                  <option value="1Y">1 Year (1Y)</option>
                  <option value="Custom">Custom Period</option>
                </select>
              </div>

              {/* METAL */}
              <div className="md:col-span-3 space-y-1">
                <label className="text-[10px] font-bold uppercase text-[#7A6A5C] font-mono block">
                  METAL
                </label>
                <select
                  value={metalFilter}
                  onChange={(e) => setMetalFilter(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#B87333] rounded-xl px-3 py-2 text-xs font-bold text-[#1F1915] focus:outline-none font-sans"
                >
                  <option value="All Metals">All Metals</option>
                  <option value="Copper">Copper</option>
                  <option value="Aluminium">Aluminium</option>
                  <option value="Nickel">Nickel</option>
                  <option value="Iron">Iron</option>
                  <option value="Gold">Precious Metals (Gold/Silver)</option>
                  <option value="Brass">Scrap & Alloys</option>
                </select>
              </div>

              {/* GENERATE BUTTON */}
              <div className="md:col-span-2">
                <button
                  onClick={handleGenerateReport}
                  className="w-full bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3 py-2 rounded-xl border border-[#E5D7C5] flex items-center justify-center gap-1.5 transition-all shadow-2xs font-mono"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>Generate</span>
                </button>
              </div>
            </div>
          </div>

          {/* MAIN SECTION: TRADING ACTIVITY REPORT */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0E8DC] pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#1F1915] tracking-tight font-sans">
                  TRADING ACTIVITY
                </h2>
                <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                  Recent executed and pending transactions.
                </p>
              </div>

              {/* SEARCH INPUT */}
              <div className="relative shrink-0 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order ID or metal..."
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1F1915] placeholder-[#9C8C7E] focus:outline-none focus:border-[#B87333] transition-all font-sans"
                />
              </div>
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-[#E8E0D5] text-[11px] font-extrabold text-[#8C7A6B] uppercase font-mono bg-[#FAF7F2]">
                    <th className="py-3 px-3 rounded-l-xl">DATE</th>
                    <th className="py-3 px-3">ORDER ID</th>
                    <th className="py-3 px-3">METAL</th>
                    <th className="py-3 px-3 text-center">TYPE</th>
                    <th className="py-3 px-3 text-right">QUANTITY</th>
                    <th className="py-3 px-3 text-right">PRICE</th>
                    <th className="py-3 px-3 text-right">TOTAL VALUE</th>
                    <th className="py-3 px-3 text-center">STATUS</th>
                    <th className="py-3 px-3 text-center rounded-r-xl">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DC]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-[#8C7A6B] font-medium">
                        No transactions found for the selected parameters.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const isCompleted = order.status === 'Completed';
                      const isOpen = order.status === 'Open';
                      const isCancelled = order.status === 'Cancelled';
                      const isBuy = order.type === 'BUY';

                      return (
                        <tr key={order.id} className="hover:bg-[#FAF7F2] transition-colors">
                          {/* DATE */}
                          <td className="py-3.5 px-3 font-mono text-[#7A6A5C]">
                            {order.orderDate}
                          </td>

                          {/* ORDER ID */}
                          <td className="py-3.5 px-3 font-mono font-bold text-[#1F1915]">
                            {order.id}
                          </td>

                          {/* METAL */}
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                                {order.symbol}
                              </span>
                              <span className="font-extrabold text-[#1F1915]">
                                {order.metalName}
                              </span>
                            </div>
                          </td>

                          {/* TYPE */}
                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-black font-mono uppercase ${
                                isBuy
                                  ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                                  : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                              }`}
                            >
                              {order.type}
                            </span>
                          </td>

                          {/* QUANTITY */}
                          <td className="py-3.5 px-3 text-right font-mono font-bold text-[#1F1915]">
                            {order.quantity ?? 0} {order.unit}
                          </td>

                          {/* PRICE */}
                          <td className="py-3.5 px-3 text-right font-mono text-[#7A6A5C]">
                            ₹{(order.pricePerUnit ?? 0).toFixed(2)}/{order.unit}
                          </td>

                          {/* TOTAL VALUE */}
                          <td className="py-3.5 px-3 text-right font-mono font-black text-[#1F1915]">
                            ₹{(order.totalValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>

                          {/* STATUS */}
                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono ${
                                isCompleted
                                  ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                                  : isOpen
                                  ? 'bg-[#FFF8E1] text-[#B87333] border border-[#FFE082]'
                                  : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isCompleted ? 'bg-[#2E7D32]' : isOpen ? 'bg-[#B87333]' : 'bg-[#D32F2F]'
                                }`}
                              />
                              {order.status}
                            </span>
                          </td>

                          {/* ACTION */}
                          <td className="py-3.5 px-3 text-center">
                            <button
                              onClick={() => setSelectedOrderDetails(order)}
                              className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-2.5 py-1 rounded-xl border border-[#E5D7C5] transition-all inline-flex items-center gap-1 shadow-2xs"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#B87333]" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* MOBILE STACKED CARDS */}
            <div className="md:hidden space-y-3">
              {filteredOrders.length === 0 ? (
                <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-2xl p-6 text-center text-[#8C7A6B] font-medium text-xs">
                  No orders found.
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const isBuy = order.type === 'BUY';
                  const isCompleted = order.status === 'Completed';

                  return (
                    <div
                      key={order.id}
                      className="bg-white border border-[#E8E0D5] rounded-2xl p-3.5 shadow-2xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                            {order.symbol}
                          </span>
                          <div>
                            <h4 className="font-extrabold text-xs text-[#1F1915]">
                              {order.metalName}
                            </h4>
                            <span className="text-[10px] font-mono text-[#8C7A6B]">
                              {order.id} • {order.orderDate}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black font-mono uppercase ${
                            isBuy
                              ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                              : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                          }`}
                        >
                          {order.type}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#FAF7F2] p-2.5 rounded-xl border border-[#F0E8DC]">
                        <div>
                          <span className="text-[10px] text-[#8C7A6B] block">Quantity & Rate</span>
                          <span className="font-bold text-[#1F1915]">
                            {order.quantity ?? 0} {order.unit} @ ₹{order.pricePerUnit ?? 0}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-[#8C7A6B] block">Total Amount</span>
                          <span className="font-black text-[#1F1915]">
                            ₹{(order.totalValue ?? 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                            isCompleted
                              ? 'bg-[#E8F5E9] text-[#2E7D32]'
                              : 'bg-[#FFF8E1] text-[#B87333]'
                          }`}
                        >
                          ● {order.status}
                        </span>

                        <button
                          onClick={() => setSelectedOrderDetails(order)}
                          className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3 py-1 rounded-xl border border-[#E5D7C5] inline-flex items-center gap-1"
                        >
                          <span>View</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#B87333]" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* TWO COLUMN GRID: METAL PERFORMANCE & PORTFOLIO PERFORMANCE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT: METAL PERFORMANCE */}
            <div className="lg:col-span-6 bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div>
                  <h3 className="text-sm font-black text-[#1F1915] font-sans tracking-tight">
                    METAL PERFORMANCE
                  </h3>
                  <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                    Spot price variations and 24h market activity.
                  </p>
                </div>

                <span className="text-[10px] font-mono font-bold text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded-full border border-[#C8E6C9]">
                  LME / MCX Feed
                </span>
              </div>

              <div className="divide-y divide-[#F0E8DC]">
                {metals.slice(0, 5).map((metal) => {
                  const isUp = metal.change24h >= 0;

                  return (
                    <div
                      key={metal.id}
                      className="py-2.5 flex items-center justify-between gap-2 hover:bg-[#FAF7F2] px-2 rounded-xl transition-colors cursor-pointer"
                      onClick={() => openMetalDetail(metal.id)}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                          {metal.symbol}
                        </span>
                        <div>
                          <span className="font-extrabold text-xs text-[#1F1915] block">
                            {metal.name}
                          </span>
                          <span className="text-[10px] text-[#8C7A6B] font-mono">
                            Vol: {metal.volume24h}
                          </span>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <span className="font-black text-xs text-[#1F1915] block">
                          ₹{(metal.price ?? 0).toFixed(2)}/{metal.unit}
                        </span>
                        <span
                          className={`text-[10px] font-bold inline-flex items-center gap-0.5 ${
                            isUp ? 'text-[#2E7D32]' : 'text-[#D32F2F]'
                          }`}
                        >
                          {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {isUp ? '+' : ''}{metal.change24h}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: PORTFOLIO PERFORMANCE CHART */}
            <div className="lg:col-span-6 bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div>
                  <h3 className="text-sm font-black text-[#1F1915] font-sans tracking-tight">
                    PORTFOLIO PERFORMANCE
                  </h3>
                  <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                    Historical portfolio asset valuation trajectory.
                  </p>
                </div>

                <span className="text-[10px] font-mono font-bold text-[#8C5120] bg-[#F5ECE0] px-2 py-0.5 rounded-full border border-[#E5D7C5]">
                  NAV Growth
                </span>
              </div>

              {/* QUICK STATS */}
              <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center bg-[#FAF7F2] p-2.5 rounded-xl border border-[#F0E8DC]">
                <div>
                  <span className="text-[9px] text-[#8C7A6B] uppercase block">Valuation</span>
                  <span className="font-extrabold text-[#1F1915]">₹12.84L</span>
                </div>
                <div>
                  <span className="text-[9px] text-[#8C7A6B] uppercase block">Invested</span>
                  <span className="font-extrabold text-[#1F1915]">₹10.42L</span>
                </div>
                <div>
                  <span className="text-[9px] text-[#8C7A6B] uppercase block">Overall Yield</span>
                  <span className="font-black text-[#2E7D32]">+23.18%</span>
                </div>
              </div>

              {/* CHART */}
              <div className="h-44 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REPORT_PERFORMANCE_DATA}>
                    <defs>
                      <linearGradient id="reportGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#2E7D32" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0E8DC" vertical={false} />
                    <XAxis dataKey="date" stroke="#8C7A6B" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis
                      stroke="#8C7A6B"
                      fontSize={10}
                      axisLine={false}
                      tickLine={false}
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
                      }}
                      formatter={(val: number) => [`₹${(val ?? 0).toLocaleString('en-IN')}`, 'Portfolio Value']}
                    />
                    <Area
                      type="monotone"
                      dataKey="portfolioVal"
                      stroke="#2E7D32"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#reportGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* TWO COLUMN BOTTOM GRID: VAULT ACTIVITY & RECENT REPORTS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* VAULT ACTIVITY */}
            <div className="lg:col-span-6 bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#F7EFE4] text-[#8C5120] rounded-lg">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#1F1915] font-sans tracking-tight">
                      VAULT ACTIVITY
                    </h3>
                    <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                      Physical custody intake & audit records.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('physical')}
                  className="text-xs font-bold text-[#B87333] hover:underline flex items-center gap-0.5"
                >
                  <span>Go to Vault</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-2 font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] flex items-center justify-between gap-2">
                  <div>
                    <span className="font-extrabold text-[#1F1915] block">Physical Metal Audit Completed</span>
                    <span className="text-[10px] text-[#8C7A6B]">LME Certified Assayer • Ref #AUD-8812</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] shrink-0">
                    Verified
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] flex items-center justify-between gap-2">
                  <div>
                    <span className="font-extrabold text-[#1F1915] block">Intake 50g 24K Gold Bar</span>
                    <span className="text-[10px] text-[#8C7A6B]">High Security Safe 01 • Lot #LOT-AU-0052</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] shrink-0">
                    Stored
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] flex items-center justify-between gap-2">
                  <div>
                    <span className="font-extrabold text-[#1F1915] block">Intake 450kg Copper Cathode</span>
                    <span className="text-[10px] text-[#8C7A6B]">Central Vault Bay 04 • Lot #LOT-CU-9921</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] shrink-0">
                    Stored
                  </span>
                </div>
              </div>
            </div>

            {/* RECENT REPORTS / DOWNLOADS */}
            <div className="lg:col-span-6 bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#F7EFE4] text-[#8C5120] rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#1F1915] font-sans tracking-tight">
                      RECENT STATEMENTS
                    </h3>
                    <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                      Generated institutional audit reports.
                    </p>
                  </div>
                </div>

                <span className="text-[10px] font-mono font-bold text-[#8C7A6B] bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#E8E0D5]">
                  Archived
                </span>
              </div>

              <div className="space-y-2">
                {RECENT_DOCUMENTS.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] hover:border-[#E5D7C5] transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileCheck className="w-4 h-4 text-[#B87333] shrink-0" />
                      <div>
                        <span className="font-extrabold text-xs text-[#1F1915] block font-sans">
                          {doc.title}
                        </span>
                        <span className="text-[10px] text-[#8C7A6B] font-mono">
                          {doc.period} • {doc.size}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedDocument(doc)}
                      className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-2.5 py-1 rounded-xl border border-[#E5D7C5] transition-all inline-flex items-center gap-1 shrink-0 font-mono"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#B87333]" />
                      <span>View</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DOCUMENT VIEW MODAL */}
      <AnimatePresence>
        {selectedDocument && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#F7EFE4] text-[#8C5120] border border-[#E5D7C5]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#1F1915]">
                      {selectedDocument.title}
                    </h3>
                    <p className="text-[11px] text-[#8C7A6B] font-mono">
                      Ref: JMD-REP-{selectedDocument.id.toUpperCase()}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedDocument(null)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* STATEMENT PREVIEW */}
              <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl p-4 space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center border-b border-[#E8E0D5] pb-2">
                  <span className="font-extrabold text-[#1F1915]">JMD METALS WORKSTATION</span>
                  <span className="text-[10px] bg-[#E8F5E9] text-[#2E7D32] px-2 py-0.5 rounded font-bold">
                    PAPER TRADING STATEMENT
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-[#8C7A6B] block">Statement Period:</span>
                    <span className="font-bold text-[#1F1915]">{selectedDocument.period}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#8C7A6B] block">Generated Date:</span>
                    <span className="font-bold text-[#1F1915]">{selectedDocument.date}</span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg border border-[#E8E0D5] space-y-1.5">
                  <div className="flex justify-between">
                    <span>Total Trading Volume (Simulated):</span>
                    <span className="font-bold text-[#1F1915]">
                      ₹{orders.reduce((sum, o) => sum + (o.totalValue || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Net Realized P&L:</span>
                    <span className={`font-bold ${portfolioRealizedPnL >= 0 ? 'text-[#2E7D32]' : 'text-[#C62828]'}`}>
                      {portfolioRealizedPnL >= 0 ? '+' : ''}₹{portfolioRealizedPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>3% Simulated GST Model:</span>
                    <span className="font-bold text-[#1F1915]">
                      ₹{(orders.reduce((sum, o) => sum + (o.totalValue || 0), 0) * 0.03).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[#E8E0D5]">
                    <span className="font-extrabold text-[#1F1915]">Closing Paper Valuation:</span>
                    <span className="font-black text-[#1F1915]">
                      ₹{(walletBalance + portfolioTotalValue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-[#7A6A5C] italic font-sans text-center">
                  This document is a generated Paper Trading simulation statement for testing and evaluation purposes.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-[#F0E8DC]">
                <button
                  onClick={() => {
                    addToast('success', 'Report Exported', `${selectedDocument.title} saved as PDF.`);
                    setSelectedDocument(null);
                  }}
                  className="bg-[#8C5120] hover:bg-[#724018] text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs font-mono"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF Statement</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TRANSACTION DETAILS MODAL */}
      <AnimatePresence>
        {selectedOrderDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                    {selectedOrderDetails.symbol}
                  </span>
                  <div>
                    <h3 className="text-base font-black text-[#1F1915]">
                      Order Details {selectedOrderDetails.id}
                    </h3>
                    <p className="text-[11px] text-[#8C7A6B] font-mono">{selectedOrderDetails.metalName}</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedOrderDetails(null)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-3 rounded-xl space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Order Type:</span>
                    <span className="font-extrabold text-[#1F1915]">{selectedOrderDetails.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Quantity:</span>
                    <span className="font-bold text-[#1F1915]">{(selectedOrderDetails.quantity ?? 0).toLocaleString('en-IN')} {selectedOrderDetails.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Execution Rate:</span>
                    <span className="font-bold text-[#1F1915]">₹{selectedOrderDetails.pricePerUnit ?? 0} / {selectedOrderDetails.unit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Gross Amount:</span>
                    <span className="font-bold text-[#1F1915]">₹{selectedOrderDetails.grossValue != null ? selectedOrderDetails.grossValue.toLocaleString('en-IN') : ((selectedOrderDetails.totalValue ?? 0) * 0.97).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">GST (3%):</span>
                    <span className="font-bold text-[#1F1915]">₹{selectedOrderDetails.gstAmount != null ? selectedOrderDetails.gstAmount.toLocaleString('en-IN') : ((selectedOrderDetails.totalValue ?? 0) * 0.03).toFixed(2)}</span>
                  </div>
                  <div className="pt-1 border-t border-[#E8E0D5] flex justify-between font-black text-[#1F1915]">
                    <span>Total Settled Value:</span>
                    <span className="text-[#2E7D32]">₹{(selectedOrderDetails.totalValue ?? 0).toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="text-[10px] text-[#7A6A5C] font-sans text-center">
                  Reference ID: {selectedOrderDetails.referenceId || selectedOrderDetails.id}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedOrderDetails(null)}
                  className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-4 py-2 rounded-xl border border-[#E5D7C5]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
