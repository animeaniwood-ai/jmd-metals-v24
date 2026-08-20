import React, { useState } from 'react';
import { useMetal } from '../context/MetalContext';
import { ArrowUpRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const SellModal: React.FC = () => {
  const { sellMetal, closeSellModal, executeSellOrder, holdings, getAvailableHoldingQty } = useMetal();

  const holding = holdings.find((h) => h.metalId === sellMetal?.id);
  const availableQty = sellMetal ? getAvailableHoldingQty(sellMetal.id) : 0;
  const [sellQuantity, setSellQuantity] = useState(availableQty > 0 ? (availableQty / 2).toString() : '1');

  if (!sellMetal || !holding) return null;

  const qtyToSell = parseFloat(sellQuantity) || 0;
  const totalPayout = qtyToSell * (sellMetal.price ?? 0);

  const handleConfirmSell = (e: React.FormEvent) => {
    e.preventDefault();
    if (qtyToSell <= 0 || qtyToSell > availableQty) return;

    executeSellOrder(
      sellMetal,
      Number((qtyToSell || 0).toFixed(3)),
      sellMetal.unit,
      Number((totalPayout || 0).toFixed(2))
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
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#2E251F] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#2A2019] text-[#D32F2F] font-mono font-black text-xs flex items-center justify-center border border-[#3E3026]">
                {sellMetal.symbol}
              </span>
              <div>
                <h3 className="font-bold text-xs text-white uppercase font-sans">Sell {sellMetal.name}</h3>
                <p className="text-[10px] text-[#8C7B70]">Spot Rate: {sellMetal?.price != null ? `₹${sellMetal.price.toFixed(2)}/${sellMetal.unit}` : 'N/A'}</p>
              </div>
            </div>
            <button onClick={closeSellModal} className="p-1 rounded text-[#8C7B70] hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleConfirmSell} className="space-y-3">
            <div>
              <div className="flex justify-between text-[10px] text-[#8C7B70] uppercase font-bold mb-1">
                <span>Quantity to Sell ({sellMetal.unit})</span>
                <span>Available: {availableQty} {sellMetal.unit}</span>
              </div>
              <input
                type="number"
                step="0.01"
                value={sellQuantity}
                onChange={(e) => setSellQuantity(e.target.value)}
                className="w-full bg-[#201A17] border border-[#332A23] focus:border-[#D32F2F] rounded-xl px-3 py-2 text-sm font-black text-white focus:outline-none"
              />

              {/* Percentage Presets */}
              <div className="grid grid-cols-4 gap-1.5 mt-2">
                {[0.25, 0.5, 0.75, 1].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setSellQuantity((availableQty * pct).toFixed(3))}
                    className="py-1 rounded bg-[#241D18] hover:bg-[#2E241E] text-[10px] font-bold text-[#D9A066] border border-[#332B24]"
                  >
                    {pct * 100}%
                  </button>
                ))}
              </div>
            </div>

            {/* Calculations */}
            <div className="p-3 rounded-xl bg-[#201A17] border border-[#2E251F] text-[11px] space-y-1 text-[#A6988D]">
              <div className="flex justify-between">
                <span>Avg Buy Price:</span>
                <span className="text-white">₹{holding?.avgBuyPrice ?? 0}/{sellMetal?.unit || ''}</span>
              </div>
              <div className="flex justify-between">
                <span>Spot Sale Price:</span>
                <span className="text-white">₹{sellMetal?.price ?? 0}/{sellMetal?.unit || ''}</span>
              </div>
              <div className="pt-1 border-t border-[#2E251F] flex justify-between font-black text-white text-xs">
                <span>Escrow Credit:</span>
                <span className="text-[#388E3C]">₹{(totalPayout || 0).toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={qtyToSell <= 0 || qtyToSell > availableQty}
              className="w-full py-2.5 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] disabled:opacity-50 text-white font-black text-xs uppercase transition-all shadow-md flex items-center justify-center gap-2"
            >
              Execute Spot Sale
              <ArrowUpRight className="w-4 h-4 rotate-90" />
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
