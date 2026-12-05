import React from 'react';
import { ShieldAlert, ChevronRight, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ThreatAlertBanner = ({ alerts = [], onSelectAlert }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent border border-red-200 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center text-red-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-red-900">
              High-Risk Phishing Threats Detected ({alerts.length})
            </h4>
            <p className="text-xs text-red-700">
              Suspicious messages require your immediate review. Do not click links inside these emails.
            </p>
          </div>
        </div>
        <Link
          to="/phishing-alerts"
          className="text-xs font-semibold text-red-700 hover:text-red-900 flex items-center gap-1 hover:underline"
        >
          View all alerts <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            onClick={() => onSelectAlert && onSelectAlert(alert)}
            className="p-3 rounded-xl bg-white border border-red-100 shadow-sm hover:border-red-300 cursor-pointer transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                  {alert.risk_level} Threat
                </span>
                <span className="text-[10px] text-slate-400">
                  {alert.confidence_score ? `${alert.confidence_score}% Conf.` : ''}
                </span>
              </div>
              <h5 className="text-xs font-bold text-slate-800 line-clamp-1" title={alert.subject}>
                {alert.subject}
              </h5>
              <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5" title={alert.sender}>
                From: {alert.sender}
              </p>
            </div>
            <div className="mt-2 text-[11px] text-blue-600 font-medium flex items-center gap-1">
              Inspect details <ChevronRight className="w-3 h-3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
