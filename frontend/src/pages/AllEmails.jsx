import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Search,
  Filter,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ArrowUpDown,
  RefreshCw
} from 'lucide-react';
import { CategoryBadge, RiskBadge } from '../components/common/Badge';
import { EmailDetailModal } from '../components/email/EmailDetailModal';
import { EmptyState } from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/SkeletonLoader';

export const AllEmails = ({ defaultCategory = 'ALL', pageTitle = 'All Emails', pageSubtitle = 'Complete archive and security classification history of analyzed emails.' }) => {
  const [emails, setEmails] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [category, setCategory] = useState(defaultCategory);
  const [risk, setRisk] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const { showToast } = useNotifications();

  // Reset category if defaultCategory prop changes
  useEffect(() => {
    setCategory(defaultCategory);
    setPage(1);
  }, [defaultCategory]);

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const res = await api.get('/emails', {
        params: {
          category,
          risk,
          q: search,
          page,
          per_page: 12,
          sort: sortOrder,
        },
      });
      if (res.data.success) {
        setEmails(res.data.data.emails || []);
        setTotal(res.data.data.total || 0);
        setPages(res.data.data.pages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch emails:', err);
      showToast('Error loading emails', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, [category, risk, search, page, sortOrder]);

  const handleDelete = async (emailId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to remove this email record from your audit history?')) {
      return;
    }
    try {
      const res = await api.delete(`/emails/${emailId}`);
      if (res.data.success) {
        showToast('Email removed from history', 'info');
        setEmails((prev) => prev.filter((item) => item.id !== emailId));
        setTotal((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      showToast('Failed to delete email record', 'error');
    }
  };

  const categories = [
    { id: 'ALL', label: 'All Categories' },
    { id: 'SAFE', label: 'Safe' },
    { id: 'PHISHING', label: 'Phishing' },
    { id: 'SUSPICIOUS', label: 'Suspicious' },
    { id: 'SPAM', label: 'Spam' },
    { id: 'PROMOTIONAL', label: 'Promotional' },
    { id: 'NO_REPLY', label: 'No-Reply' },
  ];

  const riskLevels = ['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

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

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {pageTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-1">{pageSubtitle}</p>
        </div>
        <div className="text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-sky-100 shadow-sm inline-flex items-center gap-1.5 self-start md:self-auto">
          <span>Total Records:</span>
          <span className="text-blue-600 font-bold">{total}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-sky-100 space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search sender address, domain, or subject keywords..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          {/* Risk Level Filter & Sort Order */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold hidden sm:inline">Risk:</span>
              <select
                value={risk}
                onChange={(e) => {
                  setRisk(e.target.value);
                  setPage(1);
                }}
                className="bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {riskLevels.map((r) => (
                  <option key={r} value={r}>
                    {r === 'ALL' ? 'All Risks' : `${r} Risk`}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-xs rounded-xl px-2.5 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>

            <button
              onClick={fetchEmails}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Category Tabs (if on AllEmails generic page) */}
        {defaultCategory === 'ALL' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-slate-100">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setCategory(c.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  category === c.id
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Table or Loading Skeleton */}
      {loading ? (
        <TableSkeleton rows={8} />
      ) : emails.length > 0 ? (
        <div className="glass-card rounded-2xl border border-sky-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider text-[11px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Sender</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Received</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emails.map((email) => (
                  <tr
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <CategoryBadge category={email.primary_category} />
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 max-w-sm truncate">
                      {email.subject}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate" title={email.sender}>
                      {email.sender_email || email.sender}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <RiskBadge risk={email.risk_level} />
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-700 whitespace-nowrap">
                      {email.confidence_score ? `${email.confidence_score.toFixed(1)}%` : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      {email.received_at
                        ? new Date(email.received_at).toLocaleDateString()
                        : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEmail(email);
                          }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Inspect AI Analysis"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(email.id, e)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete from history"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          {pages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs bg-slate-50/50">
              <span className="text-slate-500 font-medium">
                Page {page} of {pages} ({total} emails)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {[...Array(pages)].map((_, i) => {
                  const pNum = i + 1;
                  // Show current and near pages
                  if (pNum === 1 || pNum === pages || (pNum >= page - 1 && pNum <= page + 1)) {
                    return (
                      <button
                        key={pNum}
                        onClick={() => setPage(pNum)}
                        className={`w-7 h-7 rounded-lg font-bold transition-all ${
                          page === pNum
                            ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  }
                  return null;
                })}
                <button
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}
                  disabled={page >= pages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          title={`No ${defaultCategory === 'ALL' ? '' : defaultCategory.toLowerCase()} emails found`}
          description="Try adjusting your filter options or run a manual analysis."
        />
      )}
    </div>
  );
};
