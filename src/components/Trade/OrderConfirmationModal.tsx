import React from 'react';
import { MetalItem } from '../../types';
import { X, ShieldCheck, ArrowRight, AlertTriangle } from 'lucide-react';

interface OrderConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  metal: MetalItem;
  side: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT';
  quantity: number;
  pricePerUnit: number;
  availableBalance: number;
  holdingQuantity: number;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  metal,
  side,
  orderType,
  quantity,
  pricePerUnit,
  availableBalance,
  holdingQuantity,
}) => {
  if (!isOpen) return null;

  const isBuy = side === 'BUY';
  const grossValue = quantity * pricePerUnit;
  const gstAmount = grossValue * 0.03;
  const exchangeCharges = 150;
  const netTotal = isBuy ? grossValue + gstAmount + exchangeCharges : grossValue - gstAmount - exchangeCharges;

  const isInsufficientFunds = isBuy && availableBalance < netTotal;
  const isInsufficientHoldings = !isBuy && holdingQuantity < quantity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
      <div className="w-full max-w-md bg-white border border-[#E8E0D5] rounded-2xl p-5 shadow-2xl space-y-4 text-[#1F1915] animate-in fade-in zoom-in-95 duration-150">
        
        {/* HEADER */}
        <div className="flex items-center justify-between pb-3 border-b border-[#F4EFE6]">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-black font-mono uppercase ${
              isBuy ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]' : 'bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]'
            }`}>
              CONFIRM PAPER {side}
            </span>
            <span className="text-xs font-bold text-[#7A6A5C] font-mono">#{orderType} SIMULATED</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#8C7A6B] hover:text-[#1F1915] hover:bg-[#FAF7F2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* METAL DETAILS */}
        <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-3.5 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7EFE4] border border-[#E5D7C5] flex items-center justify-center text-[#8C5120] font-mono font-black text-sm shrink-0">
            {metal.symbol}
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-[#1F1915] font-sans">
              {metal.name}
            </h4>
            <p className="text-xs text-[#7A6A5C] font-medium font-sans">
              {metal.purity} • Simulated Paper Trading Contract
            </p>
          </div>
        </div>

        {/* ORDER SUMMARY BREAKDOWN */}
        <div className="space-y-2 font-mono text-xs bg-[#FAF7F2] p-3.5 rounded-xl border border-[#E8E0D5]">
          <div className="flex justify-between py-1 border-b border-[#F0E8DC]">
            <span className="text-[#8C7A6B]">Quantity</span>
            <span className="font-bold text-[#1F1915]">{(quantity ?? 0).toLocaleString('en-IN')} {metal.unit}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-[#F0E8DC]">
            <span className="text-[#8C7A6B]">{orderType === 'LIMIT' ? 'Limit Price' : 'Market Execution Rate'}</span>
            <span className="font-bold text-[#1F1915]">₹{(pricePerUnit ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}/{metal.unit}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-[#F0E8DC]">
            <span className="text-[#8C7A6B]">Gross Order Value</span>
            <span className="font-bold text-[#1F1915]">₹{(grossValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-[#F0E8DC]">
            <span className="text-[#8C7A6B]">Applicable GST (3%)</span>
            <span className="font-bold text-[#1F1915]">₹{(gstAmount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="flex justify-between py-1 border-b border-[#F0E8DC]">
            <span className="text-[#8C7A6B]">Exchange & Clearing Charges</span>
            <span className="font-bold text-[#1F1915]">₹{(exchangeCharges ?? 0).toFixed(2)}</span>
          </div>

          <div className="flex justify-between py-1.5 pt-2 text-sm font-black border-t border-[#E5D7C5]">
            <span className="text-[#1F1915]">Paper Settlement Total</span>
            <span className={isBuy ? 'text-[#8C5120]' : 'text-[#C62828]'}>
              ₹{(netTotal ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* ACCOUNT STATE CHECK */}
        <div className="text-xs font-mono text-[#7A6A5C] flex items-center justify-between px-1">
          {isBuy ? (
            <>
              <span>Simulated Available Funds:</span>
              <span className={`font-bold ${isInsufficientFunds ? 'text-[#C62828]' : 'text-[#2E7D32]'}`}>
                ₹{(availableBalance ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </>
          ) : (
            <>
              <span>Available Paper Holdings:</span>
              <span className={`font-bold ${isInsufficientHoldings ? 'text-[#C62828]' : 'text-[#2E7D32]'}`}>
                {holdingQuantity ?? 0} {metal.unit}
              </span>
            </>
          )}
        </div>

        {(isInsufficientFunds || isInsufficientHoldings) && (
          <div className="bg-[#FFEBEE] border border-[#FFCDD2] p-2.5 rounded-xl flex items-center gap-2 text-xs text-[#C62828] font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#C62828]" />
            <span>
              {isInsufficientFunds
                ? 'Insufficient simulated funds to cover order and charges.'
                : 'Insufficient paper metal holding in portfolio to execute sale.'}
            </span>
          </div>
        )}

        {/* SECURITY ACKNOWLEDGEMENT */}
        <div className="flex items-center gap-1.5 text-[11px] text-[#8C7A6B] font-sans">
          <ShieldCheck className="w-4 h-4 text-[#2E7D32] shrink-0" />
          <span>Paper trading simulation via JMD Sandbox Engine.</span>
        </div>

        {/* ACTION BUTTONS */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            onClick={onClose}
            className="w-full py-2.5 px-3 rounded-xl bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-extrabold text-xs transition-colors border border-[#E5D7C5]"
          >
            Cancel
          </button>

          <button
            disabled={isInsufficientFunds || isInsufficientHoldings}
            onClick={onConfirm}
            className={`w-full py-2.5 px-3 rounded-xl font-black text-xs text-white transition-all shadow-xs flex items-center justify-center gap-1.5 ${
              isInsufficientFunds || isInsufficientHoldings
                ? 'bg-gray-300 cursor-not-allowed opacity-60'
                : isBuy
                ? 'bg-[#2E7D32] hover:bg-[#1B5E20]'
                : 'bg-[#C62828] hover:bg-[#B71C1C]'
            }`}
          >
            <span>Confirm Paper {side}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
