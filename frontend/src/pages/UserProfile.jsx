import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import api from '../services/api';
import {
  User,
  Mail,
  Calendar,
  Lock,
  Save,
  Trash2,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  AtSign
} from 'lucide-react';

export const UserProfile = () => {
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useNotifications();

  // Profile Edit State
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [profileSaving, setProfileSaving] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Connected Accounts State
  const [connectedAccounts, setConnectedAccounts] = useState([]);
  const [disconnecting, setDisconnecting] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setUsername(user.username || '');
    }
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profile');
        if (res.data.success) {
          setConnectedAccounts(res.data.connected_accounts || []);
        }
      } catch (err) {
        console.error('Failed to load profile details:', err);
      }
    };
    fetchProfile();
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const res = await api.patch('/profile', {
        full_name: fullName.trim(),
        username: username.trim(),
      });
      if (res.data.success) {
        updateUser(res.data.user);
        showToast('Profile updated successfully', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to update profile', 'error');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await api.patch('/profile/password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      if (res.data.success) {
        showToast('Password changed successfully', 'success');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setPasswordError(err.response?.data?.error || 'Failed to update password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDisconnectGmail = async () => {
    if (!window.confirm('Disconnect your Gmail mailbox? Background automatic scanning will be stopped.')) {
      return;
    }
    setDisconnecting(true);
    try {
      const res = await api.post('/gmail/disconnect');
      if (res.data.success) {
        showToast('Gmail account disconnected and tokens purged', 'info');
        setConnectedAccounts([]);
      }
    } catch (err) {
      showToast('Failed to disconnect Gmail', 'error');
    } finally {
      setDisconnecting(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = window.prompt(
      'WARNING: This will permanently delete your DeteCxa account and all stored email analysis records. Type "DELETE" to confirm:'
    );
    if (confirmation !== 'DELETE') return;

    try {
      await api.delete('/profile');
      showToast('Account deleted permanently', 'info');
      logout();
    } catch (err) {
      showToast('Failed to delete account', 'error');
    }
  };

  const initial = user?.full_name?.charAt(0) || 'U';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
          User Profile & Security
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your personal information, connected mailbox credentials, and authentication keys.
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
          {initial}
        </div>
        <div className="flex-1 text-center sm:text-left space-y-1">
          <h2 className="text-lg font-bold text-slate-900">{user?.full_name}</h2>
          <div className="text-xs text-slate-500 flex flex-wrap items-center justify-center sm:justify-start gap-4">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-500" /> {user?.email}
            </span>
            {user?.username && (
              <span className="flex items-center gap-1">
                <AtSign className="w-3.5 h-3.5 text-slate-400" /> {user.username}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> Member since{' '}
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '2026'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Edit Personal Information Form */}
        <form
          onSubmit={handleUpdateProfile}
          className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <User className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800">Edit Profile</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address <span className="text-slate-400 font-normal">(Read-only)</span>
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. sarahc"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm shadow-blue-200 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{profileSaving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </form>

        {/* Change Password Form */}
        <form
          onSubmit={handleChangePassword}
          className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Lock className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800">Change Password</h3>
          </div>

          {passwordError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {passwordError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800"
            />
          </div>

          <button
            type="submit"
            disabled={passwordSaving}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{passwordSaving ? 'Updating...' : 'Update Password'}</span>
          </button>
        </form>
      </div>

      {/* Connected Accounts Section */}
      <div className="glass-card p-6 rounded-3xl border border-sky-100 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <ExternalLink className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">Connected Accounts</h3>
        </div>

        {connectedAccounts.length > 0 ? (
          <div className="space-y-3">
            {connectedAccounts.map((acc) => (
              <div
                key={acc.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-red-500 font-bold text-xs shadow-sm">
                    G
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-800">
                        {acc.account_email || 'Google Workspace'}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {acc.connection_status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Last synchronized:{' '}
                      {acc.last_sync_at
                        ? new Date(acc.last_sync_at).toLocaleString()
                        : 'Pending initial sync'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleDisconnectGmail}
                  disabled={disconnecting}
                  className="px-3.5 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold self-start sm:self-auto transition-colors disabled:opacity-60"
                >
                  {disconnecting ? 'Disconnecting...' : 'Disconnect Account'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-slate-50 text-center text-xs text-slate-500">
            No Gmail mailbox currently linked.{' '}
            <a href="/gmail/connect" className="text-blue-600 font-bold hover:underline">
              Connect Gmail
            </a>
          </div>
        )}
      </div>

      {/* Danger Zone: Delete Account */}
      <div className="glass-card p-6 rounded-3xl border border-red-200 bg-red-50/20 space-y-3">
        <div className="flex items-center gap-2 text-red-600">
          <AlertTriangle className="w-4 h-4" />
          <h3 className="text-sm font-bold text-red-900">Danger Zone</h3>
        </div>
        <p className="text-xs text-slate-600">
          Permanently remove your account and all analyzed email records. This operation cannot be reversed.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete My Account
        </button>
      </div>
    </div>
  );
};
