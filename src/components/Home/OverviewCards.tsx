import React from 'react';
import { StatCard } from './StatCard';
import { useMetal } from '../../context/MetalContext';

export const OverviewCards: React.FC = () => {
  const { walletBalance, lastUpdatedTimestamp, orders, portfolioTotalValue } = useMetal();

  // Exchange Time formatted strictly in Asia/Kolkata timezone
  const exchangeTimeFormatted = React.useMemo(() => {
    if (!lastUpdatedTimestamp) {
      return {
        value: 'Unavailable',
        subtext: 'No market update',
      };
    }

    try {
      const date = new Date(lastUpdatedTimestamp);
      const timeStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }).format(date);

      const dateStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(date);

      return {
        value: timeStr,
        subtext: `${dateStr} • IST`,
      };
    } catch {
      return {
        value: 'Unavailable',
        subtext: 'No market update',
      };
    }
  }, [lastUpdatedTimestamp]);

  const activePaperOrdersCount = orders.filter(
    (o) => o.status === 'Open' || (o.status as string) === 'PENDING'
  ).length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
      <StatCard
        label="Simulated Funds (Paper)"
        value={`₹${(walletBalance ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        subtext="Simulated Paper Balance"
      />
      <StatCard
        label="Paper Portfolio Value"
        value={`₹${(portfolioTotalValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
        subtext="Mark-to-Market"
      />
      <StatCard
        label="Active Paper Orders"
        value={activePaperOrdersCount.toString()}
        subtext="Pending Match"
      />
      <StatCard
        label="Market Depth / OI"
        value="Unavailable"
        subtext="Level 2 Feed Required"
      />
      <div className="col-span-2 sm:col-span-1">
        <StatCard
          label="Exchange Time"
          value={exchangeTimeFormatted.value}
          subtext={exchangeTimeFormatted.subtext}
        />
      </div>
    </div>
  );
};
