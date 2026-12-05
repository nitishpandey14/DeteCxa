import React from 'react';

export const TableSkeleton = ({ rows = 5 }) => {
  return (
    <div className="w-full bg-white rounded-2xl border border-sky-100 overflow-hidden p-4 space-y-4 animate-pulse">
      <div className="h-10 bg-slate-100 rounded-lg w-full"></div>
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 py-3 border-b border-slate-50 last:border-none">
          <div className="w-1/4 h-5 bg-slate-100 rounded"></div>
          <div className="w-2/5 h-5 bg-slate-100 rounded"></div>
          <div className="w-1/6 h-5 bg-slate-100 rounded"></div>
          <div className="w-16 h-5 bg-slate-100 rounded"></div>
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="p-6 bg-white rounded-2xl border border-sky-100 shadow-sm animate-pulse space-y-4">
      <div className="flex justify-between items-center">
        <div className="w-24 h-4 bg-slate-100 rounded"></div>
        <div className="w-8 h-8 bg-slate-100 rounded-lg"></div>
      </div>
      <div className="w-16 h-8 bg-slate-100 rounded"></div>
      <div className="w-32 h-3 bg-slate-100 rounded"></div>
    </div>
  );
};
