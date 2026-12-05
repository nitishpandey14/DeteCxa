import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Mail,
  ShieldCheck,
  Lock,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Info,
  Terminal,
  Server,
  Cloud,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { CardSkeleton } from '../components/common/SkeletonLoader';

export const GmailIntegration = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  // Check if OAuth callback landed here
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const oauthError = searchParams.get('error');

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await api.get('/gmail/status');
      if (res.data.success) {
        setStatus(res.data);
      }
    } catch (err) {
      console.error('Failed to get Gmail status:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle incoming OAuth callback if present in URL
  useEffect(() => {
    const handleCallback = async () => {
      if (oauthError) {
        showToast(`Google OAuth denied: ${oauthError}`, 'error');
        navigate('/gmail/connect', { replace: true });
        return;
      }
      if (code) {
        setConnecting(true);
        try {
          const res = await api.post('/gmail/callback', { code, state });
          if (res.data.success) {
            showToast('Gmail connected successfully!', 'success');
            navigate('/dashboard', { replace: true });
          }
        } catch (err) {
          showToast(err.response?.data?.error || 'Failed to complete Google OAuth exchange', 'error');
        } finally {
          setConnecting(false);
        }
      } else {
        fetchStatus();
      }
    };

    handleCallback();
  }, [code, state, oauthError]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const res = await api.get('/gmail/connect');
      if (res.data.success && res.data.authorization_url) {
        // Redirect user to official Google OAuth Consent screen
        window.location.href = res.data.authorization_url;
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Google OAuth is not configured on the backend yet.';
      showToast(msg, 'warning');
      setShowGuide(true);
    } finally {
      setConnecting(false);
    }
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      const res = await api.post('/gmail/sync');
      if (res.data.success) {
        showToast(
          `Sync successful: Processed ${res.data.result?.new_emails_count || 0} messages.`,
          'success'
        );
        fetchStatus();
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Sync failed', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect your Gmail mailbox? Stored tokens will be purged.')) {
      return;
    }
    try {
      const res = await api.post('/gmail/disconnect');
      if (res.data.success) {
        showToast('Gmail disconnected successfully', 'info');
        fetchStatus();
      }
    } catch (err) {
      showToast('Failed to disconnect Gmail', 'error');
    }
  };

  if (loading || connecting) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <CardSkeleton />
        {connecting && (
          <div className="p-6 rounded-2xl bg-blue-50 border border-blue-200 text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto" />
            <div className="text-sm font-bold text-blue-900">
              Exchanging Google OAuth Credentials...
            </div>
            <p className="text-xs text-blue-700">
              Encrypting refresh tokens and running initial mailbox security scan.
            </p>
          </div>
        )}
      </div>
    );
  }

  const isConnected = status?.is_connected;
  const isConfigured = status?.is_configured;
  const account = status?.account;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Gmail Integration & Real-Time Sync
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Connect official Gmail API OAuth 2.0 to automatically analyze incoming emails and detect security threats in real-time.
        </p>
      </div>

      {/* Connection State Card */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${
                isConnected
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  : 'bg-red-50 text-red-500 border border-red-200'
              }`}
            >
              G
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  Google Workspace / Gmail Account
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isConnected
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isConnected ? 'Connected & Protecting' : 'Disconnected'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {isConnected
                  ? `Active mailbox: ${account?.account_email || 'Authenticated user'}`
                  : 'No active Google OAuth token connected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {isConnected ? (
              <>
                <button
                  onClick={handleManualSync}
                  disabled={syncing}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm shadow-blue-200 flex items-center gap-1.5 transition-all disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                  <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
                </button>
                <button
                  onClick={handleDisconnect}
                  className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-semibold transition-colors"
                >
                  Disconnect
                </button>
              </>
            ) : (
              <button
                onClick={handleConnect}
                disabled={connecting}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all disabled:opacity-60"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Connect with Google</span>
              </button>
            )}
          </div>
        </div>

        {isConnected && account && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-400 font-medium">Last Synchronized:</span>
              <div className="font-bold text-slate-800 mt-0.5">
                {account.last_sync_at
                  ? new Date(account.last_sync_at).toLocaleString()
                  : 'Pending'}
              </div>
            </div>
            <div>
              <span className="text-slate-400 font-medium">History Checkpoint:</span>
              <div className="font-mono text-slate-700 mt-0.5">
                ID #{account.history_checkpoint || 'Initial'}
              </div>
            </div>
            <div>
              <span className="text-slate-400 font-medium">Granted Scopes:</span>
              <div className="font-mono text-[11px] text-slate-600 mt-0.5 truncate">
                gmail.readonly, userinfo.email
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Permissions Transparency Section */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Lock className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">
            Privacy & OAuth Permission Transparency
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Read-Only Scopes
            </div>
            <p className="text-slate-500">
              DeteCxa requests exclusively <code className="bg-slate-100 px-1 py-0.5 rounded">gmail.readonly</code>. We cannot compose, send, modify, or delete your emails.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Never Ask Password
            </div>
            <p className="text-slate-500">
              You sign in directly on Google's official OAuth consent screen. DeteCxa never sees or stores your Google password.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Fernet Encrypted At Rest
            </div>
            <p className="text-slate-500">
              Refresh tokens are securely encrypted in the database using 128-bit AES Fernet cryptography with secret key separation.
            </p>
          </div>
        </div>
      </div>

      {/* Google Cloud Console Setup Instructions Toggle */}
      <div className="glass-card rounded-3xl border border-sky-100 overflow-hidden">
        <button
          onClick={() => setShowGuide(!showGuide)}
          className="w-full p-6 text-left flex items-center justify-between hover:bg-slate-50/50 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Cloud className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Google Cloud Console Setup Guide (Developer & Admin Guide)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Step-by-step instructions for configuring Client ID and Secret in backend/.env
              </p>
            </div>
          </div>
          {showGuide ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
        </button>

        {showGuide && (
          <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-4 text-xs text-slate-600">
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-blue-900 space-y-2">
              <div className="font-bold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-blue-600" /> Local Development Setup
              </div>
              <p>
                To enable live Google OAuth sign-in locally, generate OAuth 2.0 Client credentials on Google Cloud and place them inside <code className="font-mono bg-blue-100 px-1 py-0.5 rounded">backend/.env</code>:
              </p>
              <pre className="p-3 bg-white border border-blue-200 rounded-xl font-mono text-[11px] text-slate-800 select-all overflow-x-auto">
{`GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5173/gmail/callback`}
              </pre>
            </div>

            <ol className="list-decimal pl-5 space-y-2.5">
              <li>
                <span className="font-bold text-slate-800">Create or select Google Cloud Project:</span> Visit{' '}
                <a
                  href="https://console.cloud.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline font-semibold"
                >
                  console.cloud.google.com
                </a>{' '}
                and create a project named <strong>DeteCxa</strong>.
              </li>
              <li>
                <span className="font-bold text-slate-800">Enable Gmail API:</span> Navigate to <strong>APIs & Services &gt; Library</strong>, search for <strong>Gmail API</strong>, and click <strong>Enable</strong>.
              </li>
              <li>
                <span className="font-bold text-slate-800">Configure OAuth Consent Screen:</span> Select User Type (External), set App Name to <em>DeteCxa</em>, and add the scope <code className="bg-slate-100 px-1 rounded">https://www.googleapis.com/auth/gmail.readonly</code>. Add your own Gmail as a <strong>Test User</strong> while in testing status.
              </li>
              <li>
                <span className="font-bold text-slate-800">Create OAuth Client ID:</span> Go to <strong>Credentials &gt; Create Credentials &gt; OAuth client ID</strong>. Select <em>Web application</em>. Set Authorized redirect URIs to:
                <div className="mt-1 font-mono bg-slate-100 p-2 rounded-lg text-slate-800 select-all">
                  http://localhost:5173/gmail/callback
                </div>
              </li>
              <li>
                <span className="font-bold text-slate-800">Production Push Notifications (Google Cloud Pub/Sub):</span> For instant push notifications without polling, create a Pub/Sub topic and grant Gmail publish rights:
                <div className="mt-1 font-mono bg-slate-100 p-2 rounded-lg text-slate-800 select-all">
                  gmail-api-push@system.gserviceaccount.com (Pub/Sub Publisher)
                </div>
              </li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
};
