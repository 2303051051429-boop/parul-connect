import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import {
  Shield, Activity, TrendingUp, CheckCircle2, Package, Users,
  Wifi, Cpu, RefreshCw, AlertTriangle, Search
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DASHBOARD_METRICS, CATEGORY_STATS } from '../data/mockData';
import Navbar from '../components/Navbar';
import ItemCard from '../components/ItemCard';
import EditItemModal from '../components/EditItemModal';
import type { Item } from '../types';

const PIE_COLORS = ['#7B1C1C', '#22c55e', '#6b7280'];

const TREND_DATA = [
  { day: 'Mon', lost: 8, found: 5, resolved: 3 },
  { day: 'Tue', lost: 12, found: 9, resolved: 6 },
  { day: 'Wed', lost: 7, found: 6, resolved: 8 },
  { day: 'Thu', lost: 15, found: 11, resolved: 5 },
  { day: 'Fri', lost: 10, found: 8, resolved: 9 },
  { day: 'Sat', lost: 5, found: 7, resolved: 4 },
  { day: 'Sun', lost: 4, found: 3, resolved: 1 },
];

export default function AdminDashboard() {
  const { items, resolveItem } = useApp();
  const metrics = DASHBOARD_METRICS;
  const [resolving, setResolving] = useState<string | null>(null);
  const [searchReport, setSearchReport] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'feed' | 'reports'>('overview');
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const pieData = [
    { name: 'Lost', value: items.filter(i => i.status === 'Lost').length },
    { name: 'Found', value: items.filter(i => i.status === 'Found').length },
    { name: 'Resolved', value: items.filter(i => i.status === 'Resolved').length },
  ];

  const unresolvedItems = useMemo(
    () => items.filter((i) => i.status !== 'Resolved'),
    [items]
  );

  const recentReports = useMemo(
    () =>
      [...items]
        .sort((a, b) => new Date(b.dateReported).getTime() - new Date(a.dateReported).getTime())
        .filter(
          (i) =>
            !searchReport ||
            i.title.toLowerCase().includes(searchReport.toLowerCase()) ||
            i.reportedBy.name.toLowerCase().includes(searchReport.toLowerCase())
        ),
    [items, searchReport]
  );

  const recoveryRate = Math.round(
    (items.filter((i) => i.status === 'Resolved').length / items.length) * 100
  );

  const handleResolve = async (id: string) => {
    setResolving(id);
    await new Promise((r) => setTimeout(r, 700));
    resolveItem(id);
    setResolving(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Admin Header */}
        <div className="bg-gradient-to-r from-[#2D1B69] via-[#4A2C8A] to-[#3D2070] rounded-2xl p-5 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 0%, transparent 50%)' }} />
          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-5 h-5 text-purple-300" />
                <p className="text-purple-200 text-xs font-semibold uppercase tracking-widest">Admin Console</p>
              </div>
              <h2 className="text-2xl font-black">Platform Control Center</h2>
              <p className="text-white/60 text-sm mt-1">Parul University – Campus Recovery Management System</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-xs font-medium">
                <Wifi className="w-3 h-3 text-green-300" />
                {metrics.systemHealth === 'Online' ? 'PU System Online' : 'System Degraded'}
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-xs font-medium">
                <Cpu className="w-3 h-3 text-blue-300" />
                Gemini AI Active
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-xs font-medium">
                <Activity className="w-3 h-3 text-yellow-300" />
                {metrics.activeUsers} Active Users
              </div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: 'Active Items',
              value: unresolvedItems.length,
              sub: `${items.filter(i => i.status === 'Lost').length} Lost / ${items.filter(i => i.status === 'Found').length} Found`,
              icon: Package,
              growth: metrics.lostGrowth,
              color: 'red',
              bgCard: 'bg-white',
              iconBg: 'bg-red-50',
              iconColor: 'text-red-600',
              border: 'border-red-100',
            },
            {
              label: 'Resolved Cases',
              value: items.filter(i => i.status === 'Resolved').length,
              sub: `+${metrics.resolvedGrowth}% vs last week`,
              icon: CheckCircle2,
              growth: metrics.resolvedGrowth,
              color: 'green',
              bgCard: 'bg-white',
              iconBg: 'bg-green-50',
              iconColor: 'text-green-600',
              border: 'border-green-100',
            },
            {
              label: 'Recovery Rate',
              value: `${recoveryRate}%`,
              sub: 'Platform efficiency',
              icon: TrendingUp,
              growth: 5,
              color: 'blue',
              bgCard: 'bg-white',
              iconBg: 'bg-blue-50',
              iconColor: 'text-blue-600',
              border: 'border-blue-100',
            },
            {
              label: 'Registered Users',
              value: metrics.activeUsers,
              sub: 'Students & Staff',
              icon: Users,
              growth: 8,
              color: 'purple',
              bgCard: 'bg-white',
              iconBg: 'bg-purple-50',
              iconColor: 'text-purple-600',
              border: 'border-purple-100',
            },
          ].map((kpi) => (
            <div key={kpi.label} className={`${kpi.bgCard} rounded-2xl border ${kpi.border} p-4 hover:shadow-md transition-shadow`}>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 ${kpi.iconBg} rounded-xl flex items-center justify-center`}>
                  <kpi.icon className={`w-4.5 h-4.5 ${kpi.iconColor}`} />
                </div>
                <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-100 px-1.5 py-0.5 rounded-full">
                  +{kpi.growth}%
                </span>
              </div>
              <p className="text-2xl font-black text-gray-900">{kpi.value}</p>
              <p className="text-xs font-semibold text-gray-700 mt-0.5">{kpi.label}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit">
          {([
            { id: 'overview', label: 'Analytics' },
            { id: 'feed', label: 'Live Feed' },
            { id: 'reports', label: 'Recent Reports' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === tab.id
                  ? 'bg-white text-[#7B1C1C] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Bar Chart */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-gray-900">Activity by Category</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Lost vs Found vs Resolved breakdown</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <RefreshCw className="w-3 h-3" />
                    Live
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={CATEGORY_STATS} barSize={10} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="category" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="lost" fill="#ef4444" radius={[4, 4, 0, 0]} name="Lost" />
                    <Bar dataKey="found" fill="#22c55e" radius={[4, 4, 0, 0]} name="Found" />
                    <Bar dataKey="resolved" fill="#6b7280" radius={[4, 4, 0, 0]} name="Resolved" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Pie Chart */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h3 className="font-bold text-gray-900 mb-1">Status Distribution</h3>
                <p className="text-xs text-gray-500 mb-4">Current item status breakdown</p>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                        <span className="text-xs text-gray-600">{d.name}</span>
                      </div>
                      <span className="text-xs font-bold text-gray-800">{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Line Chart - Weekly Trend */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-gray-900">Weekly Activity Trend</h3>
                  <p className="text-xs text-gray-500 mt-0.5">7-day item reporting pattern</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={TREND_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="lost" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 4 }} name="Lost" />
                  <Line type="monotone" dataKey="found" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 4 }} name="Found" />
                  <Line type="monotone" dataKey="resolved" stroke="#6b7280" strokeWidth={2.5} dot={{ r: 4 }} name="Resolved" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* System Health */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'AI Classification', status: 'Operational', icon: Cpu, color: 'green' },
                { label: 'Image Upload Service', status: 'Operational', icon: Activity, color: 'green' },
                { label: 'Search Index', status: 'Operational', icon: Search, color: 'green' },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center">
                    <s.icon className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">{s.label}</p>
                    <p className="text-[10px] text-green-600 font-medium mt-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block" />
                      {s.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LIVE FEED TAB */}
        {activeTab === 'feed' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="font-bold text-gray-900">Live Feed</span>
                <span className="text-sm text-gray-400">({unresolvedItems.length} active)</span>
              </div>
            </div>
            {unresolvedItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                <CheckCircle2 className="w-12 h-12 text-green-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700">All items resolved!</h3>
                <p className="text-sm text-gray-400 mt-1">Great job - the campus is all clear.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {unresolvedItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    isAdmin
                    onResolve={handleResolve}
                    onEdit={setEditingItem}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-gray-900">Recent Reports</h3>
                <p className="text-xs text-gray-500 mt-0.5">All submitted items sorted by date</p>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="text"
                  value={searchReport}
                  onChange={(e) => setSearchReport(e.target.value)}
                  placeholder="Search reports..."
                  className="pl-8 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/20 focus:border-[#7B1C1C] w-48"
                />
              </div>
            </div>

            <div className="divide-y divide-gray-50">
              {recentReports.map((item) => (
                <div key={item.id} className="px-4 py-3 hover:bg-gray-50 transition-colors flex items-center gap-4">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-gray-900 truncate">{item.title}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.status === 'Lost' ? 'bg-red-100 text-red-700'
                          : item.status === 'Found' ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                        {item.status}
                      </span>
                      {item.aiTagged && (
                        <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-medium">
                          <Cpu className="w-2.5 h-2.5" /> AI
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                      <span>{item.reportedBy.name}</span>
                      <span className="text-gray-300">|</span>
                      <span>{item.category}</span>
                      <span className="text-gray-300">|</span>
                      <span>{new Date(item.dateReported).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {item.status !== 'Resolved' ? (
                      <button
                        onClick={() => handleResolve(item.id)}
                        disabled={resolving === item.id}
                        className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all disabled:opacity-60"
                      >
                        {resolving === item.id ? (
                          <div className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        Resolve
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 text-gray-400 text-xs font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolved
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {recentReports.length === 0 && (
                <div className="p-12 text-center">
                  <AlertTriangle className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">No reports match your search.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {editingItem && <EditItemModal item={editingItem} onClose={() => setEditingItem(null)} />}
    </div>
  );
}
