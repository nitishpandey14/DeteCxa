import React from 'react';
import { Mail, Search, ShieldCheck } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Mail,
  title = 'No emails found',
  description = 'There are no emails matching your criteria at this moment.',
  action = null
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-sky-100 shadow-sm">
      <div className="w-16 h-16 rounded-2xl bg-sky-50 flex items-center justify-center mb-4 text-sky-500">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
