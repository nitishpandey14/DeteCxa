import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  ShieldCheck,
  Mail,
  AlertTriangle,
  ShieldAlert,
  AlertOctagon,
  Tag,
  BellOff,
  RefreshCw,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  PieChart as PieChartIcon
} from 'lucide-react';
import { StatCard } from '../components/dashboard/StatCard';
import { ThreatAlertBanner } from '../components/dashboard/ThreatAlertBanner';
import { CategoryPieChart } from '../components/dashboard/CategoryPieChart';
import { TrendLineChart } from '../components/dashboard/TrendLineChart';
import { CategoryBadge, RiskBadge } from '../components/common/Badge';
import { EmailDetailModal } from '../components/email/EmailDetailModal';
import { EmptyState } from '../components/common/EmptyState';
import { CardSkeleton, TableSkeleton } from '../components/common/SkeletonLoader';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, trendsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/trends')
      ]);
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
      if (trendsRes.data.success) {
        setTrends(trendsRes.data.trends);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();

    // Listen for sync event from header button
    const handleSyncEvent = () => loadDashboardData();
    window.addEventListener('mailsentra-sync-complete', handleSyncEvent);
    return () => window.removeEventListener('mailsentra-sync-complete', handleSyncEvent);
  }, []);

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const res = await api.post('/gmail/sync');
      if (res.data.success) {
        showToast(
          `Sync complete: Analyzed ${res.data.result?.new_emails_count || 0} messages.`,
          'success'
        );
        loadDashboardData();
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Gmail account not connected or sync failed.';
      showToast(msg, 'warning');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[...Array(7)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <TableSkeleton rows={4} />
      </div>
    );
  }

  const isConnected = stats?.gmail_status?.is_connected;
  const totalAnalyzed = stats?.total_emails || 0;

  return (
    <div className="space-y-6">
      {/* Detail Modal */}
      {selectedEmail && (
        <EmailDetailModal
          email={selectedEmail}
          isOpen={!!selectedEmail}
          onClose={() => setSelectedEmail(null)}
        />
      )}

      {/* Top Banner: Mailbox Status & Quick Sync */}
      <div className="glass-card p-5 rounded-3xl border border-sky-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
              isConnected
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Gmail Mailbox Protection
              </h2>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isConnected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {isConnected ? 'Connected & Active' : 'Not Connected'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isConnected
                ? `Synchronized with ${stats.gmail_status.account_email}. Last check: ${
                    stats.gmail_status.last_sync_at
                      ? new Date(stats.gmail_status.last_sync_at).toLocaleTimeString()
                      : 'Just now'
                  }`
                : 'Connect your Gmail account for automatic background phishing & spam detection.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          {isConnected ? (
            <button
              onClick={handleSyncNow}
              disabled={syncing}
              className="flex-1 md:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-blue-200 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync Mailbox Now'}</span>
            </button>
          ) : (
            <Link
              to="/gmail/connect"
              className="flex-1 md:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-blue-200 flex items-center justify-center gap-1.5 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Connect Gmail</span>
            </Link>
          )}

          <Link
            to="/analyze"
            className="flex-1 md:flex-none px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>Manual Check</span>
          </Link>
        </div>
      </div>

      {/* High-Risk Phishing Threat Alerts */}
      <ThreatAlertBanner
        alerts={stats?.high_risk_alerts || []}
        onSelectAlert={(email) => setSelectedEmail(email)}
      />

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5">
        <StatCard
          title="Total Emails"
          value={stats?.total_emails || 0}
          icon={Mail}
          color="blue"
          onClick={() => navigate('/emails')}
        />
        <StatCard
          title="Safe"
          value={stats?.safe_emails || 0}
          icon={ShieldCheck}
          color="emerald"
          onClick={() => navigate('/safe-emails')}
        />
        <StatCard
          title="Phishing"
          value={stats?.phishing_emails || 0}
          icon={ShieldAlert}
          color="red"
          onClick={() => navigate('/phishing-alerts')}
        />
        <StatCard
          title="Suspicious"
          value={stats?.suspicious_emails || 0}
          icon={AlertOctagon}
          color="orange"
          onClick={() => navigate('/suspicious-emails')}
        />
        <StatCard
          title="Spam"
          value={stats?.spam_emails || 0}
          icon={AlertTriangle}
          color="amber"
          onClick={() => navigate('/spam-emails')}
        />
        <StatCard
          title="Promotional"
          value={stats?.promotional_emails || 0}
          icon={Tag}
          color="sky"
          onClick={() => navigate('/promotional-emails')}
        />
        <StatCard
          title="No-Reply"
          value={stats?.no_reply_emails || 0}
          icon={BellOff}
          color="slate"
          onClick={() => navigate('/no-reply-emails')}
        />
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Detection Trends Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">
                Email Detection Trends (Last 7 Days)
              </h3>
            </div>
            <span className="text-xs text-slate-400">Daily Threat vs Total Scans</span>
          </div>
          <TrendLineChart data={trends} />
        </div>

        {/* Category Breakdown Donut Chart */}
        <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">
                Category Distribution
              </h3>
            </div>
            <span className="text-xs text-slate-400">Total: {totalAnalyzed}</span>
          </div>
          <CategoryPieChart data={stats?.category_distribution || []} />
        </div>
      </div>

      {/* Recent Email Analysis History */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Recent Email Analysis
            </h3>
            <p className="text-xs text-slate-400">
              Live audit stream of incoming messages and security scans
            </p>
          </div>
          <Link
            to="/emails"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
          >
            View All Emails ({totalAnalyzed}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats?.recent_emails && stats.recent_emails.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[11px] font-semibold border-y border-slate-100">
                <tr>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Sender</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Received</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recent_emails.map((email) => (
                  <tr
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <CategoryBadge category={email.primary_category} />
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 max-w-xs truncate">
                      {email.subject}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {email.sender_email || email.sender}
                    </td>
                    <td className="py-3 px-4">
                      <RiskBadge risk={email.risk_level} />
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {email.confidence_score ? `${email.confidence_score}%` : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {email.received_at
                        ? new Date(email.received_at).toLocaleDateString()
                        : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button className="text-blue-600 hover:text-blue-800 font-bold hover:underline">
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No emails analyzed yet"
            description="Run a manual email check or connect your Gmail inbox to begin real-time protection."
            action={
              <div className="flex gap-3">
                <Link
                  to="/analyze"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm"
                >
                  Analyze an Email Manually
                </Link>
                <Link
                  to="/gmail/connect"
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  Connect Gmail
                </Link>
              </div>
            }
          />
        )}
      </div>
    </div>
  );
};
