import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { TradingViewChart } from '../Trading/TradingViewChart';

export const ChartCard: React.FC = () => {
  const { metals, selectedMetalId } = useMetal();
  const [timeRange, setTimeRange] = useState<'1D' | '1W' | '1M' | '3M' | '1Y' | 'All'>('1D');
  const [useProView, setUseProView] = useState<boolean>(false);

  const currentMetal = metals.find((m) => m.id === selectedMetalId) || metals[0] || {
    name: 'LME Copper',
    symbol: 'CU',
    price: 1408.65,
  };

  return (
    <div className="bg-white border border-[#EBE4D8] rounded-2xl p-4 space-y-3 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#F0E8DC]">
        <div>
          <h3 className="text-sm font-black text-[#1F1915] font-sans">
            Price Chart – {currentMetal.name}
          </h3>
        </div>

        {/* Time Filter Pills */}
        <div className="flex items-center gap-1 bg-[#F5F0E8] p-1 rounded-xl border border-[#E8DFC8] overflow-x-auto no-scrollbar shrink-0 max-w-full">
          {(['1D', '1W', '1M', '3M', '1Y', 'All'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono transition-all ${
                timeRange === range
                  ? 'bg-[#B87333] text-white shadow-xs'
                  : 'text-[#7A6A5C] hover:text-[#1F1915]'
              }`}
            >
              {range}
            </button>
          ))}

          <button
            onClick={() => setUseProView(!useProView)}
            className="ml-2 px-2 py-1 rounded-lg text-[10px] font-extrabold uppercase bg-[#E8DFC8] text-[#5C4838] hover:bg-[#D8CBB5] transition-colors"
          >
            {useProView ? 'Standard' : 'Candles'}
          </button>
        </div>
      </div>

      {/* Chart Display Area */}
      {useProView ? (
        <TradingViewChart
          metalName={currentMetal.name}
          metalSymbol={currentMetal.symbol}
          basePrice={currentMetal.price}
          heightClass="h-[300px]"
        />
      ) : (
        <div className="relative w-full h-[280px] bg-gradient-to-b from-[#FAF7F2] to-[#FFF] rounded-xl border border-[#F2ECE1] p-3 flex flex-col justify-between overflow-hidden">
          {/* Price Tag Pill */}
          <div className="absolute top-4 right-6 bg-[#B87333] text-white px-3 py-1 rounded-xl font-mono text-xs font-black shadow-sm flex items-center gap-1.5 z-10">
            <span>
              {currentMetal.dataType === 'UNAVAILABLE'
                ? 'UNAVAILABLE'
                : currentMetal?.price != null
                ? `₹${currentMetal.price.toFixed(2)}`
                : '—'}
            </span>
          </div>

          {/* SVG Smooth Copper Area Chart */}
          <div className="flex-1 w-full relative pt-6 pb-2">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 180" preserveAspectRatio="none">
              <defs>
                <linearGradient id="copperAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C87A32" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#B87333" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Area Fill */}
              <path
                d="M 0,140 Q 60,110 120,130 T 240,80 T 360,95 T 450,40 L 500,30 L 500,180 L 0,180 Z"
                fill="url(#copperAreaGrad)"
              />

              {/* Stroke Line */}
              <path
                d="M 0,140 Q 60,110 120,130 T 240,80 T 360,95 T 450,40 L 500,30"
                fill="none"
                stroke="#B87333"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* End Dot */}
              <circle cx="500" cy="30" r="5" fill="#B87333" />
              <circle cx="500" cy="30" r="9" fill="#B87333" fillOpacity="0.3" className="animate-ping" />
            </svg>
          </div>

          {/* Time Labels */}
          <div className="flex justify-between items-center text-[10px] font-mono text-[#8C7A6B] pt-2 border-t border-[#F2ECE1]">
            <span>10:00</span>
            <span>11:00</span>
            <span>12:00</span>
            <span>13:00</span>
            <span>14:00</span>
            <span>15:00</span>
          </div>
        </div>
      )}
    </div>
  );
};
