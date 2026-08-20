import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import {
  Shield,
  ShieldCheck,
  Building2,
  Layers,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  X,
  ChevronRight,
  Warehouse,
  KeyRound,
  QrCode,
  MapPin,
  Truck,
  Lock,
  Download,
  AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface VaultHolding {
  id: string;
  metalId: string;
  metalName: string;
  symbol: string;
  quantity: number;
  unit: 'kg' | 'tonne' | 'gram';
  purityGrade: string;
  storageLocation: string;
  vaultBay: string;
  lotNumber: string;
  currentPricePerUnit: number;
  totalValue: number;
  status: 'Stored' | 'Verified' | 'In Transit';
  custodyDate: string;
  certificateId: string;
  assayer: string;
  hallmarkCode: string;
}

export const PHYSICAL_VAULT_HOLDINGS: VaultHolding[] = [
  {
    id: 'vlt-cu-101',
    metalId: 'copper',
    metalName: 'Copper Cathode Grade A',
    symbol: 'CU',
    quantity: 450,
    unit: 'kg',
    purityGrade: '99.99% LME Registered',
    storageLocation: 'Central Vault, Mumbai',
    vaultBay: 'Bay 04 - Aisle C',
    lotNumber: '#LOT-CU-9921',
    currentPricePerUnit: 1402.01,
    totalValue: 630904.50,
    status: 'Stored',
    custodyDate: '12 Jun 2025',
    certificateId: 'CERT-JMD-CU-8812',
    assayer: 'LME Approved Assayer',
    hallmarkCode: 'JMD-9999-CU',
  },
  {
    id: 'vlt-al-102',
    metalId: 'aluminium',
    metalName: 'Aluminium Ingot 99.7%',
    symbol: 'AL',
    quantity: 800,
    unit: 'kg',
    purityGrade: '99.70% P1020A',
    storageLocation: 'Regional Depot North',
    vaultBay: 'Bay 01 - Aisle A',
    lotNumber: '#LOT-AL-4109',
    currentPricePerUnit: 338.62,
    totalValue: 270896.00,
    status: 'Stored',
    custodyDate: '20 May 2025',
    certificateId: 'CERT-JMD-AL-7730',
    assayer: 'SGS India Bureau',
    hallmarkCode: 'JMD-9970-AL',
  },
  {
    id: 'vlt-ni-103',
    metalId: 'nickel',
    metalName: 'Pure Nickel Briquettes',
    symbol: 'NI',
    quantity: 300,
    unit: 'kg',
    purityGrade: '99.80% Class 1',
    storageLocation: 'Central Vault, Mumbai',
    vaultBay: 'Bay 02 - Aisle B',
    lotNumber: '#LOT-NI-3301',
    currentPricePerUnit: 1545.42,
    totalValue: 463626.00,
    status: 'Stored',
    custodyDate: '08 Jul 2025',
    certificateId: 'CERT-JMD-NI-9901',
    assayer: 'Intertek Commodities',
    hallmarkCode: 'JMD-9980-NI',
  },
  {
    id: 'vlt-fe-104',
    metalId: 'iron',
    metalName: 'Iron Ore Pellets (64% Fe)',
    symbol: 'FE',
    quantity: 2500,
    unit: 'kg',
    purityGrade: '64.5% Fe Content',
    storageLocation: 'Bulk Logistics Yard 01',
    vaultBay: 'Silo Bay 08',
    lotNumber: '#LOT-FE-1102',
    currentPricePerUnit: 61.28,
    totalValue: 153200.00,
    status: 'Stored',
    custodyDate: '01 Jun 2025',
    certificateId: 'CERT-JMD-FE-5510',
    assayer: 'Geo-Chem Assayers',
    hallmarkCode: 'JMD-0645-FE',
  },
  {
    id: 'vlt-au-105',
    metalId: 'gold',
    metalName: '24K Fine Gold Bar',
    symbol: 'AU',
    quantity: 50,
    unit: 'gram',
    purityGrade: '999.9 Fine Gold',
    storageLocation: 'Precious Safe, Mumbai',
    vaultBay: 'High Security Safe 01',
    lotNumber: '#LOT-AU-0052',
    currentPricePerUnit: 7650.00,
    totalValue: 382500.00,
    status: 'Stored',
    custodyDate: '10 Jul 2025',
    certificateId: 'CERT-JMD-AU-1002',
    assayer: 'LBMA Accredited Refinery',
    hallmarkCode: 'JMD-9999-AU',
  },
  {
    id: 'vlt-ag-106',
    metalId: 'silver',
    metalName: '999 Pure Silver Granules',
    symbol: 'AG',
    quantity: 1500,
    unit: 'gram',
    purityGrade: '999.0 Fine Silver',
    storageLocation: 'Precious Safe, Mumbai',
    vaultBay: 'High Security Safe 03',
    lotNumber: '#LOT-AG-0811',
    currentPricePerUnit: 92.40,
    totalValue: 138600.00,
    status: 'Stored',
    custodyDate: '04 Jul 2025',
    certificateId: 'CERT-JMD-AG-2015',
    assayer: 'LBMA Accredited Refinery',
    hallmarkCode: 'JMD-9990-AG',
  },
];

export const PhysicalView: React.FC = () => {
  const { openMetalDetail, addToast } = useMetal();

  const [holdings] = useState<VaultHolding[]>(PHYSICAL_VAULT_HOLDINGS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedHolding, setSelectedHolding] = useState<VaultHolding | null>(null);
  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState<boolean>(false);
  const [deliveryAddress, setDeliveryAddress] = useState<string>(
    'Plot 42, GIDC Industrial Estate, Ankleshwar, Gujarat - 393002'
  );

  // Filter calculation
  const filteredHoldings = holdings.filter(
    (item) =>
      searchQuery === '' ||
      item.metalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lotNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.storageLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Totals calculations
  const totalVaultValue = holdings.reduce((acc, h) => acc + h.totalValue, 0);
  const totalKg = holdings.filter((h) => h.unit === 'kg').reduce((acc, h) => acc + h.quantity, 0);
  const totalGrams = holdings.filter((h) => h.unit === 'gram').reduce((acc, h) => acc + h.quantity, 0);
  const activePositions = holdings.length;
  const vaultUtilization = 68; // 68% capacity utilization

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addToast(
      'info',
      'Physical Delivery Unavailable',
      'Physical delivery is coming soon. Physical conversion requires live custody infrastructure.'
    );
    setShowDeliveryModal(false);
  };

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300 pb-20 sm:pb-0 font-sans">
      {/* 1. TOP LIVE MARKET TICKER */}
      <MarketTicker />

      {/* 2. MAIN WORKSPACE WITH DESKTOP SIDEBAR */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        <Sidebar />

        <div className="flex-1 w-full min-w-0 space-y-4">
          {/* PAGE HEADER CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[10px] font-black font-mono uppercase tracking-widest text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                    CUSTODY & VAULT MANAGEMENT (DEMO SPECIFICATION)
                  </span>
                  <div className="flex items-center gap-1.5 bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                    <span>PLANNED INFRASTRUCTURE — DEMO</span>
                  </div>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight">
                  JMD METALS VAULT
                </h1>
                <p className="text-xs sm:text-sm text-[#7A6A5C] font-medium font-sans mt-0.5">
                  Simulated vault interface (Physical vault custodian provider integration required for live allocations).
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => setShowAuditModal(true)}
                  className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3.5 py-2 rounded-xl border border-[#E5D7C5] flex items-center gap-1.5 shadow-2xs font-mono transition-all"
                >
                  <Award className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>View Sample Audit</span>
                </button>
              </div>
            </div>
          </div>

          {/* SUMMARY CARDS (4 CARDS, 2-COL GRID ON MOBILE) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* 1. TOTAL VAULT VALUE */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  TOTAL VAULT VALUE
                </span>
                <div className="p-1.5 rounded-lg bg-[#F5ECE0] text-[#B87333]">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-xl sm:text-2xl text-[#1F1915] tracking-tight">
                ₹{totalVaultValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#8C7A6B] font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 shrink-0 text-[#8C7A6B]" />
                <span>Planned Custody Model (Demo)</span>
              </div>
            </div>

            {/* 2. PHYSICAL METAL HELD */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  PHYSICAL METAL HELD
                </span>
                <div className="p-1.5 rounded-lg bg-[#F7EFE4] text-[#8C5120]">
                  <Warehouse className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-xl sm:text-2xl text-[#1F1915] tracking-tight truncate">
                {totalKg.toLocaleString('en-IN')} kg + {totalGrams.toLocaleString('en-IN')} g
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#7A6A5C] font-medium truncate">
                Simulated Demo Allocations
              </div>
            </div>

            {/* 3. VAULT UTILIZATION */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  VAULT UTILIZATION
                </span>
                <div className="p-1.5 rounded-lg bg-[#FAF7F2] text-[#8C5120]">
                  <Layers className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-xl sm:text-2xl text-[#1F1915] tracking-tight">
                {vaultUtilization}% Target Model
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#8C7A6B] font-semibold">
                Planned Reserve Capacity
              </div>
            </div>

            {/* 4. ACTIVE VAULT POSITIONS */}
            <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs space-y-1 relative overflow-hidden">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider font-mono">
                  ACTIVE POSITIONS
                </span>
                <div className="p-1.5 rounded-lg bg-[#F5ECE0] text-[#B87333]">
                  <KeyRound className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="font-mono font-black text-xl sm:text-2xl text-[#1F1915] tracking-tight">
                {activePositions} Positions
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#7A6A5C] font-medium">
                Demo Holding Records
              </div>
            </div>
          </div>

          {/* MAIN SECTION: MY VAULT HOLDINGS */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0E8DC] pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#1F1915] tracking-tight font-sans">
                  MY VAULT HOLDINGS (DEMO SPECIFICATION)
                </h2>
                <p className="text-xs text-[#7A6A5C] font-medium font-sans">
                  Sample physical custody representations (Provider integration required for live warehousing).
                </p>
              </div>

              {/* SEARCH INPUT */}
              <div className="relative shrink-0 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search metal, lot or vault bay..."
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1F1915] placeholder-[#9C8C7E] focus:outline-none focus:border-[#B87333] transition-all font-sans"
                />
              </div>
            </div>

            {/* DESKTOP HOLDINGS TABLE */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-[#E8E0D5] text-[11px] font-extrabold text-[#8C7A6B] uppercase font-mono bg-[#FAF7F2]">
                    <th className="py-3 px-3 rounded-l-xl">METAL</th>
                    <th className="py-3 px-3 text-right">QUANTITY</th>
                    <th className="py-3 px-3">PURITY / GRADE</th>
                    <th className="py-3 px-3">STORAGE LOCATION</th>
                    <th className="py-3 px-3 text-right">CURRENT VALUE</th>
                    <th className="py-3 px-3 text-center">STATUS</th>
                    <th className="py-3 px-3 text-center rounded-r-xl">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E8DC]">
                  {filteredHoldings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#8C7A6B] font-medium">
                        No vault holdings match your search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredHoldings.map((item) => (
                      <tr key={item.id} className="hover:bg-[#FAF7F2] transition-colors">
                        {/* METAL */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                              {item.symbol}
                            </span>
                            <div>
                              <span className="font-extrabold text-[#1F1915] block">
                                {item.metalName}
                              </span>
                              <span className="font-mono text-[10px] text-[#8C7A6B]">
                                Lot: {item.lotNumber}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* QUANTITY */}
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-[#1F1915]">
                          {item.quantity.toLocaleString('en-IN')} {item.unit}
                        </td>

                        {/* PURITY / GRADE */}
                        <td className="py-3.5 px-3 font-mono text-[#7A6A5C]">
                          <span className="bg-[#FAF7F2] border border-[#E8E0D5] px-2 py-0.5 rounded text-[11px] font-bold text-[#2A201A]">
                            {item.purityGrade}
                          </span>
                        </td>

                        {/* STORAGE LOCATION */}
                        <td className="py-3.5 px-3">
                          <div className="text-xs">
                            <span className="font-bold text-[#1F1915] block">{item.storageLocation}</span>
                            <span className="font-mono text-[10px] text-[#8C7A6B]">{item.vaultBay}</span>
                          </div>
                        </td>

                        {/* CURRENT VALUE */}
                        <td className="py-3.5 px-3 text-right font-mono font-black text-[#1F1915]">
                          ₹{item.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* STATUS */}
                        <td className="py-3.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold font-mono bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                            Demo Allocation
                          </span>
                        </td>

                        {/* ACTION */}
                        <td className="py-3.5 px-3 text-center">
                          <button
                            onClick={() => setSelectedHolding(item)}
                            className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3 py-1.5 rounded-xl border border-[#E5D7C5] transition-all inline-flex items-center gap-1 shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#B87333]" />
                            <span>View Details</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* MOBILE STACKED CARDS */}
            <div className="md:hidden space-y-3">
              {filteredHoldings.length === 0 ? (
                <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-2xl p-6 text-center text-[#8C7A6B] font-medium text-xs">
                  No physical vault holdings found.
                </div>
              ) : (
                filteredHoldings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E8E0D5] rounded-2xl p-3.5 shadow-2xs space-y-2.5"
                  >
                    {/* ROW 1: HEADER & BADGE */}
                    <div className="flex items-center justify-between gap-2 border-b border-[#F0E8DC] pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                          {item.symbol}
                        </span>
                        <div>
                          <h4 className="font-black text-sm text-[#1F1915] leading-snug">
                            {item.metalName}
                          </h4>
                          <span className="text-[10px] font-mono text-[#8C7A6B]">
                            {item.purityGrade}
                          </span>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold font-mono bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                        Demo Spec
                      </span>
                    </div>

                    {/* ROW 2: QUANTITY & STORAGE */}
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#FAF7F2] p-2.5 rounded-xl border border-[#F0E8DC]">
                      <div>
                        <span className="text-[10px] text-[#8C7A6B] block">Vault Quantity</span>
                        <span className="font-bold text-[#1F1915]">
                          {item.quantity.toLocaleString('en-IN')} {item.unit}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-[#8C7A6B] block">Storage Location</span>
                        <span className="font-bold text-[#1F1915] truncate block">
                          {item.storageLocation}
                        </span>
                      </div>
                    </div>

                    {/* ROW 3: CURRENT VALUE & DETAILS BUTTON */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div>
                        <span className="text-[10px] text-[#8C7A6B] uppercase font-mono block">Current Value</span>
                        <span className="font-mono font-black text-sm text-[#1F1915]">
                          ₹{item.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedHolding(item)}
                        className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3 py-1.5 rounded-xl border border-[#E5D7C5] transition-all inline-flex items-center gap-1 shadow-2xs"
                      >
                        <span>View Details</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#B87333]" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* CUSTODY / SECURITY SECTION */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
            <div>
              <h3 className="text-sm font-black text-[#1F1915] uppercase tracking-wider font-mono">
                VAULT & CUSTODY SPECIFICATIONS (PLANNED / DEMO)
              </h3>
              <p className="text-xs text-[#7A6A5C] font-medium font-sans mt-0.5">
                Physical infrastructure architecture and planned custody compliance framework.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-sans">
              {/* CARD 1 */}
              <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-3.5 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-[#8C5120]">
                  <Lock className="w-4 h-4" />
                  <span className="text-xs font-bold font-mono uppercase text-[#1F1915]">PHYSICAL CUSTODY</span>
                </div>
                <p className="text-xs text-[#5C4E43] font-medium">Planned Physical Vaulting</p>
                <div className="pt-1 text-[11px] font-mono font-bold text-[#8C5120]">Provider Integration Required</div>
              </div>

              {/* CARD 2 */}
              <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-3.5 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-[#8C5120]">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xs font-bold font-mono uppercase text-[#1F1915]">VAULT STATUS</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#B45309] font-mono">
                  <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                  <span>● Planned Architecture</span>
                </div>
                <p className="text-[11px] text-[#7A6A5C] font-medium">Demo Infrastructure Mock</p>
              </div>

              {/* CARD 3 */}
              <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-3.5 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-[#B87333]">
                  <Award className="w-4 h-4" />
                  <span className="text-xs font-bold font-mono uppercase text-[#1F1915]">AUDIT SPECIFICATION</span>
                </div>
                <p className="text-xs font-mono font-bold text-[#1F1915]">Quarterly Schedule</p>
                <p className="text-[11px] text-[#7A6A5C] font-medium">Target Assayer Specification</p>
              </div>

              {/* CARD 4 */}
              <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-3.5 rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-[#8C5120]">
                  <Truck className="w-4 h-4" />
                  <span className="text-xs font-bold font-mono uppercase text-[#1F1915]">DELIVERY / DISPATCH</span>
                </div>
                <p className="text-xs font-bold text-[#1F1915]">Planned Feature</p>
                <p className="text-[11px] text-[#7A6A5C] font-medium">Logistics Provider Required</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HOLDING DETAILS MODAL */}
      <AnimatePresence>
        {selectedHolding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              {/* HEADER */}
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-sm flex items-center justify-center border border-[#E5D7C5]">
                    {selectedHolding.symbol}
                  </span>
                  <div>
                    <h3 className="text-base font-black text-[#1F1915] font-sans">
                      {selectedHolding.metalName}
                    </h3>
                    <p className="text-[11px] text-[#8C7A6B] font-mono">
                      Lot ID: {selectedHolding.lotNumber}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedHolding(null)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* DETAILS CONTENT */}
              <div className="space-y-3">
                <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#5C4E43]">Custody Status</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold font-mono bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                    Demo Specimen
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                  <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                    <span className="text-[10px] text-[#8C7A6B] block uppercase">Quantity Spec</span>
                    <span className="font-black text-sm text-[#1F1915]">
                      {selectedHolding.quantity.toLocaleString('en-IN')} {selectedHolding.unit}
                    </span>
                  </div>

                  <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                    <span className="text-[10px] text-[#8C7A6B] block uppercase">Purity / Grade</span>
                    <span className="font-bold text-xs text-[#1F1915]">{selectedHolding.purityGrade}</span>
                  </div>

                  <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                    <span className="text-[10px] text-[#8C7A6B] block uppercase">Target Depot</span>
                    <span className="font-bold text-xs text-[#1F1915]">{selectedHolding.storageLocation}</span>
                  </div>

                  <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                    <span className="text-[10px] text-[#8C7A6B] block uppercase">Vault Bay Spec</span>
                    <span className="font-bold text-xs text-[#1F1915]">{selectedHolding.vaultBay}</span>
                  </div>

                  <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                    <span className="text-[10px] text-[#8C7A6B] block uppercase">Planned Assayer</span>
                    <span className="font-bold text-xs text-[#1F1915]">{selectedHolding.assayer}</span>
                  </div>

                  <div className="bg-white border border-[#E8E0D5] p-2.5 rounded-xl space-y-0.5">
                    <span className="text-[10px] text-[#8C7A6B] block uppercase">Spec Hallmark</span>
                    <span className="font-bold text-xs text-[#8C5120]">{selectedHolding.hallmarkCode}</span>
                  </div>
                </div>

                <div className="bg-[#FAF7F2] border border-[#E5D7C5] p-3 rounded-xl flex items-center justify-between font-mono">
                  <span className="text-xs font-bold text-[#8C5120]">ESTIMATED VALUE</span>
                  <span className="text-base font-black text-[#1F1915]">
                    ₹{selectedHolding.totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {/* CERTIFICATE INFO */}
                <div className="bg-[#F7EFE4]/50 border border-[#E5D7C5] rounded-xl p-3 text-xs space-y-1 font-mono">
                  <div className="flex justify-between text-[#7A6A5C]">
                    <span>Sample Cert ID:</span>
                    <span className="font-bold text-[#1F1915]">{selectedHolding.certificateId}</span>
                  </div>
                  <div className="flex justify-between text-[#7A6A5C]">
                    <span>Simulated Custody Date:</span>
                    <span className="font-bold text-[#1F1915]">{selectedHolding.custodyDate}</span>
                  </div>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-[#F0E8DC]">
                <button
                  onClick={() => {
                    addToast('info', 'Demo Certificate Preview', `Sample certificate ${selectedHolding.certificateId} shown in demo mode.`);
                  }}
                  className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-3.5 py-2 rounded-xl border border-[#E5D7C5] flex items-center gap-1.5 transition-all shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>Sample Certificate</span>
                </button>

                <button
                  onClick={() => {
                    addToast(
                      'info',
                      'Physical Delivery Unavailable',
                      'Physical delivery is coming soon. Physical conversion requires live custody infrastructure.'
                    );
                  }}
                  className="bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#8C5120] font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all border border-[#E5D7C5] shadow-2xs"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Physical Delivery (Coming Soon)</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AUDIT RECORDS MODAL */}
      <AnimatePresence>
        {showAuditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-[#F7EFE4] text-[#8C5120] rounded-lg">
                    <Award className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-[#1F1915]">
                      VAULT AUDIT SPECIFICATION (DEMO)
                    </h3>
                    <p className="text-[11px] text-[#8C7A6B] font-mono">Ref: AUD-SPEC-DEMO-0089</p>
                  </div>
                </div>

                <button
                  onClick={() => setShowAuditModal(false)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="bg-[#FFFBEB] border border-[#FDE68A] p-3 rounded-xl space-y-1 text-[#92400E]">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
                    <span>AUDIT ARCHITECTURE SPECIFICATION</span>
                  </div>
                  <p className="text-[11px] text-[#92400E]/90">
                    Demonstration layout representing planned 1:1 allocated physical custody reconciliation workflow.
                  </p>
                </div>

                <div className="bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Target Inspection Frequency:</span>
                    <span className="font-bold text-[#1F1915]">Monthly Assayer Audit</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Planned Inspectorate:</span>
                    <span className="font-bold text-[#1F1915]">Accredited Assaying Agency</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Bar Seal Security Standard:</span>
                    <span className="font-bold text-[#8C5120]">Tamper-Evident RFID/Barcoding</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Integration Status:</span>
                    <span className="font-bold text-[#B45309]">Provider Integration Required</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#7A6A5C] text-center italic font-sans pt-1">
                  Physical vaulting and verification workflows require operational custodian and assayer onboarding.
                </div>
              </div>

              <div className="pt-2 flex justify-end border-t border-[#F0E8DC]">
                <button
                  onClick={() => setShowAuditModal(false)}
                  className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-4 py-2 rounded-xl border border-[#E5D7C5]"
                >
                  Close Audit View
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ARMORED DISPATCH REQUEST MODAL */}
      <AnimatePresence>
        {showDeliveryModal && selectedHolding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-[#F7EFE4] text-[#8C5120] rounded-lg">
                    <Truck className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-[#1F1915]">
                      REQUEST ARMORED DISPATCH
                    </h3>
                    <p className="text-[11px] text-[#8C7A6B] font-mono">{selectedHolding.metalName}</p>
                  </div>
                </div>

                <button
                  onClick={() => setShowDeliveryModal(false)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleDeliverySubmit} className="space-y-3 font-mono text-xs">
                <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-3 rounded-xl space-y-1">
                  <span className="text-[10px] text-[#8C7A6B] uppercase block">Selected Vault Holding</span>
                  <div className="flex justify-between font-bold text-[#1F1915] text-sm font-sans">
                    <span>{selectedHolding.metalName}</span>
                    <span>{selectedHolding.quantity} {selectedHolding.unit}</span>
                  </div>
                  <span className="text-[10px] text-[#8C5120] block">Lot Ref: {selectedHolding.lotNumber}</span>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-[#7A6A5C] uppercase tracking-wider block mb-1">
                    Armored Delivery Destination Address
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D5] focus:border-[#B87333] rounded-xl px-3 py-2 text-xs font-bold text-[#1F1915] focus:outline-none font-sans"
                    required
                  />
                </div>

                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] space-y-1 text-[#7A6A5C]">
                  <div className="flex justify-between">
                    <span>Assaying & Handling Charge:</span>
                    <span className="font-bold text-[#1F1915]">₹1,250</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insured Transit Fee:</span>
                    <span className="font-bold text-[#1F1915]">₹450</span>
                  </div>
                  <div className="pt-1 border-t border-[#E8E0D5] flex justify-between font-black text-[#1F1915]">
                    <span>Estimated Dispatch Window:</span>
                    <span className="text-[#2E7D32]">2 - 4 Business Days</span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowDeliveryModal(false)}
                    className="px-4 py-2 bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl text-xs font-bold text-[#1F1915]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#8C5120] hover:bg-[#724018] text-white font-bold text-xs rounded-xl shadow-2xs"
                  >
                    Confirm Dispatch Request
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
