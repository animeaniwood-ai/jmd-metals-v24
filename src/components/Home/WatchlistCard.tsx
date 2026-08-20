import React from 'react';
import { useMetal } from '../../context/MetalContext';
import { Plus, Edit2 } from 'lucide-react';

export const WatchlistCard: React.FC = () => {
  const { metals, watchlist, setSelectedMetalId, setActiveTab } = useMetal();

  const watchedMetals = metals.filter((m) => watchlist.includes(m.id));
  const displayList = watchedMetals.length > 0 ? watchedMetals : metals.slice(0, 5);

  return (
    <div className="bg-white border border-[#EBE4D8] rounded-2xl p-4 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between pb-2 border-b border-[#F0E8DC]">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-black text-[#1F1915] font-sans">My Watchlist</h3>
        </div>
        <button
          onClick={() => setActiveTab('market')}
          className="text-xs font-bold text-[#8C5120] hover:underline flex items-center gap-1"
        >
          <Edit2 className="w-3 h-3" />
          <span>Edit</span>
        </button>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1 min-w-0 w-full">
        {displayList.map((m) => {
          const isUp = (m.change24h ?? 0) >= 0;
          return (
            <button
              key={m.id}
              onClick={() => {
                setSelectedMetalId(m.id);
                setActiveTab('detail');
              }}
              className="bg-[#FAF6F0] hover:bg-[#F2EAE0] border border-[#E8DFC8] px-3.5 py-2 rounded-xl transition-all shrink-0 flex items-center gap-3 text-left shadow-2xs group"
            >
              <div>
                <span className="font-extrabold text-xs text-[#2C221B] font-mono block group-hover:text-[#B87333]">
                  {m.name}
                </span>
                <span className="font-black text-xs text-[#1F1915] font-mono">
                  {m.dataType === 'UNAVAILABLE' ? 'UNAVAILABLE' : (m.price != null ? `₹${m.price.toFixed(2)}` : '—')}
                </span>
              </div>

              <span
                className={`font-black text-[11px] font-mono px-2 py-0.5 rounded-md ${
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

        <button
          onClick={() => setActiveTab('market')}
          className="bg-[#F5F0E8] hover:bg-[#EFE7DC] border border-dashed border-[#C8BCAC] px-4 py-2.5 rounded-xl transition-all shrink-0 flex items-center gap-1.5 text-xs font-extrabold text-[#7A6A5C] hover:text-[#1F1915]"
        >
          <Plus className="w-4 h-4 text-[#8C5120]" />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
};
