import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Server,
  Activity,
  Users,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Zap,
  Boxes,
  Clock,
  Newspaper,
  Megaphone,
  History,
  PlusCircle,
  Trash2,
  Edit3,
  Check,
  Building,
  Lock,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';
import { useMetal } from '../../context/MetalContext';
import {
  CompanyInventoryItem,
  InventoryAdjustment,
  MarketSessionConfig,
  MarketNewsItem,
  JMDAnnouncement,
  AdminAuditLog,
} from '../../types';

type AdminTab = 'overview' | 'inventory' | 'sessions' | 'announcements' | 'news' | 'audit';

export const AdminView: React.FC = () => {
  const {
    userProfile,
    executionStatus,
    companyInventory,
    inventoryAdjustments,
    fetchCompanyInventory,
    fetchInventoryAdjustments,
    createInventoryAdjustment,
    marketSessions,
    fetchMarketSessions,
    updateMarketSessionConfig,
    marketNews,
    fetchMarketNews,
    publishMarketNews,
    deleteMarketNews,
    announcements,
    fetchAnnouncements,
    publishAnnouncement,
    deleteAnnouncement,
    adminAuditLogs,
    fetchAdminAuditLogs,
  } = useMetal();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [telemetryData, setTelemetryData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Adjustment Modal State (inventory_adjustments)
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [selectedMetalId, setSelectedMetalId] = useState('copper');
  const [adjType, setAdjType] = useState<'INFLOW' | 'OUTFLOW' | 'RESERVE' | 'RELEASE_RESERVE' | 'AUDIT_CORRECTION'>('INFLOW');
  const [adjTonnes, setAdjTonnes] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [adjSubmitting, setAdjSubmitting] = useState(false);

  // Announcement Modal State (jmd_announcements)
  const [annModalOpen, setAnnModalOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annPriority, setAnnPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [annPinned, setAnnPinned] = useState(false);
  const [annAuthor, setAnnAuthor] = useState('JMD Platform Operations');

  // News Modal State (market_news)
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSource, setNewsSource] = useState('JMD Metals Desk');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsCategory, setNewsCategory] = useState<'Markets' | 'Copper' | 'Aluminium' | 'Nickel' | 'Precious Metals' | 'Industrial' | 'JMD Updates'>('Copper');
  const [newsSentiment, setNewsSentiment] = useState<'BULLISH' | 'BEARISH' | 'NEUTRAL'>('BULLISH');
  const [newsRelatedMetal, setNewsRelatedMetal] = useState('copper');

  // Session Edit State (market_sessions_config)
  const [editingSession, setEditingSession] = useState<MarketSessionConfig | null>(null);
  const [sessOpenTime, setSessOpenTime] = useState('09:00');
  const [sessCloseTime, setSessCloseTime] = useState('23:30');
  const [sessIsActive, setSessIsActive] = useState(true);

  const fetchTelemetry = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      if (res.ok) {
        const json = await res.json();
        setTelemetryData(json);
      }
    } catch (err) {
      console.error('Failed to load admin overview:', err);
    } finally {
      setLoading(false);
    }
  };

  const reloadAll = async () => {
    setLoading(true);
    await Promise.all([
      fetchTelemetry(),
      fetchCompanyInventory(),
      fetchInventoryAdjustments(),
      fetchMarketSessions(),
      fetchMarketNews(),
      fetchAnnouncements(),
      fetchAdminAuditLogs(),
    ]);
    setLoading(false);
  };

  useEffect(() => {
    reloadAll();
  }, []);

  const handleApplyAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjTonnes || isNaN(Number(adjTonnes)) || Number(adjTonnes) <= 0 || !adjReason) return;

    setAdjSubmitting(true);
    const res = await createInventoryAdjustment({
      metal_id: selectedMetalId,
      adjustment_type: adjType,
      tonnes: Number(adjTonnes),
      reason: adjReason,
    });
    setAdjSubmitting(false);

    if (res.success) {
      setAdjustModalOpen(false);
      setAdjTonnes('');
      setAdjReason('');
      fetchAdminAuditLogs();
    }
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    const res = await publishAnnouncement({
      title: annTitle,
      content: annContent,
      priority: annPriority,
      is_pinned: annPinned,
      author_name: annAuthor,
    });

    if (res.success) {
      setAnnModalOpen(false);
      setAnnTitle('');
      setAnnContent('');
      fetchAdminAuditLogs();
    }
  };

  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle || !newsSummary) return;

    const res = await publishMarketNews({
      title: newsTitle,
      source: newsSource,
      summary: newsSummary,
      category: newsCategory,
      sentiment: newsSentiment,
      related_metals: [newsRelatedMetal],
      author: 'JMD Metals Desk',
    });

    if (res.success) {
      setNewsModalOpen(false);
      setNewsTitle('');
      setNewsSummary('');
      fetchAdminAuditLogs();
    }
  };

  const handleSaveSession = async () => {
    if (!editingSession) return;
    await updateMarketSessionConfig({
      market_code: editingSession.market_code,
      open_time_ist: sessOpenTime,
      close_time_ist: sessCloseTime,
      is_active: sessIsActive,
    });
    setEditingSession(null);
    fetchAdminAuditLogs();
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF7F2] p-6 rounded-3xl border border-[#E5D7C5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-[#2A201A] text-[#D9A066] text-[10px] font-black rounded-md uppercase tracking-wider">
              ADMINISTRATIVE CONTROL HUB
            </span>
            <span className="text-xs text-[#8C7A6B]">Role: {userProfile.role?.toUpperCase() || 'ADMIN'}</span>
          </div>
          <h2 className="text-xl font-black text-[#2A201A]">JMD Metals Platform Command Center</h2>
          <p className="text-xs text-[#7A6A5C] mt-1">
            Manage company vault inventories, market session timelines, news publishing, official announcements, and immutable audit logs.
          </p>
        </div>

        <button
          type="button"
          onClick={reloadAll}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E5D7C5] hover:bg-[#F3EDE2] text-[#2A201A] rounded-xl text-xs font-bold transition-all shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Systems
        </button>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5D7C5] pb-3">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'overview'
              ? 'bg-[#2A201A] text-white shadow-xs'
              : 'bg-white text-[#7A6A5C] hover:bg-[#FAF7F2] border border-[#E5D7C5]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Overview & Telemetry
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'inventory'
              ? 'bg-[#2A201A] text-white shadow-xs'
              : 'bg-white text-[#7A6A5C] hover:bg-[#FAF7F2] border border-[#E5D7C5]'
          }`}
        >
          <Boxes className="w-3.5 h-3.5" />
          Company Inventory ({companyInventory.length})
        </button>

        <button
          onClick={() => setActiveTab('sessions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sessions'
              ? 'bg-[#2A201A] text-white shadow-xs'
              : 'bg-white text-[#7A6A5C] hover:bg-[#FAF7F2] border border-[#E5D7C5]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Market Sessions ({marketSessions.length})
        </button>

        <button
          onClick={() => setActiveTab('announcements')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'announcements'
              ? 'bg-[#2A201A] text-white shadow-xs'
              : 'bg-white text-[#7A6A5C] hover:bg-[#FAF7F2] border border-[#E5D7C5]'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5" />
          Announcements ({announcements.length})
        </button>

        <button
          onClick={() => setActiveTab('news')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'news'
              ? 'bg-[#2A201A] text-white shadow-xs'
              : 'bg-white text-[#7A6A5C] hover:bg-[#FAF7F2] border border-[#E5D7C5]'
          }`}
        >
          <Newspaper className="w-3.5 h-3.5" />
          Market News Desk ({marketNews.length})
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'audit'
              ? 'bg-[#2A201A] text-white shadow-xs'
              : 'bg-white text-[#7A6A5C] hover:bg-[#FAF7F2] border border-[#E5D7C5]'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Audit Logs ({adminAuditLogs.length})
        </button>
      </div>

      {/* 1. OVERVIEW & TELEMETRY TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-[#E5D7C5] rounded-2xl shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-xs font-bold uppercase">Total Orders Logged</span>
                <FileText className="w-4 h-4 text-[#B87333]" />
              </div>
              <p className="text-2xl font-black text-[#2A201A]">{telemetryData?.summary?.totalOrders || 0}</p>
              <div className="flex gap-2 text-[11px] text-[#7A6A5C] pt-1">
                <span>Paper: {telemetryData?.summary?.paperOrders || 0}</span>
                <span>•</span>
                <span>Live: {telemetryData?.summary?.liveOrders || 0}</span>
              </div>
            </div>

            <div className="p-5 bg-white border border-[#E5D7C5] rounded-2xl shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-xs font-bold uppercase">Filled / Executed</span>
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
              </div>
              <p className="text-2xl font-black text-[#2E7D32]">{telemetryData?.summary?.filledOrders || 0}</p>
              <p className="text-[11px] text-[#7A6A5C]">Completed trades across ledger</p>
            </div>

            <div className="p-5 bg-white border border-[#E5D7C5] rounded-2xl shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-xs font-bold uppercase">Vault Managed Metals</span>
                <Boxes className="w-4 h-4 text-[#D97706]" />
              </div>
              <p className="text-2xl font-black text-[#2A201A]">{companyInventory.length} Metals</p>
              <p className="text-[11px] text-[#7A6A5C]">Active company inventory pools</p>
            </div>

            <div className="p-5 bg-white border border-[#E5D7C5] rounded-2xl shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[#8C7A6B]">
                <span className="text-xs font-bold uppercase">Admin Actions Audited</span>
                <History className="w-4 h-4 text-[#2980B9]" />
              </div>
              <p className="text-2xl font-black text-[#2A201A]">{adminAuditLogs.length}</p>
              <p className="text-[11px] text-[#7A6A5C]">Tamper-evident logs</p>
            </div>
          </div>

          {/* Broker Adapter Health Card */}
          <div className="p-6 bg-white border border-[#E5D7C5] rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5D7C5] pb-3">
              <div className="flex items-center gap-2.5">
                <Server className="w-5 h-5 text-[#B87333]" />
                <h3 className="text-base font-black text-[#2A201A]">Execution Provider Health & Status</h3>
              </div>
              <span
                className={`px-3 py-1 text-xs font-black rounded-full uppercase ${
                  executionStatus.live.isConnected
                    ? 'bg-[#E8F5E9] text-[#2E7D32]'
                    : 'bg-[#FEF3C7] text-[#D97706]'
                }`}
              >
                {executionStatus.live.isConnected ? 'Connected' : 'Credentials Unset'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-[#FAF7F2] border border-[#E5D7C5] rounded-2xl space-y-2">
                <h4 className="font-bold text-[#2A201A] flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-[#D97706]" />
                  Live Execution Configuration
                </h4>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">LIVE_EXECUTION_ENABLED:</span>
                    <span className="font-mono font-bold">{String(telemetryData?.liveProvider?.enabled)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">EXECUTION_PROVIDER:</span>
                    <span className="font-mono font-bold">{telemetryData?.liveProvider?.provider}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">API Key Configured:</span>
                    <span className="font-mono font-bold">{telemetryData?.liveProvider?.hasApiKey ? 'YES' : 'NO'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">API Secret Configured:</span>
                    <span className="font-mono font-bold">{telemetryData?.liveProvider?.hasSecret ? 'YES' : 'NO'}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#FAF7F2] border border-[#E5D7C5] rounded-2xl space-y-2">
                <h4 className="font-bold text-[#2A201A] flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#2E7D32]" />
                  Safety & Regulatory Enforcements
                </h4>
                <ul className="list-disc list-inside text-[11px] text-[#5C4E43] space-y-1">
                  <li>No simulated fills for unconfigured live broker accounts.</li>
                  <li>Idempotency keys enforced on every order request.</li>
                  <li>All orders timestamped with full state-machine event audit trail.</li>
                  <li>Supabase Row Level Security (RLS) restricts access to authenticating owner.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. COMPANY INVENTORY TAB (company_inventory & inventory_adjustments) */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-[#2A201A]">Company Vault Inventory (company_inventory)</h3>
              <p className="text-xs text-[#7A6A5C]">
                Real-time physical vault reserves, segregated client allocations, and deliverable stocks.
              </p>
            </div>
            <button
              onClick={() => setAdjustModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#B87333] hover:bg-[#A06028] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              Adjust Stock Level
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {companyInventory.map((item) => (
              <div key={item.id} className="p-5 bg-white border border-[#E5D7C5] rounded-2xl space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-[#FAF7F2] border border-[#E5D7C5] text-[#2A201A] text-[10px] font-black rounded font-mono">
                    {item.symbol}
                  </span>
                  <span className="text-[10px] text-[#8C7A6B] font-bold">{item.purity}</span>
                </div>
                <div>
                  <h4 className="font-black text-[#2A201A] text-sm">{item.metal_name}</h4>
                  <p className="text-[10px] text-[#8C7A6B] truncate">{item.warehouse_location}</p>
                </div>
                <div className="border-t border-[#F3EDE2] pt-2 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#8C7A6B]">Total Vault Stock:</span>
                    <span className="font-black text-[#2A201A]">
                      {item.total_tonnes.toLocaleString()} {item.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#2E7D32]">
                    <span>Available Spot:</span>
                    <span className="font-black">
                      {item.available_tonnes.toLocaleString()} {item.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#D97706]">
                    <span>Reserved / Contract:</span>
                    <span className="font-black">
                      {item.reserved_tonnes.toLocaleString()} {item.unit}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Adjustments Ledger Table (inventory_adjustments) */}
          <div className="p-6 bg-white border border-[#E5D7C5] rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5D7C5] pb-3">
              <h3 className="text-base font-black text-[#2A201A]">Inventory Adjustments Audit (inventory_adjustments)</h3>
              <span className="text-xs text-[#8C7A6B]">{inventoryAdjustments.length} logged adjustments</span>
            </div>

            {inventoryAdjustments.length === 0 ? (
              <p className="text-xs text-center py-6 text-[#8C7A6B]">No inventory adjustments recorded.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5D7C5] text-[#8C7A6B] font-bold text-[10px] uppercase">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Metal</th>
                      <th className="py-2.5 px-3">Adjustment Type</th>
                      <th className="py-2.5 px-3">Tonnes</th>
                      <th className="py-2.5 px-3">Reason / Batch Ref</th>
                      <th className="py-2.5 px-3">Auditor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EDE2]">
                    {inventoryAdjustments.map((adj) => (
                      <tr key={adj.id} className="hover:bg-[#FAF7F2]">
                        <td className="py-2.5 px-3 font-mono text-[#8C7A6B]">
                          {new Date(adj.created_at).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#2A201A] uppercase">{adj.metal_id}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-black ${
                              adj.adjustment_type === 'INFLOW'
                                ? 'bg-[#E8F5E9] text-[#2E7D32]'
                                : adj.adjustment_type === 'OUTFLOW'
                                ? 'bg-[#FFEBEE] text-[#C62828]'
                                : 'bg-[#FEF3C7] text-[#D97706]'
                            }`}
                          >
                            {adj.adjustment_type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold">{adj.tonnes} T</td>
                        <td className="py-2.5 px-3 text-[#5C4E43] max-w-xs truncate">{adj.reason}</td>
                        <td className="py-2.5 px-3 text-[#8C7A6B] text-[11px]">{adj.performed_by || 'Admin'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. MARKET SESSIONS CONFIG TAB (market_sessions_config) */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-black text-[#2A201A]">Market Timeline & Exchange Sessions (market_sessions_config)</h3>
            <p className="text-xs text-[#7A6A5C]">
              Configure operational hours, weekend schedules, and trading window states in Asia/Kolkata (IST).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {marketSessions.map((sess) => (
              <div key={sess.id} className="p-6 bg-white border border-[#E5D7C5] rounded-3xl space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#F3EDE2] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-[#2A201A] text-white text-xs font-mono font-black rounded-lg">
                      {sess.market_code}
                    </span>
                    <h4 className="font-bold text-sm text-[#2A201A]">{sess.session_name}</h4>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      sess.isOpenNow ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#F3EDE2] text-[#8C7A6B]'
                    }`}
                  >
                    {sess.statusText || (sess.isOpenNow ? 'OPEN' : 'CLOSED')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#FAF7F2] rounded-xl">
                    <span className="text-[#8C7A6B] text-[10px] uppercase font-bold block">Open Time (IST)</span>
                    <span className="text-base font-black text-[#2A201A]">{sess.open_time_ist}</span>
                  </div>
                  <div className="p-3 bg-[#FAF7F2] rounded-xl">
                    <span className="text-[#8C7A6B] text-[10px] uppercase font-bold block">Close Time (IST)</span>
                    <span className="text-base font-black text-[#2A201A]">{sess.close_time_ist}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-[#8C7A6B]">Timezone: {sess.timezone}</span>
                  <button
                    onClick={() => {
                      setEditingSession(sess);
                      setSessOpenTime(sess.open_time_ist);
                      setSessCloseTime(sess.close_time_ist);
                      setSessIsActive(sess.is_active);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E5D7C5] text-[#2A201A] rounded-xl text-xs font-bold"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Configure
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Session Edit Modal */}
          {editingSession && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white border border-[#E5D7C5] p-6 rounded-3xl max-w-md w-full space-y-4 shadow-xl">
                <h3 className="text-base font-black text-[#2A201A]">
                  Edit Market Session: {editingSession.market_code}
                </h3>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[#8C7A6B] font-bold mb-1">Open Time (HH:MM IST)</label>
                    <input
                      type="text"
                      value={sessOpenTime}
                      onChange={(e) => setSessOpenTime(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#8C7A6B] font-bold mb-1">Close Time (HH:MM IST)</label>
                    <input
                      type="text"
                      value={sessCloseTime}
                      onChange={(e) => setSessCloseTime(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="sess_active_check"
                      checked={sessIsActive}
                      onChange={(e) => setSessIsActive(e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="sess_active_check" className="font-bold text-[#2A201A]">
                      Session Active & Enabled
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-[#E5D7C5]">
                  <button
                    onClick={() => setEditingSession(null)}
                    className="px-4 py-2 border border-[#E5D7C5] hover:bg-[#FAF7F2] text-[#2A201A] rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveSession}
                    className="px-4 py-2 bg-[#2A201A] hover:bg-[#3D2E24] text-white rounded-xl text-xs font-bold"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. JMD ANNOUNCEMENTS TAB (jmd_announcements) */}
      {activeTab === 'announcements' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-[#2A201A]">Platform & Operations Announcements (jmd_announcements)</h3>
              <p className="text-xs text-[#7A6A5C]">
                Publish official alerts, platform release notes, and warehouse schedule notices.
              </p>
            </div>
            <button
              onClick={() => setAnnModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#B87333] hover:bg-[#A06028] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              New Announcement
            </button>
          </div>

          <div className="space-y-3">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="p-5 bg-white border border-[#E5D7C5] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2">
                    {ann.is_pinned && (
                      <span className="px-2 py-0.5 bg-[#2A201A] text-white text-[9px] font-black rounded uppercase">
                        PINNED
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                        ann.priority === 'HIGH' || ann.priority === 'URGENT'
                          ? 'bg-[#FFEBEE] text-[#C62828]'
                          : 'bg-[#FAF7F2] text-[#8C7A6B] border border-[#E5D7C5]'
                      }`}
                    >
                      {ann.priority}
                    </span>
                    <span className="text-xs text-[#8C7A6B]">
                      {new Date(ann.published_at).toLocaleDateString()} by {ann.author_name}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#2A201A]">{ann.title}</h4>
                  <p className="text-xs text-[#5C4E43] leading-relaxed">{ann.content}</p>
                </div>

                <button
                  onClick={() => deleteAnnouncement(ann.id)}
                  className="self-end md:self-center p-2 text-[#C62828] hover:bg-[#FFEBEE] rounded-xl transition-all"
                  title="Remove announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. MARKET NEWS PUBLISHING DESK (market_news) */}
      {activeTab === 'news' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-[#2A201A]">Market News Desk (market_news)</h3>
              <p className="text-xs text-[#7A6A5C]">
                Publish and curate physical commodity market briefings, smelter supply updates, and intelligence reports.
              </p>
            </div>
            <button
              onClick={() => setNewsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#B87333] hover:bg-[#A06028] text-white rounded-xl text-xs font-bold transition-all shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              Publish Market News
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {marketNews.map((news) => (
              <div key={news.id} className="p-5 bg-white border border-[#E5D7C5] rounded-2xl space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#FAF7F2] border border-[#E5D7C5] text-[#2A201A] font-bold text-[10px] rounded">
                      {news.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-black rounded ${
                        news.sentiment === 'BULLISH'
                          ? 'bg-[#E8F5E9] text-[#2E7D32]'
                          : news.sentiment === 'BEARISH'
                          ? 'bg-[#FFEBEE] text-[#C62828]'
                          : 'bg-[#FAF7F2] text-[#8C7A6B]'
                      }`}
                    >
                      {news.sentiment}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteMarketNews(news.id)}
                    className="text-[#C62828] hover:bg-[#FFEBEE] p-1 rounded-md"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h4 className="font-bold text-sm text-[#2A201A]">{news.title}</h4>
                <p className="text-xs text-[#5C4E43] leading-relaxed line-clamp-2">{news.summary}</p>

                <div className="flex items-center justify-between pt-2 border-t border-[#F3EDE2] text-[11px] text-[#8C7A6B]">
                  <span>{news.source}</span>
                  <span>{new Date(news.published_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. ADMINISTRATIVE AUDIT TRAIL TAB (admin_audit_log) */}
      {activeTab === 'audit' && (
        <div className="p-6 bg-white border border-[#E5D7C5] rounded-3xl space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E5D7C5] pb-3">
            <div>
              <h3 className="text-base font-black text-[#2A201A]">Administrative Audit Trail (admin_audit_log)</h3>
              <p className="text-xs text-[#7A6A5C]">
                Tamper-evident logs of every configuration change, stock adjustment, and publication.
              </p>
            </div>
            <span className="text-xs text-[#8C7A6B]">{adminAuditLogs.length} total events</span>
          </div>

          {adminAuditLogs.length === 0 ? (
            <p className="text-xs text-center py-6 text-[#8C7A6B]">No administrative logs recorded.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5D7C5] text-[#8C7A6B] font-bold text-[10px] uppercase">
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Target Resource</th>
                    <th className="py-2.5 px-3">Target ID</th>
                    <th className="py-2.5 px-3">Admin</th>
                    <th className="py-2.5 px-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EDE2]">
                  {adminAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF7F2]">
                      <td className="py-2.5 px-3 font-mono text-[#8C7A6B] text-[11px]">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[#2A201A]">
                        <span className="px-2 py-0.5 bg-[#FAF7F2] border border-[#E5D7C5] rounded text-[10px] font-mono">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-[#B87333]">{log.target_resource}</td>
                      <td className="py-2.5 px-3 font-mono text-[#5C4E43]">{log.target_id || '-'}</td>
                      <td className="py-2.5 px-3 text-[#2A201A]">{log.admin_email}</td>
                      <td className="py-2.5 px-3 font-mono text-[#8C7A6B] text-[10px]">{log.ip_address || '127.0.0.1'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: Adjust Inventory Stock */}
      {adjustModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handleApplyAdjustment} className="bg-white border border-[#E5D7C5] p-6 rounded-3xl max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-base font-black text-[#2A201A]">Apply Inventory Adjustment</h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Target Metal</label>
                <select
                  value={selectedMetalId}
                  onChange={(e) => setSelectedMetalId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm bg-white"
                >
                  {companyInventory.map((m) => (
                    <option key={m.metal_id} value={m.metal_id}>
                      {m.metal_name} ({m.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Adjustment Type</label>
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm bg-white"
                >
                  <option value="INFLOW">INFLOW (Smelter Lot Intake / Intake Delivery)</option>
                  <option value="OUTFLOW">OUTFLOW (Physical Customer Settlement Outtake)</option>
                  <option value="RESERVE">RESERVE (Forward Contract Margin Allocation)</option>
                  <option value="RELEASE_RESERVE">RELEASE_RESERVE (Release Reserved Allocation)</option>
                  <option value="AUDIT_CORRECTION">AUDIT_CORRECTION (Physical Stock Count Sync)</option>
                </select>
              </div>

              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Tonnes</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={adjTonnes}
                  onChange={(e) => setAdjTonnes(e.target.value)}
                  placeholder="e.g. 50.00"
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Audit Reason / Assay Ref</label>
                <input
                  type="text"
                  required
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  placeholder="e.g. Delivery intake from Smelter Lot #CU-9921"
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-[#E5D7C5]">
              <button
                type="button"
                onClick={() => setAdjustModalOpen(false)}
                className="px-4 py-2 border border-[#E5D7C5] hover:bg-[#FAF7F2] text-[#2A201A] rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={adjSubmitting}
                className="px-4 py-2 bg-[#2A201A] hover:bg-[#3D2E24] text-white rounded-xl text-xs font-bold flex items-center gap-2"
              >
                {adjSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                Submit Adjustment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Publish Announcement */}
      {annModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handlePublishAnnouncement} className="bg-white border border-[#E5D7C5] p-6 rounded-3xl max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-base font-black text-[#2A201A]">New Corporate Announcement</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Scheduled Bhiwandi Vault Maintenance"
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Content</label>
                <textarea
                  required
                  rows={3}
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="Detailed announcement text..."
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8C7A6B] font-bold mb-1">Priority</label>
                  <select
                    value={annPriority}
                    onChange={(e) => setAnnPriority(e.target.value as any)}
                    className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm bg-white"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#8C7A6B] font-bold mb-1">Author Name</label>
                  <input
                    type="text"
                    value={annAuthor}
                    onChange={(e) => setAnnAuthor(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="ann_pin_check"
                  checked={annPinned}
                  onChange={(e) => setAnnPinned(e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="ann_pin_check" className="font-bold text-[#2A201A]">
                  Pin Announcement at Top of Terminal
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-[#E5D7C5]">
              <button
                type="button"
                onClick={() => setAnnModalOpen(false)}
                className="px-4 py-2 border border-[#E5D7C5] hover:bg-[#FAF7F2] text-[#2A201A] rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#2A201A] hover:bg-[#3D2E24] text-white rounded-xl text-xs font-bold"
              >
                Publish Announcement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Publish Market News */}
      {newsModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form onSubmit={handlePublishNews} className="bg-white border border-[#E5D7C5] p-6 rounded-3xl max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-base font-black text-[#2A201A]">Publish Market Intelligence Briefing</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  placeholder="e.g. Copper Spot Cathode Premiums Hold High"
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Source</label>
                <input
                  type="text"
                  required
                  value={newsSource}
                  onChange={(e) => setNewsSource(e.target.value)}
                  placeholder="e.g. JMD Metals Research Wire"
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-[#8C7A6B] font-bold mb-1">Summary</label>
                <textarea
                  required
                  rows={3}
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  placeholder="Key briefing summary and physical market implications..."
                  className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#8C7A6B] font-bold mb-1">Category</label>
                  <select
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm bg-white"
                  >
                    <option value="Copper">Copper</option>
                    <option value="Aluminium">Aluminium</option>
                    <option value="Nickel">Nickel</option>
                    <option value="Precious Metals">Precious Metals</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Markets">Markets</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#8C7A6B] font-bold mb-1">Market Sentiment</label>
                  <select
                    value={newsSentiment}
                    onChange={(e) => setNewsSentiment(e.target.value as any)}
                    className="w-full px-3 py-2 border border-[#E5D7C5] rounded-xl text-sm bg-white"
                  >
                    <option value="BULLISH">BULLISH</option>
                    <option value="BEARISH">BEARISH</option>
                    <option value="NEUTRAL">NEUTRAL</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-[#E5D7C5]">
              <button
                type="button"
                onClick={() => setNewsModalOpen(false)}
                className="px-4 py-2 border border-[#E5D7C5] hover:bg-[#FAF7F2] text-[#2A201A] rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#2A201A] hover:bg-[#3D2E24] text-white rounded-xl text-xs font-bold"
              >
                Publish Article
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
