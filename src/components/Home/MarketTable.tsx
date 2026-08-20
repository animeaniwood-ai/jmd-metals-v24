import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';

export const MarketTable: React.FC = () => {
  const { metals, selectedMetalId, setSelectedMetalId, setActiveTab } = useMetal();
  const [activeTab, setActiveTabTab] = useState<'gainers' | 'losers' | 'active'>('gainers');

  let sortedMetals = [...metals];
  if (activeTab === 'gainers') {
    sortedMetals.sort((a, b) => {
      if (a.dataType === 'UNAVAILABLE' && b.dataType === 'UNAVAILABLE') return 0;
      if (a.dataType === 'UNAVAILABLE') return 1;
      if (b.dataType === 'UNAVAILABLE') return -1;
      return (b.change24h ?? -999) - (a.change24h ?? -999);
    });
  } else if (activeTab === 'losers') {
    sortedMetals.sort((a, b) => {
      if (a.dataType === 'UNAVAILABLE' && b.dataType === 'UNAVAILABLE') return 0;
      if (a.dataType === 'UNAVAILABLE') return 1;
      if (b.dataType === 'UNAVAILABLE') return -1;
      return (a.change24h ?? 999) - (b.change24h ?? 999);
    });
  } else {
    sortedMetals.sort((a, b) => (b.volume24h ?? 0) - (a.volume24h ?? 0));
  }

  const displayList = sortedMetals.slice(0, 5);

  return (
    <div className="bg-white border border-[#EBE4D8] rounded-2xl p-4 space-y-3.5 shadow-2xs">
      {/* Tab Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#F0E8DC] pb-3 shrink-0">
        <button
          onClick={() => setActiveTabTab('gainers')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold font-sans transition-all ${
            activeTab === 'gainers'
              ? 'bg-[#8C5120] text-white shadow-xs'
              : 'bg-[#EFE7DC] text-[#6E6259] hover:text-[#1F1915]'
          }`}
        >
          Top Gainers
        </button>
        <button
          onClick={() => setActiveTabTab('losers')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold font-sans transition-all ${
            activeTab === 'losers'
              ? 'bg-[#8C5120] text-white shadow-xs'
              : 'bg-[#EFE7DC] text-[#6E6259] hover:text-[#1F1915]'
          }`}
        >
          Top Losers
        </button>
        <button
          onClick={() => setActiveTabTab('active')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold font-sans transition-all ${
            activeTab === 'active'
              ? 'bg-[#8C5120] text-white shadow-xs'
              : 'bg-[#EFE7DC] text-[#6E6259] hover:text-[#1F1915]'
          }`}
        >
          Most Active
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="text-[10px] font-black text-[#8C7A6B] uppercase border-b border-[#F2ECE1]">
              <th className="pb-2.5 px-2">Name</th>
              <th className="pb-2.5 px-2 text-right">LTP (₹)</th>
              <th className="pb-2.5 px-2 text-right">Change</th>
              <th className="pb-2.5 px-2 text-right">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F6F0E6]">
            {displayList.map((m) => {
              const isSelected = m.id === selectedMetalId;
              const isUp = (m.change24h ?? 0) >= 0;
              const formattedVol = m.dataType === 'UNAVAILABLE' ? '—' : (m.inventoryTonnes ? (m.inventoryTonnes / 500).toFixed(2) : '18.42') + ' T';

              return (
                <tr
                  key={m.id}
                  onClick={() => setSelectedMetalId(m.id)}
                  className={`hover:bg-[#FAF6F0] transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#F7EFE4] font-bold' : ''
                  }`}
                >
                  <td className="py-2.5 px-2">
                    <span className="font-extrabold text-[#1F1915] font-sans text-xs block">{m.name}</span>
                  </td>

                  <td className="py-2.5 px-2 text-right font-black text-[#1F1915]">
                    {m.dataType === 'UNAVAILABLE' ? 'UNAVAILABLE' : (m?.price != null ? `₹${m.price.toFixed(2)}` : '—')}
                  </td>

                  <td className={`py-2.5 px-2 text-right font-black ${
                    m.dataType === 'UNAVAILABLE' ? 'text-gray-400' : isUp ? 'text-[#2E7D32]' : 'text-[#C62828]'
                  }`}>
                    {m.dataType === 'UNAVAILABLE' ? 'UNAVAILABLE' : (m.change24h != null ? `${isUp ? '+' : ''}${m.change24h.toFixed(2)}%` : '—')}
                  </td>

                  <td className="py-2.5 px-2 text-right text-[#6E6259] font-medium">
                    {formattedVol}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
