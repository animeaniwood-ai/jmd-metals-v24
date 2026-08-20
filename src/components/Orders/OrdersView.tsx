import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import { JMDOrder } from '../../types';
import {
  Layers,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Building2,
  FileText,
  Printer,
  X,
  ExternalLink,
  ChevronRight,
  Search,
  Filter,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const OrdersView: React.FC = () => {
  const {
    orders,
    cancelOrder,
    openMetalDetail,
    setActiveTab,
    metals,
  } = useMetal();

  // Filter states
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'Completed' | 'Cancelled'>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | 'BUY' | 'SELL'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected order for detail modal & receipt view
  const [selectedOrder, setSelectedOrder] = useState<JMDOrder | null>(null);
  const [showReceipt, setShowReceipt] = useState<boolean>(false);

  // Filter calculations
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
    const matchesType = typeFilter === 'All' || o.type === typeFilter;
    const matchesSearch =
      searchQuery === '' ||
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.metalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.referenceId.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesType && matchesSearch;
  });

  const openOrdersCount = orders.filter((o) => o.status === 'Open').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'Completed').length;
  
  // Total value calculation (sum of completed/active order values strictly from user's state)
  const totalOrdersValue = orders
    .filter((o) => o.status === 'Completed' || o.status === 'Open')
    .reduce((acc, o) => acc + (o.totalValue || 0), 0);

  const displayTotalValue = totalOrdersValue;

  const handleCancelOrder = (orderId: string) => {
    cancelOrder(orderId);
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: 'Cancelled' } : null));
    }
  };

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300 pb-20 sm:pb-0 font-sans">
      {/* 1. TOP LIVE MARKET TICKER */}
      <MarketTicker />

      {/* 2. MAIN WORKSPACE WITH DESKTOP SIDEBAR */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        <Sidebar />

        <div className="flex-1 w-full min-w-0 space-y-4">
          {/* HEADER CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black font-mono uppercase tracking-widest text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                    JMD METALS ORDER DESK
                  </span>
                  <div className="flex items-center gap-1 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-2 py-0.5 rounded-full text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
                    <span>LME/MCX Active Matching Engine</span>
                  </div>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight">
                  MY ORDERS
                </h1>
                <p className="text-xs sm:text-sm text-[#7A6A5C] font-medium font-sans mt-0.5">
                  Track your metal purchases, sales and order history.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="bg-[#F5ECE0] text-[#2A201A] font-bold text-xs px-3.5 py-2 rounded-xl border border-[#E5D7C5] flex items-center gap-1.5 shadow-2xs font-mono">
                  <Layers className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>{orders.length} Total Orders</span>
                </span>
              </div>
            </div>
          </div>

          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {/* OPEN ORDERS */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1.5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  OPEN ORDERS
                </span>
                <div className="p-1.5 rounded-lg bg-[#F7EFE4] text-[#8C5120]">
                  <Clock className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-2xl text-[#1F1915] tracking-tight">
                {openOrdersCount}
              </div>
              <div className="text-[11px] text-[#7A6A5C] font-medium">
                Orders currently being processed
              </div>
            </div>

            {/* COMPLETED */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1.5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  COMPLETED
                </span>
                <div className="p-1.5 rounded-lg bg-[#E8F5E9] text-[#2E7D32]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-2xl text-[#2E7D32] tracking-tight">
                {completedOrdersCount}
              </div>
              <div className="text-[11px] text-[#2E7D32] font-semibold">
                Successfully executed orders
              </div>
            </div>

            {/* TOTAL VALUE */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1.5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  TOTAL VALUE
                </span>
                <div className="p-1.5 rounded-lg bg-[#F5ECE0] text-[#B87333]">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-2xl text-[#1F1915] tracking-tight">
                ₹{displayTotalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-[#7A6A5C] font-medium">
                Total order processing value
              </div>
            </div>
          </div>

          {/* FILTERS & SEARCH ROW */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-3 sm:p-4 shadow-2xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* STATUS FILTER SEGMENTED CONTROL */}
              <div className="flex items-center gap-1 bg-[#F5ECE0] p-1 rounded-xl border border-[#E5D7C5] overflow-x-auto no-scrollbar max-w-full">
                {(['All', 'Open', 'Completed', 'Cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold font-mono transition-all whitespace-nowrap shrink-0 ${
                      statusFilter === st
                        ? 'bg-[#8C5120] text-white shadow-xs'
                        : 'text-[#6E6259] hover:text-[#1F1915]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* TYPE FILTER & SEARCH INPUT */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {/* TYPE FILTER */}
                <div className="flex items-center gap-1 bg-[#F5ECE0] p-1 rounded-xl border border-[#E5D7C5] shrink-0">
                  <button
                    onClick={() => setTypeFilter('All')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold font-mono transition-all whitespace-nowrap ${
                      typeFilter === 'All'
                        ? 'bg-[#2A201A] text-white shadow-xs'
                        : 'text-[#6E6259] hover:text-[#1F1915]'
                    }`}
                  >
                    All Metals
                  </button>
                  <button
                    onClick={() => setTypeFilter('BUY')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold font-mono transition-all whitespace-nowrap ${
                      typeFilter === 'BUY'
                        ? 'bg-[#2E7D32] text-white shadow-xs'
                        : 'text-[#6E6259] hover:text-[#1F1915]'
                    }`}
                  >
                    Buy
                  </button>
                  <button
                    onClick={() => setTypeFilter('SELL')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold font-mono transition-all whitespace-nowrap ${
                      typeFilter === 'SELL'
                        ? 'bg-[#D32F2F] text-white shadow-xs'
                        : 'text-[#6E6259] hover:text-[#1F1915]'
                    }`}
                  >
                    Sell
                  </button>
                </div>

                {/* SEARCH INPUT */}
                <div className="relative shrink-0 min-w-[140px] sm:min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Order ID or Metal..."
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1F1915] placeholder-[#9C8C7E] focus:outline-none focus:border-[#B87333] transition-all font-sans"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* DESKTOP ORDERS TABLE */}
          <div className="hidden md:block bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-[#E8E0D5] text-[11px] font-extrabold text-[#8C7A6B] uppercase font-mono bg-[#FAF7F2]">
                    <th className="py-3 px-3 rounded-l-xl">ORDER ID</th>
                    <th className="py-3 px-3">METAL</th>
                    <th className="py-3 px-3 text-center">TYPE</th>
                    <th className="py-3 px-3 text-right">QUANTITY</th>
                    <th className="py-3 px-3 text-right">ORDER PRICE</th>
                    <th className="py-3 px-3 text-right">TOTAL VALUE</th>
                    <th className="py-3 px-3 text-center">STATUS</th>
                    <th className="py-3 px-3 text-right">DATE</th>
                    <th className="py-3 px-3 text-center rounded-r-xl">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DC]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-[#8C7A6B] font-medium">
                        No orders match your filter parameters.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((o) => {
                      const isBuy = o.type === 'BUY';
                      const isCompleted = o.status === 'Completed';
                      const isOpen = o.status === 'Open';
                      const isCancelled = o.status === 'Cancelled';

                      return (
                        <tr key={o.id} className="hover:bg-[#FAF7F2] transition-colors">
                          {/* ORDER ID */}
                          <td className="py-3.5 px-3 font-mono font-black text-[#1F1915]">
                            {o.id}
                          </td>

                          {/* METAL */}
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                                {o.symbol}
                              </span>
                              <span className="font-extrabold text-[#1F1915]">
                                {o.metalName}
                              </span>
                            </div>
                          </td>

                          {/* TYPE */}
                          <td className="py-3.5 px-3 text-center">
                            <span
                              className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] font-black font-mono uppercase ${
                                isBuy
                                  ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                                  : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                              }`}
                            >
                              {isBuy ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                              {o.type}
                            </span>
                          </td>

                          {/* QUANTITY */}
                          <td className="py-3.5 px-3 text-right font-mono font-bold text-[#1F1915]">
                            {o.quantity ?? 0} {o.unit}
                          </td>

                          {/* ORDER PRICE */}
                          <td className="py-3.5 px-3 text-right font-mono text-[#7A6A5C]">
                            ₹{(o.pricePerUnit ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}/{o.unit}
                          </td>

                          {/* TOTAL VALUE */}
                          <td className="py-3.5 px-3 text-right font-mono font-black text-[#1F1915]">
                            ₹{(o.totalValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>

                          {/* STATUS */}
                          <td className="py-3.5 px-3 text-center">
                            <div className="flex flex-col items-center gap-1">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold font-mono ${
                                  isCompleted
                                    ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                                    : isOpen
                                    ? 'bg-[#F7EFE4] text-[#8C5120] border border-[#E5D7C5]'
                                    : o.status === 'Rejected'
                                    ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FCA5A5]'
                                    : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isCompleted
                                      ? 'bg-[#2E7D32]'
                                      : isOpen
                                      ? 'bg-[#8C5120] animate-pulse'
                                      : 'bg-[#DC2626]'
                                  }`}
                                />
                                {o.status}
                              </span>
                              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                                o.isPaperTrade !== false
                                  ? 'bg-[#E8F5E9] text-[#2E7D32]'
                                  : 'bg-[#FEF3C7] text-[#B45309]'
                              }`}>
                                {o.isPaperTrade !== false ? 'PAPER' : 'LIVE'}
                              </span>
                            </div>
                          </td>

                          {/* DATE */}
                          <td className="py-3.5 px-3 text-right font-mono text-[#7A6A5C] text-[11px]">
                            {o.orderDate}
                          </td>

                          {/* ACTION */}
                          <td className="py-3.5 px-3 text-center">
                            <button
                              onClick={() => {
                                setSelectedOrder(o);
                                setShowReceipt(false);
                              }}
                              className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3 py-1.5 rounded-xl border border-[#E5D7C5] transition-all inline-flex items-center gap-1 shadow-2xs"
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
          </div>

          {/* MOBILE ORDERS CARDS */}
          <div className="md:hidden space-y-3">
            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-[#E8E0D5] rounded-2xl p-6 text-center text-[#8C7A6B] font-medium text-xs">
                No orders match your filter criteria.
              </div>
            ) : (
              filteredOrders.map((o) => {
                const isBuy = o.type === 'BUY';
                const isCompleted = o.status === 'Completed';
                const isOpen = o.status === 'Open';

                return (
                  <div
                    key={o.id}
                    className="bg-white border border-[#E8E0D5] rounded-2xl p-3.5 shadow-2xs space-y-2.5"
                  >
                    {/* ROW 1: TYPE & STATUS */}
                    <div className="flex items-center justify-between gap-2 border-b border-[#F0E8DC] pb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black font-mono uppercase inline-flex items-center gap-0.5 ${
                            isBuy
                              ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                              : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                          }`}
                        >
                          {isBuy ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {o.type}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#8C7A6B]">
                          {o.id}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold font-mono ${
                          isCompleted
                            ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                            : isOpen
                            ? 'bg-[#F7EFE4] text-[#8C5120] border border-[#E5D7C5]'
                            : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isCompleted
                              ? 'bg-[#2E7D32]'
                              : isOpen
                              ? 'bg-[#8C5120] animate-pulse'
                              : 'bg-[#D32F2F]'
                          }`}
                        />
                        {o.status}
                      </span>
                    </div>

                    {/* ROW 2: METAL NAME */}
                    <div>
                      <h4 className="font-black text-sm text-[#1F1915] leading-snug">
                        {o.metalName}
                      </h4>
                    </div>

                    {/* ROW 3: QUANTITY & PRICE */}
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#FAF7F2] p-2 rounded-xl border border-[#F0E8DC]">
                      <div>
                        <span className="text-[10px] text-[#8C7A6B] block">Quantity</span>
                        <span className="font-bold text-[#1F1915]">{o.quantity ?? 0} {o.unit}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-[#8C7A6B] block">Price / {o.unit}</span>
                        <span className="font-bold text-[#1F1915]">
                          ₹{(o.pricePerUnit ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>

                    {/* ROW 4: TOTAL & DATE */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div>
                        <span className="text-[10px] text-[#8C7A6B] uppercase font-mono block">Total Value</span>
                        <span className="font-mono font-black text-sm text-[#1F1915]">
                          ₹{(o.totalValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-[#8C7A6B] font-mono block">{o.orderDate}</span>
                        <button
                          onClick={() => {
                            setSelectedOrder(o);
                            setShowReceipt(false);
                          }}
                          className="mt-1 bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3 py-1 rounded-lg border border-[#E5D7C5] transition-all inline-flex items-center gap-1 shadow-2xs"
                        >
                          <span>View Order</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#B87333]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ORDER DETAILS MODAL */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              {/* MODAL HEADER */}
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-[#F7EFE4] text-[#8C5120] rounded-lg">
                    <FileText className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-[#1F1915] font-mono">
                      ORDER DETAILS {selectedOrder.id}
                    </h3>
                    <p className="text-[11px] text-[#8C7A6B] font-mono">Ref: {selectedOrder.referenceId}</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* RECEIPT VIEW MODE OR SUMMARY DETAILS MODE */}
              {showReceipt ? (
                /* RECEIPT VIEW */
                <div className="space-y-4 border border-[#E8E0D5] bg-[#FAF7F2] rounded-xl p-4 sm:p-5 font-mono">
                  <div className="flex items-center justify-between border-b border-[#E5D7C5] pb-3">
                    <div>
                      <h4 className="font-black text-sm text-[#1F1915]">JMD METALS LIMITED</h4>
                      <p className="text-[10px] text-[#8C7A6B]">LME / MCX Certified Refined Metals Desk</p>
                      <p className="text-[10px] text-[#8C7A6B]">GSTIN: 27AAAAA0000A1Z5</p>
                    </div>
                    <div className="text-right">
                      <span className="bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-2 py-0.5 rounded text-[10px] font-black uppercase">
                        PAID & SETTLED
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-[#8C7A6B] block uppercase">Invoice No</span>
                      <span className="font-bold text-[#1F1915]">INV-{selectedOrder.id.replace('#', '')}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#8C7A6B] block uppercase">Date & Time</span>
                      <span className="font-bold text-[#1F1915]">{selectedOrder.executionDate || selectedOrder.orderDate}</span>
                    </div>
                  </div>

                  <div className="border-t border-b border-[#E5D7C5] py-2 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#7A6A5C]">Item Name:</span>
                      <span className="font-bold text-[#1F1915]">{selectedOrder.metalName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A6A5C]">Transaction Type:</span>
                      <span className="font-bold text-[#1F1915]">{selectedOrder.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A6A5C]">Quantity:</span>
                      <span className="font-bold text-[#1F1915]">{(selectedOrder.quantity ?? 0).toLocaleString('en-IN')} {selectedOrder.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A6A5C]">Price / {selectedOrder.unit}:</span>
                      <span className="font-bold text-[#1F1915]">₹{(selectedOrder.pricePerUnit ?? 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A6A5C]">Gross Amount:</span>
                      <span>₹{(selectedOrder.grossValue ?? (selectedOrder.totalValue ? selectedOrder.totalValue * 0.97 : 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A6A5C]">GST (3%):</span>
                      <span>₹{(selectedOrder.gstAmount ?? (selectedOrder.totalValue ? selectedOrder.totalValue * 0.03 : 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A6A5C]">Exchange Fees:</span>
                      <span>₹{(selectedOrder.exchangeCharges ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline pt-1 text-sm font-black">
                    <span className="text-[#1F1915]">TOTAL SETTLED:</span>
                    <span className="text-[#2E7D32]">₹{(selectedOrder.totalValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>

                  <div className="pt-2 text-[10px] text-center text-[#8C7A6B] border-t border-[#E5D7C5]">
                    Computer generated tax receipt. Verified by JMD Metals Custody Vault.
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => setShowReceipt(false)}
                      className="px-3 py-1.5 bg-white border border-[#E5D7C5] rounded-xl text-xs font-bold text-[#2A201A]"
                    >
                      Back to Order
                    </button>
                  </div>
                </div>
              ) : (
                /* ORDER DETAILS SUMMARY */
                <div className="space-y-4">
                  {/* METAL & STATUS BANNER */}
                  <div className="bg-[#FAF7F2] border border-[#F0E8DC] rounded-xl p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-sm flex items-center justify-center border border-[#E5D7C5]">
                        {selectedOrder.symbol}
                      </span>
                      <div>
                        <h4 className="font-black text-sm text-[#1F1915]">{selectedOrder.metalName}</h4>
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-black font-mono uppercase ${
                            selectedOrder.type === 'BUY' ? 'text-[#2E7D32]' : 'text-[#D32F2F]'
                          }`}
                        >
                          {selectedOrder.type === 'BUY' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {selectedOrder.type} CONTRACT
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold font-mono ${
                        selectedOrder.status === 'Completed'
                          ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
                          : selectedOrder.status === 'Open'
                          ? 'bg-[#F7EFE4] text-[#8C5120] border border-[#E5D7C5]'
                          : 'bg-[#FFEBEE] text-[#D32F2F] border border-[#FFCDD2]'
                      }`}
                    >
                      {selectedOrder.status}
                    </span>
                  </div>

                  {/* REJECTION REASON BANNER */}
                  {selectedOrder.rejectionReason && (
                    <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-3 text-xs font-mono text-[#DC2626] space-y-1">
                      <span className="font-bold block uppercase tracking-wider text-[10px]">Rejection Reason:</span>
                      <p className="font-medium leading-relaxed">{selectedOrder.rejectionReason}</p>
                    </div>
                  )}

                  {/* BREAKDOWN GRID */}
                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                      <span className="text-[10px] text-[#8C7A6B] block uppercase">Quantity</span>
                      <span className="font-black text-sm text-[#1F1915]">{selectedOrder.quantity} {selectedOrder.unit}</span>
                    </div>

                    <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                      <span className="text-[10px] text-[#8C7A6B] block uppercase">Price / {selectedOrder.unit}</span>
                      <span className="font-black text-sm text-[#1F1915]">
                        ₹{(selectedOrder.pricePerUnit ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                      <span className="text-[10px] text-[#8C7A6B] block uppercase">Gross Value</span>
                      <span className="font-bold text-[#1F1915]">
                        ₹{(selectedOrder.grossValue ?? (selectedOrder.totalValue ? selectedOrder.totalValue * 0.97 : 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                      <span className="text-[10px] text-[#8C7A6B] block uppercase">GST (3%)</span>
                      <span className="font-bold text-[#1F1915]">
                        ₹{(selectedOrder.gstAmount ?? (selectedOrder.totalValue ? selectedOrder.totalValue * 0.03 : 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                      <span className="text-[10px] text-[#8C7A6B] block uppercase">Exchange Charges</span>
                      <span className="font-bold text-[#1F1915]">
                        ₹{(selectedOrder.exchangeCharges ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="bg-[#FAF7F2] border border-[#E5D7C5] p-2.5 rounded-xl space-y-0.5">
                      <span className="text-[10px] text-[#8C5120] block uppercase font-bold">Total Amount</span>
                      <span className="font-black text-base text-[#1F1915]">
                        ₹{(selectedOrder.totalValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* METADATA */}
                  <div className="bg-[#FAF7F2] border border-[#F0E8DC] rounded-xl p-3 space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-[#8C7A6B]">Order Date:</span>
                      <span className="font-bold text-[#1F1915]">{selectedOrder.orderDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8C7A6B]">Execution Time:</span>
                      <span className="font-bold text-[#1F1915]">{selectedOrder.executionDate || 'Pending Matching'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8C7A6B]">Reference ID:</span>
                      <span className="font-bold text-[#8C5120]">{selectedOrder.referenceId}</span>
                    </div>
                  </div>

                  {/* ACTIONS BASED ON STATUS */}
                  <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-[#F0E8DC]">
                    {selectedOrder.status === 'Open' && (
                      <button
                        onClick={() => handleCancelOrder(selectedOrder.id)}
                        className="bg-[#FFEBEE] hover:bg-[#FFCDD2] text-[#D32F2F] border border-[#FFCDD2] font-black text-xs px-4 py-2 rounded-xl transition-all shadow-2xs"
                      >
                        Cancel Order
                      </button>
                    )}

                    {selectedOrder.status === 'Completed' && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedOrder(null);
                            openMetalDetail(selectedOrder.metalId);
                          }}
                          className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3.5 py-2 rounded-xl border border-[#E5D7C5] flex items-center gap-1.5 transition-all shadow-2xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#B87333]" />
                          <span>View Market</span>
                        </button>

                        <button
                          onClick={() => setShowReceipt(true)}
                          className="bg-[#8C5120] hover:bg-[#724018] text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-2xs"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View Receipt</span>
                        </button>
                      </>
                    )}

                    {selectedOrder.status === 'Cancelled' && (
                      <button
                        onClick={() => setSelectedOrder(null)}
                        className="bg-[#FAF7F2] hover:bg-[#F0E8DC] text-[#1F1915] font-bold text-xs px-4 py-2 rounded-xl border border-[#E8E0D5]"
                      >
                        Close Details
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
