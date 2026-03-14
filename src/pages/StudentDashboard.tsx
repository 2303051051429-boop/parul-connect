import { useState, useMemo } from 'react';
import {
  Search, Plus, TrendingUp, Package, CheckCircle, Activity,
  Filter, X, Sparkles, Users
} from 'lucide-react';
import type { Category, ItemStatus, Item } from '../types';
import { useApp } from '../context/AppContext';
import { DASHBOARD_METRICS } from '../data/mockData';
import Navbar from '../components/Navbar';
import ItemCard from '../components/ItemCard';
import PostItemModal from '../components/PostItemModal';
import EditItemModal from '../components/EditItemModal';

const CATEGORIES: Category[] = ['Electronics', 'Clothing', 'Books', 'Keys', 'Wallet', 'Bag', 'ID Card', 'Other'];

const CATEGORY_ICONS: Record<string, string> = {
  Electronics: '💻', Clothing: '👕', Books: '📚', Keys: '🔑',
  Wallet: '👛', Bag: '🎒', 'ID Card': '🪪', Other: '📦',
};

export default function StudentDashboard() {
  const { items, currentUser } = useApp();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [activeStatus, setActiveStatus] = useState<ItemStatus | 'All'>('All');
  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const metrics = DASHBOARD_METRICS;

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        !search ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.location.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = activeCategory === 'All' || item.category === activeCategory;
      const matchStatus = activeStatus === 'All' || item.status === activeStatus;
      return matchSearch && matchCat && matchStatus;
    });
  }, [items, search, activeCategory, activeStatus]);

  const myItems = items.filter((i) => i.reportedBy.id === currentUser?.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#7B1C1C] via-[#9B2335] to-[#8B1A2A] rounded-2xl p-5 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, white 0%, transparent 50%)' }} />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <p className="text-white/60 text-xs font-medium uppercase tracking-widest">Student Portal</p>
              <h2 className="text-xl font-black mt-0.5">Welcome back, {currentUser?.name.split(' ')[0]}! 👋</h2>
              <p className="text-white/70 text-sm mt-1">
                {currentUser?.department} &bull; {currentUser?.enrollmentId}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <span className="flex items-center gap-1.5 bg-white/15 border border-white/20 rounded-full px-3 py-1 text-xs font-medium">
                  <Sparkles className="w-3 h-3 text-yellow-300" />
                  Gemini AI Active
                </span>
                <span className="flex items-center gap-1.5 bg-white/15 border border-white/20 rounded-full px-3 py-1 text-xs font-medium">
                  <Users className="w-3 h-3 text-blue-300" />
                  {metrics.activeUsers} Active Users
                </span>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex-shrink-0 flex items-center gap-2 bg-white text-[#7B1C1C] px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              Post Item
            </button>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Lost', value: metrics.totalLost, growth: metrics.lostGrowth, icon: Package, color: 'red', bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-600', iconBg: 'bg-red-100' },
            { label: 'Total Found', value: metrics.totalFound, growth: metrics.foundGrowth, icon: CheckCircle, color: 'green', bg: 'bg-green-50', border: 'border-green-100', text: 'text-green-600', iconBg: 'bg-green-100' },
            { label: 'Resolved', value: metrics.resolved, growth: metrics.resolvedGrowth, icon: Activity, color: 'blue', bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-600', iconBg: 'bg-blue-100' },
            { label: 'My Reports', value: myItems.length, growth: 0, icon: TrendingUp, color: 'purple', bg: 'bg-purple-50', border: 'border-purple-100', text: 'text-purple-600', iconBg: 'bg-purple-100' },
          ].map((m) => (
            <div key={m.label} className={`bg-white rounded-2xl border ${m.border} p-4 hover:shadow-md transition-shadow`}>
              <div className="flex items-center justify-between mb-2">
                <div className={`w-8 h-8 ${m.iconBg} rounded-xl flex items-center justify-center`}>
                  <m.icon className={`w-4 h-4 ${m.text}`} />
                </div>
                {m.growth > 0 && (
                  <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                    +{m.growth}%
                  </span>
                )}
              </div>
              <p className="text-2xl font-black text-gray-900">{m.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by item name, location, category..."
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/20 focus:border-[#7B1C1C]"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${showFilters ? 'bg-[#7B1C1C] text-white border-[#7B1C1C]' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>

          {showFilters && (
            <div className="space-y-3 pt-2 border-t border-gray-100">
              {/* Status Filter */}
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Status</p>
                <div className="flex flex-wrap gap-2">
                  {(['All', 'Lost', 'Found', 'Resolved'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setActiveStatus(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${activeStatus === s
                          ? s === 'Lost' ? 'bg-red-600 text-white border-red-600'
                            : s === 'Found' ? 'bg-green-600 text-white border-green-600'
                              : s === 'Resolved' ? 'bg-gray-600 text-white border-gray-600'
                                : 'bg-[#7B1C1C] text-white border-[#7B1C1C]'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              {/* Category Filter */}
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Category</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setActiveCategory('All')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${activeCategory === 'All' ? 'bg-[#7B1C1C] text-white border-[#7B1C1C]' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                  >All</button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${activeCategory === cat ? 'bg-[#7B1C1C] text-white border-[#7B1C1C]' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                    >
                      {CATEGORY_ICONS[cat]} {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quick chips row when filters hidden */}
          {!showFilters && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory('All')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${activeCategory === 'All' ? 'bg-[#7B1C1C] text-white border-[#7B1C1C]' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
              >All</button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${activeCategory === cat ? 'bg-[#7B1C1C] text-white border-[#7B1C1C]' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                >
                  {CATEGORY_ICONS[cat]} {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Feed Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="font-bold text-gray-900">Live Feed</span>
            </div>
            <span className="text-sm text-gray-500">{filtered.length} items</span>
          </div>
          {(search || activeCategory !== 'All' || activeStatus !== 'All') && (
            <button
              onClick={() => { setSearch(''); setActiveCategory('All'); setActiveStatus('All'); }}
              className="text-xs text-[#7B1C1C] font-medium hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Clear filters
            </button>
          )}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="font-bold text-gray-700 text-lg">No items found</h3>
            <p className="text-sm text-gray-400 mt-1 mb-4">Try adjusting your search or filters</p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-[#7B1C1C] text-white px-4 py-2 rounded-xl text-sm font-semibold"
            >
              <Plus className="w-4 h-4" /> Report an Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                canEdit={item.reportedBy.id === currentUser?.id}
                onEdit={setEditingItem}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && <PostItemModal onClose={() => setShowModal(false)} />}
      {editingItem && <EditItemModal item={editingItem} onClose={() => setEditingItem(null)} />}
    </div>
  );
}
