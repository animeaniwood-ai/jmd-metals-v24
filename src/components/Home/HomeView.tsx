import React from 'react';
import { Sidebar } from './Sidebar';
import { MarketTicker } from './MarketTicker';
import { DashboardHeader } from './DashboardHeader';
import { OverviewCards } from './OverviewCards';
import { MarketTable } from './MarketTable';
import { ChartCard } from './ChartCard';
import { MarketStatusCard } from './MarketStatusCard';
import { WatchlistCard } from './WatchlistCard';
import { DashboardFooter } from './DashboardFooter';

export const HomeView: React.FC = () => {
  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300">
      {/* 1. TOP LIVE MARKET TICKER HEADER */}
      <MarketTicker />

      {/* 2. MAIN LAYOUT: SIDEBAR + DASHBOARD WORKSPACE */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Right Workstation Dashboard Content */}
        <div className="flex-1 w-full min-w-0 space-y-4">
          {/* Dashboard Header Bar */}
          <DashboardHeader />

          {/* 5 KPI Overview Cards Row */}
          <OverviewCards />

          {/* Core Trading & Market Section Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full min-w-0">
            {/* Price Chart – LME Copper (Full width on mobile, middle column on desktop) */}
            <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col min-w-0">
              <ChartCard />
            </div>

            {/* Market Status Card (Below chart on mobile, right column on desktop) */}
            <div className="lg:col-span-3 order-2 lg:order-3 flex flex-col min-w-0">
              <MarketStatusCard />
            </div>

            {/* Top Gainers / Losers / Active Market Table (Below Market Status on mobile, left column on desktop) */}
            <div className="lg:col-span-4 order-3 lg:order-1 flex flex-col min-w-0">
              <MarketTable />
            </div>
          </div>

          {/* My Watchlist Horizontal Bar */}
          <WatchlistCard />

          {/* Dashboard Trust & Value Propositions Footer */}
          <DashboardFooter />
        </div>
      </div>
    </div>
  );
};
