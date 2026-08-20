import React from 'react';

export interface StatCardProps {
  label: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  subtext?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  isPositive = true,
  subtext,
}) => {
  return (
    <div className="bg-white border border-[#EBE4D8] rounded-2xl p-3.5 shadow-2xs hover:shadow-xs transition-all duration-200 flex flex-col justify-between space-y-1.5">
      <span className="text-[11px] font-bold text-[#8C7A6B] uppercase tracking-wide">
        {label}
      </span>

      <div className="flex items-baseline justify-between gap-2">
        <span className="text-lg sm:text-xl font-black text-[#1F1915] font-mono tracking-tight">
          {value}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {change && (
          <span
            className={`text-xs font-black font-mono ${
              isPositive ? 'text-[#2E7D32]' : 'text-[#C62828]'
            }`}
          >
            {isPositive ? '+' : ''}
            {change}
          </span>
        )}
        {subtext && (
          <span className="text-[11px] font-semibold text-[#8C7A6B]">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
};
