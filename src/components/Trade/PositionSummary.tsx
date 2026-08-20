import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MetalItem } from '../../types';
import { ArrowUpRight, ArrowDownRight, Wallet, ArrowRight, XCircle, AlertTriangle } from 'lucide-react';

interface PositionSummaryProps {
  metal: MetalItem;
  isDark?: boolean;
}

export const PositionSummary: React.FC<PositionSummaryProps> = ({ metal }) => {
  const { holdings, setActiveTab, closePosition } = useMetal();
  const [showCloseModal, setShowCloseModal] = useState(false);

  const userHolding = holdings.find((h) => h.metalId === metal.id);
  const hasPosition = Boolean(userHolding && userHolding.quantity > 0);

  const quantity = hasPosition ? userHolding!.quantity : 0;
  const avgPrice = hasPosition ? userHolding!.avgBuyPrice : 0;
  const isUnavailable = metal.dataType === 'UNAVAILABLE' || metal.price == null;
  const currentPrice = metal.price ?? 0;
  const currentValue = hasPosition && !isUnavailable ? quantity * currentPrice : 0;
  const totalInvested = hasPosition ? userHolding!.totalInvested : 0;
  const pnl = hasPosition && !isUnavailable ? currentValue - totalInvested : 0;
  const pnlPercent = hasPosition && !isUnavailable && totalInvested > 0 ? (pnl / totalInvested) * 100 : 0;
  const isUp = pnl >= 0;

  const handleConfirmClose = () => {
    setShowCloseModal(false);
    closePosition(metal.id);
  };

  return (
    <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl p-3 sm:p-4 text-[#111111] space-y-3 font-sans">
      {/* HEADER BAR */}
      <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-2.5">
        <div className="flex items-center gap-2">
          <Wallet className="w-4 h-4 text-[#B87333]" />
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider font-mono text-[#111111]">
              YOUR POSITION — {metal.name}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasPosition && (
            <button
              onClick={() => setShowCloseModal(true)}
              disabled={isUnavailable}
              className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
                isUnavailable
                  ? 'bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed'
                  : 'bg-[#FFEBEE] border-[#FFCDD2] text-[#C62828] hover:bg-[#FFCDD2]'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Close Position</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('portfolio')}
            className="text-xs font-extrabold text-[#8C5120] hover:text-[#703D16] flex items-center gap-1 transition-colors ml-1"
          >
            <span>Portfolio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!hasPosition ? (
        <div className="py-4 text-center bg-white rounded-lg border border-[#E5D7C5] p-4 space-y-1">
          <p className="text-xs font-bold text-[#6F665D]">
            No open position for {metal.name} ({metal.symbol}).
          </p>
          <p className="text-[11px] text-[#8C7A6B]">
            Use the Order Panel on the right to simulate buying or placing a limit order.
          </p>
        </div>
      ) : (
        /* METRICS GRID */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono text-xs">
          {/* HOLDING */}
          <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
            <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
              Holding Qty
            </span>
            <span className="text-sm font-black text-[#111111]">
              {(quantity ?? 0).toLocaleString('en-IN')} <span className="text-xs font-normal text-[#6F665D]">{metal.unit}</span>
            </span>
          </div>

          {/* AVERAGE PRICE */}
          <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
            <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
              Avg Buy Price
            </span>
            <span className="text-sm font-black text-[#111111]">
              ₹{(avgPrice ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<span className="text-[10px] font-normal text-[#6F665D]">/{metal.unit}</span>
            </span>
          </div>

          {/* CURRENT PRICE */}
          <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
            <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
              Market Spot
            </span>
            <span className="text-sm font-black text-[#111111]">
              {isUnavailable ? 'UNAVAILABLE' : `₹${currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/${metal.unit}`}
            </span>
          </div>

          {/* POSITION VALUE */}
          <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
            <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
              Market Value
            </span>
            <span className="text-sm font-black text-[#111111]">
              {isUnavailable ? '—' : `₹${currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </span>
          </div>

          {/* UNREALIZED P&L */}
          <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
            <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
              Unrealized P&L
            </span>
            <div className={`flex items-center gap-1 text-sm font-black ${isUnavailable ? 'text-[#8C7A6B]' : isUp ? 'text-[#198754]' : 'text-[#DC3545]'}`}>
              {!isUnavailable && (isUp ? <ArrowUpRight className="w-3.5 h-3.5 shrink-0" /> : <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />)}
              <span>{isUnavailable ? '—' : `${isUp ? '+' : ''}₹${Math.abs(pnl).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</span>
            </div>
          </div>

          {/* P&L % */}
          <div className="bg-white p-2.5 rounded-lg border border-[#E5D7C5]">
            <span className="text-[10px] font-extrabold text-[#8C7A6B] uppercase block">
              P&L Return
            </span>
            <span className={`text-sm font-black ${isUnavailable ? 'text-[#8C7A6B]' : isUp ? 'text-[#198754]' : 'text-[#DC3545]'}`}>
              {isUnavailable ? '—' : `${isUp ? '+' : ''}${pnlPercent.toFixed(2)}%`}
            </span>
          </div>
        </div>
      )}

      {/* CLOSE POSITION CONFIRMATION DIALOG */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-2xl p-5 max-w-md w-full shadow-2xl border border-[#E8E0D5] space-y-4">
            <div className="flex items-center gap-3 border-b border-[#F4EFE6] pb-3 text-[#C62828]">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-sm font-black uppercase font-mono text-[#111111]">
                Confirm Liquidate Position
              </h3>
            </div>

            <div className="text-xs space-y-2 text-[#5C4E43]">
              <p>
                Are you sure you want to market-liquidate your entire holding of <strong>{quantity} {metal.unit}</strong> of <strong>{metal.name}</strong>?
              </p>
              <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8E0D5] font-mono space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span>Current Spot Price:</span>
                  <span className="font-bold text-[#111111]">₹{currentPrice.toFixed(2)}/{metal.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Net Value:</span>
                  <span className="font-bold text-[#111111]">₹{currentValue.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E8E0D5] pt-1">
                  <span>Unrealized P&L:</span>
                  <span className={`font-black ${isUp ? 'text-[#198754]' : 'text-[#DC3545]'}`}>
                    {isUp ? '+' : ''}₹{pnl.toFixed(2)} ({pnlPercent.toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowCloseModal(false)}
                className="flex-1 py-2 rounded-xl border border-[#E8E0D5] font-bold text-xs text-[#5C4E43] hover:bg-[#FAF7F2]"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmClose}
                className="flex-1 py-2 rounded-xl bg-[#C62828] hover:bg-[#B71C1C] text-white font-bold text-xs shadow-xs"
              >
                Confirm Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

