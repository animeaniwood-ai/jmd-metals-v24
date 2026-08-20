import React, { useState } from 'react';
import { useMetal } from '../context/MetalContext';
import { ArrowUpRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const BuyModal: React.FC = () => {
  const { buyMetal, closeBuyModal, executeBuyOrder, walletBalance } = useMetal();

  const [buyMode, setBuyMode] = useState<'AMOUNT' | 'WEIGHT'>('AMOUNT');
  const [amountInput, setAmountInput] = useState('10000');
  const [weightInput, setWeightInput] = useState('10');

  if (!buyMetal) return null;

  const calculatedWeight = buyMode === 'AMOUNT'
    ? (parseFloat(amountInput) || 0) / buyMetal.price
    : parseFloat(weightInput) || 0;

  const calculatedAmount = buyMode === 'WEIGHT'
    ? (parseFloat(weightInput) || 0) * buyMetal.price
    : parseFloat(amountInput) || 0;

  const gst = calculatedAmount * 0.03;
  const exchangeFee = calculatedAmount * 0.001;
  const totalPayable = calculatedAmount + gst + exchangeFee;

  const handleConfirmBuy = (e: React.FormEvent) => {
    e.preventDefault();
    if (calculatedAmount <= 0) return;

    executeBuyOrder(
      buyMetal,
      Number((calculatedWeight || 0).toFixed(3)),
      buyMetal.unit,
      Number((totalPayable || 0).toFixed(2))
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm font-mono text-white">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-md bg-[#181412] border border-[#3D3128] rounded-2xl p-5 space-y-4 shadow-2xl"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-[#2E251F] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#2A2019] text-[#D9A066] font-mono font-black text-xs flex items-center justify-center border border-[#3E3026]">
                {buyMetal.symbol}
              </span>
              <div>
                <h3 className="font-bold text-xs text-white uppercase font-sans">Buy {buyMetal.name}</h3>
                <p className="text-[10px] text-[#8C7B70]">Spot: ₹{(buyMetal?.price ?? 0).toFixed(2)}/{buyMetal?.unit || ''}</p>
              </div>
            </div>
            <button onClick={closeBuyModal} className="p-1 rounded text-[#8C7B70] hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mode Selector */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#201A17] border border-[#2E251F] text-xs">
            <button
              type="button"
              onClick={() => setBuyMode('AMOUNT')}
              className={`py-1.5 rounded-lg font-bold transition-all ${
                buyMode === 'AMOUNT' ? 'bg-[#B87333] text-white' : 'text-[#8C7B70]'
              }`}
            >
              Amount (INR ₹)
            </button>
            <button
              type="button"
              onClick={() => setBuyMode('WEIGHT')}
              className={`py-1.5 rounded-lg font-bold transition-all ${
                buyMode === 'WEIGHT' ? 'bg-[#B87333] text-white' : 'text-[#8C7B70]'
              }`}
            >
              Weight ({buyMetal.unit})
            </button>
          </div>

          <form onSubmit={handleConfirmBuy} className="space-y-3">
            {buyMode === 'AMOUNT' ? (
              <div>
                <label className="text-[10px] text-[#8C7B70] uppercase font-bold block mb-1">
                  Investment Amount (₹)
                </label>
                <input
                  type="number"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full bg-[#201A17] border border-[#332A23] focus:border-[#B87333] rounded-xl px-3 py-2 text-sm font-black text-white focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label className="text-[10px] text-[#8C7B70] uppercase font-bold block mb-1">
                  Target Weight ({buyMetal.unit})
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full bg-[#201A17] border border-[#332A23] focus:border-[#B87333] rounded-xl px-3 py-2 text-sm font-black text-white focus:outline-none"
                />
              </div>
            )}

            {/* Calculations Card */}
            <div className="p-3 rounded-xl bg-[#201A17] border border-[#2E251F] text-[11px] space-y-1 text-[#A6988D]">
              <div className="flex justify-between">
                <span>Quantity Allotted:</span>
                <strong className="text-white">{(calculatedWeight || 0).toFixed(3)} {buyMetal?.unit || ''}s</strong>
              </div>
              <div className="flex justify-between">
                <span>GST (3%):</span>
                <span>₹{(gst || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Exchange Fee (0.1%):</span>
                <span>₹{(exchangeFee || 0).toFixed(2)}</span>
              </div>
              <div className="pt-1 border-t border-[#2E251F] flex justify-between font-black text-white text-xs">
                <span>Total Deducted:</span>
                <span className="text-[#D9A066]">₹{(totalPayable || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#8C7B70]">
              <span>Paper Balance: ₹{(walletBalance ?? 0).toLocaleString('en-IN')}</span>
              {walletBalance < totalPayable && (
                <span className="text-[#D32F2F] font-bold">Insufficient Paper Funds</span>
              )}
            </div>

            <button
              type="submit"
              disabled={walletBalance < totalPayable}
              className="w-full py-2.5 rounded-xl bg-[#388E3C] hover:bg-[#2E7D32] disabled:opacity-50 text-white font-black text-xs uppercase transition-all shadow-md flex items-center justify-center gap-2 font-mono"
            >
              Execute Paper Buy (Simulated)
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
