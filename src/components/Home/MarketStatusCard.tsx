import React from 'react';
import { useMetal } from '../../context/MetalContext';
import { useMarketFeed } from '../../hooks/useMarketFeed';
import { ArrowRight, Wifi, AlertCircle } from 'lucide-react';

export const MarketStatusCard: React.FC = () => {
  const { setActiveTab, selectedMetalObj } = useMetal();
  const { feedStatus, provider, transport, lastTick, connection } = useMarketFeed();

  const isLive = feedStatus === 'LIVE';
  const isDelayed = feedStatus === 'DELAYED';
  const isClosed = feedStatus === 'CLOSED';
  const isDisconnected = feedStatus === 'DISCONNECTED';

  return (
    <div className="bg-white border border-[#EBE4D8] rounded-2xl p-4 space-y-4 shadow-2xs flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#F0E8DC]">
          <h3 className="text-sm font-black text-[#1F1915] font-sans">
            Market Status
          </h3>
          <span className={`px-2 py-0.5 rounded-full font-black text-[11px] font-mono ${
            isLive
              ? 'bg-[#E8F5E9] text-[#2E7D32]'
              : isDelayed
              ? 'bg-[#FEF3C7] text-[#D97706]'
              : isClosed
              ? 'bg-[#F3F4F6] text-[#6B7280]'
              : 'bg-[#FEE2E2] text-[#DC2626]'
          }`}>
            {feedStatus}
          </span>
        </div>

        {/* Status Rows */}
        <div className="space-y-2 font-mono text-xs">
          <div className="flex justify-between items-center py-1">
            <span className="font-extrabold text-[#2C221B]">Provider</span>
            <span className="font-bold text-[#8C5120] text-[11px]">
              {provider}
            </span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="font-extrabold text-[#2C221B]">Transport</span>
            <span className="font-bold text-[#5C4838] text-[11px] flex items-center gap-1">
              {transport}
            </span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="font-extrabold text-[#2C221B]">Last update</span>
            <span className="font-bold text-[#5C4838] text-[11px]">
              {lastTick || '—'}
            </span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="font-extrabold text-[#2C221B]">Connection</span>
            <span className={`font-extrabold text-[11px] ${
              connection === 'Connected'
                ? 'text-[#2E7D32]'
                : connection === 'Connecting'
                ? 'text-[#D97706]'
                : 'text-[#DC2626]'
            }`}>
              {connection}
            </span>
          </div>
        </div>

        {/* Transport / Feed Banner */}
        <div className={`p-2.5 rounded-xl border flex items-center gap-2 text-[11px] font-mono ${
          isLive
            ? 'bg-[#FAF6F0] border-[#E8DFC8] text-[#2E7D32]'
            : isDelayed
            ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
            : 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
        }`}>
          {isLive ? (
            <>
              <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse shrink-0" />
              <span className="font-bold">Authoritative Live Stream Active</span>
            </>
          ) : isDelayed ? (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span className="font-medium text-[#92400E]">15m Delayed Exchange Feed Active</span>
            </>
          ) : (
            <>
              <Wifi className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
              <span className="font-bold">{connection}</span>
            </>
          )}
        </div>

        {/* Today's Summary */}
        <div className="space-y-2 pt-2 border-t border-[#F0E8DC] text-xs font-mono">
          <span className="text-[10px] font-bold text-[#8C7A6B] uppercase block">
            {selectedMetalObj ? `${selectedMetalObj.name} Summary` : "Today's Summary"}
          </span>

          <div className="flex justify-between items-center">
            <span className="text-[#6E6259]">High (24h)</span>
            <span className="font-black text-[#1F1915]">
              {selectedMetalObj?.high24h != null ? `₹${selectedMetalObj.high24h.toLocaleString('en-IN')}` : '—'}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-[#6E6259]">Low (24h)</span>
            <span className="font-black text-[#1F1915]">
              {selectedMetalObj?.low24h != null ? `₹${selectedMetalObj.low24h.toLocaleString('en-IN')}` : '—'}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-[#6E6259]">24h Change</span>
            <span className={`font-black ${
              selectedMetalObj?.dataType === 'UNAVAILABLE'
                ? 'text-gray-500'
                : (selectedMetalObj?.change24h ?? 0) >= 0
                ? 'text-[#2E7D32]'
                : 'text-[#C62828]'
            }`}>
              {selectedMetalObj
                ? selectedMetalObj.dataType === 'UNAVAILABLE'
                  ? 'UNAVAILABLE'
                  : selectedMetalObj.change24h != null
                  ? `${selectedMetalObj.change24h >= 0 ? '+' : ''}${selectedMetalObj.change24h.toFixed(2)}%`
                  : '—'
                : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={() => setActiveTab('market')}
        className="w-full py-2.5 px-4 rounded-xl bg-[#F5F0E8] hover:bg-[#EFE7DC] border border-[#E0D5C3] text-[#8C5120] font-extrabold text-xs font-sans transition-all flex items-center justify-center gap-2 group shadow-2xs"
      >
        <span>View All Markets</span>
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
};
