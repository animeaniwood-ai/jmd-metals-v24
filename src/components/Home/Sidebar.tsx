import React from 'react';
import { useMetal, TabType } from '../../context/MetalContext';
import {
  Home,
  BarChart2,
  Star,
  Wallet,
  ArrowLeftRight,
  Shield,
  FileText,
  Newspaper,
  Bell,
  Settings,
  Layers,
  Sliders
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const { activeTab, setActiveTab } = useMetal();

  const navItems: { id: TabType; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'market', label: 'Markets', icon: BarChart2 },
    { id: 'watchlist', label: 'Watchlist', icon: Star },
    { id: 'portfolio', label: 'Portfolio', icon: Wallet },
    { id: 'orders', label: 'Orders', icon: Layers },
    { id: 'physical', label: 'Vault', icon: Shield, badge: 'New' },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'news', label: 'News', icon: Newspaper },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'profile', label: 'Settings', icon: Settings },
    { id: 'admin', label: 'Telemetry', icon: Sliders, badge: 'Admin' },
  ];

  return (
    <aside className="hidden lg:flex lg:w-56 shrink-0 bg-[#F6F2EC] border border-[#E8E0D5] rounded-2xl p-3 flex-col justify-between shadow-xs font-sans transition-all">
      <div className="space-y-1.5">
        <div className="px-3 py-2 mb-2 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#B87333] to-[#8C5120] flex items-center justify-center text-white font-black text-xs shadow-sm">
            JMD
          </div>
          <div>
            <h1 className="font-extrabold text-sm text-[#2A201A] tracking-tight leading-none">JMD METALS</h1>
            <span className="text-[9px] font-semibold text-[#8C7A6B] block mt-0.5">Terminal Workstation</span>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id || ((activeTab === 'trade' || activeTab === 'detail') && item.id === 'market');
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 group ${
                  isActive
                    ? 'bg-[#FAF6F0] text-[#2A201A] border border-[#E5D7C5] font-extrabold shadow-2xs'
                    : 'text-[#5C4E43] border border-transparent hover:bg-[#EFE7DC] hover:text-[#2A201A]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-105 ${isActive ? 'text-[#B87333]' : 'text-[#8C7A6B] group-hover:text-[#B87333]'}`} />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                    isActive ? 'bg-[#F7EFE4] text-[#8C5120] border border-[#E5D7C5]' : 'bg-[#E3D7C7] text-[#8C5120]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom JMD Ring Emblem Badge Card */}
      <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-br from-[#EFE6DB] to-[#E5D7C5] border border-[#DFCFAF] flex items-center gap-3 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#B87333] to-[#703D16] flex items-center justify-center text-white font-mono font-extrabold text-sm shadow-sm shrink-0">
          <span className="tracking-tighter">JMD</span>
        </div>
        <div>
          <h4 className="text-xs font-black text-[#2A201A]">JMD Metals Vault</h4>
          <p className="text-[10px] text-[#7A6A5C] font-medium leading-tight">256-bit Encrypted Physical Storage</p>
        </div>
      </div>
    </aside>
  );
};
