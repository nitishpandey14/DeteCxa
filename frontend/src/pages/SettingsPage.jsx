import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import {
  Settings,
  Bell,
  Shield,
  Clock,
  Save,
  CheckCircle2,
  Sliders
} from 'lucide-react';
import { CardSkeleton } from '../components/common/SkeletonLoader';

export const SettingsPage = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useNotifications();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data.success) {
          setSettings(res.data.settings);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleToggleAutoDetect = (val) => {
    setSettings((prev) => ({ ...prev, auto_detection_enabled: val }));
  };

  const handleFrequencyChange = (val) => {
    setSettings((prev) => ({ ...prev, polling_frequency_minutes: parseInt(val, 10) }));
  };

  const handleNotifToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      notification_preferences: {
        ...prev.notification_preferences,
        [key]: !prev.notification_preferences[key],
      },
    }));
  };

  const handleClassToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      classification_preferences: {
        ...prev.classification_preferences,
        [key]: !prev.classification_preferences[key],
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/settings', {
        auto_detection_enabled: settings.auto_detection_enabled,
        polling_frequency_minutes: settings.polling_frequency_minutes,
        notification_preferences: settings.notification_preferences,
        classification_preferences: settings.classification_preferences,
      });
      if (res.data.success) {
        setSettings(res.data.settings);
        showToast('Settings saved successfully', 'success');
      }
    } catch (err) {
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <CardSkeleton />;
  }

  const notifPrefs = settings?.notification_preferences || {};
  const classPrefs = settings?.classification_preferences || {};

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Security & Detection Preferences
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure automatic background synchronization triggers, notification thresholds, and AI heuristics.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-sm shadow-blue-200 transition-all disabled:opacity-60 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
        </button>
      </div>

      {/* Auto-Detection & Polling */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Clock className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">
            Automated Inbox Scanning
          </h3>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div>
              <div className="font-bold text-xs text-slate-800">
                Automatic Background Synchronization
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Automatically analyze new incoming emails using the Gmail History API without manual action.
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings?.auto_detection_enabled}
                onChange={(e) => handleToggleAutoDetect(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div>
              <div className="font-bold text-xs text-slate-800">
                Polling Check Frequency
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                How frequently DeteCxa queries mailbox history in local development.
              </div>
            </div>
            <select
              value={settings?.polling_frequency_minutes || 5}
              onChange={(e) => handleFrequencyChange(e.target.value)}
              className="bg-white border border-slate-200 text-xs rounded-xl px-3 py-1.5 font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500"
            >
              <option value="1">Every 1 minute (Fastest)</option>
              <option value="5">Every 5 minutes (Recommended)</option>
              <option value="15">Every 15 minutes</option>
              <option value="30">Every 30 minutes</option>
            </select>
          </div>
        </div>
      </div>

      {/* AI Threat Classification Sensitivity */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Shield className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">
            Heuristic & Detection Sensitivity
          </h3>
        </div>

        <div className="space-y-3">
          {[
            {
              key: 'high_sensitivity',
              title: 'High Threat Sensitivity Mode',
              desc: 'Flags borderline urgency language and potential social engineering sooner.',
            },
            {
              key: 'flag_suspicious_urls',
              title: 'URL Deception & Shortener Flagging',
              desc: 'Inspects links with IP-based hosts, punycode, or bit.ly masking.',
            },
            {
              key: 'flag_display_name_spoof',
              title: 'Display Name Spoof Detection',
              desc: 'Alerts when sender display name impersonates known brands (e.g., PayPal, DocuSign) from unrelated domains.',
            },
            {
              key: 'auto_categorize_promotions',
              title: 'Automated Promotional Categorization',
              desc: 'Directs marketing newsletters to Promotional rather than main Spam filter.',
            },
            {
              key: 'auto_categorize_noreply',
              title: 'No-Reply Sender Normalization',
              desc: 'Tags automated notifications separately based on address patterns.',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100"
            >
              <div>
                <div className="font-bold text-xs text-slate-800">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!classPrefs[item.key]}
                  onChange={() => handleClassToggle(item.key)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Bell className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">
            In-App Notification Alerts
          </h3>
        </div>

        <div className="space-y-3">
          {[
            {
              key: 'phishing_alerts',
              title: 'Critical Phishing Warnings',
              desc: 'Immediate toast notifications when dangerous impersonation emails are detected.',
            },
            {
              key: 'spam_alerts',
              title: 'Spam Detection Alerts',
              desc: 'Notify when regular bulk solicitations and lottery scams are intercepted.',
            },
            {
              key: 'sync_status',
              title: 'Synchronization Check Reports',
              desc: 'Show brief toast confirmation when mailbox polling completes.',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100"
            >
              <div>
                <div className="font-bold text-xs text-slate-800">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!notifPrefs[item.key]}
                  onChange={() => handleNotifToggle(item.key)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
