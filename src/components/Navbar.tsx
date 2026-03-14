import { Bell, LogOut, Wifi, ChevronDown, CheckCircle2, AlertCircle, Info, XCircle, Trash2, CheckCheck, Bot, UserCog } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNotifications } from '../context/NotificationContext';
import type { NotifType } from '../context/NotificationContext';
import { useState, useRef, useEffect } from 'react';
import EditProfileModal from './EditProfileModal';

const NOTIF_ICON: Record<NotifType, { icon: typeof CheckCircle2; color: string; bg: string }> = {
  success: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
  info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-50' },
  warning: { icon: AlertCircle, color: 'text-yellow-500', bg: 'bg-yellow-50' },
  error: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
};

function timeAgo(date: Date) {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Navbar() {
  const { currentUser, logout, setPage } = useApp();
  const { notifications, unreadCount, markAllRead, clearAll } = useNotifications();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!currentUser) return null;

  return (
    <>
      <nav className="bg-[#7B1C1C] text-white px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-xl shadow-[#7B1C1C]/30">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-lg">
          <span className="text-[#7B1C1C] font-black text-sm">PC</span>
        </div>
        <div className="hidden sm:block">
          <h1 className="font-black text-lg tracking-tight leading-none">ParulConnect</h1>
          <p className="text-white/50 text-[10px] tracking-widest uppercase">Smart Campus Platform</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1.5">
          <Wifi className="w-3 h-3 text-green-300" />
          <span className="text-xs font-medium text-white/80">PU System Online</span>
        </div>

        {/* AI Dev System Button */}
        <button
          onClick={() => setPage('antigravity')}
          className="hidden sm:flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full px-3 py-1.5 transition-all"
        >
          <Bot className="w-3.5 h-3.5 text-violet-300" />
          <span className="text-xs font-semibold text-white/80">AI Dev System</span>
        </button>

        {/* Notification Bell */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => {
              setShowNotifs(!showNotifs);
              setShowDropdown(false);
            }}
            className="relative p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-red-400 rounded-full flex items-center justify-center text-[9px] font-black px-1">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
              {/* Header */}
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-900 text-sm">Notifications</p>
                  {unreadCount > 0 && (
                    <p className="text-[10px] text-gray-500 mt-0.5">{unreadCount} unread</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      title="Mark all read"
                      className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors text-gray-500"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={clearAll}
                    title="Clear all"
                    className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-gray-500 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center">
                    <Bell className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                    <p className="text-sm text-gray-400 font-medium">All caught up!</p>
                    <p className="text-xs text-gray-300 mt-0.5">No notifications yet.</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const cfg = NOTIF_ICON[n.type];
                    const Icon = cfg.icon;
                    return (
                      <div
                        key={n.id}
                        className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-blue-50/40' : ''}`}
                      >
                        <div className={`w-7 h-7 ${cfg.bg} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                          <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-xs font-semibold text-gray-900 leading-snug ${!n.read ? 'font-bold' : ''}`}>
                              {n.title}
                            </p>
                            {!n.read && (
                              <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-gray-400 mt-1">{timeAgo(n.time)}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {notifications.length > 0 && (
                <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
                  <button
                    onClick={markAllRead}
                    className="w-full text-xs text-[#7B1C1C] font-semibold hover:underline"
                  >
                    Mark all as read
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => {
              setShowDropdown(!showDropdown);
              setShowNotifs(false);
            }}
            className="flex items-center gap-2 hover:bg-white/10 rounded-xl px-2.5 py-1.5 transition-colors"
          >
            <div className="w-7 h-7 bg-white/20 border border-white/30 rounded-lg flex items-center justify-center">
              <span className="text-xs font-bold">{currentUser.avatar}</span>
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold leading-none">{currentUser.name.split(' ')[0]}</p>
              <p className="text-[10px] text-white/50 mt-0.5">{currentUser.role}</p>
            </div>
            <ChevronDown className="w-3 h-3 text-white/60" />
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
              <div className="p-3 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#7B1C1C] rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm font-black">{currentUser.avatar}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{currentUser.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{currentUser.email}</p>
                    <span className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      currentUser.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {currentUser.role}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-1">
                <button
                  onClick={() => { setShowEditProfile(true); setShowDropdown(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition-colors font-medium"
                >
                  <UserCog className="w-4 h-4 text-gray-500" />
                  Edit Profile
                </button>
                <div className="mx-2 my-1 border-t border-gray-100" />
                <button
                  onClick={() => { logout(); setShowDropdown(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>

    {/* Edit Profile Modal — outside nav to avoid stacking context issues */}
    <EditProfileModal open={showEditProfile} onClose={() => setShowEditProfile(false)} />
  </>
  );
}
