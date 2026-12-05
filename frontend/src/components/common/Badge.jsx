import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, HelpCircle, Tag, BellOff, ShieldAlert } from 'lucide-react';

export const CategoryBadge = ({ category, className = '' }) => {
  const cat = (category || 'SAFE').toUpperCase();

  switch (cat) {
    case 'SAFE':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}>
          <ShieldCheck className="w-3.5 h-3.5" />
          Safe
        </span>
      );
    case 'SPAM':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 ${className}`}>
          <AlertTriangle className="w-3.5 h-3.5" />
          Spam
        </span>
      );
    case 'PHISHING':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 ${className}`}>
          <ShieldAlert className="w-3.5 h-3.5" />
          Phishing
        </span>
      );
    case 'SUSPICIOUS':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 ${className}`}>
          <AlertOctagon className="w-3.5 h-3.5" />
          Suspicious
        </span>
      );
    case 'PROMOTIONAL':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 ${className}`}>
          <Tag className="w-3.5 h-3.5" />
          Promotional
        </span>
      );
    case 'NO_REPLY':
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 ${className}`}>
          <BellOff className="w-3.5 h-3.5" />
          No-Reply
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-600 border border-slate-200 ${className}`}>
          <HelpCircle className="w-3.5 h-3.5" />
          {cat}
        </span>
      );
  }
};

export const RiskBadge = ({ risk, className = '' }) => {
  const r = (risk || 'LOW').toUpperCase();

  switch (r) {
    case 'LOW':
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800 ${className}`}>
          Low Risk
        </span>
      );
    case 'MEDIUM':
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 ${className}`}>
          Medium Risk
        </span>
      );
    case 'HIGH':
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800 ${className}`}>
          High Risk
        </span>
      );
    case 'CRITICAL':
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 animate-pulse ${className}`}>
          Critical Risk
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 ${className}`}>
          {r}
        </span>
      );
  }
};
