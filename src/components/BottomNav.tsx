import React, { useState } from 'react';
import { useMetal, TabType } from '../context/MetalContext';
import {
  Home,
  BarChart2,
  Star,
  Wallet,
  Layers,
  Shield,
  MoreHorizontal,
  FileText,
  Newspaper,
  Bell,
  Settings,
  X,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useMetal();
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const mainItems: { id: TabType | 'more'; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
    { id: 'market', label: 'Markets', icon: <BarChart2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
    { id: 'watchlist', label: 'Watchlist', icon: <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
    { id: 'portfolio', label: 'Portfolio', icon: <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
    { id: 'orders', label: 'Orders', icon: <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
    { id: 'physical', label: 'Vault', icon: <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
    { id: 'more', label: 'More', icon: <MoreHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> },
  ];

  const moreItems: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'reports', label: 'Reports', icon: <FileText className="w-4 h-4" /> },
    { id: 'news', label: 'News', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'alerts', label: 'Alerts', icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'admin', label: 'Telemetry', icon: <Sliders className="w-4 h-4" /> },
  ];

  const isMoreActive = ['reports', 'news', 'alerts', 'profile', 'admin'].includes(activeTab);

  const handleTabClick = (id: TabType | 'more') => {
    if (id === 'more') {
      setShowMoreMenu(!showMoreMenu);
    } else {
      setShowMoreMenu(false);
      setActiveTab(id);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 w-full z-40 bg-white border-t border-[#E5D7C5] shadow-md font-sans lg:hidden pb-[env(safe-area-inset-bottom)]">
      {/* More Popover Menu */}
      <AnimatePresence>
        {showMoreMenu && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-[56px] right-2 w-48 bg-white border border-[#E5D7C5] rounded-2xl shadow-xl p-2 z-50 space-y-1"
          >
            <div className="flex items-center justify-between px-2 py-1 border-b border-[#F5ECE0] mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C5120] font-mono">
                More Destinations
              </span>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-0.5 text-[#8C7A6B] hover:text-[#2A201A] rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {moreItems.map((subItem) => {
              const isSubActive = activeTab === subItem.id;
              return (
                <button
                  key={subItem.id}
                  onClick={() => {
                    setActiveTab(subItem.id);
                    setShowMoreMenu(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isSubActive
                      ? 'bg-[#F5ECE0] text-[#8C5120] font-extrabold'
                      : 'text-[#5C4E43] hover:bg-[#FAF6F0] hover:text-[#2A201A]'
                  }`}
                >
                  <span className={isSubActive ? 'text-[#B87333]' : 'text-[#8C7A6B]'}>
                    {subItem.icon}
                  </span>
                  <span>{subItem.label}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="grid grid-cols-7 w-full h-[52px] items-center">
        {mainItems.map((item) => {
          const isActive = item.id === 'more' ? isMoreActive : (activeTab === item.id || ((activeTab === 'trade' || activeTab === 'detail') && item.id === 'market'));
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`relative min-w-0 w-full flex flex-col items-center justify-center h-full py-1 px-0.5 transition-all select-none overflow-hidden ${
                isActive ? 'text-[#B87333]' : 'text-[#8C7A6B] hover:text-[#2A201A]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="bottomTabIndicator"
                  className="absolute inset-x-0.5 inset-y-1 bg-[#F5ECE0] rounded-lg"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}

              <div className="relative z-10 shrink-0">{item.icon}</div>
              <span
                className={`relative z-10 text-[7px] min-[360px]:text-[7.5px] sm:text-[8.5px] uppercase tracking-tighter sm:tracking-wider mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis max-w-full leading-none text-center ${
                  isActive ? 'font-black text-[#2A201A]' : 'font-bold text-[#8C7A6B]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};


