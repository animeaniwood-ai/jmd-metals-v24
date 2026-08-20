import React from 'react';
import { useMetal } from '../../context/MetalContext';

export const MarketTicker: React.FC = () => {
  const { metals, setSelectedMetalId, setActiveTab } = useMetal();

  return (
    <header className="w-full max-w-full bg-[#F5F0E8] border border-[#E8E0D5] rounded-2xl px-3.5 sm:px-4 py-2 sm:py-2.5 flex flex-col sm:flex-row lg:flex-nowrap items-start sm:items-center justify-between gap-2.5 sm:gap-4 shadow-xs overflow-hidden">
      {/* Brand Identity */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B87333] via-[#A05E28] to-[#6E3B14] p-0.5 shadow-sm flex items-center justify-center">
          <div className="w-full h-full rounded-[10px] bg-[#221812] flex items-center justify-center">
            <div className="flex items-center -space-x-1">
              <span className="w-3 h-3 rounded-full border-2 border-[#D9A066]" />
              <span className="w-3 h-3 rounded-full border-2 border-[#B87333]" />
            </div>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-base font-black tracking-tight text-[#1F1915] font-sans">JMD METALS</h1>
          </div>
          <p className="text-[10px] font-semibold text-[#8C7A6B] tracking-wide">
            Redefining Metals. Trusted Investments.
          </p>
        </div>
      </div>

      {/* Live Market Ticker Stream */}
      <div className="w-full min-w-0 max-w-full flex-1 flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar py-0.5 sm:py-1">
        {metals.map((m) => {
          const isUp = (m.change24h ?? 0) >= 0;
          return (
            <button
              key={m.id}
              onClick={() => {
                setSelectedMetalId(m.id);
                setActiveTab('detail');
              }}
              className="flex items-center gap-2 bg-[#FAF7F2] hover:bg-[#EFE7DC] border border-[#E8DFC8] px-3 py-1.5 rounded-xl transition-all shrink-0 group shadow-2xs"
            >
              <span className="font-extrabold text-xs text-[#2C221B] font-mono group-hover:text-[#B87333]">
                {m.name}
              </span>
              <span className="font-black text-xs text-[#1F1915] font-mono">
                {m.dataType === 'UNAVAILABLE' ? 'UNAVAILABLE' : (m?.price != null ? `₹${m.price.toFixed(2)}` : '—')}
              </span>
              <span
                className={`font-extrabold text-[11px] font-mono px-1.5 py-0.2 rounded-md ${
                  m.dataType === 'UNAVAILABLE'
                    ? 'text-gray-500 bg-gray-100'
                    : isUp
                    ? 'text-[#2E7D32] bg-[#E8F5E9]'
                    : 'text-[#C62828] bg-[#FFEBEE]'
                }`}
              >
                {m.dataType === 'UNAVAILABLE' ? 'UNAVAILABLE' : (m.change24h != null ? `${isUp ? '+' : ''}${m.change24h.toFixed(2)}%` : '—')}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
