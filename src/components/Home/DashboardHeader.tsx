import React from 'react';
import { useMetal } from '../../context/MetalContext';

export const DashboardHeader: React.FC = () => {
  const { feedStatus, lastUpdatedTime } = useMetal();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-black text-[#1F1915] font-sans tracking-tight">Market Overview</h2>
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
          feedStatus === 'LIVE'
            ? 'bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32]'
            : feedStatus === 'CONNECTING'
            ? 'bg-[#FEF3C7] border border-[#FDE68A] text-[#D97706]'
            : feedStatus === 'CLOSED'
            ? 'bg-[#F3F4F6] border border-[#E5E7EB] text-[#6B7280]'
            : feedStatus === 'NOT CONFIGURED'
            ? 'bg-[#F3F4F6] border border-[#E5E7EB] text-[#6B7280]'
            : 'bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626]'
        }`}>
          <span className={`w-2 h-2 rounded-full ${
            feedStatus === 'LIVE'
              ? 'bg-[#2E7D32] animate-pulse'
              : feedStatus === 'CONNECTING'
              ? 'bg-[#D97706] animate-pulse'
              : feedStatus === 'CLOSED'
              ? 'bg-[#6B7280]'
              : feedStatus === 'NOT CONFIGURED'
              ? 'bg-[#9CA3AF]'
              : 'bg-[#DC2626]'
          }`} />
          <span>
            {feedStatus === 'LIVE'
              ? 'LIVE'
              : feedStatus === 'CONNECTING'
              ? 'CONNECTING'
              : feedStatus === 'CLOSED'
              ? 'CLOSED'
              : feedStatus === 'NOT CONFIGURED'
              ? 'NOT CONFIGURED'
              : 'DISCONNECTED'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs font-mono text-[#7A6A5C]">
        <span className="font-bold text-[#2C221B]">{lastUpdatedTime ? `${lastUpdatedTime} IST` : 'Awaiting Market Update'}</span>
        <span className="hidden sm:inline text-[#C8BCAC]">|</span>
        <span className="hidden sm:inline font-mono text-[11px] text-[#8C7A6B]">
          Ref: <strong className="text-[#3E322A]">JMD/246/40089/FM/27</strong>
        </span>
      </div>
    </div>
  );
};
