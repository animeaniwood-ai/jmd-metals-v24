import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import {
  Bell,
  BellRing,
  PlusCircle,
  Trash2,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Sliders,
  Filter,
  Search,
  Zap,
  Clock,
  Layers,
  X,
  RefreshCw,
  Sparkles,
  Info
} from 'lucide-react';
import { PriceAlert } from '../../types';

export const AlertsView: React.FC = () => {
  const {
    metals,
    priceAlerts,
    addPriceAlert,
    deletePriceAlert,
    setSelectedMetalId,
    setActiveTab,
    addToast,
    userProfile
  } = useMetal();

  // Create Alert Form State
  const [isCreatingAlert, setIsCreatingAlert] = useState(false);
  const [selectedMetalIdForAlert, setSelectedMetalIdForAlert] = useState<string>(metals[0]?.id || 'copper');
  const [condition, setCondition] = useState<'ABOVE' | 'BELOW'>('ABOVE');
  const [targetPriceInput, setTargetPriceInput] = useState<string>(
    (metals[0]?.price ? Math.round(metals[0].price * 1.05) : 800).toString()
  );

  // Filter State
  const [activeFilterTab, setActiveFilterTab] = useState<'ALL' | 'ACTIVE' | 'TRIGGERED' | 'SYSTEM'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample Historical / System Triggers
  const [systemAlerts, setSystemAlerts] = useState([
    {
      id: 'sys-1',
      title: 'Copper Spot Price Threshold Reached',
      description: 'Copper spot price crossed target ₹785.00/kg (Triggered at ₹788.50/kg)',
      time: '12 mins ago',
      type: 'PRICE_TRIGGER',
      severity: 'HIGH',
      read: false
    },
    {
      id: 'sys-[#JMD-10482]',
      title: 'Order Executed: BUY 100 kg Copper',
      description: 'Order #JMD-10482 successfully filled at ₹780.00/kg. Total ₹78,000.00',
      time: '45 mins ago',
      type: 'ORDER_EXECUTION',
      severity: 'NORMAL',
      read: true
    },
    {
      id: 'sys-2',
      title: 'Margin Coverage Normal',
      description: 'Daily mark-to-market margin check completed. Account leverage at 32.4% (Healthy)',
      time: '3 hours ago',
      type: 'MARGIN',
      severity: 'LOW',
      read: true
    },
    {
      id: 'sys-3',
      title: 'Vault Delivery Receipt Issued',
      description: 'Simulated deposit certificate #VLT-8810 generated for Vault Demonstration',
      time: '1 day ago',
      type: 'VAULT',
      severity: 'NORMAL',
      read: true
    }
  ]);

  const selectedMetalObj = metals.find((m) => m.id === selectedMetalIdForAlert) || metals[0];

  const handleSelectMetalChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const metalId = e.target.value;
    setSelectedMetalIdForAlert(metalId);
    const m = metals.find((item) => item.id === metalId);
    if (m) {
      const basePrice = m.price ?? 100;
      const defaultTarget = condition === 'ABOVE' ? Math.round(basePrice * 1.05) : Math.round(basePrice * 0.95);
      setTargetPriceInput(defaultTarget.toString());
    }
  };

  const handleConditionChange = (newCondition: 'ABOVE' | 'BELOW') => {
    setCondition(newCondition);
    if (selectedMetalObj) {
      const basePrice = selectedMetalObj.price ?? 100;
      const defaultTarget = newCondition === 'ABOVE' ? Math.round(basePrice * 1.05) : Math.round(basePrice * 0.95);
      setTargetPriceInput(defaultTarget.toString());
    }
  };

  const handleApplyPresetPercentage = (pct: number) => {
    if (!selectedMetalObj) return;
    const basePrice = selectedMetalObj.price ?? 100;
    const calc = Math.round(basePrice * (1 + pct / 100));
    setTargetPriceInput(calc.toString());
  };

  const handleCreateAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(targetPriceInput);
    if (!priceNum || priceNum <= 0) {
      addToast('alert', 'Invalid Price', 'Please enter a valid target price threshold.');
      return;
    }

    addPriceAlert(selectedMetalIdForAlert, priceNum, condition);
    setIsCreatingAlert(false);
  };

  const handleTestNotification = () => {
    addToast('info', 'Test Alert Triggered', 'SMS & In-App push notification dispatched to registered device.');
  };

  const filteredAlerts = priceAlerts.filter((a) => {
    const matchesSearch =
      a.metalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.symbol.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeFilterTab === 'ACTIVE') return matchesSearch && a.active;
    if (activeFilterTab === 'TRIGGERED') return matchesSearch && !a.active;
    return matchesSearch;
  });

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300 pb-20 sm:pb-0 font-sans">
      {/* 1. TOP LIVE MARKET TICKER HEADER */}
      <MarketTicker />

      {/* 2. MAIN LAYOUT: SIDEBAR + ALERTS WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Right Alerts Workspace Area */}
        <div className="flex-1 w-full min-w-0 space-y-4">
          
          {/* HERO BANNER CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F4EFE6] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D5] text-[#B87333] flex items-center justify-center shadow-2xs">
                  <BellRing className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-black text-[#1F1915] font-sans tracking-tight">
                    ALERT & TRIGGER CENTER
                  </h1>
                  <p className="text-xs text-[#7A6A5C] font-mono mt-0.5">
                    Real-time spot price thresholds, order execution alerts, and risk warnings
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={handleTestNotification}
                  className="px-3 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F5ECE0] border border-[#E5D7C5] text-xs font-bold text-[#8C5120] transition-colors flex items-center gap-1.5"
                  title="Dispatch Test Notification"
                >
                  <Zap className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>Test Notification</span>
                </button>

                <button
                  onClick={() => setIsCreatingAlert(!isCreatingAlert)}
                  className="px-3.5 py-2 rounded-xl bg-[#B87333] hover:bg-[#8C5120] text-white text-xs font-black transition-colors shadow-2xs flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{isCreatingAlert ? 'Close Form' : 'Set Price Alert'}</span>
                </button>
              </div>
            </div>

            {/* QUICK METRICS BAR */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Active Price Triggers
                </span>
                <span className="text-base font-black text-[#1F1915]">
                  {priceAlerts.filter((a) => a.active).length} Configured
                </span>
              </div>

              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Triggered Today
                </span>
                <span className="text-base font-black text-[#B87333]">
                  1 Price Alert
                </span>
              </div>

              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Margin Risk Coverage
                </span>
                <span className="text-xs font-black text-[#2E7D32]">
                  Normal / 32.4% Used
                </span>
              </div>

              <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D5]">
                <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
                  Notification Channels
                </span>
                <span className="text-xs font-bold text-[#5C4E43]">
                  SMS & In-App Active
                </span>
              </div>
            </div>
          </div>

          {/* CREATE PRICE ALERT FORM INLINE CARD */}
          {isCreatingAlert && (
            <div className="bg-white border-2 border-[#B87333] rounded-2xl p-5 shadow-md space-y-4 transition-all">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <PlusCircle className="w-4 h-4 text-[#B87333]" />
                  Configure New Price Trigger
                </h2>
                <button
                  onClick={() => setIsCreatingAlert(false)}
                  className="text-[#8C7A6B] hover:text-[#1F1915]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateAlertSubmit} className="space-y-4 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Select Metal */}
                  <div>
                    <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                      Select Target Metal
                    </label>
                    <select
                      value={selectedMetalIdForAlert}
                      onChange={handleSelectMetalChange}
                      className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-bold text-[#1F1915] focus:outline-none"
                    >
                      {metals.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.symbol}) - {m.price != null ? `₹${m.price.toLocaleString('en-IN')}/${m.unit}` : 'Price N/A'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select Condition */}
                  <div>
                    <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                      Trigger Condition
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleConditionChange('ABOVE')}
                        className={`flex-1 py-2 rounded-xl font-black text-xs border transition-colors flex items-center justify-center gap-1 ${
                          condition === 'ABOVE'
                            ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                            : 'bg-white text-[#5C4E43] border-[#E5D7C5]'
                        }`}
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        ABOVE (≥)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConditionChange('BELOW')}
                        className={`flex-1 py-2 rounded-xl font-black text-xs border transition-colors flex items-center justify-center gap-1 ${
                          condition === 'BELOW'
                            ? 'bg-[#C62828] text-white border-[#C62828]'
                            : 'bg-white text-[#5C4E43] border-[#E5D7C5]'
                        }`}
                      >
                        <TrendingDown className="w-3.5 h-3.5" />
                        BELOW (≤)
                      </button>
                    </div>
                  </div>

                  {/* Target Price */}
                  <div>
                    <label className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block mb-1">
                      Target Threshold Price (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={targetPriceInput}
                      onChange={(e) => setTargetPriceInput(e.target.value)}
                      placeholder="e.g. 800"
                      className="w-full bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl px-3 py-2 font-black text-[#1F1915] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Percentage Presets & Current Price Info */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5]">
                  <div className="text-[11px] text-[#5C4E43]">
                    Current Live Price:{' '}
                    <strong className="text-[#1F1915]">
                      {selectedMetalObj?.price != null ? `₹${selectedMetalObj.price.toLocaleString('en-IN')}/${selectedMetalObj.unit}` : 'Price N/A'}
                    </strong>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase mr-1">
                      Quick Adjust:
                    </span>
                    {[-5, -2, 2, 5, 10].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handleApplyPresetPercentage(pct)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E5D7C5] hover:border-[#B87333] text-[10px] font-bold text-[#8C5120] transition-colors"
                      >
                        {pct > 0 ? `+${pct}%` : `${pct}%`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsCreatingAlert(false)}
                    className="px-4 py-2 rounded-xl bg-white border border-[#E5D7C5] text-[#5C4E43] font-bold text-xs hover:bg-[#FAF7F2]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#B87333] hover:bg-[#8C5120] text-white font-extrabold text-xs transition-colors shadow-2xs"
                  >
                    SAVE PRICE ALERT
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* FILTER & SEARCH BAR */}
          <div className="bg-white border border-[#E8E0D5] p-2 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {[
                { id: 'ALL', label: 'All Triggers & Logs' },
                { id: 'ACTIVE', label: 'Active Price Alerts' },
                { id: 'TRIGGERED', label: 'Triggered Log' },
                { id: 'SYSTEM', label: 'System Risk' },
              ].map((tab) => {
                const isActive = activeFilterTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilterTab(tab.id as any)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#B87333] text-white shadow-2xs font-extrabold'
                        : 'text-[#5C4E43] hover:bg-[#FAF6F0] hover:text-[#1F1915]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7A6B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search metal or alert..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#FAF7F2] border border-[#E3DACD] focus:border-[#B87333] rounded-xl text-xs font-mono font-medium text-[#1F1915] focus:outline-none"
              />
            </div>
          </div>

          {/* CONFIGURED PRICE ALERTS LIST */}
          {(activeFilterTab === 'ALL' || activeFilterTab === 'ACTIVE' || activeFilterTab === 'TRIGGERED') && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#B87333]" />
                  Configured Price Triggers ({filteredAlerts.length})
                </h2>

                <span className="text-[10px] text-[#8C7A6B]">
                  Real-time monitoring via SEBI feed
                </span>
              </div>

              {filteredAlerts.length === 0 ? (
                <div className="py-8 text-center text-[#8C7A6B] space-y-2">
                  <Bell className="w-8 h-8 mx-auto text-[#D5C8B8]" />
                  <p className="font-bold">No price alerts match your filter.</p>
                  <button
                    onClick={() => setIsCreatingAlert(true)}
                    className="text-xs font-black text-[#B87333] hover:underline"
                  >
                    + Create your first price alert
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredAlerts.map((alert) => {
                    const metal = metals.find((m) => m.id === alert.metalId);
                    const currentPrice = metal?.price != null ? metal.price : (metal?.dataType === 'UNAVAILABLE' ? null : alert.targetPrice);
                    const diffPct = currentPrice != null && currentPrice > 0 && alert.targetPrice != null
                      ? (((alert.targetPrice - currentPrice) / currentPrice) * 100).toFixed(2)
                      : '0.00';
                    const isAbove = alert.condition === 'ABOVE';

                    return (
                      <div
                        key={alert.id}
                        className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#C8B8A6] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                            isAbove
                              ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#2E7D32]'
                              : 'bg-[#FFEBEE] border-[#FFCDD2] text-[#C62828]'
                          }`}>
                            {isAbove ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <strong className="text-sm font-sans font-black text-[#1F1915]">
                                {alert.metalName} ({alert.symbol})
                              </strong>
                              <span className={`text-[9px] font-black px-1.5 py-0.2 rounded border ${
                                isAbove
                                  ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]'
                                  : 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]'
                              }`}>
                                {alert.condition} THRESHOLD
                              </span>
                            </div>

                            <div className="text-[11px] text-[#7A6A5C] mt-0.5">
                              Current:{' '}
                              <strong className="text-[#1F1915]">
                                {currentPrice != null ? `₹${currentPrice.toLocaleString('en-IN')}` : 'UNAVAILABLE'}
                              </strong>{' '}
                              • Target:{' '}
                              <strong className="text-[#B87333]">
                                {alert.targetPrice != null ? `₹${alert.targetPrice.toLocaleString('en-IN')}` : '—'}
                              </strong>{' '}
                              ({diffPct}% away)
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <button
                            onClick={() => {
                              setSelectedMetalId(alert.metalId);
                              setActiveTab('trade');
                            }}
                            className="px-3 py-1.5 bg-white border border-[#E5D7C5] hover:border-[#B87333] text-[#8C5120] font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                          >
                            <span>Trade Now</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              deletePriceAlert(alert.id);
                              addToast('info', 'Alert Deleted', `Removed target for ${alert.metalName}`);
                            }}
                            className="p-1.5 bg-white border border-[#E5D7C5] hover:bg-[#FFEBEE] hover:border-[#FFCDD2] text-[#C62828] rounded-lg transition-colors"
                            title="Delete Price Alert"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SYSTEM RISK & TRADE EXECUTION LOG */}
          {(activeFilterTab === 'ALL' || activeFilterTab === 'SYSTEM' || activeFilterTab === 'TRIGGERED') && (
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-3">
                <h2 className="text-sm font-black text-[#1F1915] font-sans uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#B87333]" />
                  System Risk, Orders & Trigger Activity Log
                </h2>

                <button
                  onClick={() => addToast('info', 'Logs Cleared', 'Alert history cleared.')}
                  className="text-[11px] text-[#8C5120] hover:underline font-bold"
                >
                  Clear History
                </button>
              </div>

              <div className="space-y-2.5">
                {systemAlerts.map((sys) => (
                  <div
                    key={sys.id}
                    className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 p-1.5 rounded-lg bg-white border border-[#E5D7C5] text-[#B87333]">
                        <Clock className="w-4 h-4" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-xs font-sans font-bold text-[#1F1915]">
                            {sys.title}
                          </strong>
                          <span className="text-[9px] font-bold text-[#8C7A6B] bg-white px-1.5 py-0.2 rounded border border-[#E5D7C5]">
                            {sys.time}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C4E43] mt-0.5 leading-relaxed">
                          {sys.description}
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] font-black text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded border border-[#C8E6C9] shrink-0">
                      DELIVERED
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
