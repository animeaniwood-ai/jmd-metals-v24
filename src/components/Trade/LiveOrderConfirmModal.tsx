import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertTriangle, ShieldCheck, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';

export interface LiveOrderConfirmProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  orderParams: {
    symbol: string;
    instrumentName: string;
    side: 'BUY' | 'SELL';
    orderType: 'MARKET' | 'LIMIT';
    quantity: number;
    unit: string;
    price: number;
    grossValue: number;
    gstAmount: number;
    exchangeCharges: number;
    totalValue: number;
    brokerName: string;
  } | null;
  loading?: boolean;
}

export const LiveOrderConfirmModal: React.FC<LiveOrderConfirmProps> = ({
  isOpen,
  onClose,
  onConfirm,
  orderParams,
  loading = false,
}) => {
  if (!isOpen || !orderParams) return null;

  const isBuy = orderParams.side === 'BUY';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-lg bg-[#FAF7F2] border border-[#E5D7C5] rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 bg-gradient-to-br from-[#2A201A] to-[#1F1713] text-white relative">
            <button
              onClick={onClose}
              disabled={loading}
              className="absolute top-4 right-4 p-2 text-[#C8BCAC] hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-[#D97706] flex items-center justify-center text-white font-black text-sm shadow-md">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-base font-black tracking-tight">LIVE Order Confirmation</h3>
                <p className="text-[11px] text-[#FCD34D] font-medium">Authoritative Broker Routing</p>
              </div>
            </div>

            <p className="text-xs text-[#C8BCAC] mt-1 leading-relaxed">
              You are submitting a live order to the exchange via <strong className="text-white">{orderParams.brokerName}</strong>.
            </p>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            <div className="p-4 bg-white border border-[#E5D7C5] rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-[#E5D7C5] pb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-black uppercase ${
                      isBuy ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'
                    }`}
                  >
                    {orderParams.side} {orderParams.orderType}
                  </span>
                  <span className="font-bold text-sm text-[#2A201A]">
                    {orderParams.instrumentName} ({orderParams.symbol})
                  </span>
                </div>
                <span className="font-mono font-bold text-sm text-[#2A201A]">
                  {orderParams.quantity} {orderParams.unit}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#5C4E43]">
                  <span>Execution Price:</span>
                  <span className="font-mono font-bold text-[#2A201A]">
                    ₹{orderParams.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })} / {orderParams.unit}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#5C4E43]">
                  <span>Gross Value:</span>
                  <span className="font-mono text-[#2A201A]">
                    ₹{orderParams.grossValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#5C4E43]">
                  <span>Statutory GST (3%):</span>
                  <span className="font-mono text-[#2A201A]">
                    ₹{orderParams.gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[#5C4E43]">
                  <span>Exchange & Regulatory Fees:</span>
                  <span className="font-mono text-[#2A201A]">
                    ₹{orderParams.exchangeCharges.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="pt-2 border-t border-[#E5D7C5] flex items-center justify-between font-bold text-sm text-[#2A201A]">
                  <span>Total Capital Commitment:</span>
                  <span className="font-mono text-[#B87333]">
                    ₹{orderParams.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            {/* Compliance Warning */}
            <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl flex items-start gap-2 text-[#92400E] text-[11px]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-snug">
                This order is irrevocable once filled by the broker. If credentials are not validated, the provider adapter will safely reject this submission.
              </p>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-5 bg-white border-t border-[#E5D7C5] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 bg-[#F3EDE2] hover:bg-[#EAE0D0] text-[#5C4E43] font-bold text-xs rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#B45309] hover:to-[#92400E] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Submitting to Broker...' : 'Authorize & Submit Order'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
