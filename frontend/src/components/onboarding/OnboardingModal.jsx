import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Zap,
  Lock,
  Mail,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const OnboardingModal = ({ isOpen, onClose }) => {
  const { setOnboardingCompleted } = useAuth();
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const handleFinish = async () => {
    await setOnboardingCompleted();
    onClose();
    navigate('/dashboard');
  };

  const handleConnectGmail = async () => {
    await setOnboardingCompleted();
    onClose();
    navigate('/gmail/connect');
  };

  return (
    <Modal isOpen={isOpen} onClose={handleFinish} title="Welcome to DeteCxa" maxWidth="max-w-xl">
      <div className="space-y-6">
        {/* Step indicator */}
        <div className="flex items-center justify-between px-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step === s
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                    : step > s
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {step > s ? <Check className="w-3.5 h-3.5" /> : s}
              </div>
              {s < 5 && (
                <div
                  className={`w-12 h-1 mx-1 rounded ${
                    step > s ? 'bg-emerald-500' : 'bg-slate-100'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Welcome */}
        {step === 1 && (
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto text-blue-600 shadow-sm">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Welcome to DeteCxa</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                AI-Powered Real-Time Email Security designed to protect your mailbox against sophisticated phishing, fraud, and spam.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-100 text-left text-xs text-slate-600 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-blue-600" /> Continuous inbox monitoring
              </div>
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-blue-600" /> Explainable machine learning threat scores
              </div>
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-blue-600" /> Manual analysis without connecting an account
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Features overview */}
        {step === 2 && (
          <div className="space-y-4 py-2">
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">Core Detection Engine</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Multi-layer classification with distinct categories
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-red-50/60 border border-red-100">
                <div className="font-bold text-red-700 mb-1">Phishing & Impersonation</div>
                <p className="text-slate-600">Catches brand spoofing, credential phishing, and deceptive domain targets.</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
                <div className="font-bold text-amber-700 mb-1">Spam & Scams</div>
                <p className="text-slate-600">Filters financial scams, fake lotteries, and mass solicitation campaigns.</p>
              </div>
              <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-100">
                <div className="font-bold text-sky-700 mb-1">Promotional & Ads</div>
                <p className="text-slate-600">Identifies marketing lists and newsletter subscriptions cleanly.</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-700 mb-1">No-Reply Senders</div>
                <p className="text-slate-600">Categorizes automated transactional and system notices separately.</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Connect Gmail option */}
        {step === 3 && (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto text-blue-600">
              <Mail className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Synchronize With Gmail</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Connect your Google mailbox for automatic background scanning whenever new emails land in your inbox.
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Optional:</span> You can skip this step at any time and use the Manual Email Analyzer tool whenever you want to test single emails.
            </div>
          </div>
        )}

        {/* Step 4: Transparent Permissions */}
        {step === 4 && (
          <div className="space-y-4 py-2">
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto text-emerald-600 mb-2">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Strict Read-Only Access</h3>
              <p className="text-xs text-slate-500">How DeteCxa protects your privacy</p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-bold text-slate-800">Minimum Required Scopes:</span> We request only <code className="bg-slate-100 px-1 py-0.5 rounded text-[11px]">gmail.readonly</code> to read incoming headers and text.
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-bold text-slate-800">Zero Modification:</span> We never modify, archive, delete, or send emails on your behalf.
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-bold text-slate-800">End-to-End Encryption:</span> OAuth refresh tokens are encrypted at rest using AES-128 Fernet cryptography.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Ready to go */}
        {step === 5 && (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto text-emerald-600">
              <Zap className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">You're All Set!</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Choose how you'd like to start exploring DeteCxa today:
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={handleConnectGmail}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200 flex items-center justify-center gap-2 transition-all"
              >
                <Mail className="w-4 h-4" /> Connect Gmail Now
              </button>
              <button
                onClick={handleFinish}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
              >
                Skip for Now & Go to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        {step < 5 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Back
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-600"
              >
                Skip Onboarding
              </button>
            )}
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 transition-all"
            >
              Continue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};
