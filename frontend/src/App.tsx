import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import React from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { NotificationToastContainer } from '@/components/NotificationToastContainer';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null };
  static getDerivedStateFromError(e: Error) { return { error: e }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: 'monospace', background: '#0a192f', color: '#f87171', minHeight: '100vh' }}>
          <h2>App Error</h2>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 13 }}>{(this.state.error as Error).message}</pre>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 11, color: '#94a3b8' }}>{(this.state.error as Error).stack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}
import { ProtectedRoute, ClientRoute, FreelancerRoute, AdminRoute } from '@/components/ProtectedRoute';
import Landing from '@/pages/Landing';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import Register from '@/pages/Register';
import Login from '@/pages/Login';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import VerifyEmail from '@/pages/VerifyEmail';
import ClientDashboard from '@/pages/ClientDashboard';
import FreelancerDashboard from '@/pages/FreelancerDashboard';
import PostJob from '@/pages/PostJob';
import MyJobs from '@/pages/MyJobs';
import BrowseJobs from '@/pages/BrowseJobs';
import JobDetail from '@/pages/JobDetail';
import FreelancerInvites from '@/pages/FreelancerInvites';
import ClientInvites from '@/pages/ClientInvites';
import ClientJobBids from '@/pages/ClientJobBids';
import ClientBids from '@/pages/ClientBids';
import FreelancerBids from '@/pages/FreelancerBids';
import Profile from '@/pages/Profile';
import Messages from '@/pages/Messages';
import Contracts from '@/pages/Contracts';
import ArchivedJobs from '@/pages/ArchivedJobs';
import Payments from '@/pages/Payments';
import Reviews from '@/pages/Reviews';
import Disputes from '@/pages/Disputes';
import Notifications from '@/pages/Notifications';
import Settings from '@/pages/Settings';
import FindFreelancers from '@/pages/FindFreelancers';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminJobs from '@/pages/admin/AdminJobs';
import AdminDisputes from '@/pages/admin/AdminDisputes';
import AdminRevenue from '@/pages/admin/AdminRevenue';
import AdminAnalytics from '@/pages/admin/AdminAnalytics';
import AdminLoginActivity from '@/pages/admin/AdminLoginActivity';

export default function App() {
  return (
    <ErrorBoundary>
    <AuthProvider>
      <NotificationProvider>
      <NotificationToastContainer />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          <Route
            path="/client/dashboard"
            element={<ClientRoute><ClientDashboard /></ClientRoute>}
          />
          <Route
            path="/freelancer/dashboard"
            element={<FreelancerRoute><FreelancerDashboard /></FreelancerRoute>}
          />

          <Route
            path="/client/post-job"
            element={<ClientRoute><PostJob /></ClientRoute>}
          />
          <Route
            path="/client/jobs"
            element={<ClientRoute><MyJobs /></ClientRoute>}
          />
          <Route
            path="/client/archived-jobs"
            element={<ClientRoute><ArchivedJobs /></ClientRoute>}
          />
          <Route
            path="/client/invites"
            element={<ClientRoute><ClientInvites /></ClientRoute>}
          />
          <Route
            path="/client/bids"
            element={<ClientRoute><ClientBids /></ClientRoute>}
          />
          <Route
            path="/client/jobs/:jobId/bids"
            element={<ClientRoute><ClientJobBids /></ClientRoute>}
          />
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
          <Route path="/contracts" element={<ProtectedRoute><Contracts /></ProtectedRoute>} />
          <Route path="/contracts/:contractId" element={<ProtectedRoute><Contracts /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
          <Route path="/reviews" element={<ProtectedRoute><Reviews /></ProtectedRoute>} />
          <Route path="/disputes" element={<ProtectedRoute><Disputes /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/client/freelancers" element={<ClientRoute><FindFreelancers /></ClientRoute>} />
          <Route path="/browse" element={<BrowseJobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route
            path="/freelancer/invites"
            element={<FreelancerRoute><FreelancerInvites /></FreelancerRoute>}
          />
          <Route
            path="/freelancer/bids"
            element={<FreelancerRoute><FreelancerBids /></FreelancerRoute>}
          />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/analytics" element={<AdminRoute><AdminAnalytics /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
          <Route path="/admin/jobs" element={<AdminRoute><AdminJobs /></AdminRoute>} />
          <Route path="/admin/disputes" element={<AdminRoute><AdminDisputes /></AdminRoute>} />
          <Route path="/admin/revenue" element={<AdminRoute><AdminRevenue /></AdminRoute>} />
          <Route path="/admin/login-activity" element={<AdminRoute><AdminLoginActivity /></AdminRoute>} />

          {/* Legacy redirect */}
          <Route path="/dashboard" element={<Navigate to="/client/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
    </ErrorBoundary>
  );
}
