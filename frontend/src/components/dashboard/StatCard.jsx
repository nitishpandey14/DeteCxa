import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  badgeText,
  onClick
}) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50/60',
      text: 'text-blue-600',
      border: 'border-blue-100',
      indicator: 'bg-blue-600'
    },
    emerald: {
      bg: 'bg-emerald-50/60',
      text: 'text-emerald-600',
      border: 'border-emerald-100',
      indicator: 'bg-emerald-600'
    },
    amber: {
      bg: 'bg-amber-50/60',
      text: 'text-amber-600',
      border: 'border-amber-100',
      indicator: 'bg-amber-600'
    },
    red: {
      bg: 'bg-red-50/60',
      text: 'text-red-600',
      border: 'border-red-100',
      indicator: 'bg-red-600'
    },
    orange: {
      bg: 'bg-orange-50/60',
      text: 'text-orange-600',
      border: 'border-orange-100',
      indicator: 'bg-orange-600'
    },
    sky: {
      bg: 'bg-sky-50/60',
      text: 'text-sky-600',
      border: 'border-sky-100',
      indicator: 'bg-sky-600'
    },
    slate: {
      bg: 'bg-slate-50',
      text: 'text-slate-600',
      border: 'border-slate-200',
      indicator: 'bg-slate-600'
    }
  };

  const scheme = colorMap[color] || colorMap.blue;

  return (
    <div
      onClick={onClick}
      className={`glass-card p-5 rounded-2xl border ${scheme.border} card-hover ${
        onClick ? 'cursor-pointer' : ''
      } relative overflow-hidden`}
    >
      <div className={`absolute top-0 left-0 w-1 h-full ${scheme.indicator}`} />
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        <div className={`w-9 h-9 rounded-xl ${scheme.bg} flex items-center justify-center ${scheme.text}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-baseline justify-between">
        <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {value !== undefined ? value : 0}
        </div>
        {badgeText && (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {badgeText}
          </span>
        )}
      </div>
      {subtitle && (
        <div className="text-xs text-slate-400 mt-2 flex items-center gap-1">
          {subtitle}
        </div>
      )}
    </div>
  );
};
