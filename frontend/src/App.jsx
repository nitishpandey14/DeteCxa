import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Auth Pages
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { ResetPassword } from './pages/auth/ResetPassword';

// Dashboard & Core Pages
import { Dashboard } from './pages/Dashboard';
import { AllEmails } from './pages/AllEmails';
import { SpamEmails } from './pages/SpamEmails';
import { PhishingAlerts } from './pages/PhishingAlerts';
import { SuspiciousEmails } from './pages/SuspiciousEmails';
import { PromotionalEmails } from './pages/PromotionalEmails';
import { NoReplyEmails } from './pages/NoReplyEmails';
import { SafeEmails } from './pages/SafeEmails';
import { ManualAnalysis } from './pages/ManualAnalysis';
import { DetectionHistory } from './pages/DetectionHistory';
import { ModelPerformance } from './pages/ModelPerformance';
import { NotificationsPage } from './pages/NotificationsPage';
import { UserProfile } from './pages/UserProfile';
import { SettingsPage } from './pages/SettingsPage';
import { GmailIntegration } from './pages/GmailIntegration';
import { NotFound } from './pages/NotFound';
import { ShieldCheck } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F0F9FF] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center animate-bounce shadow-lg shadow-blue-500/25">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div className="text-sm font-bold text-slate-800">DeteCxa</div>
        <div className="text-xs text-slate-400">Verifying security credentials...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route element={<AuthLayout />}>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <Register />
                  </PublicOnlyRoute>
                }
              />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>

            {/* Protected SaaS App Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/emails" element={<AllEmails />} />
              <Route path="/spam-emails" element={<SpamEmails />} />
              <Route path="/phishing-alerts" element={<PhishingAlerts />} />
              <Route path="/suspicious-emails" element={<SuspiciousEmails />} />
              <Route path="/promotional-emails" element={<PromotionalEmails />} />
              <Route path="/no-reply-emails" element={<NoReplyEmails />} />
              <Route path="/safe-emails" element={<SafeEmails />} />
              <Route path="/analyze" element={<ManualAnalysis />} />
              <Route path="/history" element={<DetectionHistory />} />
              <Route path="/model-performance" element={<ModelPerformance />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/gmail/connect" element={<GmailIntegration />} />
              <Route path="/gmail/callback" element={<GmailIntegration />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
