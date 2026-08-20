import React from 'react';
import {
  Activity,
  ShieldCheck,
  Zap,
  Truck,
  Layers,
  CheckCircle2
} from 'lucide-react';

export const DashboardFooter: React.FC = () => {
  return (
    <footer className="w-full bg-[#F5F0E8] border border-[#E8E0D5] rounded-2xl p-4 shadow-xs mt-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 py-2 border-b border-[#E8DFC8]">
        {/* Item 1 */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-[#1F1915]">Market Data Feed</h4>
            <p className="text-[10px] text-[#8C7A6B] font-medium">Spot & Futures</p>
          </div>
        </div>

        {/* Item 2 */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#EFE7DC] text-[#8C5120] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-[#1F1915]">Secure & Trusted</h4>
            <p className="text-[10px] text-[#8C7A6B] font-medium">256-bit Encryption</p>
          </div>
        </div>

        {/* Item 3 */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#EFE7DC] text-[#8C5120] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-[#1F1915]">Normalized Feed</h4>
            <p className="text-[10px] text-[#8C7A6B] font-medium">Multi-Source Adapter</p>
          </div>
        </div>

        {/* Item 4 */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#EFE7DC] text-[#8C5120] flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-[#1F1915]">Physical Delivery</h4>
            <p className="text-[10px] text-[#8C7A6B] font-medium">Pan India</p>
          </div>
        </div>

        {/* Item 5 */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#EFE7DC] text-[#8C5120] flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-[#1F1915]">Best Market Depth</h4>
            <p className="text-[10px] text-[#8C7A6B] font-medium">High Precision</p>
          </div>
        </div>

        {/* Item 6 */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#EFE7DC] text-[#8C5120] flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-[#1F1915]">Lightning Fast</h4>
            <p className="text-[10px] text-[#8C7A6B] font-medium">Low Latency</p>
          </div>
        </div>
      </div>

      {/* Footer Branding Bar */}
      <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-[#2A201A]">JMD METALS EXCHANGE</span>
          <span className="text-[#C8BCAC]">•</span>
          <span className="text-[#8C7A6B]">Institutional Metals Trading Platform</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#B87333] to-[#8C5120] flex items-center justify-center text-white font-black text-[9px]">
            JMD
          </div>
          <div className="text-right">
            <span className="font-extrabold text-[#1F1915] block text-xs">JMD METALS</span>
            <span className="text-[9px] text-[#8C7A6B] font-semibold">Redefining Metals. Trusted Investments.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
