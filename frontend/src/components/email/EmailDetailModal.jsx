import React from 'react';
import { Modal } from '../common/Modal';
import { CategoryBadge, RiskBadge } from '../common/Badge';
import {
  Calendar,
  User,
  Shield,
  AlertTriangle,
  Link2,
  FileText,
  Lightbulb,
  CheckCircle2,
  Info
} from 'lucide-react';

export const EmailDetailModal = ({ email, isOpen, onClose }) => {
  if (!email) return null;

  const explanation = email.explanation || {};
  const reasons = explanation.reasons || [];
  const recommendation = explanation.recommendation || 'No specific security advisory provided.';
  const extractedUrls = email.extracted_urls || [];
  const headers = email.headers_summary || {};
  const confidence = email.confidence_score || 95.0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Email Security Analysis" maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Header Summary */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50/30 border border-sky-100 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CategoryBadge category={email.primary_category} />
              <RiskBadge risk={email.risk_level} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 leading-tight">{email.subject}</h2>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              AI Confidence Estimate
            </span>
            <div className="flex items-center gap-2">
              <div className="w-24 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(10, confidence))}%` }}
                />
              </div>
              <span className="text-sm font-bold text-blue-700">{confidence.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Sender & Timestamp Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <User className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
            <div className="overflow-hidden">
              <div className="text-xs font-medium text-slate-400">Sender Address</div>
              <div className="font-semibold text-slate-800 truncate" title={email.sender}>
                {email.sender}
              </div>
              {email.sender_email && email.sender_email !== email.sender && (
                <div className="text-xs text-slate-500 truncate">{email.sender_email}</div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <Calendar className="w-5 h-5 text-sky-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-medium text-slate-400">Received Timestamp</div>
              <div className="font-semibold text-slate-800">
                {email.received_at ? new Date(email.received_at).toLocaleString() : 'N/A'}
              </div>
              <div className="text-xs text-slate-400">
                Analyzed at: {email.analyzed_at ? new Date(email.analyzed_at).toLocaleTimeString() : 'N/A'}
              </div>
            </div>
          </div>
        </div>

        {/* Body Content / Snippet (Safely text rendered, NO unescaped HTML) */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            <FileText className="w-4 h-4 text-sky-600" />
            Email Message Content (Safe Preview)
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 font-mono whitespace-pre-wrap max-h-48 overflow-y-auto selection:bg-sky-200">
            {email.snippet || '(No snippet available)'}
          </div>
        </div>

        {/* Security Recommendation & Next Steps */}
        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-bold text-blue-900 mb-1">Recommended Action</div>
            <p className="text-blue-800">{recommendation}</p>
          </div>
        </div>

        {/* Detected Indicators & Reasons behind prediction */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            <Shield className="w-4 h-4 text-sky-600" />
            Explainable Detection Signals & Indicators
          </div>
          {reasons.length > 0 ? (
            <div className="space-y-2">
              {reasons.map((reason, index) => (
                <div
                  key={index}
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-white border border-slate-100 shadow-sm text-sm"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-700">{reason}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              No malicious heuristics or phishing triggers detected for this message.
            </div>
          )}
        </div>

        {/* Extracted URLs (Displayed strictly as safe plain text) */}
        {extractedUrls.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Link2 className="w-4 h-4 text-sky-600" />
              Extracted Hyperlink Targets ({extractedUrls.length})
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              {extractedUrls.map((url, i) => (
                <div
                  key={i}
                  className="p-2 rounded bg-white border border-slate-200 font-mono text-slate-600 break-all select-all flex items-center justify-between"
                >
                  <span>{url}</span>
                  <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded ml-2 flex-shrink-0">
                    Safe Text Only
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              * URLs are deliberately kept as non-clickable plain text to prevent accidental phishing navigation or drive-by downloads.
            </p>
          </div>
        )}

        {/* Headers Summary */}
        {Object.keys(headers).length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Info className="w-4 h-4 text-sky-600" />
              Available Message Headers
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs font-mono space-y-1">
              {Object.entries(headers).map(([key, val]) => (
                <div key={key} className="flex flex-col md:flex-row gap-1">
                  <span className="font-semibold text-slate-700 min-w-[140px]">{key}:</span>
                  <span className="text-slate-600 break-all">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
