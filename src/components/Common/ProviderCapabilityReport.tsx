import React, { useState, useEffect } from 'react';
import { ShieldCheck, RefreshCw, ChevronDown, ChevronUp, Database, Radio, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { ProviderCapabilityItem } from '../../types';

interface CapabilityReportData {
  timestamp: string;
  provider: string;
  status: string;
  usdInrRate: number | null;
  capabilityMatrix: ProviderCapabilityItem[];
}

export const ProviderCapabilityReport: React.FC<{ defaultExpanded?: boolean }> = ({ defaultExpanded = false }) => {
  const [report, setReport] = useState<CapabilityReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [lastFetched, setLastFetched] = useState<string>('');

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/capability-matrix');
      if (res.ok) {
        const data = await res.json();
        setReport(data);
        setLastFetched(new Date().toLocaleTimeString('en-US', { hour12: false }));
      }
    } catch (e) {
      console.warn('Failed to fetch capability matrix:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
    const interval = setInterval(fetchReport, 10000);
    return () => clearInterval(interval);
  }, []);

  const matrix = report?.capabilityMatrix || [];
  const realtimeCount = matrix.filter((m) => m.status === 'LIVE').length;
  const delayedCount = matrix.filter((m) => m.status === 'DELAYED' || m.status === 'CLOSED').length;
  const unavailableCount = matrix.filter((m) => m.status === 'UNAVAILABLE').length;

  return (
    <div id="provider-capability-matrix-panel" className="bg-[#1C1613] text-[#FAF6F0] rounded-2xl border border-[#3E2F23] shadow-md overflow-hidden font-sans text-xs">
      {/* Header Bar */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-3.5 sm:p-4 bg-[#261E1A] hover:bg-[#2F2520] cursor-pointer flex flex-wrap items-center justify-between gap-3 transition-colors border-b border-[#3E2F23]"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#B87333]/20 border border-[#B87333]/40 flex items-center justify-center text-[#B87333] shrink-0">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#B87333] font-mono">
                INTERNAL AUDIT
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#142A16] text-[#4ADE80] border border-[#22C55E]/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                <span>AUTHORITATIVE MAPPING AUDIT</span>
              </span>
            </div>
            <h3 className="text-sm font-black text-white mt-0.5">
              Market-Data Provider Capability &amp; Instrument Matrix
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono">
          <div className="hidden sm:flex items-center gap-2 text-[10px]">
            <span className="px-2 py-0.5 rounded bg-black/40 text-[#9CA3AF] border border-[#3E2F23]">
              USD/INR: <strong className="text-white">{report?.usdInrRate ? `₹${report.usdInrRate.toFixed(2)}` : 'UNAVAILABLE'}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-black/40 text-[#9CA3AF] border border-[#3E2F23]">
              Feed Status: <strong className="text-white">{report?.status || 'DELAYED'}</strong>
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              fetchReport();
            }}
            disabled={loading}
            className="p-1.5 rounded-lg bg-[#3E2F23] hover:bg-[#523E2E] text-[#D1C7BD] hover:text-white transition-colors"
            title="Refresh Matrix"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            className="p-1.5 rounded-lg bg-[#3E2F23] hover:bg-[#523E2E] text-[#D1C7BD] hover:text-white transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Summary Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[#17120F] border-b border-[#2C211A] text-[11px] font-mono">
        <div className="flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-[#B87333]" />
          <span className="text-[#9C8B7E]">Pipeline:</span>
          <span className="font-bold text-white">Provider → SSE</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
          <span className="text-[#9C8B7E]">Realtime:</span>
          <span className="font-bold text-white">{realtimeCount}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
          <span className="text-[#9C8B7E]">Delayed (15m):</span>
          <span className="font-bold text-white">{delayedCount}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
          <span className="text-[#9C8B7E]">Unavailable:</span>
          <span className="font-bold text-white">{unavailableCount}</span>
        </div>
      </div>

      {/* Expanded Table Content */}
      {isExpanded && (
        <div className="p-3 sm:p-4 space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[10.5px] border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-[#3E2F23] text-[#A69383] uppercase tracking-wider text-[9.5px]">
                  <th className="pb-2 px-2 font-black">JMD INSTRUMENT</th>
                  <th className="pb-2 px-2 font-black">PROVIDER</th>
                  <th className="pb-2 px-2 font-black">PROVIDER SYMBOL</th>
                  <th className="pb-2 px-2 font-black">UNDERLYING INSTRUMENT NAME</th>
                  <th className="pb-2 px-2 font-black">EXCHANGE</th>
                  <th className="pb-2 px-2 font-black">CURRENCY</th>
                  <th className="pb-2 px-2 font-black">UNIT (RAW → JMD)</th>
                  <th className="pb-2 px-2 font-black">DATA TYPE</th>
                  <th className="pb-2 px-2 font-black">STATUS</th>
                  <th className="pb-2 px-2 font-black">PROXY?</th>
                  <th className="pb-2 px-2 font-black">LAST PROVIDER TIMESTAMP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2C211A]">
                {matrix.map((row) => {
                  const isLive = row.status === 'LIVE';
                  const isDelayed = row.status === 'DELAYED' || row.status === 'CLOSED';
                  const isUnavailable = row.status === 'UNAVAILABLE';

                  return (
                    <tr key={row.id} className="hover:bg-[#261E1A] transition-colors">
                      {/* 1. JMD INSTRUMENT */}
                      <td className="py-2.5 px-2 font-bold text-white whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-[#3E2F23] text-[#E5D7C5] font-black text-[10px]">
                            {row.symbol}
                          </span>
                          <span className="text-[#F3EEEA]">
                            {row.instrument.replace(`${row.symbol} — `, '')}
                          </span>
                        </div>
                      </td>

                      {/* 2. PROVIDER */}
                      <td className="py-2.5 px-2 text-[#D1C7BD] whitespace-nowrap">
                        {row.provider}
                      </td>

                      {/* 3. PROVIDER SYMBOL */}
                      <td className="py-2.5 px-2 font-bold text-[#E5D7C5] whitespace-nowrap">
                        {row.providerSymbol}
                      </td>

                      {/* 4. UNDERLYING INSTRUMENT NAME */}
                      <td className="py-2.5 px-2 text-[#C5B7A8] whitespace-nowrap max-w-[220px] truncate" title={row.underlyingInstrumentName}>
                        {row.underlyingInstrumentName || 'N/A'}
                      </td>

                      {/* 5. EXCHANGE */}
                      <td className="py-2.5 px-2 text-[#A69383] whitespace-nowrap">
                        {row.exchange || 'N/A'}
                      </td>

                      {/* 6. CURRENCY */}
                      <td className="py-2.5 px-2 text-[#A69383] whitespace-nowrap">
                        {row.currency || 'N/A'}
                      </td>

                      {/* 7. UNIT */}
                      <td className="py-2.5 px-2 text-[#E5D7C5] whitespace-nowrap">
                        {row.providerUnit && row.providerUnit !== 'N/A'
                          ? `${row.providerUnit} → ${row.convertedUnit}`
                          : row.convertedUnit || 'N/A'}
                      </td>

                      {/* 8. DATA TYPE */}
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-black ${
                          row.dataType === 'UNDERLYING'
                            ? 'bg-[#142A16] text-[#4ADE80] border border-[#22C55E]/40'
                            : row.dataType === 'PROXY'
                            ? 'bg-[#2B1D0E] text-[#FBBF24] border border-[#F59E0B]/40'
                            : 'bg-[#261414] text-[#F87171] border border-[#EF4444]/40'
                        }`}>
                          {row.dataType}
                        </span>
                      </td>

                      {/* 9. REALTIME / DELAYED / UNAVAILABLE */}
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-black inline-flex items-center gap-1 ${
                          isLive
                            ? 'bg-[#142A16] text-[#4ADE80]'
                            : isDelayed
                            ? 'bg-[#2B1D0E] text-[#FBBF24]'
                            : 'bg-[#261414] text-[#F87171]'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isLive ? 'bg-[#4ADE80] animate-pulse' : isDelayed ? 'bg-[#FBBF24]' : 'bg-[#F87171]'
                          }`} />
                          <span>{row.status}</span>
                        </span>
                      </td>

                      {/* 10. PROXY: YES/NO */}
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                          row.isProxy === 'YES'
                            ? 'bg-[#2B1D0E] text-[#FBBF24]'
                            : row.dataType === 'UNDERLYING'
                            ? 'bg-[#142A16] text-[#4ADE80]'
                            : 'bg-[#261414] text-[#9CA3AF]'
                        }`}>
                          {row.isProxy}
                        </span>
                      </td>

                      {/* 11. LAST PROVIDER TIMESTAMP */}
                      <td className="py-2.5 px-2 text-[#9C8B7E] whitespace-nowrap">
                        {row.lastProviderTimestamp && row.lastProviderTimestamp !== 'N/A'
                          ? row.lastProviderTimestamp
                          : 'N/A'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mathematical & Conversion Explanations */}
          <div className="p-3 rounded-xl bg-[#140F0D] border border-[#2C211A] space-y-2 text-[10px] text-[#8C7A6B]">
            <div className="flex items-center gap-1.5 font-bold text-[#E5D7C5]">
              <ShieldCheck className="w-4 h-4 text-[#B87333] shrink-0" />
              <span>Conversion &amp; Integrity Audit Documentation</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[10px]">
              <div className="p-2 rounded bg-black/40 border border-[#2C211A]">
                <strong className="text-white">Copper (CU):</strong> COMEX Futures (HG=F) quoted in USD/lb. Converted via: <code>(USD/lb ÷ 0.45359237) × USD/INR = ₹/kg</code>.
              </div>
              <div className="p-2 rounded bg-black/40 border border-[#2C211A]">
                <strong className="text-white">Aluminium (AL):</strong> COMEX Futures (ALI=F) quoted in USD/MT. Converted via: <code>(USD/MT ÷ 1000) × USD/INR = ₹/kg</code>.
              </div>
              <div className="p-2 rounded bg-black/40 border border-[#2C211A]">
                <strong className="text-white">Precious (AU/AG/PT):</strong> Quoted in USD/troy oz. Converted via: <code>(USD/troy oz ÷ 31.1034768) × USD/INR = ₹/gram</code>.
              </div>
              <div className="p-2 rounded bg-black/40 border border-[#2C211A]">
                <strong className="text-white">Iron Ore (FE):</strong> Removed defunct 2021 TIO=F contract. Marked <code>UNAVAILABLE</code> (No public free feed).
              </div>
              <div className="p-2 rounded bg-black/40 border border-[#2C211A]">
                <strong className="text-white">TMT Steel (STL):</strong> Removed SLX equity ETF. Marked <code>UNAVAILABLE</code> to prevent false conversions.
              </div>
              <div className="p-2 rounded bg-black/40 border border-[#2C211A]">
                <strong className="text-white">LME &amp; Scrap (NI, ZN, PB, BRS, HMS):</strong> Proprietary/OTC markets marked <code>UNAVAILABLE</code>.
              </div>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-[#2C211A] text-[9.5px]">
              <span>Rule Enforcement: Zero synthetic ticks, zero arbitrary ETF conversions, genuine upstream timestamps only.</span>
              <span>Audit Time: {lastFetched || 'Just now'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
