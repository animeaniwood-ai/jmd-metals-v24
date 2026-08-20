import React from 'react';
import { MetalProvider, useMetal } from './context/MetalContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { ToastContainer } from './components/ToastContainer';
import { HomeView } from './components/Home/HomeView';
import { MarketView } from './components/Market/MarketView';
import { TradeHubView } from './components/Trade/TradeHubView';
import { OrdersView } from './components/Orders/OrdersView';
import { PortfolioView } from './components/Portfolio/PortfolioView';
import { PhysicalView } from './components/Physical/PhysicalView';
import { ReportsView } from './components/Reports/ReportsView';
import { ProfileView } from './components/Profile/ProfileView';
import { NewsView } from './components/News/NewsView';
import { AlertsView } from './components/Alerts/AlertsView';
import { MetalDetailView } from './components/MetalDetail/MetalDetailView';
import { WatchlistView } from './components/Watchlist/WatchlistView';
import { AdminView } from './components/Admin/AdminView';
import { BuyModal } from './components/BuyModal';
import { SellModal } from './components/SellModal';
import { AuthModal } from './components/Auth/AuthModal';
import { OnboardingModal } from './components/Onboarding/OnboardingModal';

const AppContent: React.FC = () => {
  const { activeTab } = useMetal();

  const isLightTheme = true;

  return (
    <div className="min-h-screen font-sans antialiased selection:bg-[#B87333]/30 transition-colors duration-300 bg-[#FAF7F2] text-[#1F1915]">
      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 px-2 sm:px-4 md:px-6 pt-3 sm:pt-4 md:pt-5 pb-28 lg:pb-6">
          {activeTab === 'home' && <HomeView />}
          {activeTab === 'market' && <MarketView />}
          {activeTab === 'watchlist' && <WatchlistView />}
          {activeTab === 'trade' && <TradeHubView />}
          {activeTab === 'orders' && <OrdersView />}
          {activeTab === 'detail' && <TradeHubView />}
          {activeTab === 'portfolio' && <PortfolioView />}
          {activeTab === 'physical' && <PhysicalView />}
          {activeTab === 'reports' && <ReportsView />}
          {activeTab === 'news' && <NewsView />}
          {activeTab === 'alerts' && <AlertsView />}
          {activeTab === 'profile' && <ProfileView />}
          {activeTab === 'admin' && <AdminView />}
        </main>

        <BottomNav />
      </div>

      {/* Modals & Top Alerts */}
      <BuyModal />
      <SellModal />
      <AuthModal />
      <OnboardingModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <MetalProvider>
      <AppContent />
    </MetalProvider>
  );
}
