import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Lock, Zap } from 'lucide-react';
import { ToastContainer } from '../components/common/Toast';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0F9FF] via-white to-[#DBEAFE]/40 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <ToastContainer />
      {/* Decorative gradient blobs */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-sky-400/10 blur-3xl pointer-events-none" />

      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="text-2xl font-black text-[#0F172A] tracking-tight">
            DeteCxa
          </span>
        </Link>
        <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
          AI-Powered Real-Time Email Security
        </p>
      </div>

      {/* Auth Card Container */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="glass-card py-8 px-6 shadow-xl rounded-3xl sm:px-10 border border-[#DBEAFE]">
          <Outlet />
        </div>

        {/* Security Trust Badges */}
        <div className="mt-8 flex items-center justify-center gap-6 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-blue-500" /> AES-128 Encryption
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Official Gmail API
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-sky-500" /> Explainable AI
          </div>
        </div>
      </div>
    </div>
  );
};
