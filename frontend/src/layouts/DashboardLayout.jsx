import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import api from '../services/api';
import {
  ShieldCheck,
  LayoutDashboard,
  Mail,
  AlertTriangle,
  ShieldAlert,
  AlertOctagon,
  Tag,
  BellOff,
  Search,
  History,
  Activity,
  Settings,
  User,
  LogOut,
  RefreshCw,
  Bell,
  Menu,
  X,
  ExternalLink,
  PlusCircle,
  HelpCircle
} from 'lucide-react';
import { ToastContainer } from '../components/common/Toast';
import { OnboardingModal } from '../components/onboarding/OnboardingModal';

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { unreadCount, showToast, notifications } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [notifDropdown, setNotifDropdown] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(
    user ? !user.has_completed_onboarding : false
  );
  const navigate = useNavigate();
  const location = useLocation();

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await api.post('/gmail/sync');
      if (res.data.success) {
        showToast(
          `Sync complete: Analyzed ${res.data.result?.new_emails_count || 0} new messages.`,
          'success'
        );
        // Refresh page or event dispatch
        window.dispatchEvent(new CustomEvent('mailsentra-sync-complete'));
      } else {
        showToast(res.data.error || 'Sync completed with warnings', 'warning');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Gmail is not connected or sync failed.';
      showToast(msg, 'warning');
    } finally {
      setSyncing(false);
    }
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/emails', label: 'All Emails', icon: Mail },
    { to: '/phishing-alerts', label: 'Phishing Alerts', icon: ShieldAlert, highlight: 'danger' },
    { to: '/suspicious-emails', label: 'Suspicious Emails', icon: AlertOctagon },
    { to: '/spam-emails', label: 'Spam Emails', icon: AlertTriangle },
    { to: '/promotional-emails', label: 'Promotional', icon: Tag },
    { to: '/no-reply-emails', label: 'No-Reply', icon: BellOff },
    { to: '/safe-emails', label: 'Safe Emails', icon: ShieldCheck },
    { divider: true },
    { to: '/analyze', label: 'Manual Analysis', icon: PlusCircle },
    { to: '/history', label: 'Detection History', icon: History },
    { to: '/model-performance', label: 'Model Performance', icon: Activity },
    { to: '/gmail/connect', label: 'Gmail Integration', icon: ExternalLink },
    { divider: true },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/profile', label: 'User Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F0F9FF] flex">
      {/* Toast Notifications */}
      <ToastContainer />

      {/* First-time Onboarding Modal */}
      {showOnboarding && (
        <OnboardingModal
          isOpen={showOnboarding}
          onClose={() => setShowOnboarding(false)}
        />
      )}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white border-r border-[#DBEAFE] shadow-sm transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-64'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#DBEAFE]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-[#0F172A]">
                DeteCxa
              </span>
              <div className="text-[10px] text-slate-400 font-medium tracking-wide">
                Email Security
              </div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navLinks.map((item, idx) => {
            if (item.divider) {
              return <hr key={`div-${idx}`} className="my-2 border-slate-100" />;
            }

            const Icon = item.icon;
            const isDanger = item.highlight === 'danger';

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold shadow-sm shadow-blue-100'
                      : isDanger
                      ? 'text-red-600 hover:bg-red-50/60'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      isDanger ? 'text-red-500' : ''
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-blue-600 text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* User Card & Sign Out */}
        <div className="p-3 border-t border-[#DBEAFE] bg-slate-50/50">
          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-slate-800 truncate">
                  {user?.full_name || 'User'}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {user?.email}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-[#DBEAFE] sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <div className="text-xs text-slate-400 font-medium">Platform</div>
              <div className="text-sm font-bold text-slate-800">
                DeteCxa Console
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Sync Now button */}
            <button
              onClick={handleSync}
              disabled={syncing}
              className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-sm transition-all disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${syncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{syncing ? 'Syncing...' : 'Sync Gmail'}</span>
            </button>

            {/* Manual Analyze Shortcut */}
            <button
              onClick={() => navigate('/analyze')}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-200 transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Manual Check</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdown(!notifDropdown)}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 relative transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>

              {/* Notification Quick Dropdown */}
              {notifDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-sky-100 p-3 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-800">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      onClick={() => {
                        setNotifDropdown(false);
                        navigate('/notifications');
                      }}
                      className="text-[11px] text-blue-600 hover:underline font-semibold"
                    >
                      View All
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1.5">
                    {notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          setNotifDropdown(false);
                          navigate('/notifications');
                        }}
                        className="p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs space-y-0.5"
                      >
                        <div className="font-bold text-slate-800 line-clamp-1">{n.title}</div>
                        <div className="text-slate-500 text-[11px] line-clamp-1">{n.message}</div>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="text-center py-6 text-xs text-slate-400">
                        No recent notifications
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
