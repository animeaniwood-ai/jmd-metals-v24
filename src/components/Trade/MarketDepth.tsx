import React from 'react';
import { MetalItem } from '../../types';
import { BarChart2 } from 'lucide-react';

interface MarketDepthProps {
  metal: MetalItem;
  isDark?: boolean;
}

export const MarketDepth: React.FC<MarketDepthProps> = ({ metal }) => {
  return (
    <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl p-6 text-center space-y-2 font-sans">
      <BarChart2 className="w-8 h-8 text-[#8C7A6B] mx-auto opacity-50" />
      <h3 className="text-xs font-black uppercase tracking-wider font-mono text-[#1F1915]">
        ORDER BOOK
      </h3>
      <div className="text-sm font-black uppercase font-mono text-[#8C5120]">
        UNAVAILABLE
      </div>
      <p className="text-[11px] text-[#7A6A5C] max-w-sm mx-auto font-mono">
        Level 2 market-depth feed required.
      </p>
    </div>
  );
};
