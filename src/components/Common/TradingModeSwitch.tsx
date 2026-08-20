import React, { useState } from 'react';
import { Shield, Zap, AlertTriangle, X, Lock } from 'lucide-react';
import { useMetal } from '../../context/MetalContext';

export const TradingModeSwitch: React.FC = () => {
  const {
    tradingMode,
    setTradingMode,
    executionStatus,
  } = useMetal();

  const [unavailableModalOpen, setUnavailableModalOpen] = useState(false);

  const handleToggle = () => {
    if (tradingMode === 'PAPER') {
      // In V1, Live execution is disabled by policy; inform user
      setUnavailableModalOpen(true);
    } else {
      setTradingMode('PAPER');
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggle}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-black transition-all cursor-pointer shadow-xs bg-[#E8F5E9] text-[#2E7D32] border-[#A5D6A7] hover:bg-[#C8E6C9]"
          title="Paper Trading Mode Active"
        >
          <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse" />
          <Shield className="w-3.5 h-3.5" />
          <span>PAPER TRADING</span>
        </button>

        <button
          type="button"
          onClick={() => setUnavailableModalOpen(true)}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FAF7F2] border border-[#E8E0D5] text-[#8C7A6B] hover:text-[#1F1915]"
        >
          <Lock className="w-3 h-3 text-[#8C7A6B]" />
          <span>Live Broker (Disabled)</span>
        </button>
      </div>

      {/* Modal when user attempts to access Live Trading */}
      {unavailableModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs font-sans">
          <div className="w-full max-w-md bg-[#FAF7F2] border border-[#E5D7C5] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-center text-[#D97706]">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setUnavailableModalOpen(false)}
                className="p-2 text-[#8C7A6B] hover:text-[#1F1915] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-left space-y-1">
              <h3 className="text-base font-black text-[#2A201A]">LIVE TRADING UNAVAILABLE</h3>
              <p className="text-xs text-[#7A6A5C] leading-relaxed">
                Real execution provider required.
              </p>
            </div>

            <div className="p-3.5 bg-white border border-[#E5D7C5] rounded-2xl space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#8C7A6B]">Live Status:</span>
                <span className="font-extrabold text-[#D97706]">DISABLED BY POLICY</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#8C7A6B]">Execution Bridge:</span>
                <span className="font-extrabold text-[#7A6A5C]">Provider Required</span>
              </div>
              <p className="text-[10px] text-[#7A6A5C] leading-tight pt-1 font-sans">
                JMD V1 is currently operating exclusively as a Paper Trading sandbox. Real broker execution credentials and live exchange clearing adapters are required for live market orders.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setUnavailableModalOpen(false)}
                className="w-full py-2.5 bg-[#8C5120] hover:bg-[#724018] text-white font-bold text-xs rounded-xl transition-all shadow-2xs font-mono"
              >
                Continue in Paper Trading Mode
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
