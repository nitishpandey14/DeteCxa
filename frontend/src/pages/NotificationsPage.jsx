import React, { useState } from 'react';
import { useNotifications } from '../context/NotificationContext';
import {
  Bell,
  CheckCheck,
  ShieldAlert,
  AlertTriangle,
  Info,
  CheckCircle2,
  Trash2,
  Filter
} from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';

export const NotificationsPage = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    fetchNotifications
  } = useNotifications();

  const [filter, setFilter] = useState('ALL'); // ALL, UNREAD, THREATS

  const filtered = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.is_read;
    if (filter === 'THREATS') return n.severity === 'danger' || n.notification_type === 'phishing_alert';
    return true;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Security & System Notifications
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time security threat advisories, mailbox synchronization updates, and alerts.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4" /> Mark All as Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'ALL'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('UNREAD')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'UNREAD'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          onClick={() => setFilter('THREATS')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'THREATS'
              ? 'bg-red-600 text-white shadow-sm shadow-red-200'
              : 'bg-white border border-slate-200 text-red-600 hover:bg-red-50'
          }`}
        >
          High-Risk Threats Only
        </button>
      </div>

      {/* Notifications List */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isUnread = !item.is_read;
            const isDanger = item.severity === 'danger' || item.notification_type === 'phishing_alert';

            return (
              <div
                key={item.id}
                onClick={() => isUnread && markAsRead(item.id)}
                className={`glass-card p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                  isDanger
                    ? 'border-red-200 bg-red-50/20'
                    : isUnread
                    ? 'border-blue-200 bg-blue-50/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                {/* Icon */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    isDanger
                      ? 'bg-red-100 text-red-600'
                      : item.severity === 'warning'
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-blue-100 text-blue-600'
                  }`}
                >
                  {isDanger ? (
                    <ShieldAlert className="w-5 h-5" />
                  ) : item.severity === 'warning' ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <Info className="w-5 h-5" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                      {item.title}
                    </h4>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.message}
                  </p>
                </div>

                {/* Unread indicator */}
                {isUnread && (
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0 mt-2" />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description={
            filter === 'UNREAD'
              ? 'You have caught up with all unread alerts.'
              : 'You currently have no recorded system notifications.'
          }
        />
      )}
    </div>
  );
};
