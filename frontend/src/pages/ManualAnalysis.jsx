import React, { useState } from 'react';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Send,
  Plus,
  Trash2,
  Shield,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Link2,
  FileText,
  User,
  ArrowRight
} from 'lucide-react';
import { CategoryBadge, RiskBadge } from '../components/common/Badge';

export const ManualAnalysis = () => {
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [urls, setUrls] = useState(['']);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const { showToast } = useNotifications();

  const handleAddUrl = () => {
    setUrls([...urls, '']);
  };

  const handleUrlChange = (index, value) => {
    const updated = [...urls];
    updated[index] = value;
    setUrls(updated);
  };

  const handleRemoveUrl = (index) => {
    setUrls(urls.filter((_, i) => i !== index));
  };

  // Demo presets for easy testing
  const loadPreset = (type) => {
    if (type === 'phishing') {
      setSender('Security Center <service-verify@paypa1-update.com>');
      setSubject('URGENT: Your account has been suspended! Verify immediately');
      setBody(
        'Dear customer, we detected unusual sign-in activity from an unrecognized device. Your account has been temporarily restricted. Click http://192.168.1.50/login to verify your password and banking routing number within 24 hours or your balance will be frozen.'
      );
      setUrls(['http://192.168.1.50/login']);
    } else if (type === 'promotional') {
      setSender('Urban Outfitters <deals@urbanoutfitters-news.com>');
      setSubject('Exclusive Flash Sale: 40% Off Sitewide This Weekend!');
      setBody(
        'Don\'t miss our biggest seasonal discount. Use coupon code SALE40 at checkout to save 40% on all apparel and accessories. Free shipping on orders over $50. Click here to unsubscribe.'
      );
      setUrls(['https://urbanoutfitters-news.com/shop', 'https://urbanoutfitters-news.com/unsubscribe']);
    } else if (type === 'safe') {
      setSender('Alex Rivera <alex.rivera@techcorp.io>');
      setSubject('Project roadmap sync next Tuesday at 2 PM');
      setBody(
        'Hi team, let\'s schedule 30 minutes next Tuesday to review the Q3 milestones and open tickets on GitHub. Let me know if that time works for you.'
      );
      setUrls([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!sender.trim()) {
      setError('Sender email address is required.');
      return;
    }
    if (!subject.trim()) {
      setError('Subject line is required.');
      return;
    }
    if (!body.trim()) {
      setError('Email message body is required.');
      return;
    }

    const cleanUrls = urls.map((u) => u.trim()).filter(Boolean);

    setLoading(true);
    try {
      const res = await api.post('/emails/analyze', {
        sender: sender.trim(),
        subject: subject.trim(),
        body: body.trim(),
        urls: cleanUrls,
      });

      if (res.data.success) {
        setResult(res.data.email);
        showToast('Analysis completed and saved to history', 'success');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please check inputs.');
      showToast('Analysis failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const explanation = result?.explanation || {};
  const reasons = explanation.reasons || [];
  const recommendation = explanation.recommendation;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Manual Email Security Analyzer
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Paste any raw email headers, sender, and text to run full AI and cybersecurity threat analysis without connecting Gmail.
        </p>
      </div>

      {/* Preset Test Case Buttons */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-500">Quick Test Samples:</span>
        <button
          type="button"
          onClick={() => loadPreset('phishing')}
          className="px-3 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 font-semibold transition-colors"
        >
          Load Phishing Sample
        </button>
        <button
          type="button"
          onClick={() => loadPreset('promotional')}
          className="px-3 py-1 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 font-semibold transition-colors"
        >
          Load Promo Sample
        </button>
        <button
          type="button"
          onClick={() => loadPreset('safe')}
          className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-semibold transition-colors"
        >
          Load Safe Sample
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Form and Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Input Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 glass-card p-6 rounded-3xl border border-sky-100 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <FileText className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800">Email Submission Form</h3>
          </div>

          {/* Sender */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sender Address or Header
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                required
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder='e.g. PayPal Support <security@paypa1-update.com>'
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
              />
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subject Line
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Urgent: Account Security Verification Required"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          {/* Body Content */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Body Content
            </label>
            <textarea
              required
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Paste plain text content or body excerpt of the email message here..."
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          {/* Optional URLs */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Extracted Link Targets <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <button
                type="button"
                onClick={handleAddUrl}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add URL
              </button>
            </div>
            {urls.map((u, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Link2 className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={u}
                    onChange={(e) => handleUrlChange(i, e.target.value)}
                    placeholder="https://example.com/verify-account"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  />
                </div>
                {urls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveUrl(i)}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            {loading ? (
              <span>Running Machine Learning Engine...</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Run AI Security Analysis</span>
              </>
            )}
          </button>
        </form>

        {/* Right column: Results Preview */}
        <div className="lg:col-span-5 space-y-4">
          {result ? (
            <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Analysis Outcome
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Saved to Database
                </span>
              </div>

              {/* Category & Risk Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={result.primary_category} />
                <RiskBadge risk={result.risk_level} />
              </div>

              {/* Confidence Gauge */}
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>AI Confidence Score</span>
                  <span className="text-blue-600">
                    {result.confidence_score ? `${result.confidence_score.toFixed(1)}%` : '95.0%'}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${result.confidence_score || 95}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Calibrated probability estimate based on NLP feature extractions and security heuristics.
                </p>
              </div>

              {/* Recommendation */}
              {recommendation && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Lightbulb className="w-4 h-4 text-blue-600" /> Recommended Action
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{recommendation}</p>
                </div>
              )}

              {/* Reasons & Signals */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">
                  Detected Signals ({reasons.length})
                </div>
                <div className="space-y-2">
                  {reasons.map((r, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white border border-slate-100 shadow-sm text-xs flex items-start gap-2 text-slate-700"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span>{r}</span>
                    </div>
                  ))}
                  {reasons.length === 0 && (
                    <div className="p-3 rounded-xl bg-emerald-50 text-xs text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      No deceptive threats or spam markers found.
                    </div>
                  )}
                </div>
              </div>

              {/* Safe Extracted URLs */}
              {result.extracted_urls && result.extracted_urls.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-700">
                    Extracted URLs (Safe Text)
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1 text-[11px] font-mono text-slate-600 break-all select-all">
                    {result.extracted_urls.map((u, i) => (
                      <div key={i} className="p-1 rounded bg-white border border-slate-100">
                        {u}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-10 rounded-3xl border border-sky-100 text-center flex flex-col items-center justify-center min-h-[350px]">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Shield className="w-7 h-7" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Awaiting Submission</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Fill in the form on the left or select a quick sample preset to generate real-time AI security metrics.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
