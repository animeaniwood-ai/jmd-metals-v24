import React, { useState } from 'react';
import { useMetal } from '../../context/MetalContext';
import { MarketTicker } from '../Home/MarketTicker';
import { Sidebar } from '../Home/Sidebar';
import {
  Newspaper,
  Calendar,
  Search,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  X,
  Share2,
  Bookmark,
  TrendingUp,
  Sparkles,
  Building2,
  CheckCircle2,
  Info,
  ExternalLink,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NewsArticle {
  id: string;
  category: 'Markets' | 'Copper' | 'Aluminium' | 'Nickel' | 'Precious Metals' | 'Industrial' | 'JMD Updates';
  title: string;
  summary: string;
  fullBody: string;
  timeAgo: string;
  source: string;
  author: string;
  readTime: string;
  impact: 'Bullish' | 'Bearish' | 'Neutral';
  isFeatured?: boolean;
}

const FEATURED_ARTICLE: NewsArticle = {
  id: 'news-feat-1',
  category: 'Copper',
  title: 'Copper Markets Track Industrial Demand as Global Manufacturing Activity Shifts',
  summary:
    'Refined copper spot premiums in Mumbai and Shanghai saw upward pressure following positive industrial manufacturing PMI readings. Supply constraints in South American smelters further support physical cathode premiums across Asian spot markets.',
  fullBody: `Refined copper spot premiums across major industrial hubs in India and Asia experienced sustained upward pressure this week following stronger-than-expected manufacturing PMI data. High-grade Copper Cathode (Grade A) demand has surged in electrical equipment, power distribution, and renewable energy infrastructure projects.

Key Market Factors:
1. Smelter Supply Bottlenecks: Major copper concentrates processing facilities in South America reported temporary maintenance downtime, tightening global cathode availability.
2. MCX & LME Warehouse Inventory: Registered deliverable warehouse stocks declined by 3.2% over the past seven trading sessions.
3. Domestic Industrial Consumption: Transformer manufacturers and wire cable fabricators are locking in forward delivery contracts at current spot rates to insulate against potential Q4 price spikes.

JMD METALS analysts project cathode premiums to remain elevated near ₹1,400 - ₹1,420/kg through the upcoming trading cycle.`,
  timeAgo: '12 MIN AGO',
  source: 'JMD Commodity Wire',
  author: 'Rajiv Sharma • Chief Metals Strategist',
  readTime: '3 min read',
  impact: 'Bullish',
  isFeatured: true,
};

const NEWS_ARTICLES_LIST: NewsArticle[] = [
  {
    id: 'news-2',
    category: 'Aluminium',
    title: 'Aluminium Ingot 99.7% Premiums Hold Steady Amid Power Cost Fluctuations',
    summary:
      'Domestic smelters report steady order flow for 99.7% purity Aluminium ingots. Downstream automotive casting and infrastructure procurement remains resilient.',
    fullBody:
      'Spot pricing for Aluminium Ingot 99.7% continues to trade within a tight band near ₹312.50/kg. Automotive casting foundries and extruders have maintained consistent procurement cycles. Despite higher energy input costs in key smelting zones, efficient domestic production facilities have cushioned local spot quotes against sharp volatility.',
    timeAgo: '1 HOUR AGO',
    source: 'JMD Industrial Wire',
    author: 'Vikram Mehta',
    readTime: '2 min read',
    impact: 'Neutral',
  },
  {
    id: 'news-3',
    category: 'Nickel',
    title: 'Pure Nickel Briquettes See Increased Spot Demand From EV Battery Suppliers',
    summary:
      'Class 1 nickel briquette allocations tightened across Western India warehouse facilities as stainless steel and battery chemical manufacturing accelerates.',
    fullBody:
      'Pure Nickel Briquette prices advanced +1.8% to ₹2,150.00/kg as high-purity chemical grade demand accelerated. Battery precursor producers and specialized alloy manufacturers competed for physical allocations. MCX stocks remain at balanced levels, but spot premiums reflect localized delivery competition.',
    timeAgo: '3 HOURS AGO',
    source: 'JMD Metals Desk',
    author: 'Ananya Roy',
    readTime: '4 min read',
    impact: 'Bullish',
  },
  {
    id: 'news-4',
    category: 'Precious Metals',
    title: '24K Gold Bar Premiums Firm as Institutional Investors Hedge Inflation',
    summary:
      'Physical gold demand in 999.9 purity bars remains high across MCX deliverable vaults, driven by portfolio diversification and central bank accumulation.',
    fullBody:
      '24K Fine Gold Bar (999.9 purity) traded firmly at ₹9,850.00/g as institutional treasuries increased allocations to physical bullion. Insulated vault storage requests via JMD METALS Vault saw a 14% month-on-month increase, reflecting strong confidence in physical delivery settlement.',
    timeAgo: '5 HOURS AGO',
    source: 'JMD Precious Metals Desk',
    author: 'Suresh Singhania',
    readTime: '3 min read',
    impact: 'Bullish',
  },
  {
    id: 'news-5',
    category: 'Industrial',
    title: 'Iron Ore Pellets (64% Fe) Experience High Trading Volume Across Regional Hubs',
    summary:
      'Steel plant procurement managers actively secure Q3 iron ore pellet contracts, keeping spot prices buoyant near multi-month highs.',
    fullBody:
      'Trading activity for Iron Ore Pellets (64% Fe) reached 4,800 tonnes in single-day volume on the JMD Workstation. Direct reduction steelmakers are prioritizing high-grade 64% Fe pellets to lower furnace emissions and improve blast furnace thermal efficiency.',
    timeAgo: '8 HOURS AGO',
    source: 'JMD Commodity Wire',
    author: 'Amitabh Sen',
    readTime: '3 min read',
    impact: 'Neutral',
  },
  {
    id: 'news-6',
    category: 'JMD Updates',
    title: 'JMD METALS Expands Physical Vault Custody Verification Standards',
    summary:
      'New automated 256-bit encrypted audit certification launched for all stored copper cathode, aluminium, and precious metal holdings in central warehouse bays.',
    fullBody:
      'JMD METALS has officially deployed upgraded 256-bit cryptographic verification for physical commodity vault holdings. Clients holding metal in custody can now access instant SEBI/LME assayer certificates, weight logs, and bay allocations directly from the JMD Vault interface.',
    timeAgo: '12 HOURS AGO',
    source: 'JMD Corporate',
    author: 'JMD Editorial Team',
    readTime: '2 min read',
    impact: 'Neutral',
  },
  {
    id: 'news-7',
    category: 'Precious Metals',
    title: '999 Pure Silver Granules Spot Liquidity Reaches Record Weekly Peak',
    summary:
      'Industrial silver granule trading surged 18% as solar photovoltaic and electronics manufacturing orders surged ahead of Q3 delivery deadlines.',
    fullBody:
      'Silver Granules (999 purity) crossed ₹118.50/g with robust volume from solar cell metallization paste manufacturers. Spot delivery fulfillment through JMD deliverable contracts reached a record 850 kg this week.',
    timeAgo: '1 DAY AGO',
    source: 'JMD Metals Desk',
    author: 'Kavita Patel',
    readTime: '3 min read',
    impact: 'Bullish',
  },
];

const MARKET_CALENDAR_EVENTS = [
  {
    id: 'cal-1',
    date: '15 AUG 2026',
    time: '10:00 AM IST',
    event: 'Independence Day Session & Settlement Notice',
    category: 'Holiday Schedule',
    status: 'Scheduled',
    description: 'MCX Morning session closed; Special evening holiday trading schedule applies.',
  },
  {
    id: 'cal-2',
    date: '18 AUG 2026',
    time: '05:00 PM IST',
    event: 'LME Monthly Physical Delivery Settlement Deadline',
    category: 'LME Settlement',
    status: 'Upcoming',
    description: 'Final allocation window for Grade A Copper and Primary Aluminium physical delivery contracts.',
  },
  {
    id: 'cal-3',
    date: '22 AUG 2026',
    time: '02:30 PM IST',
    event: 'Central Vault Bi-Weekly Physical Audit',
    category: 'Vault Audit',
    status: 'Confirmed',
    description: 'Independent assayer inspection of ingot stacks and precious metal vault safes.',
  },
  {
    id: 'cal-4',
    date: '28 AUG 2026',
    time: '11:59 PM IST',
    event: 'August Industrial Metals Spot Contract Expiry',
    category: 'Contract Expiry',
    status: 'Action Required',
    description: 'All open position roll-overs or physical delivery conversions must be completed.',
  },
];

export const NewsView: React.FC = () => {
  const { metals, openMetalDetail, marketNews, announcements } = useMetal();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showCalendarModal, setShowCalendarModal] = useState<boolean>(false);
  const [activeArticleModal, setActiveArticleModal] = useState<NewsArticle | null>(null);

  const categories = [
    'All',
    'Markets',
    'Copper',
    'Aluminium',
    'Nickel',
    'Precious Metals',
    'Industrial',
    'JMD Updates',
  ];

  // Merge backend marketNews (market_news) with base articles
  const combinedArticles: NewsArticle[] = [
    ...(marketNews && marketNews.length > 0
      ? marketNews.map((m) => ({
          id: m.id,
          category: (m.category as any) || 'Markets',
          title: m.title,
          summary: m.summary,
          fullBody: m.full_body || m.summary,
          timeAgo: new Date(m.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          source: m.source,
          author: m.author || 'JMD Editorial',
          readTime: '2 min read',
          impact: m.sentiment === 'BULLISH' ? 'Bullish' : m.sentiment === 'BEARISH' ? 'Bearish' : 'Neutral',
          isFeatured: m.is_featured,
        }))
      : []),
    ...NEWS_ARTICLES_LIST,
  ];

  // Filter articles
  const filteredArticles = combinedArticles.filter((article) => {
    const matchesCat =
      selectedCategory === 'All' || article.category === selectedCategory;
    const matchesQuery =
      searchQuery === '' ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCat && matchesQuery;
  });

  const featured = combinedArticles.find((a) => a.isFeatured) || combinedArticles[0] || FEATURED_ARTICLE;

  return (
    <div className="space-y-4 max-w-[1700px] mx-auto w-full transition-all duration-300 pb-20 sm:pb-0 font-sans">
      {/* 1. TOP LIVE MARKET TICKER */}
      <MarketTicker />

      {/* 2. MAIN WORKSPACE WITH DESKTOP SIDEBAR */}
      <div className="flex flex-col lg:flex-row gap-4 items-start w-full min-w-0">
        <Sidebar />

        <div className="flex-1 w-full min-w-0 space-y-4">
          {/* PAGE HEADER CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 font-sans">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[10px] font-black font-mono uppercase tracking-widest text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                    JMD METALS NEWSROOM
                  </span>
                  <div className="flex items-center gap-1.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] animate-pulse" />
                    <span>● LIVE</span>
                  </div>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#1F1915] font-sans tracking-tight">
                  NEWS
                </h1>
                <p className="text-xs sm:text-sm text-[#7A6A5C] font-medium font-sans mt-0.5">
                  Market intelligence, industrial metals news and JMD METALS updates.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => setShowCalendarModal(true)}
                  className="bg-[#8C5120] hover:bg-[#724018] text-white font-bold text-xs px-3.5 py-2 rounded-xl border border-[#703D16] flex items-center gap-1.5 transition-all shadow-2xs font-mono"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Market Calendar</span>
                </button>
              </div>
            </div>
          </div>

          {/* ACTIVE JMD ANNOUNCEMENTS BANNER (jmd_announcements) */}
          {announcements && announcements.length > 0 && (
            <div className="space-y-2">
              {announcements.slice(0, 2).map((ann) => (
                <div
                  key={ann.id}
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 text-xs ${
                    ann.priority === 'HIGH' || ann.priority === 'URGENT'
                      ? 'bg-[#FFEBEE] border-[#FFCDD2] text-[#B71C1C]'
                      : 'bg-[#FAF7F2] border-[#E5D7C5] text-[#2A201A]'
                  }`}
                >
                  <div className="p-1 bg-white/80 rounded-lg shrink-0 mt-0.5">
                    <Zap className="w-3.5 h-3.5 text-[#B87333]" />
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[9px] font-black uppercase px-1.5 py-0.5 bg-black/10 rounded">
                        {ann.is_pinned ? 'PINNED NOTICE' : 'OFFICIAL ANNOUNCEMENT'}
                      </span>
                      <span className="text-[10px] text-[#8C7A6B]">
                        {new Date(ann.published_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-black text-sm">{ann.title}</h4>
                    <p className="text-[11px] opacity-90 leading-relaxed">{ann.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TOP STORY: FEATURED CARD */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-6 shadow-2xs space-y-3 relative overflow-hidden font-sans hover:border-[#E5D7C5] transition-all">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-[#F0E8DC] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black font-mono uppercase tracking-wider text-[#B87333] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                  MARKET UPDATE
                </span>
                <span className="text-[10px] font-bold font-mono text-[#8C7A6B]">
                  {featured.source} • {featured.timeAgo}
                </span>
              </div>

              <span className="bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] px-2 py-0.5 rounded text-[10px] font-black font-mono">
                {featured.impact} Outlook
              </span>
            </div>

            <div className="space-y-2">
              <h2
                onClick={() => setActiveArticleModal(featured)}
                className="text-lg sm:text-2xl font-black text-[#1F1915] hover:text-[#8C5120] transition-colors leading-tight cursor-pointer font-sans"
              >
                {featured.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5C4E43] leading-relaxed font-medium">
                {featured.summary}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-[#8C7A6B] font-mono">
                By {featured.author}
              </span>

              <button
                onClick={() => setActiveArticleModal(featured)}
                className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-4 py-2 rounded-xl border border-[#E5D7C5] inline-flex items-center gap-1.5 transition-all font-mono shadow-2xs self-start sm:self-auto"
              >
                <span>Read Article</span>
                <ChevronRight className="w-4 h-4 text-[#B87333]" />
              </button>
            </div>
          </div>

          {/* CATEGORIES & SEARCH BAR */}
          <div className="bg-white border border-[#E8E0D5] rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-3 font-sans">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* SEARCH */}
              <div className="relative shrink-0 w-full md:w-64">
                <Search className="w-3.5 h-3.5 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter news wire..."
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D5] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#1F1915] placeholder-[#9C8C7E] focus:outline-none focus:border-[#B87333] transition-all font-sans"
                />
              </div>

              {/* HORIZONTAL CATEGORIES */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0 w-full md:w-auto">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap font-sans shrink-0 ${
                        isActive
                          ? 'bg-[#8C5120] text-white shadow-2xs'
                          : 'bg-[#FAF7F2] text-[#5C4E43] hover:bg-[#F5ECE0] hover:text-[#1F1915] border border-[#E8E0D5]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* MAIN CONTENT GRID: NEWS ARTICLES (3-COL) + MARKET INTELLIGENCE PANEL */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* ARTICLES GRID (8 COLS) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans">
                {filteredArticles.length === 0 ? (
                  <div className="col-span-full bg-white border border-[#E8E0D5] rounded-2xl p-8 text-center text-[#8C7A6B] font-medium text-xs">
                    No news articles match your current category or search query.
                  </div>
                ) : (
                  filteredArticles.map((article) => {
                    const isBullish = article.impact === 'Bullish';

                    return (
                      <div
                        key={article.id}
                        className="bg-white border border-[#E8E0D5] rounded-2xl p-4 shadow-2xs hover:border-[#E5D7C5] transition-all flex flex-col justify-between space-y-3 group cursor-pointer"
                        onClick={() => setActiveArticleModal(article)}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span className="font-extrabold uppercase text-[#8C5120] bg-[#F7EFE4] px-2 py-0.5 rounded border border-[#E5D7C5]">
                              {article.category}
                            </span>
                            <span
                              className={`font-bold px-1.5 py-0.5 rounded ${
                                isBullish
                                  ? 'bg-[#E8F5E9] text-[#2E7D32]'
                                  : 'bg-[#FAF7F2] text-[#7A6A5C]'
                              }`}
                            >
                              {article.timeAgo}
                            </span>
                          </div>

                          <h3 className="text-sm font-black text-[#1F1915] group-hover:text-[#8C5120] transition-colors leading-snug font-sans">
                            {article.title}
                          </h3>

                          <p className="text-xs text-[#7A6A5C] leading-relaxed line-clamp-3 font-sans">
                            {article.summary}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#F0E8DC] flex items-center justify-between text-[10px] font-mono text-[#8C7A6B]">
                          <span>{article.source}</span>
                          <span className="text-[#8C5120] font-bold group-hover:underline flex items-center gap-0.5">
                            → Read
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* SIDE PANEL: MARKET INTELLIGENCE (4 COLS) */}
            <div className="lg:col-span-4 bg-white border border-[#E8E0D5] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 font-sans self-start">
              <div className="border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#F7EFE4] text-[#8C5120] rounded-lg">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#1F1915] tracking-tight">
                      MARKET INTELLIGENCE
                    </h3>
                    <p className="text-xs text-[#7A6A5C] font-medium">
                      Real-time spot quotes & 24h market direction.
                    </p>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#F0E8DC]">
                {metals.slice(0, 5).map((metal) => {
                  const isUp = (metal.change24h ?? 0) >= 0;

                  return (
                    <div
                      key={metal.id}
                      onClick={() => openMetalDetail(metal.id)}
                      className="py-3 flex items-center justify-between gap-2 hover:bg-[#FAF7F2] px-2 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-[#F7EFE4] text-[#8C5120] font-mono font-black text-xs flex items-center justify-center border border-[#E5D7C5]">
                          {metal.symbol}
                        </span>
                        <div>
                          <span className="font-extrabold text-xs text-[#1F1915] block">
                            {metal.name}
                          </span>
                          <span className="text-[10px] text-[#8C7A6B] font-mono">
                            {metal.unit}
                          </span>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <span className="font-black text-xs text-[#1F1915] block">
                          {metal.dataType === 'UNAVAILABLE'
                            ? 'UNAVAILABLE'
                            : metal.price != null
                            ? `₹${metal.price.toFixed(2)}`
                            : '—'}
                        </span>
                        <span
                          className={`text-[10px] font-bold inline-flex items-center gap-0.5 ${
                            metal.dataType === 'UNAVAILABLE'
                              ? 'text-gray-500'
                              : isUp
                              ? 'text-[#2E7D32]'
                              : 'text-[#D32F2F]'
                          }`}
                        >
                          {metal.dataType !== 'UNAVAILABLE' && (
                            isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />
                          )}
                          {metal.dataType === 'UNAVAILABLE'
                            ? 'UNAVAILABLE'
                            : metal.change24h != null
                            ? `${isUp ? '+' : ''}${metal.change24h.toFixed(2)}%`
                            : '—'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* QUICK INFO BANNER */}
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] space-y-1 text-xs">
                <div className="flex items-center gap-1.5 text-[#8C5120] font-bold font-mono text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>JMD Market Feed Guarantee</span>
                </div>
                <p className="text-[10px] text-[#7A6A5C] font-sans leading-tight">
                  Spot prices synchronized directly with LME, MCX, and certified deliverable vault warehouses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MARKET CALENDAR MODAL */}
      <AnimatePresence>
        {showCalendarModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#F7EFE4] text-[#8C5120] border border-[#E5D7C5]">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#1F1915]">
                      UPCOMING MARKET EVENTS
                    </h3>
                    <p className="text-[11px] text-[#8C7A6B] font-mono">
                      MCX / LME Trading Schedule & Vault Audits
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowCalendarModal(false)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 font-mono text-xs">
                {MARKET_CALENDAR_EVENTS.map((event) => (
                  <div
                    key={event.id}
                    className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#8C5120] bg-[#F7EFE4] px-2 py-0.5 rounded border border-[#E5D7C5]">
                        {event.category}
                      </span>
                      <span className="text-[10px] font-bold text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded border border-[#C8E6C9]">
                        {event.status}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-xs text-[#1F1915] font-sans">
                      {event.event}
                    </h4>

                    <p className="text-[11px] text-[#7A6A5C] font-sans leading-snug">
                      {event.description}
                    </p>

                    <div className="flex items-center gap-3 text-[10px] text-[#8C7A6B] pt-1 border-t border-[#E8E0D5]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#B87333]" />
                        {event.date} • {event.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end border-t border-[#F0E8DC]">
                <button
                  onClick={() => setShowCalendarModal(false)}
                  className="bg-[#F5ECE0] hover:bg-[#EAE0D0] text-[#2A201A] font-bold text-xs px-4 py-2 rounded-xl border border-[#E5D7C5]"
                >
                  Close Calendar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ARTICLE READER MODAL */}
      <AnimatePresence>
        {activeArticleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1F1915]/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white border border-[#E8E0D5] rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto font-sans"
            >
              <div className="flex items-center justify-between border-b border-[#F0E8DC] pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black font-mono uppercase text-[#8C5120] bg-[#F7EFE4] px-2.5 py-0.5 rounded-full border border-[#E5D7C5]">
                    {activeArticleModal.category}
                  </span>
                  <span className="text-[10px] font-mono text-[#8C7A6B]">
                    {activeArticleModal.timeAgo}
                  </span>
                </div>

                <button
                  onClick={() => setActiveArticleModal(null)}
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:bg-[#FAF7F2] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 font-sans">
                <h2 className="text-lg sm:text-xl font-black text-[#1F1915] leading-snug">
                  {activeArticleModal.title}
                </h2>

                <div className="flex items-center gap-2 text-xs font-mono text-[#8C7A6B] border-b border-[#F0E8DC] pb-2">
                  <span>{activeArticleModal.source}</span>
                  <span>•</span>
                  <span>{activeArticleModal.author}</span>
                  <span>•</span>
                  <span>{activeArticleModal.readTime}</span>
                </div>

                <div className="bg-[#FAF7F2] border border-[#E8E0D5] p-4 rounded-xl space-y-3 text-xs sm:text-sm text-[#2A201A] leading-relaxed whitespace-pre-line font-sans">
                  {activeArticleModal.fullBody}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-[#F0E8DC]">
                <span className="text-[10px] font-mono text-[#8C7A6B]">
                  JMD METALS Institutional Wire
                </span>

                <button
                  onClick={() => setActiveArticleModal(null)}
                  className="bg-[#8C5120] hover:bg-[#724018] text-white font-bold text-xs px-4 py-2 rounded-xl border border-[#703D16]"
                >
                  Close Article
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
